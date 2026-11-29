import type { DifficultyId, GameConfig, Question } from '../types/game';
import { QuestionStream } from './questionGenerator';

export const MEMORY_VIEW_MS: Record<DifficultyId, number> = { easy: 5000, medium: 3000, hard: 2000 };
export const MEMORY_PEEK_MS = 1000;

export function createMemoryStream(config: GameConfig): { next(): Question } {
  const flags = config.memoryVariant === 'flag';
  const stream = new QuestionStream({
    ...config,
    mode: 'flags',
    flagVariant: flags ? 'country-to-flag' : 'flag-to-country',
  });
  return {
    next() {
      const question = stream.next();
      return {
        ...question,
        prompt: flags ? 'Ποια σημαία είδες;' : 'Ποια χώρα είχε αυτή τη σημαία;',
      };
    },
  };
}

export interface MemoryPhase {
  stage: 'look' | 'recall' | 'answered';
  peeking: boolean;
  peekUsed: boolean;
}

export const MEMORY_START: MemoryPhase = { stage: 'look', peeking: false, peekUsed: false };

export function memoryPhase(state: MemoryPhase, action: 'recall' | 'peek' | 'hide-peek' | 'answer'): MemoryPhase {
  if (state.stage === 'look' && action === 'recall') return { ...state, stage: 'recall' };
  if (state.stage !== 'recall') return state;
  if (action === 'peek' && !state.peekUsed) return { ...state, peeking: true, peekUsed: true };
  if (action === 'hide-peek' && state.peeking) return { ...state, peeking: false };
  if (action === 'answer' && !state.peeking) return { ...state, stage: 'answered' };
  return state;
}
