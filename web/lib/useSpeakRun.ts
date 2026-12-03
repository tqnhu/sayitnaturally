"use client";

import { useEffect, useRef, useState } from "react";
import { recognitionSupported, startRecognition, type RunState } from "./recognizer.ts";
import { scoreSpeech, type SpeechScore } from "./score.ts";

export type Run = { score: SpeechScore; wpm: number; gaps: number; secs: number; text: string };

/** Say a text aloud and get it scored by the browser's speech recognition. One run at a time. */
export function useSpeakRun(lang: string) {
  const [listening, setListening] = useState(false);
  const [live, setLive] = useState("");
  const [msg, setMsg] = useState("");
  const [run, setRun] = useState<Run | null>(null);
  const handle = useRef<{ stop: () => void } | null>(null);

  useEffect(() => () => handle.current?.stop(), []);

  function reset() {
    handle.current?.stop();
    setRun(null);
    setLive("");
    setMsg("");
    setListening(false);
  }

  function toggle(text: string, onDone?: (r: Run) => void) {
    if (listening) {
      handle.current?.stop();
      setMsg("Finishing…");
      return;
    }
    if (!recognitionSupported()) {
      setMsg("Speaking needs Chrome, Edge or Safari. You can use Free practice to upload a recording instead.");
      return;
    }
    setRun(null);
    setLive("");
    setMsg("");
    setListening(true);
    handle.current = startRecognition(
      lang,
      (st: RunState) => setLive([...st.finals, st.partial].join(" ").trim()),
      (st: RunState, error: string | null) => {
        setListening(false);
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
