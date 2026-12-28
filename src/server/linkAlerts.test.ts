import { generateKeyPairSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';
import {
  ALERT_PRESET_STAGES,
  ALL_NOTIFICATION_STAGES,
  DELIVERY_DAY_NOTIFICATION_STAGES,
  IMPORTANT_NOTIFICATION_STAGES,
} from '../lib/notificationPresets';
import { SUPPORTED_LOCALES } from '../lib/locale';
import * as webPresets from '../lib/pushNotifications';
import * as metrics from './metrics';
import * as observability from './observability';
import {
  APNsError,
  CompositePushNotificationService,
  FcmPushNotificationService,
  linkAlertFailure,
  NativePushNotificationService,
  ParcelLinkAlertService,
  PushDispatchError,
  pushServices,
  UnifiedPushError,
  WebPushNotificationService,
} from './push';
import { FCMAuthError, FCMError } from './fcm';
import { PRIVATE_CARRIER_DATA } from './privateDetails';
import { NonPublicAddressError } from './publicAddress';
import { messagesFor } from './requestLocale';
import { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

// Synthetic identifiers only: no push service issued this endpoint.
const now = Date.parse('2026-10-02T12:40:00Z');
const linkId = 'k7Qm2xHd9RtW';
const endpoint = 'https://fcm.googleapis.com/fcm/send/synthetic-link-alert';

function row(changes: JsonObject = {}): JsonObject {
  return {
    alert_id: 'alert-1', link_id: linkId, endpoint, p256dh: 'synthetic-key', auth: 'synthetic-auth', locale: 'en', preset: 'all',
    owner: false, failures: 0, gift: false, event_id: 'event-1', package_id: 'package-1', stage: 'in_transit',
    location: 'Example Town', occurred_at: '2026-10-02T12:30:00Z', event_created_at: '2026-10-02T12:39:00Z',
    package_stage: 'in_transit', expected_delivery: null, expected_delivery_changed: false, event_has_time: true,
    account_endpoint: false, ...changes,
  };
}

let client: SupabaseServiceClient;
let web: WebPushNotificationService;
let alerts: ParcelLinkAlertService;
let send: MockInstance<WebPushNotificationService['send']>;
let handled: MockInstance<SupabaseServiceClient['recordParcelLinkAlertDeliveries']>;
let removed: MockInstance<SupabaseServiceClient['deleteParcelLinkAlert']>;
let failures: MockInstance<SupabaseServiceClient['setParcelLinkAlertFailures']>;
let hiding: MockInstance<SupabaseServiceClient['numberHidingParcels']>;
let recipients: MockInstance<SupabaseServiceClient['linkRecipientDetails']>;
const pending = (rows: JsonObject[]) => vi.spyOn(client, 'listPendingParcelLinkAlerts').mockResolvedValue(rows);
const apnsKey = () => generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const refused = (statusCode: number) => Object.assign(new Error('Received unexpected response code'), { statusCode });

beforeEach(() => {
  stubPeekEnv();
  client = new SupabaseServiceClient('https://database.example', 'test');
  web = new WebPushNotificationService(client, 'public-key', 'private-key', 'https://delivery.example', () => now);
  alerts = new ParcelLinkAlertService(web);
  send = vi.spyOn(web, 'send').mockResolvedValue();
  handled = vi.spyOn(client, 'recordParcelLinkAlertDeliveries').mockResolvedValue();
  removed = vi.spyOn(client, 'deleteParcelLinkAlert').mockResolvedValue();
  failures = vi.spyOn(client, 'setParcelLinkAlertFailures').mockResolvedValue();
  hiding = vi.spyOn(client, 'numberHidingParcels').mockResolvedValue(new Map());
  recipients = vi.spyOn(client, 'linkRecipientDetails').mockResolvedValue(new Map());
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map());
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map());
  vi.spyOn(client, 'relayScans').mockResolvedValue([]);
  vi.spyOn(client, 'providerCopyScans').mockResolvedValue([]);
  vi.spyOn(client, 'recentScans').mockResolvedValue(new Map());
  vi.spyOn(client, 'archivedPackageIds').mockResolvedValue(new Set());
  vi.spyOn(client, 'stillPending').mockResolvedValue(true);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe('what an alert announces', () => {
  it('shares its three presets with the account settings, on the web and on the server', () => {
    expect(ALERT_PRESET_STAGES).toEqual({
      all: ALL_NOTIFICATION_STAGES, important: IMPORTANT_NOTIFICATION_STAGES, delivery: DELIVERY_DAY_NOTIFICATION_STAGES,
    });
    // The web client's settings read the very same lists.
    expect(webPresets.ALL_NOTIFICATION_STAGES).toBe(ALL_NOTIFICATION_STAGES);
    expect(webPresets.IMPORTANT_NOTIFICATION_STAGES).toBe(IMPORTANT_NOTIFICATION_STAGES);
    expect(webPresets.DELIVERY_DAY_NOTIFICATION_STAGES).toBe(DELIVERY_DAY_NOTIFICATION_STAGES);
    expect(ALERT_PRESET_STAGES.delivery).toEqual(['out_for_delivery', 'delivered']);
    expect(ALERT_PRESET_STAGES.important).not.toContain('in_transit');
  });

  it.each([
    ['all', 'registered', true], ['all', 'in_transit', true], ['all', 'returned', true], ['all', 'pending', false],
    ['important', 'accepted', false], ['important', 'in_transit', false], ['important', 'customs', true],
    ['important', 'exception', true], ['important', 'ready_for_pickup', true], ['important', 'delivered', true],
    ['delivery', 'customs', false], ['delivery', 'out_for_delivery', true], ['delivery', 'delivered', true], ['delivery', 'returned', false],
    ['delivery-day', 'delivered', false], ['', 'delivered', false], ['toString', 'delivered', false],
  ])('preset %s and a %s scan: %s', (preset, stage, announced) => {
    expect(alerts.announces(row({ preset, stage }))).toBe(announced);
  });

  it('announces the newest scan its preset covers, and records the whole batch as handled', async () => {
    pending([
      row({ preset: 'important', event_id: 'accepted', stage: 'accepted', occurred_at: '2026-10-02T08:00:00Z' }),
      row({ preset: 'important', event_id: 'held', stage: 'exception', occurred_at: '2026-10-02T09:00:00Z' }),
      row({ preset: 'important', event_id: 'customs', stage: 'customs', occurred_at: '2026-10-02T10:00:00Z' }),
      row({ preset: 'important', event_id: 'transit', stage: 'in_transit', occurred_at: '2026-10-02T12:00:00Z' }),
    ]);
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toEqual({ attempted: 1, sent: 1, failed: 0, expired: 0 });
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ event_id: 'customs', endpoint }), expect.objectContaining({
      title: 'At customs', body: 'Peek is keeping an eye on it\nExample Town',
    }));
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['accepted', 'held', 'customs', 'transit']);
    expect(removed).not.toHaveBeenCalled();
    expect(failures).not.toHaveBeenCalled();
    expect(counted).toHaveBeenCalledExactlyOnceWith('sent', 'web');
  });

  it('records scans its preset does not cover as handled, without a notification', async () => {
    pending([row({ preset: 'delivery', stage: 'in_transit' })]);
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toEqual({ attempted: 0, sent: 0, failed: 0, expired: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
    expect(counted).toHaveBeenCalledExactlyOnceWith('skipped', 'web');
  });

  it('announces only the parcel\'s newest scan: a backfilled older one is handled silently', async () => {
    pending([row({ stage: 'customs', occurred_at: '2026-10-02T03:23:40Z' })]);
    const latest = vi.mocked(client.latestScanTimes).mockResolvedValue(new Map([['package-1', '2026-10-02T08:37:04Z']]));
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(latest).toHaveBeenCalledWith(['package-1']);
    expect(send).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
    // Within an hour of the newest it is news, and so it is when the lookup fails.
    latest.mockResolvedValueOnce(new Map([['package-1', '2026-10-02T04:15:00Z']])).mockRejectedValueOnce(new Error('down'));
    await alerts.dispatch();
    await alerts.dispatch();
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('handles a batch whose newest scan is more than a day old silently, as for accounts', async () => {
    pending([row({ stage: 'customs', occurred_at: '2026-10-01T12:00:00Z' })]);
    vi.mocked(client.latestScanTimes).mockResolvedValue(new Map([['package-1', '2026-10-01T12:00:00Z']]));
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(counted).toHaveBeenCalledExactlyOnceWith('skipped', 'web');
  });

  it('handles a relay copy told after the scan it repeats silently, as for accounts', async () => {
    pending([row({ event_id: 'copy', occurred_at: '2026-10-02T12:30:00Z', event_created_at: '2026-10-02T12:39:00Z' })]);
    const stored = (id: string, source: string, occurred_at: string, created_at: string) => ({
      id, stage: 'in_transit', occurred_at, created_at, provider_event_id: `${source}:${id}`,
    });
    vi.mocked(client.relayScans).mockResolvedValue([{
      id: 'package-1', carrier: 'dhl', carrier_data: { original_carrier: 'dhl', active_tracking_carrier: 'swiss-post' }, tracking_events: [
        stored('scan', 'swiss-post', '2026-10-02T12:30:41Z', '2026-10-02T12:31:00Z'), stored('copy', 'dhl', '2026-10-02T12:30:00Z', '2026-10-02T12:39:00Z'),
      ],
    }]);
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['copy']);
    expect(counted).toHaveBeenCalledExactlyOnceWith('skipped', 'web');
  });

  it('says what customs asks for while it is the parcel\'s newest scan, to a gift\'s viewer as to its owner', async () => {
    const scan = (id: string, occurredAt: string, asks?: 'duties') => ({ id, stage: 'customs' as const, location: 'Example Town', occurredAt,
      description: id, source: 'usps', ...(asks ? { recipientAction: asks } : {}) });
    const asked = scan('event-1', '2026-10-02T12:30:00Z', 'duties');
    const body = async (changes: JsonObject, ...scans: ReturnType<typeof scan>[]) => {
      send.mockClear();
      pending([row({ stage: 'customs', ...changes })]);
      vi.mocked(client.recentScans).mockResolvedValue(new Map([['package-1', scans]]));
      await alerts.dispatch();
      return send.mock.calls[0]?.[1];
    };
    const told = await body({}, asked);
    expect(told).toMatchObject({ title: 'At customs', body: 'Import duties or taxes to pay\nExample Town' });
    // The page's own sentence, whole: a phone that leads it with the parcel's name keeps its capital.
    expect(told).not.toHaveProperty('after_name');
    // The gift's page flags it too.
    expect(await body({ gift: true }, asked)).toMatchObject({ body: 'At customs · Import duties or taxes to pay' });
    // An older scan told late: the page is past what it asked.
    expect(await body({}, scan('later', '2026-10-02T12:35:00Z'), asked)).toMatchObject({ body: 'Peek is keeping an eye on it\nExample Town' });
  });

  it('handles a generated track\'s move silently: no network moved the parcel', async () => {
    pending([row()]);
    // A new place every 23 h 55 min 11 s, the newest the batch's scan.
    const move = (step: number) => ({ id: step === 3 ? 'event-1' : `move-${step}`, stage: 'in_transit' as const, location: `Place ${step}`,
      occurredAt: new Date(Date.parse('2026-10-02T12:30:00Z') - (3 - step) * 86_111_000).toISOString(), description: 'In transit', source: 'yunexpress' });
    const recent = vi.mocked(client.recentScans).mockResolvedValue(new Map([['package-1', [move(3), move(2), move(1), move(0)]]]));
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(recent).toHaveBeenCalledWith(['package-1']);
    expect(send).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
    expect(counted).toHaveBeenCalledExactlyOnceWith('skipped', 'web');
    // A move at another interval is news, and so is any scan when the lookup fails.
    recent.mockResolvedValueOnce(new Map([['package-1', [move(3), move(1), move(0)]]]))
      .mockRejectedValueOnce(new Error('down'));
    await alerts.dispatch();
    await alerts.dispatch();
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('handles a carrier\'s repeat of a scan it had sent silently, and announces a run that arrives at once by its first scan', async () => {
    const scan = (id: string, occurredAt: string, location = 'Example Town') => ({ id, stage: 'failed_attempt' as const, location, occurredAt,
      description: 'Address details incorrect', source: 'j-and-t-au' });
    pending([row({ stage: 'failed_attempt', package_stage: 'failed_attempt', occurred_at: '2026-10-02T12:32:44Z' })]);
    const recent = vi.mocked(client.recentScans).mockResolvedValue(new Map([['package-1', [
      scan('event-1', '2026-10-02T12:32:44Z'), scan('earlier', '2026-10-02T12:29:09Z')]]]));
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
    expect(counted).toHaveBeenCalledExactlyOnceWith('skipped', 'web');
    // Told at another place it is news.
    recent.mockResolvedValueOnce(new Map([['package-1', [scan('event-1', '2026-10-02T12:32:44Z'), scan('earlier', '2026-10-02T12:29:09Z', 'Other Town')]]]));
    await alerts.dispatch();
    expect(send).toHaveBeenCalledOnce();
    // Both in one batch: the first is announced, once.
    pending([row({ event_id: 'earlier', stage: 'failed_attempt', occurred_at: '2026-10-02T12:29:09Z' }),
      row({ stage: 'failed_attempt', occurred_at: '2026-10-02T12:32:44Z' })]);
    handled.mockClear();
    await alerts.dispatch();
    expect(send).toHaveBeenCalledTimes(2);
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['earlier', 'event-1']);
  });

  it('handles La Poste\'s other wording of a scan it had sent, at the same instant, silently', async () => {
    const scan = (id: string, description: string, occurredAt = '2026-11-16T06:33:25Z') => ({ id, stage: 'in_transit' as const,
      location: 'Wissous', occurredAt, description, source: 'la-poste' });
    const colis = 'Votre colis est en transit sur nos plateformes logistiques.';
    const colissimo = 'Votre Colissimo est en transit sur nos plateformes logistiques.';
    pending([row({ occurred_at: '2026-11-16T06:33:25Z' })]);
    const recent = vi.mocked(client.recentScans).mockResolvedValue(new Map([['package-1', [scan('event-1', colis), scan('earlier', colissimo)]]]));
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
    // Other words, or the same a second apart, are news.
    recent.mockResolvedValueOnce(new Map([['package-1', [scan('event-1', colis), scan('earlier', 'Votre Colissimo est arrivé.')]]]))
      .mockResolvedValueOnce(new Map([['package-1', [scan('event-1', colis), scan('earlier', colissimo, '2026-11-16T06:33:24Z')]]]));
    await alerts.dispatch();
    await alerts.dispatch();
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('handles La Poste\'s other wording of a scan it had sent, at the same instant, silently, though only one has a place', async () => {
    const scan = (id: string, description: string, location?: string) => ({ id, stage: 'in_transit' as const,
      occurredAt: '2026-11-16T06:33:25Z', description, source: 'la-poste', ...location ? { location } : {} });
    const colis = 'Votre colis est en transit sur nos plateformes logistiques.';
    const colissimo = 'Votre Colissimo est en transit sur nos plateformes logistiques.';
    pending([row({ occurred_at: '2026-11-16T06:33:25Z' })]);
    // Either the twin told has the place, or the new one.
    const recent = vi.mocked(client.recentScans)
      .mockResolvedValueOnce(new Map([['package-1', [scan('event-1', colis), scan('earlier', colissimo, 'Wissous')]]]))
      .mockResolvedValueOnce(new Map([['package-1', [scan('event-1', colis, 'Wissous'), scan('earlier', colissimo)]]]));
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).not.toHaveBeenCalled();
    // Told at two places, they are two scans.
    recent.mockResolvedValueOnce(new Map([['package-1', [scan('event-1', colis, 'Wissous'), scan('earlier', colissimo, 'Chilly-Mazarin')]]]));
    await alerts.dispatch();
    expect(send).toHaveBeenCalledOnce();
  });

  it('handles La Poste\'s other wording of a scan it had sent, at the same instant, silently, though read in another stage', async () => {
    const scan = (id: string, stage: 'accepted' | 'in_transit', description: string) => ({ id, stage,
      location: 'Wissous', occurredAt: '2026-11-21T05:22:22Z', description, source: 'la-poste' });
    pending([row({ stage: 'accepted', occurred_at: '2026-11-21T05:22:22Z' })]);
    vi.mocked(client.recentScans).mockResolvedValue(new Map([['package-1', [
      scan('event-1', 'accepted', 'Votre colis est en transit sur nos plateformes logistiques.'),
      scan('earlier', 'in_transit', 'Votre Colissimo est en transit sur nos plateformes logistiques.'),
    ]]]));
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
  });

  it('handles what the parcel already showed when it was added silently, as for accounts', async () => {
    pending([row({ stage: 'customs', occurred_at: '2026-10-04T18:00:00Z', event_created_at: '2026-10-05T10:00:01Z' })]);
    vi.mocked(client.packageJoinTimes).mockResolvedValue(new Map([['package-1', '2026-10-05T10:00:00Z']]));
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(counted).toHaveBeenCalledExactlyOnceWith('skipped', 'web');
  });

  it('tells someone a parcel was shared with of its scans after its owner archived it', async () => {
    pending([row({ stage: 'ready_for_pickup', package_stage: 'ready_for_pickup' })]);
    vi.mocked(client.archivedPackageIds).mockResolvedValue(new Set(['package-1']));
    expect(await alerts.dispatch()).toMatchObject({ attempted: 1, sent: 1 });
    expect(send).toHaveBeenCalledOnce();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
  });

  it('handles the scans of a parcel its owner archived or muted silently on the owner\'s own alert, as for accounts', async () => {
    pending([row({ owner: true, stage: 'ready_for_pickup', package_stage: 'ready_for_pickup' })]);
    vi.mocked(client.archivedPackageIds).mockResolvedValue(new Set(['package-1']));
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
    expect(counted).toHaveBeenCalledExactlyOnceWith('skipped', 'web');
  });

  it('keeps the owner\'s own alert waiting while the archive cannot be read, and still tells the others', async () => {
    pending([
      row({ alert_id: 'owner-alert', owner: true }),
      row({ alert_id: 'viewer-alert', endpoint: `${endpoint}-2` }),
    ]);
    const outage = new Error('The delivery database is unreachable');
    const archived = vi.mocked(client.archivedPackageIds).mockRejectedValueOnce(outage);
    const error = await alerts.dispatch().catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(PushDispatchError);
    expect(error).toMatchObject({ errors: [outage], summary: { attempted: 1, sent: 1 } });
    // The lookup asks only about the owner's parcels: the people it was shared with are told whatever it says.
    expect(archived).toHaveBeenCalledExactlyOnceWith(['package-1'], true);
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ alert_id: 'viewer-alert' }), expect.anything());
    expect(handled).toHaveBeenCalledExactlyOnceWith('viewer-alert', ['event-1']);

    // Once it answers, the owner's alert goes out, or is handled silently for a parcel put away.
    pending([row({ alert_id: 'owner-alert', owner: true })]);
    expect(await alerts.dispatch()).toMatchObject({ attempted: 1, sent: 1 });
    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ alert_id: 'owner-alert' }), expect.anything());
    expect(handled).toHaveBeenLastCalledWith('owner-alert', ['event-1']);
    archived.mockResolvedValueOnce(new Set(['package-1']));
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('tells each alert of a link apart, in its own language and with its own preset', async () => {
    pending([
      row({ alert_id: 'alert-1', locale: 'de', preset: 'all' }),
      row({ alert_id: 'alert-2', endpoint: `${endpoint}-2`, locale: 'fr', preset: 'delivery' }),
      row({ alert_id: 'alert-3', endpoint: `${endpoint}-3`, locale: 'pl', preset: 'all' }),
    ]);
    expect(await alerts.dispatch()).toMatchObject({ attempted: 2, sent: 2 });
    expect(send.mock.calls.map(([sent, payload]) => [sent.alert_id, payload?.lang, payload?.title])).toEqual([
      ['alert-1', 'de', 'Unterwegs'], ['alert-3', 'pl', 'W drodze'],
    ]);
    expect(handled.mock.calls.map(([alertId]) => alertId)).toEqual(['alert-1', 'alert-2', 'alert-3']);
  });

  it('passes over an alert on a browser the parcel\'s owner already gets account notifications on', async () => {
    pending([row({ account_endpoint: true }), row({ alert_id: 'alert-2', endpoint: `${endpoint}-2` })]);
    expect(await alerts.dispatch()).toMatchObject({ attempted: 1, sent: 1 });
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ alert_id: 'alert-2' }), expect.anything());
    // Passed over, not kept for later: the owner's own notification covered it.
    expect(handled.mock.calls).toEqual([['alert-1', ['event-1']], ['alert-2', ['event-1']]]);
  });
});

