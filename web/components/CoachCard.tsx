"use client";

import { useState } from "react";
import { AiError, requestCoach } from "@/lib/ai";
import { coachRequest, type CoachReply } from "@/lib/coach";
import { builtInTips } from "@/lib/tips";

export default function CoachCard({
  body,
  ready,
  idleHint,
  button = "Get coaching",
  privacy,
}: {
  body: Record<string, unknown> | null; // request body for /api/coach; null until there is something to coach
  ready: boolean;
  idleHint: string;
  button?: string;
  privacy: string;
}) {
  const [coach, setCoach] = useState<CoachReply | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [builtIn, setBuiltIn] = useState(false);

  // When AI coaching cannot answer, show fixed tips worked out from the numbers instead of nothing.
  function fallback(note: string) {
    const parsed = coachRequest.safeParse(body);
    const tips = parsed.success ? builtInTips(parsed.data) : null;
    if (tips) {
      setCoach(tips);
      setBuiltIn(true);
      setErr(note);
    } else {
      setErr("Coaching is unavailable right now. Your results are still correct.");
    }
  }

  async function go() {
    if (!body) return;
    setBusy(true);
    setErr("");
    setBuiltIn(false);
    try {
      setCoach(await requestCoach(body));
    } catch (e) {
      const kind = e instanceof AiError ? e.kind : "unavailable";
      fallback(
        kind === "key" ? "Your Gemini API key was rejected (check it in Profile), so here are built-in tips instead."
        : kind === "rate" ? "You are going fast, so here are built-in tips instead. Wait a minute for personalised coaching."
        : "AI coaching is busy or unavailable right now, so here are built-in tips based on your numbers.",
      );
    }
    setBusy(false);
  }

  return (
    <section className="card">
      <div className="row sp">
        <h2>Coaching</h2>
        <button className="btn sm" onClick={go} disabled={!ready || busy}>
          {busy ? "Coach is thinking…" : button}
        </button>
      </div>
      <p className="status">{busy ? "This can take up to 30 seconds. If the AI is busy you will get built-in tips instead." : ready ? privacy : idleHint}</p>
      {err && <p className={builtIn ? "status" : "err"}>{err}</p>}
      {coach && (
        <div style={{ marginTop: 12 }}>
          <h3>{coach.headline}</h3>
          {coach.strengths.length > 0 && (
            <ul className="tight">
              {coach.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          )}
          {coach.fixes.map((f, i) => (
            <div className="mt" key={i}>
              <strong>{f.issue}</strong>
              <div>{f.why}</div>
              <small>Try: {f.drill}</small>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
