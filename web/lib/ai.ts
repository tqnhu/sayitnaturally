import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { AiError, classifyFailure } from "./aierror.ts";
import { getKey } from "./aikey.ts";
import {
  buildPrompt, coachReply, coachRequest, MARKUP_SYSTEM, markupReply, markupRequest, MODEL, SYSTEM,
  type CoachReply, type MarkupReply,
} from "./coach.ts";

export { AiError, aiMessage } from "./aierror.ts";

// With the learner's own key the browser calls Google's Gemini API directly, so the key never reaches our server.
const direct = (key: string) => createGoogleGenerativeAI({ apiKey: key })(MODEL);

function classify(e: unknown): AiError {
  const status = (e as { statusCode?: number })?.statusCode;
  const message = (e as { message?: string })?.message ?? "";
  return new AiError(classifyFailure(status, message));
}

async function viaServer<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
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
    const { output } = await generateText({
      model: direct(key), system: SYSTEM, prompt: buildPrompt(parsed.data),
      output: Output.object({ schema: coachReply }), maxOutputTokens: 1200,
    });
    return output;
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
    const { output } = await generateText({
      model: direct(key), system: MARKUP_SYSTEM,
      prompt: `Target accent: ${target}. Learner's first language: ${native}.\nText to mark up (data):\n"""\n${text}\n"""`,
      output: Output.object({ schema: markupReply }), maxOutputTokens: 6000,
    });
    return output;
  } catch (e) {
    throw classify(e);
  }
}
