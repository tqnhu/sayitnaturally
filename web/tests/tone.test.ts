import { gentleLine } from "../lib/tone.ts";

let bad = 0;
const ok = (n: string, v: boolean) => {
  console.log(`${v ? "ok  " : "FAIL"} ${n}`);
  if (!v) bad++;
};
ok("high score is praised", gentleLine(95, 0) === "Nice work.");
ok("mid score is encouraged", gentleLine(75, 2) === "Good progress. 2 words to revisit.");
ok("low score stays kind", gentleLine(40, 1) === "Good effort. This one is tricky. One word to revisit.");
ok("no harsh words", !/wrong|fail|error|mistake|bad/i.test([gentleLine(10, 9), gentleLine(60, 3)].join(" ")));
process.exit(bad ? 1 : 0);
