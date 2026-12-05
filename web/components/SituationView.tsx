"use client";

import { useRef, useState } from "react";
import { Contour, Flag, PlayButton, SkillIcon } from "@/components/Bits";
import CoachCard from "@/components/CoachCard";
import MarkedCoach from "@/components/MarkedCoach";
import Illustration from "@/components/Illustration";
import { PhraseText } from "@/components/PhraseView";
import type { HistoryItem } from "@/lib/history";
import { paraWords } from "@/lib/markup";
import { audienceOf, type Profile } from "@/lib/profile";
import { speak, speakSequence, stopSpeaking } from "@/lib/recognizer";
import { gentleLine } from "@/lib/tone";
import { DETAIL, SITUATIONS, SKILL_WHY } from "@/lib/situations";
import { LESSON_FOR, measuredSkills, told, type LessonId } from "@/lib/skills";
import { detailOf } from "@/lib/progress";
import { useSpeakRun } from "@/lib/useSpeakRun";

export default function SituationView({
  id, p, history, onBack, onLesson, onHistory,
}: {
  id: string; p: Profile; history: HistoryItem[];
  onBack: () => void; onLesson: (l: LessonId) => void; onHistory: (h: HistoryItem) => void;
}) {
  const s = SITUATIONS.find((x) => x.id === id) ?? SITUATIONS[0];
  const lines = DETAIL[s.id] ?? [];
  const { flags } = measuredSkills(history);
  const said = told(p.hard);
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const sr = useSpeakRun(p.target);
  const lastRun = useRef<typeof sr.run>(null);
  lastRun.current = sr.run;

  const textOf = (i: number) => {
    const l = lines[i];
    return l.who === "them" ? l.text : paraWords({ phrases: l.phrases }).join(" ");
  };

  function hearAll() {
    if (playing) { stopSpeaking(); setPlaying(false); return; }
    setPlaying(true);
    speakSequence(lines.map((_, i) => textOf(i)), p.target, p.voiceName, () => setPlaying(false));
  }

  function say(i: number) {
    if (active !== i) sr.reset();
    setActive(i);
    sr.toggle(textOf(i), (r) => onHistory({ d: Date.now(), mode: "Learn", label: s.title, pct: r.score.pct, detail: `${r.wpm} wpm`, secs: Math.round(r.secs), skills: s.skills, ...detailOf(r.text, r.score.words) }));
  }

  const coachBody = sr.run ? {
    text: sr.run.text, native: p.native || "unknown", audience: audienceOf(p),
    speech: {
      pct: sr.run.score.pct, wpm: sr.run.wpm, pauses: sr.run.gaps,
      heardAs: sr.run.score.words.filter((w) => w.k === "sub").map((w) => `${w.word} -> heard "${w.heard.join(" ")}"`).slice(0, 20),
      missed: sr.run.score.words.filter((w) => w.k === "miss").map((w) => w.word).slice(0, 20),
    },
  } : null;

  return (
    <div className="stack">
      <button className="back" onClick={onBack}>{"←"} Learn</button>
      <div className="heroart"><Illustration scene={s.scene} bg={s.bg} /></div>
      <div>
        <span className="tag">{s.use}</span>
        <h2 style={{ fontSize: "1.3rem", marginTop: 2 }}>{s.title}</h2>
        <p className="small">{s.meta} &middot; audio from your device&apos;s voice</p>
      </div>
      <div className="row">
        <button className="btn" onClick={hearAll}>{playing ? "Stop" : "Hear the whole exchange"}</button>
        <span className="small">Then say your lines (blue).</span>
      </div>

      <div className="chat">
        {lines.map((l, i) =>
          l.who === "them" ? (
            <div className="msg them" key={i}>
              <span className="who">Them</span>
              <div className="ph"><PlayButton label="Hear this line" onClick={() => speak(l.text, p.target, 1, p.voiceName)} /><span className="t">{l.text}</span></div>
            </div>
          ) : (
            <div className="msg me" key={i}>
              <span className="who">You</span>
              {l.phrases.map((ph, j) => (
                <div className="ph" key={j}>
                  <PlayButton label="Hear this phrase" onClick={() => speak(paraWords({ phrases: [ph] }).join(" "), p.target, 1, p.voiceName)} />
                  <div><div className="t"><PhraseText phrase={ph} arrow={false} /></div><Contour tone={ph.tone} /></div>
                </div>
              ))}
              <div className="row">
                <button className={`btn sm${active === i && sr.listening ? " rec" : ""}`} onClick={() => say(i)}>{active === i && sr.listening ? "Stop" : "Say it"}</button>
                {active === i && <span className="small">{sr.listening ? sr.live || "Listening…" : sr.msg}</span>}
              </div>
              {active === i && sr.run && (
                <div>
                  <div className="score"><div className="big">{sr.run.score.pct}%</div><div><strong>words understood</strong><div className="small">{gentleLine(sr.run.score.pct, sr.run.score.words.filter((w) => w.k !== "ok").length)} About {sr.run.wpm} words per minute.</div></div></div>
                  <MarkedCoach phrases={l.phrases} results={sr.run.score.words} p={p} />
                  <p style={{ lineHeight: 1.8, marginTop: 6 }}>
                    {sr.run.score.words.map((w, k) => (
                      <span key={k}><span className={`w ${w.k}`} title={w.k === "sub" ? `Heard: ${w.heard.join(" ")}` : w.k === "miss" ? "Not heard" : undefined} onClick={() => w.k !== "ok" && speak(w.word, p.target, 0.75, p.voiceName)}>{w.word}</span>{" "}</span>
                    ))}
                  </p>
                </div>
              )}
            </div>
          ),
        )}
      </div>
      <p className="small"><span className="s">Blue</span> stressed &middot; <span className="m">underlined</span> main stress &middot; {"‿"} link &middot; the line shows how your voice should move. Your browser&apos;s speech recognition may send audio to its maker&apos;s service.</p>

      <CoachCard body={coachBody} ready={!!sr.run} idleHint="After you say a line, the coach turns the result into specific fixes." button="Get tips" privacy="Sends the text, your score and which words were misheard, never audio." p={p} />

      <h3>Skills in this situation</h3>
      {s.skills.map((k) => (
        <button className="skillcard" key={k} onClick={() => onLesson(s.lessons?.[k] ?? LESSON_FOR[k])}>
          <span className="r"><SkillIcon skill={k} /><strong>{k}</strong><Flag measured={flags[k]} said={said.includes(k)} /></span>
          <span className="small">{s.why?.[k] ?? SKILL_WHY[k]}</span>
          <small>4-minute lesson {"→"}</small>
        </button>
      ))}
    </div>
  );
}
