# SPEC-THU — «Γύρος του Κόσμου»: fix round for Sunday's three games

You are working in a COPY (git clone) of the kids' Greek geography game «Γύρος του Κόσμου». HEAD `56cecc2` is
Sunday's Codex work as delivered (Καθημερινή πρόκληση `daily`, Σημαία από μνήμης `memory`, Πού μιλιέται; `spoken`), on
top of `main` `ffcd0de`. Claude reviewed it on 29.11: `daily` and `memory` are good; `spoken` has a correctness bug.
This round fixes only what is listed below. Write your report to `CODEX_REPORT-THU-GYROS-FIX.md` in this directory
(English): every decision, every file changed (grouped per fix F1–F6), the exact test commands with their results.

`SPEC-SUN-GYROS-3GAMES.md` and `CODEX_REPORT-SUN-GYROS.md` in this directory describe Sunday's work — read them first.
**All «Hard rules» 1–11 of `SPEC-SUN-GYROS-3GAMES.md` apply here unchanged**, with two updates: rule 2's read-only file
is still `/Users/zurdanford/codex-week-2026-11-27/reference/gyros-hello.json` (it now exists, see F3); the scratch
folder is `/tmp/gyros-w27-thu`.

Order: F1 → F2 → F3 → F4 → F5 → F6. After each fix run the full test list below. If you run out of budget, stop at a
clean point with every test passing and mark the rest NOT DONE in the report.

## F1. Remove the currency clue (Apollo, 29.11)
Apollo decided: «Πού μιλιέται;» is about languages only. Many currency labels name the country outright («Δολάριο
Καναδά», «Ριάλ Κατάρ»), so the answer was written in the question.
- `src/game/spoken.ts`: clue kinds become `hello | language`. Remove the currency index, the currency clue and every
  currency branch. Per round: if the country has a greeting, use the hello clue half of the time (seeded `rng`, as
  today); otherwise (and the other half) the most specific language clue.
- `SpokenGamePage.tsx` and anything else under `src/`: no currency prompt («Σε ποια χώρα ψωνίζουν…», «💰»), and remove
  the «Νόμισμα: …» line from the reveal. Menu/home card text and `GAME-OVERVIEW.md` must not mention currency for
  this mode.
- `scripts/spokenTest.ts`: no currency rounds ever (200 rounds × each difficulty, assert `clue.kind !== 'currency'` and
  that the type no longer allows it).

## F2. A wrong choice must never also fit the clue (review Δ1 — blocks merge)
Today validity compares the exact normalised label (`spoken.ts:35-41, 80-82`), so variants of one language count as
different. Measured over 5,000 rounds per country: Singapore «🗣️ Κινεζικά» offered China or Taiwan as a wrong choice in
11.7 % of rounds (they have «Κινεζικά (Μανδαρινικά)», `asia.ts:207, 906` vs `811`). A child who picks China loses.
1. Compare languages by **base language**, not label: normalise with `normalizeGreek`, drop any parenthesised
   qualifier, trim («Κινεζικά (Μανδαρινικά)» → «κινεζικα»). Add a small explicit synonym table for cases the rule does
   not catch (look through all `languagesGreek` values of the 197 countries and the greeting `languages[].name_el` to
   find them; list every entry you add in the report). Also join by greeting language `code` as today.
2. A distractor is invalid for a language clue if ANY of its base languages equals the clue's base language.
3. A distractor is invalid for a hello clue if (a) it speaks the greeting's language (same rule as 2, via the code and
   the base name), **or** (b) any of its own greetings has the same text: compare `native` and `latin` after lowercasing,
   removing diacritics, punctuation and spaces. Known cases this must catch: Andorra «Hola» vs Spain and Latin America;
   «Zdravo» across Bosnia, Serbia, Montenegro and North Macedonia; «Ahoj» Czechia/Slovakia; «Salam» Iran/Afghanistan
   and others; «ሰላም» Eritrea/Ethiopia; «नमस्ते» India/Nepal.
4. Tests: `scripts/spokenTest.ts` must check validity with an **independent** implementation written inside the test
   (its own base-name and greeting-text normalisation, not `SpokenClues.matches`). Over 200 rounds × each difficulty
   and over every country with `?focus`-style forced rounds: the clue is true for the correct country and false for all
   3 distractors under the independent check. Plus explicit cases: Singapore never gets China or Taiwan with
   «Κινεζικά»; Austria/Germany/Switzerland never share a round with «Γερμανικά»; and each greeting case in 3.

