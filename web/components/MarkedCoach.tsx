"use client";

import { Word } from "@/components/PhraseView";
import { markLine } from "@/lib/markline";
import type { Phrase } from "@/lib/markup";
import type { Profile } from "@/lib/profile";
import { RULES } from "@/lib/rules";
import { speak } from "@/lib/recognizer";
import type { WordResult } from "@/lib/score";

/** Your line with its stress marks, the words to fix in amber, and one rule with one small step. */
export default function MarkedCoach({ phrases, results, p }: { phrases: Phrase[]; results: WordResult[]; p: Pick<Profile, "target" | "voiceName"> }) {
  const m = markLine(phrases, results);
  if (!m) return null;
  return (
    <div className="rulecard" style={{ marginTop: 8 }}>
      {m.rule && <strong>{RULES[m.rule].name}</strong>}
      <div className="t" style={{ lineHeight: 1.9 }}>
        {m.words.map((w, i) => (
          <span key={i} className={w.k === "ok" ? undefined : "mk"}>
            <Word w={w.mw} />
            {w.mw.link ? "‿" : " "}
          </span>
        ))}
      </div>
      <small>{m.note}</small>
      <button className="btn sm ghost" style={{ justifySelf: "start" }} onClick={() => speak(m.words.map((w) => w.mw.word).join(" "), p.target, 0.8, p.voiceName)}>
        Hear it slowly
      </button>
    </div>
  );
}
