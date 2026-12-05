"use client";

import { useEffect, useState } from "react";
import { AiError, requestCoach } from "@/lib/ai";
import { coachRequest, type CoachReply } from "@/lib/coach";
import { builtInTips } from "@/lib/tips";
import { RULES } from "@/lib/rules";
import { loadRules, markMet, setGot } from "@/lib/rulestore";
import type { Profile } from "@/lib/profile";
import { GotIt, PitchCompare, RuleExample } from "@/components/RulePictures";

export default function CoachCard({
  body,
  ready,
  idleHint,
  button = "Get coaching",
  privacy,
  p,
  pitch,
}: {
  body: Record<string, unknown> | null; // request body for /api/coach; null until there is something to coach
  ready: boolean;
  idleHint: string;
  button?: string;
  privacy: string;
  p?: Pick<Profile, "target" | "voiceName">;
  pitch?: number[]; // the real pitch track, when there is a recording
}) {
  const [coach, setCoach] = useState<CoachReply | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [builtIn, setBuiltIn] = useState(false);
  const [more, setMore] = useState(false);
  const [got, setGotIds] = useState<string[]>([]);
  useEffect(() => setGotIds(loadRules().got), []);

  function show(c: CoachReply) {
    setCoach(c);
    setMore(false);
    markMet(c.fixes.map((f) => f.rule).filter((r) => RULES[r].deck));
  }

  // When AI coaching cannot answer, show fixed tips worked out from the numbers instead of nothing.
  function fallback(note: string) {
    const parsed = coachRequest.safeParse(body);
    const tips = parsed.success ? builtInTips(parsed.data) : null;
    if (tips) {
      show(tips);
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
      show(await requestCoach(body));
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

  const first = coach?.fixes[0];
  const rest = coach?.fixes.slice(1) ?? [];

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
          {coach.win && <p className="status">✓ {coach.win}</p>}
          {first && <Fix fix={first} p={p} pitch={pitch} got={got} onGot={(id, v) => setGotIds(setGot(id, v).got)} />}
          {rest.length > 0 && !more && (
            <button className="btn sm ghost mt" onClick={() => setMore(true)}>
              {rest.length} more {rest.length === 1 ? "tip" : "tips"}
            </button>
          )}
          {more && rest.map((f, i) => <Fix key={i} fix={f} p={p} got={got} onGot={(id, v) => setGotIds(setGot(id, v).got)} />)}
        </div>
      )}
    </section>
  );
}

function Fix({ fix, p, pitch, got, onGot }: { fix: CoachReply["fixes"][number]; p?: Pick<Profile, "target" | "voiceName">; pitch?: number[]; got: string[]; onGot: (id: string, v: boolean) => void }) {
  const r = RULES[fix.rule];
  return (
    <div className="mt rulecard">
      <strong>{r.name}</strong>
      <RuleExample id={fix.rule} p={p} />
      {fix.rule === "key" && pitch && pitch.length > 0 && <PitchCompare st={pitch} />}
      <div>{fix.why}</div>
      <small>Try: {fix.drill}</small>
      {r.deck && (
        <div className="mt">
          <GotIt on={got.includes(r.id)} onChange={(v) => onGot(r.id, v)} />
        </div>
      )}
    </div>
  );
}
