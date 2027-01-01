import { expect, test, type Page } from '@playwright/test';

// The pages on the tracking API for shops: none of them calls the API, and every parcel on them is made up.
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  errors.set(page, []);
  page.on('pageerror', (error) => errors.get(page)!.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.get(page)!.push(message.text()); });
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

const PAGES = ['/developers', '/developers/docs', '/developers/carriers'];

test('the pages fit the screen, and nothing of the site names them', async ({ page, request }) => {
  for (const path of PAGES) {
    const response = await page.goto(path);
    expect(response!.status(), path).toBe(200);
    await expect(page.locator('html'), path).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1'), path).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute('content', 'noindex, nofollow');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
  for (const path of ['/sitemap.xml', '/robots.txt', '/llms.txt', '/']) expect(await (await request.get(path)).text(), path).not.toContain('/developers');
});

test('the first screen moves the parcel on the card and in the call together', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/developers');
  const first = page.locator('.dev-twice');
  const call = first.locator('.code:visible');
  await expect(first.locator('.landing-journey__canvas')).toBeVisible();
  const card = first.getByRole('img', { name: /^The parcel as Peek shows it/ });
  for (const [step, status, place] of [['Collected', 'In transit', 'Hamburg'], ['Through customs', 'In transit', 'Basel'], ['Out for delivery', 'Out for delivery', 'Zürich'], ['Delivered', 'Delivered', 'Zürich']] as const) {
    await first.getByRole('button', { name: step, exact: true }).click();
    await expect(call).toContainText(`"place": "${place}"`);
    await expect(card).toHaveAccessibleName(new RegExp(`: ${status}\\.`));
  }
});

test('the docs speak one language at a time, and copy whole for an assistant', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text: string) => { (window as unknown as { copied: string }).copied = text; } } });
  });
  await page.goto('/developers/docs');
  await page.getByRole('button', { name: 'Python', exact: true }).click();
  await expect(page.getByRole('region', { name: /, in Python$/ })).toHaveCount(4);
  await expect(page.getByRole('region', { name: /, in (?:curl|Node|PHP)$/ })).toHaveCount(0);
  // On a phone it folds away with the list of contents.
  const contents = page.getByRole('button', { name: 'On this page' });
  if (await contents.isVisible()) await contents.click();
  await page.getByRole('button', { name: 'Copy for an assistant' }).click();
  const copied = () => page.evaluate(() => (window as unknown as { copied?: string }).copied ?? '');
  await expect.poll(copied).toContain('## What Peek keeps');
  for (const title of await page.locator('.dev-docs__body h2').allTextContents()) expect(await copied()).toContain(`## ${title}`);
});

test('the carriers are searched in the page', async ({ page }) => {
  await page.goto('/developers/carriers');
  const names = page.locator('.dev-carriers__name');
  await expect(names).toHaveCount(40);
  await page.getByRole('searchbox', { name: 'Search carriers' }).fill('correos de mexico');
  await expect(names).toHaveText(['Correos de México']);
  await page.getByRole('searchbox').fill('');
  await page.getByRole('button', { name: 'Not always' }).click();
  await expect(names).toHaveText(['FedEx', 'Royal Mail', 'USPS', 'Correios Brazil', 'Parcelforce Worldwide']);
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('the pages can be read, and the first carriers are there', async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }), path).toBeVisible();
    }
    await expect(page.locator('.dev-carriers__name').first()).toBeVisible();
    await expect(page.locator('.dev-carriers noscript code')).toBeVisible();
  });
});
