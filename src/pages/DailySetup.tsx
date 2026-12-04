import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button/Button';
import { useSettings } from '../context/SettingsContext';
import { addDays, DAILY_LENGTH, dailyStreak, formatDailyDateGreek } from '../game/daily';
import { formatScore } from '../game/scoring';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { GAME_MODE_LABELS } from '../types/game';
import { dailyBoard, dailyPlayerName, dailyRunStatus, getDailyPlayer, loadDailyHistory, type DailyHistory, type DailyResult } from '../utils/dailyStorage';
import { MAX_PLAYER_NAME_LENGTH } from '../utils/storage';
import './Daily.css';

export function DailyStreak({ results = {}, dateKey }: { results?: Record<string, DailyResult>; dateKey: string }) {
  const streak = dailyStreak(results, dateKey);
  return (
    <div className="daily__streak">
      <p>{streak === 1 ? '🔥 1 ημέρα στη σειρά' : `🔥 ${streak} ημέρες στη σειρά`}</p>
      <ul className="daily__week" aria-label="Οι τελευταίες 7 ημέρες">
        {Array.from({ length: 7 }, (_, index) => {
          const date = addDays(dateKey, index - 6);
          return (
            <li key={date} data-played={Boolean(results[date])} aria-current={date === dateKey ? 'date' : undefined}>
              <span className="daily__sr-only">{formatDailyDateGreek(date)} </span>
              {results[date] ? '✓' : '·'}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DailyBoard({ history, dateKey }: { history: DailyHistory; dateKey: string }) {
  const leaders = dailyBoard(history, dateKey);
  return (
    <section className="daily__board" aria-label="Σήμερα">
      <h2>Σήμερα</h2>
      {leaders.length === 0 ? <p>Ποιος θα παίξει πρώτος;</p> : (
        <table>
          <thead><tr><th scope="col">Όνομα</th><th scope="col">Σωστές</th><th scope="col">Πόντοι</th></tr></thead>
          <tbody>{leaders.map(leader => (
            <tr key={leader.name}>
              <th scope="row">{leader.name}</th>
              <td>{leader.correct}/{leader.total}</td>
              <td>{formatScore(leader.score)}</td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </section>
  );
}

export function DailySetup() {
  const navigate = useNavigate();
  const { settings, updateSettings } = useSettings();
  const [name, setName] = useState(settings.lastPlayerName);
  const dateKey = useLocalDateKey();
  const history = loadDailyHistory();
  const player = getDailyPlayer(history, name);
  const { progress } = dailyRunStatus(history, name, dateKey);
  const result = player?.results[dateKey];
  const status = result
    ? `✓ Ολοκληρώθηκε: ${result.correct}/${result.total} · ${formatScore(result.score)} πόντοι`
    : progress ? `Συνέχισε: ερώτηση ${progress.questionIndex + 1} από ${DAILY_LENGTH}` : 'Νέα πρόκληση!';

  return (
    <div className="game-setup card daily" data-mode="daily-setup">
      <div>
        <h1 className="game-setup__title">{GAME_MODE_LABELS.daily}</h1>
        <p className="daily__date">{formatDailyDateGreek(dateKey)}</p>
      </div>
      <form className="daily__form" onSubmit={event => {
        event.preventDefault();
        updateSettings({ lastPlayerName: dailyPlayerName(name) });
        navigate('/play/daily');
      }}>
        <label htmlFor="daily-name">Το όνομά σου</label>
        <input id="daily-name" value={name} onChange={event => setName(event.target.value)}
          maxLength={MAX_PLAYER_NAME_LENGTH} placeholder="Παίκτης" autoComplete="off" />
        <p className="daily__status" role="status">{status}</p>
        <DailyStreak results={player?.results} dateKey={dateKey} />
        <DailyBoard history={history} dateKey={dateKey} />
        <Button type="submit" variant="sun" size="lg">
          {result ? 'Παίξε ξανά (εξάσκηση)' : progress ? 'Συνέχισε' : 'Ξεκίνα'}
        </Button>
        <Button type="button" variant="ghost" onClick={() => navigate('/games')}>← Πίσω στα παιχνίδια</Button>
      </form>
    </div>
  );
}
