// Calling Gemini without hanging: try a short list of models, each with its own time limit and an overall deadline.
import { AiError, classifyFailure } from "./aierror.ts";

// Fast Flash models, in the order they are tried. If one is busy, slow or returns something unusable, the next is used.
export const MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.1-flash-lite"] as const;

export const ATTEMPT_MS = 12_000; // time limit for one model
export const TOTAL_MS = 28_000; // time limit for the whole request, all models together

/** A bad or unauthorised key will fail every model, so there is no point trying the others. */
export function isKeyError(e: unknown): boolean {
  if (e instanceof AiError) return e.kind === "key";
  const status = (e as { statusCode?: number })?.statusCode;
  const message = (e as { message?: string })?.message ?? "";
  return classifyFailure(status, message) === "key";
}

export async function withFallback<T>(
  models: readonly string[],
  run: (model: string, signal: AbortSignal) => Promise<T>,
  o: { attemptMs?: number; totalMs?: number; isFatal?: (e: unknown) => boolean } = {},
): Promise<T> {
  const attemptMs = o.attemptMs ?? ATTEMPT_MS;
  const totalMs = o.totalMs ?? TOTAL_MS;
  const isFatal = o.isFatal ?? isKeyError;
  const start = Date.now();
  let last: unknown = new Error("No model answered");
  for (const model of models) {
    const left = totalMs - (Date.now() - start);
    if (left < 1500) break;
    try {
      return await run(model, AbortSignal.timeout(Math.min(attemptMs, left)));
    } catch (e) {
      last = e;
      if (isFatal(e)) throw e;
    }
  }
  throw last;
}

/** Fixed settings for these short, structured replies: little thinking, so they are fast and fit the token limit. */
export const GEMINI_OPTIONS = { google: { thinkingConfig: { thinkingLevel: "low" as const } } };
