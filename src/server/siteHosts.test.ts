import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';
import { config, proxy } from '../../proxy';
import { assistantsPath } from '../assistants/paths';
import { carrierPath } from '../carriers/paths';
import { CARRIER_LINKS } from '../generated/carriers';
import { GUIDE_LINKS } from '../generated/guides';
import { guidePath } from '../guides/paths';
import { ADDRESS_LANGUAGES, GUIDE_LANGUAGES, PAGE_LANGUAGE_HEADER, PAGE_ONLY_LANGUAGES, SUPPORTED_LOCALES, type PageOnlyLanguage } from '../lib/locale';
import { SHOP_ACCOUNT_PATH, SHOP_API_PATH, SHOP_CARRIERS_PATH, SHOP_DOCS_PATH } from '../developers/paths';
import { LEGAL_PAGE_PATHS } from '../lib/site';
import { canonicalOrigin, legacyHostRedirect, movedOrigin, requestHost, siteHosts } from './siteHosts';

const moved = { CANONICAL_ORIGIN: 'https://peek.example.test', LEGACY_HOSTS: 'delivery.example.test, old.example.test' } as unknown as NodeJS.ProcessEnv;
const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv;

function redirect(path: string, {
  host = 'delivery.example.test', method = 'GET', headers = {}, environment = moved,
}: { host?: string; method?: string; headers?: Record<string, string>; environment?: NodeJS.ProcessEnv } = {}) {
  const url = new URL(path, 'https://request.invalid');
  return legacyHostRedirect({ method, headers: new Headers({ host, ...headers }), pathname: url.pathname, search: url.search }, environment);
}

describe('siteHosts', () => {
  it('has one host and moves nothing when unset', () => {
    expect(siteHosts(env({}))).toBeNull();
    expect(siteHosts(env({ CANONICAL_ORIGIN: ' ', LEGACY_HOSTS: ' , ' }))).toBeNull();
    expect(redirect('/', { environment: env({}) })).toBeNull();
  });

  it('reads the canonical origin and the hosts that moved there', () => {
    expect(siteHosts(moved)).toEqual({
      canonicalOrigin: 'https://peek.example.test',
      legacyHosts: ['delivery.example.test', 'old.example.test'],
    });
    expect(siteHosts(env({ CANONICAL_ORIGIN: 'https://peek.example.test/', LEGACY_HOSTS: 'Delivery.Example.Test,delivery.example.test' })))
      .toEqual({ canonicalOrigin: 'https://peek.example.test', legacyHosts: ['delivery.example.test'] });
    expect(siteHosts(env({ CANONICAL_ORIGIN: 'https://peek.example.test' }))?.legacyHosts).toEqual([]);
  });

  it('names the canonical origin for the addresses the site writes, and none when unset or malformed', () => {
    expect(canonicalOrigin(moved)).toBe('https://peek.example.test');
    expect(canonicalOrigin(env({ CANONICAL_ORIGIN: 'https://peek.example.test/' }))).toBe('https://peek.example.test');
    expect(canonicalOrigin(env({}))).toBeNull();
    expect(canonicalOrigin(env({ CANONICAL_ORIGIN: 'peek.example.test' }))).toBeNull();
  });

  it.each([
    [{ LEGACY_HOSTS: 'delivery.example.test' }, /needs CANONICAL_ORIGIN/],
    [{ CANONICAL_ORIGIN: 'peek.example.test' }, /HTTP\(S\) origin/],
    [{ CANONICAL_ORIGIN: 'ftp://peek.example.test' }, /HTTP\(S\) origin/],
    [{ CANONICAL_ORIGIN: 'https://peek.example.test/app' }, /HTTP\(S\) origin/],
    [{ CANONICAL_ORIGIN: 'https://peek.example.test?x=1' }, /HTTP\(S\) origin/],
    [{ CANONICAL_ORIGIN: 'https://user:secret@peek.example.test' }, /HTTP\(S\) origin/],
    [{ CANONICAL_ORIGIN: 'https://peek.example.test', LEGACY_HOSTS: 'https://delivery.example.test' }, /hostnames/],
    [{ CANONICAL_ORIGIN: 'https://peek.example.test', LEGACY_HOSTS: 'delivery.example.test:8443' }, /hostnames/],
    [{ CANONICAL_ORIGIN: 'https://peek.example.test', LEGACY_HOSTS: 'delivery.example.test/path' }, /hostnames/],
    [{ CANONICAL_ORIGIN: 'https://peek.example.test', LEGACY_HOSTS: '*.example.test' }, /hostnames/],
    [{ CANONICAL_ORIGIN: 'https://peek.example.test', LEGACY_HOSTS: 'delivery.example.test,PEEK.example.test' }, /must not name the host/],
  ])('rejects a malformed setting without echoing it: %j', (values, message) => {
    expect(() => siteHosts(env(values))).toThrow(message);
    try { siteHosts(env(values)); } catch (error) { expect((error as Error).message).not.toMatch(/secret/); }
    // A request is never redirected by a setting the startup check refuses.
    expect(redirect('/', { environment: env(values) })).toBeNull();
  });
});

