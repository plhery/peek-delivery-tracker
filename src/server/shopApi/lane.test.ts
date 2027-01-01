import { describe, expect, it, vi } from 'vitest';
import type { JsonObject } from '../types';
import { checkAgainIn, endOf, ShopLane } from './lane';
import { NEW_STATE, type ShopParcelRow, type ShopParcelState } from './parcel';
import type { ShopApiStore } from './store';
import { parcelRow } from './testing';

const NOW = new Date('2027-01-14T12:00:00Z');
const HOUR = 3_600_000;

type Recorded = Parameters<ShopApiStore['recordCheck']>[1];

const state = (changes: Partial<ShopParcelState> = {}): ShopParcelState => ({
  ...NEW_STATE, status: 'in_transit', carrier: 'dhl-ecommerce-nl', carriers: ['dhl-ecommerce-nl'],
  scans: [{ at: '2027-01-14T08:00:00Z', place: null, status: 'in_transit', text: 'Sorted' }], ...changes,
});

const stored = (events: JsonObject[], more: JsonObject = {}): JsonObject => ({
  id: 'p1', api_customer_id: 'c1', tracking_number: 'JVGL9999999980', carrier: 'dhl-ecommerce-nl', tracking_generation: 'g1', created_at: '2027-01-10T08:00:00+00:00',
  last_synced_at: null, sync_status: 'pending', carrier_data: {}, saved_stage: null,
  tracking_events: events.map((event, index) => ({ id: String(index), local_time: null, location: null, source_kind: 'carrier', time: event.occurred_at, ...event })), ...more,
});
const sorted = { occurred_at: '2027-01-14T08:00:00+00:00', stage: 'in_transit', description: 'Sorted' };
const added = { occurred_at: '2027-01-10T08:00:00+00:00', stage: 'pending', description: 'Tracking added' };

interface Around { before?: JsonObject; after?: JsonObject; outcome?: string; allowed?: boolean; keeps?: boolean[]; current?: ShopParcelRow | null }

/** A lane whose database is one parcel, and whose carrier's answer is `after`. */
function lane(parcel: ShopParcelRow, around: Around = {}) {
  const { before = stored([added]), outcome = 'successes', allowed = true, keeps = [true], current = parcel } = around;
  const after = around.after ?? before;
  let asked = false;
  const recorded: Recorded[] = [];
  const store = {
    claimCheck: vi.fn().mockResolvedValueOnce(parcel).mockResolvedValue(null),
    recordCheck: vi.fn(async (_: unknown, check: Recorded) => { recorded.push(check); return keeps.length > 1 ? keeps.shift()! : keeps[0]!; }),
    postponeCheck: vi.fn(async () => undefined), takeCarrierCheck: vi.fn(async () => allowed), parcelById: vi.fn(async () => current),
    service: {
      getPackage: vi.fn(async () => (asked ? after : before)), readPackage: vi.fn(async () => after), updatePackageAtGeneration: vi.fn(async () => undefined),
    },
  };
  const syncShopPackage = vi.fn(async (_: JsonObject, __: unknown, admit?: () => Promise<boolean>) => {
    if (outcome !== 'held' && admit && !await admit()) return 'refused';
    asked = true;
    return outcome;
  });
  return { store, recorded, syncShopPackage, lane: new ShopLane(store as unknown as ShopApiStore, { syncShopPackage } as never, () => NOW, () => 0.5) };
}

