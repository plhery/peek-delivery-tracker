import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';
import { appStoreRating, appStoreRatingDone, resetAppStoreRating } from './appStoreRating';

const now = Date.parse('2026-12-06T10:00:00Z');
const HOUR = 60 * 60 * 1_000;
/** Every storefront answers; the ones named have ratings, the others sell the app unrated. */
const storefronts = (rated: Record<string, [count: number, average: number]>) => vi.fn(async (address: string | URL | Request) => {
  const code = new URL(String(address)).searchParams.get('country')!;
  const [userRatingCount, averageUserRating] = rated[code] ?? [0, 0];
  return Response.json({ resultCount: 1, results: [{ userRatingCount, averageUserRating }] });
}) as unknown as typeof fetch & ReturnType<typeof vi.fn>;

beforeEach(async () => {
  stubPeekEnv();
  // Unset, the rating is the App Store's own.
  vi.stubEnv('APP_STORE_RATING', '');
  await resetAppStoreRating();
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe('the App Store rating', () => {
  it('is every storefront’s rating weighed by its count, to one decimal, read again after twelve hours', async () => {
    const fetcher = storefronts({ fr: [20, 5], gb: [12, 4.75], us: [10, 4.5] });
    // Nothing is known until the first round ends.
    expect(appStoreRating(now, fetcher)).toBeNull();
    await appStoreRatingDone();
    // (20 × 5 + 12 × 4.75 + 10 × 4.5) / 42 = 4.81
    expect(appStoreRating(now + 1, fetcher)).toBe(4.8);
    expect(fetcher).toHaveBeenCalledTimes(175);
    expect(fetcher).toHaveBeenCalledWith('https://itunes.apple.com/lookup?id=6823615370&country=fr', expect.anything());
    expect(appStoreRating(now + 12 * HOUR - 1, fetcher)).toBe(4.8);
    expect(fetcher).toHaveBeenCalledTimes(175);

    const later = storefronts({ fr: [20, 5], gb: [12, 4.75], us: [10, 4.5], de: [8, 5] });
    expect(appStoreRating(now + 12 * HOUR, later)).toBe(4.8);
    await appStoreRatingDone();
    expect(later).toHaveBeenCalledTimes(175);
    expect(appStoreRating(now + 12 * HOUR + 1, later)).toBe(4.8);
  });

  it('keeps the last rating when the App Store fails, and asks again after half an hour', async () => {
    const fetcher = storefronts({ fr: [30, 5], gb: [10, 4] });
    appStoreRating(now, fetcher);
    await appStoreRatingDone();
    expect(appStoreRating(now + 1, fetcher)).toBe(4.8);

    const down = vi.fn(async () => new Response('', { status: 503 })) as unknown as typeof fetch & ReturnType<typeof vi.fn>;
    appStoreRating(now + 12 * HOUR, down);
    await appStoreRatingDone();
    expect(console.warn).toHaveBeenCalledOnce();
    expect(appStoreRating(now + 12 * HOUR + 29 * 60 * 1_000, down)).toBe(4.8);
    expect(down).toHaveBeenCalledTimes(175);
    appStoreRating(now + 12 * HOUR + 30 * 60 * 1_000, down);
    await appStoreRatingDone();
    expect(down).toHaveBeenCalledTimes(350);
    expect(appStoreRating(now + 12 * HOUR + 31 * 60 * 1_000, down)).toBe(4.8);
  });

  it('counts a round in which a few storefronts fail, each keeping the rating it last gave', async () => {
    const first = storefronts({ fr: [30, 5], gb: [10, 4] });
    appStoreRating(now, first);
    await appStoreRatingDone();
    const answers = storefronts({ fr: [30, 5], gb: [10, 4], us: [10, 5] });
    const patchy = vi.fn(async (address: string | URL | Request) => {
      if (new URL(String(address)).searchParams.get('country') === 'gb') throw new Error('timed out');
      return answers(address);
    }) as unknown as typeof fetch;
    appStoreRating(now + 12 * HOUR, patchy);
    await appStoreRatingDone();
    // (30 × 5 + 10 × 4 + 10 × 5) / 50
    expect(appStoreRating(now + 12 * HOUR + 1, patchy)).toBe(4.8);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('states no rating for an app nobody has rated, or one rated below 4', async () => {
    const unrated = storefronts({});
    appStoreRating(now, unrated);
    await appStoreRatingDone();
    expect(appStoreRating(now + 1, unrated)).toBeNull();

    await resetAppStoreRating();
    const low = storefronts({ fr: [10, 3.9] });
    appStoreRating(now, low);
    await appStoreRatingDone();
    expect(appStoreRating(now + 1, low)).toBeNull();
  });

  it('states the rating the site sets, or none, without asking the App Store', async () => {
    const fetcher = storefronts({ fr: [20, 5] });
    vi.stubEnv('APP_STORE_RATING', '4.6');
    expect(appStoreRating(now, fetcher)).toBe(4.6);
    vi.stubEnv('APP_STORE_RATING', 'off');
    expect(appStoreRating(now, fetcher)).toBeNull();
    vi.stubEnv('APP_STORE_RATING', '7');
    expect(appStoreRating(now, fetcher)).toBeNull();
    await appStoreRatingDone();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('asks nothing on a site with no app on the App Store', async () => {
    vi.stubEnv('APP_STORE_ID', '');
    const fetcher = storefronts({ fr: [20, 5] });
    expect(appStoreRating(now, fetcher)).toBeNull();
    await appStoreRatingDone();
    expect(fetcher).not.toHaveBeenCalled();
  });
});
