import { ALL_COUNTRIES, getCountryByIsoCode, normalizeGreek } from '../data/countries';
import { GREETINGS, type CountryGreeting, type GreetingMap } from '../data/greetings';
import type { Country } from '../types/country';
import type { GameConfig } from '../types/game';
import { getCountriesByDifficulty, shuffle } from './questionGenerator';
import type { Rng } from './rng';

interface LanguageClue {
  kind: 'language';
  label: string;
}

interface HelloClue {
  kind: 'hello';
  label: string;
  greeting: CountryGreeting;
}

export type SpokenClue = LanguageClue | HelloClue;

interface SpokenRound {
  id: string;
  country: Country;
  choices: Country[];
  clue: SpokenClue;
}

const LANGUAGE_SYNONYMS: Readonly<Record<string, string>> = { νταρι: 'περσικα' };

function baseLanguage(label: string): string {
  const base = normalizeGreek(label).replace(/\([^)]*\)/g, '').trim();
  return LANGUAGE_SYNONYMS[base] ?? base;
}

export function normalizeGreetingText(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[\p{M}\p{P}\p{White_Space}]/gu, '');
}

function languageLabels(country: Country, greetings: GreetingMap): string[] {
  return [...(country.languagesGreek ?? []), ...(greetings[country.iso2]?.languages.map(language => language.name_el) ?? [])]
    .filter(label => label.trim());
}

function addToIndex(index: Map<string, Set<string>>, key: string, value: string) {
  if (!key) return;
  const matches = index.get(key) ?? new Set<string>();
  matches.add(value);
  index.set(key, matches);
}

export class SpokenClues {
  private readonly languages = new Map<string, Set<string>>();
  private readonly codesByName = new Map<string, Set<string>>();
  private readonly greetingTexts = new Map<string, Set<string>>();
  private readonly greetings: GreetingMap;

  constructor(greetings: GreetingMap = GREETINGS) {
    this.greetings = greetings;
    for (const entry of Object.values(greetings)) {
      for (const language of entry?.languages ?? []) {
        addToIndex(this.codesByName, baseLanguage(language.name_el), language.code);
        addToIndex(this.codesByName, baseLanguage(language.name_en), language.code);
      }
    }
    for (const country of ALL_COUNTRIES) {
      for (const label of languageLabels(country, greetings)) {
        for (const key of this.languageKeys(label)) addToIndex(this.languages, key, country.iso2);
      }
      for (const { native, latin } of greetings[country.iso2]?.hello ?? []) {
        addToIndex(this.greetingTexts, normalizeGreetingText(native), country.iso2);
        addToIndex(this.greetingTexts, normalizeGreetingText(latin), country.iso2);
      }
    }
  }

  private languageKeys(label: string): string[] {
    const base = baseLanguage(label);
    const codes = this.codesByName.get(base) ?? [];
    return [base, ...Array.from(codes, code => `code:${code}`)];
  }

  private sharedBy(clue: SpokenClue): Set<string> {
    const keys = this.languageKeys(clue.label);
    if (clue.kind === 'hello') keys.push(`code:${clue.greeting.hello[0].lang}`);
    const shared = new Set(keys.flatMap(key => [...(this.languages.get(key) ?? [])]));
    if (clue.kind === 'hello') {
      const { native, latin } = clue.greeting.hello[0];
      for (const text of [native, latin]) {
        for (const country of this.greetingTexts.get(normalizeGreetingText(text)) ?? []) shared.add(country);
      }
    }
    return shared;
  }

  specificity(clue: SpokenClue): number {
    return this.sharedBy(clue).size;
  }

  buildRound(country: Country, difficultyPool: Country[], rng: Rng): Omit<SpokenRound, 'id'> | undefined {
    const language = languageLabels(country, this.greetings).map(label => ({ kind: 'language' as const, label }))
      .sort((a, b) => this.specificity(a) - this.specificity(b))[0];
    const greeting = this.greetings[country.iso2];
    const hello: HelloClue | undefined = greeting
      ? { kind: 'hello', label: greeting.languages[0].name_el, greeting } : undefined;
    const clues = [language, hello];
    if (hello && rng() < 0.5) clues.reverse();

    for (const clue of clues) {
      if (!clue) continue;
      const shared = this.sharedBy(clue);
      if (!shared.has(country.iso2)) continue;
      const distractors = new Map<string, Country>();
      for (const pool of [ALL_COUNTRIES.filter(other => other.continent === country.continent), difficultyPool, ALL_COUNTRIES]) {
        if (distractors.size === 3) break;
        for (const other of shuffle(pool, rng)) {
          if (!shared.has(other.iso2)) distractors.set(other.iso2, other);
          if (distractors.size === 3) break;
        }
      }
      if (distractors.size === 3) return { country, clue, choices: shuffle([country, ...distractors.values()], rng) };
    }
    return undefined;
  }
}

const RECENT_ROUNDS = 5;

export class SpokenStream {
  private readonly clues: SpokenClues;
  private readonly pool: Country[];
  private readonly rng: Rng;
  private queue: Country[] = [];
  private recent: string[] = [];
  private focus?: Country;
  private index = 0;

  constructor(config: Pick<GameConfig, 'difficulty' | 'focusCountryId'>, greetings: GreetingMap = GREETINGS, rng: Rng = Math.random) {
    this.clues = new SpokenClues(greetings);
    this.pool = getCountriesByDifficulty(config.difficulty);
    this.focus = config.focusCountryId ? getCountryByIsoCode(config.focusCountryId) : undefined;
    this.rng = rng;
  }

  next(): SpokenRound {
    // If the remaining candidates have no usable clue, try one fresh cycle.
    for (let cycle = 0; cycle < 2; cycle++) {
      if (this.queue.length === 0) {
        this.queue = shuffle(this.pool.filter(country => country !== this.focus), this.rng);
        // Defer recently seen countries to the end of the new cycle.
        this.queue.sort((a, b) => Number(this.recent.includes(b.iso2)) - Number(this.recent.includes(a.iso2)));
      }
      while (this.focus || this.queue.length > 0) {
        const country = this.focus ?? this.queue.pop()!;
        this.focus = undefined;
        const round = this.clues.buildRound(country, this.pool, this.rng);
        if (!round) continue;
        this.recent = [...this.recent, country.iso2].slice(-RECENT_ROUNDS);
        return { ...round, id: `spoken-${++this.index}` };
      }
    }
    throw new Error('Δεν υπάρχουν διαθέσιμες ενδείξεις.');
  }
}
