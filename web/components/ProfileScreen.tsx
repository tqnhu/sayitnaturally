"use client";

import { useEffect, useState } from "react";
import { clearKey, getKey, isValidKey, maskKey, setKey } from "@/lib/aikey";
import { speak, voicesFor } from "@/lib/recognizer";
import { targetLabel, type Profile } from "@/lib/profile";
import type { HistoryItem } from "@/lib/history";

function Row({ label, value, step, onEdit }: { label: string; value: string; step: number; onEdit: (step: number) => void }) {
  return (
    <div className="prow">
      <div><strong>{label}</strong><small>{value || "Not set"}</small></div>
      <button className="link" onClick={() => onEdit(step)}>Change</button>
    </div>
  );
}

export default function ProfileScreen({
  p, history, onChange, onEdit, onReset,
}: {
  p: Profile; history: HistoryItem[];
  onChange: (patch: Partial<Profile>) => void; onEdit: (step: number) => void; onReset: () => void;
}) {
  const [voices, setVoices] = useState<string[]>([]);
  const [confirm, setConfirm] = useState(false);
  const [saved, setSaved] = useState("");
  const [draft, setDraft] = useState("");
  const [keyErr, setKeyErr] = useState("");

  useEffect(() => setSaved(getKey()), []);

  function saveKey() {
    if (!isValidKey(draft)) {
      setKeyErr("That does not look like a Gemini API key. It starts with AIza.");
      return;
    }
    if (setKey(draft)) {
      setSaved(draft.trim());
      setDraft("");
      setKeyErr("");
    } else setKeyErr("Could not save the key in this browser.");
  }

  function removeKey() {
    clearKey();
    setSaved("");
  }

  useEffect(() => {
    const load = () => setVoices(voicesFor(p.target).map((v) => v.name));
    load();
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, [p.target]);

  function exportData() {
    const blob = new Blob([JSON.stringify({ profile: p, history }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sayit-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="screen-body">
      <h1 style={{ fontSize: "1.5rem" }}>Profile</h1>
      <div className="card">
        <Row onEdit={onEdit} label="Language" value={`${targetLabel(p.target)}${p.native ? `, from ${p.native}` : ""}`} step={1} />
        <Row onEdit={onEdit} label="Where you need English" value={p.use.join(", ")} step={2} />
        <Row onEdit={onEdit} label="What feels hardest" value={p.hard.join(", ")} step={3} />
        <Row onEdit={onEdit} label="Daily goal" value={`${p.mins} minutes`} step={4} />
        <Row onEdit={onEdit} label="Coming up" value={p.soon} step={5} />
        <div className="prow"><div><strong>Name</strong><small>{p.name || "Not set"}</small></div><button className="link" onClick={() => onEdit(5)}>Change</button></div>
      </div>
      <div className="card">
        <label className="sel">Model voice
          <select value={p.voiceName} onChange={(e) => onChange({ voiceName: e.target.value })}>
            <option value="">Automatic (best on this device)</option>
            {voices.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </label>
        <button className="btn ghost sm" style={{ justifySelf: "start" }} onClick={() => speak("Say it naturally: let your voice fall at the end.", p.target, 1, p.voiceName)}>Test voice</button>
        <small>Voices come from your device and browser, so the choice differs between devices.</small>
      </div>
      <div className="card">
        <strong>AI coaching and mark-up</strong>
        <span className="small">{saved ? `Using your own Gemini API key (${maskKey(saved)}). No shared limits.` : "Using SayIt's shared AI, within fair-use limits. You can use your own Gemini API key instead."}</span>
        {saved ? (
          <button className="btn ghost sm danger" style={{ justifySelf: "start" }} onClick={removeKey}>Remove my key</button>
        ) : (
          <>
            <label className="sel">Your Gemini API key (optional)
              <input type="password" autoComplete="off" spellCheck={false} placeholder="AIza..." value={draft} onChange={(e) => setDraft(e.target.value)} />
            </label>
            <button className="btn ghost sm" style={{ justifySelf: "start" }} onClick={saveKey} disabled={!draft.trim()}>Save key</button>
            {keyErr && <span className="err">{keyErr}</span>}
          </>
        )}
        <small>Your key is saved only in this browser and sent only to Google&apos;s Gemini API, never to SayIt&apos;s server. Requests use your own Google AI account and its limits, and on a free plan Google may use what you send to improve its products. Use a key you can revoke, and remove it on shared devices.</small>
      </div>
      <div className="card soft">
        <strong>Stored only on this device</strong>
        <span className="small">Your profile and {history.length} saved attempt{history.length === 1 ? "" : "s"} never leave this device. Speech recognition in some browsers is processed by the browser&apos;s own service.</span>
        <div className="row" style={{ marginTop: 4 }}>
          <button className="btn ghost sm" onClick={exportData}>Export my data</button>
          {!confirm ? (
            <button className="btn ghost sm danger" onClick={() => setConfirm(true)}>Reset profile and history</button>
          ) : (
            <>
              <span className="small">This cannot be undone.</span>
              <button className="btn sm danger-fill" onClick={onReset}>Yes, delete everything</button>
              <button className="link" onClick={() => setConfirm(false)}>Cancel</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
