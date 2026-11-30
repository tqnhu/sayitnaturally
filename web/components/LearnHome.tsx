"use client";

import { useState } from "react";
import { Flag, SkillIcon } from "@/components/Bits";
import Illustration from "@/components/Illustration";
import ProgressCard from "@/components/ProgressCard";
import { minutesToday, secondsToday, type HistoryItem } from "@/lib/history";
import type { Profile } from "@/lib/profile";
import { PRESETS } from "@/lib/presets";
import { rankSituations } from "@/lib/situations";
import { LESSON_FOR, measuredSkills, nextFix, SKILLS, told, type Skill } from "@/lib/skills";

const FIX_TITLE: Record<string, string> = { key: "Lift the key word of each phrase", link: "Linking a final consonant to a vowel" };

export default function LearnHome({
  p, history, greeting, onSituation, onLesson, onText, onProfile,
}: {
  p: Profile; history: HistoryItem[]; greeting: string;
  onSituation: (id: string) => void; onLesson: (id: "link" | "key") => void; onText: (sel: number) => void; onProfile: () => void;
}) {
  const [skill, setSkill] = useState<Skill | "">("");
  const { flags, attempts } = measuredSkills(history);
  const said = told(p.hard);
  const fix = nextFix(p.hard, flags);
  const lesson = LESSON_FOR[fix.skill];
  const mins = minutesToday(history);
  const ring = Math.min(1, secondsToday(history) / (p.mins * 60));
  const tiles = rankSituations(p.use, [...said, ...SKILLS.filter((s) => flags[s])]);
  const evidence =
    fix.evidence === "attempts" ? `Your attempts show this across ${attempts} attempt${attempts === 1 ? "" : "s"}.` :
    fix.evidence === "told" ? "You said this feels hardest." : "A good place to start.";

  return (
    <div className="stack">
      <div className="greet">
        <div><small>{greeting}</small><h2 style={{ fontSize: "1.3rem" }}>{p.name ? `Hi, ${p.name}` : "Hi there"}</h2></div>
        <button className="avatar" onClick={onProfile} aria-label="Open profile">{(p.name || "?").charAt(0).toUpperCase()}</button>
      </div>

      <div className="card">
        <div className="ring">
          <svg width="58" height="58" viewBox="0 0 58 58" role="img" aria-label={`${mins} of ${p.mins} minutes today`}>
            <circle cx="29" cy="29" r="24" fill="none" stroke="var(--line)" strokeWidth="7" />
            <circle cx="29" cy="29" r="24" fill="none" stroke="var(--good)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${ring * 150.8} 150.8`} transform="rotate(-90 29 29)" />
          </svg>
          <div><strong>{mins} of {p.mins} minutes today</strong><div className="small">Your daily goal. Speaking time counts.</div></div>
        </div>
      </div>

      {p.soon !== "Nothing specific" && (
        <div className="card"><span className="tag">Coming up: {p.soon.toLowerCase()}</span><span className="small">A prep plan for this is on its way. Until then, the situations below build the same skills.</span></div>
      )}

      <div className="card soft">
        <span className="tag">Fix next</span>
        <h3 style={{ fontSize: "1.05rem" }}>{FIX_TITLE[lesson]}</h3>
        <span className="small">{evidence}</span>
        <button className="btn" style={{ justifySelf: "start" }} onClick={() => onLesson(lesson)}>Open 4-minute lesson</button>
      </div>

      <div>
        <div className="row between" style={{ marginBottom: 8 }}>
          <h2>Situations for you</h2>
          <span className="small">{p.use.length ? p.use.join(", ") : "All"}</span>
        </div>
        <div className="scrollx" role="group" aria-label="Skill filter">
          <button className="chip" aria-pressed={skill === ""} onClick={() => setSkill("")}>All skills</button>
          {SKILLS.map((s) => (
            <button key={s} className="chip" aria-pressed={skill === s} onClick={() => setSkill(s)}>
              <SkillIcon skill={s} />{s}<Flag measured={flags[s]} said={said.includes(s)} />
            </button>
          ))}
        </div>
        <div className="legend"><span><span className="dotflag" /> your attempts show it</span><span><span className="dotflag said" /> you told us</span></div>
        <div className="tiles">
          {tiles.map((s) => (
            <button key={s.id} className={`tile${skill && !s.skills.includes(skill) ? " dim" : ""}${s.available ? "" : " soon"}`} disabled={!s.available} onClick={() => onSituation(s.id)}>
              <Illustration scene={s.scene} bg={s.bg} />
              <span className="tb">
                <strong>{s.title}</strong>
                <span className="tags">{s.skills.slice(0, 2).map((k) => <span key={k}><SkillIcon skill={k} />{k.split(" ")[0]}</span>)}</span>
                <small>{s.available ? s.meta : "Coming soon"}</small>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Practice texts</h2>
        <span className="small">Longer reads, marked up for stress and tone. Or paste your own.</span>
        <div className="chips">
          {PRESETS.map((x, i) => <button className="chip" key={x.id} onClick={() => onText(i)}>{x.name}</button>)}
          <button className="chip" onClick={() => onText(-1)}>My own text</button>
        </div>
      </div>

      <ProgressCard items={history} />
    </div>
  );
}
