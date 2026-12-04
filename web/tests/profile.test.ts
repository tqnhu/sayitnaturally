import { audienceOf, EMPTY, parseProfile } from "../lib/profile.ts";
import { measuredSkills, nextFix, told } from "../lib/skills.ts";
import { minutesToday, type HistoryItem } from "../lib/history.ts";
import { rankSituations } from "../lib/situations.ts";

let bad = 0;
const ok = (n: string, v: boolean) => {
  console.log(`${v ? "ok  " : "FAIL"} ${n}`);
  if (!v) bad++;
};

ok("empty profile when nothing is saved", parseProfile(null, null).onboarded === false);
const saved = parseProfile(JSON.stringify({ target: "en-GB", native: "French", use: ["Work", "Bogus"], hard: ["I sound flat or robotic", "x"], mins: 15, soon: "An exam", name: "Linh", voiceName: "Samantha", onboarded: true }), null);
ok("keeps valid answers", saved.target === "en-GB" && saved.mins === 15 && saved.soon === "An exam" && saved.onboarded);
ok("drops unknown choices", saved.use.length === 1 && saved.hard.length === 1);
ok("rejects bad numbers and languages", parseProfile(JSON.stringify({ target: "xx", mins: 7 }), null).mins === 10 && parseProfile(JSON.stringify({ target: "xx" }), null).target === "en-US");
ok("survives corrupt data", parseProfile("{not json", null).target === EMPTY.target);
const mig = parseProfile(null, JSON.stringify({ target: "en-US", native: "Spanish", role: "worker", onboarded: true, voiceName: "Daniel" }));
ok("migrates older settings", mig.native === "Spanish" && mig.use[0] === "Work" && mig.voiceName === "Daniel" && mig.onboarded);
ok("audience from use", audienceOf({ use: ["Study"] }) === "student" && audienceOf({ use: ["Work"] }) === "worker" && audienceOf({ use: ["Study", "Work"] }) === "general" && audienceOf({ use: [] }) === "general");

const free = (range: number, artic = 5.5, speakShare = 85, falling: number | null = 70): HistoryItem => ({ d: 1, mode: "Free", label: "x", pct: null, detail: "", m: { range, falling, artic, speakShare } });
ok("one attempt is not enough", Object.keys(measuredSkills([free(3)]).flags).length === 0);
ok("narrow pitch over two attempts flags intonation", measuredSkills([free(3), free(4)]).flags.Intonation === true);
ok("good attempts flag nothing", Object.keys(measuredSkills([free(8), free(9)]).flags).length === 0);
ok("slow talking flags stress and rhythm", measuredSkills([free(8, 4.2), free(9, 4.4)]).flags["Stress and rhythm"] === true);
const learn = (pct: number): HistoryItem => ({ d: 1, mode: "Learn", label: "x", pct, detail: "" });
ok("low word scores flag sounds", measuredSkills([learn(60), learn(70)]).flags.Sounds === true);

ok("told maps struggles to skills", told(["I sound flat or robotic"]).join() === "Intonation,Stress and rhythm");
ok("attempts outrank what was said", nextFix(["I speak too slowly or hesitate"], { Intonation: true }).evidence === "attempts");
ok("what was said is next", nextFix(["I speak too slowly or hesitate"], {}).skill === "Fluency");
ok("default when nothing is known", nextFix([], {}).evidence === "none");

const day = new Date(2026, 10, 30, 12).getTime();
ok("minutes today ignores earlier days", minutesToday([{ d: day, mode: "Learn", label: "", pct: 80, detail: "", secs: 180 }, { d: day - 864e5 * 2, mode: "Learn", label: "", pct: 80, detail: "", secs: 600 }], day + 1000) === 3);

const r = rankSituations(["Work", "Everyday life"], ["Intonation"]);
ok("available situation comes first", r[0].id === "disagree");
ok("only the chosen contexts appear", r.every((s) => s.use !== "Study"));
ok("no choice shows everything", rankSituations([], []).length === 10);

import { DETAIL, SITUATIONS } from "../lib/situations.ts";
import { LESSON_FOR, SKILLS } from "../lib/skills.ts";
import { paraWords } from "../lib/markup.ts";
const done = SITUATIONS.filter((x) => x.available);
ok("all ten situations are finished", done.length === 10 && ["open", "standup", "lecture", "disagree", "delay", "intro", "group", "order", "small", "ask"].every((id) => done.some((x) => x.id === id)));
ok("every finished situation has a conversation", done.every((x) => (DETAIL[x.id] ?? []).length >= 4));
ok("the stand-up has six phrases of yours", DETAIL.standup.flatMap((l) => (l.who === "me" ? l.phrases : [])).length === 6);
ok("every phrase has a main stress word", done.every((x) => DETAIL[x.id].every((l) => l.who === "them" || l.phrases.every((p) => p.w.some((w) => w.main)))));
ok("phrase words keep their spelling", paraWords({ phrases: DETAIL.standup.flatMap((l) => (l.who === "me" ? l.phrases : [])) }).join(" ").includes("I'm waiting on access"));
ok("every skill opens a lesson", SKILLS.every((k) => ["link", "key", "pause", "list", "question", "tap", "weak"].includes(LESSON_FOR[k])));
ok("fluency has its own lesson", LESSON_FOR.Fluency === "pause");
ok("the presentation has seven phrases of yours", DETAIL.open.flatMap((l) => (l.who === "me" ? l.phrases : [])).length === 7);
ok("the list has rise, rise, fall", (() => { const t = DETAIL.open.flatMap((l) => (l.who === "me" ? l.phrases : [])).map((p) => p.tone).slice(3, 6).join(); return t === "rise,rise,fall"; })());
ok("the presentation opens the list lesson for intonation", SITUATIONS.find((x) => x.id === "open")?.lessons?.Intonation === "list");
ok("situation notes cover every skill of the presentation", (() => { const o = SITUATIONS.find((x) => x.id === "open")!; return o.skills.every((k) => !!o.why?.[k]); })());
const lec = DETAIL.lecture.flatMap((l) => (l.who === "me" ? l.phrases : []));
ok("the lecture has five phrases of yours", lec.length === 5);
ok("yes-or-no questions rise and question-word questions fall", lec[0].tone === "rise" && lec[1].tone === "fall" && lec[2].tone === "rise" && lec[3].tone === "rise");
ok("the lecture opens the question lesson for intonation", SITUATIONS.find((x) => x.id === "lecture")?.lessons?.Intonation === "question");
ok("lecture notes cover every skill", (() => { const o = SITUATIONS.find((x) => x.id === "lecture")!; return o.skills.every((k) => !!o.why?.[k]); })());
process.exit(bad ? 1 : 0);
