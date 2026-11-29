import assert from 'node:assert/strict';
import { getCountryByIsoCode } from '../src/data/countries';
import { LANDMARK_BY_ID } from '../src/data/landmarks';
import { addDays, buildDailyChallenge, dailyStreak, isDailyDateKey, localDateKey } from '../src/game/daily';
import type { AnswerRecord } from '../src/types/game';
import {
  DAILY_STORAGE_KEY, dailyBoard, dailyPlayerName, dailyRunStatus, discardDailyProgress, getDailyPlayer, loadDailyHistory,
  recordDailyAnswer, saveDailyHistory, type DailyHistory,
} from '../src/utils/dailyStorage';

let checks = 0;
function check(condition: unknown, message: string) {
  assert.ok(condition, message);
  checks++;
}

const start = '2026-11-29';
const random = Math.random;
Math.random = () => { throw new Error('Unseeded daily randomness'); };
const first = buildDailyChallenge(start);
try {
  assert.deepEqual(first, buildDailyChallenge(start));
  checks++;
  let previous = '';
  for (let day = 0; day < 60; day++) {
    const date = addDays(start, day);
    const questions = buildDailyChallenge(date);
    const fingerprint = JSON.stringify(questions.map(({ id: _id, ...question }) => question));
    check(fingerprint !== previous, `${date}: challenge rotated`);
    previous = fingerprint;
    check(questions.length === 10 && new Set(questions.map(q => q.countryId)).size === 10, `${date}: distinct countries`);
    check(questions.map(q => getCountryByIsoCode(q.countryId)?.tier).join('') === '1111122233', `${date}: tier order`);
    for (const [type, total] of Object.entries({
      FLAG_TO_COUNTRY: 3, COUNTRY_TO_CAPITAL: 3, COUNTRY_TO_FLAG: 2, LANDMARK_TO_COUNTRY: 2,
    })) check(questions.filter(q => q.type === type).length === total, `${date}: ${type} count`);
    for (const [index, q] of questions.entries()) {
      check(q.choices.length === 4 && new Set(q.choices.map(c => c.id)).size === 4
        && q.choices.some(c => c.id === q.correctAnswerId), `${date}: question ${index + 1} choices`);
      if (q.type === 'LANDMARK_TO_COUNTRY') {
        check(index < 8 && LANDMARK_BY_ID.get(q.landmarkId ?? '')?.iso2 === q.countryId, 'landmark belongs to country');
      }
    }
  }
} finally {
  Math.random = random;
}

for (const hour of [0, 23]) {
  check(localDateKey(new Date(2026, 10, 29, hour, hour === 0 ? 0 : 59, 30)) === start, 'Local date near midnight');
}
check(isDailyDateKey('2028-02-29') && !isDailyDateKey('2027-02-29') && !isDailyDateKey('2026-11-9'), 'Strict date seam');
for (const [date, offset, expected] of [
  ['2026-11-30', 1, '2026-12-01'], ['2026-12-31', 1, '2027-01-01'],
  ['2027-03-27', 1, '2027-03-28'], ['2027-03-28', 1, '2027-03-29'], ['2027-03-29', -1, '2027-03-28'],
] as const) check(addDays(date, offset) === expected, `Calendar arithmetic for ${date}`);
const yesterday = addDays(start, -1);
const prior = addDays(start, -2);
check(dailyStreak({ [start]: 1, [yesterday]: 1, [prior]: 1 }, start) === 3, 'Streak ends today');
check(dailyStreak({ [yesterday]: 1, [prior]: 1 }, start) === 2, 'Streak ends yesterday');
check(dailyStreak({ [prior]: 1 }, start) === 0, 'Gap before today');
check(dailyStreak({ [start]: 1, [prior]: 1 }, start) === 1, 'Gap stops the count');

