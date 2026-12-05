import type { MWord, Phrase } from "./markup.ts";
import type { WordResult } from "./score.ts";
import type { RuleId } from "./rules.ts";

export type MarkedWord = { mw: MWord; k: "ok" | "sub" | "miss"; phrase: number };
export type MarkedLine = { words: MarkedWord[]; rule: RuleId | null; note: string };

/**
 * Lay the recognised result over the marked-up line the learner just said: each word keeps its stress marks and
 * carries whether it was heard. The rule comes from the first word that was not heard well:
 * a key word -> lift it, a linked word -> join it, any other word -> check the sound.
 * Returns null if the result does not match the line word for word.
 */
export function markLine(phrases: Phrase[], results: WordResult[]): MarkedLine | null {
  const flat = phrases.flatMap((p, i) => p.w.map((mw) => ({ mw, phrase: i })));
  if (flat.length !== results.length) return null;
  const words: MarkedWord[] = flat.map((f, i) => ({ ...f, k: results[i].k }));
  const bad = words.find((w) => w.k !== "ok");
  if (!bad) return { words, rule: null, note: "Every word was heard. Say it again at your own speed." };
  if (bad.mw.main) return { words, rule: "key", note: `“${bad.mw.word}” is the key word. Say it clearly and lift your voice on it.` };
  if (bad.mw.link) return { words, rule: "link", note: `Join “${bad.mw.word}” to the next word, with no gap.` };
  return { words, rule: "sound", note: `Say “${bad.mw.word}” slowly three times, then the whole phrase.` };
}
