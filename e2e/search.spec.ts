import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { CARRIER_LOCALES } from '../src/generated/carriers';
import { ADDRESS_LANGUAGES, documentLanguage, GUIDE_LANGUAGES, hrefLanguage, PAGE_ONLY_LANGUAGES, type PageLanguage } from '../src/lib/locale';

// What a search engine or a link preview gets: the first answer of the server, before any script runs.
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  errors.set(page, []);
  page.on('pageerror', (error) => errors.get(page)!.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.get(page)!.push(message.text()); });
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

/** A page as a crawler asks for it: no cookie, and no language unless one is given. */
async function firstByte(request: APIRequestContext, address: string, headers: Record<string, string> = {}) {
  const response = await request.get(address, { headers, maxRedirects: 0 });
  return { response, html: await response.text() };
}
/** Runs `check` on every item, a few at a time. */
async function fewAtATime<T>(items: readonly T[], check: (item: T) => Promise<void>, at = 6) {
  let next = 0;
  await Promise.all(Array.from({ length: at }, async () => { while (next < items.length) await check(items[next++]); }));
}
const tag = (html: string, pattern: RegExp) => pattern.exec(html)?.[1]?.replaceAll('&amp;', '&') ?? null;
const languages = ADDRESS_LANGUAGES;
/** The languages besides English the guides are written in. */
const guideLanguages = GUIDE_LANGUAGES.filter((language) => language !== 'en');
const questions: Record<string, string> = {
  de: 'Wo ist mein Paket?', fr: 'Où est mon colis\u202f?', it: 'Dov’è il mio pacco?',
  es: '¿Dónde está mi paquete?', pt: 'Onde está a minha encomenda?', 'pt-br': 'Cadê minha encomenda?', pl: 'Gdzie jest moja paczka?',
  ru: 'Где моя посылка?', zh: '我的包裹到哪儿了？', uk: 'Де моя посилка?',
};
/** What Peek is, as each language's title ends. */
const taglines: Record<string, string> = {
  en: 'Universal Package & Parcel Tracker', de: 'Universelle Paketverfolgung', fr: 'Suivi de colis universel', it: 'Tracciamento pacchi universale',
  es: 'Seguimiento universal de paquetes', pt: 'Seguimento universal de encomendas', 'pt-br': 'Rastreamento universal de encomendas',
  pl: 'Uniwersalne śledzenie przesyłek', ru: 'Универсальный трекер посылок и отправлений', zh: '一站式快递包裹跟踪',
  uk: 'Універсальний трекер посилок і відправлень',
};
/** The landing's title in a language: the question it answers, then what Peek is. Chinese sets no space between two sentences. */
const titleIn = (language: string) =>
  `Peek — ${language === 'en' ? 'Where’s my parcel?' : questions[language]}${language === 'zh' ? '' : ' '}${taglines[language]}`;
/** The landing in every language as its addresses name them: each language's address, and `/` for a reader of none. */
const everyLanguage = (origin: string, root = `${origin}/`) => [
  ['en', root], ...languages.map((language) => [hrefLanguage(language), `${origin}/${language}`]), ['x-default', root],
];
const alternatesOf = (html: string) => [...html.matchAll(/<link rel="alternate" hrefLang="([^"]*)" href="([^"]*)"/g)].map(([, language, address]) => [language, address]);
const robotsOf = (html: string) => tag(html, /<meta name="robots" content="([^"]*)"/);
const canonicalOf = (html: string) => tag(html, /<link rel="canonical" href="([^"]*)"/);
const structuredDataOf = (html: string) => tag(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/);

