import 'server-only';

import { DateTime } from 'luxon';
import type { RouteScan } from '../../developers/types';
import type { EventPlace, Stage } from '../../types';
import { newId } from './keys';
import { NEW_STATE, shopParcel, type Ended, type ShopParcel, type ShopParcelRow, type ShopParcelState, type ShopScan, type TestParcel } from './parcel';

/**
 * The test parcels: numbers no carrier has, whose story Peek tells in a minute through the very path a real parcel's
 * takes, with its calls to the shop's server. They cost nothing and are deleted after a day.
 */

interface Step {
  /** Seconds after the story starts. */
  after: number;
  scan?: { status: Stage; place: string; text: string };
  change?: Partial<ShopParcelState>;
  ended?: Ended;
}

const ZONE = 'Europe/Zurich';
const collected: Step = { after: 3, scan: { status: 'in_transit', place: 'Hamburg', text: 'Collected from the sender' } };

const STORIES: Record<TestParcel, readonly Step[]> = {
  journey: [
    collected,
    { after: 20, scan: { status: 'in_transit', place: 'Basel', text: 'Cleared customs' } },
    { after: 38, scan: { status: 'out_for_delivery', place: 'Zürich', text: 'Out for delivery' } },
    { after: 55, scan: { status: 'delivered', place: 'Zürich', text: 'Left in your letterbox' } },
    { after: 60, ended: 'delivered' },
  ],
  pickup: [
    collected,
    { after: 15, scan: { status: 'ready_for_pickup', place: 'Zürich', text: 'Ready for pickup' }, change: { pickup_point: 'Kiosk Bahnhofplatz, 8001 Zürich' } },
  ],
  postcode: [{ after: 3, change: { needs: ['postcode'] } }],
  nothing: [{ after: 10, ended: 'not_found' }],
};

const city = (name: string, country: string, latitude: number, longitude: number): EventPlace => ({ name, country, latitude, longitude, precision: 'city' });
const PLACES: Record<string, EventPlace> = {
  Hamburg: city('Hamburg', 'DE', 53.551, 9.993), Basel: city('Basel', 'CH', 47.558, 7.573), Zürich: city('Zürich', 'CH', 47.367, 8.55),
};

/** Where a test parcel went, oldest first. */
export function testRoute(scans: readonly ShopScan[]): RouteScan[] {
  return [...scans].reverse().flatMap(({ at, status, text, place }) => (place && PLACES[place] ? [{ at, status, text, place: PLACES[place] }] : []));
}

/** What `api_parcels.state` keeps of a test parcel besides its answer: when its story started, and the steps told. */
type TestState = ShopParcelState & { test_from?: string; test_step?: number; test_story?: TestParcel };

const isoAt = (at: number) => DateTime.fromMillis(at, { zone: ZONE }).startOf('second').toISO({ suppressMilliseconds: true, includeOffset: true }) ?? new Date(at).toISOString();
const dayAt = (at: number) => DateTime.fromMillis(at, { zone: ZONE }).toISODate()!;

/**
 * The next step of a test parcel's story, one at a time so that each makes its call however late the lane is. The one
 * that asks for a postcode goes on as the journey once it has it.
 */
export function testParcelStep(row: ShopParcelRow, now: number): { state: ShopParcelState; ended: Ended | null; nextAt: number | null; moved: boolean } {
  const before: TestState = { ...NEW_STATE, ...row.state };
  const answered = row.test === 'postcode' && Boolean(row.postcode) && before.test_story !== 'journey';
  const story = answered ? 'journey' : before.test_story ?? row.test!;
  const from = answered ? now - 2_000 : Date.parse(before.test_from ?? row.created_at);
  const told = answered ? 0 : before.test_step ?? 0;
  const steps = STORIES[story];
  const next = steps[told];
  const start: TestState = { ...before, test_story: story, test_from: new Date(from).toISOString(), test_step: told, ...(answered ? { needs: [] } : {}) };
  if (!next) return { state: start, ended: null, nextAt: null, moved: false };
  const due = from + next.after * 1_000;
  if (now < due) return { state: start, ended: null, nextAt: due, moved: answered };
  const scan = next.scan && { at: isoAt(now), place: next.scan.place, status: next.scan.status, text: next.scan.text };
  const status = scan?.status ?? start.status;
  const following = steps[told + 1];
  return {
    state: {
      ...start, ...next.change, status, test_step: told + 1,
      ...(scan ? { carrier: 'dhl', carriers: ['dhl'], scans: [scan, ...start.scans], needs: [] } : {}),
      expected: scan && story === 'journey' && status !== 'delivered' ? dayAt(from) : null,
      pickup_until: status === 'ready_for_pickup' ? dayAt(now + 7 * 24 * 60 * 60_000) : null,
    } as ShopParcelState,
    ended: next.ended ?? null, nextAt: following ? Math.max(now + 1_000, from + following.after * 1_000) : null, moved: true,
  };
}

/** A parcel out for delivery, for the call a shop tries its address with. */
export function sampleParcel(now: Date): ShopParcel {
  const at = now.toISOString();
  return shopParcel({
    id: newId('pcl'), customer_id: '', package_id: null, tracking_number: 'PEEK-TEST-JOURNEY', number_key: '', carrier: null, reference: 'order-1042', label: null,
    postcode: null, phone_last4: null, country: null, shipped_at: null, input_changed: false, first_in_line: false, credit: 'none', version: 1, created_at: at, updated_at: at,
    last_checked_at: at, last_answer_at: at, next_check_at: null, ended: null, ended_at: null, test: 'journey',
    state: {
      ...NEW_STATE, status: 'out_for_delivery', carrier: 'dhl', carriers: ['dhl'], expected: dayAt(now.getTime()),
      scans: [{ at: isoAt(now.getTime()), place: 'Zürich', status: 'out_for_delivery', text: 'Out for delivery' }],
    },
  });
}
