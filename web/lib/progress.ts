// What the Progress tab shows, worked out from the attempts saved on the device. Pure functions, so they can be tested.
import type { HistoryItem } from "./history.ts";
import { norm } from "./score.ts";
import { SKILLS, type Skill } from "./skills.ts";

const DAY = 864e5;
const startOfDay = (t: number) => new Date(t).setHours(0, 0, 0, 0);
const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** The extra detail saved with each spoken attempt: the text and the words that were not understood. */
export function detailOf(text: string, words: { word: string; k: string }[]): { t: string; miss: string[] } {
  const miss = [...new Set(words.filter((w) => w.k !== "ok").flatMap((w) => norm(w.word)))].slice(0, 20);
  return { t: text.slice(0, 300), miss };
}

// ---- A. This week -----------------------------------------------------------------------------------------------

export type WeekDay = { label: string; mins: number; today: boolean; future: boolean };
export type Week = { days: WeekDay[]; practised: number; minutes: number; attempts: number; pct: number | null; pctChange: number | null; todayMins: number };

const LABELS = ["M", "T", "W", "T", "F", "S", "S"];

/** Monday to Sunday of the week that contains `now`, in the learner's own time zone. */
export function thisWeek(items: HistoryItem[], now = Date.now()): Week {
  const today = startOfDay(now);
  const dow = (new Date(now).getDay() + 6) % 7;
  const monday = new Date(today);
  monday.setDate(monday.getDate() - dow);
  const bounds = Array.from({ length: 8 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.getTime();
  });
  const days: WeekDay[] = [];
  let practised = 0;
  let secs = 0;
  let attempts = 0;
  for (let i = 0; i < 7; i++) {
    const inDay = items.filter((h) => h.d >= bounds[i] && h.d < bounds[i + 1]);
    const s = inDay.reduce((n, h) => n + (h.secs ?? 0), 0);
    if (inDay.length) practised++;
    secs += s;
    attempts += inDay.length;
    days.push({ label: LABELS[i], mins: Math.round(s / 60), today: bounds[i] === today, future: bounds[i] > today });
  }
  const pctOf = (from: number, to: number) => {
    const v = items.filter((h) => h.d >= from && h.d < to && h.pct !== null).map((h) => h.pct as number);
    return v.length ? Math.round(avg(v)) : null;
  };
  const prevStart = new Date(monday);
  prevStart.setDate(monday.getDate() - 7);
  const pct = pctOf(bounds[0], bounds[7]);
  const prev = pctOf(prevStart.getTime(), bounds[0]);
  return {
    days, practised, minutes: Math.round(secs / 60), attempts, pct,
    pctChange: pct !== null && prev !== null ? pct - prev : null,
    todayMins: days.find((d) => d.today)?.mins ?? 0,
  };
}

// ---- B. Skills over time ----------------------------------------------------------------------------------------

/** A 0 to 100 score for each skill that one attempt practised. Free practice measurements are scaled to the native range in the meters. */
export function skillScores(h: HistoryItem): Partial<Record<Skill, number>> {
  const out: Partial<Record<Skill, number>> = {};
  if (h.m) {
    const parts = [h.m.range / 6];
    if (h.m.falling !== null) parts.push(h.m.falling / 55);
    out.Intonation = clamp(avg(parts) * 100);
    out["Stress and rhythm"] = clamp((h.m.artic / 5) * 100);
    out.Fluency = clamp((h.m.speakShare / 75) * 100);
  }
  if (h.pct !== null && h.skills) for (const k of h.skills) out[k] = h.pct;
  return out;
}

export type TrendStatus = "improving" | "steady" | "revisit" | "new";
export type SkillTrend = { skill: Skill; status: TrendStatus; level: number | null; weekly: (number | null)[]; n: number };

export const WEEKS = 6;
export const MIN_POINTS = 3; // fewer attempts than this would read noise as a trend

