import { generateKeyPairSync } from 'node:crypto';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../app/api/push/devices/route';
import { stubPeekEnv } from '../test/peekEnv';
import {
  appDevice, appNoticePayload, beforeParcelNotification, recordAppBuild, resetAppNoticeSweep, resetAppNoticeSwitches,
  sweepAppNotices, withoutParcel, type AppSend,
} from './appBugNotices';
import { appStoreLiveVersion, appStoreLookupDone, resetAppStoreRelease } from './appStoreRelease';
import { SupabaseAuthenticator } from './auth';
import { NativePushNotificationService } from './push';
import { SupabaseServiceClient, type AppDeviceBuild } from './supabase';
import type { JsonObject } from './types';

// Synthetic tokens, made for the test: APNs issued none of them.
const iphoneToken = 'ab'.repeat(32);
const macToken = 'cd'.repeat(32);
const apnsKey = generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const owner = '10000000-0000-0000-0000-000000000001';

/** A database of app builds and switches, kept in memory. */
function database(rows: AppDeviceBuild[] = [], on: string[] = ['plain_taps', 'bug', 'fixed']) {
  const table = new Map(rows.map((row) => [row.token, { ...row }]));
  const client = {
    appNoticeSwitches: vi.fn(async () => on),
    recordAppDeviceBuild: vi.fn(async (values: JsonObject) => {
      const token = String(values.token);
      const known = table.get(token);
      const row: AppDeviceBuild = {
        device: null, device_id: null, bug_notice_at: null, fixed_notice_at: null, ...known,
        token, environment: String(values.environment), locale: String(values.locale), build: String(values.build),
        ...typeof values.device === 'string' ? { device: values.device } : {},
        ...typeof values.device_id === 'string' ? { device_id: values.device_id } : {},
      };
      table.set(token, row);
      return { ...row };
    }),
    appDeviceBuilds: vi.fn(async (tokens: readonly string[], builds: readonly string[]) => [...table.values()]
      .filter((row) => tokens.includes(row.token) && builds.includes(row.build)).map((row) => ({ ...row }))),
    claimAppNotice: vi.fn(async (token: string, notice: 'bug' | 'fixed', _path?: string | null, before?: string) => {
      const row = table.get(token);
      const column = notice === 'bug' ? 'bug_notice_at' : 'fixed_notice_at';
      if (!row || (row[column] && !(before && Date.parse(row[column]) <= Date.parse(before)))) return false;
      row[column] = new Date().toISOString();
      return true;
    }),
    pendingAppNotices: vi.fn(async (notice: 'bug' | 'fixed', builds: readonly string[]) => [...table.values()]
      .filter((row) => (row.device === 'iphone' || row.device === 'ipad') && (notice === 'bug'
        ? builds.includes(row.build) && !row.bug_notice_at
        : !row.fixed_notice_at && (row.bug_notice_at !== null || builds.includes(row.build))))
      .map((row) => ({ ...row }))),
    forgetAppDeviceBuilds: vi.fn(async () => undefined),
  };
  return { client, table };
}

const device = (changes: Partial<AppDeviceBuild> = {}): AppDeviceBuild => ({
  token: iphoneToken, environment: 'production', locale: 'fr', build: '7272', device: 'iphone', device_id: 'device-1',
  bug_notice_at: null, fixed_notice_at: null, ...changes,
});

/** The App Store's live version, as its lookup answers. */
async function live(version: string) {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ resultCount: 1, results: [{ version }] })));
  await resetAppStoreRelease();
  appStoreLiveVersion();
  await appStoreLookupDone();
}

