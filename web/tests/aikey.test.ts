import { isValidKey, maskKey } from "../lib/aikey.ts";

let bad = 0;
const ok = (n: string, v: boolean) => {
  console.log(`${v ? "ok  " : "FAIL"} ${n}`);
  if (!v) bad++;
};
const good = "sk-ant-api03-" + "A".repeat(40);
ok("accepts a well-formed key", isValidKey(good));
ok("accepts surrounding spaces", isValidKey(`  ${good} `));
ok("rejects other prefixes", !isValidKey("sk-" + "A".repeat(40)));
ok("rejects short keys", !isValidKey("sk-ant-abc"));
ok("rejects spaces inside", !isValidKey("sk-ant-" + "A".repeat(10) + " " + "A".repeat(20)));
ok("rejects empty", !isValidKey(""));
ok("mask hides the middle", maskKey(good).startsWith("sk-ant-api") && maskKey(good).endsWith("AAAA") && !maskKey(good).includes("A".repeat(10)));
process.exit(bad ? 1 : 0);
