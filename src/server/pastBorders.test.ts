import { describe, expect, it } from 'vitest';
import type { ApiParcelAlerts, ApiPublicPackage } from '../generated/apiContract';
import { toParcel } from '../store/apiRepo';
import type { Stage } from '../types';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse } from './publicParcels';
import type { JsonObject } from './types';

const at = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString();
/** A parcel's scans as a forwarder tells them, oldest first: the stage, where, and its words. */
type Told = [stage: Stage, location: string | null, words?: string][];
const parcel = (told: Told, destination: string | null = 'US', fields: JsonObject = {}): JsonObject => ({
  id: 'p1', tracking_number: 'TEST00000001', label: null, carrier: 'js-express', created_at: at(900), current_stage: told.at(-1)![0], sync_status: 'ok',
  archived_at: null, carrier_data: destination ? { destination_country: destination } : {},
  tracking_events: told.map(([stage, location, words], index) => ({
    id: `s${index}`, package_id: 'p1', stage, description: words ?? `Fixture scan ${index}`, location, occurred_at: at((told.length - index) * 5),
    provider_event_id: `js-express:s${index}`, point: null, recipient_action: null,
  })),
  ...fields,
});
const past = (told: Told, destination?: string | null, fields?: JsonObject) => withEventPlaces(parcel(told, destination, fields)).past_borders === true;

const abroad: Told = [['accepted', 'Shenzhen, CN'], ['in_transit', 'Shenzhen, CN', 'Flight departed']];
const landed: Told = [...abroad, ['in_transit', 'Los Angeles, US', 'Flight landed']];
const cleared: Told = [...landed, ['customs', 'Los Angeles, US', 'Import customs clearance started'], ['in_transit', 'Los Angeles, US', 'Import customs clearance completed']];

describe('a parcel with no flight and no customs ahead', () => {
  it.each<[string, Told, string | null, boolean]>([
    ['never left the country it goes to', [['accepted', 'Chicago, US'], ['in_transit', 'Linden, US']], 'US', true],
    ['cleared the customs of that country', cleared, 'US', true],
    ['moved on there since, in words that name no place', [...cleared, ['in_transit', null]], 'US', true],
    ['is still where it was sent from', [['accepted', 'Shenzhen, CN'], ['in_transit', 'Shenzhen, CN']], 'US', false],
    ['is in the air', abroad, 'US', false],
    ['only landed, with customs ahead', landed, 'US', false],
    ['is at customs', cleared.slice(0, -1), 'US', false],
    ['has words of no common scan after the flight', [...landed, ['in_transit', 'Los Angeles, US']], 'US', false],
    ['is in a country on the way', [...abroad, ['in_transit', 'Frankfurt, DE']], 'US', false],
    ['had a label made where it goes before it left', [['accepted', 'Shenzhen, CN'], ['in_transit', 'Compton, US', 'Shipping Label Created'], ['in_transit', null]], 'US', false],
    ['goes nobody knows where', cleared, null, false],
    ['was never placed', [['accepted', null], ['in_transit', null]], 'US', false],
    ['is out for delivery, whose note speaks of neither', [...cleared, ['out_for_delivery', 'Los Angeles, US']], 'US', false],
  ])('%s', (_name, told, destination, expected) => expect(past(told, destination)).toBe(expected));

  it('reaches the pages, and a link’s viewers but for a gift still wrapped', () => {
    expect(toParcel(withEventPlaces(parcel(cleared)) as never).pastBorders).toBe(true);
    expect(toParcel(withEventPlaces(parcel(abroad)) as never)).not.toHaveProperty('pastBorders');
    const alerts: ApiParcelAlerts = { available: false, vapidPublicKey: null };
    const shown = (link: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: at(900), forget_at: null, ...link }, package: parcel(cleared),
    }, alerts).package as ApiPublicPackage;
    expect(shown({}).past_borders).toBe(true);
    expect(shown({ owner: true, gift: true }).past_borders).toBe(true);
    expect(shown({ gift: true })).not.toHaveProperty('past_borders');
  });

  it('is said no more once its owner has it', () => {
    expect(past(cleared, 'US', { marked_delivered_at: at(0) })).toBe(false);
  });
});
