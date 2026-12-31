import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiParcelAlerts, ApiPublicPackage } from '../generated/apiContract';
import { SUPPORTED_LOCALES } from '../lib/locale';
import { parcelStatusLabel } from '../lib/parcelStatus';
import { toParcel } from '../store/apiRepo';
import type { Stage } from '../types';
import { stubPeekEnv } from '../test/peekEnv';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse } from './publicParcels';
import { WebPushNotificationService } from './push';
import { messagesFor } from './requestLocale';
import { roundGoesToPoint, saysToPoint } from './roundToPoint';
import { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

const now = Date.parse('2026-12-20T12:00:00Z');
const HOUR = 3_600_000;
const TO_POINT = 'On its way to the pickup point';
const RB = 'Colis en cours de livraison au point de retrait';

/** A parcel's scans, oldest first: the stage, its words, how many hours ago, its carrier's code and who told it. */
type Told = [stage: Stage, words: string, hoursAgo: number, more?: { code?: string; by?: string; provider?: string }][];
const at = (hoursAgo: number) => new Date(now - hoursAgo * HOUR).toISOString();
const scan = ([stage, words, hoursAgo, { code, by, provider } = {}]: Told[number], index: number, carrier: string): JsonObject => ({
  id: `s${index}`, package_id: 'p1', stage, description: words, location: null, occurred_at: at(hoursAgo), point: null,
  provider_event_id: `${by ?? carrier}:s${index}`, provider_code: code ?? null, recipient_action: null, return_state: null, universal_provider: provider ?? null,
});
const parcel = (told: Told, carrier: string, fields: JsonObject = {}): JsonObject => ({
  id: 'p1', tracking_number: 'TEST00000001', label: null, carrier, created_at: at(72), current_stage: told.at(-1)![0], sync_status: 'ok',
  expected_delivery: null, archived_at: null, carrier_data: {}, tracking_events: told.map((row, index) => scan(row, index, carrier)), ...fields,
});
const english = messagesFor('en');
const label = (row: JsonObject) => parcelStatusLabel(toParcel(withEventPlaces(row) as never), (key) => english[key]!);
const depot: Told = [['in_transit', 'At the depot', 8]];
const round = (words: string, more?: Told[number][3]): Told => [...depot, ['out_for_delivery', words, 2, more]];

beforeEach(() => { vi.useFakeTimers({ now, toFake: ['Date'] }); });
afterEach(() => { vi.useRealTimers(); });

describe('round_to_pickup_point, as the API serves it', () => {
  it.each<[string, string, Told]>([
    ['Chronopost, by its code', 'chronopost', round(RB, { code: 'RB' })],
    ['DPD Germany, by its sentence', 'dpd-de', round('Transfer to Pickup parcelshop by DPD driver.')],
    ['DPD Austria, to a parcel locker, by its code', 'dpd-at', round('In Zustellung', { code: 'IN_DELIVERY/BOX' })],
    ['DPD Austria, to a shop, by its code', 'dpd-at', round('In delivery', { code: 'IN_DELIVERY/SHOP' })],
    ['Evri, by its code', 'evri-uk', round('Delivery update', { code: '3/DELIVERING_TO_PARCELSHOP' })],
    ['DHL, to a Packstation, which it says beside the loading', 'dhl', round('Sendung auf dem Weg zur Packstation.')],
    ['Hermes Germany', 'hermes-de', round('Die Sendung wurde ins Zustellfahrzeug geladen und wird voraussichtlich heute an den PaketShop zugestellt.')],
    ['Hermes Germany, in English', 'hermes-de', round('The Shipment was loaded into the delivery vehicle and will be delivered to the parcel shop.')],
    ['Correos Express', 'correos-express', round('EN REPARTO. Tu envío está en reparto hacia el punto de conveniencia seleccionado.')],
    ['Correios', 'correios-br', round('Objeto saiu para entrega em locker', { code: 'OEC/02' })],
    ['Pošta Slovenije', 'posta-slovenije', round('The item is on its way to the selected parcel locker', { code: 'VLPAKP' })],
    ['Evri, to one of two, by its sentence', 'evri-uk', round("Your parcel will be delivered to your chosen ParcelShop or locker today, and We'll let you know when it's ready to collect")],
    ['Yanwen, of the carrier it gave the parcel to', 'yanwen', round('Loaded for delivery to parcel point')],
    ['a universal provider\'s copy, by its words', 'dhl', round('Sendung auf dem Weg zur Packstation.', { provider: '17TRACK' })],
    ['the loading beside it, a moment later', 'chronopost', [...round(RB, { code: 'RB' }), ['out_for_delivery', 'Colis en cours de livraison', 1, { code: 'TA' }]]],
  ])('is said of %s', (_name, carrier, told) => {
    const row = parcel(told, carrier);
    expect(withEventPlaces(row).round_to_pickup_point).toBe(true);
    expect(label(row)).toBe(TO_POINT);
    expect(JSON.stringify(withEventPlaces(row))).not.toMatch(/provider_event_id|provider_code/);
  });

  it.each<[string, string, Told, string]>([
    ['a round that says no more', 'chronopost', round('Colis en cours de livraison', { code: 'TA' }), 'Out for delivery'],
    ['one that leaves the way open', 'dpd-at', round('In delivery to the pickup point or courier'), 'Out for delivery'],
    ['a delivery point of any kind', 'mondial-relay', round('Colis en route vers le point de livraison'), 'Out for delivery'],
    ['a parcel already left at the shop', 'ecoscooting', round('Your package has been processed by the courier. We will notify you when it is ready for pickup at the point.', { code: 'PUDO_DELIVERY' }), 'Out for delivery'],
    ['a provider\'s own code, which isn\'t the carrier\'s', 'dpd-at', round('Out for delivery', { code: 'IN_DELIVERY/BOX', provider: '17TRACK' }), 'Out for delivery'],
    ['a round to the door the next morning', 'hermes-de', [
      ['out_for_delivery', 'The Shipment was loaded into the delivery vehicle and will be delivered to the parcel shop.', 26],
      ['out_for_delivery', 'The shipment was loaded into the delivery vehicle and is expected to be delivered today.', 2]], 'Out for delivery'],
    ['a round after one that failed the same day', 'chronopost', [
      ['out_for_delivery', RB, 9, { code: 'RB' }], ['failed_attempt', 'Point de retrait fermé', 6], ['out_for_delivery', 'Colis en cours de livraison', 2, { code: 'TA' }]], 'Out for delivery'],
    ['a parcel that waits there', 'chronopost', [...round(RB, { code: 'RB' }), ['ready_for_pickup', 'Colis disponible', 1]], 'Ready for pickup'],
    ['one delivered since', 'chronopost', [...round(RB, { code: 'RB' }), ['delivered', 'Colis livré', 1]], 'Delivered'],
    ['one sent there before any round', 'chronopost', [...depot, ['in_transit', RB, 2, { code: 'RB' }]], 'In transit'],
  ])('is not said of %s', (_name, carrier, told, words) => {
    const row = parcel(told, carrier);
    expect(withEventPlaces(row)).not.toHaveProperty('round_to_pickup_point');
    expect(label(row)).toBe(words);
  });

  it('takes the answer of a carrier that names the pickup point it brings a parcel to, but no other\'s, nor an empty one', () => {
    const point = { carrier_data: { pickup_point: 'Example Kiosk' } };
    const way = round('It’s almost there! Your parcel is on its way to you.');
    expect(label(parcel(way, 'packeta', point))).toBe(TO_POINT);
    expect(label(parcel(way, 'packeta'))).toBe('Out for delivery');
    expect(label(parcel(way, 'packeta', { carrier_data: { pickup_point: ' ' } }))).toBe('Out for delivery');
    expect(label(parcel(round('Out for delivery'), 'dpd-at', point))).toBe('Out for delivery');
  });

  it.each([
    ['bpost', "The postman's delivery round for your item has started"], ['bring-posten', 'The parcel is now on its way to the delivery address.'],
    ['chronopost', 'Colis en cours de livraison par le livreur'], ['dhl-ecommerce-nl', 'Out for delivery with the courier'],
    ['dpd-de', 'Out for delivery.'], ['hermes-de', 'Die Sendung wurde ins Zustellfahrzeug geladen und wird voraussichtlich heute zugestellt.'],
    ['inpost', 'Out for delivery'], ['postnord', 'The delivery of the shipment item is in progress.'],
  ])('is said of a round of %s, whose words fit any address, once its answer names the point', (carrier, words) => {
    const point = { carrier_data: { pickup_point: 'Example Kiosk' } };
    expect(label(parcel(round(words), carrier, point))).toBe(TO_POINT);
    expect(label(parcel(round(words), carrier))).toBe('Out for delivery');
    // A provider's copy of the same scan is no answer of the carrier's, and a parcel that waits there says so.
    expect(label(parcel(round(words, { provider: '17TRACK' }), carrier, point))).toBe('Out for delivery');
    expect(label(parcel([...round(words), ['ready_for_pickup', 'It waits', 1]], carrier, point))).toBe('Ready for pickup');
  });

  it('says no more of a round that is over, once its owner has the parcel, or on its way back', () => {
    const told = round(RB, { code: 'RB' });
    const over = toParcel(withEventPlaces(parcel(told, 'chronopost')) as never);
    const filled = (key: string, values: object = {}) => Object.entries(values).reduce((words, [name, value]) => words.replace(`{{${name}}}`, String(value)), (english as Record<string, string>)[key]!);
    expect(parcelStatusLabel(over, filled, 'en', 'en-GB', now)).toBe(TO_POINT);
    expect(parcelStatusLabel(over, filled, 'en', 'en-GB', now + 3 * 24 * HOUR)).toMatch(/^Left for the pickup point on Sun/);
    expect(withEventPlaces(parcel(told, 'chronopost', { marked_delivered_at: at(1) }))).not.toHaveProperty('round_to_pickup_point');
    const back = parcel(told, 'chronopost');
    (back.tracking_events as JsonObject[])[0]!.return_state = 'under_way';
    (back.tracking_events as JsonObject[])[1]!.return_state = 'under_way';
    expect(withEventPlaces(back)).not.toHaveProperty('round_to_pickup_point');
  });

  it('reaches a link\'s viewers, but not those of a gift still wrapped', () => {
    const alerts: ApiParcelAlerts = { available: false, vapidPublicKey: null };
    const shown = (link: JsonObject) => (publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: at(72), forget_at: null, ...link }, package: parcel(round(RB, { code: 'RB' }), 'chronopost'),
    }, alerts).package as ApiPublicPackage).round_to_pickup_point;
    expect(shown({})).toBe(true);
    expect(shown({ gift: true })).toBeUndefined();
  });
});