describe('what an alert says', () => {
  it('opens the link\'s page and carries neither the parcel\'s name nor its number', () => {
    const payload = alerts.payload(row({ label: 'Sneakers for Ada', tracking_number: 'TESTPARCEL983456', stage: 'delivered' }));
    expect(payload).toEqual({
      title: 'It’s arrived',
      body: 'Delivered at 14:30\nExample Town',
      body_12_hour: 'Delivered at 2:30 PM\nExample Town',
      scan_at: '2026-10-02T12:30:00.000Z',
      body_same_day: 'Delivered at {{time}}\nExample Town',
      body_other_day: 'Delivered on {{date}} at {{time}}\nExample Town',
      date_locale: 'en-CH',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      tag: `parcel-link-${linkId}`,
      lang: 'en',
      link_id: linkId,
      after_name: 'lowercase',
      data: { url: `/p/${linkId}`, kind: 'link' },
    });
    expect(JSON.stringify(payload)).not.toMatch(/Sneakers|TESTPARCEL|package-1|alert-1|synthetic/);
  });

  it('says a parcel collected from its pickup point was picked up, and one taken back out for delivery arrived', async () => {
    const scan = (id: string, stage: 'in_transit' | 'ready_for_pickup' | 'out_for_delivery' | 'delivered', occurredAt: string) => ({
      id, stage, occurredAt, description: 'Fixture scan', source: 'example-post' });
    const delivered = row({ stage: 'delivered', package_stage: 'delivered', location: null });
    const told = async (scans: ReturnType<typeof scan>[]) => {
      send.mockClear();
      pending([delivered]);
      vi.mocked(client.recentScans).mockResolvedValue(new Map([['package-1', scans]]));
      await alerts.dispatch();
      return send.mock.calls[0]![1] as JsonObject;
    };
    const waited = [scan('event-1', 'delivered', '2026-10-02T12:30:00Z'), scan('ready', 'ready_for_pickup', '2026-10-01T09:00:00Z'),
      scan('moved', 'in_transit', '2026-09-30T09:00:00Z')];
    expect(await told(waited)).toMatchObject({ title: 'Picked up', body: 'Picked up at 14:30', body_same_day: 'Picked up at {{time}}' });
    // A move the carrier dates after the delivery is not what came before it.
    expect(await told([scan('later', 'in_transit', '2026-10-02T13:00:00Z'), ...waited])).toMatchObject({ title: 'Picked up' });
    // Out for delivery after it waited: it was brought to the door.
    expect(await told([waited[0]!, scan('round', 'out_for_delivery', '2026-10-02T08:00:00Z'), ...waited.slice(1)]))
      .toMatchObject({ title: 'It’s arrived', body: 'Delivered at 14:30' });
    // Without its scans, a delivery is told as one.
    vi.mocked(client.recentScans).mockRejectedValueOnce(new Error('down'));
    send.mockClear();
    pending([delivered]);
    await alerts.dispatch();
    expect(send.mock.calls[0]![1]).toMatchObject({ title: 'It’s arrived' });
  });

  it('lets a device that keeps the parcel under a name lead the line with it, as an account\'s notification does', () => {
    // "Birthday gift · one step closer": the sentence is capitalised only to lead the line.
    expect(alerts.payload(row())).toMatchObject({ body: 'One step closer\nExample Town', after_name: 'lowercase' });
    expect(alerts.appPayload(row())).toMatchObject({ link_id: linkId, after_name: 'lowercase' });
    // A line led by a gift's step, and one in a script without capitals, read the same after a name.
    expect(alerts.payload(row({ gift: true, stage: 'out_for_delivery' }))).not.toHaveProperty('after_name');
    expect(alerts.payload(row({ locale: 'zh' }))).not.toHaveProperty('after_name');
    // A sentence whose first word keeps its capital anywhere, as Peek does, keeps it after a name.
    expect(alerts.payload(row({ stage: 'customs' }))).toMatchObject({ body: 'Peek is keeping an eye on it\nExample Town' });
    expect(alerts.payload(row({ stage: 'customs' }))).not.toHaveProperty('after_name');
  });

  it('names the country of a scan whose place is only its code, as the parcel\'s page does', () => {
    expect(alerts.payload(row({ stage: 'delivered', location: 'FR' })).body).toBe('Delivered at 14:30\nFrance');
    expect(alerts.payload(row({ stage: 'delivered', location: 'FR', locale: 'de' })).body).toMatch(/\nFrankreich$/);
    expect(alerts.payload(row({ stage: 'delivered', location: 'Haiger, DE' })).body).toBe('Delivered at 14:30\nHaiger, DE');
  });

  it.each(SUPPORTED_LOCALES)('uses the words an account gets for a parcel without a name, in %s', (locale) => {
    for (const stage of ALL_NOTIFICATION_STAGES) {
      const event = row({ locale, stage, expected_delivery: '2026-10-03', timezone: 'Europe/Zurich' });
      const payload = alerts.payload(event);
      expect(payload.body).toBe(web.payload(event).body);
      expect(payload.lang).toBe(locale);
      expect(payload.title).toBe(web.payload({ ...event, label: '' }).title);
    }
  });

  it('tells a delivery in the time zone its device sent, else on its scan\'s clock as for an account that chose none, else Zurich\'s', () => {
    const scanned = row({ stage: 'delivered', event_time: '2026-10-02T05:30:00-07:00' });
    const zoned = { ...scanned, timezone: 'America/New_York' };
    expect(alerts.payload(zoned).body).toMatch(/^Delivered at 08:30/);
    expect(alerts.appPayload(zoned)).toMatchObject({ aps: { alert: { body: expect.stringMatching(/^Delivered at 08:30/) } } });
    expect(alerts.payload(scanned).body).toMatch(/^Delivered at 05:30/);
    expect(alerts.payload(row({ stage: 'delivered', event_time: '2026-10-02T12:30:00Z' })).body).toMatch(/^Delivered at 14:30/);
    expect(alerts.payload(row({ stage: 'delivered' })).body).toMatch(/^Delivered at 14:30/);
    // A zone this server does not know is none.
    expect(alerts.payload({ ...scanned, timezone: 'Mars/Olympus_Mons' }).body).toMatch(/^Delivered at 05:30/);
    // A gift still on its way keeps its scan's clock to itself, as it keeps its place; its reader's own is no secret.
    expect(alerts.payload({ ...scanned, gift: true }).body).toMatch(/^Delivered at 14:30/);
    expect(alerts.payload({ ...zoned, gift: true }).body).toMatch(/^Delivered at 08:30/);
  });

  it('names an estimate\'s day on the clock of the time zone its device sent, and Zurich\'s without one', () => {
    // 12:40 UTC on 2 October: still the 2nd in Zurich, already the 3rd at UTC+14.
    const expected = row({ stage: 'in_transit', expected_delivery: '2026-10-03' });
    expect(alerts.payload(expected).body).toMatch(/tomorrow/i);
    expect(alerts.payload({ ...expected, timezone: 'Pacific/Kiritimati' }).body).toMatch(/today/i);
    expect(alerts.appPayload({ ...expected, timezone: 'Pacific/Kiritimati' })).toMatchObject({
      aps: { alert: { body: expect.stringMatching(/today/i) } },
    });
  });

  it('lets the browser or the iPhone write a delivery\'s time on its own clock', () => {
    const delivered = row({ stage: 'delivered' });
    const clock = {
      scan_at: '2026-10-02T12:30:00.000Z', body_same_day: 'Delivered at {{time}}\nExample Town',
      body_other_day: 'Delivered on {{date}} at {{time}}\nExample Town', date_locale: 'en-CH',
    };
    expect(alerts.payload(delivered)).toMatchObject(clock);
    expect(alerts.appPayload(delivered)).toMatchObject({
      aps: { 'mutable-content': 1 }, body_12_hour: 'Delivered at 2:30 PM\nExample Town', ...clock,
    });
    // Every alert goes through the iPhone's notification service, which adds the parcel's name.
    const travelling = alerts.appPayload(row());
    expect(travelling.aps).toMatchObject({ 'mutable-content': 1 });
    expect(Object.keys(travelling)).toEqual(['aps', 'link_id', 'push_kind', 'after_name']);
  });

  it.each(SUPPORTED_LOCALES)('announces a gift on its way as one, without the place of the scan, in %s', (locale) => {
    const plain = alerts.payload(row({ locale }));
    const gift = alerts.payload(row({ locale, gift: true }));
    expect(gift.title).not.toBe(plain.title);
    expect(String(gift.title).length).toBeGreaterThan(5);
    expect(plain.body).toBe(`${String(gift.body)}\nExample Town`);
    expect(JSON.stringify(gift)).not.toContain('Example Town');
    // It has arrived: another title, and the place is no secret any more.
    const here = alerts.payload(row({ locale, gift: true, stage: 'delivered', package_stage: 'delivered' }));
    expect(here.title).not.toBe(gift.title);
    expect(here.title).not.toBe(plain.title);
    expect(String(here.body)).toContain('Example Town');
    expect(gift.data).toEqual({ url: `/p/${linkId}`, kind: 'link' });
  });

  it('words a gift in English as its page does', () => {
    expect(alerts.payload(row({ gift: true })).title).toBe('Something’s on its way to you');
    expect(alerts.payload(row({ gift: true, stage: 'delivered', package_stage: 'delivered' })).title).toBe('It’s here');
    // A gift going back is not on its way to anyone.
    expect(alerts.payload(row({ gift: true, stage: 'returned', package_stage: 'returned' })).title).toBe('Returned to sender');
    expect(alerts.payload(row({ gift: true, stage: 'returned', package_stage: 'returned' })).body).toBe('The carrier sent it back');
  });

  it.each(SUPPORTED_LOCALES)('titles a gift with its page\'s words in %s', (locale) => {
    const page: Record<string, string> = messagesFor(locale);
    expect(alerts.payload(row({ locale, gift: true })).title).toBe(page['share.gift.headline']);
    expect(alerts.payload(row({ locale, gift: true, stage: 'delivered', package_stage: 'delivered' })).title).toBe(page['share.gift.here']);
  });

  it('leads a gift\'s line with the step it is at, as its title is the gift', () => {
    expect(alerts.payload(row({ gift: true, stage: 'out_for_delivery' })).body).toBe('Out for delivery · almost there');
    expect(alerts.payload(row({ gift: true, stage: 'customs' })).body).toBe('At customs · Peek is keeping an eye on it');
    // The title has just said that it is on its way.
    expect(alerts.payload(row({ gift: true, stage: 'in_transit' })).body).toBe('One step closer');
    expect(alerts.payload(row({ gift: true, stage: 'delivered', package_stage: 'delivered' })).body).toBe('Delivered at 14:30\nExample Town');
  });

  it('masks the parcel\'s numbers in the scan\'s place for a link that hides its number, as its page does', async () => {
    // Synthetic numbers: the parcel's own, and its delivery partner's, written with a dash.
    const parcel = { tracking_number: '119243210987656789', carrier_data: { delivery_tracking_number: 'TESTPOST987654321' } };
    hiding.mockResolvedValue(new Map([[linkId, parcel]]));
    pending([row({ location: 'Locker TESTPOST-987654321, by 11.92.432109.87656789' })]);
    await alerts.dispatch();
    expect(hiding).toHaveBeenCalledExactlyOnceWith([linkId]);
    const [told, payload] = send.mock.calls[0]!;
    expect(payload?.body).toBe('One step closer\nLocker ••• 4321, by ••• 6789');
    expect(JSON.stringify([told, payload])).not.toMatch(/TESTPOST|TESTSFC/);

    // A number the parcel is not stored with, which one of its scans names after a label and this one's place repeats.
    hiding.mockResolvedValue(new Map([[linkId, { ...parcel, carrier_data: {}, last_status_text: 'In transit',
      tracking_events: [{ description: 'Handed over, tracking number: TESTPOST987654321', location: null }] }]]));
    pending([row({ location: 'Locker TESTPOST987654321' })]);
    await alerts.dispatch();
    expect(send.mock.calls.at(-1)![1]?.body).toBe('One step closer\nLocker ••• 4321');
    // One only a step still ahead names, kept for the carrier the parcel is filed under.
    hiding.mockResolvedValue(new Map([[linkId, { ...parcel, carrier: 'yunexpress', current_stage: 'in_transit', last_status_text: 'In transit',
      carrier_data: { routing: { planned: { number: parcel.tracking_number, carriers: { yunexpress: [{ time: '2099-01-05T10:00:00Z',
        description: 'Handed over to the delivery partner, tracking number: TESTPOST987654321', stage: 'in_transit' }] } } } } }]]));
    pending([row({ location: 'Locker TESTPOST987654321' })]);
    await alerts.dispatch();
    expect(send.mock.calls.at(-1)![1]?.body).toBe('One step closer\nLocker ••• 4321');
    send.mockClear();

    // A link that shows its number is not among the parcels the lookup finds, and its place is told as written.
    hiding.mockResolvedValue(new Map());
    pending([row({ location: 'Locker TESTPOST987654321' })]);
    await alerts.dispatch();
    expect(send.mock.calls[0]![1]?.body).toBe('One step closer\nLocker TESTPOST987654321');

    // Nor is the owner's own alert asked about.
    hiding.mockClear();
    pending([row({ owner: true, location: 'Locker TESTPOST987654321' })]);
    await alerts.dispatch();
    expect(hiding).not.toHaveBeenCalled();
    expect(send.mock.calls[1]![1]?.body).toBe('One step closer\nLocker TESTPOST987654321');

    // When the numbers cannot be read, a viewer is told no place.
    hiding.mockRejectedValue(new Error('down'));
    pending([row({ location: 'Locker TESTPOST987654321' })]);
    await alerts.dispatch();
    expect(send.mock.calls[2]![1]?.body).toBe('One step closer');
  });

  it('tells a viewer no place that names a code or a door, and the owner the place as written', async () => {
    pending([row({ location: 'Door number 12, Example Street' })]);
    await alerts.dispatch();
    expect(send.mock.calls[0]![1]?.body).toBe('One step closer');
    pending([row({ owner: true, location: 'Door number 12, Example Street' })]);
    await alerts.dispatch();
    expect(send.mock.calls[1]![1]?.body).toBe('One step closer\nDoor number 12, Example Street');
    // A delivery's place can be the recipient's door: a viewer is told none.
    pending([row({ stage: 'delivered', package_stage: 'delivered', event_id: 'event-2' })]);
    await alerts.dispatch();
    expect(send.mock.calls[2]![1]?.body).not.toContain('Example Town');
  });

  it('tells a viewer no place that names a recipient detail the parcel holds, nor any place when those could not be read', async () => {
    // Synthetic details, as a carrier's answer stores them (Dachser's recipient and address).
    recipients.mockResolvedValue(new Map([[linkId, { receiver_name: 'Ada Example', receiver_address: '12 Example Street' }]]));
    pending([row({ location: '12 EXAMPLE STREET, Example Town' })]);
    await alerts.dispatch();
    expect(send.mock.calls[0]![1]?.body).toBe('One step closer');
    expect(recipients).toHaveBeenLastCalledWith([linkId], PRIVATE_CARRIER_DATA);
    pending([row({ event_id: 'event-2' })]);
    await alerts.dispatch();
    expect(send.mock.calls[1]![1]?.body).toBe('One step closer\nExample Town');
    pending([row({ owner: true, location: '12 Example Street, Example Town' })]);
    await alerts.dispatch();
    expect(send.mock.calls[2]![1]?.body).toBe('One step closer\n12 Example Street, Example Town');
    recipients.mockRejectedValue(new Error('database down'));
    pending([row({ event_id: 'event-3' })]);
    await alerts.dispatch();
    expect(send.mock.calls[3]![1]?.body).toBe('One step closer');
  });

  it('tells a viewer no place marked for a detail the parcel no longer holds, nor a copy of it, as the page does', async () => {
    const scan = { stage: 'in_transit', description: 'Arrived', location: 'Example Town' };
    recipients.mockResolvedValue(new Map([[linkId, {
      receiver_name: null, tracking_events: [scan, { ...scan, location: 'Ada Example, Example Town', private_place: true }],
    }]]));
    pending([row({ location: 'ADA EXAMPLE, Example Town' })]);
    await alerts.dispatch();
    expect(send.mock.calls[0]![1]?.body).toBe('One step closer');
    pending([row({ event_id: 'event-2' })]);
    await alerts.dispatch();
    expect(send.mock.calls[1]![1]?.body).toBe('One step closer\nExample Town');
    pending([row({ owner: true, location: 'Ada Example, Example Town' })]);
    await alerts.dispatch();
    expect(send.mock.calls[2]![1]?.body).toBe('One step closer\nAda Example, Example Town');
  });

  it('tells the owner of a gift lookup like the owner of any parcel', () => {
    expect(alerts.payload(row({ gift: true, owner: true }))).toEqual(alerts.payload(row()));
  });

  it('does not tell a gift\'s viewer about the announcement its page leaves out', async () => {
    expect(alerts.announces(row({ gift: true, stage: 'registered' }))).toBe(false);
    expect(alerts.announces(row({ gift: true, stage: 'accepted' }))).toBe(true);
    expect(alerts.announces(row({ gift: true, owner: true, stage: 'registered' }))).toBe(true);
    expect(alerts.announces(row({ gift: true, stage: 'registered', package_stage: 'delivered' }))).toBe(true);
    pending([row({ gift: true, stage: 'registered' })]);
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledOnce();
  });

  it('is shown and opened by the service worker as any other notification', async () => {
    const worker = readFileSync(resolve(process.cwd(), 'public/push-sw.js'), 'utf8');
    const listeners: Record<string, (event: unknown) => void> = {};
    const shown: [string, JsonObject][] = [];
    const opened: string[] = [];
    let settled: Promise<unknown> = Promise.resolve();
    runInNewContext(worker, {
      URL,
      caches: { delete: async () => true },
      self: {
        addEventListener: (type: string, listener: (event: unknown) => void) => { listeners[type] = listener; },
        registration: { showNotification: async (title: string, options: JsonObject) => { shown.push([title, options]); } },
        location: { origin: 'https://delivery.example' },
        clients: { matchAll: async () => [], openWindow: async (url: string) => { opened.push(url); } },
      },
    });
    const payload = alerts.payload(row({ gift: true }));
    let pushed: Promise<unknown> = Promise.resolve();
    listeners.push!({ data: { json: () => payload }, waitUntil: (promise: Promise<unknown>) => { pushed = promise; } });
    await pushed;
    expect(shown).toEqual([['Something’s on its way to you', expect.objectContaining({
      body: payload.body, tag: `parcel-link-${linkId}`, lang: 'en', data: { url: `/p/${linkId}`, kind: 'link' },
    })]]);
    listeners.notificationclick!({
      notification: { close: () => undefined, data: shown[0]![1].data },
      waitUntil: (promise: Promise<unknown>) => { settled = promise; },
    });
    await settled;
    // Marked for the page to count the tap as a link's alert opened.
    expect(opened).toEqual([`https://delivery.example/p/${linkId}?opened=push-link`]);
  });

  it('leads the line with the name this browser gave the parcel, which the service never learns', async () => {
    const worker = readFileSync(resolve(process.cwd(), 'public/push-sw.js'), 'utf8');
    const shown = (names: unknown) => async (payload: JsonObject) => {
      const listeners: Record<string, (event: unknown) => void> = {};
      const bodies: unknown[] = [];
      const asked: unknown[] = [];
      runInNewContext(worker, {
        URL,
        caches: {
          delete: async () => true,
          match: async (path: string, options: unknown) => {
            asked.push([path, options]);
            if (names instanceof Error) throw names;
            return names ? new Response(JSON.stringify(names)) : undefined;
          },
        },
        self: {
          addEventListener: (type: string, listener: (event: unknown) => void) => { listeners[type] = listener; },
          registration: { showNotification: async (_title: string, options: JsonObject) => { bodies.push(options.body); } },
          location: { origin: 'https://delivery.example' },
          clients: { matchAll: async () => [] },
        },
      });
      let pushed: Promise<unknown> = Promise.resolve();
      listeners.push!({ data: { json: () => payload }, waitUntil: (promise: Promise<unknown>) => { pushed = promise; } });
      await pushed;
      return { body: bodies[0], asked };
    };
    const named = shown({ [linkId]: 'Birthday gift', other: 'Shoes' });
    expect(await named(alerts.payload(row()))).toEqual({
      body: 'Birthday gift · one step closer\nExample Town',
      asked: [['/__peek/parcels/names', { cacheName: 'peek-preferences' }]],
    });
    expect((await named(alerts.payload(row({ gift: true, stage: 'out_for_delivery' })))).body).toBe('Birthday gift · Out for delivery · almost there');
    expect((await named(alerts.payload(row({ link_id: 'unnamed12345' })))).body).toBe('One step closer\nExample Town');
    // Without the names, or where they can't be read, the line the service sent.
    expect((await shown(null)(alerts.payload(row()))).body).toBe('One step closer\nExample Town');
    expect((await shown(new Error('blocked'))(alerts.payload(row()))).body).toBe('One step closer\nExample Town');
    // A parcel of an account already has its name, and the worker asks for none.
    expect(await named(web.payload(row({ label: 'Books' })))).toEqual({ body: 'Books · one step closer\nExample Town', asked: [] });
  });
});

