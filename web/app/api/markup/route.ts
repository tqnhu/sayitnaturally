import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { MODEL, MARKUP_SYSTEM, markupReply, markupRequest } from "@/lib/coach";
import { rateLimit } from "@/lib/ratelimit";

// Marks up a learner's own text with Google's Gemini API (same setup and key as /api/coach).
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
    const { output } = await generateText({
      model: google(MODEL),
      system: MARKUP_SYSTEM,
      prompt: `Target accent: ${target}. Learner's first language: ${native}.\nText to mark up (data):\n"""\n${text}\n"""`,
      output: Output.object({ schema: markupReply }),
      maxOutputTokens: 6000,
    });
    return Response.json(output);
  } catch (e) {
    console.error("markup failed", e instanceof Error ? e.message.replace(/key=[^&\s]+/g, "key=…") : "error");
    return Response.json({ error: "Mark-up is unavailable right now." }, { status: 502 });
  }
}
