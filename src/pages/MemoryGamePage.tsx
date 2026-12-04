import { useCallback, useEffect, useMemo, useReducer, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { playSound } from '../audio/soundManager';
import { Button } from '../components/Button/Button';
import { CountryBall } from '../components/CountryBall/CountryBall';
import { Flag } from '../components/Flag/Flag';
import { GameResults } from '../components/GameResults/GameResults';
import { ExplorerPassport } from '../components/Passport/ExplorerPassport';
import { QuestionCard } from '../components/QuestionCard/QuestionCard';
import { ScoreDisplay } from '../components/ScoreDisplay/ScoreDisplay';
import { getFlagUrl } from '../components/Flag/flagAssets';
import { getCountryByIsoCode } from '../data/countries';
import { createMemoryStream, MEMORY_PEEK_MS, MEMORY_START, MEMORY_VIEW_MS, memoryPhase } from '../game/memoryFlag';
import { useGameSession, type GameSession } from '../hooks/useGameSession';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useQuizReactions } from '../reactions/useQuizReactions';
import { GAME_MODE_LABELS, type GameConfig } from '../types/game';
import { parseGameConfig } from './QuizGamePage';
import './MemoryGamePage.css';

export function MemoryGamePage() {
  const [params] = useSearchParams();
  const config = useMemo(() => parseGameConfig('memory', params)!, [params]);
  return <MemorySession key={params.toString()} config={config} />;
}

function MemorySession({ config }: { config: GameConfig }) {
  const navigate = useNavigate();
  const makeStream = useCallback(() => createMemoryStream(config), [config]);
  const session = useGameSession(config, undefined, { makeStream });
  const { state, question, totalQuestions } = session;
  if (state.finished) return <GameResults state={state} onPlayAgain={session.restart} />;

  return (
    <div className="quiz memory" data-mode="memory" data-variant={config.memoryVariant ?? 'name'}>
      <div className="quiz__top">
        <Button variant="ghost" onClick={() => navigate('/games')}>← Έξοδος</Button>
        <h1 className="quiz__mode">{GAME_MODE_LABELS.memory}</h1>
        {totalQuestions === null && <Button variant="secondary" onClick={session.finish}>Τέλος παιχνιδιού</Button>}
      </div>
      <ScoreDisplay score={state.score} streak={state.streak} questionNumber={state.questionIndex + 1}
        totalQuestions={totalQuestions} />
      <ExplorerPassport stops={state.answers} totalQuestions={totalQuestions} compact />
      <MemoryRound key={question.id} session={session} viewMs={MEMORY_VIEW_MS[config.difficulty]} />
    </div>
  );
}

