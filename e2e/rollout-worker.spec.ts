import { expect, test, type Page } from '@playwright/test';
import { once } from 'node:events';
import { createServer, request as forward } from 'node:http';
import type { AddressInfo } from 'node:net';
import { dedicatedOrigin } from './dedicatedServer';

// While a deployment starts, the server of the build before answers some requests (docs/DEPLOYMENT.md). A worker
// installing then may be handed that build's page, which names scripts of its own: kept as the app's shell, it would
// open the error screen on every visit until the next deployment, and only a reload past the worker would mend it.

/** A script only the build before has. The page is this build's otherwise, so it still runs. */
const OTHER_BUILD = '/_next/static/chunks/0the0build0before.js';

/** A front for `target` that answers its page as the server of the build before would, while `before`. */
async function rollout(target: string) {
  const upstream = new URL(target);
  const state = { before: true };
  const front = createServer((incoming, answer) => {
    const page = state.before && new URL(incoming.url ?? '/', target).pathname === '/';
    const outgoing = forward({
      host: upstream.hostname,
      port: upstream.port,
      path: incoming.url,
      method: incoming.method,
      headers: { ...incoming.headers, ...(page ? { 'accept-encoding': 'identity' } : {}) },
    }, (response) => {
      if (!page || !String(response.headers['content-type']).includes('text/html')) {
        answer.writeHead(response.statusCode ?? 502, response.headers);
        response.pipe(answer);
        return;
      }
      const parts: Buffer[] = [];
      response.on('data', (part: Buffer) => parts.push(part));
      response.on('end', () => {
        const html = Buffer.concat(parts).toString('utf8').replace('</head>', `<script src="${OTHER_BUILD}" async=""></script></head>`);
        const headers = { ...response.headers };
        delete headers['content-length'];
        delete headers['transfer-encoding'];
        answer.writeHead(response.statusCode ?? 502, headers);
        answer.end(html);
      });
    });
    outgoing.on('error', () => {
      if (!answer.headersSent) answer.writeHead(502);
      answer.end();
    });
    // A refused installation drops the files it was fetching: the server behind is not left sending them to no one.
    answer.on('close', () => { outgoing.destroy(); });
    incoming.pipe(outgoing);
  });
  front.listen(0, '127.0.0.1');
  await once(front, 'listening');
  return {
    url: `http://127.0.0.1:${(front.address() as AddressInfo).port}`,
    state,
    // The page is still open, and may be waiting for an answer.
    close: () => new Promise<void>((resolve) => {
      front.close(() => resolve());
      front.closeAllConnections();
    }),
  };
}

/**
 * Notes how the installation a page asks for ends, from before the page's own scripts: one refused before the page has
 * loaded leaves no registration to ask afterwards.
 */
const watchInstallation = (page: Page) => page.addInitScript(() => {
  const workers = navigator.serviceWorker;
  const register = workers.register.bind(workers);
  workers.register = async (...asked) => {
    const registration = await register(...asked);
    const worker = registration.installing ?? registration.waiting ?? registration.active;
    (window as InstallingWindow).installation = new Promise((resolve) => {
      const settle = () => {
        if (!worker || worker.state === 'redundant') resolve('refused');
        else if (worker.state !== 'installing') resolve('kept');
      };
      worker?.addEventListener('statechange', settle);
      settle();
    });
    return registration;
  };
});

/** Enough for any one step on a busy runner. Each has its own end, so a failure names the step rather than the test. */
const STEP_MS = 30_000;

type InstallingWindow = Window & { installation?: Promise<'kept' | 'refused'> };

/** How the installation this page asked for ended. */
const installation = async (page: Page) => (
  await page.waitForFunction(() => (window as InstallingWindow).installation, undefined, { timeout: STEP_MS })
).jsonValue();

/** Whether the worker keeps the app's page, and whether that names the build before's script. */
const keptPage = (page: Page) => page.evaluate(async (script) => {
  for (const name of await caches.keys()) {
    if (!name.includes('precache')) continue;
    const cache = await caches.open(name);
    for (const request of await cache.keys()) {
      const kept = new URL(request.url).pathname === '/' && await cache.match(request);
      if (kept) return (await kept.text()).includes(script) ? 'the build before' : 'this build';
    }
  }
  return 'none';
}, OTHER_BUILD);

test('a worker installed while the build before still answers keeps no page of that build', async ({ page }) => {
  test.skip(!process.env.CI && !process.env.PLAYWRIGHT_PRODUCTION, 'Requires the production service worker.');
  // Starting a second server comes on top of the journey, whose steps each have their own end.
  test.setTimeout(150_000);
  const origin = await dedicatedOrigin();
  const front = await rollout(origin.url);
  try {
    await watchInstallation(page);
    await page.goto(front.url, { timeout: STEP_MS });
    // Handed the page of the build before, the installation fails rather than keep it.
    expect(await installation(page)).toBe('refused');
    expect(await keptPage(page)).not.toBe('the build before');
    // The browser tries again at each visit, and this build's page comes.
    front.state.before = false;
    await expect(async () => {
      await page.reload({ timeout: STEP_MS });
      expect(await installation(page)).toBe('kept');
    }).toPass({ timeout: 2 * STEP_MS });
    await expect.poll(() => keptPage(page)).toBe('this build');
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: STEP_MS });
    // The app opens from that page, whichever server answers.
    front.state.before = true;
    await page.reload({ timeout: STEP_MS });
    expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
    expect(await page.content()).not.toContain(OTHER_BUILD);
    await expect(page.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
  } finally {
    await front.close();
    await origin.stop();
  }
});
