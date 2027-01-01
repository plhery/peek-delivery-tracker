// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://delivery.example/"}
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import catalog from '../../shared/analytics.json';
import { CARRIER_LINKS } from '../generated/carriers';
import { GUIDE_LINKS } from '../generated/guides';

const config = { endpoint: 'https://analytics.example/api/send', hostname: 'delivery.example',
  webWebsite: '1802c52e-466b-47e6-ac7f-f5a497655b1b', iosWebsite: '2802c52e-466b-47e6-ac7f-f5a497655b1b' };
let requests: { url: string; init?: RequestInit }[];
beforeEach(() => {
  vi.resetModules(); localStorage.clear(); requests = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    requests.push({ url, init });
    return Response.json(url === '/api/analytics/config' ? config : { cache: 'session-cache' });
  }));
});
afterEach(() => vi.unstubAllGlobals());
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('safe analytics collection', () => {
  it('tracks queued views and actions without leaking URL, user content, or identifiers', async () => {
    history.replaceState(null, '', '/?parcel=private-id&code=secret#invitation-secret');
    const a = await import('./analytics');
    a.trackScreen('parcel', 'account');
    a.trackAction('parcel-rename', 'success');
    a.trackAction('secret tracking number');
    a.trackScreen('/?token=secret');
    await a.startAnalytics(); await settle();
    const sent = requests.filter((r) => r.url === config.endpoint);
    expect(sent).toHaveLength(3); // one view, rename, app-open
    for (const request of sent) {
      expect(request.init?.credentials).toBe('omit');
      expect(request.init?.referrerPolicy).toBe('no-referrer');
      const payload = JSON.parse(request.init!.body as string).payload;
      expect(payload.url).toBe('/parcel');
      expect(payload.data.mode).toBe('account');
      expect(payload).not.toHaveProperty('id');
      expect(payload).not.toHaveProperty('referrer');
      expect(request.init!.body).not.toMatch(/secret|private-id|token/);
    }
    expect(sent[1].init?.headers).toHaveProperty('x-umami-cache', 'session-cache');
    a.trackScreen('parcel', 'account'); await settle();
    expect(requests.filter((r) => r.url === config.endpoint)).toHaveLength(3);
  });

  it('counts a reload for code a newer build replaced on the page it brought, once', async () => {
    sessionStorage.setItem('sdt.code-reload.cause', `${Date.now()} error-screen`);
    const a = await import('./analytics');
    await a.startAnalytics(); await settle();
    const sent = requests.filter((r) => r.url === config.endpoint).map((r) => JSON.parse(r.init!.body as string).payload);
    expect(sent.map((payload) => payload.name)).toEqual(['app-open', 'code-reload']);
    expect(sent[1].data.reason).toBe('error-screen');
    expect(sessionStorage.getItem('sdt.code-reload.cause')).toBeNull();
    sessionStorage.clear();
  });

  it.each(['before', 'after'])('counts one app open, on the app\'s screen, where the app opens in the place of a page that is not the app and names it %s it starts', async (named) => {
    const a = await import('./analytics');
    a.trackScreen('carriers/en');
    await a.startAnalytics({ open: false }); await settle();
    const sent = () => requests.filter((r) => r.url === config.endpoint).map((r) => JSON.parse(r.init!.body as string).payload);
    const names = () => sent().map((payload) => payload.name);
    expect(names()).toEqual([undefined]);
    if (named === 'before') a.trackScreen('front-door');
    await a.startAnalytics(); await a.startAnalytics(); await settle();
    if (named === 'after') { expect(names()).toEqual([undefined]); a.trackScreen('front-door'); await settle(); }
    a.trackScreen('parcel-link'); await settle();
    expect(sent().map(({ name, url }) => [name, url])).toEqual([
      [undefined, '/carriers/en'], [undefined, '/front-door'], ['app-open', '/front-door'], [undefined, '/parcel-link'],
    ]);
    // Back to that page, and to the app again: the same document, one open.
    await a.startAnalytics({ open: false }); await a.startAnalytics(); await settle();
    expect(names().filter((name) => name === 'app-open')).toHaveLength(1);
    expect(requests.filter((r) => r.url === '/api/analytics/config')).toHaveLength(1);
  });

  it('counts a guides page under its language and the guide, and nothing else shaped like an address', async () => {
    const [{ id }] = GUIDE_LINKS.fr;
    const a = await import('./analytics');
    a.trackScreen('guides/fr');
    a.trackScreen(`guides/fr/${id}`);
    a.trackScreen(`guides/fr/${id}/../secret`);
    a.trackScreen('guides/xx');
    a.trackScreen('guides/français');
    a.trackScreen('guides');
    a.trackScreen('/fr/guides');
    // The page on connecting an assistant counts under its language alone.
    a.trackScreen('assistants/pt-br');
    a.trackScreen('assistants/fr/more');
    a.trackScreen('assistants');
    await a.startAnalytics(); await settle();
    const urls = requests.filter((r) => r.url === config.endpoint).map((r) => JSON.parse(r.init!.body as string).payload.url);
    expect(urls).toEqual(['/guides/fr', `/guides/fr/${id}`, '/assistants/pt-br', '/assistants/pt-br']); // three views, then app-open on the last
  });

  it('counts no app open for a page that is not the app', async () => {
    const a = await import('./analytics');
    a.trackScreen('guides/fr', 'account');
    await a.startAnalytics({ open: false }); await settle();
    const sent = requests.filter((r) => r.url === config.endpoint).map((r) => JSON.parse(r.init!.body as string).payload);
    expect(sent.map((payload) => [payload.url, payload.name, payload.data.mode])).toEqual([['/guides/fr', undefined, 'account']]);
  });

  it('names the spot of an invitation that a screen holds in more than one place, and only for those who say it', async () => {
    const a = await import('./analytics');
    a.trackScreen('parcel-link', 'anonymous');
    await a.startAnalytics({ open: false });
    a.trackAction('android-test-view', undefined, 'alerts');
    a.trackAction('android-test-open');
    await settle();
    const sent = requests.filter((r) => r.url === config.endpoint).map((r) => JSON.parse(r.init!.body as string).payload);
    expect(sent.map((payload) => [payload.url, payload.name, payload.data.spot])).toEqual([
      ['/parcel-link', undefined, undefined], ['/parcel-link', 'android-test-view', 'alerts'], ['/parcel-link', 'android-test-open', undefined],
    ]);
  });

  it('says why a browser’s alerts did not turn on, as one fixed word, only when asked to', async () => {
    const a = await import('./analytics');
    a.trackScreen('parcel-link', 'anonymous');
    await a.startAnalytics({ open: false });
    a.trackAction('parcel-link-alerts', 'error', undefined, 'dismissed');
    a.trackAction('parcel-link-alerts', 'success');
    await settle();
    const sent = requests.filter((r) => r.url === config.endpoint).map((r) => JSON.parse(r.init!.body as string).payload);
    expect(sent.slice(1).map((payload) => [payload.name, payload.data.outcome, payload.data.reason])).toEqual([
      ['parcel-link-alerts', 'error', 'dismissed'], ['parcel-link-alerts', 'success', undefined],
    ]);
  });

  it('counts a carrier’s page the same way, under its language and the carrier', async () => {
    const [{ id }] = CARRIER_LINKS.en;
    const a = await import('./analytics');
    a.trackScreen('carriers/de');
    a.trackScreen(`carriers/nl/${id}`);
    a.trackScreen(`carriers/en/${id}`);
    a.trackScreen(`carriers/en/${id}/../secret`);
    a.trackScreen('carriers/xx');
    a.trackScreen(`guides/nl/${id}`);
    a.trackScreen('carriers');
    a.trackScreen('/carriers');
    a.trackScreen('carrier/en');
    await a.startAnalytics(); await settle();
    const urls = requests.filter((r) => r.url === config.endpoint).map((r) => JSON.parse(r.init!.body as string).payload.url);
    expect(urls).toEqual(['/carriers/de', `/carriers/nl/${id}`, `/carriers/en/${id}`, `/carriers/en/${id}`]);
  });

  it.each(['opt-out', 'dnt', 'gpc', 'webdriver'])('honors %s without fetching configuration', async (kind) => {
    if (kind === 'opt-out') localStorage.setItem('sdt.analytics.enabled', 'false');
    else vi.stubGlobal('navigator', kind === 'dnt' ? { doNotTrack: '1' } : kind === 'gpc' ? { globalPrivacyControl: true } : { webdriver: true });
    const a = await import('./analytics');
    a.trackScreen('welcome'); await a.startAnalytics(); a.trackAction('app-open'); await settle();
    expect(requests).toEqual([]);
  });

  it('leaves out the crawl with a screen no monitor has, and no other screen', async () => {
    vi.stubGlobal('screen', { width: 1280, height: 1200 });
    const a = await import('./analytics');
    expect(a.optedOut()).toBe(true);
    a.trackScreen('carriers/en'); await a.startAnalytics({ open: false }); await settle();
    expect(requests).toEqual([]);
    for (const [width, height] of [[1280, 1024], [1280, 800], [1200, 1280], [1920, 1200]]) {
      vi.stubGlobal('screen', { width, height });
      expect(a.optedOut()).toBe(false);
    }
  });

  it.each([null, { ...config, hostname: 'some-other-host.example' }, { ...config, endpoint: 'http://unsafe.example/api/send' }])('fails closed for disabled or mismatched configuration', async (value) => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json(value)));
    const a = await import('./analytics'); a.trackScreen('welcome'); await a.startAnalytics();
    for (let i = 0; i < 100; i++) a.trackAction('search');
    await settle(); expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('tags each event of the app the Microsoft Store installed with that store, and no other', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(display-mode: standalone)' }));
    const a = await import('./analytics');
    a.trackAction('search');
    (await import('./webStore')).rememberStoreLaunch('app-info://platform/microsoft-store');
    a.trackAction('search');
    await a.startAnalytics(); await settle();
    const sent = requests.filter((r) => r.url === config.endpoint).map((r) => JSON.parse(r.init!.body as string).payload.data);
    expect(sent.map(({ platform, store }) => [platform, store])).toEqual([['pwa', 'microsoft'], ['pwa', 'microsoft'], ['pwa', 'microsoft']]);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    a.trackAction('search'); await settle();
    const last = JSON.parse(requests.at(-1)!.init!.body as string).payload.data;
    expect(last).toMatchObject({ platform: 'web' });
    expect(last).not.toHaveProperty('store');
  });

  it('bounds the initialization queue and tolerates failed event sends', async () => {
    const a = await import('./analytics');
    for (let i = 0; i < 100; i++) a.trackAction('search');
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      if (url === '/api/analytics/config') return Response.json(config);
      throw new Error('blocked analytics');
    }));
    await a.startAnalytics(); await settle();
    expect(vi.mocked(fetch).mock.calls.length).toBeLessThanOrEqual(31);
    a.trackAction('parcel-add', 'success'); await settle(); // no rejected promise or app failure
  });
});