function MemoryRound({ session, viewMs }: { session: GameSession; viewMs: number }) {
  const { question, selectedAnswerId, lastBreakdown, restartAnswerTimer, nextQuestion } = session;
  const [phase, dispatch] = useReducer(memoryPhase, MEMORY_START);
  const looking = phase.stage === 'look';
  const answered = phase.stage === 'answered';
  const canAnswer = phase.stage === 'recall' && !phase.peeking;
  const country = getCountryByIsoCode(question.countryId);
  useQuizReactions(question, answered, false, looking);

  const recall = useCallback(() => {
    restartAnswerTimer();
    dispatch('recall');
  }, [restartAnswerTimer]);
  useEffect(() => {
    if (!phase.peeking) return;
    const timeout = window.setTimeout(() => dispatch('hide-peek'), MEMORY_PEEK_MS);
    return () => window.clearTimeout(timeout);
  }, [phase.peeking]);

  const choose = (id: string) => {
    if (!canAnswer) return;
    const correct = session.answer(id, phase.peekUsed);
    dispatch('answer');
    playSound(correct ? 'correct' : 'wrong');
  };

  useKeyboardControls({
    onSelectChoice: canAnswer ? index => {
      const choice = question.choices[index];
      if (choice) choose(choice.id);
    } : undefined,
    onAdvance: looking ? recall : answered ? nextQuestion : undefined,
  });

  return (
    <div className="memory__round" data-phase={phase.stage} data-peeking={phase.peeking}>
      <QuestionCard question={question} selectedAnswerId={selectedAnswerId} onSelect={choose} protectChoiceIdentity
        showChoices={!looking} lockChoices={phase.peeking}
        promptContent={looking ? <MemoryLook iso2={question.countryId} viewMs={viewMs} onDone={recall} /> : (
          <div className="memory__prompt">
            <div className="memory__picture">
              {phase.peeking || answered
                ? <Flag iso2={question.countryId} size="xl" className="memory__flag" />
                : <div className="memory__mystery" aria-hidden="true">?</div>}
            </div>
            <h2 className="question-card__prompt">{answered ? country?.nameGreek : question.prompt}</h2>
            {phase.stage === 'recall' && (
              <Button variant="ghost" disabled={phase.peekUsed} onClick={() => dispatch('peek')}>
                {phase.peekUsed ? '👀 Μία ματιά ανά γύρο' : '👀 Ξαναδές (μισοί πόντοι)'}
              </Button>
            )}
          </div>
        )} />
      {answered && (
        <div className="quiz__feedback">
          {country && <CountryBall country={country} size={92} identityVisible />}
          <p role="status" className={`quiz__feedback-text quiz__feedback-text--${selectedAnswerId === question.correctAnswerId ? 'ok' : 'no'}`}>
            {selectedAnswerId === question.correctAnswerId
              ? `✓ Σωστό! +${lastBreakdown?.total ?? 0} πόντοι`
              : `✕ Σωστή χώρα: ${country?.nameGreek ?? ''}`}
          </p>
          {session.lastCollected && country && (
            <p className="quiz__collect">🎁 Νέα φιγούρα στη Συλλογή σου!{' '}
              <Link to={`/country/${country.iso2}?discovered=1`}>{country.nameGreek}</Link>
            </p>
          )}
          <Button onClick={nextQuestion}>Επόμενη ερώτηση →</Button>
        </div>
      )}
    </div>
  );
}

function MemoryLook({ iso2, viewMs, onDone }: { iso2: string; viewMs: number; onDone: () => void }) {
  const reducedMotion = useReducedMotion();
  const [ready, setReady] = useState(() => !getFlagUrl(iso2));
  const [seconds, setSeconds] = useState(Math.ceil(viewMs / 1000));
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (ready) return;
    const fallback = window.setTimeout(() => setReady(true), 3000);
    return () => window.clearTimeout(fallback);
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    let timeout: number | undefined;
    let interval: number | undefined;
    const refresh = () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
      setSeconds(Math.ceil(viewMs / 1000));
      if (document.hidden) {
        setCountdown(0);
        return;
      }
      setCountdown(value => value + 1);
      const end = performance.now() + viewMs;
      interval = window.setInterval(() => setSeconds(Math.max(1, Math.ceil((end - performance.now()) / 1000))), 100);
      timeout = window.setTimeout(() => {
        if (!document.hidden) onDone();
      }, viewMs);
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [ready, viewMs, onDone]);

  return (
    <div className="memory__prompt">
      <div className="memory__picture">
        <Flag iso2={iso2} size="xl" className="memory__flag" onLoad={() => setReady(true)} onError={() => setReady(true)} />
      </div>
      <h2 className="question-card__prompt">Κοίτα προσεκτικά!</h2>
      <div className="memory__timer" aria-label={`${seconds} δευτερόλεπτα`}>
        <span>{seconds}″</span>
        {!reducedMotion && <div className="memory__track" aria-hidden="true">
          <div key={countdown} className={countdown ? 'memory__bar memory__bar--running' : 'memory__bar'}
            style={{ '--memory-view-time': `${viewMs}ms` } as CSSProperties} />
        </div>}
      </div>
      <Button variant="ghost" onClick={onDone}>Το θυμάμαι! →</Button>
    </div>
  );
}