## F3. Put the approved greetings in the game
`/Users/zurdanford/codex-week-2026-11-27/reference/gyros-hello.json` now exists with `status: "approved"` (Claude
checked all 197 entries on 29.11). Follow G3.1 of `SPEC-SUN-GYROS-3GAMES.md`: generate `src/data/greetings.ts` from it
once (typed map keyed by iso2, committed with the code; the game never reads that path at runtime), using **only
entries with `needs_check: false`** (190 expected; Bangladesh `bd` is excluded on purpose — Apollo: no greeting for
Bangladesh, language clue only). Header comment: source file, `checked_at`, counts used / skipped. Keep the field order
and `hello[0]` = greeting of `languages[0]`.
- **Validator fix (review Δ2):** `scripts/validate.ts:138` rejects spaces and punctuation in `latin`. The rule is
  *Latin script*, not *letters only*: `latin` = Latin-script letters (with diacritics) plus space, `'`, `’`, `-`, `.`,
  `,`, `!`; `greek` = Greek letters (with tonos/dialytika) plus the same punctuation and «» quotes; both non-empty,
  ≤ 40 characters. Keep the other G3.1 checks. Entries such as «Kuzu zangpo la», «Ne y yibeoogo», «Xin chào» must pass.
- Keep the 3-entry fixture test and add tests that run on the real data: every bundled entry passes the validator,
  `hello[0].lang === languages[0].code`, 190 entries, `bd` absent.
- Report the specificity of the hello clue: the 10 most shared greeting texts with their counts (after the F2
  normalisation).

## F4. Practice must not copy a score as the day's result (review Δ3)
`DailyGamePage.tsx:94, 148-150`: in practice (a repeat run of the same date, or `?date=`) «Αντιγραφή αποτελέσματος»
copies the practice score as if official. In practice: **hide the copy button** and show one short line instead:
«Εξάσκηση: δεν μετράει στο σερί.» The official result's copy button and text stay as they are. Test it in
`scripts/dailyTest.ts` (or the markup test) for both practice cases.

## F5. A run that crosses midnight keeps its own date (review Δ4)
`DailyGamePage.tsx:95-96`: the results screen reads today's date, so a run started at 23:58 and finished at 00:02 shows
the new day's streak and «Σήμερα» board without the player. Use the run's own `dateKey` (the one it started with,
already kept per SPEC-SUN G1.2) for the streak and the board on the results screen. Test with a fixed clock.

## F6. Probe updates (write, do not run)
`tools/w27_games_probe.mjs`: for `spoken`, also play one hello round (force it with `?focus=hu`, retry until a hello
clue appears or 10 rounds) and check the native greeting text is visible before the answer and no country name or
`data-iso2` is in the DOM before the answer; assert no element contains «💰». Do not run any `npm run probe:*`.

## Do NOT change
- Distractor pools by difficulty (review item B): **leave exactly as Sunday's code does** — Apollo decided 29.11 to keep
  it (same continent from all tiers, also on «Εύκολο»).
- `daily` and `memory` logic, apart from F4–F5. Any other mode. Images, audio, `public/`.

## Tests (same as SPEC-SUN, scratch folder changed)
```
mkdir -p /tmp/gyros-w27-thu
npx --no-install tsc -p tsconfig.app.json --noEmit --incremental --tsBuildInfoFile /tmp/gyros-w27-thu/app.tsbuildinfo
npx --no-install tsc -p tsconfig.node.json --noEmit --incremental --tsBuildInfoFile /tmp/gyros-w27-thu/node.tsbuildinfo
npx --no-install vite build --base /gyros-tou-kosmou/ --configLoader native
npm run lint
npm run test:data && npm run test:engine && npm run test:reactions && npm run test:markup
npm run test:discover && npm run test:geitonia-pieces
npm run test:daily && npm run test:memory && npm run test:spoken
npm run audit:dist        # after the vite build; dist ≤ 5 MB, everything precached
git diff --check
```
`test:markup` may print a harmless `listen EPERM`; it must still exit 0. Report dist size before/after (the greetings
add data — say how much).

## Report (`CODEX_REPORT-THU-GYROS-FIX.md`)
Sections: Summary (F1–F6 DONE / PARTIAL / NOT DONE) · Files changed per fix · Decisions (incl. every synonym-table
entry) · Greeting data (entries used / skipped, top-10 shared greetings) · Tests (commands + results, dist size) ·
Commits (per fix, the commit message you would have used — `.git` is read-only, do not work around it) · Known limits.
