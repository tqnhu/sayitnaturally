# User journey

How learners move through SayIt, what the app does at each step today, and what is still missing.
Status is as of 4 December 2026 (`master`). It is written from the product and a small amount of research on
learner barriers (classroom studies and teaching writing, not a survey of working adults), so treat the
personas as hypotheses to test with 5 to 10 interviews each.

## Who it is for

| | Student | Working professional |
|---|---|---|
| Context | University or college, often abroad or preparing to go | Uses English in meetings, calls and presentations |
| Goal | Speak up in class, join discussions, be understood by classmates | Sound clear and credible, lead a meeting without being asked to repeat |
| Time | Short bursts between classes | Commute, lunch, ten minutes before a call |
| Fear | Being judged by peers or a teacher | Being misunderstood in front of colleagues |
| Wants from an app | A private place to make mistakes, simple feedback | Practice that matches the job, little time cost, proof of progress |

The app does not ask which persona someone is. The profile question "Where do you need English?" (study, work,
everyday life) chooses their situations.

## The journey today

| # | Stage | What the learner does in SayIt now | Status | Still missing |
|---|---|---|---|---|
| 1 | Arrive | Opens the link on a phone. A welcome says answers stay on the device and no account is needed. | Built | An example of the app before committing; any way for new people to find it |
| 2 | Set up | Answers five short questions: language, first language, where they use English, what feels hardest, minutes a day (name and "anything coming up" are optional). | Built | A level question, so beginners and advanced speakers get different content |
| 3 | First session | Sees the Learn home: a daily goal ring, a "Next small step" card and situation tiles ranked for them. A student opens "Ask a question in a lecture"; a worker opens a meeting, stand-up or presentation. | Partly built | Only one student situation is finished; no guided "start here" for the very first visit |
| 4 | Get feedback | Hears the conversation, says their own lines, and gets a words-understood score, marked words and a gentle message. Coaching comes from Gemini, or built-in tips when AI is busy or off. | Built | The score is a speech recogniser's clarity, not a sound-by-sound check; coaching quality is untested with real learners |
| 5 | Improve | Opens a 4-minute lesson from a skill card, practises chunks, records or uploads a reading in Free practice for rhythm and pitch meters, or reads a ready-made text. | Partly built | Minimal-pair drills, retry with a best score, drills built from their own mistakes |
| 6 | Keep going | Sees the daily goal ring, the Progress tab (week, skill trends, words that got easier) and best scores on situation tiles; can export or delete all data. | Mostly built | Situation map, reminders, sync to a second device (streaks are postponed on purpose) |

## Moments that decide whether they come back
1. **The first feedback screen** (stage 4): it leads with what went well ("Nice work. One word to revisit.") and uses
   amber, never red, for words to revisit.
2. **The first visible improvement** (stage 5): is now shown by the Progress tab (skill trends, words that got easier, then and now) and best scores on tiles. It needs a few attempts over more than a week before the trends appear.
3. **The second visit** (stage 6): needs a reason to return, such as a reminder or a visible goal, and a way to measure it.

## Pain points and where they stand

| Pain point | Who | How SayIt answers it | Status |
|---|---|---|---|
| Fear of being judged | Student | Private practice, profile and history stay on the device | Resolved. Caveat: some browsers send speech to their own recognition service; the app says so |
| "I don't know what I'm doing wrong" | Both | Marked-up lines, scored words, coaching that explains why | Partly: no sound-by-sound check |
| Scores without a reason | Both | Stress, links and tone shown on every line; seven lessons explain the method | Mostly resolved |
| Few chances to speak | Student | Four situations, three practice texts, any text of their own | Partly: one student situation |
| Practice that does not fit the job | Worker | Three work situations and own-text practice | Partly: more situations are "Coming soon" |
| No time | Worker | 4-minute lessons and a daily goal | Partly: no reminders |
| Cannot tell if improving | Both | Skill dots from all history | Not yet: no chart over time |
| Losing motivation | Both | Gentle wording, amber not red, a goal ring with no penalty | Partly: streaks postponed |
| Sounds right but not natural | Worker | Rhythm and pitch meters in Free practice | Resolved in Free practice only; Learn scores words, not rhythm |
| Price and trust | Student | Free to use, data on the device, optional own Gemini key | Open: the shared AI depends on a free-tier key and its limits |

## What the learner sees, by screen
- **Welcome and five questions**, then **Your plan** (a checklist of what was set up from the answers).
- **Learn:** greeting, daily goal ring, coming-up card, Next small step, skill chips (filled dot: your practice suggests it,
  outlined dot: you told us), situation tiles, recent attempts.
- **Situation:** a chat with their lines marked up for stress, links and tone, a pitch-line picture per phrase, Listen and
  Say it with scoring, coaching, and the skills involved.
- **Lesson:** four steps (See it, Why, Try it, Use it), 4 minutes.
- **Free practice:** record or upload (rhythm and pitch meters, coaching) and practice texts (ready-made or their own).
- **Profile:** change any answer, pick a voice, add an optional Gemini key, export or delete data.

See `docs/ROADMAP.md` for what comes next and `docs/DESIGN.md` for the look.
