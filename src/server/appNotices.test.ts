import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetAppNotices, loadAppNotices, peekApp, servedAppNotice, type PeekApp, type StoredAppNotice } from './appNotices';
import * as observability from './observability';
import { SupabaseServiceClient } from './supabase';

const NOW = Date.parse('2026-11-29T18:00:00Z');
const HOUR = 3_600_000;

function notice(overrides: Partial<StoredAppNotice> = {}): StoredAppNotice {
  return {
    id: '51000000-0000-4000-a000-000000000001',
    texts: [{ language: 'en', text: 'Parcels may not open in this version. An update is on its way.' },
      { language: 'fr', text: 'Les colis peuvent ne pas s’ouvrir dans cette version. Une mise à jour arrive.' }],
    button: null,
    websitePath: null,
    platforms: ['iphone', 'ipad'],
    versions: null,
    minBuild: 7272,
    maxBuild: 7272,
    startsAt: NOW - HOUR,
    endsAt: NOW + HOUR,
    ...overrides,
  };
}

const client = (...notices: StoredAppNotice[]) => ({ appNotices: vi.fn(async () => notices) });
const request = (header?: string) =>
  new Request('https://delivery.example/api/packages', { headers: header ? { 'X-Peek-App': header } : {} });
const app = (header: string) => peekApp(request(header)) as PeekApp;

async function served(header: string, ...notices: StoredAppNotice[]) {
  forgetAppNotices();
  await loadAppNotices(client(...notices), app(header), NOW);
  return servedAppNotice(app(header), request(header), NOW);
}

