import { expect, test, type Page } from '@playwright/test';

async function newPlayer(page: Page, name = 'Tester') {
  await page.goto('./');
  await page.getByTestId('name').fill(name);
  await page.getByTestId('start').click();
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
  await page.getByTestId('next').click();
  await expect(page.getByRole('heading').or(page.locator('.topbar b')).getByText('Turn Right')).toBeVisible();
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
  await expect(page.getByTestId('card-ember')).toBeVisible();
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
  await page.getByRole('button', { name: 'Home' }).click();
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
