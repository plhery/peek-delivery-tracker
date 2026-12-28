import { generateKeyPairSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';
import {
  CompositePushNotificationService,
  NativePushNotificationService,
  PushDispatchError,
  WebPushNotificationService,
} from './push';
import { SUPPORTED_LOCALES } from '../lib/locale';
import { messagesFor } from './requestLocale';
import type { JsonObject } from './types';

beforeEach(stubPeekEnv);
afterEach(() => { vi.unstubAllEnvs(); });

const now = Date.parse('2026-09-07T12:40:00Z');
const privateKey = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  .privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const native = new NativePushNotificationService(
  {} as never, 'TEAM', 'KEY', privateKey, 'com.example.delivery', () => now / 1_000,
);
const web = new WebPushNotificationService(
  {} as never, 'public-key', 'private-key', 'https://delivery.example', () => now,
);
const delivered: JsonObject = {
  label: 'Coffee beans',
  package_id: 'package-1',
  stage: 'delivered',
  occurred_at: '2026-09-07T12:32:00Z',
  event_created_at: '2026-09-07T12:39:00Z',
  event_has_time: true,
  timezone: 'Europe/Zurich',
  expected_delivery: '2026-09-07',
  expected_delivery_changed: true,
};

function alert(payload: JsonObject): JsonObject {
  return (payload.aps as JsonObject).alert as JsonObject;
}

describe('friendly parcel notifications', () => {
  it.each(['web', 'native'])('leads with the news, then names the parcel and when it arrived, for %s alerts', (channel) => {
    const payload = channel === 'web' ? web.payload(delivered) : alert(native.eventPayload(delivered));
    expect(payload).toMatchObject({
      title: 'It’s arrived', body: 'Coffee beans · delivered at 14:32',
    });
    // Keep tapping the notification linked to the same parcel.
    expect(web.payload(delivered).data).toEqual({ url: '/?parcel=package-1', kind: 'delivery' });
    expect(native.eventPayload(delivered).parcel_id).toBe('package-1');
    // Its kind, for a tap on it to be counted as a parcel's news opened.
    expect(native.eventPayload(delivered).push_kind).toBe('delivery');
  });

  it('says a parcel collected from its pickup point was picked up, on every channel and on the device\'s clock', () => {
    const collected = { ...delivered, collected: true };
    for (const payload of [web.payload(collected), alert(native.eventPayload(collected))]) {
      expect(payload).toMatchObject({ title: 'Picked up', body: 'Coffee beans · picked up at 14:32' });
    }
    expect(web.payload(collected)).toMatchObject({
      body_same_day: 'Coffee beans · picked up at {{time}}',
      body_other_day: 'Coffee beans · picked up on {{date}} at {{time}}',
      body_12_hour: 'Coffee beans · picked up at 2:32 PM',
    });
    expect(web.payload({ ...collected, label: '', event_has_time: false }).body).toBe('Picked up');
    expect(web.payload({ ...collected, locale: 'fr' })).toMatchObject({ title: 'Colis retiré', body: 'Coffee beans · retiré à 14:32' });
    // Only a delivery is a collection.
    expect(web.payload({ ...collected, stage: 'ready_for_pickup' }).title).toBe('Ready for pickup');
  });

  it.each([
    ['registered', 'Label created'],
    ['accepted', 'Received by carrier'],
    ['in_transit', 'On its way'],
    ['customs', 'At customs'],
    ['exception', 'Needs attention'],
    ['out_for_delivery', 'Out for delivery'],
    ['ready_for_pickup', 'Ready for pickup'],
    ['failed_attempt', 'Delivery missed'],
    ['returned', 'Returned to sender'],
    ['something_new', 'Parcel update'],
  ])('titles a %s scan with the news, in its own words or the app\'s', (stage, title) => {
    expect(web.payload({ ...delivered, stage }).title).toBe(title);
    expect(alert(native.eventPayload({ ...delivered, stage })).title).toBe(title);
  });

  it.each([
    ['en', 'Coffee beans · delivered at 14:32'],
    ['de-CH', 'Coffee beans · um 14:32 Uhr zugestellt'],
    ['fr', 'Coffee beans · livré à 14:32'],
    ['it', 'Coffee beans · consegnato alle 14:32'],
    ['es-ES', 'Coffee beans · entregado a las 14:32'],
    ['pt-PT', 'Coffee beans · entregue às 14:32'],
    ['pl-PL', 'Coffee beans · dostarczono o 14:32'],
  ])('localizes delivery sentences for %s devices', (locale, body) => {
    expect(alert(native.eventPayload({ ...delivered, locale })).body).toBe(body);
  });

  it.each([
    ['en', 'Delivered at 14:32', 'Peek is keeping an eye on it'],
    ['de', 'Um 14:32 Uhr zugestellt', 'Peek behält es im Auge'],
    ['pt', 'Entregue às 14:32', 'O Peek está de olho nela'],
  ])('starts the line with a capital when a %s parcel has no name', (locale, arrived, customs) => {
    expect(web.payload({ ...delivered, locale, label: '' }).body).toBe(arrived);
    expect(web.payload({ ...delivered, locale, label: null, stage: 'customs', expected_delivery: null }).body).toBe(customs);
  });

  it.each(SUPPORTED_LOCALES)('says what customs asks for in the words of the parcel\'s page, in %s', (locale) => {
    for (const asks of ['duties', 'documents', 'tax_id']) {
      const row = { ...delivered, locale, stage: 'customs', asks };
      const words = messagesFor(locale)[`attention.customs_${asks}` as 'attention.customs_duties'];
      expect(web.payload(row).body).toBe(`Coffee beans · ${words}`);
      expect(alert(native.eventPayload(row)).body).toBe(`Coffee beans · ${words}`);
      expect(web.payload({ ...row, label: null }).body).toBe(words);
    }
  });

  it('uses the recipient timezone and a safe fallback for an invalid timezone', () => {
    expect(web.payload({ ...delivered, timezone: 'America/New_York' }).body)
      .toBe('Coffee beans · delivered at 08:32');
    expect(web.payload({ ...delivered, timezone: 'Invalid/Zone' }).body)
      .toBe('Coffee beans · delivered at 14:32');
  });

  it('tells a delivery on its scan\'s clock when the account chose no timezone', () => {
    const unchosen = { ...delivered, timezone_chosen: false };
    const pacific = { ...unchosen, event_time: '2026-09-07T05:32:00-07:00' };
    expect(web.payload(pacific).body).toBe('Coffee beans · delivered at 05:32');
    expect(alert(native.eventPayload(pacific)).body).toBe('Coffee beans · delivered at 05:32');
    // The evening before, there: not "at 01:51", which is Zurich's night.
    expect(web.payload({ ...unchosen, occurred_at: '2026-09-06T23:51:00Z', event_time: '2026-09-06T16:51:00-07:00' }).body)
      .toBe('Coffee beans · delivered on 6 September at 16:51');
    // A time in UTC, or without its offset, says nothing of the place: Zurich's clock.
    expect(web.payload({ ...unchosen, event_time: '2026-09-07T12:32:00Z' }).body).toBe('Coffee beans · delivered at 14:32');
    expect(web.payload({ ...unchosen, event_time: '07.09.2026 14:32' }).body).toBe('Coffee beans · delivered at 14:32');
    expect(web.payload({ ...unchosen, event_time: null }).body).toBe('Coffee beans · delivered at 14:32');
    // A time zone the account chose is the one its devices read the app in.
    expect(web.payload({ ...pacific, timezone: 'America/New_York', timezone_chosen: true }).body)
      .toBe('Coffee beans · delivered at 08:32');
  });

  it('lets the device write a delivery\'s time on its own clock, and tells nothing else that way', () => {
    const clock = {
      scan_at: '2026-09-07T12:32:00.000Z',
      body_same_day: 'Coffee beans · delivered at {{time}}',
      body_other_day: 'Coffee beans · delivered on {{date}} at {{time}}',
      date_locale: 'en-CH',
      body_12_hour: 'Coffee beans · delivered at 2:32 PM',
    };
    expect(web.payload(delivered)).toMatchObject({ body: 'Coffee beans · delivered at 14:32', ...clock });
    const app = native.eventPayload(delivered);
    expect(app).toMatchObject({ aps: { 'mutable-content': 1, alert: { body: 'Coffee beans · delivered at 14:32' } }, ...clock });
    expect(web.payload({ ...delivered, label: '', location: 'Zürich' }))
      .toMatchObject({ body_same_day: 'Delivered at {{time}}\nZürich', body_other_day: 'Delivered on {{date}} at {{time}}\nZürich' });
    expect(web.payload({ ...delivered, locale: 'de' })).toMatchObject({
      body_same_day: 'Coffee beans · um {{time}} Uhr zugestellt', date_locale: 'de-CH',
      // "Uhr" goes with the 24-hour clock alone.
      body: 'Coffee beans · um 14:32 Uhr zugestellt', body_12_hour: expect.stringMatching(/ um 2:32\sPM zugestellt$/),
    });
    for (const changes of [{ stage: 'out_for_delivery' }, { event_has_time: false }, { occurred_at: '2026-09-08T12:32:00Z' }]) {
      const payload = web.payload({ ...delivered, ...changes });
      expect(Object.keys(payload)).not.toContain('scan_at');
      expect(payload).not.toHaveProperty('body_12_hour');
      const quiet = native.eventPayload({ ...delivered, ...changes });
      expect(Object.keys(quiet)).not.toContain('scan_at');
      expect(quiet.aps).not.toHaveProperty('mutable-content');
    }
  });

  it.each([
    // One in the afternoon, Zurich's clock.
    ['es', '2026-09-07T11:10:00Z', 'entregado a las 13:10', 'entregado a la 1:10 p. m.'],
    ['pt', '2026-09-07T11:10:00Z', 'entregue às 13:10', 'entregue à 1:10 p.m.'],
    ['it', '2026-09-07T11:10:00Z', 'consegnato alle 13:10', 'consegnato all’1:10 PM'],
    ['es', '2026-09-06T23:10:00Z', 'entregado a la 01:10', 'entregado a la 1:10 a. m.'],
    ['uk', '2026-09-07T09:05:00Z', 'доставлено об 11:05', 'доставлено об 11:05 дп'],
  ])('suits the %s word before an hour to it (%s)', (locale, occurred_at, day, half) => {
    const payload = web.payload({ ...delivered, locale, occurred_at });
    expect(payload.body).toBe(`Coffee beans · ${day}`);
    expect(String(payload.body_12_hour).replace(/[\u00a0\u202f]/g, ' ')).toBe(`Coffee beans · ${half}`);
  });

  it('sends both clock formats for a timed delivery estimate', () => {
    const estimate = { ...delivered, stage: 'out_for_delivery', expected_delivery: '2026-09-07 14:00–16:30' };
    const browser = web.payload(estimate);
    expect(browser.body).toContain('14:00–16:30');
    expect(browser.body_12_hour).toContain('2:00 PM–4:30 PM');
    expect(native.eventPayload(estimate)).toMatchObject({
      aps: { 'mutable-content': 1, alert: { body: browser.body } },
      body_12_hour: browser.body_12_hour,
    });
  });

  it('does not call delayed alerts recent, and dates deliveries from a previous day', () => {
    expect(web.payload({ ...delivered, occurred_at: '2026-09-07T09:32:00Z' }).body)
      .toBe('Coffee beans · delivered at 11:32');
    expect(web.payload({ ...delivered, occurred_at: '2026-09-06T12:32:00Z' }).body)
      .toBe('Coffee beans · delivered on 6 September at 14:32');
  });

  it.each([
    { event_has_time: false },
    { event_has_time: undefined },
    { occurred_at: null },
    { occurred_at: 'invalid' },
    { occurred_at: '2026-09-08T12:32:00Z' },
  ])('omits the clock time when the carrier time is unavailable or unreliable: %j', (changes) => {
    expect(web.payload({ ...delivered, ...changes }).body).toBe('Coffee beans · delivered');
  });

  it.each([
    ['ready_for_pickup', 'Coffee beans · waiting at the pickup point'],
    ['failed_attempt', 'Coffee beans · the carrier couldn’t deliver it. Tap to see what happens next.'],
    ['returned', 'Coffee beans · the carrier sent it back'],
    ['exception', 'Coffee beans · the carrier flagged a problem. Tap to see what to do.'],
  ])('does not repeat an obsolete estimate for %s', (stage, body) => {
    expect(web.payload({ ...delivered, stage }).body).toBe(body);
  });

  it('says until when a parcel ready for pickup can be collected, in the app\'s words', () => {
    const ready = { ...delivered, stage: 'ready_for_pickup', location: 'Example Kiosk' };
    const body = (collectBy: unknown, changes = {}) => web.payload({ ...ready, collect_by: collectBy, ...changes }).body;
    expect(body('2026-09-14')).toBe('Coffee beans · collect by Mon 14 Sep\nExample Kiosk');
    expect(alert(native.eventPayload({ ...ready, collect_by: '2026-09-14' })).body).toBe(body('2026-09-14'));
    expect(body('2026-09-08')).toBe('Coffee beans · collect by tomorrow\nExample Kiosk');
    expect(body('2026-09-07')).toBe('Coffee beans · last day to collect\nExample Kiosk');
    expect(body('2026-09-14', { label: null })).toBe('Collect by Mon 14 Sep\nExample Kiosk');
    expect(body('2026-09-14', { locale: 'fr' })).toBe('Coffee beans · à retirer jusqu’au lun 14 sept\nExample Kiosk');
    // A day that has passed, or none, leaves the sentence as it was.
    for (const none of ['2026-09-06', '', null, undefined]) expect(body(none)).toBe('Coffee beans · waiting at the pickup point\nExample Kiosk');
  });

  it('gives a parcel out for delivery only the hours the carrier gives for today', () => {
    const row = { ...delivered, stage: 'out_for_delivery', expected_delivery_changed: false };
    const slot = { ...row, expected_delivery: '2026-09-07 14:00–16:00' };
    expect(web.payload(slot).body).toBe('Coffee beans · arriving today, 14:00–16:00');
    expect(alert(native.eventPayload(slot)).body).toBe(web.payload(slot).body);
    expect(web.payload({ ...row, expected_delivery_from: '2026-09-07T14:00:00+02:00', expected_delivery: '2026-09-07T16:00:00+02:00' }).body)
      .toBe('Coffee beans · arriving today, 14:00–16:00');
    // Out for delivery says today already; a day, or the last day of a window, would contradict it.
    for (const changes of [
      { expected_delivery: '2026-09-07' },
      { expected_delivery: '2026-09-08' },
      { expected_delivery_from: '2026-09-06', expected_delivery: '2026-09-08' },
      { expected_delivery: '2026-09-08 09:00–12:00' },
      // A window of days that ends today: its end time is not today's hours, and the cards drop it too.
      { expected_delivery_from: '2026-09-05', expected_delivery: '2026-09-07T18:00:00+02:00' },
      { expected_delivery: null },
    ]) expect(web.payload({ ...row, ...changes }).body).toBe('Coffee beans · almost there');
  });

  it('says no hours that are over', () => {
    // Synthetic: it is 14:30 in Zurich (12:30 UTC) on the day the carrier gave.
    const at = (instant: string) => new WebPushNotificationService({} as never, 'public-key', 'private-key', 'https://delivery.example', () => Date.parse(instant));
    const body = (changes: JsonObject, instant = '2026-09-07T12:30:00Z') => at(instant)
      .payload({ ...delivered, stage: 'in_transit', expected_delivery_changed: false, ...changes }).body;
    expect(body({ expected_delivery: '2026-09-07 10:00–14:00' })).toBe('Coffee beans · one step closer');
    expect(body({ expected_delivery: '2026-09-07 10:00–14:00', stage: 'out_for_delivery' })).toBe('Coffee beans · almost there');
    expect(body({ expected_delivery: '2026-09-07T14:00:00+02:00' })).toBe('Coffee beans · one step closer');
    expect(body({ expected_delivery_from: '2026-09-07T10:00:00+02:00', expected_delivery: '2026-09-07T14:00:00+02:00' })).toBe('Coffee beans · one step closer');
    expect(body({ expected_delivery: '2026-09-07 10:00–15:00' })).toBe('Coffee beans · arriving today, 10:00–15:00');
    expect(body({ expected_delivery: '2026-09-07 10:00–14:00' }, '2026-09-07T11:30:00Z')).toBe('Coffee beans · arriving today, 10:00–14:00');
    // A day, and a window's last one, last until they end.
    expect(body({ expected_delivery: '2026-09-07' })).toBe('Coffee beans · arriving today');
    expect(body({ expected_delivery_from: '2026-09-05', expected_delivery: '2026-09-07T14:00:00+02:00' })).toBe('Coffee beans · arriving today');
    // Hours without a zone, of a parcel scanned in New York, are over when they are there too.
    expect(body({ expected_delivery: '2026-09-07 10:00–14:00', event_time: '2026-09-07T08:20:00-04:00' })).toBe('Coffee beans · arriving today, 10:00–14:00');
    expect(body({ expected_delivery: '2026-09-07 10:00–14:00', event_time: '2026-09-07T14:20:00-04:00' }, '2026-09-07T18:30:00Z')).toBe('Coffee beans · one step closer');
  });

  it('says a window of days whole until it begins, then by its last day', () => {
    const row = { ...delivered, stage: 'in_transit', expected_delivery_changed: false };
    const body = (changes: JsonObject) => web.payload({ ...row, ...changes }).body;
    expect(body({ expected_delivery_from: '2026-09-09', expected_delivery: '2026-09-11' }))
      .toBe('Coffee beans · arriving between 9 September and 11 September');
    expect(body({ expected_delivery_from: '2026-09-09', expected_delivery: '2026-09-11', expected_delivery_changed: true }))
      .toBe('Coffee beans · now arriving between 9 September and 11 September');
    expect(body({ expected_delivery_from: '2026-09-07', expected_delivery: '2026-09-11' })).toBe('Coffee beans · arriving by 11 September');
    expect(body({ expected_delivery_from: '2026-09-06', expected_delivery: '2026-09-08' })).toBe('Coffee beans · arriving by tomorrow');
    expect(body({ expected_delivery_from: '2026-09-05T08:00:00+02:00', expected_delivery: '2026-09-07T18:00:00+02:00' }))
      .toBe('Coffee beans · arriving today');
    // Two times on one day are a slot on it.
    expect(body({ expected_delivery_from: '2026-09-08T08:00:00+02:00', expected_delivery: '2026-09-08T12:00:00+02:00' }))
      .toBe('Coffee beans · arriving tomorrow, 08:00–12:00');
    // A start that does not come before the end is not a window.
    expect(body({ expected_delivery_from: '2026-09-12', expected_delivery: '2026-09-11' })).toBe('Coffee beans · arriving 11 September');
  });

  it('reads an estimate on the offset it states when the reader chose no timezone', () => {
    const row = { ...delivered, stage: 'in_transit', expected_delivery_changed: false, timezone_chosen: false };
    const body = (changes: JsonObject) => web.payload({ ...row, ...changes }).body;
    // A slot in New York that ends after Zurich's midnight is one day, there.
    const evening = { expected_delivery_from: '2026-09-07T14:00:00-04:00', expected_delivery: '2026-09-07T20:00:00-04:00' };
    expect(body(evening)).toBe('Coffee beans · arriving today, 14:00–20:00');
    expect(body({ ...evening, stage: 'out_for_delivery' })).toBe('Coffee beans · arriving today, 14:00–20:00');
    expect(body({ expected_delivery_from: '2026-09-08T07:00:00+01:00', expected_delivery: '2026-09-08T09:00:00+01:00' }))
      .toBe('Coffee beans · arriving tomorrow, 07:00–09:00');
    // Today is the estimate's: 18:00 in California is still today there.
    expect(body({ expected_delivery: '2026-09-07T18:00:00-07:00' })).toBe('Coffee beans · arriving today, 18:00');
    // A time in UTC says nothing of the place, and a chosen timezone is the reader's.
    expect(body({ expected_delivery: '2026-09-08T07:00:00Z' })).toBe('Coffee beans · arriving tomorrow, 09:00');
    expect(body({ ...evening, timezone_chosen: true })).toBe('Coffee beans · arriving by tomorrow');
  });

  it('says when the parcel arrives instead of what the step means, once that is known', () => {
    const row = { ...delivered, stage: 'in_transit', expected_delivery_changed: false };
    expect(web.payload({ ...row, expected_delivery: null }).body).toBe('Coffee beans · one step closer');
    expect(web.payload({ ...row, expected_delivery: '2026-09-08' }).body).toBe('Coffee beans · arriving tomorrow');
    expect(web.payload({ ...row, expected_delivery: '2026-09-11' }).body).toBe('Coffee beans · arriving 11 September');
    expect(web.payload({ ...row, expected_delivery: '2026-09-11', expected_delivery_changed: true }).body)
      .toBe('Coffee beans · now arriving 11 September');
  });

  it.each([
    ['de', 'kommt morgen', 'kommt am 11. September', 'neuer Liefertermin: 11. September'],
    ['fr', 'arrive demain', 'arrive le 11 septembre', 'arrive désormais le 11 septembre'],
    ['it', 'arriva domani', 'arrivo previsto: 11 settembre', 'nuova data prevista: 11 settembre'],
    ['es', 'llega mañana', 'llega el 11 de septiembre', 'ahora llega el 11 de septiembre'],
    ['pt', 'chega amanhã', 'chega a 11 de setembro', 'afinal chega a 11 de setembro'],
    ['pt-br', 'chega amanhã', 'chega em 11 de setembro', 'agora chega em 11 de setembro'],
    ['pl', 'dotrze jutro', 'dotrze 11 września', 'nowy termin: 11 września'],
    ['ru', 'прибудет завтра', 'прибудет 11 сентября', 'теперь прибудет 11 сентября'],
    ['zh', '预计送达：明天', '预计送达：9月11日', '预计送达改为：9月11日'],
  ])('fits a day of the year into a %s sentence', (locale, tomorrow, dated, changed) => {
    const row = { ...delivered, locale, stage: 'in_transit', expected_delivery_changed: false };
    expect(web.payload({ ...row, expected_delivery: '2026-09-08' }).body).toBe(`Coffee beans · ${tomorrow}`);
    expect(web.payload({ ...row, expected_delivery: '2026-09-11' }).body).toBe(`Coffee beans · ${dated}`);
    expect(web.payload({ ...row, expected_delivery: '2026-09-11', expected_delivery_changed: true }).body)
      .toBe(`Coffee beans · ${changed}`);
  });

  it.each([
    ['en', 'arriving by tomorrow', 'arriving by 11 September', 'arriving between 9 September and 11 September'],
    ['de', 'kommt bis morgen', 'kommt bis zum 11. September', 'kommt zwischen dem 9. September und dem 11. September'],
    ['fr', 'arrive d’ici demain', 'arrive d’ici le 11 septembre', 'arrive entre le 9 septembre et le 11 septembre'],
    ['it', 'arriva entro domani', 'arriva entro il giorno 11 settembre', 'arrivo previsto: 9 settembre – 11 settembre'],
    ['es', 'llega a más tardar mañana', 'llega a más tardar el 11 de septiembre', 'llega entre el 9 de septiembre y el 11 de septiembre'],
    ['pt', 'chega até amanhã', 'chega até 11 de setembro', 'chega entre 9 de setembro e 11 de setembro'],
    ['pt-br', 'chega até amanhã', 'chega até 11 de setembro', 'chega entre 9 de setembro e 11 de setembro'],
    ['pl', 'dotrze najpóźniej jutro', 'dotrze najpóźniej 11 września', 'dotrze w dniach 9 września – 11 września'],
    ['ru', 'прибудет до завтра включительно', 'прибудет до 11 сентября включительно', 'прибудет с 9 сентября по 11 сентября'],
    ['uk', 'прибуде до завтра включно', 'прибуде до 11 вересня включно', 'прибуде з 9 вересня по 11 вересня'],
    ['zh', '预计最晚明天送达', '预计最晚9月11日送达', '预计9月9日至9月11日送达'],
  ])('fits a window of days into a %s sentence', (locale, byTomorrow, byDate, ahead) => {
    const row = { ...delivered, locale, stage: 'in_transit', expected_delivery_changed: false };
    const body = (expected_delivery_from: string, expected_delivery: string, changed = false) =>
      web.payload({ ...row, expected_delivery_from, expected_delivery, expected_delivery_changed: changed }).body;
    expect(body('2026-09-06', '2026-09-08')).toBe(`Coffee beans · ${byTomorrow}`);
    expect(body('2026-09-06', '2026-09-11')).toBe(`Coffee beans · ${byDate}`);
    expect(body('2026-09-09', '2026-09-11')).toBe(`Coffee beans · ${ahead}`);
    for (const [from, to] of [['2026-09-06', '2026-09-08'], ['2026-09-06', '2026-09-11'], ['2026-09-09', '2026-09-11']]) {
      const changed = String(body(from!, to!, true));
      expect(changed).not.toMatch(/\{\{|undefined/);
      expect(changed).not.toBe(body(from!, to!));
    }
  });

  it('names a place written in another script by its town, unless the reader reads that script', () => {
    const departed = { ...delivered, stage: 'in_transit', expected_delivery: null, label: '' };
    expect(web.payload({ ...departed, location: '广东省深圳市' }).body).toBe('One step closer\nShenzhen, China');
    expect(alert(native.eventPayload({ ...departed, location: '厦门', locale: 'de' })).body).toMatch(/\nXiamen, China$/u);
    expect(web.payload({ ...departed, location: '中国' }).body).toMatch(/\nChina$/u);
    expect(web.payload({ ...departed, location: '深圳市', locale: 'zh' }).body).toMatch(/\n深圳市$/u);
    expect(web.payload({ ...departed, location: 'МОСКВА', locale: 'fr' }).body).toMatch(/\nMoscow, Russie$/u);
    expect(web.payload({ ...departed, location: 'МОСКВА', locale: 'ru' }).body).toMatch(/\nМОСКВА$/u);
    // Taipei in Chinese, which the scraper places.
    expect(web.payload({ ...departed, location: '台北' }).body).toMatch(/\nTaipei, Taiwan$/u);
    // Placed nowhere, or written in Latin script, the place stays as written.
    expect(web.payload({ ...departed, location: '转运中心' }).body).toMatch(/\n转运中心$/u);
    expect(web.payload({ ...departed, location: 'SHENZHEN' }).body).toMatch(/\nSHENZHEN$/u);
  });

  it('keeps the delivery message readable before a long Unicode location', () => {
    const body = String(web.payload({ ...delivered, location: '😀'.repeat(250) }).body);
    expect(body).toMatch(/^Coffee beans · delivered at 14:32\n😀+…$/u);
    expect([...body].length).toBeLessThanOrEqual(220);
  });

  it('sends the mark\'s eyes as the badge Android reduces to an outline', () => {
    expect(web.payload(delivered)).toMatchObject({ icon: '/icons/icon-192.png', badge: '/icons/badge-96.png' });
  });
});

describe('useful, localized tracking updates', () => {
  it.each(SUPPORTED_LOCALES)('uses the same %s copy on web and iOS', (locale) => {
    for (const stage of ['pending', 'registered', 'accepted', 'in_transit', 'customs', 'exception', 'out_for_delivery', 'ready_for_pickup', 'delivered', 'collected', 'failed_attempt', 'returned']) {
      for (const expected_delivery of ['2026-09-07', '2026-09-11', null]) {
        const row = { ...delivered, locale, expected_delivery, ...stage === 'collected' ? { stage: 'delivered', collected: true } : { stage } };
        const browser = web.payload(row);
        expect(browser.lang).toBe(locale);
        expect(browser.title).toBe(alert(native.eventPayload(row)).title);
        expect(browser.body).toBe(alert(native.eventPayload(row)).body);
        expect(`${String(browser.title)} ${String(browser.body)}`).not.toMatch(/\{\{|undefined|ETA/);
        expect(String(browser.body)).toMatch(/^Coffee beans · \S/);
        if (locale !== 'en') expect(browser.body).not.toBe(web.payload({ ...row, locale: 'en' }).body);
      }
    }
  });

  it('keeps a useful delivery window but removes past or malformed estimates', () => {
    const row = { ...delivered, stage: 'out_for_delivery', locale: 'fr', expected_delivery_changed: false };
    expect(web.payload({ ...row, expected_delivery: '2026-09-07 14:00–16:00' }).body)
      .toBe('Coffee beans · arrive aujourd’hui, 14:00–16:00');
    for (const expected_delivery of ['2026-09-06', 'invalid']) {
      expect(web.payload({ ...row, expected_delivery }).body).toBe('Coffee beans · presque arrivé');
    }
    expect(web.payload({ ...row, expected_delivery: '2026-09-07' }).body).toBe('Coffee beans · presque arrivé');
    // Chinese runs the day on into its window after a space.
    expect(web.payload({ ...row, locale: 'zh', expected_delivery: '2026-09-07 14:00–16:00' }).body).toMatch(/今天 14:00–16:00$/);
  });

  it.each(SUPPORTED_LOCALES)('confirms that notifications are on in %s', async (locale) => {
    const sent: JsonObject[] = [];
    const browser = new WebPushNotificationService({} as never, 'public-key', 'private-key', 'https://delivery.example', () => now);
    vi.spyOn(browser, 'send').mockImplementation(async (_row, payload) => { sent.push(payload!); });
    await browser.sendTest({ locale });
    await browser.sendTest({ locale: 'en' });
    expect(sent[0]).toMatchObject({ lang: locale, badge: '/icons/badge-96.png', data: { url: '/' } });
    // No kind: a tap on the test notification is not counted.
    expect(sent[0]!.data).toEqual({ url: '/' });
    expect(String(sent[0]!.title)).toContain('Peek');
    // Chinese says as much in fewer characters.
    expect(String(sent[0]!.body).length).toBeGreaterThan(locale === 'zh' ? 20 : 40);
    if (locale !== 'en') expect(sent[0]!.body).not.toBe(sent[1]!.body);
    expect(sent[1]).toMatchObject({ title: 'You’ll hear from Peek' });
  });

  it('names the site the settings name, and Parcel Tracker where they name none', async () => {
    const sent: JsonObject[] = [];
    const browser = new WebPushNotificationService({} as never, 'public-key', 'private-key', 'https://delivery.example', () => now);
    vi.spyOn(browser, 'send').mockImplementation(async (_row, payload) => { sent.push(payload!); });
    vi.stubEnv('SITE_NAME', '');
    await browser.sendTest({ locale: 'en' });
    await browser.sendTest({ locale: 'de' });
    vi.stubEnv('SITE_NAME', 'Colis');
    await browser.sendTest({ locale: 'en' });
    expect(sent.map(({ title }) => title)).toEqual(['You’ll hear from Parcel Tracker', expect.stringContaining('Parcel Tracker'), 'You’ll hear from Colis']);
    expect(JSON.stringify(sent)).not.toContain('Peek');
  });
});

describe('service worker fallback copy', () => {
  const worker = readFileSync(resolve(process.cwd(), 'public/push-sw.js'), 'utf8');

  it.each(SUPPORTED_LOCALES)('matches the server %s update copy', (locale) => {
    const listeners: Record<string, (event: unknown) => void> = {};
    const shown: [string, { body: string; lang: string }][] = [];
    runInNewContext(worker, {
      caches: { delete: async () => true },
      self: {
        addEventListener: (type: string, listener: (event: unknown) => void) => { listeners[type] = listener; },
        registration: { showNotification: async (title: string, options: { body: string; lang: string }) => { shown.push([title, options]); } },
      },
    });
    listeners.push!({ data: { json: () => ({ lang: locale }) }, waitUntil: () => undefined });

    const expected = web.payload({ locale, stage: 'update', package_id: 'package-1' });
    expect(shown).toHaveLength(1);
    expect(shown[0]![0]).toBe(expected.title);
    expect(shown[0]![1].body).toBe(expected.body);
    expect(shown[0]![1].lang).toBe(locale);
  });

  // The clock Settings saved for the worker, the browser's own language, and the clock the notifications are written on.
  it.each([
    [undefined, 'de-CH', 24],
    [undefined, 'en-US', 12],
    ['auto', 'en-US', 12],
    ['24', 'en-US', 24],
    ['12', 'de-CH', 12],
  ] as const)('writes a delivery on the device clock: %s chosen, in a %s browser', async (chosen, browser, clock) => {
    const zone = process.env.TZ;
    process.env.TZ = 'America/Los_Angeles';
    try {
      const shown: string[] = [];
      const listeners: Record<string, (event: unknown) => void> = {};
      vi.useFakeTimers({ now, toFake: ['Date'] });
      runInNewContext(worker, {
        Date,
        // The browser's own locale is what Intl gives when none is named.
        Intl: {
          DateTimeFormat: function (tag: string | undefined, options: Intl.DateTimeFormatOptions) {
            return new Intl.DateTimeFormat(tag ?? browser, options);
          },
        },
        caches: {
          delete: async () => true,
          match: async () => chosen && { text: async () => chosen },
        },
        self: {
          addEventListener: (type: string, listener: (event: unknown) => void) => { listeners[type] = listener; },
          registration: { showNotification: async (_title: string, options: { body: string }) => { shown.push(options.body); } },
        },
      });
      const show = (payload: JsonObject) => new Promise<void>((resolve, reject) => {
        listeners.push!({ data: { json: () => payload }, waitUntil: (work: Promise<unknown>) => { void work.then(() => resolve(), reject); } });
      });
      await show(web.payload(delivered));
      // The evening before, there, though it is the same day in Zurich.
      await show(web.payload({ ...delivered, occurred_at: '2026-09-06T23:51:00Z' }));
      await show(web.payload({ ...delivered, locale: 'de', occurred_at: '2026-09-06T23:51:00Z' }));
      // One o'clock there, and the first of a month.
      await show(web.payload({ ...delivered, locale: 'es', occurred_at: '2026-09-07T08:10:00Z' }));
      await show(web.payload({ ...delivered, locale: 'fr', occurred_at: '2026-09-01T20:10:00Z' }));
      await show(web.payload({ ...delivered, locale: 'zh', occurred_at: '2026-09-07T08:10:00Z' }));
      await show(web.payload({ ...delivered, locale: 'zh', occurred_at: '2026-09-01T08:10:00Z' }));
      await show({ ...web.payload(delivered), scan_at: '2026-09-07T12:50:00Z' });
      const eta = web.payload({ ...delivered, stage: 'out_for_delivery', expected_delivery: '2026-09-07 14:00–16:30' });
      await show(eta);
      expect(shown).toEqual(clock === 24 ? [
        'Coffee beans · delivered at 05:32',
        'Coffee beans · delivered on 6 September at 16:51',
        'Coffee beans · am 6. September um 16:51 Uhr zugestellt',
        'Coffee beans · entregado a la 01:10',
        'Coffee beans · livré le 1er septembre à 13:10',
        'Coffee beans · 已于 01:10 送达',
        'Coffee beans · 已于9月1日 01:10 送达',
        // A scan the device's clock calls the future is told as the service wrote it.
        'Coffee beans · delivered at 14:32',
        eta.body,
      ] : [
        // AM and PM in capitals, as the service writes them.
        'Coffee beans · delivered at 5:32 AM',
        'Coffee beans · delivered on 6 September at 4:51 PM',
        'Coffee beans · am 6. September um 4:51 PM zugestellt',
        'Coffee beans · entregado a la 1:10 a. m.',
        'Coffee beans · livré le 1er septembre à 1:10 PM',
        'Coffee beans · 已于上午1:10 送达',
        'Coffee beans · 已于9月1日 上午1:10 送达',
        'Coffee beans · delivered at 2:32 PM',
        eta.body_12_hour,
      ]);
      expect(eta.body_12_hour).toContain('2:00 PM–4:30 PM');
      // A language Intl does not know leaves the day to the browser's own.
      await show({ ...web.payload(delivered), date_locale: 'not a language' });
      expect(shown.at(-1)!.replace(' ', ' ')).toBe(`Coffee beans · delivered at ${clock === 24 ? '05:32' : '5:32 AM'}`);
      // The time goes into the sentence alone: the parcel's name and its place read as they were written.
      await show({ ...web.payload(delivered), body_same_day: 'Clock {{time}} · Mum · delivered at {{time}}\nShop {{date}}' });
      expect(shown.at(-1)!.replace(' ', ' '))
        .toBe(`Clock {{time}} · Mum · delivered at ${clock === 24 ? '05:32' : '5:32 AM'}\nShop {{date}}`);
    } finally {
      vi.useRealTimers();
      if (zone === undefined) delete process.env.TZ;
      else process.env.TZ = zone;
    }
  });

  it('tells open windows to show the new state at once, naming a link’s', async () => {
    const listeners: Record<string, (event: unknown) => void> = {};
    const postMessage = vi.fn();
    let settled: Promise<unknown> = Promise.resolve();
    runInNewContext(worker, {
      caches: { delete: async () => true },
      self: {
        addEventListener: (type: string, listener: (event: unknown) => void) => { listeners[type] = listener; },
        registration: { showNotification: async () => undefined },
        clients: { matchAll: async () => [{ postMessage }] },
      },
    });
    listeners.push!({ data: { json: () => ({}) }, waitUntil: (promise: Promise<unknown>) => { settled = promise; } });
    await settled;
    expect(postMessage).toHaveBeenCalledWith({ type: 'sdt:server-update' });
    // A link's alert names its link, for a guest's page and list to read it again.
    listeners.push!({ data: { json: () => ({ link_id: 'link-1' }) }, waitUntil: (promise: Promise<unknown>) => { settled = promise; } });
    await settled;
    expect(postMessage).toHaveBeenLastCalledWith({ type: 'sdt:server-update', linkId: 'link-1' });
  });

  // The page counts the tap by the notification's kind (src/lib/notificationOpen.ts); the test notification has none.
  it.each([
    [{ url: '/?parcel=package-1', kind: 'delivery' }, 'https://delivery.example/?parcel=package-1&opened=push-delivery'],
    [{ url: '/?view=friends&friend=friend-7', kind: 'friend' }, 'https://delivery.example/?view=friends&friend=friend-7&opened=push-friend'],
    [{ url: '/' }, 'https://delivery.example/'],
    [{ url: '/?parcel=package-1', kind: 'Delivery<script>' }, 'https://delivery.example/?parcel=package-1'],
    [{ url: 'https://elsewhere.example/?parcel=package-1', kind: 'delivery' }, 'https://delivery.example/?opened=push-delivery'],
  ])('opens %j marked with its kind', async (data, expected) => {
    const listeners: Record<string, (event: unknown) => void> = {};
    const opened: string[] = [];
    let settled: Promise<unknown> = Promise.resolve();
    runInNewContext(worker, {
      URL,
      caches: { delete: async () => true },
      self: {
        addEventListener: (type: string, listener: (event: unknown) => void) => { listeners[type] = listener; },
        location: { origin: 'https://delivery.example' },
        clients: { matchAll: async () => [], openWindow: async (url: string) => { opened.push(url); } },
      },
    });
    listeners.notificationclick!({
      notification: { close: () => undefined, data },
      waitUntil: (promise: Promise<unknown>) => { settled = promise; },
    });
    await settled;
    expect(opened).toEqual([expected]);
  });

  describe('a tap while windows are open', () => {
    const address = 'https://delivery.example/?parcel=package-1&opened=push-delivery';
    /** A window that answers the worker's question with `answer`, or not at all, and keeps what it was told and done to. */
    const openWindow = (answer?: boolean, focus: () => Promise<void> = async () => undefined) => {
      const did: unknown[] = [];
      return {
        did,
        postMessage: (message: { type: string }, ports: MessagePort[] = []) => {
          if (message.type !== 'sdt:notification-ask') { did.push(message); return; }
          did.push('asked');
          if (answer !== undefined) ports[0].postMessage(answer);
        },
        navigate: async (url: string) => { did.push(`loads ${url}`); },
        focus: async () => { await focus(); did.push('comes to the front'); },
      };
    };
    async function tap(windows: ReturnType<typeof openWindow>[], data = { url: '/?parcel=package-1', kind: 'delivery' }, browser: object = { MessageChannel, setTimeout, clearTimeout }) {
      const listeners: Record<string, (event: unknown) => void> = {};
      const opened: string[] = [];
      let settled: Promise<unknown> = Promise.resolve();
      runInNewContext(worker, {
        URL,
        ...browser,
        caches: { delete: async () => true },
        self: {
          addEventListener: (type: string, listener: (event: unknown) => void) => { listeners[type] = listener; },
          location: { origin: 'https://delivery.example' },
          clients: { matchAll: async () => windows, openWindow: async (url: string) => { opened.push(url); } },
        },
      });
      listeners.notificationclick!({ notification: { close: () => undefined, data }, waitUntil: (promise: Promise<unknown>) => { settled = promise; } });
      await settled;
      return opened;
    }

    it('is left to the first window that opens it itself, and loads nothing', async () => {
      const [guide, list, other] = [openWindow(), openWindow(true), openWindow(true)];
      expect(await tap([guide, list, other])).toEqual([]);
      expect(guide.did).toEqual(['asked']);
      expect(other.did).toEqual(['asked']);
      expect(list.did).toEqual(['asked', 'comes to the front', { type: 'sdt:server-update' }, { type: 'sdt:notification-open', url: address }]);
    });

    it('names the link whose news the parcel’s page is to read again', async () => {
      const page = openWindow(true);
      await tap([page], { url: '/p/k7Qm2xHd9RtW', kind: 'link' });
      expect(page.did).toEqual(['asked', 'comes to the front', { type: 'sdt:server-update', linkId: 'k7Qm2xHd9RtW' },
        { type: 'sdt:notification-open', url: 'https://delivery.example/p/k7Qm2xHd9RtW?opened=push-link' }]);
    });

    it.each([['says no', false], ['gives no answer, as one of an older build', undefined]])('loads the address in the last used window when it %s', async (_, answer) => {
      const [first, second] = [openWindow(answer), openWindow(answer)];
      expect(await tap([first, second])).toEqual([]);
      expect(first.did).toEqual(['asked', `loads ${address}`, 'comes to the front']);
      expect(second.did).toEqual(['asked']);
    });

    it('loads the address where the worker can’t ask, or the window can’t come to the front', async () => {
      const [unasked, stuck] = [openWindow(true), openWindow(true, async () => { throw new Error('gone'); })];
      await tap([unasked], undefined, {});
      expect(unasked.did).toEqual([`loads ${address}`, 'comes to the front']);
      expect(await tap([stuck])).toEqual([address]);
      expect(stuck.did).toEqual(['asked', `loads ${address}`]);
    });
  });
});

describe('push channel isolation', () => {
  it('still sends browser alerts and link alerts when the iPhone queue fails', async () => {
    const summary = (sent: number) => ({ attempted: sent, sent, failed: 0, expired: 0 });
    const outage = new Error('relation "pending_native_push_notifications" does not exist');
    const composite = new CompositePushNotificationService(
      { dispatch: async () => summary(2) } as never,
      { dispatch: async () => { throw outage; } } as never,
      { dispatch: async () => summary(1) } as never,
    );

    const error = await composite.dispatch().catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(PushDispatchError);
    expect((error as PushDispatchError).errors).toEqual([outage]);
    expect((error as PushDispatchError).summary).toEqual({ ...summary(3), sentByChannel: { web: 2, link_alert: 1 } });
  });
});
