import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('./metrics', { spy: true });
import * as metrics from './metrics';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse } from './publicParcels';
import type { JsonObject } from './types';

let parcels = 0;
function row(stage: string, data: JsonObject = { pickup_point: 'EXAMPLE RELAY\n1 EXAMPLE STREET\n69100 VILLEURBANNE' }, scan: JsonObject = {}): JsonObject {
  parcels += 1;
  return {
    id: `point-${parcels}`, carrier: 'chronopost', tracking_number: 'TESTPOINT0001', current_stage: stage, sync_status: 'ok',
    created_at: '2027-02-18T08:00:00Z', carrier_data: data,
    tracking_events: [{ id: 'scan', package_id: `point-${parcels}`, stage, description: 'Sorted', location: null, occurred_at: '2027-02-19T08:30:15Z', ...scan }],
  };
}
const served = () => vi.mocked(metrics.recordPointAheadServed);

describe('the parcels shown with the pickup point they are on their way to', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2027-02-20T10:00:00Z') });
    served().mockClear();
  });
  afterEach(() => { vi.useRealTimers(); });

  it('are counted once a day each, by the carrier that brings them', () => {
    const parcel = row('in_transit');
    withEventPlaces(parcel);
    withEventPlaces(parcel);
    expect(served()).toHaveBeenCalledExactlyOnceWith('chronopost');
    vi.setSystemTime(new Date('2027-02-21T00:00:01Z'));
    withEventPlaces({ ...parcel, carrier_data: { ...parcel.carrier_data as JsonObject, active_tracking_carrier: 'colis-prive' } });
    expect(served()).toHaveBeenCalledTimes(2);
    expect(served()).toHaveBeenLastCalledWith('colis-prive');
  });

  it('are those on their way with a point, not one that waits there, was collected, goes back or is marked delivered', () => {
    for (const stage of ['ready_for_pickup', 'delivered', 'returned']) withEventPlaces(row(stage));
    withEventPlaces(row('in_transit', undefined, { return_state: 'under_way' }));
    withEventPlaces({ ...row('in_transit'), marked_delivered_at: '2027-02-20T09:00:00Z' });
    withEventPlaces(row('in_transit', {}));
    withEventPlaces(row('in_transit', { pickup_point: ' ' }));
    expect(served()).not.toHaveBeenCalled();
    for (const stage of ['registered', 'out_for_delivery']) withEventPlaces(row(stage));
    expect(served()).toHaveBeenCalledTimes(2);
  });

  it('count where an app or a parcel\'s link shows them, not in an email or a gift still wrapped', () => {
    withEventPlaces(row('in_transit'), { line: false });
    withEventPlaces(row('in_transit'), { line: 'uncounted' });
    const link = (more: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2027-02-18T08:00:00Z', forget_at: null, shared: true, ...more }, package: row('in_transit'),
    }, { available: false, vapidPublicKey: null });
    link({ gift: true });
    expect(served()).not.toHaveBeenCalled();
    link({});
    expect(served()).toHaveBeenCalledExactlyOnceWith('chronopost');
  });
});
