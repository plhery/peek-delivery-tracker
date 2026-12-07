import { expect, test } from '@playwright/test';
import fr from '../shared/locales/fr.json' with { type: 'json' };
import de from '../shared/locales/de.json' with { type: 'json' };
import frDemo from '../shared/demo-locales/fr.json' with { type: 'json' };
import { dedicatedOrigin } from './dedicatedServer';

// Shut down a dedicated origin to exercise real network loss. WebKit's emulated
// offline mode can abort navigations before its service worker handles them.

test('serves a translated, interactive fallback when the server becomes unreachable', async ({ page }) => {
  test.skip(!process.env.CI && !process.env.PLAYWRIGHT_PRODUCTION, 'Requires the production service worker.');
  // Starting a second server comes on top of the journey.
  test.setTimeout(90_000);
  const origin = await dedicatedOrigin();
  try {
    const securityErrors: string[] = [];
    page.on('console', (message) => {
      if (/Content Security Policy|violates.*directive/i.test(message.text())) securityErrors.push(message.text());
    });
    page.on('pageerror', (error) => securityErrors.push(error.message));
    await page.addInitScript(() => localStorage.setItem('sdt.web.experience.v1', 'demo'));
    await page.goto(origin.url);
    await expect(page.getByText('Coffee beans ☕', { exact: true })).toBeVisible();
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.goto(`${origin.url}/~offline`);
    await page.getByRole('combobox', { name: 'Language' }).selectOption('fr');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(fr['maintenance.title']);
    await page.goto(origin.url);
    // The demo is written in the language just chosen.
    await expect(page.getByText(frDemo['Coffee beans ☕'], { exact: true })).toBeVisible();
    await origin.stop();
    // The browser is online and the server doesn't answer: the fallback says it is down for a moment, not offline.
    await page.goto(`${origin.url}/uncached-offline-navigation`);
    await expect(page).toHaveURL(`${origin.url}/~offline`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(fr['maintenance.title']);
    await page.getByRole('combobox').selectOption('de');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(de['maintenance.title']);
    expect(securityErrors).toEqual([]);
  } finally {
    await origin.stop();
  }
});