beforeEach(async () => {
  stubPeekEnv();
  resetAppNoticeSwitches();
  resetAppNoticeSweep();
  await live('1.1.20');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('the app bug notices', () => {
  it('tell an iPhone and an iPad from a Mac by the name their registration gives', () => {
    expect(appDevice('apns', 'iPhone')).toBe('iphone');
    expect(appDevice('apns', 'iPad')).toBe('ipad');
    expect(appDevice('apns', 'Studio')).toBe('mac');
    expect(appDevice('apns', 'Mac')).toBe('mac');
    expect(appDevice('apns', null)).toBeNull();
    expect(appDevice('fcm', 'Pixel')).toBe('android');
  });

  it('name no parcel, in each language, with the site’s name', () => {
    expect(appNoticePayload('bug', 'fr')).toEqual({
      aps: {
        alert: {
          title: 'Un bug dans cette version de Peek',
          body: 'Elle se ferme quand tu ouvres un colis. Un correctif arrive, on te prévient dès qu’il est là.',
        },
        sound: 'default',
      },
    });
    expect(appNoticePayload('fixed', 'en-GB')).toEqual({
      aps: { alert: { title: 'Peek is fixed', body: 'Update Peek in the App Store to open your parcels again.' }, sound: 'default' },
    });
    for (const locale of ['en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk']) {
      for (const notice of ['bug', 'fixed'] as const) {
        const { title, body } = (appNoticePayload(notice, locale).aps as { alert: { title: string; body: string } }).alert;
        expect(title).toContain('Peek');
        expect(`${title} ${body}`).not.toContain('{{');
        expect(body.length).toBeLessThan(130);
      }
    }
  });

  it('tell an iPhone on the build once, when it registers (b), and never a Mac or a device of unknown kind', async () => {
    const { client, table } = database();
    const send = vi.fn<AppSend>().mockResolvedValue();
    const values = { token: iphoneToken, transport: 'apns', environment: 'production', locale: 'fr', build: '7272' };
    await recordAppBuild(client as never, send, { ...values, device: 'iphone', deviceId: 'device-1' });
    await recordAppBuild(client as never, send, { ...values, device: 'iphone', deviceId: 'device-1' });
    expect(send).toHaveBeenCalledExactlyOnceWith(
      { token: iphoneToken, environment: 'production' }, appNoticePayload('bug', 'fr'), 'app-bug',
    );
    expect(client.claimAppNotice).toHaveBeenCalledWith(iphoneToken, 'bug', 'b');
    await recordAppBuild(client as never, send, { ...values, token: macToken, device: 'mac' });
    await recordAppBuild(client as never, send, { ...values, token: 'ef'.repeat(32) });
    await recordAppBuild(client as never, send, { ...values, token: '12'.repeat(32), device: 'iphone', build: '7369' });
    expect(send).toHaveBeenCalledOnce();
    // A link's alert, which says nothing of the device, keeps the kind its account's registration gave.
    await recordAppBuild(client as never, send, values);
    expect(table.get(iphoneToken)?.device).toBe('iphone');
  });

  it('tell nobody while the switch is off, and of the fix, not the bug, once the App Store has it', async () => {
    const off = database([], ['plain_taps']);
    const send = vi.fn<AppSend>().mockResolvedValue();
    const values = { token: iphoneToken, transport: 'apns', environment: 'production', locale: 'fr', build: '7272', device: 'iphone' as const };
    await recordAppBuild(off.client as never, send, values);
    expect(send).not.toHaveBeenCalled();
    resetAppNoticeSwitches();
    await live('1.1.21');
    await recordAppBuild(database().client as never, send, values);
    expect(send).toHaveBeenCalledExactlyOnceWith({ token: iphoneToken, environment: 'production' }, appNoticePayload('fixed', 'fr'), 'app-fixed');
    expect(off.table.get(iphoneToken)?.build).toBe('7272');
  });

  it('keep registering when the database cannot keep the build', async () => {
    const { client } = database();
    client.recordAppDeviceBuild.mockRejectedValue(new Error('offline'));
    await expect(recordAppBuild(client as never, vi.fn(), {
      token: iphoneToken, transport: 'apns', environment: 'production', locale: 'fr', build: '7272',
    })).resolves.toBeUndefined();
  });

  it('come before a parcel’s notification (c), which then names no parcel on any device but a Mac', async () => {
    const { client } = database([device(), device({ token: macToken, device: 'mac' }), device({ token: 'ef'.repeat(32), device: null })]);
    const send = vi.fn<AppSend>().mockResolvedValue();
    const [iphone, mac, unknown] = [...(await client.appDeviceBuilds([iphoneToken, macToken, 'ef'.repeat(32)], ['7272']))];
    expect(await beforeParcelNotification(client as never, send, iphone)).toBe(true);
    expect(await beforeParcelNotification(client as never, send, mac)).toBe(false);
    expect(await beforeParcelNotification(client as never, send, unknown)).toBe(true);
    expect(await beforeParcelNotification(client as never, send, undefined)).toBe(false);
    expect(send).toHaveBeenCalledExactlyOnceWith({ token: iphoneToken, environment: 'production' }, appNoticePayload('bug', 'fr'), 'app-bug');
    expect(client.claimAppNotice).toHaveBeenCalledWith(iphoneToken, 'bug', 'c');
    expect(withoutParcel({ aps: { 'thread-id': 'p' }, parcel_id: 'p', link_id: 'l', scan_at: 's' }))
      .toEqual({ aps: { 'thread-id': 'p' }, scan_at: 's' });
  });

  it('reach the iPhones found before (a), then, once the fix is live, each that was told or is still on the build', async () => {
    const told = device({ token: '34'.repeat(32), build: '7369', bug_notice_at: '2026-11-29T17:00:00Z' });
    const { client } = database([device(), device({ token: macToken, device: 'mac' }), told, device({ token: '56'.repeat(32), build: '7271' })]);
    const send = vi.fn<AppSend>().mockResolvedValue();
    expect(await sweepAppNotices(client as never, send)).toBe(1);
    expect(send).toHaveBeenCalledExactlyOnceWith({ token: iphoneToken, environment: 'production' }, appNoticePayload('bug', 'fr'), 'app-bug');
    expect(client.claimAppNotice).toHaveBeenCalledWith(iphoneToken, 'bug', 'a');
    // Every 30 seconds at most.
    expect(await sweepAppNotices(client as never, send)).toBe(0);
    resetAppNoticeSweep();
    await live('1.1.21');
    send.mockClear();
    expect(await sweepAppNotices(client as never, send)).toBe(2);
    expect(send.mock.calls.map(([target, payload, collapse]) => [target.token, payload, collapse])).toEqual([
      [iphoneToken, appNoticePayload('fixed', 'fr'), 'app-fixed'],
      ['34'.repeat(32), appNoticePayload('fixed', 'fr'), 'app-fixed'],
    ]);
    resetAppNoticeSweep();
    expect(await sweepAppNotices(client as never, send)).toBe(0);
  });
});

describe('an iPhone still on the build once the fix is live', () => {
  const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
  const opens = (client: unknown, send: AppSend, row: AppDeviceBuild) => recordAppBuild(client as never, send, {
    token: row.token, transport: 'apns', environment: 'production', locale: 'fr', build: row.build,
  });

  it('is told to update again as it opens the app, 6 h after the last notice at the soonest (open)', async () => {
    await live('1.1.21');
    const recent = device({ fixed_notice_at: hoursAgo(5) });
    const due = device({ token: '34'.repeat(32), device: 'ipad', fixed_notice_at: hoursAgo(6) });
    const never = device({ token: '78'.repeat(32), fixed_notice_at: null });
    const mac = device({ token: macToken, device: 'mac', fixed_notice_at: hoursAgo(7) });
    const updated = device({ token: '56'.repeat(32), build: '7369', fixed_notice_at: hoursAgo(7) });
    const unknown = device({ token: 'ef'.repeat(32), device: null, fixed_notice_at: hoursAgo(7) });
    const { client, table } = database([recent, due, never, mac, updated, unknown]);
    const send = vi.fn<AppSend>().mockResolvedValue();
    for (const row of [recent, due, never, mac, updated, unknown]) await opens(client, send, row);
    expect(send.mock.calls.map(([target, payload, collapse]) => [target.token, payload, collapse])).toEqual([
      ['34'.repeat(32), appNoticePayload('fixed', 'fr'), 'app-fixed'],
      ['78'.repeat(32), appNoticePayload('fixed', 'fr'), 'app-fixed'],
    ]);
    expect(Date.parse(table.get('34'.repeat(32))!.fixed_notice_at!)).toBeGreaterThan(Date.parse(hoursAgo(1)));
    expect(vi.mocked(console.log).mock.calls.flat().filter((line) => String(line).includes('"path":"open"'))).toHaveLength(2);
    // Opened again, it waits another 6 h; the sweep never tells it twice.
    send.mockClear();
    await opens(client, send, due);
    expect(await sweepAppNotices(client as never, send)).toBe(0);
    expect(send).not.toHaveBeenCalled();
  });

  it('is told nothing more while the switch is off', async () => {
    await live('1.1.21');
    const { client } = database([device({ fixed_notice_at: hoursAgo(7) })], ['plain_taps', 'bug']);
    const send = vi.fn<AppSend>().mockResolvedValue();
    await opens(client, send, device());
    expect(send).not.toHaveBeenCalled();
  });
});

describe('a parcel notification to an iPhone on the build', () => {
  it('names no parcel, and the bug notice goes first', async () => {
    const { client } = database([device()]);
    const rows = [{
      device_id: 'device-1', token: iphoneToken, environment: 'production', package_id: 'package-1', event_id: 'event-1',
      stage: 'in_transit', occurred_at: '2026-11-29T12:30:00Z', event_created_at: '2026-11-29T12:35:00Z', event_has_time: true, locale: 'fr',
    }];
    const store = {
      ...client,
      listPendingNativePushNotifications: vi.fn().mockResolvedValue(rows),
      recordNativePushDeliveries: vi.fn().mockResolvedValue(undefined),
      updateNativePushDevice: vi.fn().mockResolvedValue(undefined),
      archivedPackageIds: vi.fn().mockResolvedValue(new Set()),
      stillPending: vi.fn().mockResolvedValue(true),
    };
    const now = Date.parse('2026-11-29T12:40:00Z');
    const native = new NativePushNotificationService(store as never, 'TEAM', 'KEY', apnsKey, 'com.example.delivery', () => now / 1_000);
    const send = vi.spyOn(native, 'send').mockResolvedValue();
    await native.dispatch();
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[0]![1]).toEqual(appNoticePayload('bug', 'fr'));
    const parcel = send.mock.calls[1]![1]!;
    expect(parcel).not.toHaveProperty('parcel_id');
    expect(parcel.aps).toMatchObject({ alert: { title: expect.any(String) } });
  });
});

describe('an iPhone’s registration', () => {
  it('keeps the build its user-agent names, with the kind of device its name says', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://database.example');
    vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'public-key');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-key');
    vi.stubEnv('APNS_TEAM_ID', 'TEAM');
    vi.stubEnv('APNS_KEY_ID', 'KEY');
    vi.stubEnv('APNS_PRIVATE_KEY', apnsKey);
    vi.stubEnv('APNS_BUNDLE_ID', 'com.example.delivery');
    vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({
      id: owner, email: null, authenticatedAt: null, sessionId: null,
    });
    const request = vi.spyOn(SupabaseServiceClient.prototype, 'request').mockImplementation(async (path) => {
      if (path.startsWith('/rest/v1/native_push_devices')) return [{ id: 'device-1', token: iphoneToken, locale: 'fr' }];
      if (path.startsWith('/rest/v1/app_notice_switches')) return [];
      return [{ token: iphoneToken, build: '7272', device: 'iphone', environment: 'production', locale: 'fr' }];
    });
    const response = await POST(new NextRequest('https://delivery.example/api/push/devices', {
      method: 'POST',
      headers: {
        'content-type': 'application/json', Authorization: 'Bearer test-session',
        'user-agent': 'PeekDeliveryTracker/7272 CFNetwork/3860.100.1 Darwin/25.0.0',
      },
      body: JSON.stringify({ token: iphoneToken, environment: 'production', locale: 'fr', sendTest: false, deviceName: 'iPhone' }),
    }), { params: Promise.resolve({}) });
    expect(response.status).toBe(201);
    const kept = request.mock.calls.find(([path]) => path.startsWith('/rest/v1/app_device_builds'));
    expect(kept?.[0]).toBe('/rest/v1/app_device_builds?on_conflict=token&select=token%2Cenvironment%2Clocale%2Cbuild%2Cdevice%2Cdevice_id%2Cbug_notice_at%2Cfixed_notice_at');
    expect(kept?.[1]?.body).toMatchObject({
      token: iphoneToken, transport: 'apns', environment: 'production', locale: 'fr', build: '7272', device: 'iphone', device_id: 'device-1',
    });
  });
});
