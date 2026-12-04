import type { HistoryItem } from "./history.ts";
import type { Hard } from "./profile.ts";

export const SKILLS = ["Stress and rhythm", "Linking", "Intonation", "Sounds", "Fluency"] as const;
export type Skill = (typeof SKILLS)[number];
export type LessonId = "link" | "key" | "pause" | "list" | "question" | "tap" | "weak";

export const HARD_SKILLS: Record<Hard, Skill[]> = {
  "People ask me to repeat myself": ["Stress and rhythm", "Sounds"],
  "I sound flat or robotic": ["Intonation", "Stress and rhythm"],
  "I speak too slowly or hesitate": ["Fluency"],
  "Certain sounds, like TH or R": ["Sounds"],
  "I freeze or feel nervous": ["Fluency"],
};

/** The skills each lesson practises, recorded with each attempt for the skill trends. */
export const LESSON_SKILLS: Record<LessonId, Skill[]> = {
  link: ["Linking"], key: ["Stress and rhythm", "Intonation"], pause: ["Fluency"], list: ["Intonation"], question: ["Intonation"], tap: ["Sounds"], weak: ["Stress and rhythm"],
};

export const LESSON_FOR: Record<Skill, LessonId> = {
  "Stress and rhythm": "key",
  Linking: "link",
  Intonation: "key",
  Sounds: "tap",
  Fluency: "pause",
};

export const told = (hard: Hard[]): Skill[] => [...new Set(hard.flatMap((h) => HARD_SKILLS[h] ?? []))];

const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const MIN_ATTEMPTS = 2; // one attempt is too noisy to call a weakness

/** Skills that the learner's attempts, across all history, show need work. Same thresholds as the meters. */
export function measuredSkills(history: HistoryItem[]): { flags: Partial<Record<Skill, boolean>>; attempts: number } {
  const free = history.filter((h) => h.m);
  const learn = history.filter((h) => h.pct !== null); // word scores from situations, lessons and practice texts
  const flags: Partial<Record<Skill, boolean>> = {};
  if (free.length >= MIN_ATTEMPTS) {
    const ms = free.map((h) => h.m!);
    const falls = ms.map((m) => m.falling).filter((f): f is number => f !== null);
    if (avg(ms.map((m) => m.range)) < 6 || (falls.length >= MIN_ATTEMPTS && avg(falls) < 55)) flags.Intonation = true;
    if (avg(ms.map((m) => m.artic)) < 5) flags["Stress and rhythm"] = true;
    if (avg(ms.map((m) => m.speakShare)) < 75) flags.Fluency = true;
  }
  if (learn.length >= MIN_ATTEMPTS && avg(learn.map((h) => h.pct as number)) < 80) flags.Sounds = true;
  return { flags, attempts: history.length };
}

export type Fix = { skill: Skill; evidence: "attempts" | "told" | "none" };

/** What to work on next: what the attempts show first, then what the learner said, then a good default. */
export function nextFix(hard: Hard[], flags: Partial<Record<Skill, boolean>>): Fix {
  const measured = SKILLS.find((s) => flags[s]);
  if (measured) return { skill: measured, evidence: "attempts" };
  const said = told(hard)[0];
  if (said) return { skill: said, evidence: "told" };
  return { skill: "Intonation", evidence: "none" };
}
