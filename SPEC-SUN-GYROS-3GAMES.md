# SPEC-SUN — «Γύρος του Κόσμου»: Καθημερινή πρόκληση · Σημαία από μνήμης · Πού μιλιέται;

You are working in a COPY (git clone of `main`, HEAD `ffcd0de`) of the kids' Greek geography game «Γύρος του Κόσμου»
(React 19 + TypeScript 6 + Vite 8, HashRouter, PWA offline, 197 countries, CountryBalls). Two sisters play it on an
iPhone, often offline. The code is the source of truth; `GAME-OVERVIEW.md` describes the 12 existing modes and the
non-negotiable rules. Write your report to `CODEX_REPORT-SUN-GYROS.md` in this directory (English), listing every
decision, every file changed (grouped per game), and the exact test commands you ran with their results.

## Priority — one game at a time
The three games are ordered by priority. **Finish game 1 completely (code + its tests + full test list below passing +
build) before you start game 2; the same for game 2 before game 3.** If you run out of time or budget, stop at a
clean point: the last finished game must work and every test must pass; mark the unfinished game NOT STARTED or
PARTIAL in the report (a PARTIAL game must not be reachable from the menus).
1. **Καθημερινή πρόκληση** (mode id `daily`) — reason to come back every day, shared between the two sisters.
2. **Σημαία από μνήμης** (mode id `memory`).
3. **Πού μιλιέται;** (mode id `spoken`).

Definitions (Apollo chose these from the 21.11.2026 proposals report — implement them, do not redesign them):
- «Καθημερινή πρόκληση με ημερομηνία»: «Μία σταθερή σειρά 10 ερωτήσεων την ημέρα, ίδια για όλους, με σερί ημερών και
  ξεχωριστό πίνακα «σήμερα», που δίνει λόγο επιστροφής.»
- «Λειτουργία «Σημαία από μνήμης»»: «Ο παίκτης βλέπει τη σημαία για λίγα δευτερόλεπτα, μετά κρύβεται και πρέπει να
  απαντήσει, προσθέτοντας στοιχείο μνήμης και ταχύτητας.»
- «Δίγλωσσοι υπαινιγμοί «Πού μιλιέται;»»: «Ερώτηση όπου δίνεται γλώσσα ή νόμισμα και ο παίκτης επιλέγει χώρα,
  αξιοποιώντας τα υπάρχοντα πεδία δεδομένων χωρίς νέα dataset.» Apollo added «γεια σε κάθε γλώσσα»: the greeting of each
  country's main language, prepared on Saturday and checked by Claude (see G3.1), as the bilingual hint.

## Hard rules
1. **No network. Do not run `npm install` or add/upgrade dependencies** (only add entries to `"scripts"` in
   `package.json`). `node_modules` is a symlink to the real one — never write into it. Therefore **never run
   `npm run build`, `tsc -b` or a plain `vite build`** (they write `node_modules/.tmp` and `node_modules/.vite-temp`);
   use exactly the commands in «Tests». The browser probes cannot run in this sandbox (localhost `listen EPERM`,
   Chrome SIGABRT): write/update them, do not try to run them, list them for Claude.
2. **Read only files inside this directory**, plus the one read-only file
   `/Users/zurdanford/codex-week-2026-11-27/reference/gyros-hello.json` (G3.1). Do not open any other folder in the home
   directory. Do not edit that reference file.
3. Greek UI, short, warm, kid-friendly, gender-neutral where possible (e.g. «Το θυμάμαι!» rather than «Έτοιμος!»).
   Greek capitals must be real capitals **without accents typed in the source** (e.g. «ΣΗΜΕΡΑ»); never add
   `text-transform: uppercase`, and do not put new Greek text inside the existing classes that already have it
   (`GameResults.css` lines 13 and 41, `ScoreDisplay.css:25`, `CountryCard.css:42`, `WorldMapPage.css:49`).
4. **Do not touch images or audio**: nothing under `public/`, no flag assets, no existing `tools/shots/*.png`, no new
   image/audio files. Sounds only through the existing `playSound()` names in `src/audio/soundManager.ts:6`. No speech
   synthesis.
5. **iPhone first**: portrait 390×844 (and landscape 844×390 usable), touch targets ≥ 44 px, no horizontal scroll,
   nothing hover-only, text inputs `font-size` ≥ 16 px (stops iOS zoom), safe areas as in the existing pages. Respect
   «Λιγότερη κίνηση» (`src/hooks/useReducedMotion.ts`): no countdown animation/flashing when it is on.