describe('a check of a shop\'s parcel', () => {
  it('keeps the answer and tells the shop\'s server of it', async () => {
    const { lane: checks, recorded, syncShopPackage } = lane(parcelRow(), { after: stored([sorted, added]) });
    expect(await checks.checkNext()).toBe('checked');
    expect(syncShopPackage.mock.calls[0]![1]).toEqual({ trigger: 'added' });
    expect(recorded).toHaveLength(1);
    expect(recorded[0]).toMatchObject({ asked: true, answered: true, ended: null, state: { status: 'in_transit', scans: [{ at: '2027-01-14T08:00:00Z', text: 'Sorted' }] } });
    expect(Date.parse(recorded[0]!.nextCheckAt!) - NOW.getTime()).toBe(3 * HOUR);
    expect(recorded[0]!.callbacks).toMatchObject([{ type: 'parcel.updated', payload: { type: 'parcel.updated', timestamp: '2027-01-14T12:00:00Z', data: { version: 2, status: 'in_transit', last_answer_at: '2027-01-14T12:00:00Z' } } }]);
    expect(await checks.checkNext()).toBe('none');
  });

  it('says nothing of an answer that changed nothing, whatever order the database kept it in', async () => {
    const kept = state();
    const shuffled = Object.fromEntries(Object.entries({ ...kept, scans: kept.scans.map((scan) => Object.fromEntries(Object.entries(scan).reverse())) }).reverse()) as unknown as ShopParcelState;
    const { lane: checks, recorded } = lane(parcelRow({ state: shuffled, last_checked_at: '2027-01-14T09:00:00+00:00', last_answer_at: '2027-01-14T09:00:00+00:00' }), { before: stored([sorted, added]) });
    await checks.checkNext();
    expect(recorded[0]).toMatchObject({ state: null, callbacks: [], ended: null });
  });

  it('asks for a postcode once, at the first check, even where the answer that added it said so', async () => {
    const gls = stored([added], { carrier: 'gls-de', tracking_number: '123459999981' });
    const row = parcelRow({ tracking_number: '123459999981', state: { ...NEW_STATE, carrier: 'gls-de', needs: ['postcode'] } });
    const first = lane(row, { before: gls });
    await first.lane.checkNext();
    expect(first.recorded[0]!.callbacks).toMatchObject([{ type: 'parcel.needs_input', payload: { data: { needs: ['postcode'] } } }]);
    const second = lane({ ...row, last_checked_at: '2027-01-14T09:00:00+00:00' }, { before: gls });
    await second.lane.checkNext();
    expect(second.recorded[0]!.callbacks).toEqual([]);
  });

  it('goes after the readers, and keeps to what a carrier bears in a day', async () => {
    const held = lane(parcelRow(), { outcome: 'held' });
    expect(await held.lane.checkNext()).toBe('put_off');
    expect(held.store.postponeCheck).toHaveBeenCalledWith('pcl_0000000000000001', '2027-01-14T12:00:20.000Z');
    const spent = lane(parcelRow(), { before: stored([added], { carrier: 'fedex' }), allowed: false });
    expect(await spent.lane.checkNext()).toBe('put_off');
    expect(spent.store.takeCarrierCheck).toHaveBeenCalledWith('fedex', 200);
    expect(spent.store.postponeCheck).toHaveBeenCalledWith('pcl_0000000000000001', '2027-01-15T02:00:00.000Z');
    expect([...held.recorded, ...spent.recorded]).toEqual([]);
  });

  it('tells a delivery first and the end of the parcel two days later', async () => {
    const delivered = { occurred_at: '2027-01-11T08:00:00+00:00', stage: 'delivered', description: 'Delivered' };
    const news = lane(parcelRow({ state: state(), last_checked_at: '2027-01-14T09:00:00+00:00' }), { before: stored([delivered, added]) });
    await news.lane.checkNext();
    expect(news.recorded[0]).toMatchObject({ ended: null, callbacks: [{ type: 'parcel.updated' }] });
    const over = lane(parcelRow({ state: news.recorded[0]!.state!, last_checked_at: '2027-01-14T09:00:00+00:00' }), { before: stored([delivered, added]) });
    await over.lane.checkNext();
    expect(over.recorded[0]).toMatchObject({ ended: 'delivered', callbacks: [{ type: 'parcel.ended', payload: { data: { ended: 'delivered' } } }] });
  });

  it('writes again over a change made meanwhile, and checks again one given something else to ask with', async () => {
    const row = parcelRow();
    const renamed = lane(row, { after: stored([sorted, added]), keeps: [false, true], current: { ...row, label: 'Blue', version: 2 } });
    await renamed.lane.checkNext();
    expect(renamed.recorded).toHaveLength(2);
    expect(renamed.recorded[1]!.callbacks).toMatchObject([{ payload: { data: { label: 'Blue', version: 3 } } }]);
    const given = lane(row, { after: stored([sorted, added]), keeps: [false], current: { ...row, postcode: '8001', version: 2 } });
    await given.lane.checkNext();
    expect(given.recorded).toHaveLength(1);
    expect(given.store.postponeCheck).toHaveBeenCalledWith(row.id, NOW.toISOString());
    const deleted = lane(row, { after: stored([sorted, added]), keeps: [false], current: null });
    await deleted.lane.checkNext();
    expect(deleted.store.postponeCheck).not.toHaveBeenCalled();
  });
});

describe('how long Peek looks at a parcel', () => {
  const now = NOW.getTime();
  const at = (days: number) => new Date(now - days * 24 * HOUR).toISOString();
  it('ends it two days after its delivery, after a month unknown or two months silent', () => {
    const delivered = (days: number) => state({ status: 'delivered', scans: [{ at: at(days), place: null, status: 'delivered', text: 'Delivered' }] });
    const row = { created_at: at(70), last_answer_at: at(1) };
    expect(endOf(row, delivered(1), true, now)).toBeNull();
    expect(endOf(row, delivered(2), true, now)).toBe('delivered');
    expect(endOf({ created_at: at(29), last_answer_at: null }, NEW_STATE, false, now)).toBeNull();
    expect(endOf({ created_at: at(30), last_answer_at: null }, NEW_STATE, false, now)).toBe('not_found');
    expect(endOf(row, state(), true, now)).toBeNull();
    expect(endOf(row, state({ scans: [{ at: at(60), place: null, status: 'in_transit', text: 'Sorted' }] }), true, now)).toBe('silent');
  });

  it('looks oftener on the day of delivery, and seldom while nothing can come', () => {
    const again = (found: ShopParcelState, failed = false) => checkAgainIn(found, { failed, now }) / HOUR;
    expect(again(state())).toBe(3);
    expect(again(state({ status: 'out_for_delivery' }))).toBe(0.5);
    expect(again(state({ expected: '2027-01-14' }))).toBe(0.5);
    expect(again(state({ expected: '2027-01-15' }))).toBe(3);
    expect(again(state({ status: 'delivered' }))).toBe(12);
    expect(again({ ...NEW_STATE })).toBe(6);
    expect(again({ ...NEW_STATE, needs: ['postcode'] })).toBe(12);
    expect(again(state(), true)).toBe(1);
    expect(again(state({ scans: [{ at: at(15), place: null, status: 'in_transit', text: 'Sorted' }] }))).toBe(12);
  });
});
