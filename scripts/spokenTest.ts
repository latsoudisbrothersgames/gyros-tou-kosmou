import assert from 'node:assert/strict';
import { ALL_COUNTRIES, getCountryByIsoCode, normalizeGreek } from '../src/data/countries';
import { GREETINGS, type GreetingMap } from '../src/data/greetings';
import { getCountriesByDifficulty } from '../src/game/questionGenerator';
import { seededRng } from '../src/game/rng';
import { SpokenClues, SpokenStream } from '../src/game/spoken';

let checks = 0;
function check(condition: unknown, message: string) {
  assert.ok(condition, message);
  checks++;
}

const fixture: GreetingMap = {
  hu: {
    languages: [{ code: 'hu', name_en: 'Hungarian', name_el: 'ΟΥΓΓΡΙΚΑ' }],
    hello: [{ lang: 'hu', native: 'Szia', latin: 'Szia', greek: 'Σία' }],
  },
  gb: {
    languages: [{ code: 'en', name_en: 'English', name_el: 'Αγγλικά' }],
    hello: [{ lang: 'en', native: 'Hello', latin: 'Hello', greek: 'Χελόου' }],
  },
  jp: {
    languages: [{ code: 'ja', name_en: 'Japanese', name_el: 'Ιαπωνικά' }],
    hello: [{ lang: 'ja', native: 'こんにちは', latin: 'Konnichiwa', greek: 'Κοννίτσιουα' }],
  },
};
const hungary = getCountryByIsoCode('hu')!;
const uk = getCountryByIsoCode('gb')!;
const japan = getCountryByIsoCode('jp')!;
const production = new SpokenClues();
check(production.specificity({ kind: 'currency', label: 'ΕΥΡΩ' }) === 27, 'Euro count includes all 197 countries');
check(production.specificity({ kind: 'currency', label: 'Φιορίνι' }) === 1, 'Forint is unique');
check(production.specificity({ kind: 'language', label: 'Αγγλικά' })
  === ALL_COUNTRIES.filter(c => c.languagesGreek?.some(name => normalizeGreek(name) === 'αγγλικα')
    || GREETINGS[c.iso2]?.languages.some(language => normalizeGreek(language.name_el) === 'αγγλικα')).length, 'English counts distinct countries');

const withGreetings = new SpokenClues(fixture);
const pool = getCountriesByDifficulty('easy');
const ukHello = withGreetings.buildRound(uk, pool, () => 0)!;
check(ukHello.clue.kind === 'hello', 'Under 0.5 selects the greeting');
check(ukHello.clue.kind === 'hello' && ukHello.clue.greeting.hello[0].lang === 'en', 'Primary greeting matches the language');
check(withGreetings.matches(ukHello.clue, getCountryByIsoCode('ie')!), 'Exclude other speakers without greeting records');
check(ukHello.choices.filter(c => c !== uk).every(c => !withGreetings.matches(ukHello.clue, c)), 'Hello distractors do not speak that language');
check(withGreetings.buildRound(uk, pool, () => 0.5)?.clue.kind === 'currency', 'At 0.5 the rarer currency is selected');
check(withGreetings.buildRound(hungary, pool, () => 0.5)?.clue.kind === 'language', 'Tied specificity favors language');
check(withGreetings.buildRound(hungary, pool, () => 0)?.clue.kind === 'hello', 'Greek names match regardless of accents or case');
const japanHello = withGreetings.buildRound(japan, pool, () => 0)!;
check(japanHello.clue.kind === 'hello' && japanHello.clue.greeting.hello[0].native === 'こんにちは', 'Native hello and romanization fixture');
for (const c of ALL_COUNTRIES) check(production.buildRound(c, pool, seededRng(c.iso2)), `Playable country ${c.iso2}`);

for (const difficulty of ['easy', 'medium', 'hard'] as const) {
  const stream = new SpokenStream({ difficulty, focusCountryId: 'hu' }, GREETINGS, seededRng(difficulty));
  const recent: string[] = [];
  for (let i = 0; i < 200; i++) {
    const { choices, country, clue } = stream.next();
    if (i === 0) check(country.iso2 === 'hu', 'Focus country first');
    else check(getCountriesByDifficulty(difficulty).includes(country), 'Correct country uses difficulty tiers');
    check(!recent.includes(country.iso2), 'Do not repeat a recent question');
    recent.push(country.iso2);
    if (recent.length > 5) recent.shift();
    check(choices.length === 4 && new Set(choices.map(c => c.iso2)).size === 4
      && choices.includes(country), 'Four distinct choices, including the answer');
    check(Boolean(clue.label.trim()) && production.specificity(clue) >= 1 && production.matches(clue, country), 'Clue is nonempty and true for answer');
    check(choices.filter(c => c !== country).every(c => !production.matches(clue, c)), 'All distractors are invalid');
    const validNeighbors = ALL_COUNTRIES.filter(c => c.continent === country.continent && !production.matches(clue, c));
    check(choices.filter(c => c !== country && c.continent === country.continent).length === Math.min(3, validNeighbors.length), 'Same-continent distractors come first');
  }
}

console.log(`PASS spoken: ${checks} checks (600 rounds, 197 countries, specificity and three greeting fixtures)`);
