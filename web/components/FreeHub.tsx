"use client";

import { useState } from "react";
import FreePractice from "@/components/FreePractice";
import TextPractice from "@/components/TextPractice";
import type { HistoryItem } from "@/lib/history";
import type { Profile } from "@/lib/profile";

/** Free practice: record your own reading, or practise a ready-made marked-up text. Both stay mounted so nothing is lost when switching. */
export default function FreeHub({ p, onHistory }: { p: Profile; onHistory: (h: HistoryItem) => void }) {
  const [part, setPart] = useState<"record" | "texts">("record");
  return (
    <div className="stack">
      <div className="seg" role="tablist" aria-label="Free practice">
        <button role="tab" aria-selected={part === "record"} onClick={() => setPart("record")}>Record or upload</button>
        <button role="tab" aria-selected={part === "texts"} onClick={() => setPart("texts")}>Practice texts</button>
      </div>
      <div hidden={part !== "record"}><FreePractice s={p} onHistory={onHistory} /></div>
      <div hidden={part !== "texts"}><TextPractice p={p} onHistory={onHistory} /></div>
    </div>
  );
}
