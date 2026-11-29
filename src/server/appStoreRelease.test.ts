import { generateKeyPairSync } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';
import { APP_FOLLOWS_LINKS_FROM, appFollowsLinks, appStoreHeldBack, appStoreLookupDone, bannerApp, resetAppStoreRelease, versionAtLeast } from './appStoreRelease';
import { parcelAlerts } from './publicParcels';
import { SupabaseServiceClient } from './supabase';

const now = Date.parse('2026-10-23T20:00:00Z');
const HOUR = 60 * 60 * 1_000;
const lookup = (version: string | null) => vi.fn(async () => Response.json(
  version === null ? { resultCount: 0, results: [] } : { resultCount: 1, results: [{ version }] },
));

beforeEach(async () => {
  stubPeekEnv();
  await resetAppStoreRelease();
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('the App Store release', () => {
  it.each([
    ['1.1.0', '1.1.0', true], ['1.1', '1.1.0', true], ['1.1.1', '1.1.0', true], ['1.10.0', '1.9.0', true], ['2.0', '1.1.0', true],
    ['1.0.1', '1.1.0', false], ['1.0.9', '1.1.0', false], ['0.9', '1.1.0', false],
  ])('%s against %s: %s', (version, minimum, later) => {
    expect(versionAtLeast(version, minimum)).toBe(later);
  });

  it('reads as no until the App Store answers, then as its live version says, asking again after an hour', async () => {
    const fetcher = lookup('1.0.1');
    expect(appFollowsLinks(now, fetcher)).toBe(false);
    await appStoreLookupDone();
    expect(appFollowsLinks(now, fetcher)).toBe(false);
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(`https://itunes.apple.com/lookup?id=6823615370&t=${now}`, expect.anything());
    await resetAppStoreRelease();
    const released = lookup(APP_FOLLOWS_LINKS_FROM);
    appFollowsLinks(now, released);
    await appStoreLookupDone();
    expect(appFollowsLinks(now + HOUR - 1, released)).toBe(true);
    expect(released).toHaveBeenCalledOnce();
    // A failed lookup keeps the last version read, and is tried again sooner.
    const down = vi.fn(async () => new Response('', { status: 503 }));
    appFollowsLinks(now + HOUR, down);
    await appStoreLookupDone();
    expect(appFollowsLinks(now + HOUR + 1, down)).toBe(true);
    await appStoreLookupDone();
    // Each check asks its own address, which Apple's CDN has not kept.
    expect(down).toHaveBeenCalledExactlyOnceWith(`https://itunes.apple.com/lookup?id=6823615370&t=${now + HOUR}`, expect.anything());
    appFollowsLinks(now + HOUR + 10 * 60 * 1_000, down);
    await appStoreLookupDone();
    expect(down).toHaveBeenCalledTimes(2);
  });

  it('asks the App Store nothing on a site with no app there, and reads as no', async () => {
    vi.stubEnv('APP_STORE_ID', '');
    const fetcher = lookup(APP_FOLLOWS_LINKS_FROM);
    expect(appFollowsLinks(now, fetcher)).toBe(false);
    await appStoreLookupDone();
    expect(appFollowsLinks(now, fetcher)).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('reads an app the App Store does not list as no', async () => {
    const fetcher = lookup(null);
    appFollowsLinks(now, fetcher);
    await appStoreLookupDone();
    expect(appFollowsLinks(now, fetcher)).toBe(false);
    expect(fetcher).toHaveBeenCalledOnce();
  });
});

describe('the iPhone app held back from iPhones and iPads', () => {
  // The code's own list, as on Peek's site, which sets none.
  beforeEach(() => { vi.stubEnv('APP_STORE_HELD_BACK', undefined); });

  it('is held back until the App Store answers, while its live version is one the site lists, and back by itself after', async () => {
    const broken = lookup('1.1.20');
    expect(appStoreHeldBack(now, broken)).toBe(true);
    await appStoreLookupDone();
    expect(appStoreHeldBack(now, broken)).toBe(true);
    expect(broken).toHaveBeenCalledExactlyOnceWith(`https://itunes.apple.com/lookup?id=6823615370&t=${now}`, expect.anything());
    // A failed lookup keeps the version read: still held back.
    const down = vi.fn(async () => new Response('', { status: 503 }));
    appStoreHeldBack(now + HOUR, down);
    await appStoreLookupDone();
    expect(appStoreHeldBack(now + HOUR + 1, down)).toBe(true);
    // The next version goes live: offered again at the next lookup, and kept through a failed one.
    const fixed = lookup('1.1.21');
    appStoreHeldBack(now + HOUR + 10 * 60 * 1_000, fixed);
    await appStoreLookupDone();
    expect(appStoreHeldBack(now + HOUR + 10 * 60 * 1_000, fixed)).toBe(false);
    appStoreHeldBack(now + 3 * HOUR, down);
    await appStoreLookupDone();
    expect(appStoreHeldBack(now + 3 * HOUR, down)).toBe(false);
  });

  it('is held back when the first lookup fails, and while the App Store lists no version', async () => {
    const down = vi.fn(async () => new Response('', { status: 503 }));
    appStoreHeldBack(now, down);
    await appStoreLookupDone();
    expect(appStoreHeldBack(now, down)).toBe(true);
    await resetAppStoreRelease();
    const unlisted = lookup(null);
    appStoreHeldBack(now, unlisted);
    await appStoreLookupDone();
    expect(appStoreHeldBack(now, unlisted)).toBe(true);
  });

  it('holds back the versions the site lists, and never asks a site that lists none or has no app', async () => {
    vi.stubEnv('APP_STORE_HELD_BACK', '1.1.21');
    const fixed = lookup('1.1.21');
    appStoreHeldBack(now, fixed);
    await appStoreLookupDone();
    expect(appStoreHeldBack(now, fixed)).toBe(true);
    await resetAppStoreRelease();
    const fetcher = lookup('1.1.20');
    vi.stubEnv('APP_STORE_HELD_BACK', '');
    expect(appStoreHeldBack(now, fetcher)).toBe(false);
    vi.stubEnv('APP_STORE_HELD_BACK', '1.1.20');
    vi.stubEnv('APP_STORE_ID', '');
    expect(appStoreHeldBack(now, fetcher)).toBe(false);
    await appStoreLookupDone();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('takes Safari’s banner away while held back', async () => {
    vi.stubGlobal('fetch', lookup('1.1.20'));
    expect(bannerApp()).toBeNull();
    await appStoreLookupDone();
    expect(bannerApp()).toBeNull();
    await resetAppStoreRelease();
    vi.stubGlobal('fetch', lookup('1.1.21'));
    bannerApp();
    await appStoreLookupDone();
    expect(bannerApp()).toEqual({ id: '6823615370', providerToken: '129628155' });
  });
});

describe('the iPhone app on a parcel link\'s page', () => {
  const client = new SupabaseServiceClient('https://database.example', 'test');
  const apns = () => {
    vi.stubEnv('APNS_TEAM_ID', 'TEAM000000');
    vi.stubEnv('APNS_KEY_ID', 'KEY0000000');
    vi.stubEnv('APNS_PRIVATE_KEY', generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey
      .export({ type: 'pkcs8', format: 'pem' }).toString());
    vi.stubEnv('APNS_BUNDLE_ID', 'com.example.peek');
  };

  it('is offered once the live app follows links and this server sends to iPhones, opened from the older site', async () => {
    const fetcher = lookup('1.1.0');
    vi.stubGlobal('fetch', fetcher);
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example');
    vi.stubEnv('LEGACY_HOSTS', 'old.example');
    // No iPhone push: the app is not offered, and the App Store is not asked.
    expect(parcelAlerts(client)).toEqual({ available: false, vapidPublicKey: null, email: false });
    expect(fetcher).not.toHaveBeenCalled();
    apns();
    await vi.waitFor(() => expect(parcelAlerts(client)).toEqual({
      available: false, vapidPublicKey: null, email: false, app: true, appOrigin: 'https://old.example',
    }));
    // A site with one host has no other site to open the app from.
    vi.stubEnv('LEGACY_HOSTS', '');
    expect(parcelAlerts(client)).toMatchObject({ app: true, appOrigin: null });
  });

  it('is not offered while the live app is older', async () => {
    const fetcher = lookup('1.0.1');
    vi.stubGlobal('fetch', fetcher);
    apns();
    parcelAlerts(client);
    await vi.waitFor(() => expect(fetcher).toHaveBeenCalledOnce());
    expect(parcelAlerts(client)).not.toHaveProperty('app');
  });
});
