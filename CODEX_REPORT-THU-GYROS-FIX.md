# Thursday Gyros fix report

## Summary

- **F1 DONE** — «Πού μιλιέται;» uses language and greeting clues. The menus, prompt, and reveal no longer refer to currency in this mode.
- **F2 DONE** — Distractors are excluded when they speak the clue language or share the displayed greeting. An independent test checks both conditions.
- **F3 DONE** — Bundled 190 approved country greeting records and updated the validator.
- **F4 DONE** — Daily practice shows «Εξάσκηση: δεν μετράει στο σερί.» in place of the copy action.
- **F5 DONE** — Daily results use the run’s start date for the streak and board, including across midnight.
- **F6 DONE** — Updated the browser probe and checked its syntax. The browser probe was left for external review.

The starting commit was `56cecc2`. Each fix passed the full test list before the next fix began.

## Files changed per fix

### F1

- `src/game/spoken.ts` removes the currency clue kind, index, and selection branches.
- `src/pages/SpokenGamePage.tsx` removes the currency prompt, icon, and reveal line.
- `src/pages/GamesPage.tsx` and `src/pages/HomePage.tsx` describe the mode with language and greeting clues.
- `GAME-OVERVIEW.md` records the revised clue types.
- `scripts/spokenTest.ts` asserts the allowed type union and the absence of currency across 600 rounds.

### F2

- `src/game/spoken.ts` indexes base languages, language codes, and normalized greeting forms to determine which countries fit a clue.
- `scripts/spokenTest.ts` implements its own answer check and exercises 600 seeded difficulty rounds, 394 focused rounds, and explicit collision fixtures.

### F3

- `src/data/greetings.ts` bundles the ordered approved rows and exports the typed ISO map.
- `scripts/validate.ts` accepts the specified Latin and Greek scripts, diacritics, spaces, and punctuation while retaining the ISO, duplicate, order, and length checks.
- `scripts/spokenTest.ts` retains the three original fixtures and adds the bundled count, primary-language, Bangladesh, selection threshold, and real-data collision checks.

### F4

- `src/pages/DailyGamePage.tsx` extracts the results panel for markup coverage and renders the practice notice in place of clipboard controls.
- `tools/modes_markup_test.mjs` renders completed official, same-date repeat, and date-override practice results.

### F5

- `src/pages/DailyGamePage.tsx` passes the existing run date to the results panel and removes the play page’s live date subscription.
- `tools/modes_markup_test.mjs` advances a fixed local clock through midnight and checks the rendered streak and board.

### F6

- `tools/w27_games_probe.mjs` retries the focused Hungarian opener, verifies its native greeting and pre-answer markup, and plays it through the flag reveal.

`CODEX_REPORT-THU-GYROS-FIX.md` records the work.

## Decisions

