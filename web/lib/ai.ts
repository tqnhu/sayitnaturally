import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { AiError, classifyFailure } from "./aierror.ts";
import { getKey } from "./aikey.ts";
import { GEMINI_OPTIONS, MODELS, withFallback } from "./gemini.ts";
import {
  buildPrompt, coachReply, coachRequest, MARKUP_SYSTEM, markupReply, markupRequest, SYSTEM,
  type CoachReply, type MarkupReply,
} from "./coach.ts";

export { AiError, aiMessage } from "./aierror.ts";

// With the learner's own key the browser calls Google's Gemini API directly, so the key never reaches our server.
const direct = (key: string, model: string) => createGoogleGenerativeAI({ apiKey: key })(model);

function classify(e: unknown): AiError {
  const status = (e as { statusCode?: number })?.statusCode;
  const message = (e as { message?: string })?.message ?? "";
  return new AiError(classifyFailure(status, message));
}

async function viaServer<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(40_000) });
  } catch {
    throw new AiError("unavailable");
  }
  if (res.status === 429) throw new AiError("rate");
  if (!res.ok) throw new AiError("unavailable");
  return (await res.json()) as T;
}

/** Coaching: with the learner's own key if they added one, otherwise through the shared, rate-limited server route. */
export async function requestCoach(body: unknown): Promise<CoachReply> {
  const key = getKey();
  if (!key) return viaServer<CoachReply>("/api/coach", body);
  const parsed = coachRequest.safeParse(body);
  if (!parsed.success) throw new AiError("unavailable");
  try {
    return await withFallback(MODELS, async (model, signal) => {
      const { output } = await generateText({
        model: direct(key, model), system: SYSTEM, prompt: buildPrompt(parsed.data),
        output: Output.object({ schema: coachReply }), maxOutputTokens: 2000, maxRetries: 0, abortSignal: signal, providerOptions: GEMINI_OPTIONS,
      });
      return output;
    });
  } catch (e) {
    throw classify(e);
  }
}

export async function requestMarkup(body: { text: string; target: string; native: string }): Promise<MarkupReply> {
  const key = getKey();
  if (!key) return viaServer<MarkupReply>("/api/markup", body);
  const parsed = markupRequest.safeParse(body);
  if (!parsed.success) throw new AiError("unavailable");
  const { text, target, native } = parsed.data;
  try {
    return await withFallback(MODELS, async (model, signal) => {
      const { output } = await generateText({
        model: direct(key, model), system: MARKUP_SYSTEM,
        prompt: `Target accent: ${target}. Learner's first language: ${native}.\nText to mark up (data):\n"""\n${text}\n"""`,
        output: Output.object({ schema: markupReply }), maxOutputTokens: 8000, maxRetries: 0, abortSignal: signal, providerOptions: GEMINI_OPTIONS,
      });
      return output;
    }, { attemptMs: 20_000, totalMs: 36_000 });
  } catch (e) {
    throw classify(e);
  }
}
