// Source: gyros-hello.json (unavailable). Checked at: unavailable. Used: 0. Skipped: 0.
export interface GreetingLanguage {
  code: string;
  name_en: string;
  name_el: string;
}

export interface GreetingText {
  lang: string;
  native: string;
  latin: string;
  greek: string;
}

export interface CountryGreeting {
  languages: readonly [GreetingLanguage, ...GreetingLanguage[]];
  hello: readonly [GreetingText, ...GreetingText[]];
}

type GreetingEntry = readonly [iso2: string, greeting: CountryGreeting];
export type GreetingMap = Readonly<Partial<Record<string, CountryGreeting>>>;

// Keep the rows available for checking duplicate ISO codes before indexing.
export const GREETING_ENTRIES: readonly GreetingEntry[] = [];
export const GREETINGS: GreetingMap = Object.fromEntries(GREETING_ENTRIES);
