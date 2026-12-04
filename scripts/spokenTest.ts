import assert from 'node:assert/strict';
import { ALL_COUNTRIES, getCountryByIsoCode } from '../src/data/countries';
import { GREETING_ENTRIES, GREETINGS, type CountryGreeting, type GreetingMap } from '../src/data/greetings';
import { getCountriesByDifficulty } from '../src/game/questionGenerator';
import { seededRng } from '../src/game/rng';
import { SpokenClues, SpokenStream, type SpokenClue } from '../src/game/spoken';
import type { Country } from '../src/types/country';

let checks = 0;
function check(condition: unknown, message: string): asserts condition {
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
const clueKinds = { language: true, hello: true } satisfies Record<SpokenClue['kind'], true>;
const production = new SpokenClues();
const easyPool = getCountriesByDifficulty('easy');

// Derive the possible answers directly from the source records, independently of the game's indexes.
function languageBase(label: string): string {
  const plain = label.replace(/\([^)]*\)/g, ' ').trim().toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replaceAll('ς', 'σ');
  return plain === 'νταρι' ? 'περσικα' : plain;
}

function greetingKey(text: string): string {
  return Array.from(text.normalize('NFD').toLowerCase())
    .filter(character => !/\p{Mark}|\p{Punctuation}|\p{White_Space}/u.test(character)).join('');
}

function makeAnswerCheck(greetings: GreetingMap) {
  const rows = Object.values(greetings).flatMap(entry => entry?.languages ?? []).map(row => ({
    code: row.code,
    names: [languageBase(row.name_el), languageBase(row.name_en)],
  }));
  const profiles = new Map(ALL_COUNTRIES.map(country => {
    const entry = greetings[country.iso2];
    const names = new Set([...(country.languagesGreek ?? []), ...(entry?.languages.map(row => row.name_el) ?? [])].map(languageBase));
    const knownCodes = rows.filter(row => row.names.some(name => names.has(name))).map(row => row.code);
    return [country.iso2, {
      names,
      codes: new Set([...knownCodes, ...(entry?.languages.map(row => row.code) ?? [])]),
      texts: new Set(entry?.hello.flatMap(row => [greetingKey(row.native), greetingKey(row.latin)]).filter(Boolean)),
    }] as const;
  }));
  return (clue: SpokenClue, country: Country): boolean => {
    const profile = profiles.get(country.iso2)!;
    const base = languageBase(clue.label);
    if (profile.names.has(base)) return true;
    if (clue.kind === 'hello') {
      const { lang, native, latin } = clue.greeting.hello[0];
      if (profile.codes.has(lang) || profile.texts.has(greetingKey(native)) || profile.texts.has(greetingKey(latin))) return true;
    }
    return rows.some(row => row.names.includes(base) && profile.codes.has(row.code));
  };
}

type TestRound = NonNullable<ReturnType<SpokenClues['buildRound']>>;
const productionFits = makeAnswerCheck(GREETINGS);

function checkRound(round: TestRound, fits: ReturnType<typeof makeAnswerCheck>, context: string) {
  const { country, choices, clue } = round;
  check(choices.length === 4 && new Set(choices.map(c => c.iso2)).size === 4
    && choices.includes(country), `${context}: four distinct choices including the answer`);
  check(Boolean(clue.label.trim()) && fits(clue, country), `${context}: clue is nonempty and true for the answer`);
  for (const other of choices.filter(c => c !== country)) {
    check(!fits(clue, other), `${context}: ${other.iso2} also fits ${clue.kind} ${clue.label}`);
  }
}

