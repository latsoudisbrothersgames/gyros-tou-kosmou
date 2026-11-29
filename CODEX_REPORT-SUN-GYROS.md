# Sun Gyros implementation report

## Summary

- **DONE** — Καθημερινή πρόκληση (`daily`). Ten questions per local date, player-specific official results and resume, a seven-day streak, the device’s “Σήμερα” board, and a spoiler-free share message.
- **DONE** — Σημαία από μνήμης (`memory`). Country-name and flag-choice variants, 5/3/2-second viewing windows, a one-second peek, and scoring from the start of recall.
- **DONE** — Πού μιλιέται; (`spoken`). Language and currency clues, tiered target selection, valid distractors, and a greeting flow covered with a fixture.
- Starting point was `ffcd0de`. Each game passed the full applicable test and build gate before work started on the next. A final integration pass reran all three game suites.

## Files changed per game

Shared files are listed under every game that changed them.

### Daily and shared groundwork

- `src/game/rng.ts` — FNV-1a seed hashing and mulberry32 generator.
- `src/game/questionGenerator.ts` — Optional RNG and question ID, and the own-page mode registration.
- `src/data/landmarks.ts` — Optional RNG for landmark selection.
- `src/game/daily.ts` — Local calendar keys, UTC date arithmetic, Greek date labels, challenge generation, and day streak.
- `src/utils/dailyStorage.ts` — Validated profiles, resume, official results, expiry, pruning, and board ordering.
- `src/hooks/useLocalDateKey.ts` — Refreshes today at local midnight and on return to the app.
- `src/hooks/useGameSession.ts` — Optional fixed questions, resume, answer callback, and collection control.
- `src/components/QuestionCard/QuestionCard.tsx` — Optional protection for choice metadata and flag alt text.
- `src/components/GameResults/GameResults.tsx` — Optional scoreboard form and record announcement.
- `src/pages/DailySetup.tsx` — Player-name form, status, streak strip, and today’s board.
- `src/pages/DailyGamePage.tsx` — Daily quiz, persistence, practice, results, and clipboard fallback.
- `src/pages/Daily.css` — Setup, results, board, and small-screen flag choices.
- `src/pages/HomePage.css` — Highlight for the first home card.
- `src/pages/HomePage.tsx` — First home card with date and current-player status.
- `src/pages/GamesPage.tsx` — First game card and daily setup route.
- `src/pages/QuizGamePage.tsx` — Recognizes the daily mode and leaves its play route to the dedicated page.
- `src/App.tsx` — Daily play route.
- `src/types/game.ts` — Daily mode ID and label.
- `scripts/dailyTest.ts` — Determinism, calendar, streak, storage, resume, pruning, and practice checks.
- `tools/modes_markup_test.mjs` — Initial markup checks for all four daily question types.
- `tools/offline_probe.mjs` — Dated practice route and an offline answer/advance check.
- `tools/identity_probe.mjs` — Daily pre-answer identity check.
- `tools/w27_games_probe.mjs` — Two fresh contexts, three identical opening rounds, and official resume through results.
- `package.json` — `test:daily` and `probe:w27` scripts.
- `GAME-OVERVIEW.md` — Daily mode and versioned storage key.

### Memory

- `src/game/memoryFlag.ts` — Flag stream adapter, neutral prompts, view times, and phase reducer.
- `src/game/questionGenerator.ts` — Registers memory as an own-page mode.
- `src/hooks/useGameSession.ts` — Optional stream factory and answer penalty, plus recall timer reset and endless finish.
- `src/reactions/useQuizReactions.ts` — Optional pause for idle and timer reactions during the look phase.
- `src/components/Flag/Flag.tsx` — Optional image load and error callbacks.
- `src/components/QuestionCard/QuestionCard.tsx` — Optional prompt replacement, reserved empty choice area, and choice locking.
- `src/pages/MemoryGamePage.tsx` — Look, recall, peek, reveal, keyboard controls, and results.
- `src/pages/MemoryGamePage.css` — Responsive flag and choice layout and the optional countdown bar.
- `src/types/game.ts` — Memory mode and variant labels and types.
- `src/pages/GamesPage.tsx` — Memory setup chips and game card.
- `src/pages/HomePage.tsx` — Memory home card.
- `src/pages/QuizGamePage.tsx` — Memory variant parsing and own-page routing.
- `src/App.tsx` — Memory play route.
- `scripts/memoryTest.ts` — Both variants, all view times, 360 questions, reducer, and scoring.
- `tools/modes_markup_test.mjs` — Initial flag and identity checks for both variants.
- `tools/offline_probe.mjs` — Offline look, recall, and reveal.
- `tools/identity_probe.mjs` — Memory pre-answer identity check.
- `tools/w27_games_probe.mjs` — Timed removal of the prompt flag, choice count, and one-use peek.
- `package.json` — `test:memory` script.
- `GAME-OVERVIEW.md` — Memory mode.

