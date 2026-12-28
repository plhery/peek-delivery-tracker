// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { stubPeekEnv } from '../test/peekEnv';
import { routeFromEvents } from '../components/map/route';
import type { ApiPackageRow } from '../generated/apiContract';
import { currentEvent, latestUpdate, withRelays } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import { deliveryEmailContent } from './email/content';
import { withEventPlaces } from './eventPlaces';
import { WebPushNotificationService } from './push';
import { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

// The picture has tests of its own.
vi.mock('./email/card', () => ({ deliveryCard: async () => null }));
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

/** A synthetic Royal Mail row, `time` in "day hour:minute"; a notice (`NOTICE`) is a scan its carrier's map says keeps the stage. */
const scan = (id: string, time: string, location: string | null, extra: JsonObject = {}): JsonObject => ({
  id, package_id: 'parcel', stage: 'in_transit', description: `Example words of ${id}`, location, point: null, recipient_action: null,
  occurred_at: `2026-11-0${time.replace(' ', 'T')}:00Z`, stored_at: `2026-11-0${time.replace(' ', 'T')}:30Z`,
  provider_event_id: `royal-mail:${id}`, stage_source: 'carrier_map', ...extra,
});
const NOTICE = { stage_source: 'none', kept_stage: true };
const parcel = (...tracking_events: JsonObject[]): JsonObject => ({
  id: 'parcel', tracking_number: 'TEST00000001', label: 'Shoes', carrier: 'royal-mail', created_at: '2026-11-01T08:00:00Z', sync_status: 'ok',
  expected_delivery: null, archived_at: null, carrier_data: {}, tracking_events,
});
const serve = (...rows: JsonObject[]) => toParcel(withEventPlaces(parcel(...rows), { peekAi: false }) as unknown as ApiPackageRow);
/** The rows the journal lists, each with the rows under it. */
const journal = (...rows: JsonObject[]) => {
  const { listed, relays } = withRelays(serve(...rows).events);
  return Object.fromEntries(listed.map(({ id }) => [id, (relays.get(id) ?? []).map((row) => row.id)]));
};
const hub = scan('hub', '3 08:00', 'Birmingham MC');

describe('a notice in transit that names a place', () => {
  it('keeps a line of its own where no other line names that place', () => {
    const kept = scan('kept', '3 21:00', 'Worcester DO', NOTICE);
    const round = scan('round', '4 07:00', 'Droitwich DO', { stage: 'out_for_delivery' });
    expect(journal(hub, kept, round)).toEqual({ hub: [], kept: [], round: [] });
    expect(serve(hub, kept, round).events.find(({ id }) => id === 'kept')?.place).toMatchObject({ name: 'Worcester', country: 'GB' });
    // The notices after it go under it, in the same words or in others, and one without a place under the scan as before.
    expect(journal(hub, scan('told', '3 09:00', null, NOTICE), kept, scan('later', '3 22:00', 'Worcester', NOTICE), round))
      .toEqual({ hub: ['told'], kept: ['later'], round: [] });
    const words = { ...NOTICE, description: 'Example words' };
    expect(journal(hub, scan('first', '3 21:00', 'Worcester DO', words), scan('again', '3 21:10', 'Worcester DO', words), round))
      .toEqual({ hub: [], again: ['first'], round: [] });
  });

  it('stays under its scan where a line names the place in another spelling, or the country has a town on a line', () => {
    for (const location of ['Birmingham MC', 'BIRMINGHAM', 'Birmingham, GB', 'GB', 'United Kingdom']) {
      expect(journal(hub, scan('kept', '3 21:00', location, NOTICE), scan('depot', '4 05:00', 'Coventry')), location).toEqual({ hub: ['kept'], depot: [] });
    }
    // A line later than the notice names it as well.
    expect(journal(scan('unplaced', '3 08:00', null), scan('kept', '3 21:00', 'Worcester DO', NOTICE), scan('depot', '4 05:00', 'WORCESTER')))
      .toEqual({ unplaced: ['kept'], depot: [] });
    // A country no line has a place in is a new one, and so is a town where the lines name its country alone.
    const next = scan('next', '4 07:00', null);
    expect(journal(hub, scan('flight', '3 21:00', 'France', NOTICE), next)).toEqual({ hub: [], flight: [], next: [] });
    expect(journal(scan('country', '3 08:00', 'GB'), scan('town', '3 21:00', 'Worcester DO', NOTICE), next)).toEqual({ country: [], town: [], next: [] });
  });

  it('stays under its scan where the place is an office\'s, a department\'s or one the map does not have', () => {
    const depot = scan('depot', '4 05:00', 'Coventry');
    // An office tells of messages, papers and data wherever the parcel is, and so does a collection that found nothing.
    for (const description of ['Shipping label created', 'Manifest created', 'Shipment Data Uploaded', 'Shipment Details Created',
      'E-mail notification sent', 'Delivery instructions are provided by the recipient.', 'The parcel wasn\'t available when we called.']) {
      expect(journal(hub, scan('office', '3 21:00', 'Worcester DO', { ...NOTICE, description }), depot), description).toEqual({ hub: ['office'], depot: [] });
    }
    for (const location of ['Service d\'avisage', '国内操作中心']) {
      expect(journal(hub, scan('office', '3 21:00', location, NOTICE), depot), location).toEqual({ hub: ['office'], depot: [] });
    }
    // DHL Express's customs notices name the customs office of a country ahead.
    const dhl = (id: string, time: string, location: string, extra: JsonObject = {}) => scan(id, time, location, { provider_event_id: `dhl-express:${id}`, ...extra });
    expect(journal(dhl('left', '3 08:00', 'LEIPZIG - GERMANY'), dhl('customs', '3 21:00', 'EINDHOVEN - NETHERLANDS, THE', {
      ...NOTICE, provider_code: 'RR', description: 'Customs clearance status updated. Note - The Customs clearance process may start while the shipment is in transit.',
    }), dhl('arrived', '4 05:00', 'BRUSSELS - BELGIUM'))).toEqual({ left: ['customs'], arrived: [] });
  });

  it('never heads the page: it stays under its scan until a later scan does, and the parcel\'s news stays where it was', () => {
    // The hub ahead can write that the parcel hasn't reached it.
    const kept = scan('kept', '3 21:00', 'Worcester DO', NOTICE);
    const [before, after] = [serve(hub), serve(hub, kept)];
    expect(journal(hub, kept)).toEqual({ hub: ['kept'] });
    expect(currentEvent(after.events)?.id).toBe('hub');
    expect(after.newsAt).toBe(before.newsAt);
    expect(latestUpdate(after)?.id).toBe('kept');
    // The next scan gives it its line, unless that scan is the parcel reaching the same place.
    expect(journal(hub, kept, scan('depot', '4 05:00', 'Coventry'))).toEqual({ hub: [], kept: [], depot: [] });
    expect(journal(hub, kept, scan('reached', '4 05:00', 'Worcester DO'))).toEqual({ hub: ['kept'], reached: [] });
  });

  it('gives the parcel no other stage', () => {
    const kept = scan('kept', '3 21:00', 'Worcester DO', NOTICE);
    // Another carrier's scan since put the parcel at customs, where the notice's own line would head the page.
    const customs = scan('customs', '3 20:00', 'Coventry', { stage: 'customs', provider_event_id: 'parcelforce:customs' });
    const held = serve(hub, customs, kept);
    expect(withRelays(held.events).listed.map(({ id }) => id)).toEqual(['hub', 'customs']);
    expect(currentEvent(held.events)).toMatchObject({ id: 'customs', stage: 'customs' });
    expect(latestUpdate(held)?.id).toBe('kept');
  });

  it('announces nothing, as under its scan', async () => {
    const told = async (kept: boolean) => {
      const rows = [hub, scan('kept', '3 21:00', 'Worcester DO', kept ? NOTICE : {})];
      const client = new SupabaseServiceClient('https://example.test', 'test');
      const service = new WebPushNotificationService(client, '', '', '', () => Date.parse('2026-11-03T21:05:00Z'));
      const sent: string[] = [];
      vi.spyOn(service, 'send').mockImplementation(async (row) => { sent.push(String(row.event_id)); });
      vi.spyOn(client, 'relayScans').mockResolvedValue([]);
      vi.spyOn(client, 'providerCopyScans').mockResolvedValue([]);
      vi.spyOn(client, 'archivedPackageIds').mockResolvedValue(new Set());
      vi.spyOn(client, 'stillPending').mockResolvedValue(true);
      vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
      vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
      vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['parcel', '2026-11-01T08:00:00Z']]));
      vi.spyOn(client, 'recentScans').mockResolvedValue(new Map([['parcel', [...rows].reverse().map((row) => ({
        id: String(row.id), stage: 'in_transit' as const, occurredAt: String(row.occurred_at), storedAt: String(row.stored_at),
        stageSource: String(row.stage_source), description: String(row.description), location: String(row.location), source: 'royal-mail',
        ...(row.kept_stage ? { kept: true } : {}),
      }))]]));
      vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['parcel', String(rows[1]!.occurred_at)]]));
      vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue([{ subscription_id: 'sub', package_id: 'parcel', event_id: 'kept', stage: 'in_transit',
        occurred_at: rows[1]!.occurred_at, event_created_at: rows[1]!.stored_at, event_has_time: true, locale: 'en', label: 'Shoes' }]);
      await service.dispatch();
      return sent;
    };
    expect(await told(true)).toEqual([]);
    expect(await told(false)).toEqual(['kept']);
  });

  it('leaves the delivery email and the route on its map as they were', async () => {
    stubPeekEnv();
    const served = withEventPlaces(parcel(hub, scan('kept', '3 21:00', 'Worcester DO', NOTICE),
      scan('home', '4 12:00', 'Droitwich DO', { stage: 'delivered' })), { peekAi: false }) as unknown as ApiPackageRow;
    const folded = { ...served, tracking_events: served.tracking_events!.map((event) => event.id === 'kept' ? { ...event, relay_of: 'hub' } : event) };
    const email = (row: ApiPackageRow) => deliveryEmailContent({ parcel: row, locale: 'en', timezone: 'Europe/London',
      journeyUrl: 'https://peek.example.test/?parcel=parcel', offUrl: 'https://peek.example.test/email/off', now: new Date('2026-11-04T13:00:00Z') });
    expect(served.tracking_events!.map(({ relay_of }) => relay_of)).toEqual([undefined, undefined, undefined]);
    expect(await email(served)).toEqual(await email(folded));
    expect(routeFromEvents(toParcel(served).events)).toEqual(routeFromEvents(toParcel(folded).events));
  });
});