- **F1.** With a greeting available, an RNG draw below 0.5 selects it first. At 0.5 or above, or when the country has no greeting, the round starts with the language shared by the fewest countries. Ties follow the country’s language order. The existing injected RNG supports deterministic tests, and normal play uses the existing random stream. The other clue remains a fallback if the first cannot supply three valid distractors.
- **F2.** Base-language comparison applies `normalizeGreek`, removes parenthesized qualifiers, and trims the result. The only explicit synonym entry is `νταρι → περσικα` («Νταρί» → «Περσικά»). Both labels use `fa` in the reference, and the explicit entry also covers rounds built without greeting data. I reviewed the 123 distinct `languagesGreek` labels and the approved export’s Greek language names. The Chinese label variants already converge by removing «(Μανδαρινικά)». The existing language-code joins also connect the reference’s Greek and English names. Additional exclusions for the listed greeting collisions come from their shared text.
- **F2.** Greeting comparison lowercases and decomposes Unicode text, then removes marks, punctuation, and whitespace. The displayed primary greeting’s native and Latin forms are checked against both forms of every bundled greeting for each candidate country, including secondary greetings. Specificity counts distinct matching countries once. The existing distractor pool order remains all tiers on the same continent, then the difficulty pool, then all countries.
- **F2–F3.** The independent tests derive possible answers from the country and greeting records without calling the game’s matching or normalization functions. The focused rounds exercise both sides of the greeting draw for all 197 countries. Dedicated cases isolate «Κινεζικά», «Γερμανικά», and the Dari/Persian synonym even when another language would win on specificity. Greeting fixtures cover `Hola`, `Zdravo`, `Ahoj`, `Salam`, `ሰላም`, and `नमस्ते`. Additional fixtures cover a secondary greeting whose Latin form matches the clue’s native form after normalization and a language-code alias. The six named greeting collisions also run against the production data.
- **F3.** The generated rows preserve source order and the full `languages` and `hello` arrays. The runtime map contains the game fields only. Validation uses NFC and requires at least one letter from the appropriate script. It accepts spaces and `' ’ - . , !` in both forms, plus `« »` in Greek. All four greeting fields and all three language fields retain their existing nonempty and 40-code-point limits.
- **F4.** Practice keeps its visible score and badge. The official share text, clipboard callback, and selection fallback are used for official results. The practice flag already covers same-date repeat, `?date=`, and Play Again.
- **F5.** The run’s stored date determines both results views, including dated practice. The fixed-clock regression starts at 23:58, finishes at 00:02, and seeds the new day’s board with a different player. It checks the original player’s row and the original date’s marked streak entry.
- **F6.** Each retry reloads `?focus=hu` so all ten attempts use Hungary as the target. The pre-answer identity check excludes the four required choice-label strings from its name scan and examines the remaining body HTML, including attributes on the choice elements. It checks for `data-iso2`, `data-answer`, and the currency icon across the page, then verifies that the flag loads after answering.

## Greeting data

- Source `/Users/zurdanford/codex-week-2026-11-27/reference/gyros-hello.json`
- Status `approved`, checked at `2026-11-29T21:52:35+0200`
- Used 190 of 197 entries. Skipped `bd`, `km`, `mt`, `mv`, `nr`, `so`, and `tl` because `needs_check` was true. Bangladesh uses language clues only, as specified.
- Verified that every bundled language and greeting field matches its approved source row in order. All 190 records passed the validator, including `Kuzu zangpo la`, `Ne y yibeoogo`, and `Xin chào`.

The ten most shared normalized greeting strings are ranked by the number of distinct countries carrying each string in any native or Latin field. A country counts once per string. Native and Latin strings are counted separately when they normalize to different values. Ties are ordered by Unicode string order.

1. `hello` — 53 countries
2. `bonjour` — 28 countries
3. `marhaba` — 23 countries
4. `مرحبا` — 23 countries
5. `hola` — 21 countries
6. `hallo` — 8 countries
7. `ola` — 7 countries
8. `privet` — 5 countries
9. `salam` — 5 countries
10. `zdravo` — 5 countries

`привет` also matches five countries and ties at the cutoff. The engine can exclude additional countries from a hello round when they speak the greeting’s language.

## Tests

Every command below exited **0** after each of F1, F2, F3, F4, F5, and F6. The last TypeScript command explicitly checks the spoken script’s type assertion because the two project configs exclude test scripts.

```sh
mkdir -p /tmp/gyros-w27-thu
npx --no-install tsc -p tsconfig.app.json --noEmit --incremental --tsBuildInfoFile /tmp/gyros-w27-thu/app.tsbuildinfo
npx --no-install tsc -p tsconfig.node.json --noEmit --incremental --tsBuildInfoFile /tmp/gyros-w27-thu/node.tsbuildinfo
npx --no-install vite build --base /gyros-tou-kosmou/ --configLoader native
npm run lint
npm run test:data && npm run test:engine && npm run test:reactions && npm run test:markup
npm run test:discover && npm run test:geitonia-pieces
npm run test:daily && npm run test:memory && npm run test:spoken
npm run audit:dist
git diff --check
npx --no-install tsc --ignoreConfig --noEmit --target es2023 --module esnext --moduleResolution bundler --types node --skipLibCheck scripts/spokenTest.ts
```

