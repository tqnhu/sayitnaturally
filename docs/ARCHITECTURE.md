# Architecture

Two apps live in this repo. The **hosted web app** in `web/` (Next.js on Vercel) is the live product; its voice and API flow is described first. The original single-file claude.ai artifact, `app/index.html`, is described from "Single-file app" onward.

## Hosted web app: voice and API flow (`web/`)

How a learner's voice is processed, and where APIs are called. A visual version with the same content was
drawn as a claude.ai artifact (private to the owner). Audio never reaches SayIt's server or Gemini. Only
measurements, text and misheard words are sent to the coach.

Legend: **B** = runs in the browser, **S** = browser's own speech service (outside SayIt's control), **V** = SayIt server on Vercel.

```mermaid
flowchart LR
  subgraph L1["Lane 1: say a line (Learn, Practice text, Word practice)"]
    direction LR
    a1["Tap Say it (B)<br/>useSpeakRun.ts"] --> a2["Speech to text (S)<br/>webkitSpeechRecognition"]
    a2 --> a3["Live words and gaps (B)<br/>recognizer.ts"]
    a3 --> a4["Score words (B)<br/>score.ts: align, ok/sub/miss"]
    a4 --> a5["Result and history (B)<br/>localStorage"]
  end
  subgraph L2["Lane 2: record or upload (Free practice)"]
    direction LR
    b1["MediaRecorder or file (B)"] --> b2["decodeAudioData (B)"]
    b2 --> b3["Resample 8 kHz mono + 1 kHz band-pass (B)<br/>audio.ts"]
    b3 --> b4["analyse() (B)<br/>analysis.ts"]
    b4 --> b5["Meters and pitch line (B)"]
  end
  a5 -. "user taps Get coaching" .-> c0
  b5 -. "user taps Get coaching" .-> c0
  c0{{"requestCoach (lib/ai.ts)"}}
  c0 -- "no personal key" --> c1["POST /api/coach (V)"]
  c0 -- "own key in Profile" --> c3["Gemini, called directly from the browser"]
  c1 --> c2["Gemini via withFallback (V)"]
  c2 --> d["CoachCard: headline, win, up to 3 rule tips"]
  c3 --> d
  c1 -. "503, 429, 502 or timeout" .-> e["Built-in tips from the same numbers<br/>lib/tips.ts"]
  e --> d
```

### Lane 1: live speech (`lib/useSpeakRun.ts`, `lib/recognizer.ts`, `lib/score.ts`)
1. Tapping "Say it" stops any playing voice (the microphone cannot listen while one plays), cuts off any older recognition, then starts a new one.
2. The browser's `SpeechRecognition` / `webkitSpeechRecognition` (Chrome, Edge, Safari) returns interim and final text. The browser may send audio to its maker's service; SayIt cannot control that.
3. Gaps longer than 0.7 s between results are counted as pauses.
4. `scoreSpeech` cleans both texts (`norm`), lines them up word by word with edit distance (`align`), and marks each target word `ok`, `sub` (heard as another word) or `miss`. It returns percent understood and the words; words per minute comes from the elapsed time.
5. Results are saved to history in `localStorage`; `markLine` (Learn) lays them over the marked-up line.

**One recognition at a time.** Browsers allow a single live recognition, and a stopped one can fire its end event late. So:
- `startRecognition` keeps one module-level live recognition; starting a new one detaches the old one's handlers and aborts it, then waits 300 ms for the microphone to free up.
- `useSpeakRun` keeps a run token and an `on` ref. Only the newest run may update the screen, and a tap reads `on.current` rather than a stale render value (otherwise tapping Say it on another line while one was listening was treated as Stop).
- If `start()` throws, the run ends with `start-failed` and the user sees "The microphone was busy. Tap Say it to try again."

### Lane 2: recordings (`lib/audio.ts`, `lib/analysis.ts`)
`getUserMedia` + `MediaRecorder`, or an uploaded .m4a/.mp3/.wav, is decoded with `decodeAudioData`, then rendered twice through `OfflineAudioContext`: mono at 8 kHz, and the same audio through a 1 kHz band-pass (Q 0.6) used to find syllables. `analyse()` is a pure function (also run in Node by the tests): 10 ms frames give pauses and speaking share, 20 ms frames give the pitch track (`Analysis.st`, semitones around the median). Nothing is uploaded. Only this lane has a real pitch track, which the coaching card draws for the "Lift the key word" rule.

