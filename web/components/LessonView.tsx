"use client";

import { useState } from "react";
import { Contour } from "@/components/Bits";
import { PhraseText } from "@/components/PhraseView";
import type { HistoryItem } from "@/lib/history";
import { paraWords, parsePhrase, type Phrase, type Tone } from "@/lib/markup";
import type { Profile } from "@/lib/profile";
import { speak } from "@/lib/recognizer";
import { gentleLine } from "@/lib/tone";
import type { LessonId } from "@/lib/skills";
import { useSpeakRun } from "@/lib/useSpeakRun";

type Chunk = { phrase: Phrase; note?: string };
const chunk = (s: string, t: Tone, note?: string): Chunk => ({ phrase: parsePhrase(s, t), note });

// Lesson content is written by hand as fixed content. Examples are General American English and need teacher review.
const LESSONS: Record<LessonId, { title: string; steps: string[]; chunks: Chunk[]; sample: string; uses: { id: string; label: string }[] }> = {
  link: {
    title: "Linking a final consonant to a vowel",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "turn off",
    chunks: [chunk("Could you [turn]_off the light", "fall"), chunk("I'll [check]_in with the team", "fall"), chunk("Please [pick]_it_up", "fall")],
    uses: [{ id: "disagree", label: "Disagree politely in a meeting" }],
  },
  key: {
    title: "Lift the key word of each phrase",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "I see your point",
    chunks: [chunk("I [see] your {point}", "level"), chunk("We [need] more {time}", "fall"), chunk("Could we [test]_it on {Thurs}day", "rise")],
    uses: [{ id: "disagree", label: "Disagree politely in a meeting" }, { id: "standup", label: "Give your stand-up update" }],
  },
  pause: {
    title: "Say each idea in one breath",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "Yesterday I finished the login page, and started the payment tests",
    chunks: [chunk("[Yes]terday I [fin]ished the {log}in page", "level"), chunk("Today I'll [fin]ish the {pay}ment tests", "level"), chunk("I'm [wait]ing_on [ac]cess to the {test} server", "fall")],
    uses: [{ id: "standup", label: "Give your stand-up update" }],
  },
};

function LinkPicture() {
  return (
    <svg viewBox="0 0 360 170" width="100%" role="img" aria-label="turn off becomes tur noff">
      <g fontSize="16">
        <text x="20" y="24" fontSize="11" fill="var(--mute)">You write</text>
        <rect x="20" y="34" width="110" height="38" rx="8" fill="var(--soft)" stroke="var(--brand)" />
        <text x="75" y="59" textAnchor="middle" fill="var(--ink)">tur<tspan fill="var(--acc)" fontWeight="600">n</tspan></text>
        <rect x="150" y="34" width="110" height="38" rx="8" fill="var(--soft)" stroke="var(--brand)" />
        <text x="205" y="59" textAnchor="middle" fill="var(--ink)">off</text>
        <path d="M100 76 C100 100 170 100 178 78" fill="none" stroke="var(--acc)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M178 78 l-7 3 M178 78 l-1 -8" stroke="var(--acc)" strokeWidth="2.5" strokeLinecap="round" />
        <text x="20" y="116" fontSize="11" fill="var(--mute)">You say</text>
        <rect x="20" y="126" width="80" height="38" rx="8" fill="none" stroke="var(--furn)" />
        <text x="60" y="151" textAnchor="middle" fill="var(--ink)">tur</text>
        <rect x="110" y="126" width="130" height="38" rx="8" fill="var(--soft)" stroke="var(--acc)" strokeWidth="2" />
        <text x="175" y="151" textAnchor="middle" fill="var(--ink)"><tspan fill="var(--acc)" fontWeight="600">n</tspan>off</text>
      </g>
    </svg>
  );
}

function KeyPicture() {
  return (
    <svg viewBox="0 0 360 190" width="100%" role="img" aria-label="A flat voice compared with a natural pitch line">
      <text x="12" y="20" fontSize="11" fill="var(--mute)">Flat</text>
      <path d="M20 44 L340 44" stroke="var(--acc)" strokeWidth="3" strokeLinecap="round" />
      <text x="12" y="104" fontSize="11" fill="var(--mute)">Natural</text>
      <path d="M20 150 C60 150 80 150 100 140 S140 92 190 80 S260 130 340 150" fill="none" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="190" cy="80" r="6" fill="var(--acc)" />
      <g fontSize="13" fill="var(--ink)">
        <text x="30" y="178">I</text><text x="80" y="178">see</text><text x="140" y="178">your</text>
        <text x="180" y="178" fontWeight="600" fill="var(--acc)">point</text>
      </g>
    </svg>
  );
}

function PausePicture() {
  const word = (x: number, w: number, t: string) => (
    <g><rect x={x} y="0" width={w} height="30" rx="8" fill="var(--soft)" stroke="var(--brand)" /><text x={x + w / 2} y="20" textAnchor="middle" fontSize="13" fill="var(--ink)">{t}</text></g>
  );
  return (
    <svg viewBox="0 0 360 190" width="100%" role="img" aria-label="Pausing between every word compared with one breath per idea">
      <text x="12" y="16" fontSize="11" fill="var(--mute)">Pause after every word</text>
      <g transform="translate(12 24)">{word(0, 66, "Yesterday")}{word(74, 22, "I")}{word(104, 58, "finished")}{word(170, 36, "the")}{word(214, 46, "login")}{word(268, 40, "page")}</g>
      <text x="12" y="104" fontSize="11" fill="var(--mute)">One breath per idea, then a pause</text>
      <g transform="translate(12 114)">
        <rect x="0" y="0" width="248" height="30" rx="15" fill="var(--soft)" stroke="var(--brand)" strokeWidth="2" />
        <text x="124" y="20" textAnchor="middle" fontSize="13" fill="var(--ink)">Yesterday I finished the login page</text>
        <rect x="272" y="0" width="76" height="30" rx="15" fill="none" stroke="var(--furn)" strokeDasharray="4 4" />
        <text x="310" y="20" textAnchor="middle" fontSize="11" fill="var(--mute)">pause</text>
      </g>
      <text x="12" y="178" fontSize="11" fill="var(--mute)">Pause between ideas, not inside them</text>
    </svg>
  );
}

