import { defaultCache } from '@serwist/next/worker';
import type { PrecacheEntry, SerwistGlobalConfig, SerwistPlugin } from 'serwist';
import { ExpirationPlugin, NetworkFirst, NetworkOnly, Serwist } from 'serwist';
import { namesOnly } from '../src/lib/builtFiles';
import { pageServerDown } from '../src/lib/maintenance';
import { isShareDraftId, SHARE_DRAFTS, shareDraftAddress, shareTargetAddress, type ShareFailure } from '../src/lib/shareTarget';
import { WORKER_WITHOUT_DOCUMENTS } from '../src/lib/site';
import { listenForWidgets, type WidgetWorkerScope } from '../src/lib/widgetBoardWorker';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
    /** The built scripts this worker leaves to the network, which a page of its build may name all the same. */
    __SW_LEFT_OUT: string[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

importScripts('/push-sw.js');
// Peek's widget on Windows 11's Widgets Board.
listenForWidgets(self as WidgetWorkerScope);

const SHARE_TARGET_CACHE = 'sdt-private-share-target-v1';
const SHARE_TARGET_MAX_AGE_MS = 10 * 60 * 1_000;
let shareTargetTail: Promise<void> = Promise.resolve();

async function serializeShareTarget<T>(operation: () => Promise<T>): Promise<T> {
  const prior = shareTargetTail;
  let release!: () => void;
  shareTargetTail = new Promise<void>((resolve) => { release = resolve; });
  await prior;
  try {
    return await operation();
  } finally {
    release();
  }
}

/** No draft, or an abandoned one: the app tells the reader that nothing came through. */
function missingShareTarget(): Response {
  return new Response(null, {
    status: 404,
    headers: { 'Cache-Control': 'no-store' },
  });
}

/**
 * Opens the app after a share: to read its draft, or to say why there is none.
 * The worker cannot know the reader's language, so the app says it.
 */
function openApp(marker: { draft: string } | { failure: ShareFailure }): Response {
  return Response.redirect(new URL(shareTargetAddress(marker), self.location.origin), 303);
}

/** A draft the app may still read: one written in the last ten minutes, by a clock that has not gone back. */
function fresh(draft: Response): boolean {
  const createdAtHeader = draft.headers.get('X-SDT-Created-At');
  const createdAt = Number(createdAtHeader);
  const age = Date.now() - createdAt;
  return createdAtHeader !== null && Number.isFinite(createdAt) && age >= -60_000 && age <= SHARE_TARGET_MAX_AGE_MS;
}

async function captureShareTarget(request: Request): Promise<Response> {
  const declaredHeader = request.headers.get('content-length');
  if (declaredHeader !== null) {
    const declaredLength = Number(declaredHeader);
    if (!Number.isInteger(declaredLength) || declaredLength < 0) return openApp({ failure: 'failed' });
    if (declaredLength > 65_536) return openApp({ failure: 'too-large' });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return openApp({ failure: 'failed' });
  }
  const asText = (value: FormDataEntryValue | null) => (
    typeof value === 'string' ? value.trim() : ''
  );
  const title = asText(form.get('title')).slice(0, 80);
  const parts = [form.get('url'), form.get('text')]
    .map(asText)
    .filter((value, index, values) => value && values.indexOf(value) === index);
  const trackingInput = parts.join('\n').slice(0, 10_000);
  if (!trackingInput) return openApp({ failure: 'failed' });
  // Each share has its own draft, so a second share before the app read the first takes nothing from it.
  // Only the random id is in the app's address, never what was shared.
  const draft = crypto.randomUUID();
  await serializeShareTarget(async () => {
    const cache = await caches.open(SHARE_TARGET_CACHE);
    // Drafts the app never came back for go as a new one arrives.
    for (const key of await cache.keys()) {
      const kept = await cache.match(key);
      if (!kept || !fresh(kept)) await cache.delete(key);
    }
    await cache.put(shareDraftAddress(draft), new Response(
      JSON.stringify({ label: title, trackingInput }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
          'X-SDT-Created-At': String(Date.now()),
        },
      },
    ));
  });
  return openApp({ draft });
}

/** Hands a draft to the app once, if it is still fresh. */
async function consumeShareTarget(url: URL): Promise<Response> {
  const id = url.pathname.slice(SHARE_DRAFTS.length);
  if (!isShareDraftId(id)) return missingShareTarget();
  return await serializeShareTarget(async () => {
    const cache = await caches.open(SHARE_TARGET_CACHE);
    const address = shareDraftAddress(id);
    const draft = await cache.match(address);
    await cache.delete(address);
    return draft && fresh(draft) ? draft : missingShareTarget();
  });
}

/**
 * While the server is down for maintenance, a page opens from the copy this browser kept of it. Without one, the
 * edge's own maintenance page says so; anything else, such as Cloudflare's error page, gives way to the offline page.
 */
