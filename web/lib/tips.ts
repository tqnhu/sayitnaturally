import { METERS } from "./analysis.ts";
import type { CoachReply, CoachRequest } from "./coach.ts";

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
      issue: "Lift the key word of each phrase",
      why: `Your pitch moved about ${r1(r.range)} semitones; natural English usually moves 6 to 12. A flat voice makes every word sound equally important, which is tiring to listen to.`,
      drill: "Pick one sentence and say it three times. Each time, raise your pitch and stretch only the most important word, and let the rest sit lower. (Lesson: Lift the key word of each phrase.)",
    });
  } else if (r.range > m("range").hi) {
    fixes.push({
      issue: "Keep the big pitch jumps for the key word",
      why: `Your pitch moved about ${r1(r.range)} semitones, wider than the usual 6 to 12. Big jumps on many words can sound unsteady.`,
      drill: "Say a sentence with one clear rise on the main word and keep the other words close together in pitch.",
    });
  } else strengths.push("Your pitch moves in a natural range.");

  if (r.artic < m("artic").lo || r.rate < m("rate").lo) {
    fixes.push({
      issue: "Shrink the small words to speed up",
      why: `You spoke at about ${r1(r.artic)} syllables a second while talking; natural speech is 5 to 6.5. The speed comes from squashing small words like to, and, of into a quick "uh", not from rushing the important words.`,
      drill: "Read a phrase and underline its two or three key words. Say those clearly and run everything between them quickly and lightly.",
    });
  } else if (inRange("artic", r.artic)) strengths.push("Your speaking speed is natural.");

  if (r.speakShare < m("speakShare").lo || r.longPauses.length >= 3) {
    fixes.push({
      issue: "Pause between ideas, not between words",
      why: `You were speaking about ${r.speakShare}% of the time${r.longPauses.length ? ` and paused for over a second ${r.longPauses.length} times` : ""}. Natural speakers say a whole phrase in one breath, then pause.`,
      drill: "Draw a slash after each idea in your text. Say each slashed chunk in one breath, with no pause inside it.",
    });
  } else if (inRange("speakShare", r.speakShare)) strengths.push("Your pauses are well placed.");

  if (r.falling !== null && r.falling < m("falling").lo) {
    fixes.push({
      issue: "Let statements fall at the end",
      why: `Only ${r.falling}% of your phrases ended with a fall; natural English is 55 to 90%. A flat or rising end makes a statement sound unfinished.`,
      drill: "Say 'We need more time' and let your voice drop on 'time', then hold the low note a moment before you stop.",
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
  if (s.pct >= 90) strengths.push("A speech recogniser understood almost every word.");
  else if (s.pct >= 75) strengths.push("Most of your words were understood.");

  const heard = s.heardAs.map((x) => {
    const m = /^(.+?) -> heard "(.*)"$/.exec(x);
    return m ? { word: m[1], heard: m[2] } : null;
  }).filter((x): x is { word: string; heard: string } => x !== null);

  if (heard.length) {
    const guesses = heard.map((h) => guessSound(h.word, h.heard)).filter((g): g is string => g !== null).slice(0, 2);
    fixes.push({
      issue: "Check the words that were heard as something else",
      why: `${heard.slice(0, 3).map((h) => `"${h.word}" was heard as "${h.heard}"`).join("; ")}. That usually means a vowel or consonant was close to a different sound.${guesses.length ? " " + guesses.join(" ") + " (These are guesses from the spelling.)" : ""}`,
      drill: `Say each of these words slowly three times, then say the whole phrase again: ${heard.slice(0, 3).map((h) => h.word).join(", ")}.`,
    });
  }
  if (s.missed.length) {
    fixes.push({
      issue: "Give every word a clear start",
      why: `These words were not heard: ${s.missed.slice(0, 4).join(", ")}. Small or fast words often disappear when the start of the word is too soft.`,
      drill: "Say the phrase slowly, giving each word a clear start, then speed up a little. (Lesson: Linking a final consonant to a vowel.)",
    });
  }
  return { strengths, fixes };
}

/** Built-in tips for a coaching request. Returns null when there is nothing to base them on. */
export function builtInTips(req: CoachRequest): CoachReply | null {
  if (!req.results && !req.speech) return null;
  const a = req.results ? prosodyTips(req.results) : { strengths: [], fixes: [] };
  const b = req.speech ? speechTips(req.speech) : { strengths: [], fixes: [] };
  const strengths = [...a.strengths, ...b.strengths].slice(0, 3);
  const fixes = [...b.fixes, ...a.fixes].slice(0, 3);
  const headline = fixes.length
    ? strengths.length ? `${strengths[0].replace(/\.$/, "")}. Here is what to work on next.` : "Good effort. Here is what to work on next."
    : "Your rhythm and clarity look natural here. Keep practising to make it automatic.";
  return { headline, strengths, fixes };
}