All six gates passed data, engine, reactions, markup, discovery, neighborhood puzzle, daily, memory, spoken, and distribution audit checks. Vite printed its large-chunk warning at each build. The markup test printed `listen EPERM` for the Vite WebSocket and exited 0. Final summary lines follow.

```text
Total: 197 | tiers 1/2/3: 35/89/73
Greetings: 190 bundled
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
PASS daily markup: official copy action and both practice result cases
PASS daily markup: the 23:58 run retains its own streak and board at 00:02
PASS memory markup: both look variants show one unlabeled flag and no answer or choices
PASS spoken markup: four choices with no flags, identities or answer metadata
PASS React markup: identity gates, 6 αρχικές οθόνες και Στάδιο 2 χωρίς θέσεις-στόχους πριν το snap
PASS discover: ακριβής καταλληλότητα και 30 γύροι ανά δυσκολία (822 ms)
PASS geitonia pieces: 290 qualifying host × difficulty puzzles; min side 0.16 (it/hard), max bbox share 0.90 (bo/easy)
PASS daily: 1175 checks (60 date sets, calendar, streak, official/practice, resume and storage)
PASS memory: 1101 checks (360 questions, phases, peek, timing and scoring)
PASS spoken: 33030 checks (600 rounds, 394 focus rounds, clue specificity and collision fixtures)
PASS dist: 4086643 bytes, 88 μοναδικά αρχεία precache, σωστό base/manifest/PNG
```

The baseline was measured with `npx --no-install vite build --base /gyros-tou-kosmou/ --configLoader native && npm run audit:dist` after creating the scratch directory. The baseline and all six stage audits passed with 88 unique audited precache paths. Workbox reported 91 build entries on every stage.

```text
Stage       Distribution bytes   Spoken checks   Result
Baseline             4,047,322              —   Build and audit PASS
F1                   4,046,896          4,405   Full gate PASS
F2                   4,047,434         23,356   Full gate PASS
F3                   4,086,290         33,030   Full gate PASS
F4                   4,086,670         33,030   Full gate PASS
F5                   4,086,643         33,030   Full gate PASS
F6                   4,086,643         33,030   Full gate PASS
```

The greeting stage added **38,856 bytes** to the distribution. The final distribution is **39,321 bytes** above baseline and below the **5,000,000-byte** limit. The audit verified precaching for all audited production assets.

`node --check tools/w27_games_probe.mjs` exited 0 after F6. A separate source-parity check also exited 0.

```sh
node --import ./scripts/register_ts.mjs --input-type=module <<'EOF'
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GREETING_ENTRIES } from './src/data/greetings.ts';
const path = '/Users/zurdanford/codex-week-2026-11-27/reference/gyros-hello.json';
const source = JSON.parse(readFileSync(path, 'utf8'));
assert.equal(source.status, 'approved');
assert.equal(source.countries.length, 197);
assert.deepEqual(GREETING_ENTRIES, source.countries.filter(row => row.needs_check === false)
  .map(({ id, languages, hello }) => [id, { languages, hello }]));
console.log('PASS source parity: 190 approved rows, with all language and greeting fields in source order');
EOF
```

## Commits

The single attempt after F1, `git add -A && git commit -m 'Limit spoken clues to languages and greetings'`, stopped at `git add` with exit 128 and `.git/index.lock: Operation not permitted`. The work remains uncommitted in this clone. Proposed messages in fix order follow.

- F1 — `Limit spoken clues to languages and greetings`
- F2 — `Exclude spoken distractors that match the clue`
- F3 — `Bundle approved greetings and validate pronunciation scripts`
- F4 — `Hide the daily share action in practice`
- F5 — `Keep the run date on daily results after midnight`
- F6 — `Probe spoken greeting visibility and concealed identity`

## Known limits

- Browser checks, including touch layout and the native greeting reveal in Chrome and WebKit, remain for review outside the sandbox. The new probe was syntax-checked only. The bounded greeting retry can exhaust its ten draws by chance.
- The midnight regression renders the production results panel with fixed local time and recorded results. Clipboard interaction and a live session crossing midnight remain browser checks.

Probe commands for external review follow.

```sh
npm run probe:w27
PROBE_ENGINE=webkit npm run probe:w27
```
