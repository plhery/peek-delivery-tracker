import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';
import en from '../../shared/locales/en.json';
import { hrefLanguage, SUPPORTED_LOCALES } from '../lib/locale';

vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers({ host: 'peek.example', 'x-forwarded-proto': 'https' }),
}));
// Outside a request there is nothing to wait for.
vi.mock('next/server', async (original) => ({ ...await original<typeof import('next/server')>(), connection: async () => undefined }));

const { assistantsAddresses, assistantsAlternates, assistantsPath, assistantsPathLanguage } = await import('../assistants/paths');
const { AssistantsRoute, assistantsMetadata } = await import('./assistantsPage');

const text = (html: string) => html.replace(/<[^>]+>/g, '').replaceAll('&#x27;', '\'').replaceAll('&quot;', '"').replaceAll('&amp;', '&');

describe('the page on connecting an assistant', () => {
  beforeEach(() => {
    stubPeekEnv();
    vi.stubEnv('ASSISTANT_ACCOUNTS', '*');
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example.test');
  });
  afterEach(() => { vi.unstubAllEnvs(); });

  it('lives at /assistants in English and under each other language’s prefix, and nowhere else', () => {
    expect(SUPPORTED_LOCALES.map(assistantsPath)).toEqual(SUPPORTED_LOCALES.map((locale) => (locale === 'en' ? '/assistants' : `/${locale}/assistants`)));
    for (const locale of SUPPORTED_LOCALES) expect(assistantsPathLanguage(assistantsPath(locale))).toBe(locale);
    for (const other of ['/en/assistants', '/fi/assistants', '/xx/assistants', '/assistants/', '/assistants/claude', '/fr/assistants/x', '/guides/assistants']) {
      expect(assistantsPathLanguage(other), other).toBeNull();
    }
    expect(assistantsAddresses()).toMatchObject({ en: '/assistants', 'pt-br': '/pt-br/assistants' });
    expect(assistantsAlternates(new URL('https://peek.example'))).toMatchObject({
      fr: 'https://peek.example/fr/assistants', 'x-default': 'https://peek.example/assistants',
    });
  });

  it('tells a search engine the page in every language, on the canonical origin', async () => {
    const metadata = await assistantsMetadata('fr');
    expect(metadata.title).toBe('Connecter Peek à Claude, ChatGPT ou Gemini — Peek');
    expect(metadata.alternates).toEqual({
      canonical: 'https://peek.example.test/fr/assistants',
      languages: {
        ...Object.fromEntries(SUPPORTED_LOCALES.map((locale) => [hrefLanguage(locale), `https://peek.example.test${assistantsPath(locale)}`])),
        'x-default': 'https://peek.example.test/assistants',
      },
    });
    expect(metadata.openGraph).toMatchObject({ type: 'website', locale: 'fr_FR', url: 'https://peek.example.test/fr/assistants' });
    for (const locale of SUPPORTED_LOCALES) {
      const { title } = await assistantsMetadata(locale);
      expect(String(title).replace(/ — Peek$/, '').length, locale).toBeLessThanOrEqual(60);
    }
  });

  it('gives the address to add, each assistant’s steps, what to ask, what Peek shares and what to do when it goes wrong', async () => {
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peektracker.com');
    const html = renderToStaticMarkup(await AssistantsRoute({ locale: 'en' }));
    const words = text(html);
    expect(html).toContain(`<h1>${en['assistants.page.title']}</h1>`);
    expect(words).not.toContain(en['assistants.experimental']);
    // The address assistants connect to, on the canonical origin, whatever host the page was asked on.
    expect(html).toContain('<code>https://peektracker.com/mcp</code>');
    // Peek's own server isn't a self-hosted one.
    expect(words).not.toContain('self-hosted');
    for (const name of ['Claude', 'ChatGPT', 'Gemini', 'OpenClaw', 'Home Assistant']) expect(html).toContain(`<h3 translate="no">${name}</h3>`);
    expect(words).toContain('Sign in to Peek when it asks, then select Allow.');
    // OpenClaw's commands are code, and the one that saves Peek holds the address on the canonical origin.
    expect(html).toContain('<code class="assistants__command" translate="no">openclaw mcp login peek --callback-url</code>');
    expect(words).toContain(
      'Add Peek to OpenClaw with openclaw mcp set peek \'{"url":"https://peektracker.com/mcp","transport":"streamable-http","auth":"oauth"}\'.',
    );
    expect(html).toContain('<a class="add-by-email__ui" href="https://claude.ai/directory/peek-parcel-tracker" target="_blank" rel="noopener noreferrer" translate="no">Peek Parcel Tracker</a>');
    // ChatGPT's steps start from Peek's listing in its plugin directory.
    expect(html).toContain('<a class="add-by-email__ui" href="https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31" target="_blank" rel="noopener noreferrer" translate="no">Peek Parcel Tracker</a>');
    expect(words).toContain('Select Install plugin, then Connect.');
    expect(words).not.toContain('custom MCP server');
    expect(words).toContain(`If Claude doesn’t list Peek Parcel Tracker, add Peek as a custom connector instead`);
    // At least three things to ask that work.
    for (const key of ['assistants.uses.email', 'assistants.uses.week', 'assistants.uses.where', 'assistants.uses.archive'] as const) expect(words).toContain(en[key]);
    expect(words).toContain(en['assistants.page.sharesBody']);
    expect(html).toContain('<a href="/privacy.html">privacy notice</a>');
    expect(words).toContain('In Peek, open Settings › Assistants and select Disconnect next to the assistant.');
    for (const key of ['assistants.page.signIn', 'assistants.page.stopped', 'assistants.page.limit'] as const) expect(html).toContain(`<h3>${en[key]}</h3>`);
    expect(html).toContain('<a href="/support.html">help page</a>');
    // Each section is reached from the contents by an address that is the same in every language.
    for (const id of ['can', 'address', 'setup', 'ask', 'shares', 'disconnect', 'troubleshooting']) {
      expect(html).toContain(`<h2 id="${id}">`);
      expect(html).toContain(`<a href="#${id}">`);
    }
    // The page in each of the site's languages, as links a search engine follows.
    for (const locale of SUPPORTED_LOCALES) expect(html).toContain(`href="${assistantsPath(locale)}"`);
  });

  it('on a self-hosted server, says so and connects each assistant to its own address, or says it can’t', async () => {
    const html = renderToStaticMarkup(await AssistantsRoute({ locale: 'en' }));
    const words = text(html);
    expect(words).toContain('This is a self-hosted server: the steps below connect assistants to its own address, as the self-hosting guide explains.');
    expect(html).toContain('<a href="https://github.com/plhery/peek-delivery-tracker/blob/main/docs/DEPLOYMENT.md">self-hosting guide</a>');
    // No listing in a directory, which connects to peektracker.com.
    expect(html).not.toContain('https://claude.ai/directory/');
    expect(html).not.toContain('https://chatgpt.com/plugins/');
    expect(words).not.toContain('Peek Parcel Tracker');
    // Claude takes the server's address as a custom connector.
    expect(words).toContain('Add the address above as a custom connector on claude.ai or in the Claude desktop app.');
    expect(words).toContain('Open Customize › Connectors, select + Add, then Add custom connector.');
    // ChatGPT can't, outside a workspace's admins: no steps.
    const chatgpt = html.slice(html.indexOf('<h3 translate="no">ChatGPT</h3>'), html.indexOf('<h3 translate="no">Gemini</h3>'));
    expect(text(chatgpt)).toContain('Peek’s ChatGPT plugin only connects to peektracker.com, so it isn’t available on a self-hosted server.');
    expect(chatgpt).not.toContain('<ol>');
    // Home Assistant's integration is pointed at the server first.
    expect(words).toContain('First add peek: {url: "https://peek.example.test"} to configuration.yaml and restart Home Assistant, so the integration connects to this server.');
    // Gemini and OpenClaw take the address as they do anywhere.
    expect(words).toContain('Add Peek to OpenClaw with openclaw mcp set peek \'{"url":"https://peek.example.test/mcp"');
  });

  it('leads to the guides on assistants and to every guide only on a site that serves them', async () => {
    const guides = (html: string) => [...html.matchAll(/href="([^"]*\/(?:guides|carriers)(?:\/[^"]*)?)"/g)].map(([, href]) => href);
    vi.stubEnv('GUIDE_PAGES', 'on');
    expect(guides(renderToStaticMarkup(await AssistantsRoute({ locale: 'en' })))).toEqual(expect.arrayContaining(['/guides', '/carriers']));
    vi.stubEnv('GUIDE_PAGES', '');
    const html = renderToStaticMarkup(await AssistantsRoute({ locale: 'en' }));
    expect(guides(html)).toEqual([]);
    expect(html).not.toContain(en['guides.more']);
  });

  it('fills every name it shows, in every language, on Peek’s server and on a self-hosted one', async () => {
    for (const origin of ['https://peektracker.com', 'https://peek.example.test']) {
      vi.stubEnv('CANONICAL_ORIGIN', origin);
      for (const locale of SUPPORTED_LOCALES) {
        const html = renderToStaticMarkup(await AssistantsRoute({ locale }));
        expect(html, `${origin} ${locale}`).not.toMatch(/\{\{|\}\}/);
        expect(html, `${origin} ${locale}`).toContain(`${origin}/mcp`);
      }
    }
  });
});

describe('a deployment where no assistant can connect', () => {
  afterEach(() => { vi.unstubAllEnvs(); });

  it('has no such page', async () => {
    vi.stubEnv('ASSISTANT_ACCOUNTS', '');
    // Metadata is resolved outside the page's not-found boundary: it must not throw.
    expect(await assistantsMetadata('en')).toEqual({});
    await expect(AssistantsRoute({ locale: 'de' })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  });
});