describe('what a notification says of it', () => {
  let client: SupabaseServiceClient;
  let web: WebPushNotificationService;

  beforeEach(() => {
    stubPeekEnv();
    client = new SupabaseServiceClient('https://database.example', 'test');
    web = new WebPushNotificationService(client, 'public', 'private', 'https://delivery.example', () => now);
    vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map());
    vi.spyOn(client, 'relayScans').mockResolvedValue([]);
    vi.spyOn(client, 'providerCopyScans').mockResolvedValue([]);
    vi.spyOn(client, 'archivedPackageIds').mockResolvedValue(new Set());
    vi.spyOn(client, 'stillPending').mockResolvedValue(true);
    vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

  /** What an account's browser is told of the newest scan, as its stored rows read. */
  async function told(scans: Told, carrier: string, { locale = 'en', point = null, ...fields }: JsonObject = {}): Promise<JsonObject> {
    vi.spyOn(client, 'recentScans').mockResolvedValue(new Map([['p1', scans.map((row, index) => {
      const stored = scan(row, index, carrier);
      return { id: `s${index}`, stage: row[0], occurredAt: at(row[2]), description: row[1], source: carrier, parcelCarrier: carrier,
        ...saysToPoint(stored, carrier, point) ? { toPoint: true } : {} };
    }).reverse()]]));
    vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['p1', at(scans.at(-1)![2])]]));
    const [stage, , hoursAgo] = scans.at(-1)!;
    vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue([{
      event_id: `s${scans.length - 1}`, package_id: 'p1', stage, occurred_at: at(hoursAgo), event_created_at: new Date(now - 60_000).toISOString(), event_has_time: true,
      package_stage: stage, expected_delivery: null, locale, subscription_id: 'sub', label: 'Coffee beans', ...fields,
    }]);
    const send = vi.spyOn(web, 'send').mockResolvedValue();
    send.mockClear();
    await web.dispatch();
    return web.payload(send.mock.calls[0]![0]);
  }

  it.each(SUPPORTED_LOCALES)('says in its title where the round goes, as the page does, in %s', async (locale) => {
    const words = messagesFor(locale) as Record<string, string>;
    expect(await told(round(RB, { code: 'RB' }), 'chronopost', { locale })).toMatchObject({ title: words['stage.to_pickup_point'] });
    expect(await told(round('Colis en cours de livraison', { code: 'TA' }), 'chronopost', { locale })).toMatchObject({ title: words['stage.out_for_delivery'] });
  });

  it('is the same before the parcel waits at its point and once it does, whether or not its carrier names the point ahead', async () => {
    const point = 'Example Kiosk\nExample Street 1, 9999 Sampleville';
    const days = vi.spyOn(client, 'lastDaysToCollect').mockResolvedValue(new Map([['p1', '2026-12-24']]));
    for (const stage of ['in_transit', 'failed_attempt', 'ready_for_pickup'] as const) {
      const way: Told = [...depot, [stage, 'A step', 2]];
      const plain = await told(way, 'mondial-relay');
      expect(await told(way, 'mondial-relay', { point })).toEqual(plain);
      expect(JSON.stringify(plain)).not.toContain('Example');
      // The last day to collect is told, and read, once the parcel waits.
      expect(String(plain.body).includes('collect by Thu 24 Dec')).toBe(stage === 'ready_for_pickup');
    }
    expect(days).toHaveBeenCalledTimes(2);
  });

  it('keeps what it says of a round, and tells a gift\'s reader of none', async () => {
    const plain = await told(round('Colis en cours de livraison', { code: 'TA' }), 'chronopost');
    expect(await told(round(RB, { code: 'RB' }), 'chronopost')).toMatchObject({ title: TO_POINT, body: plain.body });
    expect(JSON.stringify(await told(round(RB, { code: 'RB' }), 'chronopost', { gift: true, is_owner: false }))).not.toContain('pickup point');
    // One known by the point its carrier names alone is told the same way.
    const way = round('Out for delivery');
    expect(await told(way, 'inpost', { point: 'Example Locker' })).toMatchObject({ title: TO_POINT, body: (await told(way, 'inpost')).body });
  });
});

