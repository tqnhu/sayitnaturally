import { isValidKey, maskKey } from "../lib/aikey.ts";
import { classifyFailure } from "../lib/aierror.ts";

let bad = 0;
const ok = (n: string, v: boolean) => {
  console.log(`${v ? "ok  " : "FAIL"} ${n}`);
  if (!v) bad++;
};
const good = "AIzaSy" + "B".repeat(33);
ok("accepts a well-formed Gemini key", isValidKey(good));
ok("accepts surrounding spaces", isValidKey(`  ${good} `));
ok("rejects an Anthropic key", !isValidKey("sk-ant-api03-" + "A".repeat(40)));
ok("rejects short keys", !isValidKey("AIza123"));
ok("rejects spaces inside", !isValidKey("AIzaSy" + "B".repeat(10) + " " + "B".repeat(20)));
ok("rejects empty", !isValidKey(""));
ok("mask hides the middle", maskKey(good).startsWith("AIzaSy") && maskKey(good).endsWith("BBBB") && !maskKey(good).includes("B".repeat(10)));

ok("429 is a rate limit", classifyFailure(429, "Resource exhausted") === "rate");
ok("403 is a key problem", classifyFailure(403, "denied") === "key");
ok("400 with API key not valid is a key problem", classifyFailure(400, "API key not valid. Please pass a valid API key.") === "key");
ok("other 400s are unavailable", classifyFailure(400, "Invalid JSON payload") === "unavailable");
ok("server errors are unavailable", classifyFailure(500, "boom") === "unavailable" && classifyFailure(undefined, "") === "unavailable");
process.exit(bad ? 1 : 0);
