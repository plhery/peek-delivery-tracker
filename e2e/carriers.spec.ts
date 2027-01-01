import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import SHORT from '../content/carriers-short.json' with { type: 'json' };
import en from '../shared/locales/en.json' with { type: 'json' };
import italian from '../shared/locales/it.json' with { type: 'json' };
import { CARRIER_LINKS, CARRIER_LOCALES } from '../src/generated/carriers';
import { documentLanguage, hrefLanguage, isPageOnlyLanguage, SUPPORTED_LOCALES } from '../src/lib/locale';

// The demo build keeps lookups in the browser; every number here is fictional.
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  errors.set(page, []);
  page.on('pageerror', (error) => errors.get(page)!.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.get(page)!.push(message.text()); });
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

const LANGUAGES = SUPPORTED_LOCALES;
type Language = (typeof LANGUAGES)[number];
/** Peek's languages a carrier's page is written in; the others send their readers to the English carriers. */
const LISTED = LANGUAGES.filter((language) => CARRIER_LOCALES.includes(language));
const NUMBER = '1ZDEMO202600000001';
const parcelAddress = /\/p\/[2-9A-HJ-NP-Za-km-z]{12}$/;
const pathOf = (address: string) => new URL(address).pathname;
const hub = (language: Language) => (language === 'en' ? '/carriers' : `/${language}/carriers`);

/** The pages the sitemap lists, each with its translations. */
async function sitemap(request: APIRequestContext) {
  const xml = await (await request.get('/sitemap.xml')).text();
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => ({
    url: /<loc>([^<]+)<\/loc>/.exec(entry)![1],
    languages: Object.fromEntries([...entry.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([, language, href]) => [language, href])),
  }));
}
/** The carriers' pages the sitemap lists in a language, in its order. */
const pagesIn = (pages: Awaited<ReturnType<typeof sitemap>>, language: Language) =>
  pages.filter(({ url }) => pathOf(url).startsWith(`${hub(language)}/`));

/** Every element of the page that reaches past the sides of the screen. A table scrolls inside its own frame. */
const overflowing = (page: Page) => page.evaluate(() => {
  const width = document.documentElement.clientWidth;
  return [...document.querySelectorAll<HTMLElement>('.guide-page *')].filter((element) => {
    if (element.closest('.guide-table table, svg')) return false;
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && (box.right > width + .5 || box.left < -.5);
  }).map((element) => `${element.tagName.toLowerCase()}.${element.className}`);
});

/** Every address the tab is taken to, and every address it asks for, from now on. */
function addressesOf(page: Page) {
  const seen: string[] = [];
  page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) seen.push(frame.url()); });
  page.on('request', (request) => seen.push(request.url()));
  return seen;
}

test('the carriers’ own page lists every carrier’s page of its language, and leads to them', async ({ page, request }) => {
  const pages = await sitemap(request);
  for (const language of LANGUAGES) {
    const response = await page.goto(hub(language));
    expect(response!.status(), language).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', documentLanguage(language));
    const cards = page.locator('.carrier-card');
    // Until a carrier's page is written in a language, its page lists the English ones, out of search engines' sight.
    const listed = LISTED.includes(language);
    expect(await cards.evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href)), language).toEqual(pagesIn(pages, listed ? language : 'en').map(({ url }) => url));
    await expect(page.locator('meta[name="robots"]'), language).toHaveCount(listed ? 0 : 1);
    if (!listed) await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
    // And its foot leads to the list its readers can use.
    await expect(page.locator('.guide-footer__links a[href$="/carriers"]'), language).toHaveAttribute('href', hub(listed ? language : 'en'));
  }
  await page.goto('/carriers');
  await expect(page.getByRole('heading', { level: 1, name: en['carriers.heading'] })).toBeVisible();
  expect(await overflowing(page)).toEqual([]);
  const [first] = CARRIER_LINKS.en;
  await page.locator('.carrier-card').first().click();
  await expect(page.getByRole('heading', { level: 1, name: first.title })).toBeVisible();
  await expect(page).toHaveTitle(`${first.title} — Peek`);
  // The guides lead here too.
  await page.goto('/guides');
  await expect(page.getByRole('contentinfo').getByRole('link', { name: en['carriers.all'] })).toHaveAttribute('href', '/carriers');
});

