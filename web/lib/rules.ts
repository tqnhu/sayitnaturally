// The fixed rules the coach picks from. Each fix in a coaching reply names one of these, so advice is short, repeatable
// and written once (and reviewed by a teacher), not invented each time. Pure code, so it can be tested.
import type { HistoryItem } from "./history.ts";
import { LESSONS } from "./lessons.ts";
import { parsePhrase, paraWords, type Phrase, type Tone } from "./markup.ts";
import type { LessonId } from "./skills.ts";

export const RULE_IDS = ["key", "shrink", "link", "pause", "list", "question", "tap", "fall", "sound"] as const;
export type RuleId = (typeof RULE_IDS)[number];

export type Rule = {
  id: RuleId;
  name: string; // 3 to 5 words, the thing to remember
  ex: string; // an example in mark-up notation
  tone: Tone;
  lesson: LessonId | null;
  deck: boolean; // "sound" is a general tip, not a rule to collect
  pick: string; // when the coach should choose it (also given to the AI)
};

export const RULES: Record<RuleId, Rule> = {
  key: { id: "key", name: "Lift the key word", ex: "We [need] more {time}", tone: "fall", lesson: "key", deck: true, pick: "pitch is flat or the pitch range is narrow" },
  shrink: { id: "shrink", name: "Small words shrink", ex: "I'd [like]_a [cup] of {tea}", tone: "fall", lesson: "weak", deck: true, pick: "speech is slow or every word is equally clear" },
  link: { id: "link", name: "Join the words", ex: "Could you [turn]_off the {light}", tone: "fall", lesson: "link", deck: true, pick: "words sound separate, or a final consonant is dropped before a vowel" },
  pause: { id: "pause", name: "One breath per idea", ex: "[Yes]terday I [fin]ished the {log}in page", tone: "level", lesson: "pause", deck: true, pick: "many or long pauses, or a low speaking share" },
  list: { id: "list", name: "Rise, rise, fall", ex: "{Pens}, {pa}per, and a {lap}top", tone: "fall", lesson: "list", deck: true, pick: "items in a list all end the same way" },
  question: { id: "question", name: "Rise for yes or no", ex: "is_it [a]vailable {on}line", tone: "rise", lesson: "question", deck: true, pick: "a yes or no question does not rise, or a question-word question does not fall" },
  tap: { id: "tap", name: "Tap the T", ex: "Could_I [get]_a {lat}te", tone: "rise", lesson: "tap", deck: true, pick: "a T between vowels sounds heavy, as in water, better, get a" },
  fall: { id: "fall", name: "Let statements fall", ex: "We [need] more {time}", tone: "fall", lesson: "key", deck: true, pick: "statements end flat or rising, so they sound unfinished" },
  sound: { id: "sound", name: "Check the sound", ex: "{Thurs}day", tone: "fall", lesson: null, deck: false, pick: "a word was heard as a different word, or a word was not heard (a guess about the sound, said as a guess)" },
};

export const DECK: Rule[] = RULE_IDS.map((id) => RULES[id]).filter((r) => r.deck);

export const ruleExample = (r: Rule): Phrase => parsePhrase(r.ex, r.tone);
export const ruleSay = (r: Rule): string => paraWords({ phrases: [ruleExample(r)] }).join(" ");

/** The rule list as text for the coach's instructions. */
export const RULE_GUIDE = RULE_IDS.map((id) => `${id} = ${RULES[id].name}: choose when ${RULES[id].pick}`).join("; ");

// ---- the learner's deck -----------------------------------------------------------------------------------------

export const GOT_AFTER = 3; // good uses before a rule counts as "got it"

/** An attempt that used the rule well. Four rules are measured on recordings; four by how cleanly the lesson chunks were said. */
const good = (id: RuleId, h: HistoryItem): boolean => {
  if (id === "key") return !!h.m && h.m.range >= 6;
  if (id === "fall") return !!h.m && h.m.falling !== null && h.m.falling >= 55;
  if (id === "shrink") return !!h.m && h.m.artic >= 5;
  if (id === "pause") return !!h.m && h.m.speakShare >= 75;
  const lesson = RULES[id].lesson;
  return !!lesson && h.mode === "Learn" && h.pct !== null && h.pct >= 85 && h.label === LESSONS[lesson].title;
};

export type RuleStatus = "new" | "practising" | "got";
export type RuleState = { id: RuleId; status: RuleStatus; uses: number };

export function ruleStates(history: HistoryItem[], met: string[], got: string[]): RuleState[] {
  return DECK.map((r) => {
    const uses = history.filter((h) => good(r.id, h)).length;
    const status: RuleStatus = got.includes(r.id) || uses >= GOT_AFTER ? "got" : met.includes(r.id) || uses > 0 ? "practising" : "new";
    return { id: r.id, status, uses };
  });
}

/** One rule a day that is not yet "got it", changing at midnight. */
export function ruleOfTheDay(states: RuleState[], now = Date.now()): RuleState | null {
  const open = states.filter((s) => s.status !== "got");
  if (!open.length) return null;
  const day = Math.floor(new Date(now).setHours(0, 0, 0, 0) / 864e5);
  return open[day % open.length];
}

export type RuleSave = { met: string[]; got: string[] };

export function parseRules(raw: string | null): RuleSave {
  try {
    const v = JSON.parse(raw || "{}") as Partial<RuleSave>;
    const ids = (a: unknown) => (Array.isArray(a) ? a.filter((x): x is string => typeof x === "string" && (RULE_IDS as readonly string[]).includes(x)) : []);
    return { met: ids(v.met), got: ids(v.got) };
  } catch {
    return { met: [], got: [] };
  }
}
