import { DETAIL, SITUATIONS } from "../lib/situations.ts";
import { paraText } from "../lib/markup.ts";

let bad = 0;
const check = (name: string, ok: boolean) => {
  if (!ok) {
    console.log(`FAIL ${name}`);
    bad++;
  }
};

for (const s of SITUATIONS) {
  const lines = DETAIL[s.id];
  check(`${s.id}: available only with content`, s.available === !!lines);
  if (!lines) continue;
  const phrases = lines.flatMap((l) => (l.who === "me" ? l.phrases : []));
  const n = Number(/^(\d+) phrases/.exec(s.meta)?.[1]);
  check(`${s.id}: tile says ${n} phrases but has ${phrases.length}`, n === phrases.length);
  check(`${s.id}: starts with the other speaker`, lines[0].who === "them");
  check(`${s.id}: lines alternate`, lines.every((l, i) => i === 0 || l.who !== lines[i - 1].who));
  for (const p of phrases) {
    const text = paraText({ phrases: [p] });
    check(`${s.id}: "${text}" has exactly one main stress`, p.w.filter((w) => w.main).length === 1);
    check(`${s.id}: "${text}" does not end with a link`, !p.w[p.w.length - 1].link);
    for (const w of p.w) check(`${s.id}: stress "${w.stress}" is inside "${w.word}"`, !w.stress || w.word.toLowerCase().includes(w.stress.toLowerCase()));
  }
}
console.log(bad ? `${bad} problem(s)` : "situations ok");
process.exit(bad ? 1 : 0);