describe('when an alert ends', () => {
  it.each(['delivered', 'returned'])('ends once the %s notification is sent', async (stage) => {
    pending([row({ stage, package_stage: stage })]);
    const counted = vi.spyOn(metrics, 'recordParcelAlertRemoved');
    expect(await alerts.dispatch()).toMatchObject({ attempted: 1, sent: 1 });
    expect(send).toHaveBeenCalledOnce();
    expect(removed).toHaveBeenCalledExactlyOnceWith('alert-1');
    expect(send.mock.invocationCallOrder[0]).toBeLessThan(removed.mock.invocationCallOrder[0]!);
    expect(counted).toHaveBeenCalledExactlyOnceWith('delivered');
    // The alert went with what it handled: nothing is recorded for it.
    expect(handled).not.toHaveBeenCalled();
  });

  it('tells the return when the later scans of the batch only carry the parcel back', async () => {
    pending([row({ event_id: 'event-1', stage: 'returned', occurred_at: '2026-10-02T09:00:00Z', package_stage: 'returned' }),
      row({ event_id: 'event-2', stage: 'in_transit', occurred_at: '2026-10-02T12:30:00Z', package_stage: 'returned' })]);
    expect(await alerts.dispatch()).toMatchObject({ attempted: 1, sent: 1 });
    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.calls[0]![0]).toMatchObject({ event_id: 'event-1', stage: 'returned' });
  });

  it('stays on for a return held on the schedule, and tells its later scans as the trip back', async () => {
    const held = (changes: JsonObject) => row({ package_stage: 'returned', return_held: true, ...changes });
    pending([held({ event_id: 'event-1', stage: 'returned', occurred_at: '2026-10-02T09:00:00Z' }),
      held({ event_id: 'event-2', stage: 'in_transit', occurred_at: '2026-10-02T12:30:00Z' })]);
    await alerts.dispatch();
    expect(send.mock.calls[0]![0]).toMatchObject({ event_id: 'event-1', stage: 'returned' });
    // A delivery-only preset tells nothing of the trip back, and stays on as well.
    pending([held({ event_id: 'event-3', stage: 'in_transit', occurred_at: '2026-10-02T12:35:00Z' }),
      held({ alert_id: 'alert-2', preset: 'delivery', event_id: 'event-3', stage: 'in_transit', occurred_at: '2026-10-02T12:35:00Z' })]);
    await alerts.dispatch();
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1]![0]).toMatchObject({ event_id: 'event-3', stage: 'returned' });
    expect(removed).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledTimes(3);
  });

  it('stays on for a while after telling a return, in case the carrier calls it off', async () => {
    pending([row({ event_id: 'event-1', stage: 'returned', package_stage: 'returned', return_followed: true })]);
    expect(await alerts.dispatch()).toMatchObject({ attempted: 1, sent: 1 });
    expect(send.mock.calls[0]![0]).toMatchObject({ event_id: 'event-1', stage: 'returned' });
    expect(removed).not.toHaveBeenCalled();
    pending([row({ event_id: 'event-2', stage: 'returned', package_stage: 'returned', return_followed: false })]);
    await alerts.dispatch();
    expect(removed).toHaveBeenCalledExactlyOnceWith('alert-1');
  });

  it('stays on after telling a delivery only a provider reported, in case the carrier disputes it', async () => {
    pending([row({ event_id: 'event-1', stage: 'delivered', package_stage: 'delivered', unconfirmed_delivery: true })]);
    expect(await alerts.dispatch()).toMatchObject({ attempted: 1, sent: 1 });
    expect(send.mock.calls[0]![0]).toMatchObject({ event_id: 'event-1', stage: 'delivered' });
    expect(removed).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
    // The carrier calls it off: the alert tells the parcel is out again.
    pending([row({ event_id: 'event-2', stage: 'out_for_delivery', package_stage: 'out_for_delivery' })]);
    await alerts.dispatch();
    expect(send.mock.calls[1]![0]).toMatchObject({ event_id: 'event-2', stage: 'out_for_delivery' });
    pending([row({ event_id: 'event-3', stage: 'delivered', package_stage: 'delivered', unconfirmed_delivery: false })]);
    await alerts.dispatch();
    expect(removed).toHaveBeenCalledExactlyOnceWith('alert-1');
  });

  it('ends with the journey even when its preset does not announce the last scan', async () => {
    pending([row({ preset: 'delivery', stage: 'returned', package_stage: 'returned' })]);
    expect(await alerts.dispatch()).toMatchObject({ attempted: 0, sent: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(removed).toHaveBeenCalledExactlyOnceWith('alert-1');
  });

  it('stays on while the parcel is on its way', async () => {
    pending([row({ stage: 'out_for_delivery', package_stage: 'out_for_delivery' })]);
    await alerts.dispatch();
    expect(removed).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledOnce();
  });

  it.each([404, 410])('is removed when the push service answers %i for its subscription', async (statusCode) => {
    pending([row(), row({ alert_id: 'alert-2', endpoint: `${endpoint}-2` })]);
    send.mockRejectedValueOnce(refused(statusCode));
    const counted = vi.spyOn(metrics, 'recordParcelAlertRemoved');
    expect(await alerts.dispatch()).toEqual({ attempted: 2, sent: 1, failed: 0, expired: 1 });
    expect(removed).toHaveBeenCalledExactlyOnceWith('alert-1');
    expect(counted).toHaveBeenCalledExactlyOnceWith('expired');
    // The other alert of the link is not affected.
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-2', ['event-1']);
  });

  it.each([[0, refused(400)], [1, refused(400)], [0, refused(422)]])(
    'does not repeat a failed send, and counts it (after %i earlier failures)', async (before, failure) => {
      pending([row({ failures: before })]);
      send.mockRejectedValue(failure);
      const sent = vi.spyOn(metrics, 'recordParcelAlertSent');
      const logged = vi.spyOn(observability, 'logOperationalEvent');
      const report = vi.spyOn(observability, 'captureOperationalError');
      // A visitor's endpoint that fails is no error of the service: nothing is reported.
      expect(await alerts.dispatch()).toEqual({ attempted: 1, sent: 0, failed: 0, expired: 0 });
      expect(send).toHaveBeenCalledOnce();
      expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
      expect(failures).toHaveBeenCalledExactlyOnceWith('alert-1', before + 1);
      expect(removed).not.toHaveBeenCalled();
      expect(sent).toHaveBeenCalledExactlyOnceWith('failed', 'web');
      expect(logged).toHaveBeenCalledExactlyOnceWith('parcel_link_alerts_failed', {
        failed: 1, errors: `web ${failure.statusCode} Error: Received unexpected response code`,
      }, 'error');
      expect(report).not.toHaveBeenCalled();
      for (const [, details] of logged.mock.calls) expect(JSON.stringify(details)).not.toMatch(/synthetic|k7Qm2xHd9RtW/);
    },
  );

  it.each([
    ['the network', new Error('socket hang up'), 'Error: socket hang up'],
    ['VAPID settings it cannot sign with', new Error('Vapid private key should be 32 bytes long when decoded.'),
      'Error: Vapid private key should be 32 bytes long when decoded.'],
    ['an outage', refused(503), '503 Error: Received unexpected response code'],
    ['a limit', refused(429), '429 Error: Received unexpected response code'],
    ['its VAPID signature', refused(401), '401 Error: Received unexpected response code'],
    ['its VAPID key', refused(403), '403 Error: Received unexpected response code'],
    ['a notice too large', refused(413), '413 Error: Received unexpected response code'],
  ])('does not repeat a send that failed on the server\'s side (%s), nor count it', async (_, failure, error) => {
    pending([row({ failures: 2 }), row({ alert_id: 'alert-2', endpoint: `${endpoint}-2` })]);
    send.mockRejectedValue(failure);
    const sent = vi.spyOn(metrics, 'recordParcelAlertSent');
    const logged = vi.spyOn(observability, 'logOperationalEvent');
    // One outage of a browser's push service, or a bad VAPID setting, ends nobody's alert.
    expect(await alerts.dispatch()).toEqual({ attempted: 2, sent: 0, failed: 0, expired: 0 });
    expect(send).toHaveBeenCalledTimes(2);
    expect(removed).not.toHaveBeenCalled();
    expect(failures).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledWith('alert-1', ['event-1']);
    expect(handled).toHaveBeenCalledWith('alert-2', ['event-1']);
    expect(sent.mock.calls).toEqual([['failed', 'web'], ['failed', 'web']]);
    // The two alike failures are one error, counted twice.
    expect(logged).toHaveBeenCalledExactlyOnceWith('parcel_link_alerts_failed', { failed: 2, errors: `web ${error} x2` }, 'error');
  });

  it('names each failure of the pass in its log line, without the endpoint, its host or the link', async () => {
    pending([row(), row({ alert_id: 'alert-2', endpoint: `${endpoint}-2` }), row({ alert_id: 'alert-3', endpoint: `${endpoint}-3` })]);
    send
      .mockRejectedValueOnce(refused(400))
      .mockRejectedValueOnce(new TypeError('fetch failed', {
        cause: Object.assign(new Error('connect ECONNREFUSED 203.0.113.7:443'), { code: 'ECONNREFUSED' }),
      }))
      .mockRejectedValueOnce(Object.assign(new Error(`getaddrinfo ENOTFOUND fcm.googleapis.com for ${endpoint}-3 (${linkId})`), {
        code: 'ENOTFOUND',
      }));
    const logged = vi.spyOn(observability, 'logOperationalEvent');
    await alerts.dispatch();
    expect(logged).toHaveBeenCalledExactlyOnceWith('parcel_link_alerts_failed', {
      failed: 3,
      errors: 'web 400 Error: Received unexpected response code | web ECONNREFUSED TypeError: fetch failed'
        + ' | web ENOTFOUND Error: getaddrinfo ENOTFOUND <host> for <url> (<token>)',
    }, 'error');
    for (const [, details] of logged.mock.calls) expect(JSON.stringify(details)).not.toMatch(/synthetic|k7Qm2xHd9RtW|203\.0\.113/);
  });

  it('names what an app\'s push service answered', () => {
    expect(linkAlertFailure(new APNsError(400, 'BadDeviceToken'), 'apns')).toBe('apns 400 BadDeviceToken APNsError: BadDeviceToken');
    expect(linkAlertFailure(new UnifiedPushError(413), 'unifiedpush'))
      .toBe('unifiedpush 413 payload_too_large UnifiedPushError: The UnifiedPush endpoint returned HTTP 413');
    expect(linkAlertFailure(new NonPublicAddressError(), 'unifiedpush'))
      .toBe('unifiedpush non_public_address NonPublicAddressError: The push endpoint does not resolve to public addresses only');
    expect(linkAlertFailure(new Error(`Device ${'Fc_m-'.repeat(10)} at 2001:db8::7 refused RR123456789FR`), 'fcm'))
      .toBe('fcm Error: Device <token> at <ip> refused RR<num>FR');
  });

  it('is removed after three failed sends in a row, and starts over after one that worked', async () => {
    pending([row({ failures: 2 })]);
    send.mockRejectedValueOnce(refused(400));
    const counted = vi.spyOn(metrics, 'recordParcelAlertRemoved');
    await alerts.dispatch();
    expect(removed).toHaveBeenCalledExactlyOnceWith('alert-1');
    expect(counted).toHaveBeenCalledExactlyOnceWith('failed');
    expect(failures).not.toHaveBeenCalled();

    await alerts.dispatch();
    expect(failures).toHaveBeenCalledExactlyOnceWith('alert-1', 0);
    expect(removed).toHaveBeenCalledOnce();
  });

  it('records the alert it sent when the server starts shutting down, and sends no other', async () => {
    pending([row(), row({ alert_id: 'alert-2', endpoint: `${endpoint}-2` })]);
    const controller = new AbortController();
    send.mockImplementation(async () => { controller.abort(new Error('draining')); });
    await expect(alerts.dispatch(controller.signal)).rejects.toThrow('draining');
    expect(send).toHaveBeenCalledOnce();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
  });
});

