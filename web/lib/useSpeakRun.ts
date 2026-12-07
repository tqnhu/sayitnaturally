"use client";

import { useEffect, useRef, useState } from "react";
import { recognitionSupported, startRecognition, stopSpeaking, type RunState } from "./recognizer.ts";
import { scoreSpeech, type SpeechScore } from "./score.ts";

export type Run = { score: SpeechScore; wpm: number; gaps: number; secs: number; text: string };

/** Say a text aloud and get it scored by the browser's speech recognition. One run at a time. */
export function useSpeakRun(lang: string) {
  const [listening, setListening] = useState(false);
  const [live, setLive] = useState("");
  const [msg, setMsg] = useState("");
  const [run, setRun] = useState<Run | null>(null);
  const handle = useRef<{ stop: () => void } | null>(null);
  const on = useRef(false); // is a run listening right now (read at tap time, so a reset in the same tap counts)
  const token = useRef(0); // only the newest run may change the screen

  useEffect(() => () => { token.current++; on.current = false; handle.current?.stop(); }, []);

  function reset() {
    token.current++;
    on.current = false;
    handle.current?.stop();
    setRun(null);
    setLive("");
    setMsg("");
    setListening(false);
  }

  function toggle(text: string, onDone?: (r: Run) => void) {
    if (on.current) {
      handle.current?.stop();
      setMsg("Finishing…");
      return;
    }
    if (!recognitionSupported()) {
      setMsg("Speaking needs Chrome, Edge or Safari. You can use Free practice to upload a recording instead.");
      return;
    }
    stopSpeaking(); // the microphone cannot listen while a voice is playing
    const mine = ++token.current;
    on.current = true;
    setRun(null);
    setLive("");
    setMsg("");
    setListening(true);
    handle.current = startRecognition(
      lang,
      (st: RunState) => mine === token.current && setLive([...st.finals, st.partial].join(" ").trim()),
      (st: RunState, error: string | null) => {
        if (mine !== token.current) return;
        on.current = false;
        setListening(false);
        if (error === "start-failed") {
          setMsg("The microphone was busy. Tap Say it to try again.");
          return;
        }
        if (error === "not-allowed" || error === "service-not-allowed") {
          setMsg("Microphone or speech access was declined. Allow it in your browser, or use Free practice to upload a recording.");
          return;
        }
        const heard = [...st.finals, st.partial].join(" ").trim();
        const score = scoreSpeech(text.split(" ").filter(Boolean), heard);
        if (!score) {
          setMsg("Nothing was heard. Check your microphone and try again.");
          return;
        }
        const secs = Math.max(1, (st.last - st.t0) / 1000);
        const r: Run = { score, wpm: Math.round((score.said.split(" ").length / secs) * 60), gaps: st.gaps, secs, text };
        setRun(r);
        setMsg("Done. Tap a highlighted word to hear it.");
        onDone?.(r);
      },
    );
  }

  return { listening, live, msg, run, toggle, reset };
}