### Spoken

- `src/data/greetings.ts` — Typed greeting rows and the bundled ISO map.
- `src/game/spoken.ts` — Clue specificity and validity, distractor ranking, shuffled cycles, and focus.
- `src/game/newModes.ts` — Optional clue on a round and stream delegation for spoken.
- `src/game/questionGenerator.ts` — Registers spoken as an own-page mode.
- `src/pages/SpokenGamePage.tsx` — Clue, persistent greeting bubble, choices, and reveal.
- `src/pages/SpokenGamePage.css` — Responsive clue, greeting, choices, and reveal.
- `src/types/game.ts` — Spoken mode ID and label.
- `src/pages/GamesPage.tsx` — Spoken game card and standard setup.
- `src/pages/HomePage.tsx` — Spoken home card.
- `src/pages/QuizGamePage.tsx` — Recognizes spoken and leaves its play route to the dedicated page.
- `src/App.tsx` — Spoken play route.
- `scripts/validate.ts` — Greeting ISO, primary-language, length, and script checks.
- `scripts/spokenTest.ts` — 600 rounds, coverage of 197 countries, specificity, and the three-entry greeting fixture.
- `tools/modes_markup_test.mjs` — Initial spoken screen with four choices and concealed identity.
- `tools/offline_probe.mjs` — Offline answer and flag reveal.
- `tools/identity_probe.mjs` — Spoken pre-answer identity check.
- `tools/w27_games_probe.mjs` — Post-answer flag visibility and successful image load.
- `package.json` — `test:spoken` script.
- `GAME-OVERVIEW.md` — Spoken mode.

`CODEX_REPORT-SUN-GYROS.md` records the work. The supplied, initially untracked spec was left untouched.

## Decisions

- **Daily generation.** Reserve two seeded positions among questions 1–8, then assign eligible landmark countries before sampling the other targets. Use the existing per-difficulty distractor generator and a stable date-and-position question ID. Date labels use UTC formatting of a civil date to preserve the local date selected at game start.
- **Daily session.** Reuse the classic `useGameSession` with a fixed question list. Save the next question index, score, streaks, and passport record synchronously after each answer. The tenth answer records the official result immediately, so a reload during its reveal takes the player to practice. A new official day clears expired progress. An open run retains its original date after midnight, while the “Σήμερα” board rolls over to the new day.
- **Daily profiles.** Use the existing name sanitizer and Greek normalization. Blank names use «Παίκτης». Store finish timestamps in epoch milliseconds for the board’s score/time ordering. Prune players by the latest date played or in progress, then by finish time when available, with priority to the player just updated when times tie. Read storage again before saving to pick up newer persisted results or progress.
- **Daily practice and share.** A date parameter always selects practice. A malformed date uses today’s questions. Practice skips daily history and collection writes, and the journey hides the general scoreboard form. Play Again keeps the completed date and starts practice. The share text contains the date, total, score, and colored marks. The fallback exposes the same text in a selected, read-only field.
- **Memory stream and timing.** Adapt the existing fixed-variant flag stream and replace its prompts with neutral memory prompts. The classic engine handles scores, reaction events, collection, and passport. Start the look clock from load/error or the three-second fallback, reset it on return from a hidden page, and measure score from recall. The one-second peek counts within recall time and applies the standard hint penalty.
- **Memory DOM and layout.** Remove the prompt flag for recall and preserve its space with a question-mark card. The flag-choice variant renders four flags as answer choices, with the separately displayed prompt flag absent. The look phase reserves empty choice space. Reduced-motion settings omit the shrinking bar.
- **Spoken stream and scoring.** Extend `NewModeStream` and reuse `useNewModeSession` and `NewModeLayout`. Use the least shared listed language or currency, preferring language on ties. An available greeting gets the first attempt when the RNG draw is below 0.5. The language index combines normalized labels and approved language-name aliases. Choose valid same-continent distractors first across the dataset, then the difficulty pool, then the full dataset. Targets use shuffled tier cycles, defer the last five targets at cycle boundaries, and honor `focus` for the first round. The game uses the classic timed score and standard journey results.
- **Spoken presentation.** Keep the greeting bubble on-screen while the player reads. Mark the native text with its language and natural direction, show a distinct Latin rendering when available, and show the language name before the answer only on Easy. Reveal the flag, country, languages, and currency after the answer.
- **Probes.** Added assertions to the existing preview workflow. The new probe runs without taking screenshots.