describe('alerts beside the account notifications', () => {
  const summary = (sent: number) => ({ attempted: sent, sent, failed: 0, expired: 0 });

  it('sends link alerts on top of the account channels, after them', async () => {
    const order: string[] = [];
    const channel = (name: string, sent: number) => ({ dispatch: async () => { order.push(name); return summary(sent); } }) as never;
    const composite = new CompositePushNotificationService(channel('web', 2), channel('native', 1), channel('links', 3));
    expect(await composite.dispatch()).toEqual({ ...summary(6), sentByChannel: { web: 2, native: 1, link_alert: 3 } });
    expect(order).toEqual(['web', 'native', 'links']);
  });

  it('still sends account notifications when the alert queue fails', async () => {
    const outage = new Error('relation "pending_parcel_link_alerts" does not exist');
    const composite = new CompositePushNotificationService(
      { dispatch: async () => summary(2) } as never, null, { dispatch: async () => { throw outage; } } as never,
    );
    await expect(composite.dispatch()).rejects.toMatchObject({ errors: [outage], summary: { ...summary(2), sentByChannel: { web: 2 } } });
  });

  it('counts the alerts a dispatch sent before part of it failed', async () => {
    const partial = new PushDispatchError([new Error('The delivery database is unreachable')], summary(1));
    const composite = new CompositePushNotificationService(
      { dispatch: async () => summary(2) } as never, null, { dispatch: async () => { throw partial; } } as never,
    );
    await expect(composite.dispatch()).rejects.toMatchObject({
      errors: [partial], summary: { ...summary(3), sentByChannel: { web: 2, link_alert: 1 } },
    });
  });

  it('sends on the channels this server has, the Android app\'s inbox always', async () => {
    const { default: webpush } = await import('web-push');
    const keys = webpush.generateVAPIDKeys();
    vi.stubEnv('VAPID_PUBLIC_KEY', keys.publicKey);
    vi.stubEnv('VAPID_SUBJECT', 'mailto:push@example.com');
    vi.stubEnv('VAPID_PRIVATE_KEY', keys.privateKey);
    const configured = pushServices(client);
    expect(configured.linkAlerts).toBeInstanceOf(ParcelLinkAlertService);
    expect(configured.linkAlerts!.web).toBe(configured.web);
    // UnifiedPush signs with the same VAPID key as the browsers.
    expect(configured.linkAlerts!.unifiedpush).toBe(configured.unifiedpush);
    expect(configured.unifiedpush).not.toBeNull();
    expect(configured.linkAlerts!.native).toBeNull();
    vi.stubEnv('VAPID_PUBLIC_KEY', '');
    vi.stubEnv('VAPID_PRIVATE_KEY', '');
    expect(pushServices(client).linkAlerts).toMatchObject({ web: null, native: null, fcm: null, unifiedpush: null });
    expect(pushServices(client).linkAlerts!.inbox).toBe(pushServices(client).inbox);
    vi.stubEnv('APNS_TEAM_ID', 'TEAM000000');
    vi.stubEnv('APNS_KEY_ID', 'KEY0000000');
    vi.stubEnv('APNS_PRIVATE_KEY', apnsKey());
    vi.stubEnv('APNS_BUNDLE_ID', 'com.example.peek');
    const app = pushServices(client);
    expect(app.linkAlerts!.web).toBeNull();
    expect(app.linkAlerts!.native).toBe(app.native);
  });
});

