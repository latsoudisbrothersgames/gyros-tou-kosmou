import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { playSound } from '../audio/soundManager';
import { Button } from '../components/Button/Button';
import { CountryBall } from '../components/CountryBall/CountryBall';
import { GameResults } from '../components/GameResults/GameResults';
import { ExplorerPassport } from '../components/Passport/ExplorerPassport';
import { QuestionCard } from '../components/QuestionCard/QuestionCard';
import { ScoreDisplay } from '../components/ScoreDisplay/ScoreDisplay';
import { useSettings } from '../context/SettingsContext';
import { getCountryByIsoCode } from '../data/countries';
import { buildDailyChallenge, formatDailyDateGreek, isDailyDateKey, localDateKey } from '../game/daily';
import { formatScore } from '../game/scoring';
import { useGameSession } from '../hooks/useGameSession';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { useQuizReactions } from '../reactions/useQuizReactions';
import { GAME_MODE_LABELS, type GameConfig, type SessionState } from '../types/game';
import {
  dailyPlayerName, dailyRunStatus, discardDailyProgress, getDailyPlayer, loadDailyHistory, makeDailyResult,
  recordDailyAnswer, saveDailyHistory, type DailyHistory,
} from '../utils/dailyStorage';
import { DailyBoard, DailyStreak } from './DailySetup';
import './QuizGamePage.css';

const CONFIG: GameConfig = { mode: 'daily', difficulty: 'easy', length: 10 };

export function DailyGamePage() {
  const { settings } = useSettings();
  const [params] = useSearchParams();
  const override = params.get('date');
  const name = dailyPlayerName(settings.lastPlayerName);
  return <DailyRun key={`${override ?? ''}|${name}`} name={name} override={override} />;
}

function DailyRun({ name, override }: { name: string; override: string | null }) {
  const navigate = useNavigate();
  const [dateKey] = useState(() => override !== null && isDailyDateKey(override) ? override : localDateKey());
  const [questions] = useState(() => buildDailyChallenge(dateKey));
  const [history, setHistory] = useState(loadDailyHistory);
  const historyRef = useRef(history);
  const [{ practice, progress }] = useState(() => dailyRunStatus(history, name, dateKey, override !== null));
  const [replaying, setReplaying] = useState(false);
  const isPractice = practice || replaying;
  useEffect(() => {
    if (practice) return;
    const previous = loadDailyHistory(historyRef.current);
    const updated = discardDailyProgress(previous, name, dateKey);
    if (updated === previous) return;
    saveDailyHistory(updated);
    historyRef.current = updated;
    setHistory(updated);
  }, [dateKey, name, practice]);
  const onAnswer = (state: SessionState) => {
    const previous = loadDailyHistory(historyRef.current);
    const updated = recordDailyAnswer(previous, name, dateKey, state, Date.now());
    if (updated !== previous) saveDailyHistory(updated);
    historyRef.current = updated;
    setHistory(updated);
  };
  const session = useGameSession(CONFIG, undefined, {
    fixedQuestions: questions,
    resume: progress,
    onAnswer: isPractice ? undefined : onAnswer,
    collect: !isPractice,
  });
  const { state, question, selectedAnswerId, lastBreakdown, totalQuestions, nextQuestion } = session;
  const answered = selectedAnswerId !== null;
  useQuizReactions(question, answered, state.finished);

  const choose = (id: string) => {
    if (answered) return;
    playSound(session.answer(id) ? 'correct' : 'wrong');
  };

  useKeyboardControls({
    onSelectChoice: index => {
      const choice = question.choices[index];
      if (choice && !session.eliminatedIds.includes(choice.id)) choose(choice.id);
    },
    onAdvance: nextQuestion,
    enabled: !state.finished,
  });

  const title = `${GAME_MODE_LABELS.daily} · ${formatDailyDateGreek(dateKey)}`;
  const badge = isPractice && <span className="daily__badge">Εξάσκηση</span>;

  if (state.finished) return (
    <div className="quiz" data-mode="daily" data-finished="true">
      <DailyResultsPanel state={state} dateKey={dateKey} history={history} name={name} practice={isPractice} />
      <GameResults state={state} showScoreboardForm={false} onPlayAgain={() => {
        setReplaying(true);
        session.restart();
      }} />
    </div>
  );

  const correctCountry = getCountryByIsoCode(question.countryId);
  const correct = selectedAnswerId === question.correctAnswerId;
  return (
    <div className="quiz" data-mode="daily">
      <div className="quiz__top">
        <Button variant="ghost" onClick={() => navigate('/games/daily')}>← Έξοδος</Button>
        <h1 className="quiz__mode">{title}</h1>
        {badge}
      </div>
      <ScoreDisplay score={state.score} streak={state.streak} questionNumber={state.questionIndex + 1}
        totalQuestions={totalQuestions} />
      <ExplorerPassport stops={state.answers} totalQuestions={totalQuestions} />
      <QuestionCard key={question.id} question={question} selectedAnswerId={selectedAnswerId} onSelect={choose}
        eliminatedIds={session.eliminatedIds} protectChoiceIdentity />
      {answered ? (
        <div className="quiz__feedback">
          {correctCountry && <CountryBall country={correctCountry} identityVisible size={92} />}
          <p role="status" className={`quiz__feedback-text quiz__feedback-text--${correct ? 'ok' : 'no'}`}>
            {correct ? `✓ Σωστό! +${lastBreakdown?.total ?? 0} πόντοι` : (
              <>✕ Σωστή απάντηση: <strong>{question.type === 'COUNTRY_TO_CAPITAL'
                ? correctCountry?.capitalGreek : correctCountry?.nameGreek}</strong></>
            )}
          </p>
          {session.lastCollected && correctCountry && (
            <p className="quiz__collect">🎁 Νέα φιγούρα στη Συλλογή σου!{' '}
              <Link to={`/country/${correctCountry.iso2}?discovered=1`}>{correctCountry.nameGreek}</Link>
            </p>
          )}
          <Button onClick={nextQuestion}>Επόμενη ερώτηση →</Button>
        </div>
      ) : (
        <div className="quiz__helper">
          {session.hintUsed ? <p className="quiz__hint-bubble" role="status">💡 Έμειναν δύο επιλογές!</p>
            : <Button variant="ghost" onClick={session.useHint}>💡 50:50 (μισοί πόντοι)</Button>}
        </div>
      )}
    </div>
  );
}

