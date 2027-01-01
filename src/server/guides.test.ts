import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARRIER_HANDOFF_BOOTSTRAP } from '../lib/carrierHandoffConfig';
import { ownScripts } from '../test/ownScripts';
import { stubPeekEnv } from '../test/peekEnv';
import de from '../../shared/locales/de.json';
import fr from '../../shared/locales/fr.json';
import { GUIDE_LANGUAGES, type GuideLanguage } from '../lib/locale';

const request = vi.hoisted(() => ({ host: 'peek.example' }));
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers({ host: request.host, 'x-forwarded-proto': 'https' }),
}));
// Outside a request there is nothing to wait for.
vi.mock('next/server', async (original) => ({ ...await original<typeof import('next/server')>(), connection: async () => undefined }));
// The server draws the page's field, whose way to the landing is the browser's.
vi.mock('next/navigation', async (original) => ({ ...await original<typeof import('next/navigation')>(), useRouter: () => ({}) }));

const { guide, guideAddresses, guideAlternates, guideLinkBySlug, guideLinks, guideSummaries } = await import('./guides');
const { GuideIndexRoute, GuideRoute, guideIndexMetadata, guideMetadata } = await import('./guidePages');
const { frenchSpacing } = await import('../guides/markdown');

// As on Peek's own site, which serves its guides and carriers' pages.
beforeEach(stubPeekEnv);
afterEach(() => { request.host = 'peek.example'; vi.unstubAllEnvs(); });

const ids = guideLinks('en').map(({ id }) => id);
const [first] = guideLinks('en');

describe('the guides as the server reads them', () => {
  it('has every guide in every language, in one order, each file under the address and title the app links', () => {
    expect(ids.length).toBeGreaterThan(0);
    for (const locale of GUIDE_LANGUAGES) {
      expect(guideLinks(locale).map(({ id }) => id)).toEqual(ids);
      for (const link of guideLinks(locale)) {
        const text = guide(locale, link.id);
        expect({ slug: text.slug, title: text.title }).toEqual({ slug: link.slug, title: link.title });
        expect(guideLinkBySlug(locale, link.slug)).toBe(link);
      }
    }
    expect(guideLinkBySlug('en', 'no-such-guide')).toBeUndefined();
  });

  it('describes and dates each guide, for the lists and the sitemap, by its fields alone, as its text does', async () => {
    for (const locale of GUIDE_LANGUAGES) {
      const texts = guideLinks(locale).map(({ id }) => {
        const { description, updated } = guide(locale, id);
        return [id, { description, updated }];
      });
      expect(Object.fromEntries(await guideSummaries(locale))).toEqual(Object.fromEntries(texts));
    }
  });

  it('knows where a guide lives in every language, and where the guides’ own page does', () => {
    expect(guideAddresses()).toEqual({ en: '/guides', de: '/de/guides', fr: '/fr/guides', it: '/it/guides', es: '/es/guides', pt: '/pt/guides', pl: '/pl/guides' });
    const addresses = guideAddresses(first.id);
    expect(addresses.en).toBe(`/guides/${first.slug}`);
    for (const locale of GUIDE_LANGUAGES) {
      expect(addresses[locale]).toBe(`${locale === 'en' ? '' : `/${locale}`}/guides/${guideLinks(locale).find(({ id }) => id === first.id)!.slug}`);
    }
    expect(guideAlternates(new URL('https://peek.example'), first.id)).toEqual({
      ...Object.fromEntries(GUIDE_LANGUAGES.map((locale) => [locale, `https://peek.example${addresses[locale]}`])),
      'x-default': `https://peek.example${addresses.en}`,
    });
  });
});