### Lane 3: the coach API (`lib/ai.ts`, `app/api/*`, `lib/gemini.ts`)
The request body holds measurements, the text read and which words were misheard or missed, never audio (`coachRequest` in `lib/coach.ts`).

```mermaid
sequenceDiagram
  participant B as Browser
  participant V as SayIt server (Vercel)
  participant G as Google Gemini
  alt No personal key (default)
    B->>V: POST /api/coach (JSON: numbers, text, heard words)
    V->>V: key set? (else 503) / rate limit (else 429) / schema valid? (else 400)
    V->>G: generateText, Output.object(coachReply), models tried in order
    G-->>V: structured reply
    V-->>B: 200 JSON (or 502)
  else Learner's own Gemini key
    B->>G: same call made directly (key never reaches SayIt)
    G-->>B: structured reply
  end
  B->>B: on any failure show built-in tips (lib/tips.ts)
```

- **Route checks** (`app/api/coach/route.ts`, `maxDuration = 40`): `GOOGLE_GENERATIVE_AI_API_KEY` present, else 503; `rateLimit`, else 429 with `Retry-After`; `coachRequest.safeParse`, else 400.
- **Rate limits** (`lib/ratelimit-core.ts`): 8 a minute and 40 an hour per visitor, 400 an hour for everyone. Counts live in Vercel's Runtime Cache with an in-memory fallback; counting is approximate by design.
- **Model fallback** (`lib/gemini.ts`, `withFallback`): `gemini-3.8-flash`, then `gemini-3.6-flash`, then `gemini-3.1-flash-lite`; 12 s per model, 28 s overall. A rejected key stops at once, since every model would fail the same way. Low thinking level keeps replies fast.
- **Reply** (`coachReply`): `headline` (max 12 words), `win`, and at most 3 `fixes`, each `{ rule, why, drill }` where `rule` is one of the nine ids in `lib/rules.ts`. The prompt includes `RULE_GUIDE` so the model chooses from a fixed, teacher-reviewable list.
- **`/api/markup`** (mark up the learner's own text) follows the same two routes, rate limit and fallback, with 20 s per model and 36 s overall, and text capped at 1,500 characters.
- **Failure handling** (`components/CoachCard.tsx`): a rejected key, a 429, or any other failure shows built-in tips worked out from the same numbers, so there is always a result.
- The voices ("Hear it", "Slow") use the device's `speechSynthesis`. No API call is made.

### Who sees what
| Data | Browser | Browser's speech service | SayIt server | Gemini |
|---|---|---|---|---|
| Microphone audio, live speech | yes | may receive it | no | no |
| Recorded or uploaded file | analysed here | no | no | no |
| Pitch, pause and speed numbers | yes | no | only on "Get coaching" | same |
| Practice text, misheard words | yes | no | only on "Get coaching" | same |
| Learner's own Gemini key | saved in `localStorage` | no | never | sent by the browser |
| History, profile, rules | `localStorage` only | no | no | no |

## Single-file app: `app/index.html`

One file: `<style>`, markup, then one script block wrapped in `{ ... }`. No libraries, no build step.

## UI layout
- **Header** (cobalt band): title, the language you're learning (`#tl`: en-US, en-GB, fr-FR, es-ES, de-DE,
  it-IT, pt-BR), your native language (`#l1`), model voice (`#vsel`: Claude or browser).