test('robots.txt lets everything be fetched and names the sitemap by its whole address', async ({ request, baseURL }) => {
  const response = await request.get('/robots.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  const lines = (await response.text()).split('\n').map((line) => line.trim()).filter(Boolean);
  expect(lines).toEqual(['User-Agent: *', 'Allow: /', `Sitemap: ${baseURL}/sitemap.xml`]);
});

test('sitemap.xml lists the landing, the guides, the carriers’ pages and the page on connecting an assistant in every language, the privacy notice, the terms, the help page and the accessibility page, dating only the guides and the carriers’ pages', async ({ request, baseURL }) => {
  test.skip(test.info().project.name !== 'desktop-chromium', 'The server answers the same whatever the browser.');
  // Hundreds of pages, each drawn when it is asked for.
  test.setTimeout(120_000);
  const response = await request.get('/sitemap.xml');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/xml');
  const xml = await response.text();
  const addresses = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
  const landings = [`${baseURL}/`, ...languages.map((language) => `${baseURL}/${language}`)];
  expect(addresses.slice(0, landings.length)).toEqual(landings);
  // At the end, the static documents.
  const documents = ['/privacy.html', '/terms.html', '/support.html', '/accessibility.html'].map((path) => `${baseURL}${path}`);
  expect(addresses.slice(-documents.length)).toEqual(documents);
  // Before them, the page on connecting an assistant in every language: metadata.test.ts holds what each entry names.
  const assistants = [`${baseURL}/assistants`, ...languages.map((language) => `${baseURL}/${language}/assistants`)];
  const after = assistants.length + documents.length;
  expect(addresses.slice(-after, -documents.length)).toEqual(assistants);
  // Between the landings and those, the guides: their own page in every language, then each guide in every language.
  const under = (section: string) => (address: string) => new RegExp(`^(?:/(?:${languages.join('|')}))?/${section}(?:/[a-z0-9-]+)?$`).test(new URL(address).pathname);
  const guides = addresses.slice(landings.length, -after).filter(under('guides'));
  expect(guides.slice(0, GUIDE_LANGUAGES.length)).toEqual([`${baseURL}/guides`, ...guideLanguages.map((language) => `${baseURL}/${language}/guides`)]);
  expect(guides.length % GUIDE_LANGUAGES.length).toBe(0);
  // Then the carriers' pages: their own page in every language a carrier's page is written in, then each carrier's page
  // in each of its languages. A language with none yet leaves its empty list out.
  const carriers = addresses.slice(landings.length + guides.length, -after);
  const carrierLanguages = CARRIER_LOCALES.filter((language) => language !== 'en');
  const hubCount = carrierLanguages.length + 1;
  expect(carriers.slice(0, hubCount)).toEqual([`${baseURL}/carriers`, ...carrierLanguages.map((language) => `${baseURL}/${language}/carriers`)]);
  expect(carriers.length).toBeGreaterThan(hubCount);
  // A carrier's page can also be written in a language with pages alone, which has no carriers' page of its own.
  const pageOnly = Object.keys(PAGE_ONLY_LANGUAGES);
  const written = (address: string) => new RegExp(`^/(?:${pageOnly.join('|')})/carriers/[a-z0-9-]+$`).test(new URL(address).pathname);
  for (const address of carriers) expect(under('carriers')(address) || written(address), address).toBe(true);
  const entries = xml.split('<url>').slice(1);
  const alternates = (entry: string) => [...entry.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]*)" href="([^"]*)" \/>/g)].map(([, language, address]) => [language, address]);
  // Each landing names all of them, itself included, and claims no date nobody recorded.
  for (const entry of entries.slice(0, landings.length)) {
    expect(alternates(entry)).toEqual(everyLanguage(baseURL!));
    expect(entry).not.toContain('<lastmod>');
  }
  // Each guides page names itself in every language, and English for a reader of none, dated by the day it was checked.
  for (const entry of entries.slice(landings.length, landings.length + guides.length)) {
    const named = Object.fromEntries(alternates(entry));
    expect(Object.keys(named)).toEqual(['en', ...guideLanguages, 'x-default']);
    expect(named['x-default']).toBe(named.en);
    expect(Object.values(named)).toContain(/<loc>([^<]*)<\/loc>/.exec(entry)![1]);
    expect(entry).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  }
  // The carriers' own page names every language it is in, dated by its newest carrier's page; a carrier's page names only
  // the languages it is written in, English first and for a reader of none, dated by the day it was checked.
  const [hubs, pages] = [entries.slice(landings.length + guides.length, landings.length + guides.length + hubCount), entries.slice(landings.length + guides.length + hubCount, -after)];
  hubs.forEach((entry, at) => {
    expect(Object.keys(Object.fromEntries(alternates(entry)))).toEqual(['en', ...carrierLanguages.map(hrefLanguage), 'x-default']);
    const own = new URL(carriers[at]).pathname;
    expect(entry.includes('<lastmod>'), own).toBe(carriers.slice(hubCount).some((address) => new URL(address).pathname.startsWith(`${own}/`)));
  });
  for (const entry of pages) {
    const named = Object.fromEntries(alternates(entry));
    expect(Object.keys(named)).toEqual(['en', ...[...languages, ...pageOnly].map((language) => hrefLanguage(language as PageLanguage)).filter((language) => language in named), 'x-default']);
    expect(named['x-default']).toBe(named.en);
    expect(Object.values(named)).toContain(/<loc>([^<]*)<\/loc>/.exec(entry)![1]);
    expect(entry).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  }
  for (const entry of entries.slice(-documents.length)) {
    expect(entry).not.toContain('xhtml:link');
    expect(entry).not.toContain('<lastmod>');
  }
  // Every address in it answers, of the carriers' pages each language's first and last: the server draws each page when
  // it is asked for, and those number in the thousands, more each day. Its first and last reach a language's route; that
  // every listed carrier's page is a file its route serves, carrierPages.test.ts holds without drawing them.
  const pagesOf = new Map<string, string[]>();
  for (const address of carriers.slice(hubCount)) {
    const language = new URL(address).pathname.split('/carriers/')[0];
    if (!pagesOf.has(language)) pagesOf.set(language, []);
    pagesOf.get(language)!.push(address);
  }
  const ends = [...pagesOf.values()].flatMap((listed) => [...new Set([listed[0], listed.at(-1)!])]);
  const asked = [...addresses.slice(0, landings.length + guides.length + hubCount), ...ends, ...assistants, ...documents];
  await fewAtATime(asked, async (address) => { expect((await request.get(address)).status(), address).toBe(200); });
});

