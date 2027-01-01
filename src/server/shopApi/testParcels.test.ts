import { describe, expect, it } from 'vitest';
import type { ShopParcelRow, TestParcel } from './parcel';
import { testParcelStep, testRoute } from './testParcels';
import { parcelRow } from './testing';

const START = Date.parse('2027-01-14T08:00:00Z');

/** Tells a story to its end, as the lane does: each step at the time the one before gave. */
function tell(test: TestParcel, answerAfter?: number) {
  let row: ShopParcelRow = parcelRow({ test, created_at: new Date(START).toISOString(), credit: 'none', package_id: null });
  const told: { seconds: number; status: string; needs: string[]; ended: string | null }[] = [];
  let now = START;
  for (let turn = 0; turn < 20; turn += 1) {
    const { state, ended, nextAt, moved } = testParcelStep(row, now);
    row = { ...row, state, ended };
    if (moved) told.push({ seconds: (now - START) / 1000, status: state.status, needs: state.needs, ended });
    if (nextAt === null) {
      if (answerAfter === undefined || row.postcode) break;
      row = { ...row, postcode: '8001' };
      now = START + answerAfter * 1000;
    } else now = nextAt;
  }
  return { told, row };
}

describe('the test parcels', () => {
  it('goes from Hamburg to a letterbox in Zürich in a minute', () => {
    const { told, row } = tell('journey');
    expect(told.map(({ seconds, status }) => [seconds, status])).toEqual([[3, 'in_transit'], [20, 'in_transit'], [38, 'out_for_delivery'], [55, 'delivered'], [60, 'delivered']]);
    expect(told.at(-1)?.ended).toBe('delivered');
    expect(testRoute(row.state.scans ?? []).map(({ place }) => place.name)).toEqual(['Hamburg', 'Basel', 'Zürich', 'Zürich']);
    expect(row.state.scans?.[0]).toEqual({ at: '2027-01-14T09:00:55+01:00', place: 'Zürich', status: 'delivered', text: 'Left in your letterbox' });
  });

  it('waits at a pickup point, is never found, or waits for a postcode and then goes on', () => {
    expect(tell('pickup').row.state).toMatchObject({ status: 'ready_for_pickup', pickup_point: 'Kiosk Bahnhofplatz, 8001 Zürich', pickup_until: '2027-01-21' });
    expect(tell('nothing').told).toEqual([{ seconds: 10, status: 'pending', needs: [], ended: 'not_found' }]);
    expect(tell('postcode').told).toEqual([{ seconds: 3, status: 'pending', needs: ['postcode'], ended: null }]);
    const { told } = tell('postcode', 30);
    expect(told.at(1)?.needs).toEqual([]);
    expect(told.at(-1)).toMatchObject({ status: 'delivered', ended: 'delivered' });
  });
});
