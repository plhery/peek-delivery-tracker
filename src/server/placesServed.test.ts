import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('./metrics', { spy: true });
import * as metrics from './metrics';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse } from './publicParcels';
import type { JsonObject } from './types';

let parcels = 0;
/** A parcel with a scan per location, an hour apart from 8:00 on 19 February. */
function row(locations: (string | null | JsonObject)[], more: JsonObject = {}): JsonObject {
  parcels += 1;
  const id = `places-${parcels}`;
  return {
    id, carrier: 'dhl-paket', tracking_number: 'TESTPLACES0001', current_stage: 'in_transit', sync_status: 'ok',
    created_at: '2027-02-18T08:00:00Z', carrier_data: { destination_country: 'DE' },
    tracking_events: locations.map((scan, index) => ({
      id: `${id}-${index}`, package_id: id, provider_event_id: `dhl-paket:${index}`, stage: 'in_transit', description: `Sorted ${index}`,
      occurred_at: `2027-02-19T${String(8 + index).padStart(2, '0')}:00:15Z`, ...typeof scan === 'string' || !scan ? { location: scan } : scan,
    })),
    ...more,
  };
}
const maps = () => vi.mocked(metrics.recordParcelMapServed);
const places = () => vi.mocked(metrics.recordScanPlaceServed);

describe('what the maps of the parcels shown have to draw', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2027-02-20T10:00:00Z') });
    maps().mockClear();
    places().mockClear();
  });
  afterEach(() => { vi.useRealTimers(); });

  it('counts a parcel once a day by the most its map shows, and each scan once by its own place', () => {
    const parcel = row(['Hamburg, DE', 'DE', 'Xqzvbn 7', null]);
    withEventPlaces(parcel);
    withEventPlaces(parcel);
    expect(maps()).toHaveBeenCalledExactlyOnceWith('town', 'dhl-paket');
    expect(places().mock.calls.map(([place]) => place).sort()).toEqual(['country', 'none', 'town', 'unread']);
    vi.setSystemTime(new Date('2027-02-21T10:00:00Z'));
    withEventPlaces(parcel);
    expect(maps()).toHaveBeenCalledTimes(2);
    expect(places()).toHaveBeenCalledTimes(4);
  });

  it('tells a map of countries alone from none', () => {
    withEventPlaces(row(['DE']));
    withEventPlaces(row([null, 'Xqzvbn 7']));
    expect(maps().mock.calls).toEqual([['country', 'dhl-paket'], ['none', 'dhl-paket']]);
  });

  it('reads the map as the apps draw it, with the place an announcement names', () => {
    withEventPlaces(row([{ stage: 'registered', location: 'Hamburg, DE' }, null]));
    expect(maps()).toHaveBeenCalledExactlyOnceWith('town', 'dhl-paket');
    expect(places()).toHaveBeenCalledExactlyOnceWith('none', 'dhl-paket');
  });

  it('names the carrier that delivers the parcel, and the one whose scan it is', () => {
    withEventPlaces(row([{ provider_event_id: 'yunexpress:1', location: null }, 'Hamburg, DE'],
      { carrier: 'yunexpress', carrier_data: { destination_country: 'DE', active_tracking_carrier: 'dhl-paket' } }));
    expect(maps()).toHaveBeenCalledExactlyOnceWith('town', 'dhl-paket');
    expect(places().mock.calls).toEqual(expect.arrayContaining([['none', 'yunexpress'], ['town', 'dhl-paket']]));
    places().mockClear();
    // A universal provider's copy names none of its own.
    withEventPlaces(row([{ provider_event_id: 'unknown:1', location: null }]));
    expect(places()).toHaveBeenCalledExactlyOnceWith('none', 'dhl-paket');
  });

  it('leaves out a scan shown as a line under another', () => {
    const again = (minute: string) => ({ location: 'Hamburg, DE', description: 'Sorted', occurred_at: `2027-02-19T08:${minute}:00Z` });
    withEventPlaces(row([again('00'), again('20')]));
    expect(places()).toHaveBeenCalledExactlyOnceWith('town', 'dhl-paket');
  });

  it('leaves out a parcel only announced and one that has not moved for a week', () => {
    withEventPlaces(row([{ stage: 'registered', location: 'Hamburg, DE' }]));
    vi.setSystemTime(new Date('2027-02-27T10:00:00Z'));
    withEventPlaces(row(['Hamburg, DE']));
    expect(maps()).not.toHaveBeenCalled();
    expect(places()).not.toHaveBeenCalled();
  });

  it('counts where an app or a parcel\'s link shows the map, not in an email or a gift still wrapped', () => {
    withEventPlaces(row(['DE']), { line: false });
    withEventPlaces(row(['DE']), { line: 'uncounted' });
    const link = (more: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2027-02-18T08:00:00Z', forget_at: null, shared: true, ...more }, package: row(['DE']),
    }, { available: false, vapidPublicKey: null });
    link({ gift: true });
    expect(maps()).not.toHaveBeenCalled();
    link({});
    expect(maps()).toHaveBeenCalledExactlyOnceWith('country', 'dhl-paket');
  });
});