6. **Nothing reveals the answer before the player answers — not even in the DOM** (GAME-OVERVIEW rule 2): no
   `CountryBall` with `identityVisible` before the answer, flag `<img>` alt text empty, no country name in
   `aria-label`s, no `data-answer` attribute before answering. Keep `tools/modes_markup_test.mjs` proving it.
7. **Works offline**: no runtime fetches, no new assets; everything is code bundled by Vite and precached by the existing
   PWA setup. No date or data from a server.
8. **localStorage only through `readStorage`/`writeStorage`** (`src/hooks/useLocalStorage.ts:7-25`, already inside
   try/catch), versioned keys `geographyGame:<name>:v1`, validated on read (corrupt or foreign data → clean fallback).
   The game must work with storage disabled or throwing.
9. **Existing modes behave exactly as before.** Every change to shared code takes an optional parameter whose default
   is today's behaviour; all existing tests must still pass unchanged.
10. No politics about disputed territories (Kosovo, Taiwan, Palestine, Western Sahara…): languages, greetings, currency
    only.
11. **Commits:** in this sandbox `.git` is normally read-only. After finishing each game try once:
    `git add -A && git commit -m "<message>"`. If it fails (`index.lock: Operation not permitted`), do not retry, do not
    clone or copy the repo anywhere else, do not work around it: keep working here uncommitted and, in the report,
    list per game the files and the commit message you would have used. Claude commits after review. Never push.

## What exists (read these first)
- Mode registry — every new mode id must be added at ALL of these points:
  - `src/types/game.ts:12` `GameModeId` union and `:14-27` `GAME_MODE_LABELS` (also used by `ScoreboardPage.tsx:69`);
    `:69-77` `GameConfig` (has `flagVariant` for the `flags` mode — add new optional fields the same way).
  - `src/pages/GamesPage.tsx:17-30` `MODES` (menu cards) and `:40-49` `isGameMode()`; `:92-158` the setup screen
    (difficulty / length chips; the `flags` variant chips at `:130-147` are the pattern for an extra option).
  - `src/pages/QuizGamePage.tsx:20-53` `parseGameConfig()` (mode whitelist at `:24-33`; reads `difficulty`, `length`,
    `variant`, `focus`).
  - `src/App.tsx:57-75` routes: each own-page mode has `/play/<mode>` declared before the generic `/play/:mode` (`:68`).
  - `src/game/questionGenerator.ts:219-249` `questionTypesForMode()` — exhaustive switch; own-flow modes throw
    (`:238-244`).
  - `src/pages/HomePage.tsx:9-73` `MODE_CARDS` (home grid, rendered at `:118-133`).
  - Probes/tests listing modes: `tools/offline_probe.mjs:27-38`, `tools/modes_markup_test.mjs:39-81`,
    `tools/identity_probe.mjs:8`.
- Classic quiz engine: `src/hooks/useGameSession.ts` (score, streak, 50:50 hint, collection, reactions; question timer
  `questionStartRef` `:64`), `src/game/questionGenerator.ts` (`shuffle` `:55`, `getCountriesByDifficulty` `:64`,
  distractors `:80-129` with similar-flag groups `:19-44`, `buildQuestion` `:136-217`, `QuestionStream` `:255-302`),
  `src/game/scoring.ts` (`scoreCorrectAnswer`, `applyHintPenalty`), `src/pages/QuizGamePage.tsx` (page layout,
  keyboard 1–4/Enter via `src/hooks/useKeyboardControls.ts`, feedback block `:160-204`),
  `src/components/QuestionCard/QuestionCard.tsx` (balls hidden until answered `:78-109`),
  `src/data/landmarks.ts:51` `getRandomLandmarkForCountry` (24 landmarks: 19 tier-1, 5 tier-2, none tier-3).
- Own-flow modes: `src/hooks/useNewModeSession.ts` + `src/game/newModes.ts` (`NewModeStream`, `ModeRound`) +
  `src/pages/NewModeLayout.tsx`; examples `WhoAmIGamePage.tsx` (concealed silhouette ball + SpeechBubble),
  `BiggerGamePage.tsx`; `ScratchGamePage.tsx` is an own page built on `QuestionStream`.
