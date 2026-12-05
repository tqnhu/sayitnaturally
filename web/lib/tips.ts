import { METERS } from "./analysis.ts";
import type { CoachReply, CoachRequest } from "./coach.ts";
import { RULES } from "./rules.ts";

// Fixed advice generated from the numbers, used when AI coaching is unavailable. No AI and no cost.
type Fix = CoachReply["fixes"][number];

const r1 = (n: number) => String(Math.round(n * 10) / 10);

function prosodyTips(r: NonNullable<CoachRequest["results"]>): { strengths: string[]; fixes: Fix[] } {
  const strengths: string[] = [];
  const fixes: Fix[] = [];
  const m = (k: string) => METERS.find((x) => x.key === k)!;
  const inRange = (k: string, v: number) => v >= m(k).lo && v <= m(k).hi;

  if (r.range < m("range").lo) {
    fixes.push({
      rule: "key",
      why: `Your pitch moved ${r1(r.range)} semitones; natural speech moves 6 to 12.`,
      drill: 'Say "We need more time" three times. Raise your voice on "time".',
    });
  } else if (r.range > m("range").hi) {
    fixes.push({
      rule: "key",
      why: `Your pitch moved ${r1(r.range)} semitones, wider than the usual 6 to 12.`,
      drill: "Raise your voice on one main word per phrase and keep the others close in pitch.",
    });
  } else strengths.push("Your pitch moves in a natural range.");

  if (r.artic < m("artic").lo || r.rate < m("rate").lo) {
    fixes.push({
      rule: "shrink",
      why: `You spoke ${r1(r.artic)} syllables a second; natural is 5 to 6.5. Squash small words, not key words.`,
      drill: "Underline two key words. Say them clearly and run the words between them lightly.",
    });
  } else if (inRange("artic", r.artic)) strengths.push("Your speaking speed is natural.");

  if (r.speakShare < m("speakShare").lo || r.longPauses.length >= 3) {
    fixes.push({
      rule: "pause",
      why: `You spoke ${r.speakShare}% of the time${r.longPauses.length ? ` and paused over a second ${r.longPauses.length} times` : ""}.`,
      drill: "Slash each idea in your text. Say each chunk in one breath, with no pause inside.",
    });
  } else if (inRange("speakShare", r.speakShare)) strengths.push("Your pauses are well placed.");

  if (r.falling !== null && r.falling < m("falling").lo) {
    fixes.push({
      rule: "fall",
      why: `Only ${r.falling}% of your phrases ended with a fall; natural is 55 to 90%.`,
      drill: 'Say "We need more time", drop your voice on "time", and hold it a moment.',
    });
  } else if (r.falling !== null && inRange("falling", r.falling)) strengths.push("Your statements end with a clear fall.");

  return { strengths, fixes };
}

/** A guess at what a misheard word means, from the spelling of the target and the heard word. */
export function guessSound(target: string, heard: string): string | null {
  const t = target.toLowerCase();
  const h = heard.toLowerCase();
  if (t.startsWith("th") && /^[stdfz]/.test(h) && !h.startsWith("th")) return `The "th" in "${target}" may have sounded like "${h[0]}". Put the tip of your tongue between your teeth and push air softly.`;
  if (h.length < t.length && t.startsWith(h) && t.length - h.length <= 2) return `The ending of "${target}" may have been dropped. Say the last sound clearly.`;
  return null;
}

function speechTips(s: NonNullable<CoachRequest["speech"]>): { strengths: string[]; fixes: Fix[] } {
  const strengths: string[] = [];
  const fixes: Fix[] = [];
  if (s.pct >= 90) strengths.push("Almost every word was understood.");
  else if (s.pct >= 75) strengths.push("Most of your words were understood.");

  const heard = s.heardAs.map((x) => {
    const m = /^(.+?) -> heard "(.*)"$/.exec(x);
    return m ? { word: m[1], heard: m[2] } : null;
  }).filter((x): x is { word: string; heard: string } => x !== null);

  if (heard.length) {
    const guess = heard.map((h) => guessSound(h.word, h.heard)).find((g): g is string => g !== null);
    fixes.push({
      rule: "sound",
      why: `"${heard[0].word}" was heard as "${heard[0].heard}".${guess ? ` ${guess} (A guess from the spelling.)` : ""}`,
      drill: `Say each slowly three times, then the whole phrase: ${heard.slice(0, 3).map((h) => h.word).join(", ")}.`,
    });
  }
  if (s.missed.length) {
    fixes.push({
      rule: "sound",
      why: `Not heard: ${s.missed.slice(0, 4).join(", ")}. Small or fast words vanish when the start is too soft.`,
      drill: "Say the phrase slowly with a clear start on every word, then speed up a little.",
    });
  }
  return { strengths, fixes };
}

/** Built-in tips for a coaching request. Returns null when there is nothing to base them on. */
export function builtInTips(req: CoachRequest): CoachReply | null {
  if (!req.results && !req.speech) return null;
  const a = req.results ? prosodyTips(req.results) : { strengths: [], fixes: [] };
  const b = req.speech ? speechTips(req.speech) : { strengths: [], fixes: [] };
  const strengths = [...a.strengths, ...b.strengths];
  const fixes = [...b.fixes, ...a.fixes].slice(0, 3);
  const headline = fixes.length ? `Good effort. Next: ${RULES[fixes[0].rule].name.toLowerCase()}.` : "Your rhythm and clarity look natural. Keep practising.";
  return { headline, win: strengths[0] ?? "", fixes };
}
