import { ALL_COUNTRIES } from '../data/countries';
import { LANDMARKS_BY_ISO2 } from '../data/landmarks';
import type { DifficultyId, Question, QuestionType } from '../types/game';
import { buildQuestion, getCountriesByDifficulty, shuffle } from './questionGenerator';
import { seededRng } from './rng';

export const DAILY_LENGTH = 10;
const DAY_MS = 86_400_000;
const greekDate = new Intl.DateTimeFormat('el-GR', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
});

function dateKey(year: number, month: number, day: number): string {
  return [String(year).padStart(4, '0'), String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
}

export function localDateKey(date = new Date()): string {
  return dateKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

function utcDate(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function utcKey(date: Date): string {
  return dateKey(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

export function isDailyDateKey(key: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && utcKey(utcDate(key)) === key;
}

export function addDays(key: string, days: number): string {
  return utcKey(new Date(utcDate(key).getTime() + days * DAY_MS));
}

export function formatDailyDateGreek(key: string): string {
  return greekDate.format(utcDate(key));
}

const TIERS = [1, 1, 1, 1, 1, 2, 2, 2, 3, 3] as const;
const DIFFICULTY: Record<(typeof TIERS)[number], DifficultyId> = { 1: 'easy', 2: 'medium', 3: 'hard' };

export function buildDailyChallenge(key: string): Question[] {
  const rng = seededRng('gyros-daily-v1|' + key);
  const landmarkPositions = new Set(shuffle([0, 1, 2, 3, 4, 5, 6, 7], rng).slice(0, 2));
  const otherTypes = shuffle<QuestionType>([
    'FLAG_TO_COUNTRY', 'FLAG_TO_COUNTRY', 'FLAG_TO_COUNTRY',
    'COUNTRY_TO_CAPITAL', 'COUNTRY_TO_CAPITAL', 'COUNTRY_TO_CAPITAL',
    'COUNTRY_TO_FLAG', 'COUNTRY_TO_FLAG',
  ], rng);
  const countries = shuffle(ALL_COUNTRIES, rng);
  // Assign the landmark countries first so other questions cannot take them.
  const picked = new Map<number, (typeof countries)[number]>();
  for (const index of [...landmarkPositions, ...TIERS.keys()]) {
    if (picked.has(index)) continue;
    const countryIndex = countries.findIndex(country => country.tier === TIERS[index]
      && (!landmarkPositions.has(index) || LANDMARKS_BY_ISO2.has(country.iso2)));
    const [country] = countries.splice(countryIndex, 1);
    picked.set(index, country);
  }
  return TIERS.map((tier, index) => {
    const type = landmarkPositions.has(index) ? 'LANDMARK_TO_COUNTRY' : otherTypes.pop()!;
    const difficulty = DIFFICULTY[tier];
    return buildQuestion(type, picked.get(index)!, difficulty, getCountriesByDifficulty(difficulty),
      rng, `daily-${key}-${index + 1}`);
  });
}

export function dailyStreak(results: Readonly<Record<string, unknown>>, todayKey: string): number {
  let key = Object.hasOwn(results, todayKey) ? todayKey : addDays(todayKey, -1);
  let streak = 0;
  while (Object.hasOwn(results, key)) {
    streak++;
    key = addDays(key, -1);
  }
  return streak;
}