test('a carrier’s page shows its title, the tracker and whose it is not, and names only the languages it is written in', async ({ page, request }) => {
  const pages = await sitemap(request);
  // A carrier written in some of the site's languages and not in others, and in no language with pages alone.
  const carrier = CARRIER_LINKS.en.find(({ id }) => LISTED.some((language) => !CARRIER_LINKS[language].some((link) => link.id === id))
    && !Object.entries(CARRIER_LINKS).some(([language, links]) => isPageOnlyLanguage(language) && links.some((link) => link.id === id)))!;
  const english = pages.find(({ url }) => pathOf(url) === `/carriers/${carrier.slug}`)!;
  const written = LANGUAGES.filter((language) => hrefLanguage(language) in english.languages);
  expect(written.length).toBeLessThan(LISTED.length);
  expect(Object.keys(english.languages)).toEqual([...written.map(hrefLanguage), 'x-default']);

  const html = await (await request.get(pathOf(english.url), { headers: { 'accept-language': 'de' } })).text();
  expect(html).toMatch(/<html[^>]* lang="en"/);
  expect(html).toContain(`<link rel="canonical" href="${english.url}"/>`);
  const alternates = [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"\/>/g)].map(([, language, href]) => [language, href]);
  expect(alternates).toEqual(Object.entries(english.languages));
  expect(html).toContain('<meta property="og:type" content="article"/>');
  // The pages being tried without their questions have none for search engines either.
  expect(html.includes('"@type":"FAQPage"')).toBe(!SHORT.includes(carrier.id));

  await page.goto(pathOf(english.url));
  await expect(page.getByRole('heading', { level: 1, name: carrier.title })).toBeVisible();
  const field = page.getByRole('textbox', { name: `Track a ${carrier.name} parcel` });
  await expect(field).toBeVisible();
  await expect(field).toHaveAttribute('placeholder', en['add.trackingPlaceholder']);
  await expect(page.getByText(`Peek is an independent tracker, not ${carrier.name}.`)).toBeVisible();
  // The tracker stands above the text.
  expect(await field.evaluate((element) => element.compareDocumentPosition(document.querySelector('.guide-lead')!) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
  await expect(page.locator('.guide__picture')).toHaveCount(0);
  expect(await overflowing(page)).toEqual([]);
  // At the foot, every language with carriers' pages: the carrier's own page where it is written, the carriers' own page elsewhere.
  const languages = page.getByRole('contentinfo').getByRole('navigation', { name: 'Language' });
  expect(await languages.getByRole('link').evaluateAll((links) => links.map((link) => [link.getAttribute('hreflang'), (link as HTMLAnchorElement).href]))).toEqual(
    LISTED.map((language) => [hrefLanguage(language), english.languages[hrefLanguage(language)] ?? new URL(hub(language), english.url).href]),
  );
});

test('a carrier’s page in a language with pages alone declares its language, and English around its text', async ({ page, request }) => {
  const [language, [written]] = Object.entries(CARRIER_LINKS).find(([language, links]) => isPageOnlyLanguage(language) && links.length > 0)!;
  const address = `/${language}/carriers/${written.slug}`;
  // Whatever the browser prefers, and whatever a client names itself.
  const html = await (await request.get(address, { headers: { 'accept-language': 'de', 'x-page-language': 'sv' } })).text();
  expect(html).toMatch(new RegExp(`<html[^>]* lang="${language}"`));
  expect(html).toContain('<div class="guide-page" lang="en">');
  await page.goto(address);
  await expect(page.locator('html')).toHaveAttribute('lang', language);
  await expect(page.getByRole('heading', { level: 1 })).toHaveAttribute('lang', language);
  await expect(page.locator('.guide-page')).toHaveAttribute('lang', 'en');
  // A client names no page's language, and the 404 page below the language is in English.
  const english = await request.get(`/carriers/${CARRIER_LINKS.en[0].slug}`, { headers: { 'x-page-language': language } });
  expect(await english.text()).toMatch(/<html[^>]* lang="en"/);
  const missing = await request.get(`/${language}/carriers/no-such-carrier`);
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toMatch(/<html[^>]* lang="en"/);
});

test('a slug without a carrier’s page is the site’s 404 page, and a carrier named in another language leads to its page', async ({ page, request }) => {
  // A carrier written in some languages and not in others, whose slug in another language is not its English one.
  const translatedSlug = (id: string, slug: string) => (language: Language) =>
    language !== 'en' && CARRIER_LINKS[language].some((link) => link.id === id && link.slug !== slug);
  const carrier = CARRIER_LINKS.en.find(({ id, slug }) => LANGUAGES.some((language) => !CARRIER_LINKS[language].some((link) => link.id === id))
    && LANGUAGES.some(translatedSlug(id, slug)))!;
  const missing = LANGUAGES.find((language) => !CARRIER_LINKS[language].some((link) => link.id === carrier.id))!;
  const translated = LANGUAGES.find(translatedSlug(carrier.id, carrier.slug))!;
  const slugIn = (language: Language) => CARRIER_LINKS[language].find((link) => link.id === carrier.id)!.slug;
  for (const address of ['/carriers/no-such-carrier', '/de/carriers/no-such-carrier', '/en/carriers', '/en/carriers/x', '/nl/carriers',
    `/carriers/${carrier.slug.toUpperCase()}`, `/carriers/${carrier.slug}/more`]) {
    expect((await request.get(address)).status(), address).toBe(404);
  }
  // Its id, or its slug in another language, leads for good to its page in the address's language, else in English.
  for (const [address, destination] of [[`/${missing}/carriers/${carrier.slug}`, `/carriers/${carrier.slug}`],
    [`/carriers/${slugIn(translated)}`, `/carriers/${carrier.slug}`], [`/${missing}/carriers/${slugIn(translated)}`, `/carriers/${carrier.slug}`],
    [`/${translated}/carriers/${carrier.id}`, `/${translated}/carriers/${slugIn(translated)}`]]) {
    const response = await request.get(address, { maxRedirects: 0 });
    expect(response.status(), address).toBe(308);
    expect(new URL(response.headers().location!, 'https://peek.example.test').pathname, address).toBe(destination);
  }
  for (const language of LANGUAGES) expect((await request.get(hub(language))).status(), language).toBe(200);

  // In a browser, it is the 404 page in the address's language, at the address it was asked at.
  const response = await page.goto(`/it/carriers/no-such-carrier`);
  expect(response!.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: italian['web.notFoundTitle'] })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  expect(page.url()).toMatch(/\/it\/carriers\/no-such-carrier$/);
  // The browser reports the page's own 404 status as an error: that is the answer asked for.
  errors.set(page, errors.get(page)!.filter((error) => !/status of 404/.test(error)));
});

test('the tracker takes a number to the landing, which looks it up at once, and no address ever holds it', async ({ page, baseURL }) => {
  const [carrier] = CARRIER_LINKS.en;
  await page.goto(`/carriers/${carrier.slug}`);
  const seen = addressesOf(page);
  // An empty box goes nowhere.
  const button = page.locator('.carrier-tracker').getByRole('button', { name: en['sample.yours.action'] });
  await button.click();
  await expect(page.getByRole('textbox', { name: `Track a ${carrier.name} parcel` })).toBeFocused();
  expect(pathOf(page.url())).toBe(`/carriers/${carrier.slug}`);

  await page.getByRole('textbox', { name: `Track a ${carrier.name} parcel` }).fill(`  ${NUMBER} `);
  await button.click();
  // The landing opens, takes the number as if pasted, and the carrier being certain, opens its parcel: a page to load
  // and a lookup, which a slow machine does not end in the five seconds of an expectation.
  await page.waitForURL(parcelAddress);
  await expect(page.getByText(NUMBER, { exact: true }).first()).toBeVisible();
  expect(seen).toContain(`${baseURL}/home`);
  expect(seen.filter((address) => address.includes(NUMBER) || address.includes('1ZDEMO'))).toEqual([]);
  // The note was taken once: the landing opened again starts empty.
  expect(await page.evaluate(() => sessionStorage.getItem('sdt.peek.carrierHandoff.v1'))).toBeNull();
});

test('a message with several numbers waits on the landing of the page’s language, in its field, for a choice', async ({ page }) => {
  const carrier = CARRIER_LINKS.it[0];
  await page.goto(`/it/carriers/${carrier.slug}`);
  const seen = addressesOf(page);
  const message = `Il tuo ordine è partito:\nUPS ${NUMBER}\nSwiss Post 99.34.123456.78901234`;
  const field = page.getByRole('textbox', { name: italian['carriers.track.label'].replace('{{carrier}}', carrier.name) });
  await field.fill(message);
  await field.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  // The landing read it as pasted: it lists the numbers it found, and waits.
  await expect(page.getByRole('group', { name: '2 numeri di tracciamento in questo testo' }).getByRole('radio')).toHaveCount(2);
  expect(pathOf(page.url())).toBe('/it');
  await expect(page.locator('#door-tracking')).toHaveValue(message);
  expect(seen.filter((address) => address.includes('1ZDEMO') || address.includes('99.34'))).toEqual([]);
});

test('the landing opens in the page’s place, at its top, and Back finds the page as it was', async ({ page }) => {
  // The page's language is one the app has not: the landing is English, and the page Dutch again.
  const carrier = CARRIER_LINKS.nl[0];
  const address = `/nl/carriers/${carrier.slug}`;
  await page.goto(address);
  const title = await page.title();
  const documents: string[] = [];
  page.on('request', (request) => { if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents.push(pathOf(request.url())); });
  const field = page.locator('#carrier-tracking');
  const typed = `UPS ${NUMBER}\nSwiss Post 99.34.123456.78901234`;
  await field.fill(typed);
  await page.evaluate(() => window.scrollTo(0, 120));
  const stood = 120;
  await field.press('Enter');
  // Two numbers wait on the landing for a choice.
  await expect(page.locator('#door-tracking')).toBeVisible();
  await expect(page.getByRole('radio')).toHaveCount(2);
  expect(pathOf(page.url())).toBe('/home');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page).not.toHaveTitle(title);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.goBack();
  await expect(field).toBeVisible();
  await expect(page.locator('#door-tracking')).toHaveCount(0);
  expect(pathOf(page.url())).toBe(address);
  await expect(page).toHaveTitle(title);
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  await expect(field).toHaveValue(typed);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(stood);
  expect(documents).toEqual([]);

  // The app starts once in a document: Forward loads it.
  await page.goForward();
  await expect(page.locator('#door-tracking')).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(documents).toEqual(['/home']);
  // Its document is the landing's now, and Back loads the page, whether the app is live yet or not.
  await page.goBack();
  await expect(field).toBeVisible();
  await expect(page).toHaveTitle(title);
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  expect(documents).toEqual(['/home', address]);
});

test('without a script, the tracker opens the landing and sends nothing typed', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  const [carrier] = CARRIER_LINKS.en;
  await page.goto(`/carriers/${carrier.slug}`);
  await page.getByRole('textbox', { name: `Track a ${carrier.name} parcel` }).fill(NUMBER);
  await Promise.all([page.waitForURL((url) => url.pathname === '/home'), page.locator('.carrier-tracker').getByRole('button').click()]);
  expect(page.url()).not.toContain('1ZDEMO');
  expect(new URL(page.url()).search).toMatch(/^\??$/);
  await context.close();
});