const withGreetings = new SpokenClues(fixture);
const fixtureFits = makeAnswerCheck(fixture);
const ukHello = withGreetings.buildRound(uk, easyPool, () => 0)!;
check(ukHello.clue.kind === 'hello', 'Under 0.5 selects the greeting');
check(ukHello.clue.greeting.hello[0].lang === 'en', 'Primary greeting matches the language');
check(fixtureFits(ukHello.clue, getCountryByIsoCode('ie')!), 'Other speakers fit without greeting records');
checkRound(ukHello, fixtureFits, 'English greeting');
const englishLanguage = withGreetings.buildRound(uk, easyPool, () => 0.5)?.clue;
check(englishLanguage?.kind === 'language' && englishLanguage.label === 'Αγγλικά', 'At 0.5 select the language');
check(withGreetings.buildRound(hungary, easyPool, () => 0)?.clue.kind === 'hello', 'Greek names match regardless of accents or case');
const japanHello = withGreetings.buildRound(japan, easyPool, () => 0)!;
check(japanHello.clue.kind === 'hello' && japanHello.clue.greeting.hello[0].native === 'こんにちは', 'Native hello and romanization fixture');
checkRound(japanHello, fixtureFits, 'Japanese greeting');

function greeting(code: string, name: string, native: string, latin = native): CountryGreeting {
  return { languages: [{ code, name_el: name, name_en: code }], hello: [{ lang: code, native, latin, greek: 'Γεια' }] };
}

const sharedGreetingFixture: GreetingMap = {
  ad: greeting('ca', 'Καταλανικά', 'Hola'),
  es: greeting('es', 'Ισπανικά', 'Hola'),
  mx: greeting('es', 'Ισπανικά', 'Hola'),
  ba: greeting('bs', 'Βοσνιακά', 'Zdravo'),
  rs: greeting('sr', 'Σερβικά', 'Здраво', 'Zdravo'),
  me: greeting('cnr', 'Μαυροβουνιακά', 'Zdravo'),
  mk: greeting('mk', 'Σλαβομακεδονικά', 'Здраво', 'Zdravo'),
  cz: greeting('cs', 'Τσεχικά', 'Ahoj'),
  sk: greeting('sk', 'Σλοβακικά', 'Ahoj'),
  ir: greeting('fa', 'Περσικά', 'سلام', 'Salam'),
  af: greeting('ps', 'Παστούν', 'سلام', 'Salam'),
  er: greeting('ti', 'Τιγκρίνια', 'ሰላም', 'Selam'),
  et: greeting('am', 'Αμχαρικά', 'ሰላም', 'Selam'),
  in: greeting('hi', 'Χίντι', 'नमस्ते', 'Namaste'),
  np: greeting('ne', 'Νεπαλικά', 'नमस्ते', 'Namaste'),
};

const sharedGreetingGroups = [
  ['ad', 'es', 'mx'], ['ba', 'rs', 'me', 'mk'], ['cz', 'sk'],
  ['ir', 'af'], ['er', 'et'], ['in', 'np'],
];

function forcedRounds(
  clues: SpokenClues, country: Country, kind: SpokenClue['kind'],
  fits: ReturnType<typeof makeAnswerCheck>, excluded: string[],
) {
  for (let i = 0; i < 64; i++) {
    const nextRandom = seededRng(`${country.iso2}/${kind}/${i}`);
    let firstDraw = true;
    const round = clues.buildRound(country, easyPool, () => {
      if (!firstDraw) return nextRandom();
      firstDraw = false;
      return kind === 'hello' ? 0 : 0.5;
    });
    const context = `${country.iso2} forced ${kind}`;
    check(round?.clue.kind === kind, `${context}: expected clue kind`);
    checkRound(round, fits, context);
    for (const iso2 of excluded) {
      check(fits(round.clue, getCountryByIsoCode(iso2)!), `${context}: ${iso2} fits the clue`);
      check(round.choices.every(c => c.iso2 !== iso2), `${context}: excludes ${iso2}`);
    }
  }
}

function verifySharedGreetings(greetings: GreetingMap) {
  const clues = new SpokenClues(greetings);
  const fits = makeAnswerCheck(greetings);
  for (const group of sharedGreetingGroups) {
    for (const id of group) {
      forcedRounds(clues, getCountryByIsoCode(id)!, 'hello', fits, group.filter(other => other !== id));
    }
  }
}

verifySharedGreetings(sharedGreetingFixture);
verifySharedGreetings(GREETINGS);

