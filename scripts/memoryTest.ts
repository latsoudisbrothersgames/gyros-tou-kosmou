import assert from 'node:assert/strict';
import { getCountryByIsoCode, normalizeGreek } from '../src/data/countries';
import { createMemoryStream, MEMORY_PEEK_MS, MEMORY_START, MEMORY_VIEW_MS, memoryPhase } from '../src/game/memoryFlag';
import { applyHintPenalty, scoreCorrectAnswer, scoreWrongAnswer } from '../src/game/scoring';

let checks = 0;
function check(condition: unknown, message: string) {
  assert.ok(condition, message);
  checks++;
}

check(MEMORY_VIEW_MS.easy === 5000 && MEMORY_VIEW_MS.medium === 3000
  && MEMORY_VIEW_MS.hard === 2000 && MEMORY_PEEK_MS === 1000, 'View and peek durations');
check(memoryPhase(MEMORY_START, 'answer') === MEMORY_START && memoryPhase(MEMORY_START, 'peek') === MEMORY_START, 'No answer or peek during look');
const recall = memoryPhase(MEMORY_START, 'recall');
check(recall.stage === 'recall' && !recall.peekUsed, 'Look to recall');
const peek = memoryPhase(recall, 'peek');
check(peek.peeking && peek.peekUsed, 'First peek temporarily shows flag');
check(memoryPhase(peek, 'answer') === peek, 'No answer during peek');
const afterPeek = memoryPhase(peek, 'hide-peek');
check(afterPeek.stage === 'recall' && !afterPeek.peeking && afterPeek.peekUsed, 'Peek ends in recall');
check(memoryPhase(afterPeek, 'peek') === afterPeek, 'No second peek');
const answered = memoryPhase(afterPeek, 'answer');
check(answered.stage === 'answered', 'Recall to answered');
for (const action of ['recall', 'peek', 'hide-peek', 'answer'] as const) {
  check(memoryPhase(answered, action) === answered, 'Answered is final');
}
const unassisted = scoreCorrectAnswer(2, 1000);
const assisted = applyHintPenalty(unassisted);
check(unassisted.total === 165 && unassisted.total > scoreCorrectAnswer(2, 6000).total, 'Recall clock starts separately from look');
check(assisted.total === 83 && assisted.timeBonus === 23, 'Peek uses the classic hint penalty');
check(scoreWrongAnswer().total === 0 && applyHintPenalty(scoreWrongAnswer()).total === 0, 'Incorrect answers earn zero');

for (const difficulty of ['easy', 'medium', 'hard'] as const) {
  for (const variant of ['name', 'flag'] as const) {
    const stream = createMemoryStream({ mode: 'memory', difficulty, length: 'endless', memoryVariant: variant, focusCountryId: 'jp' });
    for (let i = 0; i < 60; i++) {
      const q = stream.next();
      const country = getCountryByIsoCode(q.countryId)!;
      if (i === 0) check(q.countryId === 'jp', 'Focus country first');
      check(q.choices.length === 4 && new Set(q.choices.map(c => c.id)).size === 4
        && q.choices.some(c => c.id === q.correctAnswerId), 'Four distinct choices including answer');
      check(q.choices.every(choice => variant === 'flag' ? Boolean(choice.flagIso2) : Boolean(choice.label) && !choice.flagIso2), 'Choices match variant');
      check(![country.nameGreek, country.nameGreekGenitive, country.nameGreekAccusative, country.nameEnglish]
        .some(name => normalizeGreek(q.prompt).includes(normalizeGreek(name))), 'Prompt never names the country');
    }
  }
}
console.log(`PASS memory: ${checks} checks (360 questions, phases, peek, timing and scoring)`);