test('the demo, the sample and the offline page stay out of search results, with their links followed', async ({ request, baseURL }) => {
  for (const address of ['/demo', '/sample', '/~offline']) {
    const { response, html } = await firstByte(request, address);
    expect(response.status(), address).toBe(200);
    expect(robotsOf(html), address).toBe('noindex, follow');
  }
  // The sample keeps its own preview: a parcel's picture under the sample's address.
  const { html } = await firstByte(request, '/sample');
  expect(canonicalOf(html)).toBe(`${baseURL}/sample`);
  expect(html).toMatch(new RegExp(`<meta property="og:image" content="${baseURL}/api/public/parcels/sample/image\\?lang=en"`));
  // The landing is meant to be found.
  expect(robotsOf((await firstByte(request, '/')).html)).toBeNull();
});

test('the landing tells search engines about the site and the app, as data the browser accepts', async ({ page, request, baseURL }) => {
  for (const address of ['/', '/home']) {
    const { html } = await firstByte(request, address);
    const text = structuredDataOf(html);
    expect(text, address).not.toBeNull();
    const data = JSON.parse(text!) as { '@context': string; '@graph': Record<string, unknown>[] };
    expect(data['@context']).toBe('https://schema.org');
    const [site, app] = data['@graph'];
    expect(site).toMatchObject({ '@type': 'WebSite', name: 'Peek', alternateName: ['Peek Tracker', new URL(baseURL!).hostname], url: `${baseURL}/` });
    expect(app).toMatchObject({ '@type': 'WebApplication', name: 'Peek', url: `${baseURL}/`, inLanguage: 'en', isAccessibleForFree: true });
    expect(app.description).toBe(tag(html, /<meta name="description" content="([^"]*)"/));
    // The landing's own address names `/` as the page.
    expect(canonicalOf(html), address).toBe(baseURL);
  }

  // In a browser, under the page's script policy: the block is there, parses, and nothing is reported.
  const violations: string[] = [];
  await page.exposeFunction('reportViolation', (directive: string) => { violations.push(directive); });
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      void (window as unknown as { reportViolation(directive: string): Promise<void> }).reportViolation(event.violatedDirective);
    });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeEnabled();
  const blocks = page.locator('script[type="application/ld+json"]');
  await expect(blocks).toHaveCount(1);
  expect(JSON.parse((await blocks.textContent())!)['@graph']).toHaveLength(3);
  expect(violations).toEqual([]);
});

