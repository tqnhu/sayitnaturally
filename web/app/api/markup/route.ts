import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { MARKUP_SYSTEM, markupReply, markupRequest } from "@/lib/coach";
import { GEMINI_OPTIONS, MODELS, withFallback } from "@/lib/gemini";
import { rateLimit } from "@/lib/ratelimit";

export const maxDuration = 40;

// Marks up a learner's own text with Google's Gemini API (same key, models and time limits as /api/coach).
export async function POST(req: Request) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return Response.json({ error: "AI mark-up is not set up." }, { status: 503 });
  }
  const limited = await rateLimit(req);
  if (limited) return limited;
  const parsed = markupRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const { text, target, native } = parsed.data;
  try {
    const output = await withFallback(MODELS, async (model, signal) => {
      const { output } = await generateText({
        model: google(model),
        system: MARKUP_SYSTEM,
        prompt: `Target accent: ${target}. Learner's first language: ${native}.\nText to mark up (data):\n"""\n${text}\n"""`,
        output: Output.object({ schema: markupReply }),
        maxOutputTokens: 8000,
        maxRetries: 0,
        abortSignal: signal,
        providerOptions: GEMINI_OPTIONS,
      });
      return output;
    }, { attemptMs: 20_000, totalMs: 36_000 });
    return Response.json(output);
  } catch (e) {
    console.error("markup failed", e instanceof Error ? e.message.replace(/key=[^&\s]+/g, "key=\u2026") : "error");
    return Response.json({ error: "Mark-up is unavailable right now." }, { status: 502 });
  }
}
