import { generateKeyPairSync } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SUPPORTED_LOCALES } from '../lib/locale';
import * as observability from './observability';
import { PickupReminderService, PickupReminderWorker, reminderTimes } from './pickupReminders';
import { FcmPushNotificationService, fcmData, pickupReminderNotification } from './push';
import type { PickupReminderReader } from './supabase';
import type { JsonObject } from './types';

// Synthetic ids, names and places.
const parcelID = '33333333-3333-4333-8333-333333333333';
const linkID = 'k7Qm2xHd9RtW';
const row = {
  id: 'delivery', lease_token: 'lease', package_id: parcelID, link_id: null, label: 'New trainers', carrier: 'dhl', locale: 'en',
  subscription_id: 'browser', pickup_point: 'Example Kiosk\nKioskweg 2, 8888 Kioskdorf', location: 'Kioskdorf', tracking_number: 'PRIVATE',
};
const alert = { ...row, link_id: linkID, alert_id: 'alert', subscription_id: null, label: 'PRIVATE', pickup_point: null, location: null };

describe('"Last day to collect is tomorrow"', () => {
  it('names the parcel and the pickup point, and opens the parcel', () => {
    const { web, native } = pickupReminderNotification(row);
    const title = 'Last day to collect is tomorrow';
    const body = 'New trainers · waiting at the pickup point\nExample Kiosk';
    expect(web).toMatchObject({ title, body, lang: 'en', tag: `parcel-${parcelID}`, data: { url: `/?parcel=${parcelID}`, kind: 'pickup-reminder' } });
    expect(native).toEqual({ aps: { alert: { title, body }, sound: 'default', badge: 1, 'thread-id': parcelID }, parcel_id: parcelID, push_kind: 'pickup-reminder' });
    expect(fcmData(native)).toEqual({ title, body, parcel_id: parcelID, push_kind: 'pickup-reminder' });
    expect(JSON.stringify([web, native])).not.toMatch(/PRIVATE|Kioskweg/);
  });

  it('keeps a pickup point as its carrier writes it, and else says the scan\'s place, or none', () => {
    expect(pickupReminderNotification({ ...row, pickup_point: 'Відділення №12\nКиїв' }).web.body).toBe('New trainers · waiting at the pickup point\nВідділення №12');
    expect(pickupReminderNotification({ ...row, pickup_point: null }).web.body).toBe('New trainers · waiting at the pickup point\nKioskdorf');
    expect(pickupReminderNotification({ ...row, label: '', pickup_point: null, location: null }).web.body).toBe('Waiting at the pickup point');
  });

  it('has no name for a link\'s alert, whose device adds the one it keeps, and opens the link', () => {
    const { web, native } = pickupReminderNotification(alert);
    expect(web).toMatchObject({ body: 'Waiting at the pickup point', tag: `parcel-link-${linkID}`, link_id: linkID, after_name: 'lowercase', data: { url: `/p/${linkID}`, kind: 'pickup-reminder' } });
    expect(native).toMatchObject({ aps: { 'thread-id': `link-${linkID}`, 'mutable-content': 1 }, link_id: linkID, after_name: 'lowercase', push_kind: 'pickup-reminder' });
    expect(native).not.toHaveProperty('parcel_id');
    expect(JSON.stringify([web, native])).not.toMatch(/PRIVATE/);
  });

  it('is kept for a phone that is off until the last day begins, not a day as other notifications are', async () => {
    const key = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
    const fcm = new FcmPushNotificationService({} as never, 'project', 'server@example.com', key);
    const send = vi.spyOn(fcm.fcm, 'send').mockResolvedValue(undefined);
    const { native } = pickupReminderNotification(row);
    await fcm.send({ ...row, token: 'token', expires_at: new Date(Date.now() + 14 * 3_600_000).toISOString() }, native);
    await fcm.send({ ...row, token: 'token' }, native);
    const [reminder, other] = send.mock.calls.map((call) => call[3]!);
    expect(reminder).toBeGreaterThan(14 * 3_600 - 60);
    expect(reminder).toBeLessThanOrEqual(14 * 3_600);
    expect(other).toBe(86_400);
  });

  it('has words of its own in every language', () => {
    const titles = SUPPORTED_LOCALES.map((locale) => pickupReminderNotification({ ...row, locale }).web.title);
    expect(titles.every((title) => typeof title === 'string' && title.length > 5)).toBe(true);
    expect(new Set(titles).size).toBe(titles.length);
  });
});

