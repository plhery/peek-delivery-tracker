import { expect, test, type Page } from '@playwright/test';

// A page whose build a deployment replaced: one of the scripts it names answers 404, as from the server of the other
// build (docs/DEPLOYMENT.md). The demo build keeps everything else in the browser.

test.skip(!process.env.CI && !process.env.PLAYWRIGHT_PRODUCTION, 'Requires the production build’s scripts.');
// A browser on its first visit: the worker of a later one answers the page's scripts from its own copies.
test.use({ serviceWorkers: 'block' });

const CHUNK = /\/_next\/static\/chunks\/[^/]+\.js$/;
const errorScreen = (page: Page) => page.getByRole('heading', { name: 'Something went wrong.' });

async function alive(page: Page) {
  await expect(page.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeEnabled();
}

/** The script that holds the app's own screens: the page names it for React to load, so its loss reaches the error screen. */
async function appScript(page: Page): Promise<string> {
  const html = await (await page.request.get('/')).text();
  const scripts = new Set([...html.matchAll(/<script[^>]+src="(\/_next\/static\/chunks\/[^"]+\.js)"/g)].map(([, src]) => src!));
  for (const src of scripts) {
    if ((await (await page.request.get(src)).text()).includes('updateViaCache')) return src;
  }
  throw new Error('No script of the page registers the worker');
}

/**
 * Answers 404 for `script` while `gone()`. As a server's answer does, the 404 comes once the page's other scripts
 * have arrived and run: the bundler then hears of it, asks once more, and gives the error to React. One that comes
 * before the bundler listens leaves the page as the server drew it, which no script can mend.
 */
async function lose(page: Page, script: string, gone: () => boolean) {
  const others = new Set<unknown>();
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (CHUNK.test(pathname) && pathname !== script) others.add(request);
  });
  page.on('requestfinished', (request) => { others.delete(request); });
  page.on('requestfailed', (request) => { others.delete(request); });
  await page.route((url) => url.pathname === script, async (route) => {
    if (!gone()) return route.continue();
    do await new Promise((resolve) => setTimeout(resolve, 300)); while (others.size > 0);
    await route.fulfill({ status: 404, contentType: 'text/plain; charset=utf-8', body: 'Not Found' }).catch(() => undefined);
  });
}

/** The file with the words of the page's language, which it names for React as well (src/PageWords.tsx). */
async function wordsScript(page: Page): Promise<string> {
  const html = await (await page.request.get('/')).text();
  for (const src of new Set([...html.matchAll(/\/_next\/static\/chunks\/[^"\\]+?\.js/g)].map(([found]) => found))) {
    if ((await (await page.request.get(src)).text()).includes('Where’s my parcel?')) return src;
  }
  throw new Error('The page names no file with its words');
}

for (const [lost, find] of [['a script', appScript], ['its words', wordsScript]] as const) test(`a page that lost ${lost} to a deployment reloads by itself`, async ({ page }) => {
  const script = await find(page);
  let documents = 0;
  page.on('request', (request) => { if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents += 1; });
  await lose(page, script, () => documents === 1);
  await page.goto('/', { waitUntil: 'commit' });
  await expect.poll(() => documents, { timeout: 15_000 }).toBe(2);
  await alive(page);
  await expect(errorScreen(page)).toHaveCount(0);
  expect(documents).toBe(2);
});

test('words that come when asked for again need no reload', async ({ page }) => {
  const script = await wordsScript(page);
  let documents = 0;
  page.on('request', (request) => { if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents += 1; });
  await page.route((url) => url.pathname === script, (route) => new URL(route.request().url()).search ? route.continue()
    : route.fulfill({ status: 404, contentType: 'text/plain; charset=utf-8', body: 'Not Found' }));
  await page.goto('/', { waitUntil: 'commit' });
  await alive(page);
  expect(documents).toBe(1);
});

for (const [lost, find] of [['script', appScript], ['words', wordsScript]] as const) test(`where the reload brings no ${lost} either, the error screen’s button reloads the page`, async ({ page }) => {
  const script = await find(page);
  let gone = true;
  let documents = 0;
  page.on('request', (request) => { if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents += 1; });
  await lose(page, script, () => gone);
  await page.goto('/', { waitUntil: 'commit' });
  await expect(errorScreen(page)).toBeVisible({ timeout: 20_000 });
  // One reload by itself, and no more within the minute.
  expect(documents).toBe(2);
  gone = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await alive(page);
  expect(documents).toBe(3);
});