## Greeting data

The configured `gyros-hello.json` reference was **not available**. No approval status or check date could be read. Zero source entries were available, zero were used, and zero were skipped. The bundle uses **language and currency clues only**. The three-entry fixture exercises greeting selection, rendering data, name normalization, and exclusion of other speakers. An approved export can populate the typed rows in `src/data/greetings.ts`.

## Tests

The following commands ran for each game gate, with the two later game suites enabled once their corresponding games existed.

```sh
mkdir -p /tmp/gyros-w27-sun
npx --no-install tsc -p tsconfig.app.json --noEmit --incremental --tsBuildInfoFile /tmp/gyros-w27-sun/app.tsbuildinfo
npx --no-install tsc -p tsconfig.node.json --noEmit --incremental --tsBuildInfoFile /tmp/gyros-w27-sun/node.tsbuildinfo
npx --no-install vite build --base /gyros-tou-kosmou/ --configLoader native
npm run lint
npm run test:data && npm run test:engine && npm run test:reactions && npm run test:markup
npm run test:discover && npm run test:geitonia-pieces
npm run test:daily
npm run test:memory
npm run test:spoken
npm run audit:dist
git diff --check
```

Both TypeScript checks, Vite build, lint, and whitespace checks exited 0 at each completed gate. The first daily attempt had a TS6133 unused import and a matching lint warning. The import was removed and the full gate rerun. A spoken integration pass before final review also passed. These probe syntax checks exited 0 without launching a browser.

```sh
node --check tools/w27_games_probe.mjs && node --check tools/offline_probe.mjs && node --check tools/identity_probe.mjs
```

The dataset, engine, reactions, markup, discovery, and puzzle tests passed at every gate. `test:markup` printed Vite’s WebSocket `listen EPERM` and exited 0. Vite reported its existing large-chunk warning and generated the service worker at each build.

### Baseline and stage builds

The baseline build and audit were measured before application code changes with `npx --no-install vite build --base /gyros-tou-kosmou/ --configLoader native && npm run audit:dist`. The final distribution is **4,047,322 bytes**, up 29,832 bytes from baseline and below the 5,000,000-byte limit. All audited production files were precached. Workbox listed 91 build entries at baseline and each gate, and the audit checked 88 unique precache paths.

```text
Baseline               PASS dist: 4017490 bytes, 88 μοναδικά αρχεία precache, σωστό base/manifest/PNG
After daily            PASS dist: 4032142 bytes, 88 μοναδικά αρχεία precache, σωστό base/manifest/PNG
After memory           PASS dist: 4040432 bytes, 88 μοναδικά αρχεία precache, σωστό base/manifest/PNG
Spoken integration     PASS dist: 4046954 bytes, 88 μοναδικά αρχεία precache, σωστό base/manifest/PNG
Final gate             PASS dist: 4047322 bytes, 88 μοναδικά αρχεία precache, σωστό base/manifest/PNG
```

### Game gate summaries