test('each language has an address whose first answer is entirely in that language', async ({ request, baseURL }) => {
  for (const language of languages) {
    // Whatever the browser prefers, and whatever language was chosen on another visit.
    for (const headers of [{ 'accept-language': 'en-GB,en;q=0.9' }, { 'accept-language': 'en-GB,en;q=0.9', cookie: 'sdt.locale=fr' }, {}]) {
      const { response, html } = await firstByte(request, `/${language}`, headers);
      const where = `/${language} ${JSON.stringify(headers)}`;
      expect(response.status(), where).toBe(200);
      // Nothing is chosen for the browser by a visit.
      expect(response.headers()['set-cookie'], where).toBeUndefined();
      // The address and hreflang say `pt`; the page says its Portuguese is European.
      expect(tag(html, /<html lang="([^"]*)"/), where).toBe(documentLanguage(language));
      expect(tag(html, /<title>([^<]*)<\/title>/), where).toBe(titleIn(language));
      expect(tag(html, /<h1[^>]*>([^<]*)<\/h1>/), where).toBe(questions[language]);
      expect(canonicalOf(html), where).toBe(`${baseURL}/${language}`);
      expect(alternatesOf(html), where).toEqual(everyLanguage(baseURL!, baseURL));
      expect(robotsOf(html), where).toBeNull();
      const description = tag(html, /<meta name="description" content="([^"]*)"/)!;
      expect(description, where).toMatch(/5.?500/);
      expect(description, where).not.toContain('Track any package');
      expect(tag(html, /<meta property="og:title" content="([^"]*)"/), where).toBe(titleIn(language));
      expect(tag(html, /<meta property="og:description" content="([^"]*)"/), where).toBe(description);
      expect(tag(html, /<meta property="og:url" content="([^"]*)"/), where).toBe(`${baseURL}/${language}`);
      expect(tag(html, /<meta property="og:locale" content="([^"]*)"/), where).toMatch(new RegExp(`^${language.split('-')[0]}_[A-Z]{2}$`));
      // The words of the page are in the language too, down to its last section.
      expect(html, where).not.toContain('Who’s behind Peek?');
      const [, app] = JSON.parse(structuredDataOf(html)!)['@graph'];
      expect(app, where).toMatchObject({ url: `${baseURL}/${language}`, inLanguage: hrefLanguage(language), description });
    }
  }

  // `/` is the landing for a reader of no language in particular: English to a crawler, and it names every language's address.
  const { html } = await firstByte(request, '/');
  expect(tag(html, /<html lang="([^"]*)"/)).toBe('en');
  expect(alternatesOf(html)).toEqual(everyLanguage(baseURL!, baseURL));
  expect(tag(html, /<meta property="og:locale" content="([^"]*)"/)).toBe('en_US');
  // To a person it stays in their language, title and description included.
  const german = (await firstByte(request, '/', { 'accept-language': 'de-CH,de;q=0.9' })).html;
  expect(tag(german, /<title>([^<]*)<\/title>/)).toBe(titleIn('de'));
  expect(canonicalOf(german)).toBe(baseURL);
});

