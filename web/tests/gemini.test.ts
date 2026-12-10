import { isKeyError, withFallback } from "../lib/gemini.ts";
import { AiError } from "../lib/aierror.ts";

// AbortSignal.timeout timers do not keep Node alive, so on a quiet machine (CI) the process would exit while a
// test is still waiting for its time limit. This timer keeps it running; process.exit at the end stops it.
setInterval(() => {}, 1000);

let bad = 0;
const ok = (n: string, v: boolean) => {
  console.log(`${v ? "ok  " : "FAIL"} ${n}`);
  if (!v) bad++;
};
const busy = Object.assign(new Error("This model is currently experiencing high demand"), { statusCode: 503 });

const calls: string[] = [];
const r1 = await withFallback(["a", "b", "c"], async (m) => { calls.push(m); if (m === "a") throw busy; return "from " + m; }, { attemptMs: 500, totalMs: 4000 });
ok("falls back to the next model when one is busy", r1 === "from b" && calls.join() === "a,b");

const calls2: string[] = [];
let threw: unknown = null;
try { await withFallback(["a", "b", "c"], async (m) => { calls2.push(m); throw Object.assign(new Error("API key not valid. Please pass a valid API key."), { statusCode: 400 }); }, { attemptMs: 500, totalMs: 4000 }); } catch (e) { threw = e; }
ok("a bad key stops at once", !!threw && calls2.join() === "a");

const calls3: string[] = [];
let last: unknown = null;
try { await withFallback(["a", "b"], async (m) => { calls3.push(m); throw new Error("fail " + m); }, { attemptMs: 500, totalMs: 4000 }); } catch (e) { last = e; }
ok("tries every model, then reports the last error", calls3.join() === "a,b" && (last as Error).message === "fail b");

const t0 = Date.now();
let slowErr: unknown = null;
try { await withFallback(["a", "b"], (m, signal) => new Promise((_, rej) => signal.addEventListener("abort", () => rej(new Error("timed out " + m)))), { attemptMs: 200, totalMs: 4000 }); } catch (e) { slowErr = e; }
ok("a model that hangs is cut off by its time limit", Date.now() - t0 < 1500 && (slowErr as Error).message.startsWith("timed out"));

const t1 = Date.now();
let budget: unknown = null;
try { await withFallback(["a", "b", "c", "d"], (m, signal) => new Promise((_, rej) => signal.addEventListener("abort", () => rej(new Error("slow " + m)))), { attemptMs: 800, totalMs: 2000 }); } catch (e) { budget = e; }
ok("the whole request stays inside its overall limit", Date.now() - t1 < 2600 && budget instanceof Error);

ok("key errors are recognised", isKeyError(new AiError("key")) && isKeyError(Object.assign(new Error("denied"), { statusCode: 403 })));
ok("busy and parse errors are not key errors", !isKeyError(busy) && !isKeyError(new Error("No object generated: could not parse the response.")));
process.exit(bad ? 1 : 0);
