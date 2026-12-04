"use client";

import { whenLabel, type HistoryItem } from "@/lib/history";

/** The full list of attempts, folded away at the bottom of Progress. */
export default function ProgressCard({ items }: { items: HistoryItem[] }) {
  return (
    <details className="card hist">
      <summary><h2>History</h2><span className="small">{items.length} attempt{items.length === 1 ? "" : "s"} on this device</span></summary>
      <div className="scroll" style={{ marginTop: 8 }}>
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Mode</th>
              <th>Text</th>
              <th className="num">Result</th>
            </tr>
          </thead>
          <tbody>
            {items.slice(0, 30).map((h) => (
              <tr key={h.d}>
                <td>{whenLabel(h.d)}</td>
                <td>{h.mode}</td>
                <td>{h.label}</td>
                <td className="num">{h.pct !== null ? `${h.pct}%` : h.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {items.length > 30 && <p className="small" style={{ marginTop: 8 }}>Showing the latest 30.</p>}
    </details>
  );
}
