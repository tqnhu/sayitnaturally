import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { SYSTEM, buildPrompt, coachReply, coachRequest } from "@/lib/coach";
import { GEMINI_OPTIONS, MODELS, withFallback } from "@/lib/gemini";
import { rateLimit } from "@/lib/ratelimit";

export const maxDuration = 40;

// Calls Google's Gemini API with the shared key in GOOGLE_GENERATIVE_AI_API_KEY (set in the Vercel project settings).
// Tries a few models with time limits, so a busy model never leaves the learner waiting. Without the key the route
// answers 503 and the app shows built-in tips instead.
export async function POST(req: Request) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return Response.json({ error: "AI coaching is not set up." }, { status: 503 });
  }
  const limited = await rateLimit(req);
  if (limited) return limited;
  const parsed = coachRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  try {
    const output = await withFallback(MODELS, async (model, signal) => {
      const { output } = await generateText({
        model: google(model),
        system: SYSTEM,
        prompt: buildPrompt(parsed.data),
        output: Output.object({ schema: coachReply }),
        maxOutputTokens: 2000,
        maxRetries: 0,
        abortSignal: signal,
        providerOptions: GEMINI_OPTIONS,
      });
      return output;
    });
    return Response.json(output);
  } catch (e) {
    console.error("coach failed", e instanceof Error ? e.message.replace(/key=[^&\s]+/g, "key=\u2026") : "error");
    return Response.json({ error: "Coaching is unavailable right now." }, { status: 502 });
  }
}
