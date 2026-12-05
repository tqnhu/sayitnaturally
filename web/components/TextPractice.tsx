"use client";

import { useRef, useState } from "react";
import CoachCard from "@/components/CoachCard";
import { AiError, requestMarkup } from "@/lib/ai";
import { PhraseText } from "@/components/PhraseView";
import type { HistoryItem } from "@/lib/history";
import { paraText, plainMarkup, type Markup } from "@/lib/markup";
import { PRESETS } from "@/lib/presets";
import { audienceOf, targetLabel, type Profile } from "@/lib/profile";
import { detailOf } from "@/lib/progress";
import { speak } from "@/lib/recognizer";
import { gentleLine } from "@/lib/tone";
import { useSpeakRun } from "@/lib/useSpeakRun";

const OWN = -1;

/** Longer marked-up texts (the first version of SayIt), plus your own text marked up by AI. */
export default function TextPractice({
  p, onHistory,
}: {
  p: Profile; onHistory: (h: HistoryItem) => void;
}) {
  const [sel, setSel] = useState(0);
  const [own, setOwn] = useState<Markup | null>(null);
  const [ownText, setOwnText] = useState("");
  const [marking, setMarking] = useState(false);
  const [markErr, setMarkErr] = useState("");
  const [para, setPara] = useState(0);
  const sr = useSpeakRun(p.target);
  const speakRef = useRef<HTMLElement | null>(null);

  const markup: Markup | null = sel === OWN ? own : PRESETS[sel]?.markup ?? null;
  const label = sel === OWN ? "Own text" : PRESETS[sel]?.name ?? "";
  const current = markup?.paras[para] ?? markup?.paras[0] ?? null;
  const target = current ? paraText(current) : "";

  function choose(i: number) {
    setSel(i);
    setPara(0);
    sr.reset();
  }

  async function markUp() {
    setMarking(true);
    setMarkErr("");
    try {
      const m = (await requestMarkup({ text: ownText.slice(0, 1500), target: targetLabel(p.target), native: p.native || "unknown" })) as Markup;
      if (!m.paras?.length) throw new AiError("unavailable");
      setOwn(m);
      setPara(0);
      sr.reset();
    } catch (e) {
      const kind = e instanceof AiError ? e.kind : "unavailable";
      setMarkErr(kind === "rate" ? "You are going fast. Wait a minute, then try again."
        : kind === "key" ? "Your Gemini API key was rejected. Check it in Profile."
        : "Mark-up is unavailable right now. You can still practise with plain phrases.");
    }
    setMarking(false);
  }

  function usePlain() {
    const m = plainMarkup(ownText);
    if (!m.paras.length) {
      setMarkErr("Type or paste some text first.");
      return;
    }
    setMarkErr("");
    setOwn(m);
    setPara(0);
    sr.reset();
  }

  function practise(i: number) {
    setPara(i);
    sr.reset();
    speakRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toggleMic() {
    sr.toggle(target, (r) => onHistory({ d: Date.now(), mode: "Free", label, pct: r.score.pct, detail: `${r.wpm} wpm`, secs: Math.round(r.secs), ...detailOf(r.text, r.score.words) }));
  }

  const run = sr.run;
  const coachBody = run ? {
    text: target, native: p.native || "unknown", audience: audienceOf(p),
    speech: {
      pct: run.score.pct, wpm: run.wpm, pauses: run.gaps,
      heardAs: run.score.words.filter((w) => w.k === "sub").map((w) => `${w.word} -> heard "${w.heard.join(" ")}"`).slice(0, 20),
      missed: run.score.words.filter((w) => w.k === "miss").map((w) => w.word).slice(0, 20),
    },
  } : null;

  return (
    <div className="stack">
      <div className="grid">
        <div className="col">
          <section className="card">
            <h2>Choose a text</h2>
            <div className="chips" role="group" aria-label="Practice texts">
              {PRESETS.map((x, i) => <button className="chip" key={x.id} aria-pressed={sel === i} onClick={() => choose(i)}>{x.name}</button>)}
              <button className="chip" aria-pressed={sel === OWN} onClick={() => choose(OWN)}>My own text</button>
            </div>
            {sel === OWN && (
              <div style={{ marginTop: 12 }}>
                <textarea value={ownText} onChange={(e) => setOwnText(e.target.value)} maxLength={1500} aria-label="Your own text" placeholder="Paste a short text (up to 1,500 characters)" />
                <div className="row" style={{ marginTop: 8 }}>
                  <button className="btn" onClick={markUp} disabled={marking || !ownText.trim()}>{marking ? "Marking up…" : "Mark up with AI"}</button>
                  <button className="btn ghost" onClick={usePlain} disabled={marking || !ownText.trim()}>Use without mark-up</button>
                </div>
                {markErr && <p className="err">{markErr}</p>}
              </div>
            )}
          </section>

          {markup && (
            <>
              <section className="card">
                <h2>Marked-up script</h2>
                {markup.paras.map((pp, pi) => (
                  <div className={`para${pi === para ? " sel" : ""}`} key={pi}>
                    <div className="script">
                      {pp.phrases.map((ph, i) => (
                        <span key={i}><PhraseText phrase={ph} />{i < pp.phrases.length - 1 && <span className="bar2">|</span>}{" "}</span>
                      ))}
                    </div>
                    <div className="row">
                      <button className="btn ghost sm" onClick={() => speak(paraText(pp), p.target, 1, p.voiceName)}>Listen</button>
                      <button className="btn ghost sm" onClick={() => speak(paraText(pp), p.target, 0.7, p.voiceName)}>Slow</button>
                      <button className="btn sm" onClick={() => practise(pi)}>Practise this</button>
                    </div>
                  </div>
                ))}
                <div className="legend">
                  <span><b style={{ color: "var(--brand)" }}>Blue</b> stressed</span>
                  <span><b style={{ color: "var(--brand)", textDecoration: "underline" }}>Underlined</b> main stress</span>
                  <span>{"‿"} link</span><span>{"↘"} fall</span><span>{"↗"} rise</span>
                </div>
                {markup.focus.length > 0 && (
                  <>
                    <h3 style={{ marginTop: 16 }}>Focus for this text</h3>
                    <ul className="tight">{markup.focus.map((f, i) => <li key={i}>{f}</li>)}</ul>
                  </>
                )}
              </section>
              {markup.tricky.length > 0 && (
                <section className="card">
                  <h2>Words to drill</h2>
                  <div className="scroll" style={{ marginTop: 8 }}>
                    <table>
                      <thead><tr><th>Word</th><th>Say it as</th><th>Watch out for</th></tr></thead>
                      <tbody>{markup.tricky.map((t, i) => <tr key={i}><td><strong>{t.word}</strong></td><td>{t.say}</td><td>{t.tip}</td></tr>)}</tbody>
                    </table>
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        <div className="col">
          <section className="card" ref={speakRef}>
            <div className="row sp">
              <h2>Speak it</h2>
              <button className="btn ghost sm" onClick={() => speak(target, p.target, 1, p.voiceName)} disabled={!target}>Hear model</button>
            </div>
            <div className="target">{target || "Choose a text, or mark up your own, to start."}</div>
            <div className="row">
              <button className={`btn${sr.listening ? " rec" : ""}`} onClick={toggleMic} disabled={!target}>{sr.listening ? "Stop" : "Speak"}</button>
              <span className="small">{sr.msg || "Press, read the paragraph aloud, press again to finish."}</span>
            </div>
            <div className="live" aria-live="polite">{sr.live}</div>
            {run && (
              <div>
                <div className="score">
                  <div className="big">{run.score.pct}%</div>
                  <div><strong>words understood</strong><div className="small">{gentleLine(run.score.pct, run.score.words.filter((w) => w.k !== "ok").length)} About {run.wpm} words per minute, {run.gaps} noticeable pause{run.gaps === 1 ? "" : "s"} (approx.)</div></div>
                </div>
                <p className="mt" style={{ lineHeight: 1.8 }}>
                  {run.score.words.map((w, i) => (
                    <span key={i}>
                      <span className={`w ${w.k}`} title={w.k === "sub" ? `Heard: ${w.heard.join(" ")}` : w.k === "miss" ? "Not heard" : undefined} onClick={() => w.k !== "ok" && speak(w.word, p.target, 0.75, p.voiceName)}>{w.word}</span>{" "}
                    </span>
                  ))}
                </p>
                <p className="status">The score shows how well a speech recogniser understood you, not a sound-by-sound check. Your browser may send audio to its maker&apos;s service.</p>
              </div>
            )}
          </section>
          <CoachCard body={coachBody} ready={!!run} idleHint="After you speak, the coach turns your result into specific fixes and drills." button="Get tips" privacy="Sends the text, your score and which words were misheard, never audio." p={p} />
        </div>
      </div>
    </div>
  );
}
