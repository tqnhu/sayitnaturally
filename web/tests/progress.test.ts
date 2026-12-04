import type { HistoryItem } from "../lib/history.ts";
import { bestBySituation, bestImprovement, detailOf, skillScores, skillTrends, thisWeek, wordProgress } from "../lib/progress.ts";

let bad = 0;
const ok = (name: string, v: boolean) => {
  console.log(`${v ? "ok  " : "FAIL"} ${name}`);
  if (!v) bad++;
};

const DAY = 864e5;
const now = new Date(2026, 11, 4, 15, 0).getTime(); // Friday 4 December 2026
const at = (daysAgo: number, hour = 10) => new Date(2026, 11, 4 - daysAgo, hour).getTime();
const L = (d: number, pct: number, extra: Partial<HistoryItem> = {}): HistoryItem => ({ d, mode: "Learn", label: "Ask for help or directions", pct, detail: "", secs: 120, ...extra });

// ---- A. week
const items: HistoryItem[] = [L(at(0), 80), L(at(1), 90), L(at(1, 14), 70), L(at(3), 60), L(at(8), 50), L(at(9), 70)]; // Fri, Thu x2, Tue; last week Thu, Wed
const w = thisWeek(items, now);
ok("week starts on Monday and has 7 days", w.days.length === 7 && w.days[0].label === "M" && w.days[4].today);
ok("days after today are marked future", w.days[5].future && w.days[6].future && !w.days[4].future);
ok("counts days practised", w.practised === 3);
ok("adds minutes", w.minutes === 8 && w.days[3].mins === 4 && w.days[4].mins === 2 && w.todayMins === 2);
ok("counts attempts this week only", w.attempts === 4);
ok("average score this week and the change from last week", w.pct === 75 && w.pctChange === 15);
const empty = thisWeek([], now);
ok("an empty week has no score", empty.pct === null && empty.pctChange === null && empty.practised === 0);
ok("Sunday still belongs to the same week", thisWeek([], new Date(2026, 11, 6, 20).getTime()).days[6].today);
ok("Monday starts a new week", thisWeek([L(at(1), 80)], new Date(2026, 11, 7, 9).getTime()).attempts === 0);

// ---- B. skills
const free: HistoryItem = { d: at(0), mode: "Free", label: "Own text", pct: null, detail: "", m: { range: 3, falling: 55, artic: 5, speakShare: 75 } };
const sc = skillScores(free);
ok("free practice scores are scaled to the native range", sc.Intonation === 75 && sc["Stress and rhythm"] === 100 && sc.Fluency === 100);
ok("learn attempts score the skills they practise", skillScores(L(at(0), 82, { skills: ["Linking", "Sounds"] })).Sounds === 82);
ok("learn attempts without skills score nothing", Object.keys(skillScores(L(at(0), 82))).length === 0);

const rising = [L(at(35), 50, { skills: ["Sounds"] }), L(at(28), 55, { skills: ["Sounds"] }), L(at(14), 66, { skills: ["Sounds"] }), L(at(1), 72, { skills: ["Sounds"] })];
const t = skillTrends(rising, now);
const sounds = t.find((x) => x.skill === "Sounds")!;
ok("a rising skill is improving", sounds.status === "improving" && sounds.level === 69 && sounds.n === 4);
ok("weekly points are oldest first with gaps", sounds.weekly.length === 6 && sounds.weekly[0] === 50 && sounds.weekly[5] === 72 && sounds.weekly[2] === null && sounds.weekly[3] === 66);
ok("a skill with too few attempts is new", t.find((x) => x.skill === "Linking")!.status === "new" && skillTrends(rising.slice(0, 2), now).find((x) => x.skill === "Sounds")!.status === "new");
const lowFlat = [30, 29, 28, 27].map((n, i) => L(at(i * 5), 55, { skills: ["Intonation"] }));
ok("low and flat is worth revisiting", skillTrends(lowFlat, now).find((x) => x.skill === "Intonation")!.status === "revisit");
const highFlat = [30, 29, 28, 27].map((n, i) => L(at(i * 5), 85, { skills: ["Fluency"] }));
ok("high and flat is steady", skillTrends(highFlat, now).find((x) => x.skill === "Fluency")!.status === "steady");
ok("attempts older than six weeks are ignored", skillTrends([L(at(50), 50, { skills: ["Sounds"] }), ...rising.slice(0, 2)], now).find((x) => x.skill === "Sounds")!.n === 2);

// ---- D. words
const text = "We found a problem with the data";
const seq: HistoryItem[] = [
  L(at(6), 50, { t: text, miss: ["problem", "data"] }),
  L(at(4), 80, { t: text, miss: ["data"] }),
  L(at(2), 100, { t: text, miss: [] }),
  L(at(0), 100, { t: text, miss: [] }),
];
const wp = wordProgress(seq);
ok("a word missed before and understood twice since got easier", wp.easier.includes("problem") && !wp.easier.includes("found"));
ok("a word understood twice after its last miss got easier", wp.easier.includes("data"));
ok("words never missed are not listed", !wp.easier.includes("with") && wp.tricky.length === 0);
const wp2 = wordProgress([...seq.slice(0, 2), L(at(1), 60, { t: text, miss: ["problem"] })]);
ok("a word missed last time is still tricky", wp2.tricky[0]?.word === "problem" && wp2.tricky[0].misses === 2 && !wp2.easier.includes("problem"));
ok("short words are left out", !wordProgress([L(at(1), 50, { t: "go to it", miss: ["to"] })]).tricky.some((x) => x.word === "to"));
ok("old attempts without words are ignored", wordProgress([L(at(1), 50)]).easier.length === 0);
const d = detailOf("Could we test it", [{ word: "Could", k: "ok" }, { word: "test", k: "sub" }, { word: "it", k: "miss" }]);
ok("detail keeps the text and the missed words, lower case", d.t === "Could we test it" && d.miss.join() === "test,it");

// ---- then and now
const then = bestImprovement(seq);
ok("finds the phrase that improved most", then !== null && then.first === 50 && then.best === 100 && then.days === 4);
ok("needs a gain of ten points", bestImprovement([L(at(5), 70, { t: "Hello there everyone" }), L(at(1), 75, { t: "Hello there everyone" })]) === null);
ok("ignores single words", bestImprovement([L(at(5), 20, { t: "Wednesday" }), L(at(1), 90, { t: "Wednesday" })]) === null);
ok("ignores long texts", bestImprovement([L(at(5), 20, { t: "word ".repeat(40) }), L(at(1), 90, { t: "word ".repeat(40) })]) === null);

// ---- best score per situation
const best = bestBySituation([L(at(3), 60), L(at(2), 85), L(at(1), 70), { ...L(at(1), 99), mode: "Free" }]);
ok("best score per situation counts Learn attempts only", best.get("Ask for help or directions") === 85);

process.exit(bad ? 1 : 0);
