import { useSearchParams } from 'react-router-dom';
import { CountryBall } from '../components/CountryBall/CountryBall';
import { Flag } from '../components/Flag/Flag';
import { GREETINGS, type CountryGreeting } from '../data/greetings';
import { scoreCorrectAnswer } from '../game/scoring';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { useNewModeSession } from '../hooks/useNewModeSession';
import type { GameConfig } from '../types/game';
import { NewModeLayout } from './NewModeLayout';
import { parseGameConfig } from './QuizGamePage';
import './SpokenGamePage.css';

const PROMPTS = {
  language: 'Σε ποια χώρα μιλούν αυτή τη γλώσσα;',
  currency: 'Σε ποια χώρα ψωνίζουν με αυτό το νόμισμα;',
  hello: 'Ένα CountryBall σε χαιρετά! Από ποια χώρα είναι;',
};

export function SpokenGamePage() {
  const [params] = useSearchParams();
  return <SpokenSession key={params.toString()} config={parseGameConfig('spoken', params)!} />;
}

function SpokenSession({ config }: { config: GameConfig }) {
  const session = useNewModeSession(config);
  const { round, selected, state } = session;
  const { country, choices, clue } = round;
  const answered = selected !== null;
  const greeting = clue?.kind === 'hello' ? clue.greeting : GREETINGS[country.iso2];

  useKeyboardControls({
    onSelectChoice: index => {
      if (!answered && choices[index]) session.answer(choices[index].iso2, scoreCorrectAnswer);
    },
    onAdvance: session.next,
    enabled: !state.finished,
  });

  if (!clue) return null;
  return (
    <NewModeLayout session={session}>
      <h1>{PROMPTS[clue.kind]}</h1>
      {!answered && clue.kind !== 'hello' && (
        <p className="spoken__clue">{clue.kind === 'language' ? '🗣️' : '💰'} {clue.label}</p>
      )}
      {(answered || clue.kind === 'hello') && (
        <div className="spoken__speaker">
          {greeting && <GreetingBubble greeting={greeting} showLanguage={answered || config.difficulty === 'easy'} />}
          <CountryBall country={country} size={92} identityVisible={answered} concealed={!answered} speechEnabled={false}
            reactive={answered} mood={!answered ? 'thinking' : selected === country.iso2 ? 'celebrate' : 'wave'} />
        </div>
      )}
      {answered && (
        <div className="spoken__reveal">
          <div className="spoken__country"><Flag iso2={country.iso2} size="md" /> <strong>{country.nameGreek}</strong></div>
          <p>Εδώ μιλούν: {country.languagesGreek?.join(', ')}</p>
          <p>Νόμισμα: {country.currencyGreek}</p>
        </div>
      )}
      <div className="new-mode__choices spoken__choices" role="group" aria-label="Επιλογές χωρών">
        {choices.map(choice => {
          const correct = answered && choice.iso2 === country.iso2;
          const missed = answered && !correct && choice.iso2 === selected;
          return (
            <button key={choice.iso2} type="button" disabled={answered}
              className={`new-mode__choice ${correct ? 'new-mode__choice--correct' : missed ? 'new-mode__choice--wrong' : ''}`}
              onClick={() => session.answer(choice.iso2, scoreCorrectAnswer)}>
              {answered && <CountryBall country={choice} size={36} identityVisible speechEnabled={false} />}
              <span>{choice.nameGreek}</span>
              {correct && <span>✓</span>}
              {missed && <span>✕</span>}
            </button>
          );
        })}
      </div>
    </NewModeLayout>
  );
}

function GreetingBubble({ greeting, showLanguage }: { greeting: CountryGreeting; showLanguage: boolean }) {
  const hello = greeting.hello[0];
  return (
    <div className="spoken__bubble">
      <p className="spoken__native" lang={hello.lang} dir="auto">{hello.native}</p>
      {hello.latin !== hello.native && <p>{hello.latin}</p>}
      <p>Προφέρεται: «{hello.greek}»</p>
      {showLanguage && <p className="spoken__language">{greeting.languages[0].name_el}</p>}
    </div>
  );
}
