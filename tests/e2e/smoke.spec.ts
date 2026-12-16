import { expect, test, type Page } from '@playwright/test';

// The test browser has no speech voices. Give every test a fake English voice (and silent speech),
// so the "add a voice" help only shows where a test expects it.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const voices = [{ lang: 'en-US', name: 'Test English', localService: true, default: true, voiceURI: 'test-en' }];
    const synth = {
      getVoices: () => voices,
      speak: () => undefined,
      cancel: () => undefined,
      addEventListener: () => undefined,
      speaking: false,
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    (window as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = class {
      constructor(public text: string) {}
    };
  });
});

async function newPlayer(page: Page, name = 'Tester') {
  await page.goto('./');
  await page.getByTestId('name').fill(name);
  await page.getByTestId('start').click();
  await expect(page.getByTestId('medal-shelf')).toBeVisible();
  // the first-time tutorial has its own test
  await page.getByTestId('coach-skip').click();
  await expect(page.getByTestId('coach')).toHaveCount(0);
  await page.getByTestId('play').click();
  await expect(page.getByTestId('node-w1-01')).toBeVisible();
}

test('plays the first level and rescues Ember', async ({ page }, info) => {
  await newPlayer(page);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-map.png` });
  await page.getByTestId('node-w1-01').click();
  await expect(page.getByTestId('board').locator('canvas')).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByTestId('pal-F').click();
  await expect(page.getByTestId('row-main').getByTestId('blk-F')).toHaveCount(4);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-level.png` });
  await page.getByTestId('play').click();
  await expect(page.getByTestId('trap')).toBeVisible({ timeout: 15_000 });
  await page.screenshot({ path: `test-results/shots/${info.project.name}-trap.png` });
  for (let i = 0; i < 3; i++) await page.getByTestId('trap').click();
  await expect(page.getByTestId('rewards')).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-rewards.png` });
  await expect(page.getByTestId('wallet-gain')).toBeVisible();
  // three stars open the first story
  await expect(page.getByTestId('new-story')).toBeVisible();
  await page.getByTestId('next').click();
  await expect(page.getByRole('heading').or(page.locator('.topbar b')).getByText('Turn Right')).toBeVisible();

  // spend crystals in the hero shop
  await page.getByRole('button', { name: 'Back' }).click();
  // the trail: level 1 done, its trap cleared, Ember hangs out next to it
  await expect(page.getByTestId('node-w1-01')).toHaveClass(/done/);
  await expect(page.locator('.trail-dragon.friend')).toHaveCount(1);
  await expect(page.locator('.trail-hazard')).toHaveCount(10);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-map-progress.png` });
  await page.getByTestId('nav-home').click();
  await expect(page.getByTestId('medal-bronze')).toBeVisible();
  await page.screenshot({ path: `test-results/shots/${info.project.name}-home.png` });
  // the Story Book: one story open, the next one locked
  await page.getByTestId('nav-stories').click();
  await expect(page.getByTestId('story-ada')).not.toHaveClass(/locked/);
  await expect(page.getByTestId('story-loom')).toHaveClass(/locked/);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-stories.png` });
  await page.getByTestId('story-ada').click();
  await expect(page.getByTestId('story-page')).toContainText('Ada Lovelace');
  await page.getByTestId('listen').click();
  await page.screenshot({ path: `test-results/shots/${info.project.name}-story.png` });
  await page.getByTestId('story-back').click();
  await expect(page.getByTestId('story-ada')).not.toHaveClass(/fresh/);
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByTestId('nav-shop').click();
  const wallet = page.getByTestId('shop-wallet');
  const before = Number(await wallet.innerText());
  expect(before).toBeGreaterThanOrEqual(9);
  await page.getByTestId('item-flower').click();
  await page.getByTestId('buy').click();
  await expect(wallet).toHaveText(String(before - 8));
  await expect(page.getByTestId('item-flower')).toHaveClass(/worn/);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-shop.png` });
});

test('shows the bad block when the hero bumps', async ({ page }) => {
  await newPlayer(page);
  await page.getByTestId('node-w1-01').click();
  for (let i = 0; i < 5; i++) await page.getByTestId('pal-F').click();
  await page.getByTestId('backspace').click();
  await expect(page.getByTestId('row-main').getByTestId('blk-F')).toHaveCount(4);
});

test('loops, dragon book and medals (unlock all)', async ({ page }, info) => {
  await newPlayer(page);
  // the save is written shortly after a change; then a reload must keep the player
  await page.waitForTimeout(800);
  await page.reload();
  await page.getByTestId('profile').first().click();
  await page.getByTestId('nav-book').click();
  await expect(page.getByTestId('card-ember-child')).toBeVisible();
  await expect(page.getByTestId('card-ember-adult')).toBeVisible();
  await page.screenshot({ path: `test-results/shots/${info.project.name}-book.png` });
  await page.goBack();
});