check(GREETING_ENTRIES.length === 190 && Object.keys(GREETINGS).length === 190, '190 distinct approved greeting records');
check(!Object.hasOwn(GREETINGS, 'bd'), 'Bangladesh has no bundled greeting');
for (const [iso2, entry] of GREETING_ENTRIES) {
  check(entry.hello[0].lang === entry.languages[0].code, `${iso2}: primary greeting uses the first language`);
}

const twoGreetings: GreetingMap = {
  ad: sharedGreetingFixture.ad,
  de: greeting('de', 'Γερμανικά', 'Hallo'),
  fr: {
    languages: [{ code: 'fr', name_el: 'Γαλλικά', name_en: 'French' }, { code: 'de', name_el: 'Άλλο όνομα', name_en: 'German' }],
    hello: [
      { lang: 'fr', native: 'Bonjour', latin: 'Bonjour', greek: 'Μπονζούρ' },
      { lang: 'de', native: 'Χαιρετισμός', latin: 'Hó, l-a!', greek: 'Γεια' },
    ],
  },
};
const extraClues = new SpokenClues(twoGreetings);
const extraFits = makeAnswerCheck(twoGreetings);
forcedRounds(extraClues, getCountryByIsoCode('ad')!, 'hello', extraFits, ['fr']);
forcedRounds(extraClues, getCountryByIsoCode('de')!, 'language', extraFits, ['fr']);

for (const [label, group] of [
  ['Κινεζικά', ['sg', 'cn', 'tw']],
  ['Γερμανικά', ['at', 'de', 'ch']],
  ['Περσικά', ['ir', 'af']],
] as const) {
  // Isolate this clue even when the target normally has a rarer language available.
  const clues = new SpokenClues({});
  const fits = makeAnswerCheck({});
  for (const id of group) {
    forcedRounds(clues, { ...getCountryByIsoCode(id)!, languagesGreek: [label] },
      'language', fits, group.filter(other => other !== id));
  }
}

for (const country of ALL_COUNTRIES) {
  for (const draw of [0, 0.5]) {
    const round = new SpokenStream({ difficulty: 'easy', focusCountryId: country.iso2 }, GREETINGS, () => draw).next();
    check(round.country === country, `Focus selects ${country.iso2} first`);
    check(round.clue.kind === (draw < 0.5 && GREETINGS[country.iso2] ? 'hello' : 'language'),
      `Focus ${country.iso2}: greeting availability and the 0.5 threshold select the clue kind`);
    checkRound(round, productionFits, `Focus ${country.iso2}`);
  }
}

for (const difficulty of ['easy', 'medium', 'hard'] as const) {
  const stream = new SpokenStream({ difficulty, focusCountryId: 'hu' }, GREETINGS, seededRng(difficulty));
  const recent: string[] = [];
  for (let i = 0; i < 200; i++) {
    const round = stream.next();
    const { choices, country, clue } = round;
    check(Object.hasOwn(clueKinds, clue.kind) && String(clue.kind) !== 'currency', 'Only language and greeting clues');
    if (i === 0) check(country.iso2 === 'hu', 'Focus country first');
    else check(getCountriesByDifficulty(difficulty).includes(country), 'Correct country uses difficulty tiers');
    check(!recent.includes(country.iso2), 'Do not repeat a recent question');
    recent.push(country.iso2);
    if (recent.length > 5) recent.shift();
    checkRound(round, productionFits, `${difficulty} round ${i + 1} (${country.iso2})`);
    const countriesThatFit = ALL_COUNTRIES.filter(c => productionFits(clue, c));
    check(production.specificity(clue) === countriesThatFit.length, 'Specificity counts distinct countries that fit');
    const validNeighbors = ALL_COUNTRIES.filter(c => c.continent === country.continent && !countriesThatFit.includes(c));
    check(choices.filter(c => c !== country && c.continent === country.continent).length === Math.min(3, validNeighbors.length), 'Same-continent distractors come first');
  }
}

console.log(`PASS spoken: ${checks} checks (600 rounds, 394 focus rounds, clue specificity and collision fixtures)`);
