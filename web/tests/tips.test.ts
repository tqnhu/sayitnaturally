import { builtInTips, guessSound } from "../lib/tips.ts";
import type { CoachRequest } from "../lib/coach.ts";

let bad = 0;
const ok = (n: string, v: boolean) => {
  console.log(`${v ? "ok  " : "FAIL"} ${n}`);
  if (!v) bad++;
};
const base = { dur: 20, rate: 4.5, artic: 5.6, speakShare: 82, group: 6, pausesPerMin: 4, longPauses: [] as string[], f0: 140, range: 8, falling: 70 };
const req = (o: Partial<typeof base> = {}): CoachRequest => ({ text: "", native: "French", audience: "general", results: { ...base, ...o } });

const good = builtInTips(req())!;
ok("natural speech gets no fixes", good.fixes.length === 0 && good.strengths.length >= 3);
const flat = builtInTips(req({ range: 3.5 }))!;
ok("flat pitch gives the key-word fix first", flat.fixes[0].issue.includes("key word") && flat.fixes[0].why.includes("3.5"));
ok("slow talking gives a reduction fix", builtInTips(req({ artic: 4.2 }))!.fixes.some((f) => f.issue.includes("small words")));
ok("many pauses gives a pause fix", builtInTips(req({ speakShare: 60 }))!.fixes.some((f) => f.issue.includes("Pause")));
ok("rising endings give a fall fix", builtInTips(req({ falling: 30 }))!.fixes.some((f) => f.issue.includes("fall")));
ok("wide pitch gives a steady-pitch fix", builtInTips(req({ range: 14 }))!.fixes[0].issue.includes("big pitch jumps"));
ok("at most three fixes", builtInTips(req({ range: 3, artic: 4, speakShare: 50, falling: 20 }))!.fixes.length === 3);
ok("headline mentions work to do", flat.headline.includes("work on"));

const speech = (o: Partial<NonNullable<CoachRequest["speech"]>> = {}): CoachRequest => ({ text: "", native: "unknown", audience: "general", speech: { pct: 80, wpm: 120, pauses: 1, heardAs: [], missed: [], ...o } });
const sp = builtInTips(speech({ heardAs: ['think -> heard "sink"', 'ready -> heard "read"'], missed: ["the"] }))!;
ok("misheard words are listed", sp.fixes[0].why.includes('"think" was heard as "sink"'));
ok("TH guess is flagged as a guess", sp.fixes[0].why.includes("th") && sp.fixes[0].why.includes("guesses"));
ok("missed words get their own fix", sp.fixes.some((f) => f.issue.includes("clear start")));
ok("a clear read gets a strength", builtInTips(speech({ pct: 95 }))!.strengths[0].includes("almost every word"));
ok("guess: dropped ending", guessSound("ready", "read")?.includes("ending") === true);
ok("guess: nothing for unrelated words", guessSound("cat", "dog") === null);
ok("nothing to base tips on returns null", builtInTips({ text: "", native: "x", audience: "general" } as CoachRequest) === null);
process.exit(bad ? 1 : 0);
