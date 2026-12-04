# SayIt: pronunciation coach

Learn how native speakers stress, link, breathe and use pitch, then practise and get scored and corrected.

- Live app (claude.ai artifact): https://claude.ai/artifact/N9k4igGqmuXyXuemi7H6TC
- Source: `app/index.html` (open it in a browser; Claude features only work inside claude.ai)
- Start with `CLAUDE.md`, then `docs/` (`docs/USER-JOURNEY.md` and `docs/ROADMAP.md` for where the product is and where it goes).

```bash
python3 tools/analyze_recording.py my_recording.m4a        # offline prosody report
node tests/analysis_harness.js app/index.html my.wav       # run the app's analysis in Node
```

## Hosted web app (`web/`)
Next.js app, phone first. A welcome and five short questions build a profile that is saved only on the device
(`web/lib/profile.ts`); the profile configures everything else:
- **Learn:** a personalised home (daily goal, what to fix next, situations for where you use English, skills with
  dots for what your attempts show and what you said), ten situations with chat-style lines (for work, study and everyday life, such as a meeting disagreement, a stand-up update, ordering food and asking for directions), and seven lessons of four minutes. Live scoring uses the browser's speech recognition.
- **Free practice:** record or upload your own reading (prosody meters, pitch line, coaching), or practise the
  ready-made marked-up practice texts and your own text marked up by AI.
- **Progress:** your week against the daily goal, six-week trends for each skill, the words that got easier or are still tricky (with a short drill), and the full history. Saved only on the device.
- **Profile:** opens from the avatar in the top bar; change any answer, pick a voice, export or delete your data.
Audio analysis runs in the browser. Coaching and mark-up of your own text use Google's Gemini API
(`web/lib/coach.ts` sets the model). A learner can add their own Gemini API key in Profile; the browser then
calls Gemini directly (`web/lib/ai.ts`) and the key never reaches our server. Without a key the app uses
`/api/coach` and `/api/markup` with a shared key in the `GOOGLE_GENERATIVE_AI_API_KEY` environment variable (a
free key from Google AI Studio; set it in the Vercel project settings, never in code). Those routes are rate
limited to 8 requests a minute and 40 an hour per client, 400 an hour overall (`web/lib/ratelimit*.ts`). With no
shared key they answer 503 and the app shows built-in tips (`web/lib/tips.ts`). On Google's free tier, content
sent to Gemini may be used to improve Google products, so use a paid key if that matters. The lesson and situation content is fixed,
hand-written and needs teacher review (`web/lib/situations.ts`, `web/components/LessonView.tsx`).
```bash
cd web && npm install
npm run dev     # http://localhost:3000
npm test        # analysis, mark-up, scoring, voices, rate limit, profile and skills checks
```
When AI coaching is unavailable, the coaching card shows built-in tips worked out from the numbers
(`web/lib/tips.ts`), so it is never blank and needs no AI.
The look is the calm "Quiet Neutral" theme (`docs/DESIGN.md`, tokens in `web/app/globals.css`), in light and dark.
Not built yet: more situations and lessons (four situations are finished), server-side speech-to-text,
accounts, sound-level scoring.