describe('what a guides page tells a search engine', () => {
  it('names the page itself as the one to index, and the same page in every language, on the canonical origin', async () => {
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example.test');
    const french = guideLinks('fr')[0];
    const text = guide('fr', french.id);
    const metadata = await guideMetadata('fr', french.slug);
    const address = (locale: GuideLanguage) => `https://peek.example.test${guideAddresses(french.id)[locale]}`;
    expect(metadata.title).toBe(`${french.title} — Peek`);
    expect(metadata.description).toBe(text.description);
    expect(metadata.metadataBase).toEqual(new URL('https://peek.example'));
    expect(metadata.alternates).toEqual({
      canonical: address('fr'),
      languages: { ...Object.fromEntries(GUIDE_LANGUAGES.map((locale) => [locale, address(locale)])), 'x-default': address('en') },
    });
    expect(metadata.openGraph).toMatchObject({
      type: 'article', url: address('fr'), siteName: 'Peek', locale: 'fr_FR', title: text.title,
      publishedTime: text.published, modifiedTime: text.updated,
      images: [{ url: expect.stringMatching(/^https:\/\/peek\.example\/og-fr\.png\?v=/), width: 1200, height: 630 }],
    });
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', title: text.title });
  });

  it('keeps every title short enough for a search result', () => {
    for (const locale of GUIDE_LANGUAGES) for (const { title } of guideLinks(locale)) expect(title.length).toBeLessThanOrEqual(60);
  });

  it('does the same for the guides’ own page', async () => {
    const metadata = await guideIndexMetadata('de');
    expect(metadata.title).toBe(`${de['guides.heading']} — Peek`);
    expect(metadata.alternates).toMatchObject({ canonical: 'https://peek.example/de/guides', languages: { en: 'https://peek.example/guides', 'x-default': 'https://peek.example/guides' } });
    expect(metadata.openGraph).toMatchObject({ type: 'website', locale: 'de_DE' });
  });

  it('has no page for a guide that does not exist, and leaves its 404 to the page', async () => {
    // Metadata is resolved outside the page's not-found boundary: it must not throw.
    expect(await guideMetadata('en', 'no-such-guide')).toEqual({});
    await expect(GuideRoute({ locale: 'en', slug: 'no-such-guide' })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  });

  it('writes the guide with what it is, where it sits and where to read on', async () => {
    const html = renderToStaticMarkup(await GuideRoute({ locale: 'en', slug: first.slug }));
    const data = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)![1]);
    const [article, crumbs] = data['@graph'];
    expect(article).toMatchObject({ '@type': 'Article', headline: first.title, inLanguage: 'en', mainEntityOfPage: `https://peek.example/guides/${first.slug}` });
    expect(crumbs.itemListElement.map((item: { item: string }) => item.item)).toEqual(['https://peek.example/', 'https://peek.example/guides', `https://peek.example/guides/${first.slug}`]);
    // Nothing in the data can close its element.
    expect(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)![1]).not.toMatch(/[<>&]/);
    expect(html).toContain(renderToStaticMarkup(createElement('h1', null, first.title)));
    // It reads on with other guides, never with itself.
    const next = [...html.matchAll(/class="guide-card" href="([^"]+)"/g)].map(([, href]) => href);
    expect(next).toHaveLength(Math.min(3, ids.length - 1));
    expect(next).not.toContain(`/guides/${first.slug}`);
  });

  it('puts above a number checker what keeps a text typed before the page is live, and no script in the other guides', async () => {
    const checks = (id: string) => guide('en', id).blocks.some(({ type }) => type === 'checker');
    const page = async (checker: boolean) => {
      const { slug } = guideLinks('en').find(({ id }) => checks(id) === checker)!;
      return renderToStaticMarkup(await GuideRoute({ locale: 'en', slug }));
    };
    const html = await page(true);
    // The site's policy lets the browser run it.
    expect(ownScripts(html)).toEqual([{ code: CARRIER_HANDOFF_BOOTSTRAP, allowed: true }]);
    expect(html.indexOf('<script>')).toBeLessThan(html.indexOf('<form class="carrier-tracker number-checker"'));
    expect(ownScripts(await page(false))).toEqual([]);
  });

  it('starts a guide’s trail at the landing in the guide’s language', async () => {
    const french = guideLinks('fr')[0];
    const html = renderToStaticMarkup(await GuideRoute({ locale: 'fr', slug: french.slug }));
    const [, crumbs] = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)![1])['@graph'];
    expect(crumbs.itemListElement.map((item: { item: string }) => item.item)).toEqual(['https://peek.example/fr', 'https://peek.example/fr/guides', `https://peek.example/fr/guides/${french.slug}`]);
  });

  it('writes the guides’ own page with a card for each', async () => {
    const html = renderToStaticMarkup(await GuideIndexRoute({ locale: 'it' }));
    expect([...html.matchAll(/class="guide-card" href="([^"]+)"/g)].map(([, href]) => href)).toEqual(guideLinks('it').map(({ slug }) => `/it/guides/${slug}`));
    expect(html).toContain('hrefLang="pl"');
  });

  it('sets a French page’s words as French is set, its code aside', async () => {
    // Each file read once, as in production: rendering every page re-reads them otherwise, too slowly for a busy runner.
    vi.stubEnv('NODE_ENV', 'production');
    for (const { slug } of guideLinks('fr')) {
      const html = renderToStaticMarkup(await GuideRoute({ locale: 'fr', slug }));
      const words = html.replace(/<script[\s\S]*?<\/script>|<code[ >][\s\S]*?<\/code>|<[^>]+>/g, '');
      expect(words, slug).not.toMatch(/ [?!;:»]|« /);
      expect(words).toContain(frenchSpacing(fr['guides.cta.title']));
    }
  });
});

describe('a site that serves no guides', () => {
  it('answers the guides with the 404 page, with no metadata of their own', async () => {
    vi.stubEnv('GUIDE_PAGES', '');
    await expect(GuideIndexRoute({ locale: 'en' })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    await expect(GuideRoute({ locale: 'de', slug: guideLinks('de')[0].slug })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    expect(await guideIndexMetadata('en')).toEqual({});
    expect(await guideMetadata('fr', guideLinks('fr')[0].slug)).toEqual({});
  });
});