test('English has no address of its own: `/en` leads to `/` for good', async ({ request }) => {
  const response = await request.get('/en?utm_source=test', { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe('/?utm_source=test');
});

test('a language address stays in its language in a browser that chose another, and saves nothing of the visit', async ({ page, context }) => {
  await page.addInitScript(() => localStorage.setItem('deliveryTrackerLocale', 'fr'));
  await page.goto('/de');
  await expect(page.getByRole('heading', { level: 1, name: 'Wo ist mein Paket?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Anmelden', exact: true })).toBeEnabled();
  // The page is live, and still German from its head to its foot.
  await expect(page).toHaveTitle(titleIn('de'));
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.getByRole('heading', { level: 2, name: 'Wer steckt hinter Peek?' })).toBeAttached();
  await expect(page.getByRole('contentinfo').getByRole('combobox', { name: 'Sprache' })).toHaveValue('de');
  // The choice made before is still French, for `/` and every other address.
  expect(await page.evaluate(() => localStorage.getItem('deliveryTrackerLocale'))).toBe('fr');
  expect((await context.cookies()).filter((cookie) => cookie.name === 'sdt.locale').map((cookie) => cookie.value)).toEqual(['fr']);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Où est mon colis\u202f?' })).toBeVisible();
});

test('the language menu of a language address moves the address with the language, in place', async ({ page, context }) => {
  await page.goto('/de');
  await expect(page.getByRole('heading', { level: 1, name: 'Wo ist mein Paket?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Anmelden', exact: true })).toBeEnabled();
  // A visit chose nothing.
  expect(await page.evaluate(() => localStorage.getItem('deliveryTrackerLocale'))).toBeNull();
  expect((await context.cookies()).some((cookie) => cookie.name === 'sdt.locale')).toBe(false);
  await page.evaluate(() => { (window as unknown as { __loaded: boolean }).__loaded = true; });
  const steps = await page.evaluate(() => history.length);

  await page.getByRole('contentinfo').getByRole('combobox', { name: 'Sprache' }).selectOption('fr');
  await expect(page.getByRole('heading', { level: 1, name: 'Où est mon colis\u202f?' })).toBeVisible();
  await expect(page).toHaveURL(/\/fr$/);
  await expect(page).toHaveTitle(titleIn('fr'));
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  expect(await page.evaluate(() => localStorage.getItem('deliveryTrackerLocale'))).toBe('fr');

  await page.getByRole('contentinfo').getByRole('combobox', { name: 'Langue' }).selectOption('en');
  await expect(page.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe('/');
  await expect(page).toHaveTitle(titleIn('en'));
  expect(await page.evaluate(() => localStorage.getItem('deliveryTrackerLocale'))).toBe('en');
  expect((await context.cookies()).filter((cookie) => cookie.name === 'sdt.locale').map((cookie) => cookie.value)).toEqual(['en']);
  // The page never loaded again, and Back leaves it as before.
  expect(await page.evaluate(() => (window as unknown as { __loaded?: boolean }).__loaded)).toBe(true);
  expect(await page.evaluate(() => history.length)).toBe(steps);

  // `/` is no language's address: the menu changes the words there, as before, and the address stays.
  await page.getByRole('contentinfo').getByRole('combobox', { name: 'Language' }).selectOption('it');
  await expect(page.getByRole('heading', { level: 1, name: 'Dov’è il mio pacco?' })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe('/');
});

test('a language address is the landing’s own: a lookup opens the parcel in that language, and Back returns', async ({ page }) => {
  await page.goto('/de');
  await expect(page.getByRole('button', { name: 'Anmelden', exact: true })).toBeEnabled();
  const field = page.getByRole('textbox', { name: 'Sendungsnummer oder Link' });
  await field.fill('1ZDEMO202600000001');
  await field.press('Enter');
  await expect(page).toHaveURL(/\/p\/[2-9A-HJ-NP-Za-km-z]{12}$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Unterwegs' })).toBeVisible();
  await page.waitForTimeout(500);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Wo ist mein Paket?' })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe('/de');
});

test('the service worker answers a language address from the server, never from the app shell it keeps for `/`', async ({ page }) => {
  test.skip(!process.env.CI && !process.env.PLAYWRIGHT_PRODUCTION, 'Requires the production service worker.');
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  // The worker is in charge: what it hands the browser for `/de` is the German page the server wrote.
  const html = await page.evaluate(async () => (await fetch('/de', { headers: { accept: 'text/html' } })).text());
  expect(html).toContain('<html lang="de"');
  const response = await page.goto('/de');
  expect(response!.fromServiceWorker()).toBe(true);
  expect(await response!.text()).toContain('<html lang="de"');
  await expect(page.getByRole('heading', { level: 1, name: 'Wo ist mein Paket?' })).toBeVisible();

  // The share target is still the worker's own: it keeps each share's text under an id of its own and sends the
  // app to `/` with that id alone, so a second share before the app read the first takes nothing from it.
  const shared = await page.evaluate(async () => {
    const share = async (title: string, text: string) => {
      const form = new FormData();
      form.set('title', title);
      form.set('text', text);
      return new URL((await fetch('/share-target', { method: 'POST', body: form })).url).search;
    };
    const read = async (search: string) => {
      const answer = await fetch(`/share-target/draft/${new URLSearchParams(search).get('share-target')}`, { cache: 'no-store' });
      return answer.ok ? await answer.json() as { label: string; trackingInput: string } : answer.status;
    };
    const first = await share('Order', 'Tracking 1ZDEMO202600000001');
    const second = await share('Gift', 'Tracking 1ZDEMO202600000002');
    return { first, second, drafts: [await read(first), await read(second), await read(first)] };
  });
  // The browser reports the third read's 404 as an error of the page; it is the answer this test asks for.
  errors.set(page, errors.get(page)!.filter((error) => !error.includes('status of 404')));
  for (const search of [shared.first, shared.second]) {
    expect(search).toMatch(/^\?share-target=[0-9a-f-]{36}$/);
  }
  expect(shared.first).not.toBe(shared.second);
  expect(shared.drafts).toEqual([
    { label: 'Order', trackingInput: 'Tracking 1ZDEMO202600000001' },
    { label: 'Gift', trackingInput: 'Tracking 1ZDEMO202600000002' },
    // A draft is handed out once.
    404,
  ]);
});

test('`/favicon.ico` answers with an icon', async ({ request }) => {
  const response = await request.get('/favicon.ico');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/image\/(x-icon|vnd\.microsoft\.icon)/);
  const icon = await response.body();
  // An icon file holding three images.
  expect([icon.readUInt16LE(0), icon.readUInt16LE(2), icon.readUInt16LE(4)]).toEqual([0, 1, 3]);
});

test('a path nothing lives at answers 404 with the page that says so', async ({ request }) => {
  const notFound = (title: string) => `<h1 id="feedback-title">${title}</h1>`;
  for (const address of ['/xx', '/share-target', '/home/nothing', '/robots', '/DE', '/de/more', '/deu', '/de.html',
    '/guides/no-such-guide', '/guides/no/such-guide', '/en/guides', '/nl/guides', '/carriers/no-such-carrier', '/en/carriers', '/nl/carriers']) {
    const { response, html } = await firstByte(request, address);
    expect(response.status(), address).toBe(404);
    expect(html, address).toContain(notFound('This page isn’t here.'));
    expect(robotsOf(html), address).toBe('noindex');
  }
  // Under a language's guides, a slug without a guide says so in that language, and so does a guide's slug in other letters.
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, address]) => new URL(address).pathname);
  const slugIn = (guides: string) => paths.find((path) => path.startsWith(`${guides}/`))!.slice(guides.length + 1);
  const [english, french] = [slugIn('/guides'), slugIn('/fr/guides')];
  for (const [address, title] of [['/fr/guides/no-such-guide', 'Cette page est introuvable.'], ['/pl/guides/no/such-guide', 'Nie znaleziono tej strony.'],
    [`/guides/${english.toUpperCase()}`, 'This page isn’t here.'], [`/fr/guides/${french.toUpperCase()}`, 'Cette page est introuvable.']]) {
    const { response, html } = await firstByte(request, address);
    expect(response.status(), address).toBe(404);
    expect(html, address).toContain(notFound(title));
    expect(robotsOf(html), address).toBe('noindex');
  }
});
