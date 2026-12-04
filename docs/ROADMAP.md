# Roadmap

What is built, what comes next, and the evidence that gates each phase. There are no dates because none have been
agreed; each gate is evidence, not a deadline. The user journey and pain points this serves are in
`docs/USER-JOURNEY.md`. Status is as of 4 December 2026 (`master`).

## Shipped
- Hosted web app (Next.js on Vercel), phone first, calm "Quiet Neutral" theme in light and dark (`docs/DESIGN.md`).
- Profile built from five questions, saved only on the device; it configures the app (language, situations, skills, goal).
- Learn: personalised home, four finished situations (meeting disagreement, stand-up update, open a presentation, ask a
  question in a lecture) and five 4-minute lessons (linking, key word, one breath per idea, lists, questions).
- Free practice: record or upload for rhythm and pitch meters; ready-made and own-text practice with marked-up scripts.
- Scoring with the browser's speech recognition; gentle result wording.
- AI coaching and mark-up with Google Gemini (shared key in `GOOGLE_GENERATIVE_AI_API_KEY`, or the learner's own key),
  several models with time limits, rate limits, and built-in tips when AI is unavailable.
- Better built-in voices with a choice in Profile; export or delete all data.

## Phases and gates

```mermaid
flowchart TD
  S["Shipped<br/>profile, Learn, 4 situations, 5 lessons,<br/>Free practice, Gemini coaching, tips"]
  G0{{"Gate: tested on real phones<br/>with a real Gemini key"}}
  A["Phase A: trusted content<br/>teacher review, remaining situations"]
  G1{{"Gate: a named reviewer<br/>has signed off the content"}}
  B["Phase B: proof and habit<br/>usage counts, progress chart, reminders, level"]
  G2{{"Gate: learners return,<br/>against a target you set"}}
  C["Phase C: better scoring<br/>rhythm plus words, speech-to-text,<br/>minimal pairs, sound-level scoring"]
  G3{{"Gate: scores agree with a human<br/>listener on a test set"}}
  D["Phase D: reach<br/>accounts and sync, richer art and voices,<br/>teacher or employer views"]
  S --> G0 --> A --> G1 --> B --> G2 --> C --> G3 --> D
```

### Phase A: trusted content
- [ ] Teacher review of every stress mark, tone and lesson (`web/lib/situations.ts`, `web/components/LessonView.tsx`).
- [ ] Student situations: introduce yourself in class; agree and disagree in a group.
- [ ] Work and everyday situations: explain a delay to a client; order food; small talk; ask for help or directions.

### Phase B: proof and habit
- [ ] Usage counts that do not track people: sessions, finished situations, return visits.
- [ ] Progress chart over time and best score per situation or phrase.
- [ ] Reminders through an installable app.
- [ ] A level question, with beginner and advanced versions of the content.
- [ ] A guided "start here" for the very first visit.

### Phase C: better scoring
- [ ] Rhythm and words together in Learn (record while speaking; browser limits to test).
- [ ] Server-side speech-to-text for the same results on every browser (a cost and privacy choice).
- [ ] Minimal-pair drills tuned to the learner's first language (ship/sheep, think/sink, full/fool).
- [ ] Sound-by-sound scoring: forced alignment or a phoneme model for R, TH, H, vowel length and the flapped T.
- [ ] Stress detection and a pitch comparison with a model reading.

### Phase D: reach
- [ ] Accounts and sync across devices (changes the "everything stays on the device" promise; decide deliberately).
- [ ] Richer illustrations and cloud voices.
- [ ] Teacher or employer views.

## Backlog by priority
Effort is an estimate: S is days, M is a week or two, L is a month or more of focused work.

| Priority | Item | Why | Effort | Needs |
|---|---|---|---|---|
| 1 | Teacher review of all content | The content is hand-written and learners will trust it | S | A reviewer |
| 1 | Finish the student situations | Students have one playable situation | M each | Teacher review |
| 1 | Usage counts without tracking people | No evidence yet that anyone comes back | S to M | A privacy decision |
| 2 | Progress chart, best scores | "Can't tell if I'm improving" is unanswered | M | Nothing |
| 2 | Reminders via an installable app | No-time and motivation pain points | M | Nothing |
| 2 | Level question and two levels | One level fits nobody well | M | Content work |
| 2 | Remaining work and everyday situations | Tiles say "Coming soon" | M each | Teacher review |
| 3 | Rhythm and words together in Learn | The two modes split the product's strengths | M | Browser limits to test |
| 3 | Minimal-pair drills by first language | The most specific help for sounds | M | Teacher input |
| 3 | Server-side speech-to-text | Same results on every browser | L | A cost and privacy choice |
| 4 | Sound-by-sound scoring | Biggest quality gap versus pronunciation apps | L | Hosted backend and research |
| 4 | Accounts and sync | The profile does not follow a learner to a new phone | L | Changes the privacy promise |
| 4 | Richer illustrations and cloud voices | Polish | M | Budget |

## Open decisions and risks
- **Real devices.** Everything was tested in a headless browser with simulated speech recognition. No real phone, microphone
  or live Gemini call has been checked. This is the biggest unknown and the cheapest to resolve (gate 0).
- **Who reviews the content.** A named reviewer should sign off the stress marks, tones and lessons.
- **Speech recognition depends on the browser.** It works in Chrome, Edge and Safari, may send audio to the browser maker,
  and is unsupported in Firefox. The app says so, and Free practice still works.
- **Shared AI cost and quota.** The shared Gemini key runs on a free tier with limits not known here; free-tier content may
  be used by Google to improve its products. Built-in tips keep the coach useful when it fails.
- **Measuring success.** Decide what counts as coming back, then add privacy-respecting counts before building more.
- **Accounts versus privacy.** Everything is on the device today; accounts add syncing but change that promise.
- **Streaks.** Postponed on purpose; revisit once there is evidence of how often learners return.

## Known limitations
- The word score measures intelligibility through a speech recogniser that corrects as it goes; it is not a phoneme score.
- The pause count during live recognition is approximate (gaps between recognition events).
- The syllable counter is energy-based and can drift by about 10% from a true count.
- Native ranges are rough conversational English norms; other languages differ.
- Stress and tone marks are a teaching aid for General American English, not a measurement.