describe('alerts in the iPhone app', () => {
  // A synthetic device token: APNs never issued it.
  const token = 'cd'.repeat(32);
  const appRow = (changes: JsonObject = {}) => row({
    endpoint: null, p256dh: null, auth: null, apns_token: token, apns_environment: 'development', ...changes,
  });
  let native: NativePushNotificationService;
  let apns: MockInstance<NativePushNotificationService['send']>;

  beforeEach(() => {
    native = new NativePushNotificationService(client, 'TEAM000000', 'KEY0000000', apnsKey(), 'com.example.peek', () => now / 1_000);
    apns = vi.spyOn(native, 'send').mockResolvedValue();
    alerts = new ParcelLinkAlertService(web, native);
  });

  it('sends an iPhone\'s alert through APNs in the words a browser gets, for the app to open the link', async () => {
    const queue = pending([row(), appRow({ alert_id: 'alert-2', locale: 'fr' })]);
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toEqual({ attempted: 2, sent: 2, failed: 0, expired: 0 });
    expect(queue).toHaveBeenCalledExactlyOnceWith({ web: true, apns: true, fcm: false, unifiedpush: false, inbox: false });
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ alert_id: 'alert-1' }), expect.anything());
    const words = alerts.payload(appRow({ locale: 'fr' }));
    expect(apns).toHaveBeenCalledExactlyOnceWith({ token, environment: 'development' }, {
      aps: { alert: { title: words.title, body: words.body }, sound: 'default', badge: 1, 'thread-id': `link-${linkId}`, 'mutable-content': 1 },
      link_id: linkId, push_kind: 'link', after_name: 'lowercase',
    }, `link-${linkId}`);
    // Neither the parcel's own id nor its number: the app knows the link only.
    expect(JSON.stringify(apns.mock.calls)).not.toContain('package-1');
    expect(handled.mock.calls).toEqual([['alert-1', ['event-1']], ['alert-2', ['event-1']]]);
    expect(counted.mock.calls).toEqual([['sent', 'web'], ['sent', 'ios']]);
  });

  it('passes over an alert on an iPhone the parcel\'s owner gets the app\'s account notifications on', async () => {
    pending([appRow({ account_endpoint: true })]);
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toEqual({ attempted: 0, sent: 0, failed: 0, expired: 0 });
    expect(apns).not.toHaveBeenCalled();
    expect(handled).toHaveBeenCalledExactlyOnceWith('alert-1', ['event-1']);
    expect(counted).toHaveBeenCalledExactlyOnceWith('skipped', 'ios');
  });

  it.each([new APNsError(410, 'Unregistered'), new APNsError(400, 'BadDeviceToken')])(
    'is removed when APNs says the token is gone (%s)', async (error) => {
      pending([appRow()]);
      apns.mockRejectedValue(error);
      const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
      expect(await alerts.dispatch()).toEqual({ attempted: 1, sent: 0, failed: 0, expired: 1 });
      expect(removed).toHaveBeenCalledExactlyOnceWith('alert-1');
      expect(counted).toHaveBeenCalledExactlyOnceWith('expired', 'ios');
    },
  );

  it('counts another refusal as a failed send, as for a browser', async () => {
    pending([appRow()]);
    apns.mockRejectedValue(new APNsError(400, 'PayloadTooLarge'));
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toEqual({ attempted: 1, sent: 0, failed: 0, expired: 0 });
    expect(failures).toHaveBeenCalledExactlyOnceWith('alert-1', 1);
    expect(removed).not.toHaveBeenCalled();
    expect(counted).toHaveBeenCalledExactlyOnceWith('failed', 'ios');
  });

  it.each([
    ['refuses the server\'s own signing key', new APNsError(403, 'InvalidProviderToken')],
    ['refuses the app\'s topic', new APNsError(400, 'BadTopic')],
    ['is down', new APNsError(503, 'ServiceUnavailable')],
    ['cannot be reached', new TypeError('fetch failed')],
  ])('keeps the alert and its count when APNs %s', async (_, error) => {
    pending([appRow({ failures: 2 })]);
    apns.mockRejectedValue(error);
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    await alerts.dispatch();
    expect(removed).not.toHaveBeenCalled();
    expect(failures).not.toHaveBeenCalled();
    expect(counted).toHaveBeenCalledExactlyOnceWith('failed', 'ios');
  });

  it('reads only the alerts of the channels this server sends on', async () => {
    const queue = pending([]);
    await new ParcelLinkAlertService(null, native).dispatch();
    await new ParcelLinkAlertService(web).dispatch();
    expect(queue.mock.calls).toEqual([[{ web: false, apns: true, fcm: false, unifiedpush: false, inbox: false }], [{ web: true, apns: false, fcm: false, unifiedpush: false, inbox: false }]]);
    expect(() => new ParcelLinkAlertService(null, null)).toThrow(TypeError);
  });
});

