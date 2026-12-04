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
    : k === "key" ? "Your Gemini API key was rejected. Check it in Profile."
    : "This is unavailable right now. Your results are still correct.";
};

/** Maps a failed Gemini call to what the learner should do. Google reports a bad key as HTTP 400 "API key not valid". */
export function classifyFailure(status?: number, message = ""): AiErrorKind {
  if (status === 429) return "rate";
  if (status === 401 || status === 403) return "key";
  if (status === 400 && /api key/i.test(message)) return "key";
  return "unavailable";
}