- Shared UI: `components/GameResults/GameResults.tsx` (journey + name form saving to the general scoreboard),
  `ScoreDisplay`, `Passport/ExplorerPassport`, `CountryBall`, `SpeechBubble`, `Flag/Flag.tsx` (`loading="lazy"`, sizes
  sm–xl, empty alt without `countryName`), `Button`.
- Data: `src/data/countries.ts` (`ALL_COUNTRIES`, `getCountryByIsoCode`, `normalizeGreek`), 197 countries in
  `src/data/countries/*.ts` (`languagesGreek` e.g. `['Ουγγρικά']`, `currencyGreek` e.g. `'Φιορίνι'`, `tier` 1–3:
  35/89/73), `src/types/country.ts`.
- Storage/settings: `src/utils/storage.ts` (keys, `sanitizePlayerName`, `MAX_PLAYER_NAME_LENGTH`),
  `src/context/SettingsContext.tsx` (`settings.lastPlayerName`, `updateSettings`).
- Tests: `scripts/*.ts` run with `node --import ./scripts/register_ts.mjs` (pattern: `scripts/engineTest.ts`, a
  `check(cond, msg)` counter and non-zero exit on failure); `scripts/validate.ts` (dataset checks, `test:data`);
  `tools/modes_markup_test.mjs` (Vite SSR markup checks); probes `tools/*_probe.mjs` with `tools/probe_helpers.mjs`.

## G0. Shared groundwork (do it as part of game 1)
- `src/game/rng.ts`: `export type Rng = () => number`; `seededRng(seed: string): Rng` (32-bit FNV-1a hash of the seed →
  mulberry32 or similar; values in [0, 1)).
- Thread an optional `rng: Rng = Math.random` through `shuffle`, `generateCountryDistractors`,
  `generateCapitalDistractors`, `buildQuestion` and `getRandomLandmarkForCountry`. With the default, behaviour and
  call sites stay identical.

## G1. «Καθημερινή πρόκληση» (`daily`, label «Καθημερινή πρόκληση», route `/play/daily`)
1. Pure module `src/game/daily.ts` (no React, no DOM, no `Math.random`):
   - `localDateKey(d = new Date())` → `'YYYY-MM-DD'` from LOCAL date parts; `addDays(key, n)` using UTC arithmetic on the
     parsed parts (no DST/timezone drift); `formatDailyDateGreek(key)` via `Intl.DateTimeFormat('el-GR',
     { weekday: 'long', day: 'numeric', month: 'long' })` (works offline).
   - `buildDailyChallenge(dateKey): Question[]` — exactly 10 questions, deterministic from
     `seededRng('gyros-daily-v1|' + dateKey)`: same key ⇒ identical questions, choices and choice order on every device
     and every run. 10 distinct countries: positions 1–5 tier 1, 6–8 tier 2, 9–10 tier 3 (gentle start). Question types:
     3 × `FLAG_TO_COUNTRY`, 3 × `COUNTRY_TO_CAPITAL`, 2 × `COUNTRY_TO_FLAG`, 2 × `LANDMARK_TO_COUNTRY`; the two landmark
     questions go to positions 1–8 and use countries that have a landmark; the remaining types are placed by the seeded
     RNG. Distractors per position: tier 1 → `'easy'`, tier 2 → `'medium'`, tier 3 → `'hard'` pools.
   - `dailyStreak(results, todayKey)`: consecutive days with an official result ending today, or ending yesterday
     when today is not played yet; otherwise 0.
2. Storage `src/utils/dailyStorage.ts`, key `geographyGame:daily:v1`, validated on read:
   `{ version: 1, players: { [playerKey]: { name, results: { [dateKey]: { score, correct, total, finishedAt, marks } },
   inProgress?: { dateKey, questionIndex, score, streak, bestStreak, answers } } } }` where `playerKey =
   normalizeGreek(name)`, `marks` = `'ok' | 'miss'` per question, `answers` = the `AnswerRecord`s so the passport can be
   restored. Empty name → «Παίκτης». Keep at most the 60 latest dates per player and 8 players (drop the least recently
   played).
   - **Official vs practice:** the first finished run of a player for a date is official (stored, `inProgress`
     cleared). Later runs of the same date by the same player are «Εξάσκηση»: playable, clearly labelled, never stored.
   - **Resume:** save `inProgress` after every answer; reopening `/play/daily` the same day for the same player resumes
     at the next question with score/streak/passport restored. An `inProgress` from another date is discarded.
     A run keeps the date it started with, even past midnight.
   - `/play/daily?date=YYYY-MM-DD` plays that date's set as practice only (never stored; invalid date → today). This is
     the seam the probes use.