describe('where a page load came from', () => {
  const arriveFrom = (referrer: string) => Object.defineProperty(document, 'referrer', { configurable: true, get: () => referrer });
  const payloads = () => requests.filter((r) => r.url === config.endpoint).map((r) => JSON.parse(r.init!.body as string).payload);
  afterEach(() => {
    Reflect.deleteProperty(document, 'referrer');
    document.documentElement.lang = '';
    history.replaceState(null, '', '/');
  });

  it('tells the first view the other site and the campaign, and every event the app’s language', async () => {
    history.replaceState(null, '', '/de?parcel=RR123456785CH&utm_source=newsletter&utm_medium=email&utm_campaign=autumn&utm_content=private#name');
    arriveFrom('https://www.example.org/posts/peek?id=7#comments');
    document.documentElement.lang = 'pt-PT';
    const a = await import('./analytics');
    a.trackAction('search');
    a.trackScreen('front-door');
    a.trackScreen('parcel-link');
    await a.startAnalytics(); await settle();
    const sent = payloads();
    expect(sent.map((payload) => [payload.name ?? 'view', payload.url, payload.referrer])).toEqual([
      ['search', '/welcome', undefined],
      ['view', '/front-door?utm_source=newsletter&utm_medium=email&utm_campaign=autumn', 'https://www.example.org/posts/peek'],
      ['view', '/parcel-link', undefined],
      ['app-open', '/parcel-link', undefined],
    ]);
    expect(sent.map((payload) => payload.data.locale)).toEqual(['pt', 'pt', 'pt', 'pt']);
    for (const request of requests) expect(String(request.init?.body ?? '')).not.toMatch(/RR123456785CH|private|id=7|comments|#name/);
  });

  it.each([
    ['this site', 'https://delivery.example/fr', undefined],
    ['this site under www', 'https://www.delivery.example/', undefined],
    ['no page', '', undefined],
    ['a page that is no site', 'about:blank', undefined],
    ['an Android app', 'android-app://com.google.android.gm/', 'android-app://com.google.android.gm/'],
    ['a search engine', 'https://www.google.com/', 'https://www.google.com/'],
  ])('from %s sends %s', async (_, referrer, sent) => {
    arriveFrom(referrer);
    const a = await import('./analytics');
    a.trackScreen('front-door');
    await a.startAnalytics(); await settle();
    expect(payloads()[0]).toMatchObject({ url: '/front-door' });
    expect(payloads()[0].referrer).toBe(sent);
  });

  it.each([
    ['ChatGPT', '/?utm_source=chatgpt.com', '', 'https://chatgpt.com/'],
    ['Perplexity, by name', '/carriers/en/royal-mail?utm_source=Perplexity', '', 'https://perplexity.ai/'],
    ['ChatGPT, through a page that sent itself', '/?utm_source=chatgpt.com', 'https://www.bing.com/', 'https://www.bing.com/'],
    ['a newsletter', '/?utm_source=newsletter', '', undefined],
    ['a source named like a property of every object', '/?utm_source=constructor', '', undefined],
  ])('names the assistant that sent no referrer: %s', async (_, address, referrer, sent) => {
    history.replaceState(null, '', address);
    arriveFrom(referrer);
    const a = await import('./analytics');
    a.trackScreen('front-door');
    await a.startAnalytics(); await settle();
    expect(payloads()[0].referrer).toBe(sent);
  });

  it('sends the day the page was built as its version, and none from a build that has no day', async () => {
    vi.stubEnv('PEEK_BUILD_DAY', '2026-12-19');
    const a = await import('./analytics');
    a.trackAction('search');
    await a.startAnalytics(); await settle();
    const versions = payloads().map((payload) => payload.data.version);
    expect(versions.length).toBeGreaterThan(0);
    expect(new Set(versions)).toEqual(new Set(['2026-12-19']));
    vi.unstubAllEnvs();
  });

  it('sends no language the page does not declare, or one Peek does not speak', async () => {
    document.documentElement.lang = 'nl';
    const a = await import('./analytics');
    a.trackScreen('front-door');
    await a.startAnalytics(); await settle();
    expect(payloads().map((payload) => payload.data)).toEqual([
      { platform: 'web', mode: 'anonymous' }, { platform: 'web', mode: 'anonymous' },
    ]);
  });
});

describe('action mapping shared with native', () => {
  it('maps every declared API action, excludes polling, and never returns private input', async () => {
    const { apiAnalyticsEvent } = await import('./analytics');
    for (const rule of catalog.operations) {
      const path = rule.path.slice(1, -1).replace('[^/]+', 'private-parcel-id');
      expect(apiAnalyticsEvent(path, rule.method)).toBe(rule.event);
      expect(catalog.actions).toContain(rule.event);
    }
    for (const [action, event] of Object.entries(catalog.friendActions)) {
      expect(apiAnalyticsEvent('/api/friends', 'POST', JSON.stringify({ action, code: 'secret', nickname: 'private' }))).toBe(event);
    }
    expect(apiAnalyticsEvent('/api/friends', 'POST', '{')).toBeUndefined();
    expect(apiAnalyticsEvent('/api/friends', 'POST', '{"action":"__proto__"}')).toBeUndefined();
    expect(apiAnalyticsEvent('/api/friends', 'POST', '{"action":"preview_invite"}')).toBeUndefined();
    expect(apiAnalyticsEvent('/api/packages?includeArchived=true')).toBeUndefined();
    expect(apiAnalyticsEvent('/api/sync/jobs?ids=secret')).toBeUndefined();
    expect(apiAnalyticsEvent('/api/push/devices', 'POST', '{"token":"secret"}')).toBeUndefined();
    // A note is counted by its own events, never as a rename.
    expect(apiAnalyticsEvent('/api/packages/private-parcel-id', 'PATCH', '{"label":"Shoes"}')).toBe('parcel-rename');
    expect(apiAnalyticsEvent('/api/packages/private-parcel-id', 'PATCH', '{"note":"private words"}')).toBeUndefined();
    expect(apiAnalyticsEvent('/api/packages/private-parcel-id', 'PATCH', '{"note":null}')).toBeUndefined();
    expect(apiAnalyticsEvent('/api/packages/private-parcel-id', 'PATCH', '{"remove_email_note":true}')).toBeUndefined();
    expect(apiAnalyticsEvent('/api/packages/private-parcel-id', 'PATCH', '{"note":"kept","remove_email_note":true}')).toBeUndefined();
    // A guest's order signing in brings from the device was counted as the guest kept it.
    expect(apiAnalyticsEvent('/api/orders', 'POST', '{"label":"Shoes"}')).toBe('order-add');
    expect(apiAnalyticsEvent('/api/orders', 'POST', '{"label":"Shoes","from_device":false}')).toBe('order-add');
    expect(apiAnalyticsEvent('/api/orders', 'POST', '{"label":"Shoes","from_device":true}')).toBeUndefined();
    // Nor is the time zone, which the browser gives by itself.
    expect(apiAnalyticsEvent('/api/push/preferences', 'PATCH', '{"timezone":"Asia/Tokyo"}')).toBeUndefined();
    expect(apiAnalyticsEvent('/api/push/preferences', 'PATCH', '{"clock":"12","timezone":"Asia/Tokyo"}')).toBe('notifications-preferences');
  });
});

describe('the counting id', () => {
  let seen: { id: string; platform: string; signedIn: boolean; parcels: number }[];
  let seenInit: RequestInit[];
  let answer: number;
  beforeEach(() => {
    seen = []; seenInit = []; answer = 204;
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (url === '/api/public/seen') {
        seen.push(JSON.parse(init!.body as string)); seenInit.push(init!);
        return new Response(null, { status: answer });
      }
      return Response.json(url === '/api/analytics/config' ? config : { cache: 'session-cache' });
    }));
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const stored = () => JSON.parse(localStorage.getItem('sdt.counting.v1') ?? 'null');

  it('counts the browser once a day, with its id alone', async () => {
    localStorage.setItem('sdt.peek.parcels.v1', JSON.stringify([{ id: 'a' }, { id: 'b' }]));
    const a = await import('./analytics');
    await a.startAnalytics();
    a.trackScreen('front-door', 'anonymous'); await settle();
    a.trackScreen('parcel-link', 'anonymous'); await settle();
    expect(seen).toEqual([{ id: expect.stringMatching(/^[A-Za-z0-9_-]{22}$/), platform: 'web', signedIn: false, parcels: 2 }]);
    expect(seenInit[0]).toMatchObject({ method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer' });
    expect(seenInit[0].headers).toEqual({ 'Content-Type': 'application/json' });
    expect(stored()).toEqual({ id: seen[0].id, made: new Date().toISOString().slice(0, 10), sent: new Date().toISOString().slice(0, 10), signedIn: false });
    // Umami never hears of it.
    expect(JSON.stringify(requests.map((request) => request.init?.body ?? ''))).not.toContain(seen[0].id);

    vi.resetModules();
    const again = await import('./analytics');
    await again.startAnalytics();
    again.trackScreen('front-door', 'anonymous'); await settle();
    expect(seen).toHaveLength(1);
  });

  it('counts it again the same day once the reader signs in, then not when they sign out', async () => {
    const a = await import('./analytics');
    await a.startAnalytics();
    a.trackScreen('front-door', 'anonymous'); await settle();
    a.trackScreen('deliveries', 'account'); await settle();
    a.trackScreen('front-door', 'anonymous'); await settle();
    expect(seen.map(({ signedIn }) => signedIn)).toEqual([false, true]);
    expect(seen[1].id).toBe(seen[0].id);
  });

  it('counts a day whose request failed on the next page load', async () => {
    answer = 503;
    const a = await import('./analytics');
    await a.startAnalytics();
    a.trackScreen('front-door', 'anonymous'); await settle();
    expect(stored().sent).toBeUndefined();
    answer = 204;
    vi.resetModules();
    const again = await import('./analytics');
    await again.startAnalytics();
    again.trackScreen('front-door', 'anonymous'); await settle();
    expect(seen).toHaveLength(2);
    expect(seen[1].id).toBe(seen[0].id);
  });

  it('replaces the id after 13 months', async () => {
    vi.useFakeTimers({ now: new Date('2027-12-19T10:00:00Z'), toFake: ['Date'] });
    localStorage.setItem('sdt.counting.v1', JSON.stringify({ id: 'AAAAAAAAAAAAAAAAAAAAAA', made: '2026-11-19', sent: '2027-12-18', signedIn: false }));
    const a = await import('./analytics');
    await a.startAnalytics();
    a.trackScreen('front-door', 'anonymous'); await settle();
    expect(seen[0].id).not.toBe('AAAAAAAAAAAAAAAAAAAAAA');
    expect(stored().made).toBe('2027-12-19');
  });

  it('keeps an id younger than 13 months', async () => {
    vi.useFakeTimers({ now: new Date('2027-12-18T10:00:00Z'), toFake: ['Date'] });
    localStorage.setItem('sdt.counting.v1', JSON.stringify({ id: 'AAAAAAAAAAAAAAAAAAAAAA', made: '2026-11-19' }));
    const a = await import('./analytics');
    await a.startAnalytics();
    a.trackScreen('front-door', 'anonymous'); await settle();
    expect(seen[0].id).toBe('AAAAAAAAAAAAAAAAAAAAAA');
  });

  it('never counts a demo, or a page that is not the app', async () => {
    const a = await import('./analytics');
    await a.startAnalytics();
    a.trackScreen('deliveries', 'demo'); await settle();
    expect(seen).toHaveLength(0);
    vi.resetModules();
    const guide = await import('./analytics');
    await guide.startAnalytics({ open: false });
    guide.trackScreen('guides/fr', 'anonymous'); await settle();
    expect(seen).toHaveLength(0);
  });

  it('writes back no id deleted while the count was on its way', async () => {
    answer = 204;
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (url === '/api/public/seen') {
        seen.push(JSON.parse(init!.body as string));
        // Another tab's page load, with statistics off, deletes the id.
        localStorage.removeItem('sdt.counting.v1');
        return new Response(null, { status: 204 });
      }
      return Response.json(url === '/api/analytics/config' ? config : { cache: 'session-cache' });
    }));
    const a = await import('./analytics');
    await a.startAnalytics();
    a.trackScreen('front-door', 'anonymous'); await settle();
    expect(seen).toHaveLength(1);
    expect(stored()).toBeNull();
  });

  it('deletes the id in a browser whose reader turned statistics off, or that asks not to be tracked', async () => {
    const a = await import('./analytics');
    await a.startAnalytics();
    a.trackScreen('front-door', 'anonymous'); await settle();
    expect(stored()).not.toBeNull();
    localStorage.setItem('sdt.analytics.enabled', 'false');
    vi.resetModules();
    const off = await import('./analytics');
    await off.startAnalytics();
    expect(stored()).toBeNull();
    off.trackScreen('deliveries', 'account'); await settle();
    expect(seen).toHaveLength(1);

    localStorage.clear();
    localStorage.setItem('sdt.counting.v1', JSON.stringify({ id: 'AAAAAAAAAAAAAAAAAAAAAA', made: '2026-11-19' }));
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { globalPrivacyControl: true }));
    vi.resetModules();
    const declined = await import('./analytics');
    expect(declined.browserDeclinesTracking()).toBe(true);
    await declined.startAnalytics();
    declined.trackScreen('front-door', 'anonymous'); await settle();
    expect(seen).toHaveLength(1);
    expect(stored()).toBeNull();
  });
});