interface DailyResultsProps {
  state: Pick<SessionState, 'score' | 'answers'>;
  dateKey: string;
  history: DailyHistory;
  name: string;
  practice: boolean;
}

export function DailyResultsPanel({ state, dateKey, history, name, practice }: DailyResultsProps) {
  return (
    <section className="card daily__panel">
      <h1>{GAME_MODE_LABELS.daily} · {formatDailyDateGreek(dateKey)}</h1>
      {practice && <span className="daily__badge">Εξάσκηση</span>}
      <DailyShare state={state} dateKey={dateKey} practice={practice} />
      <DailyStreak results={getDailyPlayer(history, name)?.results} dateKey={dateKey} />
      <DailyBoard history={history} dateKey={dateKey} />
    </section>
  );
}

function DailyShare({ state, dateKey, practice }: Pick<DailyResultsProps, 'state' | 'dateKey' | 'practice'>) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'select'>('ready');
  const shareRef = useRef<HTMLTextAreaElement>(null);
  const { correct, total, score, marks } = makeDailyResult(state, 0);
  const dateLabel = dateKey.split('-').reverse().join('/');
  const body = `Γύρος του Κόσμου · ${GAME_MODE_LABELS.daily} ${dateLabel} · ${correct}/${total} · ${formatScore(score)} πόντοι · ${marks.map(mark => mark === 'ok' ? '🟩' : '🟥').join('')}`;
  const selectText = useCallback(() => {
    shareRef.current?.focus();
    shareRef.current?.select();
    shareRef.current?.setSelectionRange(0, body.length);
  }, [body.length]);
  useEffect(() => {
    if (status === 'select') selectText();
  }, [status, selectText]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(body);
      setStatus('copied');
    } catch {
      setStatus('select');
      selectText();
    }
  };

  return (
    <div className="daily__share">
      <p className="daily__status">{correct}/{total} σωστές · {formatScore(score)} πόντοι</p>
      {practice ? <p>Εξάσκηση: δεν μετράει στο σερί.</p> : (
        <>
          <Button variant="leaf" onClick={() => void copy()}>Αντιγραφή αποτελέσματος</Button>
          {status === 'copied' && <p role="status">✓ Αντιγράφηκε!</p>}
          {status === 'select' && <textarea ref={shareRef} readOnly rows={4} value={body} aria-label="Κείμενο αποτελέσματος" />}
        </>
      )}
    </div>
  );
}
