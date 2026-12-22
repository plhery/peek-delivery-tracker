import { expect, test, type Locator } from '@playwright/test';
import { documentLanguage } from '../src/lib/locale';

test.use({ locale: 'en-US' });
test.beforeEach(async ({ page }) => {
  // The demo's parcels are dated from now, and a delivery that falls in December earns one more stamp:
  // a day in November keeps the comparison's counts the same all year.
  await page.clock.setFixedTime(new Date('2026-11-28T12:00:00Z'));
  await page.addInitScript(() => localStorage.setItem('sdt.web.experience.v1', 'demo'));
  await page.goto('/');
  await page.getByRole('button', { name: 'Friends', exact: true }).click();
});

// A sheet springs in, and check() does not wait for a switch that is already on, so a position is only
// meaningful once every finite animation in the sheet has run out.
const atRest = (sheet: Locator) => sheet.evaluate(async (element) => {
  await Promise.all(element.getAnimations({ subtree: true })
    .filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime))
    .map((animation) => animation.finished));
});

test('The compact circle opens a friend\'s Passport beside the reader\'s', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const mila = page.getByRole('button', { name: /^Mila/ });
  await expect(mila).toBeVisible();
  await expect(page.locator('.friends-own-row')).toContainText('What you share');
  await expect(page.locator('.friends-cover')).toHaveCount(0);
  await page.screenshot({ path: `/tmp/friends-circle-${test.info().project.name}.png` });
  await mila.click();
  const details = page.locator('.friends-sheet');
  await expect(details.locator('.friend-postcard')).toContainText('Mila');
  // Her stamps beside the demo's, then her countries with how many the demo has too.
  await expect(details.getByRole('heading', { name: 'You both have 4' })).toBeVisible();
  await expect(details.getByRole('heading', { name: 'Only you 5' })).toBeVisible();
  await expect(details.getByRole('heading', { name: 'Countries 4' })).toBeVisible();
  await expect(details.getByText('You both have 3', { exact: true })).toBeVisible();
  // Both kinds of stamp are die cut by a mask on their paper: one wave tile per edge, and nothing clips the stamp itself.
  for (const stamp of [details.locator('.friend-postcard .postage-stamp'), details.locator('.passport-seal').first()]) {
    expect(await stamp.evaluate((element) => [getComputedStyle(element).clipPath, getComputedStyle(element, '::before').maskImage.split('url(').length - 1])).toEqual(['none', 4]);
  }
  // A friend's days are not shared, so their seals carry no postmark.
  await expect(details.locator('.passport-postmark')).toHaveCount(0);
  await page.screenshot({ path: `/tmp/friends-passport-${test.info().project.name}.png` });
  await page.keyboard.press('Escape');
  await expect(details).toHaveCount(0);
  await expect(mila).toBeFocused();
  expect(errors).toEqual([]);
});

test('A tap on a stamp beside the reader\'s opens what it stands for, over the friend\'s page', async ({ page }) => {
  await page.getByRole('button', { name: /^Mila/ }).click();
  const details = page.locator('.friends-sheet');
  await atRest(details);
  for (const heading of ['You both have 4', 'Only you 5']) {
    const group = details.locator('.friend-compare__group').filter({ has: page.getByRole('heading', { name: heading }) });
    const stamp = group.getByRole('button').last();
    await stamp.click();
    await expect(stamp).toHaveAttribute('aria-expanded', 'true');
    const bubble = page.getByRole('dialog', { name: (await stamp.getAttribute('aria-label'))!, exact: true });
    await expect(bubble).toBeFocused();
    await expect(bubble.locator('p')).toHaveText(/\S.*\.$/);
    // Escape closes the bubble alone, and the stamp can be opened again from the keyboard.
    await page.keyboard.press('Escape');
    await expect(bubble).toBeHidden();
    await expect(details).toBeVisible();
    await expect(stamp).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(bubble).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(stamp).toHaveAttribute('aria-expanded', 'false');
  }
  await page.keyboard.press('Escape');
  await expect(details).toHaveCount(0);
});

test('Sharing controls stay in place and preserve saved privacy preferences', async ({ page }) => {
  await page.getByRole('button', { name: 'Sharing preferences', exact: true }).click();
  const sheet = page.locator('.friends-sheet');
  const arrivals = sheet.getByRole('switch', { name: 'Arrivals this week', exact: true });
  await arrivals.check();
  await atRest(sheet);
  const before = await arrivals.boundingBox();
  await arrivals.click();
  await expect(arrivals).not.toBeChecked();
  await atRest(sheet);
  const after = await arrivals.boundingBox();
  expect(after!.y).toBeCloseTo(before!.y, 0);
  await expect(sheet.getByRole('button', { name: 'Turn off Friends' })).toHaveCount(0);
  await sheet.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Sharing preferences', exact: true }).click();
  await expect(arrivals).not.toBeChecked();
});

test('Circle and sharing fit narrow screens in all languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  for (const language of ['fr', 'de', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk', 'en'] as const) {
    await page.locator('.account-trigger').click();
    // The language is the first of the settings' choices, before the time format and the distance units.
    await page.getByRole('dialog').getByRole('combobox').first().selectOption(language);
    await expect(page.locator('html')).toHaveAttribute('lang', documentLanguage(language));
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('.friends-own-row').click();
    const sheet = page.locator('.friends-sheet');
    await sheet.getByRole('textbox').fill('A long nickname 12345678');
    await expect(sheet.locator('.friend-sharing-preview')).toContainText('A long nickname 12345678');
    expect(await sheet.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/friends-sharing-${language}-${test.info().project.name}.png` });
    await page.keyboard.press('Escape');
  }
});

test('Demo invitations offer sign-in without creating a fake link', async ({ page }) => {
  await page.getByRole('button', { name: 'Invite a friend', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Sign in instead', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // Leaving the demo lands on the front door, where sign-in is offered.
  await expect(page.getByRole('heading', { name: 'Where’s my parcel?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('sdt.web.experience.v1'))).toBe('welcome');
});
