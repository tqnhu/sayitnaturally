"use client";

import { useState } from "react";
import { PlayButton } from "@/components/Bits";
import type { HistoryItem } from "@/lib/history";
import { detailOf } from "@/lib/progress";
import type { Profile } from "@/lib/profile";
import { speak } from "@/lib/recognizer";
import { useSpeakRun } from "@/lib/useSpeakRun";

/** Say a few tricky words one at a time. Each try is saved, so the word moves to "got easier" once it is understood twice. */
export default function DrillView({
  p, words, onBack, onHistory,
}: {
  p: Profile; words: string[]; onBack: () => void; onHistory: (h: HistoryItem) => void;
}) {
  const [active, setActive] = useState(-1);
  const sr = useSpeakRun(p.target);

  function say(i: number) {
    if (active !== i) sr.reset();
    setActive(i);
    sr.toggle(words[i], (r) => onHistory({ d: Date.now(), mode: "Learn", label: "Word practice", pct: r.score.pct, detail: `${r.wpm} wpm`, secs: Math.round(r.secs), ...detailOf(r.text, r.score.words) }));
  }

  return (
    <div className="stack">
      <button className="back" onClick={onBack}>{"←"} Progress</button>
      <div className="row between"><h2>Practise tricky words</h2><span className="pill">2 min</span></div>
      <p className="small">Listen, then say each word on its own. A word moves to &ldquo;got easier&rdquo; when it is understood twice in a row.</p>
      <div className="chat">
        {words.map((w, i) => {
          const r = active === i ? sr.run : null;
          const word = r?.score.words[0];
          return (
            <div className="card" key={w}>
              <div className="row between">
                <span className="big" style={{ fontSize: "1.4rem", color: "var(--ink)" }}>{w}</span>
                <PlayButton onClick={() => speak(w, p.target, 0.8, p.voiceName)} label={`Listen to ${w}`} />
              </div>
              <div className="row">
                <button className={`btn sm${active === i && sr.listening ? " rec" : ""}`} onClick={() => say(i)}>{active === i && sr.listening ? "Stop" : "Say it"}</button>
                {active === i && <span className="small">{sr.listening ? sr.live || "Listening…" : sr.msg}</span>}
              </div>
              {word && <div><span className={`st ${word.k === "ok" ? "up" : "rev"}`}>{word.k === "ok" ? "Understood" : word.k === "sub" ? `Heard “${word.heard.join(" ")}”` : "Not heard"}</span></div>}
            </div>
          );
        })}
      </div>
      <p className="small">The score shows how well a speech recognition service understood you. Your browser may send audio to its maker&apos;s service.</p>
    </div>
  );
}