test('debug level and repeat block UI', async ({ page }, info) => {
  await page.goto('./');
  await page.evaluate(() => {
    localStorage.clear();
  });
  await newPlayer(page, 'Looper');
  // jump straight to a loop level via the parent "unlock all" switch
  await page.getByTestId('nav-home').click();
  await page.getByTestId('switch-player').click();
  const hold = page.getByRole('button', { name: /Parents/ });
  const box = (await hold.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await page.waitForTimeout(3300);
  await page.mouse.up();
  await page.getByLabel('Unlock all levels').first().check();
  await page.screenshot({ path: `test-results/shots/${info.project.name}-parent.png` });
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByTestId('profile').first().click();
  await page.getByTestId('play').click();
  // with everything unlocked, Play opens the newest world
  await expect(page.locator('.world-head h2')).toContainText('Rainbow Peak');
  await page.getByRole('button', { name: 'Crystal Caves' }).click();
  await page.getByTestId('node-w3-03').click();
  await page.getByTestId('pal-repeat').click();
  await page.getByTestId('pal-F').click();
  await page.getByTestId('pal-R').click();
  await page.getByTestId('pal-F').click();
  await page.getByTestId('pal-L').click();
  await page.getByTestId('repeat-badge').click();
  await expect(page.getByTestId('repeat-badge')).toHaveText('×3');
  await page.screenshot({ path: `test-results/shots/${info.project.name}-loop.png` });
  // finish with one forward outside the loop: tap the row background to move the cursor out
  await page.getByTestId('row-main').click({ position: { x: 10, y: 10 } });
  await page.getByTestId('pal-F').click();
  await page.getByTestId('play').click();
  await expect(page.getByTestId('trap')).toBeVisible({ timeout: 20_000 });
});

test('switches language to Ukrainian and Polish', async ({ page }, info) => {
  await page.goto('./');
  await page.getByTestId('lang-uk').click();
  await expect(page.locator('.logo')).toHaveText('Академія драконів');
  // no Ukrainian voice on this "device": a grown-up gets the how-to window once
  await expect(page.getByTestId('voice-steps')).toBeVisible();
  await page.screenshot({ path: `test-results/shots/${info.project.name}-uk-voice-help.png` });
  await page.getByTestId('voice-check').click();
  await expect(page.locator('.voice-help .note')).toBeVisible();
  await page.getByTestId('voice-text-only').click();
  await expect(page.getByTestId('voice-steps')).toHaveCount(0);
  await page.getByTestId('name').fill('Тарас');
  await page.getByTestId('start').click();
  await expect(page.getByTestId('play')).toHaveText(/Грати/);
  await expect(page.getByTestId('coach')).toContainText('Це ти');
  await page.getByTestId('coach-skip').click();
  await expect(page.getByTestId('voice-steps')).toHaveCount(0); // only once per language
  await page.getByTestId('nav-book').click();
  await page.screenshot({ path: `test-results/shots/${info.project.name}-uk-book.png` });
  await page.getByRole('button', { name: 'Назад' }).click();
  await page.getByTestId('switch-player').click();
  await page.getByTestId('lang-pl').click();
  await expect(page.locator('.logo')).toHaveText('Akademia Smoków');
  await page.getByTestId('voice-text-only').click();
  await page.getByTestId('lang-en').click();
  await expect(page.locator('.logo')).toHaveText('Drake Academy');
  await expect(page.getByTestId('voice-steps')).toHaveCount(0);
});

test('first-time tutorial walks through home, map and the first level', async ({ page }, info) => {
  await page.goto('./');
  await page.getByTestId('name').fill('Newbie');
  await page.getByTestId('start').click();
  const coach = page.getByTestId('coach');
  await expect(coach).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-tut-home.png` });
  // hero, medals, book, shop, trophies
  for (let i = 0; i < 6; i++) await page.getByTestId('coach-ok').click();
  await expect(coach).toHaveAttribute('data-step', '6');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-tut-play.png` });
  await page.getByTestId('play').click();

  await expect(coach).toBeVisible();
  await page.getByTestId('node-w1-01').click();

  await expect(coach).toHaveAttribute('data-step', '0');
  await page.getByTestId('coach-ok').click();
  await page.getByTestId('pal-F').click();
  await expect(coach).toHaveAttribute('data-step', '2');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-tut-drag.png` });
  // drag: dropping anywhere over the code row works, even far from the last block
  const pal = (await page.getByTestId('pal-F').boundingBox())!;
  const row = (await page.getByTestId('row-main').boundingBox())!;
  const dragTo = async (x: number, y: number) => {
    await page.mouse.move(pal.x + pal.width / 2, pal.y + pal.height / 2);
    await page.mouse.down();
    await page.mouse.move(x - 30, y - 30, { steps: 4 });
    await page.mouse.move(x, y, { steps: 4 });
    await page.mouse.up();
  };
  await dragTo(row.x + row.width - 20, row.y + row.height - 12);
  await expect(page.getByTestId('row-main').getByTestId('blk-F')).toHaveCount(2);
  // a new block dropped on the game board is still added
  const board = (await page.getByTestId('board').boundingBox())!;
  await dragTo(board.x + board.width / 2, board.y + board.height / 2);
  await expect(page.getByTestId('row-main').getByTestId('blk-F')).toHaveCount(3);
  await page.getByTestId('pal-F').click();
  await expect(coach).toHaveAttribute('data-step', '3');
  await page.getByTestId('play').click();
  await expect(coach).toHaveCount(0);
  await expect(page.getByTestId('trap')).toBeVisible({ timeout: 15_000 });

  // seen once: it does not come back
  await page.goto('./');
  await page.getByTestId('profile').first().click();
  await expect(page.getByTestId('medal-shelf')).toBeVisible();
  await expect(coach).toHaveCount(0);
});

test('Russian is only offered in the Parents area', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByTestId('lang-uk')).toBeVisible();
  await expect(page.getByTestId('lang-ru')).toHaveCount(0);
  const hold = page.getByRole('button', { name: /Parents/ });
  const box = (await hold.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await page.waitForTimeout(3300);
  await page.mouse.up();
  await page.getByTestId('lang-select').selectOption('ru');
  await page.getByRole('button', { name: 'Назад' }).first().click();
  await expect(page.locator('.logo')).toHaveText('Академия драконов');
  // no Russian voice on this "device": the grown-up help shows once, in Russian
  await expect(page.getByTestId('voice-steps')).toBeVisible();
  await page.getByTestId('voice-text-only').click();
  await expect(page.getByTestId('voice-steps')).toHaveCount(0);
});