const answers: AnswerRecord[] = first.map((q, index) => ({
  questionId: q.id, countryId: q.countryId, correct: index !== 1,
  timeMs: 500, pointsAwarded: index === 1 ? 0 : 100, discovered: index === 0,
}));
const partial = { score: 200, streak: 1, bestStreak: 1, answers: answers.slice(0, 3) };
const complete = { score: 900, streak: 8, bestStreak: 8, answers };
const empty = (): DailyHistory => ({ version: 1, players: {} });
const name = 'Ηλιόλουστη';
const originalWindow = globalThis.window;
let raw: string | null = null;
const stub = (localStorage: Pick<Storage, 'getItem' | 'setItem'>) => {
  Object.defineProperty(globalThis, 'window', { configurable: true, writable: true, value: { localStorage } });
};
stub({ getItem: key => key === DAILY_STORAGE_KEY ? raw : null, setItem: (key, value) => {
  assert.equal(key, DAILY_STORAGE_KEY);
  raw = value;
} });
try {
  check(dailyPlayerName('  ') === 'Παίκτης', 'Blank name fallback');
  check(!getDailyPlayer(empty(), '__proto__'), 'Prototype names are not profiles');
  check(!dailyRunStatus(empty(), name, start).practice, 'First run official');
  check(dailyRunStatus(empty(), name, start, true).practice, 'Explicit date always practice');
  let history = recordDailyAnswer(empty(), name, start, partial, 1);
  saveDailyHistory(history);
  history = loadDailyHistory();
  const resume = dailyRunStatus(history, 'ΗΛΙΟΛΟΥΣΤΗ', start).progress;
  check(resume?.questionIndex === 3 && resume.score === 200 && resume.streak === 1 && resume.bestStreak === 1, 'Resume at question 4 with score');
  assert.deepEqual(resume?.answers, partial.answers);
  checks++;
  const goodRaw = raw;
  const corruptProgress = JSON.parse(raw!);
  corruptProgress.players[Object.keys(corruptProgress.players)[0]].inProgress.answers[0].countryId = first[1].countryId;
  raw = JSON.stringify(corruptProgress);
  check(!getDailyPlayer(loadDailyHistory(), name), 'Reject mismatched answer country on read');
  raw = goodRaw;
  check(!dailyRunStatus(history, name, start, true).progress, 'Explicit practice ignores resume');
  check(!dailyRunStatus(history, name, addDays(start, 1)).progress, 'Different date cannot resume');
  const cleaned = discardDailyProgress(history, name, addDays(start, 1));
  check(!getDailyPlayer(cleaned, name)?.inProgress, 'Opening a new official day clears expired progress');
  history = recordDailyAnswer(history, name, start, complete, 2);
  saveDailyHistory(history);
  history = loadDailyHistory();
  const official = getDailyPlayer(history, name)?.results[start];
  check(official?.correct === 9 && official.score === 900 && official.marks[1] === 'miss', 'Official result stored');
  check(!getDailyPlayer(history, name)?.inProgress && dailyRunStatus(history, name, start).practice, 'Completion clears progress, repeat is practice');
  check(recordDailyAnswer(history, name, start, { ...complete, score: 1000 }, 3) === history, 'Later run cannot overwrite');
  history = recordDailyAnswer(history, 'Νίκη', start, complete, 1);
  history = recordDailyAnswer(history, 'Χαρά', start, { ...complete, score: 950 }, 3);
  check(dailyBoard(history, start).map(x => x.name).join() === 'Χαρά,Νίκη,Ηλιόλουστη', 'Board by score then earlier finish');
  for (const corrupt of ['{', '{"version":2,"players":{}}', '{"version":1,"players":{"bad":{}}}', '[]']) {
    raw = corrupt;
    check(Object.keys(loadDailyHistory().players).length === 0, 'Bad storage safely rejected');
  }

  history = empty();
  for (let i = 0; i < 61; i++) {
    history = recordDailyAnswer(history, name, addDays(start, i), complete, i);
  }
  const retained = getDailyPlayer(history, name)!.results;
  check(Object.keys(retained).length === 60 && !retained[start] && Boolean(retained[addDays(start, 60)]), 'Prune oldest date');
  history = empty();
  for (let i = 0; i < 9; i++) history = recordDailyAnswer(history, `Όνομα ${i}`, start, complete, i);
  check(Object.keys(history.players).length === 8 && !getDailyPlayer(history, 'Όνομα 0') && getDailyPlayer(history, 'Όνομα 8'), 'Prune oldest player');

  const fail = () => { throw new Error('localStorage disabled'); };
  stub({ getItem: fail, setItem: fail });
  check(Object.keys(loadDailyHistory().players).length === 0, 'Throwing read falls back');
  assert.doesNotThrow(() => saveDailyHistory(history));
  check(loadDailyHistory(history) === history, 'Live history can survive throwing storage');
} finally {
  globalThis.window = originalWindow;
}

console.log(`PASS daily: ${checks} checks (60 date sets, calendar, streak, official/practice, resume and storage)`);