export default function LessonView({
  id, p, onBack, onSituation, onHistory,
}: {
  id: LessonId; p: Profile; onBack: () => void; onSituation: (id: string) => void; onHistory: (h: HistoryItem) => void;
}) {
  const L = LESSONS[id];
  const [step, setStep] = useState(0);
  const [active, setActive] = useState(0);
  const sr = useSpeakRun(p.target);
  const text = (c: Chunk) => paraWords({ phrases: [c.phrase] }).join(" ");

  function say(i: number) {
    if (active !== i) sr.reset();
    setActive(i);
    sr.toggle(text(L.chunks[i]), (r) => onHistory({ d: Date.now(), mode: "Learn", label: L.title, pct: r.score.pct, detail: `${r.wpm} wpm`, secs: Math.round(r.secs) }));
  }

  return (
    <div className="stack">
      <button className="back" onClick={onBack}>{"←"} Learn</button>
      <div className="row between"><h2>{L.title}</h2><span className="pill">4 min</span></div>
      <div className="lsteps" role="tablist" aria-label="Lesson steps">
        {L.steps.map((s, i) => <button key={s} className="ls" role="tab" aria-selected={i === step} onClick={() => setStep(i)}><b>{i + 1}</b>{s}</button>)}
      </div>
      <div className="stack">
        {step === 0 && (
          <>
            <h3>{id === "link" ? "The last sound moves to the next word" : id === "key" ? "The voice rises on the word that matters" : "A whole idea in one breath"}</h3>
            {id === "link" ? <LinkPicture /> : id === "key" ? <KeyPicture /> : <PausePicture />}
            <div className="row">
              <button className="btn sm" onClick={() => speak(L.sample, p.target, 1, p.voiceName)}>Listen</button>
              <button className="btn sm ghost" onClick={() => speak(L.sample, p.target, 0.7, p.voiceName)}>Slow</button>
            </div>
          </>
        )}
        {step === 1 && id === "link" && (
          <>
            <h3>Native speakers do not pause between words</h3>
            <p>When a word ends in a consonant and the next one starts with a vowel, the consonant moves across. Speech sounds smooth, and you speed up without rushing.</p>
            <table><thead><tr><th>Written</th><th>Sounds like</th></tr></thead><tbody>
              <tr><td>an apple</td><td>a-napple</td></tr><tr><td>check in</td><td>che-kin</td></tr><tr><td>pick it up</td><td>pi-ki-dup (the T taps like a D)</td></tr>
            </tbody></table>
          </>
        )}
        {step === 1 && id === "pause" && (
          <>
            <h3>Pause between ideas, not between words</h3>
            <p>Natural speakers say a whole idea in one breath, then pause before the next one. A pause after every word makes you hard to follow, and a pause in the middle of an idea can sound unsure. Planning your ideas first makes the pauses easy.</p>
            <table><thead><tr><th>Idea</th><th>One breath</th></tr></thead><tbody>
              <tr><td>What you did</td><td>Yesterday I finished the login page</td></tr><tr><td>What you will do</td><td>Today I&apos;ll finish the payment tests</td></tr><tr><td>What is in the way</td><td>I&apos;m waiting on access to the test server</td></tr>
            </tbody></table>
          </>
        )}
        {step === 1 && id === "key" && (
          <>
            <h3>One word carries the message</h3>
            <p>Natural English lifts the pitch and lengthens the word that matters most in each phrase, then lets the rest sit lower and quicker. A flat line makes every word equally important, which is tiring to hear.</p>
          </>
        )}
        {step === 2 && (
          <>
            <h3>{id === "link" ? "Say each chunk as one sound" : id === "key" ? "Lift the underlined word" : "Say each idea in one breath"}</h3>
            <div className="chat">
              {L.chunks.map((c, i) => (
                <div className="msg me" key={i}>
                  <div className="ph"><div><div className="t"><PhraseText phrase={c.phrase} arrow={false} /></div>{id === "key" && <Contour tone={c.phrase.tone} />}</div></div>
                  <div className="row">
                    <button className={`btn sm${active === i && sr.listening ? " rec" : ""}`} onClick={() => say(i)}>{active === i && sr.listening ? "Stop" : "Say it"}</button>
                    <button className="btn sm ghost" onClick={() => speak(text(c), p.target, 1, p.voiceName)}>Listen</button>
                    {active === i && <span className="small">{sr.listening ? sr.live || "Listening…" : sr.msg}</span>}
                  </div>
                  {active === i && sr.run && <div className="score"><div className="big">{sr.run.score.pct}%</div><div><strong>words understood</strong><div className="small">{gentleLine(sr.run.score.pct, sr.run.score.words.filter((w) => w.k !== "ok").length)}</div></div></div>}
                </div>
              ))}
            </div>
            <p className="small">The score shows how well a speech recognition service understood you. Your browser may send audio to its maker&apos;s service.</p>
          </>
        )}
        {step === 3 && (
          <>
            <h3>Where you will need this</h3>
            <div className="row">{L.uses.map((u) => <button key={u.id} className="btn ghost sm" onClick={() => onSituation(u.id)}>{u.label}</button>)}</div>
          </>
        )}
      </div>
    </div>
  );
}
