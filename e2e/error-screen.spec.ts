import { expect, test, type Page } from '@playwright/test';
import { buildFront } from './buildFront';

// The app opens from the build its worker keeps. Where that build stops on something, as on data newer than it, the
// error screen comes, and its button reloads the page. The front below serves such a build, then the one that mends it.

test.skip(!process.env.CI && !process.env.PLAYWRIGHT_PRODUCTION, 'Requires the production service worker.');
test.setTimeout(120_000);

const STEP_MS = 30_000;
/** Longer than an update that comes while a screen is left alone takes to replace it (`enablePwaLiveReload`). */
const LEFT_ALONE_MS = 4_500;
const STOPS = 'e2e.stops';
/** What the front door's own script holds, and no other screen's. */
const DOOR = 'className:"door",';
const CHUNK = /\/_next\/static\/chunks\/[^"'\\\s]+?\.js/g;

const front = (page: Page) => page.getByRole('heading', { level: 1, name: 'Where’s my parcel?' });
const errorScreen = (page: Page) => page.getByRole('heading', { name: 'Something went wrong.' });
const tryAgain = (page: Page) => page.getByRole('button', { name: 'Try again' }).click();

/** The site as the build before serves it while `before`: its front door stops wherever this browser says so. */
async function twoBuilds(page: Page, target: string) {
  const get = async (path: string) => (await page.request.get(new URL(path, target).href)).text();
  const worker = await get('/sw.js');
  const doors: string[] = [];
  for (const path of new Set(worker.match(CHUNK))) if ((await get(path)).includes(DOOR)) doors.push(path.split('/').at(-1)!);
  if (!doors.length) throw new Error('No script the worker keeps holds the front door');
  const state = { before: true };
  // Each build names its scripts by their content, and its page by a revision.
  const older = (text: string) => doors.reduce((said, name) => said.replaceAll(name, `before-${name}`), text)
    .replace(/(revision:")([^"]+",url:"\/")/, '$1before-$2');
  const site = await buildFront(target, (path) => {
    if (!state.before) return null;
    const name = doors.find((door) => path.endsWith(`/before-${door}`));
    if (!name) return { text: older };
    return {
      path: path.replace(`before-${name}`, name),
      text: (code) => older(code).replaceAll(DOOR, `className:(()=>{if(localStorage.getItem("${STOPS}"))throw new TypeError("The build before stops here");return"door"})(),`),
    };
  });
  return { ...site, state };
}

/** A page whose worker keeps the build before, stopped at its front door; how many times it was opened since. */
async function stopped(page: Page, url: string) {
  await page.goto(url, { timeout: STEP_MS });
  await expect(front(page)).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: STEP_MS });
  await page.evaluate((key) => localStorage.setItem(key, '1'), STOPS);
  await page.reload({ timeout: STEP_MS });
  await expect(errorScreen(page)).toBeVisible();
  let opened = 0;
  page.on('request', (request) => { if (request.isNavigationRequest() && request.frame() === page.mainFrame()) opened += 1; });
  return () => opened;
}

test('Try again opens the update that mends the page, which never comes by itself', async ({ page, baseURL }) => {
  const site = await twoBuilds(page, baseURL!);
  try {
    const opened = await stopped(page, site.url);
    // No update yet: the same build stops at the same place, once for each tap.
    await tryAgain(page);
    await expect.poll(opened).toBe(1);
    await expect(errorScreen(page)).toBeVisible();
    await page.waitForTimeout(LEFT_ALONE_MS);
    expect(opened()).toBe(1);
    // The update is there, and the browser has not asked for it.
    site.state.before = false;
    await tryAgain(page);
    await expect(front(page)).toBeVisible({ timeout: STEP_MS });
    expect(opened()).toBe(2);
  } finally {
    await site.close();
  }
});

test('an update that comes while the error screen is up waits for Try again', async ({ page, baseURL }) => {
  const site = await twoBuilds(page, baseURL!);
  try {
    const opened = await stopped(page, site.url);
    site.state.before = false;
    await page.evaluate(async () => {
      const taken = new Promise((resolve) => { navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }); });
      await (await navigator.serviceWorker.getRegistration())!.update();
      await taken;
    });
    await page.waitForTimeout(LEFT_ALONE_MS);
    await expect(errorScreen(page)).toBeVisible();
    expect(opened()).toBe(0);
    await tryAgain(page);
    await expect(front(page)).toBeVisible({ timeout: STEP_MS });
    expect(opened()).toBe(1);
  } finally {
    await site.close();
  }
});

test('Try again opens the saved page while nothing answers', async ({ page, baseURL }) => {
  const site = await twoBuilds(page, baseURL!);
  try {
    const opened = await stopped(page, site.url);
    await site.close();
    await tryAgain(page);
    await expect.poll(opened).toBe(1);
    await expect(errorScreen(page)).toBeVisible();
    // What stopped the page has passed.
    await page.evaluate((key) => localStorage.removeItem(key), STOPS);
    await tryAgain(page);
    await expect(front(page)).toBeVisible();
    expect(opened()).toBe(2);
  } finally {
    await site.close();
  }
});
