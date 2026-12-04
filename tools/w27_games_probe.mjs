import assert from 'node:assert/strict';
import { base, withPreview } from './probe_helpers.mjs';

const mobile = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'allow' };
const fixedDaily = `${base}#/play/daily?date=2026-11-29`;
const focusedSpoken = `${base}#/play/spoken?focus=hu`;
const dailyChoice = page => page.locator('[data-mode="daily"] .choice');
const next = page => page.getByRole('button', { name: /Επόμενη ερώτηση/ });

async function answerDaily(page) {
  await dailyChoice(page).first().click();
  await next(page).click();
}

async function dailyPrompts(page) {
  await page.goto(fixedDaily);
  await page.getByText('Εξάσκηση', { exact: true }).waitFor();
  const prompts = [];
  for (let i = 0; i < 3; i++) {
    const choices = await dailyChoice(page).evaluateAll(buttons => buttons.map(button => ({
      label: button.querySelector('.choice__label')?.textContent ?? button.getAttribute('aria-label'),
      flag: button.querySelector('img.flag')?.getAttribute('src'),
    })));
    assert.equal(choices.length, 4);
    prompts.push({ prompt: await page.locator('.question-card__prompt').innerText(), choices });
    await answerDaily(page);
  }
  return prompts;
}

async function answerSpoken(page, spoken) {
  await spoken.locator('.new-mode__choice').first().click();
  await spoken.locator('.spoken__reveal img.flag').waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const flag = document.querySelector('.spoken__reveal img.flag');
    return flag?.complete && flag.naturalWidth > 0;
  });
  assert.ok(!(await page.locator('body').textContent()).includes('💰'));
}

await withPreview(async ({ browser, page }) => {
  const contexts = await Promise.all([browser.newContext(mobile), browser.newContext(mobile)]);
  try {
    const pages = await Promise.all(contexts.map(context => context.newPage()));
    const [first, second] = await Promise.all(pages.map(dailyPrompts));
    assert.deepEqual(first, second);
    console.log('PASS daily: same first three questions in fresh contexts');
  } finally {
    await Promise.all(contexts.map(context => context.close()));
  }

  await page.goto(`${base}#/games/daily`);
  await page.getByLabel('Το όνομά σου').fill('Αστεράκι');
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).click();
  for (let i = 0; i < 2; i++) await answerDaily(page);
  await dailyChoice(page).first().click();
  await next(page).waitFor();
  await page.reload();
  assert.match(await page.locator('.score-display__item').nth(1).innerText(), /4\s*\/\s*10/);
  for (let i = 3; i < 10; i++) await answerDaily(page);
  const board = page.getByRole('region', { name: 'Σήμερα' });
  await board.getByRole('rowheader', { name: 'Αστεράκι' }).waitFor();
  assert.equal(await page.locator('.game-results__form').count(), 0);
  console.log('PASS daily: resumes at question four, finishes and appears on today’s board');
  await page.goto(`${base}#/play/memory?focus=jp&difficulty=hard`);
  const picture = page.locator('.memory__picture');
  const choices = page.locator('.memory__round .choice');
  await picture.locator('img').waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const flag = document.querySelector('.memory__picture img');
    return flag?.complete && flag.naturalWidth > 0;
  });
  assert.equal(await choices.count(), 0);
  await page.locator('[data-phase="recall"]').waitFor({ timeout: 2500 });
  assert.equal(await picture.locator('img').count(), 0);
  assert.equal(await page.locator('.memory__round .choice:enabled').count(), 4);
  await page.getByRole('button', { name: /Ξαναδές/ }).click();
  await picture.locator('img').waitFor({ state: 'visible' });
  assert.equal(await page.locator('.memory__round .choice:enabled').count(), 0);
  await picture.locator('img').waitFor({ state: 'detached' });
  assert.equal(await page.getByRole('button', { name: /Μία ματιά/ }).isEnabled(), false);
  assert.equal(await page.locator('.memory__round .choice:enabled').count(), 4);
  console.log('PASS memory: the prompt flag is removed during recall, with one penalized peek');
  await page.goto(focusedSpoken);
  const spoken = page.locator('.new-mode__round[data-mode="spoken"]');
  await spoken.locator('.new-mode__choice').first().waitFor();
  assert.equal(await spoken.locator('img, image, [data-iso2], [data-answer]').count(), 0);
  assert.ok(!(await page.locator('body').textContent()).includes('💰'));
  await answerSpoken(page, spoken);
  console.log('PASS spoken: reveals the country flag after one answer');

  const nativeGreeting = spoken.locator('.spoken__native');
  for (let attempt = 0; attempt < 10; attempt++) {
    await page.reload();
    await spoken.locator('.new-mode__choice').first().waitFor();
    if (await nativeGreeting.isVisible()) break;
  }
  assert.ok(await nativeGreeting.isVisible(), 'Expected a Hungarian greeting within 10 focused rounds');
  assert.equal(await nativeGreeting.innerText(), 'Szia');
  assert.equal(await nativeGreeting.getAttribute('lang'), 'hu');
  assert.equal(await spoken.locator('img, image').count(), 0);
  assert.equal(await page.locator('[data-iso2], [data-answer]').count(), 0);
  assert.ok(!(await page.locator('body').textContent()).includes('💰'));

  const labels = spoken.locator('.spoken__choices .new-mode__choice > span');
  const names = await labels.allTextContents();
  assert.equal(names.length, 4);
  assert.ok(names.includes('Ουγγαρία'));
  const markupOutsideLabels = await page.locator('body').evaluate(body => {
    const copy = body.cloneNode(true);
    for (const label of copy.querySelectorAll('.spoken__choices .new-mode__choice > span')) label.textContent = '';
    return copy.outerHTML;
  });
  for (const name of [...names, 'Hungary', 'Magyarország']) {
    assert.ok(!markupOutsideLabels.includes(name), `Country name leaked outside the choice labels: ${name}`);
  }
  await answerSpoken(page, spoken);
  console.log('PASS spoken: native greeting is visible before the answer and country identity is concealed');
});
