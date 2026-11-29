import { ALL_COUNTRIES, getCountryByIsoCode, normalizeGreek } from '../data/countries';
import { GREETINGS, type CountryGreeting, type GreetingMap } from '../data/greetings';
import type { Country } from '../types/country';
import type { GameConfig } from '../types/game';
import { getCountriesByDifficulty, shuffle } from './questionGenerator';
import type { Rng } from './rng';

interface LabelClue {
  kind: 'language' | 'currency';
  label: string;
}

interface HelloClue {
  kind: 'hello';
  label: string;
  greeting: CountryGreeting;
}

export type SpokenClue = LabelClue | HelloClue;

interface SpokenRound {
  id: string;
  country: Country;
  choices: Country[];
  clue: SpokenClue;
}

const normalized = (text: string) => normalizeGreek(text.trim());

function languageLabels(country: Country, greetings: GreetingMap): string[] {
  return [...(country.languagesGreek ?? []), ...(greetings[country.iso2]?.languages.map(language => language.name_el) ?? [])]
    .filter(label => label.trim());
}

function indexLabel(index: Map<string, Set<string>>, label: string, iso2: string) {
  const key = normalized(label);
  if (!key) return;
  const matches = index.get(key) ?? new Set<string>();
  matches.add(iso2);
  index.set(key, matches);
}

export class SpokenClues {
  private readonly languages = new Map<string, Set<string>>();
  private readonly currencies = new Map<string, Set<string>>();
  private readonly greetings: GreetingMap;

  constructor(greetings: GreetingMap = GREETINGS) {
    this.greetings = greetings;
    const namesByCode = new Map<string, Set<string>>();
    for (const entry of Object.values(greetings)) {
      for (const language of entry?.languages ?? []) {
        const names = namesByCode.get(language.code) ?? new Set<string>();
        names.add(normalized(language.name_el));
        names.add(normalized(language.name_en));
        namesByCode.set(language.code, names);
      }
    }
    const aliases = new Map<string, Set<string>>();
    for (const names of namesByCode.values()) {
      for (const label of names) {
        aliases.set(label, new Set([...(aliases.get(label) ?? []), ...names]));
      }
    }

    for (const country of ALL_COUNTRIES) {
      for (const label of languageLabels(country, greetings)) {
        for (const alias of aliases.get(normalized(label)) ?? [label]) {
          indexLabel(this.languages, alias, country.iso2);
        }
      }
      if (country.currencyGreek) indexLabel(this.currencies, country.currencyGreek, country.iso2);
    }
  }

  private sharedBy(clue: SpokenClue) {
    return (clue.kind === 'currency' ? this.currencies : this.languages).get(normalized(clue.label));
  }

  matches(clue: SpokenClue, country: Country): boolean {
    return this.sharedBy(clue)?.has(country.iso2) ?? false;
  }

  specificity(clue: SpokenClue): number {
    return this.sharedBy(clue)?.size ?? 0;
  }

  buildRound(country: Country, difficultyPool: Country[], rng: Rng): Omit<SpokenRound, 'id'> | undefined {
    const language = languageLabels(country, this.greetings).map(label => ({ kind: 'language' as const, label }))
      .sort((a, b) => this.specificity(a) - this.specificity(b))[0];
    const currency = country.currencyGreek ? { kind: 'currency' as const, label: country.currencyGreek } : undefined;
    const regular = [language, currency].filter((clue): clue is LabelClue => Boolean(clue))
      .sort((a, b) => this.specificity(a) - this.specificity(b));
    const greeting = this.greetings[country.iso2];
    const hello: HelloClue | undefined = greeting
      ? { kind: 'hello', label: greeting.languages[0].name_el, greeting } : undefined;
    const clues = hello && rng() < 0.5 ? [hello, ...regular] : hello ? [...regular, hello] : regular;

    for (const clue of clues) {
      if (!this.matches(clue, country)) continue;
      const distractors = new Map<string, Country>();
      for (const pool of [ALL_COUNTRIES.filter(other => other.continent === country.continent), difficultyPool, ALL_COUNTRIES]) {
        if (distractors.size === 3) break;
        for (const other of shuffle(pool, rng)) {
          if (other.iso2 !== country.iso2 && !this.matches(clue, other)) distractors.set(other.iso2, other);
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