3. Setup screen `/games/daily` (GamesPage renders a new `src/pages/DailySetup.tsx` for `daily` instead of the
   difficulty/length chips): title, today's date in Greek, name field (prefilled from `settings.lastPlayerName`,
   `maxLength` = `MAX_PLAYER_NAME_LENGTH`), status for that name («Νέα πρόκληση!» / «Συνέχισε: ερώτηση 4 από 10» /
   «✓ Ολοκληρώθηκε: 8/10 · 1.230 πόντοι»), day streak («🔥 3 ημέρες στη σειρά») with a 7-day strip (✓ / ·), the
   **«Σήμερα» board** (every player on this device who finished today: name, σωστές, πόντοι; sorted by score, then
   earlier `finishedAt`), and one primary button «Ξεκίνα» / «Συνέχισε» / «Παίξε ξανά (εξάσκηση)». Starting saves the
   name with `updateSettings({ lastPlayerName })`; `/play/daily` plays for `settings.lastPlayerName`.
4. Play screen: same look and feel as the classic quiz (QuestionCard, ScoreDisplay with 10 questions, ExplorerPassport,
   CountryBall after the answer, «Επόμενη ερώτηση →», keys 1–4 / Enter, 💡 50:50 for half points), header
   «Καθημερινή πρόκληση · <date>» plus an «Εξάσκηση» badge in practice. Reuse `useGameSession` by adding an optional
   fixed question list and optional initial state (for resume) — defaults unchanged — or a small dedicated hook; your
   choice, record it.
5. Results: reuse `GameResults` for the journey, with a new optional prop that hides its name/save-to-scoreboard form
   (default unchanged; the daily does not write to the general scoreboard). Above it a daily panel: today's result,
   streak, the «Σήμερα» board and «Αντιγραφή αποτελέσματος», which copies text like
   `Γύρος του Κόσμου · Καθημερινή πρόκληση 29/11/2026 · 8/10 · 1.230 πόντοι · 🟩🟩🟥🟩🟩🟩🟥🟩🟩🟩` (no country names, so it
   spoils nothing for the cousins on another phone): `navigator.clipboard.writeText` in try/catch, fallback a
   read-only textarea with the text selected.
6. Discoverability: the daily is the FIRST card in GamesPage `MODES` and a highlighted first card in HomePage
   `MODE_CARDS` showing today's date and the status for `lastPlayerName` (Νέα! / Συνέχισε / ✓).
7. Tests `scripts/dailyTest.ts` + script `"test:daily"`: same key twice ⇒ deep-equal (type, countryId, choices
   id/label/flagIso2 in order, correctAnswerId, landmarkId); `Math.random` replaced by a function that throws during
   `buildDailyChallenge`; 10 distinct countries, tier pattern 5/3/2, type counts 3/3/2/2, landmarks only at positions
   1–8 and belonging to that country, every question valid (4 unique choices, correct among them); 60 consecutive
   dates from 2026-11-29 all valid and no two consecutive days identical; `localDateKey(new Date(2026, 10, 29, 0, 0,
   30))` and `(…, 23, 59, 30)`; `addDays` across month/year end and the EU DST change (2027-03-28); streak cases
   (today, yesterday only, gap); official vs practice; resume; storage with corrupt JSON, wrong shape, and a
   `localStorage` whose `getItem`/`setItem` throw (stub `globalThis.window`); pruning to 60 dates / 8 players.

## G2. «Σημαία από μνήμης» (`memory`, label «Σημαία από μνήμης», route `/play/memory`)
1. Setup: the existing difficulty and length chips plus «Τι διαλέγεις;»: «Τη χώρα» (`variant=name`, default) /
   «Την ίδια σημαία» (`variant=flag`, for children who do not read yet). Add `memoryVariant?: 'name' | 'flag'` to
   `GameConfig` and parse it in `parseGameConfig`.
2. Pure module `src/game/memoryFlag.ts`: view time `{ easy: 5000, medium: 3000, hard: 2000 }` ms; question building
   (variant `name` = 4 country names like `FLAG_TO_COUNTRY`; variant `flag` = 4 flags like `COUNTRY_TO_FLAG` but the
   prompt never names the country); a phase reducer `look → recall → answered` with one optional peek during recall.
   Distractors from the existing generator (similar flags on medium/hard — that is the memory challenge).
