"use client";

import { audienceOf, HARDS, MINS, NATIVES, SOONS, TARGETS, USES, type Profile } from "@/lib/profile";
import { rankSituations } from "@/lib/situations";
import { told } from "@/lib/skills";

export function Welcome({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  return (
    <div className="screen-body">
      <span className="tag">Welcome</span>
      <h1 style={{ fontSize: "1.8rem" }}>Say it naturally</h1>
      <p>Practise real situations, hear how natural speech works, and get clear fixes. Answer five quick questions and SayIt sets itself up for you.</p>
      <div className="card soft">
        <strong>Your answers stay on this device.</strong>
        <span className="small">No account. You can change or delete them any time in Profile.</span>
      </div>
      <button className="btn block" onClick={onStart}>Get started (about a minute)</button>
      <button className="link" style={{ justifySelf: "center" }} onClick={onSkip}>Look around first</button>
    </div>
  );
}

const toggle = <T,>(arr: T[], v: T): T[] => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function Opt({ on, label, sub, onClick, radio }: { on: boolean; label: string; sub?: string; onClick: () => void; radio?: boolean }) {
  return (
    <button className="opt" aria-pressed={on} onClick={onClick}>
      <span className="chk" style={radio ? { borderRadius: "50%" } : undefined} aria-hidden="true">{on ? (radio ? "•" : "✓") : ""}</span>
      <span className="t">
        {label}
        {sub && <small>{sub}</small>}
      </span>
    </button>
  );
}

export function Questions({
  p, step, edit, onChange, onStep, onFinish,
}: {
  p: Profile; step: number; edit: boolean;
  onChange: (patch: Partial<Profile>) => void; onStep: (n: number) => void; onFinish: () => void;
}) {
  const last = step === 5;
  return (
    <div className="screen-body">
      {!edit && (
        <div className="prog" aria-label={`Question ${step} of 5`}>
          {[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}
        </div>
      )}
      {step === 1 && (
        <>
          <div className="q"><h2>Which language are you learning?</h2><p className="small">This sets the accent, the voice and what the app listens for.</p></div>
          <label className="sel">I am learning
            <select value={p.target} onChange={(e) => onChange({ target: e.target.value })}>
              {TARGETS.map((t) => <option key={t.code} value={t.code}>{t.label}</option>)}
            </select>
          </label>
          <label className="sel">My first language is
            <select value={p.native} onChange={(e) => onChange({ native: e.target.value })}>
              <option value="">Not set</option>
              {NATIVES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <p className="small">Your first language tells the coach which sounds are likely to be tricky.</p>
        </>
      )}
      {step === 2 && (
        <>
          <div className="q"><h2>Where do you need it?</h2><p className="small">Choose all that apply. This picks your situations.</p></div>
          <div className="opts">{USES.map((u) => <Opt key={u.value} on={p.use.includes(u.value)} label={u.value} sub={u.sub} onClick={() => onChange({ use: toggle(p.use, u.value) })} />)}</div>
        </>
      )}
      {step === 3 && (
        <>
          <div className="q"><h2>What feels hardest?</h2><p className="small">Choose all that apply. We start there, then your own attempts take over.</p></div>
          <div className="opts">{HARDS.map((h) => <Opt key={h} on={p.hard.includes(h)} label={h} onClick={() => onChange({ hard: toggle(p.hard, h) })} />)}</div>
        </>
      )}
      {step === 4 && (
        <>
          <div className="q"><h2>How much time can you give?</h2><p className="small">A small daily goal works better than a big one.</p></div>
          <div className="opts">{MINS.map((m) => <Opt radio key={m} on={p.mins === m} label={`${m} minutes a day`} onClick={() => onChange({ mins: m })} />)}</div>
        </>
      )}
      {step === 5 && (
        <>
          <div className="q"><h2>Anything coming up?</h2><p className="small">Optional. We keep it in mind for your plan.</p></div>
          <div className="opts">{SOONS.map((o) => <Opt radio key={o} on={p.soon === o} label={o} onClick={() => onChange({ soon: o })} />)}</div>
          <label className="sel">What should we call you? (optional)
            <input type="text" value={p.name} maxLength={30} onChange={(e) => onChange({ name: e.target.value })} />
          </label>
        </>
      )}
      <div className="nav2">
        {edit ? <span /> : <button className="link" onClick={() => onStep(Math.max(1, step - 1))} style={{ visibility: step === 1 ? "hidden" : "visible" }}>{"←"} Back</button>}
        <span className="row">
          {!edit && <button className="link" onClick={() => (last ? onFinish() : onStep(step + 1))}>Skip</button>}
          <button className="btn" onClick={() => (edit || last ? onFinish() : onStep(step + 1))}>{edit ? "Save" : last ? "Build my plan" : "Next"}</button>
        </span>
      </div>
    </div>
  );
}

export function Plan({ p, onStart }: { p: Profile; onStart: () => void }) {
  const weak = told(p.hard);
  const n = rankSituations(p.use, weak).length;
  const aud = audienceOf(p);
  return (
    <div className="screen-body">
      <span className="tag">Your plan is ready</span>
      <h1 style={{ fontSize: "1.6rem" }}>{p.name ? `Thanks, ${p.name}.` : "Thanks."} Here is how SayIt is set up.</h1>
      <ul className="checklist">
        <li><span className="okc">{"✓"}</span><div><strong>{TARGETS.find((t) => t.code === p.target)?.label}</strong><div className="small">Accent, voice and listening set.{p.native ? ` Coaching knows you speak ${p.native}.` : ""}</div></div></li>
        <li><span className="okc">{"✓"}</span><div><strong>{n} situations{p.use.length ? ` for ${p.use.join(" and ").toLowerCase()}` : ""}</strong><div className="small">Ranked by what you find hardest. {aud === "general" ? "" : `Coaching is tuned for a ${aud}.`}</div></div></li>
        <li><span className="okc">{"✓"}</span><div><strong>{weak.length ? `Start with ${weak.slice(0, 2).join(" and ")}` : "Start with any skill"}</strong><div className="small">From what you told us. Your attempts will refine this.</div></div></li>
        <li><span className="okc">{"✓"}</span><div><strong>{p.mins} minutes a day</strong><div className="small">A goal ring, not a streak to lose.</div></div></li>
        {p.soon !== "Nothing specific" && <li><span className="okc">{"✓"}</span><div><strong>Coming up: {p.soon.toLowerCase()}</strong><div className="small">We will add prep for this as the library grows.</div></div></li>}
      </ul>
      <p className="small">Saved only on this device. Change anything in Profile.</p>
      <button className="btn block" onClick={onStart}>Start learning</button>
    </div>
  );
}