describe('a round', () => {
  const row = (stage: Stage, hoursAgo: number, toPoint = false) => ({ stage, occurredAt: at(hoursAgo), ...toPoint ? { toPoint } : {} });

  it('is read from its own scans alone', () => {
    const newest = row('out_for_delivery', 1);
    expect(roundGoesToPoint(newest, [newest, row('out_for_delivery', 3, true)])).toBe(true);
    expect(roundGoesToPoint(newest, [newest, row('pending', 2), row('out_for_delivery', 3, true)])).toBe(true);
    expect(roundGoesToPoint(newest, [newest, row('in_transit', 2), row('out_for_delivery', 3, true)])).toBe(false);
    expect(roundGoesToPoint(newest, [newest, row('out_for_delivery', 14, true)])).toBe(false);
    // Nor from what comes after it.
    expect(roundGoesToPoint(row('out_for_delivery', 5), [row('out_for_delivery', 3, true), row('out_for_delivery', 5)])).toBe(false);
  });
});

describe('its words', () => {
  it.each(SUPPORTED_LOCALES)('are not those of a round to the door or of a parcel that waits in %s', (locale) => {
    const words = messagesFor(locale) as Record<string, string>;
    const said = ['stage.to_pickup_point', 'status.toPickupPointOn', 'stage.out_for_delivery', 'status.outForDeliveryOn', 'stage.ready_for_pickup'].map((key) => words[key]);
    expect(said.every(Boolean)).toBe(true);
    expect(new Set(said).size).toBe(5);
    expect(words['status.toPickupPointOn']).toContain('{{when}}');
  });
});