afterEach(() => {
  forgetAppNotices();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('the app a request comes from', () => {
  it.each([
    ['iphone 1.1.22 7400', { platform: 'iphone', version: '1.1.22', build: 7400 }],
    ['ipad 1.1.22 7400', { platform: 'ipad', version: '1.1.22', build: 7400 }],
    ['mac 1.1.22 7400', { platform: 'mac', version: '1.1.22', build: 7400 }],
    ['android 1.4.0 104', { platform: 'android', version: '1.4.0', build: 104 }],
  ])('reads %s', (header, expected) => {
    expect(peekApp(request(header))).toEqual(expected);
  });

  it.each(['', 'watch 1.0 3', 'iphone 1.1.22', 'iphone 1.1.22 build7400', 'iphone latest 7400', 'iphone 1.1.22 7400 extra', 'IPHONE 1.1.22 7400'])(
    'takes %j for no app that shows notices',
    (header) => { expect(peekApp(request(header))).toBeNull(); },
  );
});

describe('app notices', () => {
  it('serves a notice only to the platforms and builds it is aimed at', async () => {
    const set = notice();
    expect(await served('iphone 1.1.20 7272', set)).toEqual({ id: set.id, texts: set.texts });
    expect(await served('ipad 1.1.20 7272', set)).toMatchObject({ id: set.id });
    expect(await served('iphone 1.1.21 7369', set)).toBeUndefined();
    expect(await served('iphone 1.1.19 7100', set)).toBeUndefined();
    expect(await served('mac 1.1.20 7272', set)).toBeUndefined();
    expect(await served('android 1.1.20 7272', set)).toBeUndefined();
  });

  it('serves a notice aimed at versions to their every build, and one aimed at nothing more to every build', async () => {
    const versions = notice({ versions: ['1.1.20'], minBuild: null, maxBuild: null });
    expect(await served('iphone 1.1.20 7280', versions)).toMatchObject({ id: versions.id });
    expect(await served('iphone 1.1.21 7280', versions)).toBeUndefined();
    const every = notice({ platforms: ['android'], minBuild: null, maxBuild: null });
    expect(await served('android 1.4.0 104', every)).toMatchObject({ id: every.id });
    const from = notice({ minBuild: 7300, maxBuild: null });
    expect(await served('iphone 1.1.21 7369', from)).toMatchObject({ id: from.id });
    expect(await served('iphone 1.1.20 7272', from)).toBeUndefined();
  });

  it('serves a notice only while it lasts', async () => {
    expect(await served('iphone 1.1.20 7272', notice({ startsAt: NOW + 60_000 }))).toBeUndefined();
    expect(await served('iphone 1.1.20 7272', notice({ endsAt: NOW }))).toBeUndefined();
    expect(await served('iphone 1.1.20 7272', notice({ startsAt: NOW }))).toBeDefined();
  });

  it('serves the newest notice aimed at the app', async () => {
    const newest = notice({ id: '51000000-0000-4000-a000-000000000002', platforms: ['android'] });
    const next = notice({ id: '51000000-0000-4000-a000-000000000003' });
    const oldest = notice({ id: '51000000-0000-4000-a000-000000000004' });
    expect(await served('iphone 1.1.20 7272', newest, next, oldest)).toMatchObject({ id: next.id });
  });

  it('gives the button: the store page, or a page of the site with its address', async () => {
    expect(await served('iphone 1.1.20 7272', notice({ button: 'update' }))).toMatchObject({ button: 'update' });
    expect(await served('iphone 1.1.20 7272', notice({ button: 'update' }))).not.toHaveProperty('url');
    expect(await served('iphone 1.1.20 7272', notice({ button: 'website', websitePath: '/guides' })))
      .toMatchObject({ button: 'website', url: 'https://delivery.example/guides' });
    vi.stubEnv('CANONICAL_ORIGIN', 'https://site.example');
    expect(await served('iphone 1.1.20 7272', notice({ button: 'website', websitePath: '/' })))
      .toMatchObject({ button: 'website', url: 'https://site.example/' });
    // Never another site's page.
    const elsewhere = await served('iphone 1.1.20 7272', notice({ button: 'website', websitePath: '//elsewhere.example/' }));
    expect(elsewhere).toBeDefined();
    expect(elsewhere).not.toHaveProperty('button');
    expect(elsewhere).not.toHaveProperty('url');
  });

  it('reads nothing for a browser or an app too old to show notices', async () => {
    const read = client(notice());
    await loadAppNotices(read, peekApp(request()), NOW);
    expect(read.appNotices).not.toHaveBeenCalled();
    expect(servedAppNotice(peekApp(request()), request(), NOW)).toBeUndefined();
  });

  it('reads the notices once a minute, and ends one with the next read', async () => {
    const iphone = app('iphone 1.1.20 7272');
    const first = client(notice());
    await loadAppNotices(first, iphone, NOW);
    await loadAppNotices(first, iphone, NOW + 59_000);
    expect(first.appNotices).toHaveBeenCalledOnce();
    const ended = client();
    await loadAppNotices(ended, iphone, NOW + 60_000);
    await vi.waitFor(() => expect(ended.appNotices).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect(servedAppNotice(iphone, request(), NOW + 60_000)).toBeUndefined());
  });

  it('keeps the notices read when the next read fails, for ten minutes, and never fails the list', async () => {
    const iphone = app('iphone 1.1.20 7272');
    const warn = vi.spyOn(observability, 'logOperationalEvent').mockImplementation(() => undefined);
    await loadAppNotices(client(notice()), iphone, NOW);
    const failing = { appNotices: vi.fn(async (): Promise<StoredAppNotice[]> => { throw new Error('down'); }) };
    await expect(loadAppNotices(failing, iphone, NOW + 5 * 60_000)).resolves.toBeUndefined();
    await vi.waitFor(() => expect(warn).toHaveBeenCalledWith('app_notices_unread', { error_type: 'Error' }, 'warning'));
    expect(servedAppNotice(iphone, request(), NOW + 5 * 60_000)).toBeDefined();
    await loadAppNotices(failing, iphone, NOW + 11 * 60_000);
    await vi.waitFor(() => expect(failing.appNotices).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(servedAppNotice(iphone, request(), NOW + 11 * 60_000)).toBeUndefined());
  });

  it('serves the list without waiting long for a server\'s first read', async () => {
    vi.useFakeTimers();
    try {
      const slow = { appNotices: vi.fn(() => new Promise<StoredAppNotice[]>(() => undefined)) };
      const loading = loadAppNotices(slow, app('iphone 1.1.20 7272'), NOW);
      await vi.advanceTimersByTimeAsync(1_000);
      await expect(loading).resolves.toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('the notices read from the database', () => {
  const row = {
    id: '51000000-0000-4000-a000-000000000001',
    texts: { fr: 'Une mise à jour arrive.', en: 'An update is on its way.', 'pt-br': 'Uma atualização está a caminho.' },
    button: 'update', website_path: null, platforms: ['iphone', 'ipad'], versions: ['1.1.20'],
    min_build: 7272, max_build: 7272, starts_at: '2026-11-29T17:00:00+00:00', ends_at: '2026-11-29T19:00:00+00:00',
  };

  async function read(...rows: object[]) {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } })));
    return new SupabaseServiceClient('https://database.example', 'service-key').appNotices();
  }

  it('reads a notice with English first and the other languages in the apps\' order', async () => {
    expect(await read(row)).toEqual([{
      id: row.id,
      texts: [{ language: 'en', text: row.texts.en }, { language: 'fr', text: row.texts.fr }, { language: 'pt-br', text: row.texts['pt-br'] }],
      button: 'update', websitePath: null, platforms: ['iphone', 'ipad'], versions: ['1.1.20'], minBuild: 7272, maxBuild: 7272,
      startsAt: Date.parse(row.starts_at), endsAt: Date.parse(row.ends_at),
    }]);
  });

  it('leaves out a notice the apps cannot show, or one aimed wider than it was set', async () => {
    expect(await read(
      { ...row, texts: { fr: row.texts.fr } },
      { ...row, texts: { ...row.texts, xx: 'Text' } },
      { ...row, texts: { ...row.texts, en: ' ' } },
      { ...row, versions: 'everything' },
      { ...row, versions: [] },
      { ...row, min_build: '7272' },
      { ...row, platforms: null },
      { ...row, ends_at: null },
    )).toEqual([]);
  });
});
