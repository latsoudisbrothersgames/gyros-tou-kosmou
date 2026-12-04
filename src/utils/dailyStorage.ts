import { normalizeGreek } from '../data/countries';
import { buildDailyChallenge, DAILY_LENGTH, isDailyDateKey } from '../game/daily';
import { readStorage, writeStorage } from '../hooks/useLocalStorage';
import type { AnswerRecord, SessionState } from '../types/game';
import { sanitizePlayerName } from './storage';

export const DAILY_STORAGE_KEY = 'geographyGame:daily:v1';
type Mark = 'ok' | 'miss';

export interface DailyResult {
  score: number;
  correct: number;
  total: number;
  finishedAt: number;
  marks: Mark[];
}

export interface DailyProgress extends Pick<SessionState, 'questionIndex' | 'score' | 'streak' | 'bestStreak' | 'answers'> {
  dateKey: string;
}

interface DailyPlayer {
  name: string;
  results: Record<string, DailyResult>;
  inProgress?: DailyProgress;
}

export interface DailyHistory {
  version: 1;
  players: Record<string, DailyPlayer>;
}

export function dailyPlayerName(name: string): string {
  const clean = sanitizePlayerName(name);
  return normalizeGreek(clean).trim() ? clean : 'Παίκτης';
}

function playerKey(name: string): string {
  return normalizeGreek(dailyPlayerName(name));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isCount(value: unknown, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= max;
}

function isResult(value: unknown): value is DailyResult {
  return isObject(value) && isCount(value.score, 250 * DAILY_LENGTH) && isCount(value.correct, DAILY_LENGTH)
    && value.total === DAILY_LENGTH && isCount(value.finishedAt)
    && Array.isArray(value.marks) && value.marks.length === DAILY_LENGTH
    && value.marks.every(mark => mark === 'ok' || mark === 'miss')
    && value.marks.filter(mark => mark === 'ok').length === value.correct;
}

function isDailyAnswer(value: unknown): value is AnswerRecord {
  return isObject(value) && typeof value.questionId === 'string' && typeof value.countryId === 'string'
    && typeof value.correct === 'boolean'
    && isCount(value.pointsAwarded, 250) && (value.correct || value.pointsAwarded === 0)
    && typeof value.timeMs === 'number' && Number.isFinite(value.timeMs) && value.timeMs >= 0
    && (value.discovered === undefined || (typeof value.discovered === 'boolean' && (!value.discovered || value.correct)))
    && value.bonusPoints === undefined && value.discoveredIso2 === undefined;
}

function isProgress(value: unknown): value is DailyProgress {
  if (!isObject(value) || typeof value.dateKey !== 'string' || !isDailyDateKey(value.dateKey)
    || !isCount(value.questionIndex, DAILY_LENGTH - 1) || !Array.isArray(value.answers)
    || value.answers.length !== value.questionIndex || !value.answers.every(isDailyAnswer)) return false;
  const questions = buildDailyChallenge(value.dateKey);
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  for (const [index, answer] of value.answers.entries()) {
    if (answer.questionId !== questions[index].id || answer.countryId !== questions[index].countryId) return false;
    score += answer.pointsAwarded;
    streak = answer.correct ? streak + 1 : 0;
    bestStreak = Math.max(bestStreak, streak);
  }
  return value.score === score && value.streak === streak && value.bestStreak === bestStreak;
}

function isHistory(value: unknown): value is DailyHistory {
  return isObject(value) && value.version === 1 && isObject(value.players)
    && Object.keys(value.players).length <= 8
    && Object.entries(value.players).every(([key, player]) => isObject(player)
      && typeof player.name === 'string' && dailyPlayerName(player.name) === player.name
      && playerKey(player.name) === key
      && isObject(player.results) && Object.keys(player.results).length <= 60
      && Object.entries(player.results).every(([date, result]) => isDailyDateKey(date) && isResult(result))
      && (player.inProgress === undefined || (isProgress(player.inProgress)
        && !Object.hasOwn(player.results, player.inProgress.dateKey))));
}

export function loadDailyHistory(fallback: DailyHistory = { version: 1, players: {} }): DailyHistory {
  return readStorage(DAILY_STORAGE_KEY, fallback, isHistory);
}

export function saveDailyHistory(history: DailyHistory): void {
  writeStorage(DAILY_STORAGE_KEY, history);
}

export function getDailyPlayer(history: DailyHistory, name: string): DailyPlayer | undefined {
  const key = playerKey(name);
  return Object.hasOwn(history.players, key) ? history.players[key] : undefined;
}

export function dailyRunStatus(history: DailyHistory, name: string, dateKey: string, forcePractice = false) {
  const player = getDailyPlayer(history, name);
  const practice = forcePractice || Boolean(player?.results[dateKey]);
  return {
    practice,
    progress: !practice && player?.inProgress?.dateKey === dateKey ? player.inProgress : undefined,
  };
}

export function discardDailyProgress(history: DailyHistory, name: string, dateKey: string): DailyHistory {
  const player = getDailyPlayer(history, name);
  if (!player?.inProgress || player.inProgress.dateKey === dateKey) return history;
  const players = { ...history.players, [playerKey(name)]: { name: player.name, results: player.results } };
  return { ...history, players };
}

export function makeDailyResult(state: Pick<SessionState, 'score' | 'answers'>, finishedAt: number): DailyResult {
  return {
    score: state.score,
    correct: state.answers.filter(answer => answer.correct).length,
    total: state.answers.length,
    finishedAt,
    marks: state.answers.map(answer => answer.correct ? 'ok' : 'miss'),
  };
}

function latestActivity(player: DailyPlayer): [string, number] {
  const date = Object.keys(player.results).sort().at(-1) ?? '';
  if (player.inProgress && player.inProgress.dateKey >= date) {
    return [player.inProgress.dateKey, Number.POSITIVE_INFINITY];
  }
  return [date, player.results[date]?.finishedAt ?? 0];
}

export function recordDailyAnswer(
  history: DailyHistory, name: string, dateKey: string,
  state: Pick<SessionState, 'score' | 'streak' | 'bestStreak' | 'answers'>,
  finishedAt: number,
): DailyHistory {
  const current = getDailyPlayer(history, name);
  const progress = current?.inProgress;
  if (current?.results[dateKey] || (progress?.dateKey === dateKey && progress.questionIndex >= state.answers.length)) {
    return history;
  }

  const key = playerKey(name);
  const results = { ...current?.results };
  const nextPlayer: DailyPlayer = { name: dailyPlayerName(name), results };
  if (state.answers.length === DAILY_LENGTH) {
    results[dateKey] = makeDailyResult(state, finishedAt);
    for (const date of Object.keys(results).sort().slice(0, -60)) delete results[date];
    // An older run can finish after midnight while another tab has started today's run.
    if (progress && progress.dateKey > dateKey) nextPlayer.inProgress = progress;
  } else {
    nextPlayer.inProgress = progress && progress.dateKey > dateKey
      ? progress
      : { dateKey, questionIndex: state.answers.length,
        score: state.score, streak: state.streak, bestStreak: state.bestStreak, answers: state.answers };
  }

  const players = { ...history.players, [key]: nextPlayer };
  const ranked = Object.entries(players).map(([id, player]) => ({ id, player, activity: latestActivity(player) }));
  ranked.sort((a, b) => b.activity[0].localeCompare(a.activity[0])
    || b.activity[1] - a.activity[1] || Number(b.id === key) - Number(a.id === key));
  return { version: 1, players: Object.fromEntries(ranked.slice(0, 8).map(({ id, player }) => [id, player])) };
}

export function dailyBoard(history: DailyHistory, dateKey: string) {
  return Object.values(history.players).flatMap(({ name, results }) => {
    const result = results[dateKey];
    return result ? [{ name, ...result }] : [];
  }).sort((a, b) => b.score - a.score || a.finishedAt - b.finishedAt);
}
