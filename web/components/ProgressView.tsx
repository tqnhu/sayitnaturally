"use client";

import { SkillIcon } from "@/components/Bits";
import ProgressCard from "@/components/ProgressCard";
import type { HistoryItem } from "@/lib/history";
import { bestImprovement, skillTrends, thisWeek, wordProgress, WEEKS, MIN_POINTS, type SkillTrend, type TrendStatus } from "@/lib/progress";
import type { Profile } from "@/lib/profile";
import { LESSON_FOR, type LessonId } from "@/lib/skills";

const LABEL: Record<TrendStatus, string> = { improving: "Improving", steady: "Steady", revisit: "Worth revisiting", new: "Not enough yet" };

function Spark({ t }: { t: SkillTrend }) {
  const pts = t.weekly.map((v, i) => (v === null ? null : { x: 4 + (i * 88) / (WEEKS - 1), y: 32 - (v / 100) * 28 })).filter((q): q is { x: number; y: number } => q !== null);
  if (t.status === "new" || !pts.length) return <span aria-hidden="true" />;
  const last = pts[pts.length - 1];
  return (
    <svg viewBox="0 0 96 36" width="96" height="36" role="img" aria-label={`${t.skill}: ${t.level ?? "no"} out of 100, ${LABEL[t.status].toLowerCase()}`}>
      <polyline points={pts.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r="4" fill="var(--acc)" />
    </svg>
  );
}

import { GOT_AFTER, RULES, ruleStates } from "@/lib/rules";
import { loadRules } from "@/lib/rulestore";

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

export default function ProgressView({
  p, history, onLesson, onDrill, onLearn,
}: {
  p: Profile; history: HistoryItem[];
  onLesson: (id: LessonId) => void; onDrill: (words: string[]) => void; onLearn: () => void;
}) {
  if (history.length === 0) {
    return (
      <div className="screen-body">
        <h1 style={{ fontSize: "1.5rem" }}>Progress</h1>
        <div className="card">
          <h2>Your first practice will appear here</h2>
          <p className="small">After a few attempts you will see your week, how each skill is changing, and the words that got easier. It all stays on this device.</p>
          <button className="btn" style={{ justifySelf: "start" }} onClick={onLearn}>Start in Learn</button>
        </div>
      </div>
    );
  }

  const w = thisWeek(history);
  const goal = Math.max(1, p.mins);
  const top = Math.max(goal * 1.2, ...w.days.map((d) => d.mins), 1);
  const left = goal - w.todayMins;
  const trends = skillTrends(history);
  const words = wordProgress(history);
  const then = bestImprovement(history);
  const saved = loadRules();
  const deck = ruleStates(history, saved.met, saved.got);
  const noWords = !words.easier.length && !words.tricky.length && !then;

  return (
    <div className="screen-body">
      <h1 style={{ fontSize: "1.5rem" }}>Progress</h1>

      <section className="card">
        <div className="row between"><h2>This week</h2><span className="small">Goal: {goal} min a day</span></div>
        <div className="wkgrid" role="img" aria-label={`Minutes per day this week: ${w.days.map((d) => `${d.label} ${d.mins}`).join(", ")}`}>
          {w.days.map((d, i) => (
            <div className="wkday" key={i}>
              <div className={`wkbar${d.mins >= goal ? " met" : ""}${d.future ? " future" : ""}`}>
                {d.mins > 0 && <i style={{ height: `${Math.min(100, (d.mins / top) * 100)}%` }} />}
                <span className="wkgoal" style={{ bottom: `${(goal / top) * 100}%` }} />
              </div>
              <span className={d.today ? "today" : undefined}>{d.label}</span>
            </div>
          ))}
        </div>
        <p>
          {w.practised === 0 ? "No practice yet this week. A few minutes today is a good start." : <><strong>{plural(w.practised, "day")}</strong> and <strong>{plural(w.minutes, "minute")}</strong> this week. </>}
          {left <= 0 ? "You met your goal today." : w.practised === 0 ? "" : `${plural(left, "more minute")} today meets your goal.`}
        </p>
        {w.attempts > 0 && (
          <div className="bigs">
            <div><span className="big">{w.attempts}</span><span className="small">phrases said</span></div>
            {w.pct !== null && <div><span className="big">{w.pct}%</span><span className="small">words understood</span></div>}
            {w.pctChange !== null && <div><span className="big">{w.pctChange > 0 ? "+" : w.pctChange < 0 ? "−" : ""}{Math.abs(w.pctChange)}</span><span className="small">points vs last week</span></div>}
          </div>
        )}
      </section>

      <section className="card">
        <div className="row between"><h2>Your skills</h2><span className="small">Last {WEEKS} weeks</span></div>
        <div>
          {trends.map((t) => (
            <button key={t.skill} className="skillrow" onClick={() => onLesson(LESSON_FOR[t.skill])} aria-label={`${t.skill}: ${LABEL[t.status]}. Open its lesson.`}>
              <span className="sr-name"><b><SkillIcon skill={t.skill} />{t.skill}</b><span className={`st ${t.status === "improving" ? "up" : t.status === "revisit" ? "rev" : "flat"}`}>{LABEL[t.status]}</span>
                {t.status === "new" && <small>{t.n} of {MIN_POINTS} attempts</small>}</span>
              <Spark t={t} />
            </button>
          ))}
        </div>
        <p className="small">Each line is your average score in attempts that practised the skill. Tap a skill to open its lesson. Labels need {MIN_POINTS} attempts, so one bad day is never read as a trend.</p>
      </section>

      {words.easier.length > 0 && (
        <section className="card">
          <h2>Words that got easier</h2>
          <p className="small">Missed before, understood in your last two tries.</p>
          <div className="wds">{words.easier.map((x) => <span key={x} className="wd ok">{x}</span>)}</div>
        </section>
      )}
      {words.tricky.length > 0 && (
        <section className="card">
          <h2>Still tricky</h2>
          <p className="small">Missed the last time you said them.</p>
          <div className="wds">{words.tricky.map((x) => <span key={x.word} className="wd rev">{x.word}</span>)}</div>
          <button className="btn" style={{ justifySelf: "start" }} onClick={() => onDrill(words.tricky.slice(0, 5).map((x) => x.word))}>Practise {plural(Math.min(5, words.tricky.length), "word")}</button>
        </section>
      )}
      {then && (
        <section className="card">
          <h2>Then and now</h2>
          <p className="small">&ldquo;{then.text}&rdquo;</p>
          <div className="cmp">
            <div><span className="small">First try</span><span className="big" style={{ color: "var(--acc)" }}>{then.first}%</span></div>
            <div><span className="small">Best try{then.days > 0 ? `, ${plural(then.days, "day")} later` : ""}</span><span className="big" style={{ color: "var(--good)" }}>{then.best}%</span></div>
          </div>
        </section>
      )}
      {noWords && <p className="small">Words you find tricky will appear here after a few more spoken attempts.</p>}

      <section className="card">
        <h2>My rules</h2>
        <p className="small">Eight rules of natural speech. A rule is &ldquo;got it&rdquo; after {GOT_AFTER} good uses, or when you mark it.</p>
        <div className="wds">
          {deck.map((d) => (
            <button key={d.id} className={`wd ${d.status === "got" ? "" : d.status === "practising" ? "rev" : "new"}`} onClick={() => onLesson(RULES[d.id].lesson ?? "key")}>
              {RULES[d.id].name} {d.status === "got" ? "✓" : d.status === "practising" ? `${d.uses}/${GOT_AFTER}` : ""}
            </button>
          ))}
        </div>
      </section>

      <ProgressCard items={history} />
    </div>
  );
}
