import { coachReply } from "../lib/coach.ts";
import type { HistoryItem } from "../lib/history.ts";
import { LESSONS } from "../lib/lessons.ts";
import { DECK, GOT_AFTER, parseRules, RULE_GUIDE, RULE_IDS, RULES, ruleOfTheDay, ruleSay, ruleStates } from "../lib/rules.ts";
import { parsePhrase } from "../lib/markup.ts";

let bad = 0;
const ok = (n: string, v: boolean) => {
  console.log(`${v ? "ok  " : "FAIL"} ${n}`);
  if (!v) bad++;
};

ok("eight rules to collect plus one general tip", DECK.length === 8 && RULE_IDS.length === 9 && !RULES.sound.deck);
ok("rule names are three to five words", DECK.every((r) => r.name.split(" ").length >= 3 && r.name.split(" ").length <= 5));
ok("every rule example parses with a main stress", RULE_IDS.every((id) => { const p = parsePhrase(RULES[id].ex, RULES[id].tone); return p.w.filter((w) => w.main).length >= 1; }));
ok("example text can be spoken without marks", ruleSay(RULES.tap) === "Could I get a latte" && !ruleSay(RULES.key).includes("{"));
ok("rules open lessons that exist", RULE_IDS.every((id) => RULES[id].lesson === null || RULES[id].lesson! in LESSONS));
ok("the AI is told about every rule", RULE_IDS.every((id) => RULE_GUIDE.includes(`${id} = ${RULES[id].name}`)));

// reply shape
const reply = { headline: "Good effort. Next: lift the key word.", win: "Your pauses are natural.", fixes: [{ rule: "key", why: "Your pitch moved 3.4 semitones.", drill: "Say it three times." }] };
ok("a short reply passes", coachReply.safeParse(reply).success);
ok("an unknown rule is rejected", !coachReply.safeParse({ ...reply, fixes: [{ ...reply.fixes[0], rule: "volume" }] }).success);
ok("a long headline is rejected", !coachReply.safeParse({ ...reply, headline: "x".repeat(130) }).success);
ok("at most three fixes", !coachReply.safeParse({ ...reply, fixes: [...reply.fixes, ...reply.fixes, ...reply.fixes, ...reply.fixes] }).success);

// deck
const m = (range: number, falling: number | null = 60, artic = 5.5, speakShare = 80) => ({ range, falling, artic, speakShare });
const free = (d: number, mm: ReturnType<typeof m>): HistoryItem => ({ d, mode: "Free", label: "Own text", pct: null, detail: "", m: mm });
const chunk = (d: number, pct: number, lesson: keyof typeof LESSONS): HistoryItem => ({ d, mode: "Learn", label: LESSONS[lesson].title, pct, detail: "" });
const st = (h: HistoryItem[], met: string[] = [], got: string[] = []) => Object.fromEntries(ruleStates(h, met, got).map((s) => [s.id, s]));

ok("a new learner has every rule as new", ruleStates([], [], []).every((s) => s.status === "new" && s.uses === 0));
ok("a rule shown in coaching is practising", st([], ["key"]).key.status === "practising");
ok("good recordings count as uses of the measured rules", st([free(1, m(7))]).key.uses === 1 && st([free(1, m(4))]).key.uses === 0);
ok("fall, shrink and pause are measured too", (() => { const s = st([free(1, m(7, 60, 5.5, 80))]); return s.fall.uses === 1 && s.shrink.uses === 1 && s.pause.uses === 1; })());
ok("a rule is got it after three good uses", st([free(1, m(7)), free(2, m(8)), free(3, m(9))]).key.status === "got" && st([free(1, m(7)), free(2, m(8))]).key.status === "practising");
ok("lesson rules count clean chunk attempts only", st([chunk(1, 90, "tap"), chunk(2, 84, "tap"), chunk(3, 100, "tap")]).tap.uses === 2);
ok("lesson chunks of another lesson do not count", st([chunk(1, 90, "link")]).tap.uses === 0 && st([chunk(1, 90, "link")]).link.uses === 1);
ok("the learner can mark a rule as got it", st([], [], ["list"]).list.status === "got");
ok("got it needs " + GOT_AFTER + " uses", GOT_AFTER === 3);

// rule of the day
const states = ruleStates([], [], []);
const mon = new Date(2026, 11, 7, 10).getTime();
ok("rule of the day is stable within a day", ruleOfTheDay(states, mon)!.id === ruleOfTheDay(states, mon + 5 * 36e5)!.id);
ok("rule of the day changes the next day", ruleOfTheDay(states, mon)!.id !== ruleOfTheDay(states, mon + 864e5)!.id);
ok("rule of the day skips rules that are got it", ruleOfTheDay(ruleStates([], [], DECK.slice(0, 7).map((r) => r.id)), mon)!.id === DECK[7].id);
ok("nothing to suggest when all are got it", ruleOfTheDay(ruleStates([], [], DECK.map((r) => r.id)), mon) === null);

// storage
ok("saved rules ignore unknown or broken data", parseRules('{"met":["key","zzz",3],"got":"x"}').met.join() === "key" && parseRules("nope").got.length === 0 && parseRules(null).met.length === 0);

process.exit(bad ? 1 : 0);