3. Round flow:
   - **look**: large flag (empty alt), «Κοίτα προσεκτικά!», countdown (seconds + shrinking bar; number only with
     «Λιγότερη κίνηση»), button «Το θυμάμαι! →» to skip ahead. Choices are not rendered (reserve their space so the
     layout does not jump). The countdown starts only when the flag image has loaded or failed (add optional
     `onLoad`/`onError` props to `Flag`, default unchanged), at the latest after 3 s. If the page is hidden during look
     (`visibilitychange`), restart the countdown when it is visible again.
   - **recall**: the flag element is **removed from the DOM** (not hidden with CSS) and replaced by a «?» card of the
     same size; prompt «Ποια χώρα είχε αυτή τη σημαία;» or «Ποια σημαία είδες;»; 4 choices; «👀 Ξαναδές (μισοί
     πόντοι)» once per question shows the flag again for 1 s (choices disabled meanwhile).
   - **answered**: flag back with the country name and CountryBall, ✓/✕ as in the quiz, «Επόμενη ερώτηση →».
   - Scoring: `scoreCorrectAnswer(streak, timeMs)` with `timeMs` measured from the start of recall (look time not
     counted); peek ⇒ `applyHintPenalty`; wrong ⇒ 0. Collection, reactions, passport, results as in the quiz (reuse
     `useGameSession`; add an optional way to restart its answer timer at recall — default unchanged).
   - Keys: 1–4 only in recall; Enter in look = «Το θυμάμαι!»; Enter after the answer = next.
4. Tests `scripts/memoryTest.ts` + `"test:memory"`: view times; reducer (look→recall, peek only once, answered is
   final); scoring with/without peek; both variants × 3 difficulties × 60 questions (4 unique choices, correct among
   them, every choice of the `flag` variant has `flagIso2`, prompts never contain the country name). Markup test
   (`tools/modes_markup_test.mjs`): initial `/play/memory?focus=jp` render contains no `data-answer`, no element with
   «Ιαπωνία» or «Japan», no `data-iso2`, and every `<img>` has `alt=""`.

## G3. «Πού μιλιέται;» (`spoken`, label «Πού μιλιέται;», route `/play/spoken`)
1. Greeting data. If `/Users/zurdanford/codex-week-2026-11-27/reference/gyros-hello.json` exists **and** its `status` is
   `"approved"`, generate `src/data/greetings.ts` from it once (a typed TS map keyed by iso2, committed with the code;
   the game never reads that path at runtime), using **only entries with `needs_check: false`**, with a header comment
   naming the source file, its `checked_at` and the counts used/skipped. File shape (version 1):
   `{ "status", "checked_at", "countries": [ { "id": "<iso2>", "languages": [ { "code", "name_en", "name_el" } ],
   "hello": [ { "lang", "native", "latin", "greek" } ], "confidence", "needs_check", "note" } ] }`, where
   `hello[0]` is for `languages[0]` and `greek` is the pronunciation in Greek letters. Add to `scripts/validate.ts`:
   known iso2 ids, no duplicates, `hello[0].lang === languages[0].code`, non-empty strings ≤ 40 characters, `greek`
   only Greek letters/spaces/punctuation, `latin` only Latin letters. **If the file is missing or not approved**,
   `src/data/greetings.ts` exports an empty map, the game uses only language and currency clues, and the report says
   so; the greeting code path still exists and is tested with an in-test fixture, so adding the data later is the only
   change needed.
2. Pure module `src/game/spoken.ts`, clue kinds `hello | language | currency`:
   - `language` from `languagesGreek` (plus the greeting's language names when present, compared with
     `normalizeGreek`); `currency` from `currencyGreek`; `hello` from the country's greeting.
   - Specificity = how many of the 197 countries share the clue. Per round: if the country has a greeting, use the hello
     clue half of the time; otherwise (and the other half) the more specific of its language/currency clues (tie →
     language).
   - **Validity:** the clue is true for the correct country and false for all 3 distractors (no shared language; a
     different currency; for hello, the distractor does not speak that language). Distractors: same continent first,
     then the difficulty pool, then all countries, always filtered by validity. If a clue cannot get 3 valid
     distractors try the next kind; if none works, skip that country.
   - Pool by difficulty tiers, lengths 10/20/endless, no near repeats, `?focus=` supported like the other modes.