```text
Daily gate
PASS daily: 1174 checks (60 date sets, calendar, streak, official/practice, resume and storage)
PASS discover: ακριβής καταλληλότητα και 30 γύροι ανά δυσκολία (822 ms)

Memory gate
PASS daily: 1174 checks (60 date sets, calendar, streak, official/practice, resume and storage)
PASS memory: 1101 checks (360 questions, phases, peek, timing and scoring)
PASS discover: ακριβής καταλληλότητα και 30 γύροι ανά δυσκολία (811 ms)

Spoken integration
PASS daily: 1174 checks (60 date sets, calendar, streak, official/practice, resume and storage)
PASS memory: 1101 checks (360 questions, phases, peek, timing and scoring)
PASS spoken: 3808 checks (600 rounds, 197 countries, specificity and three greeting fixtures)
PASS discover: ακριβής καταλληλότητα και 30 γύροι ανά δυσκολία (808 ms)

Final gate
✓ built in 227ms
precache  91 entries (3932.59 KiB)
Total: 197 | tiers 1/2/3: 35/89/73
Countries with no flag file: none
Greetings: 0 bundled
OK
ENGINE OK
PASS κανόνες αντιδράσεων: 23 συνδυασμοί και έλεγχοι διάρκειας/ουράς
PASS όριο 8 φιγούρων, αναπλήρωση θέσης, κόρες έως 3px, λιγότερη κίνηση
PASS 78 ατάκες, επιλογέας, άρθρα, στοιχεία εγκυκλοπαίδειας και δονήσεις
PASS αντιστοίχιση πρωτευουσών σε ISO χωρίς αλλαγή της μηχανής
PASS event bus, replay, αποσύνδεση και καθαρισμός στην αλλαγή σελίδας
PASS parade:miss στόχος, άσχετη χώρα και διάρκεια
PASS νέα γεγονότα και ελληνικές ατάκες Sprint 3
PASS αγγίγματα, χαιρετισμοί μόνο με ορατή ταυτότητα και αξεσουάρ
PASS ουδέτερος και ντετερμινιστικός τόνος WebAudio
PASS daily markup: 4 question types with no answer metadata or flag alt
PASS memory markup: both look variants show one unlabeled flag and no answer or choices
PASS spoken markup: four choices with no flags, identities or answer metadata
PASS React markup: identity gates, 6 αρχικές οθόνες και Στάδιο 2 χωρίς θέσεις-στόχους πριν το snap
PASS discover: ακριβής καταλληλότητα και 30 γύροι ανά δυσκολία (806 ms)
PASS geitonia pieces: 290 qualifying host × difficulty puzzles; min side 0.16 (it/hard), max bbox share 0.90 (bo/easy)
PASS daily: 1175 checks (60 date sets, calendar, streak, official/practice, resume and storage)
PASS memory: 1101 checks (360 questions, phases, peek, timing and scoring)
PASS spoken: 3808 checks (600 rounds, 197 countries, specificity and three greeting fixtures)
PASS dist: 4047322 bytes, 88 μοναδικά αρχεία precache, σωστό base/manifest/PNG
INFO 4 σύνδεσμοι διαγνωστικών τρίτων βιβλιοθηκών· δεν αποτελούν αιτήματα δικτύου
```

## Commits

Git rejected each stage at `git add -A` with `fatal: Unable to create '…/.git/index.lock': Operation not permitted` (exit 128). The three commands attempted, once each, were

```sh
git add -A && git commit -m "Add deterministic daily geography challenge"
git add -A && git commit -m "Add flag memory game and timed recall"
git add -A && git commit -m "Add spoken language and currency game"
```

The work is uncommitted in the supplied clone. Nothing was pushed.

## Known limits and browser review

- Browser probes were not run in this sandbox. Start with `probe:w27`, then verify 390×844 portrait, 844×390 landscape, and the offline routes. Prioritize the memory countdown after leaving and returning to the tab, the prompt flag’s actual removal, and Reduced Motion.
- Check the daily clipboard button and the selected-text fallback on iPhone. Check switching names, reloading after the third official answer, and completing while crossing local midnight. With storage blocked, the current session can finish and display results, but a reload cannot restore them.
- `localStorage` updates reread persisted state and reject an existing official result. Simultaneous independent browser tabs do not have a transactional write lock.
- Live greeting UI review requires an approved data export. The production bundle currently exercises the country reveal with language or currency clues.

## Exact probe commands for Claude

Run outside the sandbox, from the repository root, with the existing Playwright browser binaries. The shared preview helper invokes the project’s build. The commands below exercise the three updated probes without screenshots.

**Chrome**

```sh
npm run probe:w27
npm run probe:offline
node tools/identity_probe.mjs
```

**WebKit**

```sh
PROBE_ENGINE=webkit npm run probe:w27
PROBE_ENGINE=webkit npm run probe:offline
PROBE_ENGINE=webkit node tools/identity_probe.mjs
```
