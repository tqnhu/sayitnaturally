"use client";

import { useMemo, useState } from "react";
import { RuleExample } from "@/components/RulePictures";
import { RULES, ruleOfTheDay, ruleStates } from "@/lib/rules";
import { loadRules } from "@/lib/rulestore";
import { Flag, SkillIcon } from "@/components/Bits";
import Illustration from "@/components/Illustration";
import { minutesToday, secondsToday, type HistoryItem } from "@/lib/history";
import { bestBySituation, thisWeek } from "@/lib/progress";
import type { Profile } from "@/lib/profile";
import { LESSONS } from "@/lib/lessons";
import { rankSituations } from "@/lib/situations";
import { LESSON_FOR, measuredSkills, nextFix, SKILLS, told, type LessonId, type Skill } from "@/lib/skills";


export default function LearnHome({
  p, history, greeting, onSituation, onLesson, onProgress,
}: {
  p: Profile; history: HistoryItem[]; greeting: string;
  onSituation: (id: string) => void; onLesson: (id: LessonId) => void; onProgress: () => void;
}) {
  const [skill, setSkill] = useState<Skill | "">("");
  const { flags, attempts } = measuredSkills(history);
  const said = told(p.hard);
  const fix = nextFix(p.hard, flags);
  const lesson = LESSON_FOR[fix.skill];
  const mins = minutesToday(history);
  const week = thisWeek(history);
  const best = bestBySituation(history);
  const saved = useMemo(() => loadRules(), []);
  const day = ruleOfTheDay(ruleStates(history, saved.met, saved.got));
  const ring = Math.min(1, secondsToday(history) / (p.mins * 60));
  const tiles = rankSituations(p.use, [...said, ...SKILLS.filter((s) => flags[s])]);
  const evidence =
    fix.evidence === "attempts" ? `Your practice suggests this, across ${attempts} attempt${attempts === 1 ? "" : "s"}.` :
    fix.evidence === "told" ? "A gentle place to start. You said this feels hardest." : "A good place to start.";

  return (
    <div className="stack">
      <div className="greet">
        <div><small>{greeting}</small><h2 style={{ fontSize: "1.3rem" }}>{p.name ? `Hi, ${p.name}` : "Hi there"}</h2></div>
      </div>

      <div className="card">
        <div className="ring">
          <svg width="58" height="58" viewBox="0 0 58 58" role="img" aria-label={`${mins} of ${p.mins} minutes today`}>
            <circle cx="29" cy="29" r="24" fill="none" stroke="var(--line)" strokeWidth="7" />
            <circle cx="29" cy="29" r="24" fill="none" stroke="var(--good)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${ring * 150.8} 150.8`} transform="rotate(-90 29 29)" />
          </svg>
          <div><strong>{mins} of {p.mins} minutes today</strong><div className="small">Take your time. Small steps add up.</div></div>
        </div>
      </div>

      <button className="strip" onClick={onProgress}>
        <span><strong>This week:</strong> {week.practised === 0 ? "no practice yet" : `${week.practised} day${week.practised === 1 ? "" : "s"}, ${week.minutes} min`}</span>
        <b>Progress {"\u203A"}</b>
      </button>

      {day && (
        <div className="card">
          <span className="tag">Rule of the day</span>
          <strong>{RULES[day.id].name}</strong>
          <RuleExample id={day.id} p={p} />
          {RULES[day.id].lesson && <button className="btn sm" style={{ justifySelf: "start" }} onClick={() => onLesson(RULES[day.id].lesson!)}>Practise it</button>}
        </div>
      )}

      {p.soon === "A presentation" ? (
        <div className="card soft">
          <span className="tag">Coming up: a presentation</span>
          <strong>Prep: Open a presentation</strong>
          <span className="small">Greet, say what you will cover, and invite questions. 7 phrases, 5 minutes.</span>
          <button className="btn" style={{ justifySelf: "start" }} onClick={() => onSituation("open")}>Start prep</button>
        </div>
      ) : p.soon !== "Nothing specific" ? (
        <div className="card"><span className="tag">Coming up: {p.soon.toLowerCase()}</span><span className="small">A prep plan for this is on its way. Until then, the situations below build the same skills.</span></div>
      ) : null}

      <div className="card soft">
        <span className="tag">Next small step</span>
        <h3 style={{ fontSize: "1.05rem" }}>{LESSONS[lesson].title}</h3>
        <span className="small">{evidence}</span>
        <button className="btn" style={{ justifySelf: "start" }} onClick={() => onLesson(lesson)}>Start, 4 minutes</button>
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
        <div className="legend"><span><span className="dotflag" /> your practice suggests it</span><span><span className="dotflag said" /> you told us</span></div>
        <div className="tiles">
          {tiles.map((s) => (
            <button key={s.id} className={`tile${skill && !s.skills.includes(skill) ? " dim" : ""}${s.available ? "" : " soon"}`} disabled={!s.available} onClick={() => onSituation(s.id)}>
              <Illustration scene={s.scene} bg={s.bg} />
              <span className="tb">
                <strong>{s.title}</strong>
                <span className="tags">{s.skills.slice(0, 2).map((k) => <span key={k}><SkillIcon skill={k} />{k.split(" ")[0]}</span>)}</span>
                <small>{s.available ? s.meta : "Coming soon"}{best.has(s.title) && ` \u00B7 Best ${best.get(s.title)}%`}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
