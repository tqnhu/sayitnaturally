import { splitStress, type MWord, type Phrase } from "@/lib/markup";

const TONE = { fall: "↘", rise: "↗", level: "→" } as const;

export function Word({ w }: { w: MWord }) {
  const [pre, st, post] = splitStress(w);
  if (!st) return <>{w.word}</>;
  return (
    <>
      {pre}
      <b className={w.main ? "m" : "s"}>{st}</b>
      {post}
    </>
  );
}

/** One phrase with stress, main stress and links marked, ending in an arrow for the tone. */
export function PhraseText({ phrase, arrow = true }: { phrase: Phrase; arrow?: boolean }) {
  return (
    <>
      {phrase.w.map((w, i) => (
        <span key={i}>
          <Word w={w} />
          {w.link ? "‿" : " "}
        </span>
      ))}
      {arrow && <span className="tone">{TONE[phrase.tone]}</span>}
    </>
  );
}