const at = (time: string) => Date.parse(time);
const reader = (changes: Partial<PickupReminderReader> = {}): PickupReminderReader => ({
  packageId: parcelID, userId: 'account', alertId: null, lastDay: '2026-12-28', timezone: 'Europe/Zurich',
  joinedAt: at('2026-12-18T08:00:00Z'), readyAt: at('2026-12-21T12:00:00Z'), askedAt: null, answeredAt: null, ...changes,
});

describe('when a reader is reminded', () => {
  it('is 10:00 to 20:00 the day before, on the reader\'s clock', () => {
    expect(reminderTimes(reader(), 'Europe/Zurich')).toEqual({
      askFrom: at('2026-12-27T08:30:00Z'), from: at('2026-12-27T09:00:00Z'), until: at('2026-12-27T19:00:00Z'), lastDayBegins: at('2026-12-27T23:00:00Z'),
    });
    expect(reminderTimes(reader(), 'America/New_York')).toMatchObject({ from: at('2026-12-27T15:00:00Z') });
    // The clocks go forward in the night before the reminder.
    expect(reminderTimes(reader({ lastDay: '2026-03-30', joinedAt: null, readyAt: null }), 'Europe/Zurich')).toMatchObject({ from: at('2026-03-29T08:00:00Z') });
  });

  it('is never for a parcel its carrier gave a day or less to collect, or one just added', () => {
    expect(reminderTimes(reader({ readyAt: at('2026-12-26T22:59:00Z') }), 'Europe/Zurich')).not.toBeNull();
    expect(reminderTimes(reader({ readyAt: at('2026-12-26T23:00:00Z') }), 'Europe/Zurich')).toBeNull();
    expect(reminderTimes(reader({ readyAt: at('2026-12-28T06:00:00Z') }), 'Europe/Zurich')).toBeNull();
    expect(reminderTimes(reader({ joinedAt: at('2026-12-27T08:59:00Z') }), 'Europe/Zurich')).not.toBeNull();
    expect(reminderTimes(reader({ joinedAt: at('2026-12-27T09:00:00Z') }), 'Europe/Zurich')).toBeNull();
    expect(reminderTimes(reader({ lastDay: 'soon' }), 'Europe/Zurich')).toBeNull();
  });
});

const parcel: JsonObject = {
  id: parcelID, carrier: 'swiss-post', tracking_number: 'TESTPARCEL983456', current_stage: 'ready_for_pickup', sync_status: 'ok',
  last_synced_at: '2026-12-27T02:00:00Z', carrier_data: {},
};

function fixture(readers: PickupReminderReader[], now: string, { deliveries = [] as JsonObject[], email = true, row: stored = parcel } = {}) {
  const client = {
    pickupReminderReaders: vi.fn().mockResolvedValue(readers), queuePickupReminder: vi.fn().mockResolvedValue('push'),
    enqueueSyncJob: vi.fn().mockResolvedValue({ row: {}, queued: true }), getPackage: vi.fn().mockResolvedValue(stored),
    claimPickupReminderPush: vi.fn().mockResolvedValue(deliveries), finishPickupReminderPush: vi.fn().mockResolvedValue(undefined),
    updatePushSubscription: vi.fn(), updateNativePushDevice: vi.fn(), deleteParcelLinkAlert: vi.fn().mockResolvedValue(undefined),
  };
  const web = { send: vi.fn().mockResolvedValue(undefined) };
  const native = { send: vi.fn().mockResolvedValue(undefined), isExpired: vi.fn().mockReturnValue(false) };
  const emails = { remind: vi.fn().mockResolvedValue({ sent: 0, failed: 0, skipped: 0 }) };
  const service = new PickupReminderService(client as never, web as never, native as never);
  service.emails = email ? emails : null;
  service.wakeSync = vi.fn();
  service.now = () => at(now);
  return { service, client, web, native, emails };
}

