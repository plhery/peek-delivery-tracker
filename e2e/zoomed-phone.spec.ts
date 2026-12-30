import { expect, test, type Page } from '@playwright/test';
import { fits } from './peek';

// Peek's sizes are in px, so a reader who enlarges a page narrows it: a phone of 390 px leaves it these widths.
const ZOOMS = [['150 %', 260], ['175 %', 223], ['200 %', 195]] as const;

test.skip(({ isMobile }) => !isMobile, 'a phone’s widths');

/** The words of these elements that a line ends in the middle of. */
const broken = (page: Page, elements: string) => page.locator(elements).evaluateAll((found) => found.flatMap((element) => {
  const words: string[] = [];
  const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const text = texts.currentNode as Text;
    for (const word of text.data.matchAll(/[^\s/-]+/g)) {
      const range = document.createRange();
      range.setStart(text, word.index);
      range.setEnd(text, word.index + word[0].length);
      if (new Set([...range.getClientRects()].filter((line) => line.width > .5).map((line) => Math.round(line.top))).size > 1) words.push(word[0]);
    }
  }
  return words;
}));

/** The control ends inside the screen, where a thumb reaches it. */
const inside = (page: Page, control: string) => page.locator(control).evaluate((element) => {
  const { left, right } = element.getBoundingClientRect();
  return left >= 0 && right <= document.documentElement.clientWidth;
});

test('keeps the deliveries and a parcel’s page inside an enlarged screen, their names whole', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sdt.web.experience.v1', 'demo'));
  for (const [zoom, width] of ZOOMS) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/');
    const card = page.getByRole('button', { name: /New trainers/ });
    await expect(card).toBeVisible();
    expect(await fits(page), `the list at ${zoom}`).toBe(true);
    expect(await inside(page, '.account-trigger'), `the account at ${zoom}`).toBe(true);
    expect(await broken(page, '.parcel-card__label, .parcel-card .carrier-mark__name, .parcel-section__heading h2'), `the list at ${zoom}`).toEqual([]);

    await card.click();
    const detail = page.getByRole('dialog', { name: /New trainers/ });
    await expect(detail).toBeVisible();
    expect(await detail.evaluate((element) => element.scrollWidth <= element.clientWidth), `the parcel at ${zoom}`).toBe(true);
    expect(await broken(page, '.detail__title, .detail__hero .carrier-mark__name'), `the parcel at ${zoom}`).toEqual([]);
  }
});

test('keeps a parcel link’s page inside an enlarged screen, down to its way to sign in', async ({ page }) => {
  await page.addInitScript(() => {
    const at = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
    localStorage.setItem('sdt.peek.demo.v1', JSON.stringify({ ZoomedPhone2: {
      key: null, createdAt: at(80), openedAt: at(1), showNumber: true,
      parcel: { id: 'zoomed', label: '', carrier: 'dpd', trackingNumber: '12345678901234', createdAt: at(80), syncStatus: 'idle', lastSyncedAt: at(.05),
        events: [{ id: 'zoomed-1', parcelId: 'zoomed', stage: 'ready_for_pickup', occurredAt: at(4), description: 'Scan' }] },
    } }));
  });
  for (const [zoom, width] of ZOOMS) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/p/ZoomedPhone2');
    await expect(page.locator('.peekp-card h1')).toHaveText('Ready for pickup');
    expect(await fits(page), zoom).toBe(true);
    expect(await inside(page, '.peekp-header__signin'), `the way to sign in at ${zoom}`).toBe(true);
    expect(await broken(page, '.peekp-card h1, .peekp-card .carrier-mark__name'), zoom).toEqual([]);
  }
});

// The longest way out of the demo, and the longest heading of the parcels a reader brings along.
for (const locale of ['pt-PT', 'de-DE']) test.describe(locale, () => {
  test.use({ locale });
  test('keeps the demo’s banner and the parcels brought along inside an enlarged screen', async ({ page }) => {
    await page.addInitScript(() => {
      const at = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
      localStorage.setItem('sdt.peek.demo.v1', JSON.stringify({ ZoomedPhone2: {
        key: null, createdAt: at(80), openedAt: at(1), showNumber: true,
        parcel: { id: 'zoomed', label: '', carrier: 'dpd', trackingNumber: '12345678901234', createdAt: at(80), syncStatus: 'idle', lastSyncedAt: at(.05),
          events: [{ id: 'zoomed-1', parcelId: 'zoomed', stage: 'exception', occurredAt: at(4), description: 'Scan' }] },
      } }));
    });
    await page.goto('/p/ZoomedPhone2');
    await expect(page.locator('.peekp-card h1')).toBeVisible();
    await page.evaluate(() => localStorage.setItem('sdt.web.experience.v1', 'demo'));
    for (const [zoom, width] of ZOOMS) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('/');
      const sheet = page.locator('.peekp-bring');
      await expect(sheet).toBeVisible();
      expect(await fits(page), `the list at ${zoom}`).toBe(true);
      expect(await inside(page, '.demo-banner button'), `the way out of the demo at ${zoom}`).toBe(true);
      expect(await sheet.evaluate((element) => element.scrollWidth <= element.clientWidth), `the sheet at ${zoom}`).toBe(true);
      expect(await inside(page, '.peekp-bring .sheet__close'), `the sheet’s close at ${zoom}`).toBe(true);
    }
  });
});