3. Screen (follow `useNewModeSession` + `NewModeLayout`, e.g. extend `ModeRound` with an optional clue and add a
   `spoken` branch to `NewModeStream`, or an equivalent stream; record the choice). Prompts show the clue as a label, so
   no Greek declension is needed:
   - language: «Σε ποια χώρα μιλούν αυτή τη γλώσσα;» + «🗣️ Ουγγρικά»
   - currency: «Σε ποια χώρα ψωνίζουν με αυτό το νόμισμα;» + «💰 Φιορίνι»
   - hello: «Ένα CountryBall σε χαιρετά! Από ποια χώρα είναι;» — a concealed silhouette ball (as in «Ποιος είμαι;»)
     «says» the greeting: native text large (with the `lang` attribute), the Latin form when it differs, and
     «Προφέρεται: «…»». On «Εύκολο» also the language name; on «Μεσαίο»/«Δύσκολο» the language name only after the answer.
   - 4 country-name choices (balls only after the answer); after the answer: flag, name, the revealed ball saying the
     greeting, «Εδώ μιλούν: …» and «Νόμισμα: …». Scoring `scoreCorrectAnswer` as in «Ποια είναι η μεγαλύτερη;».
4. Tests `scripts/spokenTest.ts` + `"test:spoken"`: per difficulty 200 rounds — 4 distinct choices, correct among them,
   clue true for the correct country and false for every distractor, non-empty clue; specificity counts; the hello path
   with a 3-entry fixture (also when real data exists). Markup test: initial `/play/spoken?focus=hu` has no
   `data-answer`, no flag `<img>`, no `data-iso2`, no «Γεια! Είμαι».

## Shared finishing work (per game, as you go)
- Register each mode at every registry point listed above; menu card text (≤ 6 words), icons: 📅 daily, 🧠 memory,
  🗣️ spoken.
- `tools/offline_probe.mjs`: add `/play/daily?date=2026-11-29`, `/play/memory?focus=jp`, `/play/spoken?focus=hu` with
  their root selectors. `tools/identity_probe.mjs`: add the new modes where its list fits.
- New probe `tools/w27_games_probe.mjs` + script `"probe:w27"` (use `withPreview`; honour `PROBE_ENGINE=webkit`; new
  screenshots only as `tools/shots/w27-*.png`): daily — two fresh browser contexts on `/play/daily?date=2026-11-29` see
  the same first 3 prompts and choice labels; a real daily run answers 3, reloads, resumes at question 4, finishes, and
  the «Σήμερα» board shows the name; memory — flag visible during look, gone from the DOM after view time + 0.5 s,
  4 enabled choices, peek works once; spoken — answer one round, the reveal shows a flag. You cannot run it here.
- `GAME-OVERVIEW.md`: add the new modes to the table and the new storage key.

## Tests (verified on baseline `ffcd0de`: all pass, nothing written into `node_modules`)
Run after each game, all of them, and paste the summary lines into the report:
```
mkdir -p /tmp/gyros-w27-sun
npx --no-install tsc -p tsconfig.app.json --noEmit --incremental --tsBuildInfoFile /tmp/gyros-w27-sun/app.tsbuildinfo
npx --no-install tsc -p tsconfig.node.json --noEmit --incremental --tsBuildInfoFile /tmp/gyros-w27-sun/node.tsbuildinfo
npx --no-install vite build --base /gyros-tou-kosmou/ --configLoader native
npm run lint
npm run test:data && npm run test:engine && npm run test:reactions && npm run test:markup
npm run test:discover && npm run test:geitonia-pieces
npm run test:daily        # + test:memory, test:spoken once those games exist
npm run audit:dist        # after the vite build; dist ≤ 5 MB, everything precached
git diff --check
```
`test:markup` may print a harmless `listen EPERM` for Vite's WebSocket; it must still exit 0. Report the dist size
before/after. Do not run `npm run probe:*` (they call `npm run build` and need a browser).

## Report (`CODEX_REPORT-SUN-GYROS.md`)
Sections: Summary (per game DONE / PARTIAL / NOT STARTED) · Files changed per game (one line each) · Decisions ·
Greeting data (file found? status? entries used / skipped, or «not available — language and currency clues only») ·
Tests (commands + results, dist size) · Commits (made, or the per-game commit messages you would have used) · Known
limits and what Claude's browser review should check first · Exact probe commands for Claude (Chrome and
`PROBE_ENGINE=webkit`).
