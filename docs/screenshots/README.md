# Screenshots

`iphone13/` holds 20 screens of the hosted app (`web/`) captured at 390 x 844 at 3x with Playwright's iPhone 13
emulation, plus `00-contact-sheet.png` with all of them side by side. Captured on 4 December 2026 from `master`
after the Progress tab and the new navigation (Learn, Practice, Progress; Profile from the avatar) were added.

What is shown: the first visit (welcome, questions, plan), Learn home with the week strip, all ten situations, an
order-food conversation with a scored phrase and coaching tips, a lesson, the three Progress views (week, skills,
words) and the word drill, Practice (meters and practice texts), Profile, and dark mode.

These are emulated, not from a real iPhone or the iOS Simulator. For the demo:
- Speech recognition is simulated: a scripted line was played with one misheard word to show the scored result.
- The profile ("Alex") and about 40 days of earlier attempts were pre-filled so Progress has something to show.
  The attempts are example data, not a real learner's. The light screens include the attempts made during the
  demo, so their Progress numbers differ a little from the dark screens.
- The Practice meters come from a synthetic test tone, not a human voice.
- Coaching shows the built-in tips, because no Gemini key was set in the capture environment.
