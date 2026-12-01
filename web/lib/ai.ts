import { createAnthropic } from "@ai-sdk/anthropic";
import { generateText, Output } from "ai";
import { getKey } from "./aikey.ts";
import {
  buildPrompt, coachReply, coachRequest, MARKUP_SYSTEM, markupReply, markupRequest, SYSTEM,
  type CoachReply, type MarkupReply,
} from "./coach.ts";

export type AiErrorKind = "key" | "rate" | "unavailable";
export class AiError extends Error {
  kind: AiErrorKind;
  constructor(kind: AiErrorKind) {
    super(kind);
    this.kind = kind;
  }
}

export const aiMessage = (e: unknown): string => {
  const k = e instanceof AiError ? e.kind : "unavailable";
  return k === "rate" ? "You are going fast. Wait a minute, then try again."
    : k === "key" ? "Your Anthropic API key was rejected. Check it in Profile."
    : "This is unavailable right now. Your results are still correct.";
};

const DIRECT_MODEL = "claude-sonnet-5-5";

// With the learner's own key the browser calls Anthropic directly, so the key never reaches our server.
const direct = (key: string) =>
  createAnthropic({ apiKey: key, headers: { "anthropic-dangerous-direct-browser-access": "true" } })(DIRECT_MODEL);

function classify(e: unknown): AiError {
  const status = (e as { statusCode?: number })?.statusCode;
  if (status === 401 || status === 403) return new AiError("key");
  if (status === 429) return new AiError("rate");
  return new AiError("unavailable");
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
      output: Output.object({ schema: coachReply }), maxOutputTokens: 900,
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
      output: Output.object({ schema: markupReply }), maxOutputTokens: 4000,
    });
    return output;
  } catch (e) {
    throw classify(e);
  }
}