const whileServerDown: SerwistPlugin = {
  // Throwing here makes the strategy look in its cache, as it does without a network.
  fetchDidSucceed: async ({ response, state }) => {
    if (!pageServerDown(response)) return response;
    if (state) state.down = response;
    throw new Error(`The server is down (${response.status})`);
  },
  // Next's router needs the fallback's real URL when it hydrates.
  // The target itself is precached and works without a network.
  handlerDidError: async ({ state }) => {
    const down = state?.down;
    if (down instanceof Response && down.headers.has('X-Maintenance')) return down;
    return Response.redirect(new URL('/~offline', self.location.origin).href, 302);
  },
};

const pageNavigation = new NetworkFirst({
  cacheName: 'pages',
  plugins: [
    new ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 }),
    {
      // Only a page itself is kept for offline use. A redirect is the server's
      // answer of the moment, such as a host whose pages moved: the browser
      // follows it, and it is asked again next time. Nor is what the edge
      // answered in the server's place.
      cacheWillUpdate: async ({ response }) => (response.status === 200 && !response.redirected && !pageServerDown(response) ? response : null),
    },
    whileServerDown,
  ],
});

// A site that serves no privacy notice registers the worker with a query that says so (`LEGAL_PAGES`): its address is
// the 404 page there, which would stop the worker installing.
const keepsNoDocuments = self.location.search === `?${WORKER_WITHOUT_DOCUMENTS}`;
const precacheEntries = keepsNoDocuments
  ? self.__SW_MANIFEST?.filter((entry) => (typeof entry === 'string' ? entry : entry.url) !== '/privacy.html')
  : self.__SW_MANIFEST;

const builtFiles = new Set([
  ...(self.__SW_MANIFEST ?? []).map((entry) => (typeof entry === 'string' ? entry : entry.url)),
  ...(self.__SW_LEFT_OUT ?? []),
]);

/**
 * A page is kept only when the scripts and stylesheets it names are this build's. While a deployment starts, the
 * server of the build before answers some of the requests: its page, kept beside this build's scripts, would ask on
 * every opening for scripts no server has any more. Refused, the installation fails: the worker before goes on with
 * its own page and scripts, and the browser installs this one at its next check.
 */
const fromThisBuild: SerwistPlugin = {
  cacheWillUpdate: async ({ response }) => {
    // Serwist's own check of what it keeps, which a plugin with this callback takes the place of.
    if (response.status >= 400) return null;
    if (!response.headers.get('Content-Type')?.includes('text/html')) return response;
    return namesOnly(await response.clone().text(), builtFiles) ? response : null;
  },
};

/**
 * What the worker keeps for later never holds up the page, whose own requests come first. Left alone, the browser puts
 * a worker's before the page's scripts, and a tap on a slow phone waits for the whole app to be kept.
 */
const afterThePage: SerwistPlugin = {
  requestWillFetch: async ({ request, event }) => (event?.type === 'install' ? new Request(request, { priority: 'low' }) : request),
};

const serwist: Serwist = new Serwist({
  precacheEntries,
  precacheOptions: { plugins: [fromThisBuild, afterThePage] },
  skipWaiting: true,
  clientsClaim: true,
  // The app shell comes from the precache, so a preload request would go unused.
  navigationPreload: false,
  runtimeCaching: [
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && url.pathname === '/share-target',
      method: 'POST',
      handler: async ({ request }) => captureShareTarget(request),
    },
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith(SHARE_DRAFTS),
      handler: async ({ url }) => consumeShareTarget(url),
    },
    {
      // Account data, the signed addresses of a note's photos and files
      // (`/api/files/`) and authentication traffic must never enter CacheStorage,
      // nor may a page whose address is a capability: an invitation or a
      // parcel link, or an assistant's request to connect. Keep this route ahead
      // of Serwist's defaults, which cache GET APIs and cross-origin responses
      // for applications with public data.
      // `/maintenance.json` says what the edge knows now, never what it said before.
      matcher: ({ sameOrigin, url }) => (
        !sameOrigin || url.pathname.startsWith('/api/') || url.pathname === '/health' || url.pathname === '/invite'
          || url.pathname === '/maintenance.json'
          || url.pathname.startsWith('/i/') || url.pathname.startsWith('/p/') || url.pathname.startsWith('/track/') || url.pathname.startsWith('/oauth/')
      ),
      handler: new NetworkOnly(),
    },
    {
      // Opening the app never waits for the network: every address of the
      // single-page app starts from the shell this worker precached together
      // with its scripts, so the two always come from the same build. The
      // client then reads its own query and saved data. A move from another device is that page too: its parcels
      // are in the address's `#`; and so is a link to a number, `/track#<number>`.
      matcher: ({ sameOrigin, request, url }) => sameOrigin && request.mode === 'navigate'
        && (url.pathname === '/' || url.pathname === '/move' || url.pathname === '/track'),
      handler: async ({ request, event }): Promise<Response> => (await serwist.matchPrecache('/')) ?? pageNavigation.handle({ request, event }),
    },
    {
      matcher: ({ sameOrigin, request }) => sameOrigin && request.mode === 'navigate',
      handler: pageNavigation,
    },
    ...defaultCache,
  ],
  fallbacks: {
    entries: [
      {
        url: '/~offline',
        matcher({ request }) {
          return request.destination === 'document';
        },
      },
    ],
  },
});

serwist.addEventListeners();