describe('alerts in the Android app', () => {
  // A synthetic registration token and service account key: FCM and Google never issued them.
  const token = `synthetic:${'Fc_m-'.repeat(30)}`;
  const appRow = (changes: JsonObject = {}) => row({
    endpoint: null, p256dh: null, auth: null, apns_token: null, apns_environment: null, fcm_token: token, ...changes,
  });
  const rsaKey = () => generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
  let fcm: FcmPushNotificationService;
  let android: MockInstance<FcmPushNotificationService['send']>;

  beforeEach(() => {
    fcm = new FcmPushNotificationService(client, 'synthetic-project', 'sender@synthetic-project.example', rsaKey(), () => now / 1_000);
    android = vi.spyOn(fcm, 'send').mockResolvedValue();
    alerts = new ParcelLinkAlertService(web, null, fcm);
  });

  it('sends an Android phone\'s alert through FCM in the words an iPhone gets', async () => {
    const queue = pending([row(), appRow({ alert_id: 'alert-2', locale: 'fr' })]);
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toEqual({ attempted: 2, sent: 2, failed: 0, expired: 0 });
    expect(queue).toHaveBeenCalledExactlyOnceWith({ web: true, apns: false, fcm: true, unifiedpush: false, inbox: false });
    expect(android).toHaveBeenCalledExactlyOnceWith({ token, environment: 'production' }, alerts.appPayload(appRow({ locale: 'fr' })), `link-${linkId}`);
    expect(JSON.stringify(android.mock.calls)).not.toContain('package-1');
    expect(counted.mock.calls).toEqual([['sent', 'web'], ['sent', 'android']]);
  });

  it('passes over an alert on a phone the parcel\'s owner gets the app\'s account notifications on', async () => {
    pending([appRow({ account_endpoint: true })]);
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toEqual({ attempted: 0, sent: 0, failed: 0, expired: 0 });
    expect(android).not.toHaveBeenCalled();
    expect(counted).toHaveBeenCalledExactlyOnceWith('skipped', 'android');
  });

  it.each([new FCMError(404, 'UNREGISTERED'), new FCMError(400, 'INVALID_ARGUMENT', true)])(
    'is removed when FCM says the token is gone (%s)', async (error) => {
      pending([appRow()]);
      android.mockRejectedValue(error);
      const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
      expect(await alerts.dispatch()).toEqual({ attempted: 1, sent: 0, failed: 0, expired: 1 });
      expect(removed).toHaveBeenCalledExactlyOnceWith('alert-1');
      expect(counted).toHaveBeenCalledExactlyOnceWith('expired', 'android');
    },
  );

  it('counts another refusal as a failed send', async () => {
    pending([appRow()]);
    android.mockRejectedValue(new FCMError(403, 'SENDER_ID_MISMATCH'));
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    expect(await alerts.dispatch()).toEqual({ attempted: 1, sent: 0, failed: 0, expired: 0 });
    expect(failures).toHaveBeenCalledExactlyOnceWith('alert-1', 1);
    expect(removed).not.toHaveBeenCalled();
    expect(counted).toHaveBeenCalledExactlyOnceWith('failed', 'android');
  });

  it.each([
    ['Google refuses the server\'s service account', new FCMAuthError(400, 'invalid_grant')],
    ['FCM refuses the service account\'s rights', new FCMError(403, 'PERMISSION_DENIED')],
    ['FCM is down', new FCMError(503, 'UNAVAILABLE')],
    ['FCM limits the server', new FCMError(429, 'QUOTA_EXCEEDED')],
    ['FCM cannot be reached', new TypeError('fetch failed')],
  ])('keeps the alert and its count when %s', async (_, error) => {
    pending([appRow({ failures: 2 })]);
    android.mockRejectedValue(error);
    const counted = vi.spyOn(metrics, 'recordParcelAlertSent');
    await alerts.dispatch();
    expect(removed).not.toHaveBeenCalled();
    expect(failures).not.toHaveBeenCalled();
    expect(counted).toHaveBeenCalledExactlyOnceWith('failed', 'android');
  });

  it('runs on a server that sends through FCM alone, on its clock', async () => {
    const queue = pending([appRow()]);
    const alone = new ParcelLinkAlertService(null, null, fcm);
    expect(alone.now()).toBe(now);
    expect(await alone.dispatch()).toMatchObject({ sent: 1 });
    expect(queue).toHaveBeenCalledExactlyOnceWith({ web: false, apns: false, fcm: true, unifiedpush: false, inbox: false });
  });
});