describe('requestHost', () => {
  it('prefers Host, then the forwarded host, and takes the first value of a list', () => {
    expect(requestHost(new Headers({ host: 'a.example.test', 'x-forwarded-host': 'b.example.test' }))).toBe('a.example.test');
    expect(requestHost(new Headers({ 'x-forwarded-host': 'b.example.test, c.example.test' }))).toBe('b.example.test');
    expect(requestHost(new Headers())).toBeNull();
    expect(requestHost(new Headers({ host: 'a'.repeat(254) }))).toBeNull();
  });

  it('does not let a forwarded host stand in for the one the proxy passed on', () => {
    expect(movedOrigin(new Headers({ host: 'peek.example.test', 'x-forwarded-host': 'delivery.example.test' }), moved)).toBeNull();
    expect(movedOrigin(new Headers({ 'x-forwarded-host': 'delivery.example.test' }), moved)).toBe('https://peek.example.test');
  });
});

describe('legacyHostRedirect', () => {
  it.each([
    ['/', 'https://peek.example.test/'],
    ['/?parcel=abc&view=friends', 'https://peek.example.test/?parcel=abc&view=friends'],
    ['/p/k7Qm2xW9bTfR', 'https://peek.example.test/p/k7Qm2xW9bTfR'],
    ['/p/k7Qm2xW9bTfR?utm_source=chat', 'https://peek.example.test/p/k7Qm2xW9bTfR?utm_source=chat'],
    ['/i/Ab7kP2mQ9xR4tY6n', 'https://peek.example.test/i/Ab7kP2mQ9xR4tY6n'],
    ['/invite?preview=' + 'a'.repeat(64), 'https://peek.example.test/invite?preview=' + 'a'.repeat(64)],
    ['/invite', 'https://peek.example.test/invite'],
    ['/demo', 'https://peek.example.test/demo'],
    ['/home', 'https://peek.example.test/home'],
    ['/de', 'https://peek.example.test/de'],
    ['/pl?utm_source=chat', 'https://peek.example.test/pl?utm_source=chat'],
    ['/privacy.html', 'https://peek.example.test/privacy.html'],
    ['/support.html', 'https://peek.example.test/support.html'],
    ['/apiary', 'https://peek.example.test/apiary'],
  ])('sends the page %s to the same address on the canonical origin', (path, target) => {
    expect(redirect(path)).toBe(target);
    expect(redirect(path, { method: 'HEAD' })).toBe(target);
    expect(redirect(path, { headers: { 'sec-fetch-mode': 'navigate', 'sec-fetch-dest': 'document' } })).toBe(target);
    expect(redirect(path, { host: 'old.example.test' })).toBe(target);
  });

  it.each([
    '/api/packages', '/api/public/parcels/k7Qm2xW9bTfR', '/api/friends/invite-image?preview=abc', '/api',
    '/health', '/health/live',
    '/_next/static/chunks/main-app-0123.js', '/_next/image?url=%2Fog.png', '/icons/icon-192.png', '/fonts/gelasio/regular.woff2',
    '/favicon.ico', '/robots.txt', '/llms.txt', '/sitemap.xml', '/0123456789abcdef0123456789abcdef.txt', '/privacy.css', '/theme.css',
    '/sw.js', '/push-sw.js', '/manifest.webmanifest', '/de/manifest.webmanifest',
    '/.well-known/apple-app-site-association', '/.well-known/assetlinks.json',
    '/auth-emails/magic-link.html', '/og.png', '/og.png?v=73229339', '/og.svg',
    '/share-target', '/share-target/draft/00000000-0000-4000-8000-000000000001',
  ])('leaves %s on the host it was asked from', (path) => {
    expect(redirect(path)).toBeNull();
    expect(redirect(path, { headers: { 'sec-fetch-mode': 'navigate' } })).toBeNull();
  });

  it('moves only someone opening a page: the service worker still fetches its app shell from the legacy host', () => {
    for (const mode of ['cors', 'same-origin', 'no-cors', 'websocket']) {
      expect(redirect('/', { headers: { 'sec-fetch-mode': mode } })).toBeNull();
      expect(redirect('/~offline', { headers: { 'sec-fetch-mode': mode } })).toBeNull();
    }
    expect(redirect('/~offline')).toBe('https://peek.example.test/~offline');
  });

  it.each(['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'])('never redirects %s', (method) => {
    expect(redirect('/', { method })).toBeNull();
    expect(redirect('/share-target', { method })).toBeNull();
  });

  it('answers the canonical host and hosts it does not know as before', () => {
    for (const host of ['peek.example.test', 'peek.example.test:443', 'localhost:3000', '127.0.0.1:3000', '[::1]:3000',
      'delivery.example.test.evil.example', 'evil.example', 'xdelivery.example.test', 'internal']) {
      expect(redirect('/', { host })).toBeNull();
      expect(redirect('/p/k7Qm2xW9bTfR', { host })).toBeNull();
    }
  });

  it('recognises a legacy host whatever its case, port or trailing dot', () => {
    for (const host of ['DELIVERY.example.test', 'delivery.example.test:443', 'delivery.example.test.', 'delivery.example.test, peek.example.test']) {
      expect(redirect('/i/Ab7kP2mQ9xR4tY6n', { host })).toBe('https://peek.example.test/i/Ab7kP2mQ9xR4tY6n');
    }
  });

  it('takes the target origin from the setting alone, whatever the request says', () => {
    const hostile = { 'x-forwarded-host': 'evil.example', 'x-forwarded-proto': 'http', origin: 'https://evil.example', referer: 'https://evil.example/' };
    expect(redirect('/?next=https://evil.example', { headers: hostile })).toBe('https://peek.example.test/?next=https://evil.example');
    for (const pathname of ['//evil.example/x', '/\\evil.example', '/%2F%2Fevil.example', '/@evil.example', '/https://evil.example']) {
      const target = legacyHostRedirect({ method: 'GET', headers: new Headers({ host: 'delivery.example.test' }), pathname, search: '' }, moved);
      expect(new URL(target!).origin).toBe('https://peek.example.test');
    }
    expect(legacyHostRedirect({ method: 'GET', headers: new Headers({ host: 'delivery.example.test' }), pathname: 'evil.example', search: '' }, moved)).toBeNull();
  });
});

