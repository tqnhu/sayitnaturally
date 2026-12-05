"use client";

import { useState } from "react";
import { PhraseText } from "@/components/PhraseView";
import { parsePhrase } from "@/lib/markup";
import { speak } from "@/lib/recognizer";
import { RULES, ruleSay, type RuleId } from "@/lib/rules";
import type { Profile } from "@/lib/profile";

/** The rule's example, marked up, with a button to hear it. */
export function RuleExample({ id, p }: { id: RuleId; p?: Pick<Profile, "target" | "voiceName"> }) {
  const r = RULES[id];
  return (
    <div className="ph">
      <div className="t">
        <PhraseText phrase={parsePhrase(r.ex, r.tone)} />
      </div>
      {p && (
        <button className="btn sm ghost" onClick={() => speak(ruleSay(r), p.target, 1, p.voiceName)}>
          Hear it
        </button>
      )}
    </div>
  );
}

/** The learner's own pitch track (semitones around their median, one value per 20 ms), drawn so flat speech looks flat. */
export function PitchCompare({ st }: { st: number[] }) {
  const W = 300,
    H = 64;
  const pts = st.map((v, i) => (Number.isFinite(v) ? [(i / Math.max(1, st.length - 1)) * W, H / 2 - (Math.max(-8, Math.min(8, v)) / 8) * (H / 2 - 4)] : null));
  let d = "";
  let pen = false;
  for (const q of pts) {
    if (!q) pen = false;
    else {
      d += `${pen ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
      pen = true;
    }
  }
  if (!d) return null;
  const band = (3 / 8) * (H / 2 - 4);
  return (
    <figure className="pc" aria-label="Your pitch over time">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" width="100%" height={H}>
        <rect x="0" y={H / 2 - band} width={W} height={band * 2} fill="var(--acc)" opacity="0.12" />
        <path d={d} fill="none" stroke="var(--brand)" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <figcaption>
            <small>Your pitch. A line that stays inside the shaded strip sounds flat.</small>
      </figcaption>
    </figure>
  );
}

export function GotIt({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  const [v, setV] = useState(on);
  return (
    <button
      className={`btn sm ${v ? "" : "ghost"}`}
      aria-pressed={v}
      onClick={() => {
        setV(!v);
        onChange(!v);
      }}
    >
      {v ? "Got it ✓" : "Got it"}
    </button>
  );
}