export function skillTrends(items: HistoryItem[], now = Date.now()): SkillTrend[] {
  const today = startOfDay(now);
  const since = now - WEEKS * 7 * DAY;
  return SKILLS.map((skill) => {
    const pts = items
      .filter((h) => h.d >= since && h.d <= now)
      .map((h) => ({ d: h.d, v: skillScores(h)[skill] }))
      .filter((p): p is { d: number; v: number } => p.v !== undefined)
      .sort((a, b) => a.d - b.d);
    const buckets: number[][] = Array.from({ length: WEEKS }, () => []);
    for (const p of pts) {
      const age = Math.floor((today - startOfDay(p.d)) / DAY);
      buckets[Math.max(0, Math.min(WEEKS - 1, WEEKS - 1 - Math.floor(age / 7)))].push(p.v);
    }
    const weekly = buckets.map((b) => (b.length ? Math.round(avg(b)) : null));
    if (pts.length < MIN_POINTS) return { skill, status: "new" as const, level: null, weekly, n: pts.length };
    const half = Math.floor(pts.length / 2);
    const older = avg(pts.slice(0, half).map((p) => p.v));
    const newer = avg(pts.slice(half).map((p) => p.v));
    const status: TrendStatus = newer - older >= 5 ? "improving" : newer < 70 ? "revisit" : "steady";
    return { skill, status, level: Math.round(newer), weekly, n: pts.length };
  });
}

// ---- D. Words ---------------------------------------------------------------------------------------------------

export type WordProgress = { easier: string[]; tricky: { word: string; misses: number }[] };

/** Words missed at some point that were understood in the learner's last two appearances, and words still missed last time. */
export function wordProgress(items: HistoryItem[]): WordProgress {
  const state = new Map<string, { misses: number; streak: number; last: "ok" | "miss"; lastD: number }>();
  const ordered = items.filter((h) => h.t !== undefined || h.miss).sort((a, b) => a.d - b.d);
  for (const h of ordered) {
    const missed = new Set(h.miss ?? []);
    const words = new Set([...norm(h.t ?? ""), ...missed]);
    for (const w of words) {
      if (w.length < 3) continue; // short words are often dropped by the recogniser and say little
      const s = state.get(w) ?? { misses: 0, streak: 0, last: "ok" as const, lastD: 0 };
      if (missed.has(w)) { s.misses++; s.streak = 0; s.last = "miss"; } else { s.streak++; s.last = "ok"; }
      s.lastD = h.d;
      state.set(w, s);
    }
  }
  const all = [...state.entries()];
  return {
    easier: all.filter(([, s]) => s.misses > 0 && s.last === "ok" && s.streak >= 2).sort((a, b) => b[1].lastD - a[1].lastD).map(([w]) => w).slice(0, 12),
    tricky: all.filter(([, s]) => s.last === "miss").sort((a, b) => b[1].misses - a[1].misses || b[1].lastD - a[1].lastD).map(([word, s]) => ({ word, misses: s.misses })).slice(0, 8),
  };
}

export type Then = { text: string; first: number; best: number; days: number };

/** The short phrase that improved most between the first try and the best try (needs a gain of 10 points or more). */
export function bestImprovement(items: HistoryItem[]): Then | null {
  const groups = new Map<string, HistoryItem[]>();
  for (const h of items) {
    if (h.t === undefined || h.pct === null || h.t.length > 120) continue;
    const k = norm(h.t).join(" ");
    if (k.split(" ").length < 2) continue; // single words belong to the word drill
    groups.set(k, [...(groups.get(k) ?? []), h]);
  }
  let best: Then | null = null;
  for (const g of groups.values()) {
    if (g.length < 2) continue;
    g.sort((a, b) => a.d - b.d);
    const first = g[0];
    const top = g.slice(1).reduce((m, h) => ((h.pct as number) > (m.pct as number) ? h : m));
    const gain = (top.pct as number) - (first.pct as number);
    if (gain >= 10 && (!best || gain > best.best - best.first)) best = { text: first.t as string, first: first.pct as number, best: top.pct as number, days: Math.round((top.d - first.d) / DAY) };
  }
  return best;
}

/** Best score so far for each situation, by its title. */
export function bestBySituation(items: HistoryItem[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const h of items) if (h.mode === "Learn" && h.pct !== null) m.set(h.label, Math.max(m.get(h.label) ?? 0, h.pct));
  return m;
}
