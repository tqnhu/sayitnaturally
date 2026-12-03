import type { Skill } from "@/lib/skills";
import type { Tone } from "@/lib/markup";
import { SKILLS } from "@/lib/skills";

const c = "var(--brand)";
export function SkillIcon({ skill }: { skill: Skill }) {
  switch (skill) {
    case "Stress and rhythm":
      return <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><rect x="2" y="9" width="3" height="7" rx="1" fill={c} /><rect x="7.5" y="3" width="3" height="13" rx="1" fill={c} /><rect x="13" y="8" width="3" height="8" rx="1" fill={c} /></svg>;
    case "Linking":
      return <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 12 q3 -8 7 -2 q4 -8 7 2" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" /></svg>;
    case "Intonation":
      return <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5 C6 3 8 6 10 10 S14 14 16 14" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" /></svg>;
    case "Sounds":
      return <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><circle cx="7" cy="9" r="3" fill={c} /><path d="M12 5 q3 4 0 8 M14.5 3 q5 6 0 12" fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" /></svg>;
    default:
      return <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M1 9 h2 l2 -5 l3 10 l3 -8 l2 3 h4" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
}
export { SKILLS };

/** Dot beside a skill: filled when the attempts show it, outlined when the learner said so. */
export function Flag({ measured, said }: { measured?: boolean; said?: boolean }) {
  if (measured) return <span className="dotflag" title="Your practice suggests it" />;
  if (said) return <span className="dotflag said" title="You told us" />;
  return null;
}

export function Contour({ tone }: { tone: Tone }) {
  const path = { fall: "M2 6 C30 6 50 10 70 18 S100 32 118 32", rise: "M2 30 C30 30 60 26 80 18 S104 8 118 5", level: "M2 18 L118 18" }[tone];
  const cx = tone === "fall" ? 60 : tone === "rise" ? 100 : 80;
  const cy = tone === "fall" ? 15 : tone === "rise" ? 12 : 18;
  return (
    <svg width="110" height="33" viewBox="0 0 120 36" role="img" aria-label={`Your voice should ${tone}`}>
      <path d={path} fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="4" fill="var(--acc)" />
    </svg>
  );
}

export function PlayButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button className="play" onClick={onClick} aria-label={label}>
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1 L9 5 L2 9z" fill="var(--brand)" /></svg>
    </button>
  );
}