describe('the reminders of a parcel\'s last day to collect', () => {
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it('asks the carrier again half an hour before, once per parcel, ahead of the schedule', async () => {
    const link = reader({ userId: null, alertId: 'alert' });
    const { service, client } = fixture([reader(), link], '2026-12-27T08:31:00Z');
    await service.dispatch();
    expect(client.enqueueSyncJob).toHaveBeenCalledExactlyOnceWith({ userId: 'account', packageId: parcelID, reason: 'reminder' });
    expect(service.wakeSync).toHaveBeenCalledOnce();
    expect(client.queuePickupReminder).not.toHaveBeenCalled();
  });

  it('does nothing before then, nor in the evening', async () => {
    for (const now of ['2026-12-27T08:29:00Z', '2026-12-27T19:00:00Z', '2026-12-28T10:00:00Z']) {
      const { service, client } = fixture([reader({ answeredAt: at(now) - 60_000 })], now);
      await service.dispatch();
      expect(client.enqueueSyncJob).not.toHaveBeenCalled();
      expect(client.queuePickupReminder).not.toHaveBeenCalled();
    }
  });

  it('reminds at 10:00 once the carrier has just said that the parcel still waits, until its last day begins', async () => {
    const answered = reader({ askedAt: at('2026-12-27T08:31:00Z'), answeredAt: at('2026-12-27T08:31:09Z') });
    const early = fixture([answered], '2026-12-27T08:59:00Z');
    await early.service.dispatch();
    expect(early.client.queuePickupReminder).not.toHaveBeenCalled();
    const due = fixture([answered], '2026-12-27T09:00:00Z');
    await due.service.dispatch();
    expect(due.client.queuePickupReminder).toHaveBeenCalledExactlyOnceWith(answered, new Date('2026-12-27T23:00:00Z'), true);
    expect(due.client.enqueueSyncJob).not.toHaveBeenCalled();
    expect(due.emails.remind).toHaveBeenCalledOnce();
  });

  it('never reminds without a fresh answer: it asks again half an hour after the last time', async () => {
    const silent = (askedAt: string) => reader({ askedAt: at(askedAt), answeredAt: at('2026-12-27T02:00:00Z') });
    const waits = fixture([silent('2026-12-27T08:45:00Z')], '2026-12-27T09:05:00Z');
    await waits.service.dispatch();
    expect(waits.client.enqueueSyncJob).not.toHaveBeenCalled();
    const again = fixture([silent('2026-12-27T08:31:00Z')], '2026-12-27T09:05:00Z');
    await again.service.dispatch();
    expect(again.client.enqueueSyncJob).toHaveBeenCalledOnce();
    for (const { client } of [waits, again]) expect(client.queuePickupReminder).not.toHaveBeenCalled();
  });

  it('leaves a carrier alone whose next check is put off', async () => {
    const { service, client } = fixture([reader()], '2026-12-27T09:05:00Z', {
      row: { ...parcel, carrier_data: { routing: { version: 1, configured_carrier: 'swiss-post', next_check_at: '2026-12-27T12:00:00Z' } } },
    });
    await service.dispatch();
    expect(client.enqueueSyncJob).not.toHaveBeenCalled();
    expect(client.queuePickupReminder).not.toHaveBeenCalled();
  });

  it('reads the delivery\'s clock for a reader who sent no time zone', async () => {
    const answered = (now: string) => reader({ timezone: null, answeredAt: at(now) - 60_000 });
    for (const [now, reminded] of [['2026-12-27T08:59:00Z', 0], ['2026-12-27T09:01:00Z', 1]] as const) {
      const { service, client } = fixture([answered(now)], now);
      await service.dispatch();
      expect(client.queuePickupReminder).toHaveBeenCalledTimes(reminded);
    }
  });

  it('says nothing of an email on a server that sends none', async () => {
    const now = '2026-12-27T09:01:00Z';
    const { service, client, emails } = fixture([reader({ answeredAt: at(now) - 60_000 })], now, { email: false });
    await service.dispatch();
    expect(client.pickupReminderReaders).toHaveBeenCalledExactlyOnceWith(false);
    expect(client.queuePickupReminder).toHaveBeenCalledExactlyOnceWith(expect.anything(), expect.anything(), false);
    expect(emails.remind).not.toHaveBeenCalled();
  });

  it('sends what is queued though one parcel cannot be read, and then says so', async () => {
    const now = '2026-12-27T09:01:00Z';
    const broken = reader({ packageId: 'broken', timezone: null });
    const { service, client, web, emails } = fixture([broken, reader({ answeredAt: at(now) - 60_000 })], now, { deliveries: [row] });
    const failure = new Error('unreadable');
    client.getPackage.mockRejectedValue(failure);
    await expect(service.dispatch()).rejects.toBe(failure);
    expect(client.queuePickupReminder).toHaveBeenCalledOnce();
    expect(web.send).toHaveBeenCalledOnce();
    expect(emails.remind).toHaveBeenCalledOnce();
  });

  it('sends a link\'s alert to its phone in place of its last one, and removes an alert whose phone is gone', async () => {
    const phone = { ...alert, id: 'phone', token: 'token', transport: 'apns' };
    const sent = fixture([], '2026-12-27T09:01:00Z', { deliveries: [phone] });
    expect(await sent.service.dispatch()).toEqual({ attempted: 1, sent: 1, failed: 0, expired: 0 });
    expect(sent.native.send).toHaveBeenCalledExactlyOnceWith(phone, expect.objectContaining({ link_id: linkID }), `link-${linkID}`);
    expect(sent.client.finishPickupReminderPush).toHaveBeenCalledExactlyOnceWith('phone', 'lease', true);

    const gone = fixture([], '2026-12-27T09:01:00Z', { deliveries: [phone, alert] });
    gone.native.send.mockRejectedValue(new Error('gone'));
    gone.native.isExpired.mockReturnValue(true);
    gone.web.send.mockRejectedValue(Object.assign(new Error('gone'), { statusCode: 410 }));
    expect(await gone.service.dispatch()).toEqual({ attempted: 2, sent: 0, failed: 0, expired: 2 });
    expect(gone.client.deleteParcelLinkAlert.mock.calls).toEqual([['alert'], ['alert']]);
    expect(gone.client.updatePushSubscription).not.toHaveBeenCalled();
    expect(gone.client.updateNativePushDevice).not.toHaveBeenCalled();
  });

  it('removes a link\'s alert only while it has the UnifiedPush address that is gone', async () => {
    const endpoint = 'https://push.example/up/phone';
    const { client, native } = fixture([], '2026-12-27T09:01:00Z', { deliveries: [{ ...alert, token: 'token', transport: 'unifiedpush', endpoint }] });
    native.send.mockRejectedValue(new Error('gone'));
    native.isExpired.mockReturnValue(true);
    const service = new PickupReminderService(client as never, null, null, null, native as never);
    service.now = () => at('2026-12-27T09:01:00Z');
    expect(await service.dispatch()).toMatchObject({ attempted: 1, expired: 1 });
    expect(client.deleteParcelLinkAlert).toHaveBeenCalledExactlyOnceWith('alert', endpoint);
  });

  it('looks every minute as its own background job', async () => {
    vi.useFakeTimers();
    vi.spyOn(observability, 'logOperationalEvent').mockImplementation(() => undefined);
    const dispatch = vi.fn().mockResolvedValue({});
    const worker = new PickupReminderWorker({ dispatch } as never);
    worker.start();
    await vi.advanceTimersByTimeAsync(59_000);
    expect(dispatch).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(61_000);
    expect(dispatch).toHaveBeenCalledTimes(2);
    worker.stop();
  });
});
