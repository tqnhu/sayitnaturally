/** A calm, encouraging one-liner for a speaking result. Mistakes are "words to revisit", not failures. */
export function gentleLine(pct: number, revisit: number): string {
  const lead = pct >= 90 ? "Nice work." : pct >= 70 ? "Good progress." : "Good effort. This one is tricky.";
  const tail = revisit === 0 ? "" : revisit === 1 ? " One word to revisit." : ` ${revisit} words to revisit.`;
  return lead + tail;
}
