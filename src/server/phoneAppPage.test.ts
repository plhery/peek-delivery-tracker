import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';

const request = vi.hoisted(() => ({ userAgent: '' }));
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers({ host: 'peek.example', 'x-forwarded-proto': 'https', 'user-agent': request.userAgent }),
}));
// Outside a request there is nothing to wait for.
vi.mock('next/server', async (original) => ({ ...await original<typeof import('next/server')>(), connection: async () => undefined }));

const { default: PhoneAppPage } = await import('../../app/app/page');
const { default: RootLayout } = await import('../../app/layout');
const { appStoreLookupDone, resetAppStoreRelease } = await import('./appStoreRelease');

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
// A computer, or an iPad whose Safari says it is a Mac: the page itself sends the iPad on.
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

/** Where `/app`, reached from the landing's code, sends the device, or null where it answers with its own page. */
async function destination(userAgent: string): Promise<string | null> {
  request.userAgent = userAgent;
  try {
    await PhoneAppPage({ searchParams: Promise.resolve({ utm_source: 'landing-qr' }) });
    return null;
  } catch (error) {
    const digest = (error as { digest?: unknown }).digest;
    if (typeof digest !== 'string' || !digest.startsWith('NEXT_REDIRECT;')) throw error;
    return digest.split(';')[2];
  }
}

/** Whether the layout tells the pages that the site holds the iPhone app back. */
async function pagesToldHeldBack(): Promise<unknown> {
  const html = await RootLayout({ children: null });
  const body = [html.props.children].flat().find((element) => element?.type === 'body');
  return body.props.children.props.site.appStoreHeldBack;
}

const live = { version: '1.1.20' };
beforeEach(async () => {
  stubPeekEnv();
  vi.stubEnv('APP_STORE_HELD_BACK', '1.1.20');
  await resetAppStoreRelease();
  live.version = '1.1.20';
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ resultCount: 1, results: [live] })));
});
afterEach(async () => {
  await resetAppStoreRelease();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('/app while the site holds versions of the iPhone app back', () => {
  it('sends an iPhone or an iPad home while the App Store’s live version is one of them, and to the App Store once a later one is', async () => {
    // Before the App Store's first answer, and after it.
    expect(await destination(IPHONE)).toBe('/');
    await appStoreLookupDone();
    expect(await destination(IPHONE)).toBe('/');
    expect(await destination(IPAD)).toBe('/');
    expect(await destination(MAC)).toBeNull();
    expect(await pagesToldHeldBack()).toBe(true);

    await resetAppStoreRelease();
    live.version = '1.1.21';
    await destination(IPHONE);
    await appStoreLookupDone();
    expect(await destination(IPHONE)).toBe('https://apps.apple.com/app/apple-store/id6823615370?pt=129628155&ct=web-qr&mt=8');
    expect(await destination(IPAD)).toBe('https://apps.apple.com/app/apple-store/id6823615370?pt=129628155&ct=web-qr&mt=8');
    expect(await destination(MAC)).toBeNull();
    expect(await pagesToldHeldBack()).toBe(false);
  });
});
