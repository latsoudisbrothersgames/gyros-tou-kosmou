import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { feature } from 'topojson-client';
import atlas from 'world-atlas/countries-50m.json' with { type: 'json' };

// Έλεγχος του πραγματικού React markup. Δεν υποκαθιστά τα probes κίνησης/offline.
const server = await createServer({ configFile: false, cacheDir: '/private/tmp/gyros-sprint4-vite-markup-cache', optimizeDeps: { noDiscovery: true, entries: [] }, server: { middlewareMode: true, hmr: false }, appType: 'custom' });
const originalWindow = globalThis.window;
globalThis.window = { matchMedia: () => ({ matches: false }) };
try {
  const { CountryBall } = await server.ssrLoadModule('/src/components/CountryBall/CountryBall.tsx');
  const { ALL_COUNTRIES } = await server.ssrLoadModule('/src/data/countries.ts');
  const { BALL_ACCESSORIES } = await server.ssrLoadModule('/src/data/ballAccessories.ts');
  const { SettingsProvider } = await server.ssrLoadModule('/src/context/SettingsContext.tsx');
  const { getCountryByIsoNumeric, getCountryByIsoCode } = await server.ssrLoadModule('/src/data/countries.ts');
  const raw = atlas;
  const countries = feature(raw, raw.objects.countries).features.map(f => ({
    feature: f, isoNumeric: String(f.id), iso2: getCountryByIsoNumeric(String(f.id))?.iso2,
  }));
  const topology = { raw, countries, availableIso2: new Set(countries.map(c => c.iso2).filter(Boolean)) };
  const renderBall = props => renderToStaticMarkup(React.createElement(SettingsProvider, null, React.createElement(CountryBall, props)));
  for (const country of ALL_COUNTRIES) {
    const hidden = renderBall({ country, concealed: true, mood: 'thinking', identityVisible: true });
    assert.ok(!/<(?:image|img)\b/.test(hidden), `Σημαία στη σιλουέτα ${country.iso2}`);
    assert.ok(!hidden.includes('data-iso2'), `Κρυφή ταυτότητα ${country.iso2}`);
    assert.ok(!hidden.includes('data-accessory='), `Αξεσουάρ σε κρυφή φιγούρα ${country.iso2}`);
    assert.ok(hidden.includes('#46515c'));
    const unknown = renderBall({ country });
    assert.ok(!unknown.includes('data-accessory='), `Πρόωρο αξεσουάρ ${country.iso2}`);
    assert.ok(!unknown.includes('data-iso2='), `Πρόωρη ταυτότητα ${country.iso2}`);
    const revealed = renderBall({ country, identityVisible: true });
    assert.match(revealed, /<image\b/);
    assert.ok(revealed.includes(`data-iso2="${country.iso2}"`));
    assert.equal(revealed.includes('data-accessory='), Boolean(BALL_ACCESSORIES[country.iso2]), `Αξεσουάρ αποκάλυψης ${country.iso2}`);
  }
  for (const [mode, file, name, count, balls] of [
    ['whoami', 'WhoAmIGamePage', 'WhoAmIGamePage', 4, 1],
    ['parade', 'ParadeGamePage', 'ParadeGamePage', 3, 3],
    ['bigger', 'BiggerGamePage', 'BiggerGamePage', 2, 2],
  ]) {
    const module = await server.ssrLoadModule(`/src/pages/${file}.tsx`);
    const markup = renderToStaticMarkup(React.createElement(SettingsProvider, null,
      React.createElement(MemoryRouter, { initialEntries: [`/play/${mode}?focus=jp`] }, React.createElement(module[name]))));
    assert.equal((markup.match(/data-choice=/g) ?? []).length, count);
    assert.equal((markup.match(/class="countryball /g) ?? []).length, balls);
    assert.ok(!markup.includes('data-answer='));
    assert.ok(!markup.includes('data-accessory='), `${mode}: πρόωρο αξεσουάρ`);
    assert.ok(!/Γεια σου γείτονα|Γεια! Είμαι/.test(markup), `${mode}: πρόωρη ατάκα`);
    assert.ok(!markup.includes('bigger__value'));
    if (mode !== 'parade') assert.ok(!/<(?:image|img)\b/.test(markup), `Διαρροή στο ${mode}`);
    else for (let i = 1; i <= count; i++) assert.ok(markup.includes(`aria-label="Σημαία ${i}"`));
  }
  for (const [mode, file, name] of [
    ['neighbors', 'NeighborsGamePage', 'NeighborsGamePage'],
    ['post', 'PostGamePage', 'PostGamePage'],
    ['puzzle', 'PuzzleGamePage', 'PuzzleGamePage'],
  ]) {
    const module = await server.ssrLoadModule(`/src/pages/${file}.tsx`);
    const Component = mode === 'neighbors' ? module.NeighborsSession : module[name];
    const props = mode === 'neighbors' ? { config: { mode, difficulty: 'easy', length: 10, focusCountryId: 'gr' }, topology } : {};
    const markup = renderToStaticMarkup(React.createElement(SettingsProvider, null,
      React.createElement(MemoryRouter, { initialEntries: [`/play/${mode}?focus=gr`] }, React.createElement(Component, props))));
    assert.ok(markup.includes(`data-mode="${mode}"`));
    assert.ok(!markup.includes('data-accessory='), `${mode}: πρόωρο αξεσουάρ`);
    assert.ok(!/Γεια σου γείτονα|Γεια! Είμαι/.test(markup), `${mode}: πρόωρη ατάκα`);
    assert.ok(markup.includes('data-answered="false"'));
    assert.ok(!markup.includes('data-answer='));
    assert.ok(!markup.includes('data-accessory='), `${mode}: πρόωρο αξεσουάρ`);
    assert.ok(!/Γεια σου γείτονα|Γεια! Είμαι/.test(markup), `${mode}: πρόωρη ατάκα`);
    assert.ok(!markup.includes('neighbors__guest--right'));
    assert.ok(!markup.includes('Η πιο σύντομη'));
    assert.ok(!markup.includes('puzzle__piece--placed') || mode === 'puzzle');
    if (mode === 'neighbors') {
      assert.ok(markup.includes('neighbors__badge'), 'Η προαναγγελία φαίνεται πριν από την απάντηση');
      assert.ok(!markup.includes('>Φτιάξε τη γειτονιά</button>'), 'Το Στάδιο 2 δεν ανοίγει πριν από την απάντηση');
      assert.ok(!markup.includes('neighborhood__piece'), 'Κανένα κομμάτι πριν από την απάντηση');
    }
  }
  const { DailyGamePage, DailyResultsPanel } = await server.ssrLoadModule('/src/pages/DailyGamePage.tsx');
  const { addDays, buildDailyChallenge, formatDailyDateGreek, localDateKey } = await server.ssrLoadModule('/src/game/daily.ts');
  const dailyTypes = new Set();
  for (let i = 0; i < 60 && dailyTypes.size < 4; i++) {
    const date = addDays('2026-11-29', i);
    const type = buildDailyChallenge(date)[0].type;
    if (dailyTypes.has(type)) continue;
    dailyTypes.add(type);
    const markup = renderToStaticMarkup(React.createElement(SettingsProvider, null,
      React.createElement(MemoryRouter, { initialEntries: [`/play/daily?date=${date}`] }, React.createElement(DailyGamePage))));
    assert.ok(markup.includes('data-mode="daily"'));
    assert.ok(markup.includes('Εξάσκηση'));
    assert.ok(!/data-(?:answer|iso2|choice-id|accessory)=/.test(markup));
    for (const img of markup.match(/<img\b[^>]+>/g) ?? []) assert.match(img, /\balt=""/);
  }
  assert.equal(dailyTypes.size, 4);
  console.log('PASS daily markup: 4 question types with no answer metadata or flag alt');

  const { dailyRunStatus, recordDailyAnswer } = await server.ssrLoadModule('/src/utils/dailyStorage.ts');
  const runDate = '2026-11-29';
  const dailyName = 'Ηλιόλουστη';
  const dailyResult = {
    score: 1000, streak: 10, bestStreak: 10,
    answers: buildDailyChallenge(runDate).map(question => ({
      questionId: question.id, countryId: question.countryId, correct: true, pointsAwarded: 100, timeMs: 2000,
    })),
  };
  const emptyHistory = { version: 1, players: {} };
  const completedHistory = recordDailyAnswer(emptyHistory, dailyName, runDate, dailyResult, 1000);
  for (const [label, startHistory, override, expectedPractice] of [
    ['first run', emptyHistory, false, false],
    ['same date replay', completedHistory, false, true],
    ['date override', emptyHistory, true, true],
  ]) {
    const { practice } = dailyRunStatus(startHistory, dailyName, runDate, override);
    assert.equal(practice, expectedPractice, label);
    const markup = renderToStaticMarkup(React.createElement(DailyResultsPanel, {
      state: dailyResult, dateKey: runDate, name: dailyName,
      practice, history: practice ? startHistory : completedHistory,
    }));
    assert.ok(markup.includes('10/10 σωστές'), label);
    assert.equal(markup.includes('>Αντιγραφή αποτελέσματος</button>'), !expectedPractice, label);
    assert.equal(markup.includes('Εξάσκηση: δεν μετράει στο σερί.'), expectedPractice, label);
  }
  console.log('PASS daily markup: official copy action and both practice result cases');

  mock.timers.enable({ apis: ['Date'], now: new Date(2026, 10, 29, 23, 58) });
  try {
    const dateKey = localDateKey();
    assert.equal(dateKey, runDate);
    const earlier = recordDailyAnswer(emptyHistory, dailyName, addDays(dateKey, -1), dailyResult, Date.now());
    mock.timers.tick(4 * 60_000);
    const nextDate = localDateKey();
    assert.equal(nextDate, addDays(dateKey, 1));
    const afterMidnight = recordDailyAnswer(earlier, 'Νίκη', nextDate, dailyResult, Date.now());
    const history = recordDailyAnswer(afterMidnight, dailyName, dateKey, dailyResult, Date.now());

    const markup = renderToStaticMarkup(React.createElement(DailyResultsPanel, {
      state: dailyResult, dateKey, name: dailyName, practice: false, history,
    }));
    assert.ok(markup.includes('2 ημέρες στη σειρά'));
    const finalStreakDay = markup.match(/<li[^>]*aria-current="date"[^>]*>.*?<\/li>/)?.[0] ?? '';
    assert.ok(finalStreakDay.includes('data-played="true"'));
    assert.ok(finalStreakDay.includes(formatDailyDateGreek(dateKey)));
    const board = markup.match(/<section class="daily__board"[^>]*>.*?<\/section>/)?.[0] ?? '';
    assert.ok(board.includes(`<th scope="row">${dailyName}</th>`));
    assert.ok(!board.includes('Νίκη'));
  } finally {
    mock.timers.reset();
  }
  console.log('PASS daily markup: the 23:58 run retains its own streak and board at 00:02');

  const { MemoryGamePage } = await server.ssrLoadModule('/src/pages/MemoryGamePage.tsx');
  for (const variant of ['name', 'flag']) {
    const markup = renderToStaticMarkup(React.createElement(SettingsProvider, null,
      React.createElement(MemoryRouter, { initialEntries: [`/play/memory?focus=jp&variant=${variant}`] }, React.createElement(MemoryGamePage))));
    assert.ok(markup.includes('data-phase="look"'));
    assert.ok(!/data-(?:answer|iso2|choice-id|accessory)=|Ιαπωνία|Japan/.test(markup));
    assert.ok(!/class="choice /.test(markup));
    const images = markup.match(/<img\b[^>]+>/g) ?? [];
    assert.equal(images.length, 1);
    for (const img of images) assert.match(img, /\balt=""/);
  }
  console.log('PASS memory markup: both look variants show one unlabeled flag and no answer or choices');
  const { SpokenGamePage } = await server.ssrLoadModule('/src/pages/SpokenGamePage.tsx');
  const spoken = renderToStaticMarkup(React.createElement(SettingsProvider, null,
    React.createElement(MemoryRouter, { initialEntries: ['/play/spoken?focus=hu'] }, React.createElement(SpokenGamePage))));
  assert.ok(spoken.includes('data-mode="spoken"'));
  assert.ok(spoken.includes('data-answered="false"'));
  assert.ok(!/data-(?:answer|iso2|accessory)=|Γεια! Είμαι|<(?:img|image)\b/.test(spoken));
  assert.equal((spoken.match(/class="new-mode__choice /g) ?? []).length, 4);
  console.log('PASS spoken markup: four choices with no flags, identities or answer metadata');
  const { qualifiesForNeighborhood } = await server.ssrLoadModule('/src/game/neighborhoodPuzzles.ts');
  const { eligibleNeighborsHosts } = await server.ssrLoadModule('/src/game/neighborsPuzzles.ts');
  const unqualifiedHost = eligibleNeighborsHosts('easy').find(c => !qualifiesForNeighborhood(c.iso2, 'easy', topology));
  assert.ok(unqualifiedHost);
  const { NeighborsSession } = await server.ssrLoadModule('/src/pages/NeighborsGamePage.tsx');
  const unqualifiedMarkup = renderToStaticMarkup(React.createElement(SettingsProvider, null,
    React.createElement(MemoryRouter, null, React.createElement(NeighborsSession, {
      config: { mode: 'neighbors', difficulty: 'easy', length: 10, focusCountryId: unqualifiedHost.iso2 }, topology,
    }))));
  assert.ok(!unqualifiedMarkup.includes('neighbors__badge'), 'Χωρίς μήνυμα απογοήτευσης όταν δεν υπάρχει Στάδιο 2');
  const { makeNeighborhoodPuzzle } = await server.ssrLoadModule('/src/game/neighborhoodPuzzles.ts');
  const { NeighborhoodStage } = await server.ssrLoadModule('/src/pages/NeighborhoodStage.tsx');
  const neighborhood = makeNeighborhoodPuzzle('gr', 'easy', ['al', 'bg', 'mk', 'tr'], topology, 0);
  assert.ok(neighborhood && neighborhood.pieces.length === 3);
  const stage = renderToStaticMarkup(React.createElement(SettingsProvider, null,
    React.createElement(NeighborhoodStage, { puzzle: neighborhood, host: getCountryByIsoCode('gr'),
      difficulty: 'easy', onSkip: () => {}, onComplete: () => ({ bonus: 0, count: 0 }) })));
  assert.equal((stage.match(/class="neighborhood__piece /g) ?? []).length, neighborhood.pieces.length);
  assert.ok(!/data-(?:target|correct|answer)=/.test(stage), 'Καμία θέση-στόχος ή σημάδι σωστού');
  for (const piece of neighborhood.pieces) {
    assert.ok(!stage.includes(`translate(${piece.x} ${piece.y})`), `${piece.id}: πρόωρη θέση-στόχος`);
  }
  const trayY = [...stage.matchAll(/class="neighborhood__piece[^"]*" transform="translate\([^ ]+ ([^)]+)\)/g)]
    .map(match => Number(match[1]));
  assert.equal(trayY.length, neighborhood.pieces.length);
  assert.ok(trayY.every(y => y >= 302), 'Όλα τα κομμάτια ξεκινούν στον δίσκο');
  assert.ok(!stage.includes('neighborhood__glow'), 'Καμία λάμψη σωστού πριν από snap');
  for (const mood of ['curious','confused','excited','disappointed','dizzy','giggle','love']) assert.ok(renderBall({ country: ALL_COUNTRIES[0], mood }).includes(`countryball--${mood}`));
  console.log('PASS React markup: identity gates, 6 αρχικές οθόνες και Στάδιο 2 χωρίς θέσεις-στόχους πριν το snap');
} finally {
  globalThis.window = originalWindow;
  await server.close();
}
