# Design: "Quiet Neutral"

Goal: a professional, minimalist, stress-free learning space. Mistakes are information to revisit, never alarms.
Tokens live at the top of `web/app/globals.css`; the app is styled only through them, in light and dark (system setting).

## Principles
- **One calm accent.** One brand colour, one warm tone ("worth revisiting"), one green for progress. Red is only for deleting.
- **Mistakes are information.** Misheard words, skill dots and messages use soft amber, never red. Wording is encouraging
  ("Next small step", "Nice work. Two words to revisit.", see `web/lib/tone.ts`).
- **Room to breathe.** Soft surfaces instead of borders, 16px body text, line height 1.6, 44px minimum touch targets.
- **Gentle motion.** 150 to 250 ms eases. Only the listening dot pulses, and reduced motion turns it off.

## Tokens
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` / `--card` | #faf9f6 / #ffffff | #17181a / #1f2124 | page and cards |
| `--ink` / `--mute` | #23272b / #5b6168 | #ecece8 / #a9abaf | text |
| `--brand` / `--brand-ink` | #28558f / #ffffff | #8db4ea / #0e2038 | buttons, links, stress marks |
| `--soft` | #eaeff6 | #252b35 | selected and quiet surfaces |
| `--acc` / `--accsoft` | #9a5b13 / #fbf1e0 | #e8b66e / #33291a | warm tone: revisit, dots, messages |
| `--good` | #1f7a4d | #6fcf9b | progress, scores |
| `--danger` | #b3261e | #ff9c94 | delete only |
| `--edge` | #7f7b6e | #70747a | control borders (3:1 or better) |

Fonts: Lora for headings, Noto Sans for text (`web/app/layout.tsx`), chosen for wide language and accent support.
Contrast was calculated: text pairs are at least 4.5:1 in both modes.
