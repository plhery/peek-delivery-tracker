import { describe, expect, it } from 'vitest';
import type { ApiPublicPackage } from '../generated/apiContract';
import { parcelAttention } from '../lib/parcelPriority';
import { currentEvent, latestUpdate } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse } from './publicParcels';
import type { JsonObject } from './types';

const DAY = 86_400_000;
const at = (days: number) => new Date(Date.now() - days * DAY).toISOString();
/** A synthetic row `days` ago, of the parcel's carrier unless `extra` says otherwise. */
const row = (id: string, days: number, stage: string, extra: JsonObject = {}): JsonObject => ({
  id, package_id: 'parcel', stage, description: `Example words of ${id}`, location: null, occurred_at: at(days),
  provider_event_id: `jrt:${id}`, point: null, recipient_action: null, ...extra,
});
const NOTICE = { stage_source: 'none', kept_stage: true };
const parcel = (...tracking_events: JsonObject[]): JsonObject => ({
  id: 'parcel', tracking_number: 'TEST00000001', label: null, carrier: 'jrt', created_at: at(20), sync_status: 'ok', expected_delivery: null,
  archived_at: null, carrier_data: {}, tracking_events,
});
const flight = row('flight', 6, 'in_transit');
const served = (...rows: JsonObject[]) => withEventPlaces(parcel(...rows));

describe('latest_notice, as the API serves it', () => {
  it('names the newest notice its carrier dated after the scan, which keeps the headline', () => {
    const shown = served(flight, row('late', 3, 'in_transit', NOTICE), row('later', 2, 'in_transit', NOTICE));
    expect(shown.latest_notice).toBe('later');
    const read = toParcel(shown as never);
    expect(currentEvent(read.events)?.id).toBe('flight');
    expect(latestUpdate(read)?.id).toBe('later');
    expect(parcelAttention(read)).toBeNull();
    // Silent for four days since the notice, it has gone quiet, since the notice's day.
    const quiet = toParcel(served(flight, row('late', 5, 'in_transit', NOTICE)) as never);
    expect(parcelAttention(quiet)).toBe('stalled');
    expect(latestUpdate(quiet)?.id).toBe('late');
  });

  it('counts a row in no stage, and a label told after the parcel moved', () => {
    expect(served(flight, row('note', 2, 'pending')).latest_notice).toBe('note');
    expect(served(flight, row('label', 2, 'registered')).latest_notice).toBe('label');
  });

  it('counts no row of Peek\'s, no status without a time, no other source\'s copy and no words told before', () => {
    expect(served(flight)).not.toHaveProperty('latest_notice');
    expect(served(flight, row('ours', 2, 'pending', { provider_event_id: 'app:ours' }))).not.toHaveProperty('latest_notice');
    expect(served(flight, row('seen', 2, 'in_transit', { ...NOTICE, observed: true }))).not.toHaveProperty('latest_notice');
    // The same warehouse line every night a parcel sits.
    const nightly = (id: string, days: number) => row(id, days, 'in_transit', { ...NOTICE, description: 'Example warehouse line' });
    expect(served(nightly('before', 7), flight, nightly('again', 2))).not.toHaveProperty('latest_notice');
    // An older notice is no news after the scan.
    expect(served(row('early', 8, 'in_transit', NOTICE), flight)).not.toHaveProperty('latest_notice');
  });

  it('reaches a link\'s viewers unless the gift is still wrapped', () => {
    const shown = (link: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: at(6), forget_at: null, ...link }, package: parcel(flight, row('late', 2, 'in_transit', NOTICE)),
    }, { available: false, vapidPublicKey: null }).package as ApiPublicPackage;
    expect(shown({}).latest_notice).toBe('late');
    expect(shown({ owner: true, gift: true }).latest_notice).toBe('late');
    expect(shown({ gift: true })).not.toHaveProperty('latest_notice');
  });
});