- **Left column**
  - *Your script* card with two tabs: **Edit text** (textarea, 3 preset texts, "Mark up with Claude",
    "Use without mark-up") and **Marked-up script** (paragraphs with Listen / Slow / Practise buttons and
    the marked words; clicking a word speaks it at 0.75× speed).
  - *Words to drill* table (from Claude's mark-up).
- **Right column**
  - *Speak it*: the target paragraph, a large mic button (dictation), live transcript, then a score: % of
    words understood, words per minute, approximate pause count, and the text marked ok / heard as a
    different word / not heard.
  - *Analyse a recording*: file drop → 6 meters against native ranges, plus an SVG pitch line.
  - *Coaching*: "Get corrections" → Claude's JSON feedback (headline, strengths, fixes with drills, words).
  - *Your progress*: history table from `localStorage`.

## State
`state` = `{text, coach, sel, tl, l1, voice}`, saved to `localStorage['sayit-state']`.
History: `localStorage['sayit-hist']` (last 40 attempts).
`lastRun` (the last live attempt) and `lastAudio` (the last recording's measures) feed the coaching prompt.

## Mark-up format (what `coach()` asks Claude for)
```json
{"paras":[{"phrases":[{"w":[["Company","Com",0,0],["of","",0,0],["One","One",1,0]],"tone":"fall"}]}],
 "tricky":[{"word":"entrepreneur","say":"ahn-truh-pruh-NUR","tip":"..."}],
 "focus":["3-4 rules"]}
```
`w` entries are `[word, stressedSyllableLetters, isMainStress, linksToNext]`. Without Claude,
`plainModel()` splits phrases at punctuation and guesses the tone from the final punctuation mark.

## Live scoring (`evaluate()`)
- `norm()` lowercases text and strips punctuation (keeping letters, digits and apostrophes).
- `align(target, said)` runs a word-level Levenshtein alignment and backtraces it to ok / sub / miss.
  Inserted extra words are ignored.
- Speaking time runs from the first to the last dictation event. Pauses are counted as gaps of more than
  700 ms between dictation events, which is a rough approximation.

## Recording analysis (`analyse(file)`)
1. Decode with `OfflineAudioContext.decodeAudioData`, then re-render at 8 kHz mono (this resamples properly),
   plus a second render through a 1 kHz bandpass filter (Q 0.6) for syllable detection.
2. Frames: 10 ms hop, 25 ms window → loudness in dB. Speech = above floor + 0.2 × (p95 − p10).
   Gaps under 150 ms are filled and runs under 80 ms dropped.
3. Breath groups are split at gaps of 300 ms or more. "Pauses" are gaps of at least 0.3 s; "long" ones at least 1 s.
4. Syllables: local maxima (±4 frames) of the smoothed bandpass loudness, at least 2.5 dB above the minimum
   within ±12 frames, at least 80 ms apart.
5. Pitch: normalised autocorrelation on 40 ms frames every 20 ms, lags 20–115 (70–400 Hz), kept if r > 0.5,
   5-point median filter, then **octave folding** to within ±9 semitones of the median.
6. Measures: rate (syllables / active time), articulation (syllables / speaking time), words per breath
   group (syllables ÷ groups ÷ 1.4), % of time speaking, pitch range p10–p90 in semitones, and the share of
   phrases (≥ 0.8 s) whose last ~120 ms is more than 1 semitone below the first half (counted as falling).
7. Native target ranges (in `drawMeters`): rate 3.8–5.5, articulation 5–6.5, words per group 4–8,
   speaking 75–90%, pitch 6–12 semitones, falling endings 55–90%.
It runs in about 0.5 s for 93 s of audio in Node.

## Claude prompts
Both prompts ask for **JSON only** and are sent through `sample.json()`. If that fails with anything other
than `not_granted` or `rate_limited`, the code falls back to `sample()` and slices the text from the first
`{` to the last `}`. `not_granted` → `sample = null` and Claude features are hidden; `rate_limited` → ask
the user to wait.

## Platform constraints (claude.ai artifact runtime, contract 0.2.99)
- CSP: inline scripts, plus cdnjs / jsdelivr / unpkg; Google Fonts; no external fetch; images only as data: or blob:.
- Blocked in the frame: microphone, camera, alert/confirm/prompt, downloads, window.open, clipboard reads.
- `claude.use('sample' | 'dictation' | 'tts')` → a namespace or `null` (resolves later, never during the first run).
  - dictation: Chromium browsers or the Claude desktop app's main window only. `start()` must be called
    directly from a click. Events: `onPartial`, `onFinal`, `onState`. No language parameter.
  - tts: `speak(text, {rate 0.7–1.5, language, voice})`, up to 2,000 characters; not available on Safari or
    the mobile apps. The app falls back to `speechSynthesis` with the matching `lang`.
- Capabilities must be **declared** after publishing (`declare_capabilities`), or `use()` returns null.

## Hosting outside claude.ai
Outside claude.ai, `window.claude` does not exist. To ship it as a normal web app:
- Mic: `getUserMedia` + `MediaRecorder` → this also allows **live** prosody analysis (reuse `analyse()` on the blob).
- Speech-to-text: the Web Speech API (Chrome), or a server-side STT such as Whisper.
- Claude mark-up and coaching: a backend route calling the Anthropic API (never put the API key in the page).
- TTS: `speechSynthesis` (already the fallback).
The Vercel and Supabase connectors were available in the original session if the user wants that route.