describe('the page proxy', () => {
  const page = (url: string, init?: ConstructorParameters<typeof NextRequest>[1]) => proxy(new NextRequest(url, init));
  // As on Peek's own site, which serves its guides and carriers' pages, its documents and `/app`.
  beforeEach(stubPeekEnv);
  afterEach(() => { vi.unstubAllEnvs(); });

  it('answers every guides and carriers address with the 404 page on a site that serves none', () => {
    vi.stubEnv('GUIDE_PAGES', '');
    const answer = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } });
    const paths = [
      // A guide named by its id, as the apps link one, is not led on to its page either.
      ...GUIDE_LANGUAGES.flatMap((locale) => [guidePath(locale), ...GUIDE_LINKS[locale].slice(0, 2).flatMap(({ id, slug }) => [guidePath(locale, slug), guidePath(locale, id)])]),
      ...SUPPORTED_LOCALES.map((locale) => carrierPath(locale)),
      ...Object.keys(CARRIER_LINKS).flatMap((language) => CARRIER_LINKS[language as keyof typeof CARRIER_LINKS].slice(0, 1).map(({ slug }) => carrierPath(language as PageOnlyLanguage, slug))),
    ];
    for (const path of paths) {
      const response = answer(path);
      expect(response.status, path).toBe(200);
      expect(response.headers.get('x-middleware-rewrite'), path).toBe('https://peek.example.test/_not-found');
      expect(response.headers.get('cache-control'), path).toBe('private, no-store');
    }
    for (const path of ['/', '/de', '/guidesmore', '/carriersmore', '/app']) expect(answer(path).headers.get('x-middleware-rewrite'), path).toBeNull();
  });

  it("answers the operator's documents and /app with the 404 page on a site that serves neither", () => {
    const rewrite = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } }).headers.get('x-middleware-rewrite');
    const paths = [...LEGAL_PAGE_PATHS, '/app'];
    for (const path of paths) {
      expect(rewrite(path), path).toBeNull();
      expect(unstable_doesMiddlewareMatch({ config, url: path }), path).toBe(true);
    }
    vi.stubEnv('LEGAL_PAGES', '');
    vi.stubEnv('APP_STORE_ID', '');
    for (const path of paths) expect(rewrite(path), path).toBe('https://peek.example.test/_not-found');
    for (const path of ['/', '/privacy', '/apps']) expect(rewrite(path), path).toBeNull();
  });

  it('answers the pages on the tracking API for shops with the 404 page unless the site says who may use it', () => {
    const rewrite = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } }).headers.get('x-middleware-rewrite');
    const paths = [SHOP_API_PATH, SHOP_DOCS_PATH, SHOP_CARRIERS_PATH, SHOP_ACCOUNT_PATH, `${SHOP_ACCOUNT_PATH}/parcels/pcl_0000000000000000000001`];
    for (const mode of ['', 'off', 'on', 'true']) {
      vi.stubEnv('PEEK_SHOP_API', mode);
      for (const path of paths) expect(rewrite(path), `${path} ${mode}`).toBe('https://peek.example.test/_not-found');
    }
    for (const mode of ['invited', 'open']) {
      vi.stubEnv('PEEK_SHOP_API', mode);
      for (const path of paths) expect(rewrite(path), `${path} ${mode}`).toBeNull();
    }
    for (const path of paths) expect(unstable_doesMiddlewareMatch({ config, url: path }), path).toBe(true);
  });

  it('never lets a parcel’s page, which is sent with its status, be stored, and answers no fetch ahead of a visit', () => {
    const path = '/p/k7Qm2xHd9RtW';
    expect(page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } }).headers.get('cache-control')).toBe('private, no-store');
    expect(unstable_doesMiddlewareMatch({ config, url: path })).toBe(true);
    // Without the proxy's headers such a page is sent without the card (openedParcel.ts).
    for (const ahead of [{ 'next-router-prefetch': '1' }, { purpose: 'prefetch' }]) expect(unstable_doesMiddlewareMatch({ config, url: path, headers: ahead })).toBe(false);
  });

  it('answers `/track/<text>` with the 404 page where the text is no number’s', () => {
    const rewrite = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } }).headers.get('x-middleware-rewrite');
    for (const path of ['/track', '/track/TEST0001', '/track/0123%204567%208901']) expect(rewrite(path), path).toBeNull();
    for (const path of ['/track/hello', '/track/%3Cnumber%3E', '/track/TEST0001/map']) expect(rewrite(path), path).toBe('https://peek.example.test/_not-found');
    expect(unstable_doesMiddlewareMatch({ config, url: '/track/hello' })).toBe(true);
  });

  it('answers a number in a guessed address as `/track/<number>`, its campaign kept', () => {
    const rewrite = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } }).headers.get('x-middleware-rewrite');
    for (const [path, answered] of [
      ['/zh/track/TEST0001', '/track/TEST0001'],
      ['/pt-br/tracking/0123%204567%208901?utm_source=chatgpt.com', '/track/0123%204567%208901?utm_source=chatgpt.com'],
      ['/tracking/TEST0001', '/track/TEST0001'],
    ] as const) expect(rewrite(path), path).toBe(`https://peek.example.test${answered}`);
    for (const path of ['/zh/track/hello', '/zh/track', '/tracking']) expect(rewrite(path), path).toBeNull();
    expect(unstable_doesMiddlewareMatch({ config, url: '/zh/track/TEST0001' })).toBe(true);
  });

  it('sends an iPhone from `/app` to the App Store where the site holds no version back, and leaves it to the page where it does', () => {
    const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1';
    const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36';
    const scan = (userAgent: string) => page('https://peek.example.test/app?utm_source=landing-qr', { headers: { host: 'peek.example.test', 'user-agent': userAgent } });
    vi.stubEnv('APP_STORE_HELD_BACK', '');
    expect([scan(IPHONE).status, scan(IPHONE).headers.get('location')]).toEqual([302, 'https://apps.apple.com/app/apple-store/id6823615370?pt=129628155&ct=web-qr&mt=8']);
    // Only the page knows the App Store's live version.
    vi.stubEnv('APP_STORE_HELD_BACK', '1.1.20');
    const left = scan(IPHONE);
    expect([left.status, left.headers.get('location'), left.headers.get('x-middleware-rewrite')]).toEqual([200, null, null]);
    expect(left.headers.get('cache-control')).toBe('private, no-store');
    expect([scan(ANDROID).status, scan(ANDROID).headers.get('location')]).toEqual([302, 'https://peek.example.test/android?utm_source=landing-qr']);
  });

  it('answers a page on a legacy host with a permanent redirect that nothing stores', () => {
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example.test');
    vi.stubEnv('LEGACY_HOSTS', 'delivery.example.test');
    const response = page('https://delivery.example.test/i/Ab7kP2mQ9xR4tY6n?utm_source=chat', { headers: { host: 'delivery.example.test' } });
    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toBe('https://peek.example.test/i/Ab7kP2mQ9xR4tY6n?utm_source=chat');
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(response.headers.get('content-security-policy')).toBeNull();
  });

  it('renders the page everywhere else, and for the legacy host’s own service worker', () => {
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example.test');
    vi.stubEnv('LEGACY_HOSTS', 'delivery.example.test');
    for (const response of [
      page('https://peek.example.test/', { headers: { host: 'peek.example.test' } }),
      page('https://delivery.example.test/', { headers: { host: 'delivery.example.test', 'sec-fetch-mode': 'cors' } }),
      page('https://delivery.example.test/share-target', { method: 'POST', headers: { host: 'delivery.example.test' } }),
    ]) {
      expect(response.status).toBe(200);
      expect(response.headers.get('location')).toBeNull();
      expect(response.headers.get('content-security-policy')).toContain("default-src 'self'");
    }
  });

  it('renders a language address as if its language had been chosen, without writing the browser’s cookie', () => {
    // What the page will read, as the proxy hands it on.
    const cookieRead = (response: Response) => response.headers.get('x-middleware-request-cookie');
    for (const language of ADDRESS_LANGUAGES) {
      const response = page(`https://peek.example.test/${language}`, { headers: { host: 'peek.example.test', cookie: 'sdt.locale=en; other=1', 'accept-language': 'en-GB' } });
      expect(response.status).toBe(200);
      expect(cookieRead(response)).toBe(`sdt.locale=${language}; other=1`);
      expect(response.headers.get('set-cookie')).toBeNull();
      expect(response.headers.get('content-security-policy')).toContain("default-src 'self'");
    }
    expect(cookieRead(page('https://peek.example.test/de', { headers: { host: 'peek.example.test' } }))).toBe('sdt.locale=de');
    // Every other address reads the browser's own choice, untouched.
    for (const path of ['/', '/home', '/en', '/xx', '/de/more', '/demo', '/p/k7Qm2xW9bTfR', '/en/guides', '/xx/guides', '/guidesmore', '/en/carriers', '/xx/carriers', '/carriersmore', '/api/carriers']) {
      expect(cookieRead(page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test', cookie: 'sdt.locale=fr' } })), path).toBe('sdt.locale=fr');
      expect(cookieRead(page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } })), path).toBeNull();
    }
  });

  it('renders the guides in their address’s language, whatever the browser sent', () => {
    const cookieRead = (response: Response) => response.headers.get('x-middleware-request-cookie');
    for (const locale of GUIDE_LANGUAGES) {
      const other = locale === 'de' ? 'fr' : 'de';
      for (const path of [guidePath(locale), guidePath(locale, GUIDE_LINKS[locale][0].slug)]) {
        const response = page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test', cookie: `sdt.locale=${other}; other=1`, 'accept-language': other } });
        expect(response.status, path).toBe(200);
        expect(cookieRead(response), path).toBe(`sdt.locale=${locale}; other=1`);
        expect(response.headers.get('set-cookie'), path).toBeNull();
        expect(cookieRead(page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } })), path).toBe(`sdt.locale=${locale}`);
      }
    }
  });

  it('renders the carriers’ pages in their address’s language, whatever the browser sent', () => {
    const cookieRead = (response: Response) => response.headers.get('x-middleware-request-cookie');
    for (const locale of SUPPORTED_LOCALES) {
      const other = locale === 'de' ? 'fr' : 'de';
      for (const path of [carrierPath(locale), ...CARRIER_LINKS[locale].slice(0, 1).map(({ slug }) => carrierPath(locale, slug))]) {
        const response = page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test', cookie: `sdt.locale=${other}; other=1`, 'accept-language': other } });
        expect(response.status, path).toBe(200);
        expect(cookieRead(response), path).toBe(`sdt.locale=${locale}; other=1`);
        expect(response.headers.get('set-cookie'), path).toBeNull();
      }
    }
  });

  it('answers an address below a language’s carriers that names no carrier written in it with the 404 page, in that language', () => {
    const rewrite = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test', cookie: 'sdt.locale=de' } });
    for (const locale of SUPPORTED_LOCALES) {
      const own = CARRIER_LINKS[locale].map(({ slug }) => slug);
      // A made-up carrier, and below a carrier's page.
      const missing = ['no-such-carrier', ...own.slice(0, 1).flatMap((slug) => [slug.toUpperCase(), `${slug}/more`])];
      for (const path of missing.map((slug) => carrierPath(locale, slug))) {
        const response = rewrite(path);
        expect(response.headers.get('x-middleware-rewrite'), path).toBe('https://peek.example.test/_not-found');
        expect(response.headers.get('x-middleware-request-cookie'), path).toBe(`sdt.locale=${locale}`);
        expect(response.headers.get('cache-control'), path).toBe('private, no-store');
      }
      for (const path of [carrierPath(locale), ...own.map((slug) => carrierPath(locale, slug))]) expect(rewrite(path).headers.get('x-middleware-rewrite'), path).toBeNull();
    }
    for (const path of ['/en/carriers/x', '/carriersmore', '/api/carriers']) expect(rewrite(path).headers.get('x-middleware-rewrite'), path).toBeNull();
  });

  it('leads a carrier named by its id or another language’s slug, permanently, to its page in the address’s language, else in English', () => {
    const answer = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } });
    for (const locale of SUPPORTED_LOCALES) {
      for (const other of SUPPORTED_LOCALES.filter((language) => language !== locale)) {
        for (const link of CARRIER_LINKS[other].filter(({ slug }) => !CARRIER_LINKS[locale].some((own) => own.slug === slug)).slice(0, 3)) {
          const own = CARRIER_LINKS[locale].find(({ id }) => id === link.id);
          const destination = own ? carrierPath(locale, own.slug) : carrierPath('en', CARRIER_LINKS.en.find(({ id }) => id === link.id)!.slug);
          for (const path of [carrierPath(locale, link.slug), carrierPath(locale, link.id)].filter((path) => path !== destination)) {
            const response = answer(path);
            expect(response.status, path).toBe(308);
            expect(response.headers.get('location'), path).toBe(`https://peek.example.test${destination}`);
          }
        }
      }
    }
  });

  it('renders a carrier’s page in a language with pages alone in English around its text, and any other address there as the 404 page', () => {
    const answer = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test', cookie: 'sdt.locale=de; other=1', 'accept-language': 'de' } });
    for (const language of Object.keys(PAGE_ONLY_LANGUAGES) as PageOnlyLanguage[]) {
      const own = CARRIER_LINKS[language].map(({ slug }) => carrierPath(language, slug));
      // It has no carriers' own page.
      for (const path of [carrierPath(language), carrierPath(language, 'no-such-carrier')]) {
        const response = answer(path);
        expect(response.headers.get('x-middleware-rewrite'), path).toBe('https://peek.example.test/_not-found');
        expect(response.headers.get('x-middleware-request-cookie'), path).toBe('sdt.locale=en; other=1');
        expect(response.headers.get('set-cookie'), path).toBeNull();
      }
      for (const path of own) {
        const response = answer(path);
        expect(response.headers.get('x-middleware-rewrite'), path).toBeNull();
        expect(response.headers.get('x-middleware-request-cookie'), path).toBe('sdt.locale=en; other=1');
      }
    }
  });

  it('names the language of a carrier’s page in a language with pages alone to the page, and passes on no other', () => {
    // What the page will read, and what it will not: a header left out of the list is taken off the request.
    const named = (response: Response) => response.headers.get(`x-middleware-request-${PAGE_LANGUAGE_HEADER}`);
    const passed = (response: Response) => response.headers.get('x-middleware-override-headers')!.split(',').includes(PAGE_LANGUAGE_HEADER);
    const answer = (path: string, headers: Record<string, string> = {}) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test', ...headers } });
    for (const language of Object.keys(PAGE_ONLY_LANGUAGES) as PageOnlyLanguage[]) {
      for (const { slug } of CARRIER_LINKS[language]) {
        // Its own, whatever a client sent.
        expect(named(answer(carrierPath(language, slug), { [PAGE_LANGUAGE_HEADER]: 'de' })), slug).toBe(language);
      }
      expect(passed(answer(carrierPath(language, 'no-such-carrier'), { [PAGE_LANGUAGE_HEADER]: language }))).toBe(false);
    }
    for (const path of ['/', '/de', '/carriers', `/carriers/${CARRIER_LINKS.en[0].slug}`, guidePath('en'), '/de/carriers/no-such-carrier']) {
      const response = answer(path, { [PAGE_LANGUAGE_HEADER]: 'fi' });
      expect(named(response), path).toBeNull();
      expect(passed(response), path).toBe(false);
    }
  });

  it('answers an address below a language’s guides that names none of them with the 404 page, in that language', () => {
    const rewrite = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test', cookie: 'sdt.locale=de' } });
    for (const locale of GUIDE_LANGUAGES) {
      const [{ slug }] = GUIDE_LINKS[locale];
      for (const path of [guidePath(locale, 'no-such-guide'), guidePath(locale, slug.toUpperCase()), guidePath(locale, `${slug}/more`)]) {
        const response = rewrite(path);
        expect(response.headers.get('x-middleware-rewrite'), path).toBe('https://peek.example.test/_not-found');
        expect(response.headers.get('x-middleware-request-cookie'), path).toBe(`sdt.locale=${locale}`);
        expect(response.headers.get('content-security-policy'), path).toContain("default-src 'self'");
        expect(response.headers.get('cache-control'), path).toBe('private, no-store');
      }
      for (const path of [guidePath(locale), guidePath(locale, slug)]) expect(rewrite(path).headers.get('x-middleware-rewrite'), path).toBeNull();
    }
    for (const path of ['/', '/de', '/xx', '/en/guides/x', '/guidesmore']) expect(rewrite(path).headers.get('x-middleware-rewrite'), path).toBeNull();
  });

  it('renders the page on connecting an assistant in its address’s language, and as the 404 page where none can connect', () => {
    const answer = (path: string) => page(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test', cookie: 'sdt.locale=de; other=1' } });
    const cookieRead = (response: Response) => response.headers.get('x-middleware-request-cookie');
    const rewritten = (response: Response) => response.headers.get('x-middleware-rewrite');
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example.test');
    for (const locale of SUPPORTED_LOCALES) {
      const response = answer(assistantsPath(locale));
      expect(rewritten(response), locale).toBeNull();
      expect(cookieRead(response), locale).toBe(`sdt.locale=${locale}; other=1`);
      expect(response.headers.get('set-cookie'), locale).toBeNull();
    }
    // Neither an English address with a prefix, nor anything below the page, is the page.
    for (const path of ['/en/assistants', '/assistants/claude', '/xx/assistants']) expect(cookieRead(answer(path)), path).toBe('sdt.locale=de; other=1');
    vi.stubEnv('ASSISTANTS', 'off');
    for (const locale of SUPPORTED_LOCALES) {
      const response = answer(assistantsPath(locale));
      expect(rewritten(response), locale).toBe('https://peek.example.test/_not-found');
      expect(cookieRead(response), locale).toBe(`sdt.locale=${locale}; other=1`);
      expect(response.headers.get('cache-control'), locale).toBe('private, no-store');
    }
    expect(rewritten(answer('/de'))).toBeNull();
  });

  it('always answers a language address, the guides and the carriers’ pages itself, a prefetch too', () => {
    const [pages, languages] = config.matcher;
    expect(pages.missing).toHaveLength(2);
    expect(languages).toEqual({ source: `/:language(${ADDRESS_LANGUAGES.join('|')})` });
    const matches = (url: string, headers = {}) => unstable_doesMiddlewareMatch({ config, url, headers });
    const prefetch = { 'next-router-prefetch': '1', rsc: '1' };
    for (const locale of ADDRESS_LANGUAGES) expect(matches(`/${locale}`, prefetch), locale).toBe(true);
    const guides = GUIDE_LANGUAGES.flatMap((locale) => [guidePath(locale), guidePath(locale, GUIDE_LINKS[locale][0].slug), guidePath(locale, 'no-such-guide')]);
    const carriers = SUPPORTED_LOCALES.flatMap((locale) => [carrierPath(locale), carrierPath(locale, 'no-such-carrier')]);
    for (const path of [...guides, ...carriers, ...SUPPORTED_LOCALES.map(assistantsPath)]) {
      expect(matches(path), path).toBe(true);
      expect(matches(path, prefetch), path).toBe(true);
      expect(matches(path, { purpose: 'prefetch' }), path).toBe(true);
    }
    // The languages with pages alone, written out in the matcher, are the app's.
    expect(config.matcher).toContainEqual({ source: `/:language(${Object.keys(PAGE_ONLY_LANGUAGES).join('|')})/carriers/:path*` });
    for (const language of Object.keys(PAGE_ONLY_LANGUAGES) as PageOnlyLanguage[]) expect(matches(carrierPath(language, 'a-page'), prefetch), language).toBe(true);
    // Other pages are not answered for a prefetch, which renders nothing the proxy needs to set.
    expect(matches('/xx/carriers/a-page', prefetch)).toBe(false);
    expect(matches('/demo', prefetch)).toBe(false);
    expect(matches('/demo')).toBe(true);
  });

  it('sends a language address on a legacy host to the same address on the canonical one', () => {
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example.test');
    vi.stubEnv('LEGACY_HOSTS', 'delivery.example.test');
    const response = page('https://delivery.example.test/de', { headers: { host: 'delivery.example.test' } });
    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toBe('https://peek.example.test/de');
  });

  it('redirects nothing without the settings', () => {
    vi.stubEnv('CANONICAL_ORIGIN', '');
    vi.stubEnv('LEGACY_HOSTS', '');
    const response = page('https://delivery.example.test/', { headers: { host: 'delivery.example.test' } });
    expect(response.status).toBe(200);
    expect(response.headers.get('location')).toBeNull();
  });
});
