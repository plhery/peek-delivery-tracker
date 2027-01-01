import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { callEntry, shopAccount } from './account';
import { shopParcel } from './parcel';
import type { ShopApiStore, ShopCustomer, ShopKeyRow } from './store';
import { parcelRow } from './testing';

const NOW = new Date('2027-01-14T12:00:00Z');
const CUSTOMER: ShopCustomer = {
  id: 'c1', user_id: 'u1', callback_url: null, callback_secret: null, callback_previous_until: null, callback_answered_at: null, callback_failing_since: null, created_at: '2027-01-10T08:00:00Z',
};
const TEST_KEY: ShopKeyRow = { id: 'k1', mode: 'test', hint: 'Ab3x', plain: 'peek_test_Ab3x', created_at: '2027-01-10T08:00:00Z', last_used_at: null };

function storeWith({ customer = CUSTOMER, keys = [TEST_KEY], wentLive = false }: { customer?: ShopCustomer | null; keys?: ShopKeyRow[]; wentLive?: boolean }) {
  return {
    customerOf: async () => customer, keys: async () => keys, packs: async () => [], usage: async () => [], wentLive: async () => wentLive,
    counts: async () => ({ following: 0, needs: 0, ended: 0, waiting: 0, next_try_at: null, oldest_waiting: null, calls: 0, calls_failed: 0 }),
  } as unknown as ShopApiStore;
}
const account = (store: ShopApiStore) => shopAccount(store, 'u1', 'https://peek.example/api/developers', NOW);

describe('what a signed-in shop\'s pages read', () => {
  beforeEach(() => vi.stubEnv('PEEK_SHOP_API', 'invited'));
  afterEach(() => vi.unstubAllEnvs());

  it('lets in the accounts invited, and everyone once it is open', async () => {
    expect(await account(storeWith({ customer: null }))).toMatchObject({ allowed: false, shop: null });
    expect(await account(storeWith({}))).toMatchObject({ allowed: true });
    vi.stubEnv('PEEK_SHOP_API', 'open');
    expect(await account(storeWith({ customer: null }))).toMatchObject({ allowed: true, shop: null });
  });

  it('keeps the set-up over once a live key was made, even one turned off since', async () => {
    expect((await account(storeWith({}))).shop?.live).toBe(false);
    expect((await account(storeWith({ wentLive: true }))).shop?.live).toBe(true);
  });

  it('says of a call what it told of the parcel', () => {
    const data = shopParcel(parcelRow({ state: {
      status: 'out_for_delivery', carrier: 'dhl', carriers: ['dhl'], needs: [], scans: [{ at: '2027-01-14T07:41:00+01:00', place: 'Zürich', status: 'out_for_delivery', text: 'With the driver' }],
    } }));
    expect(callEntry({
      id: 'm1', customer_id: 'c1', parcel_id: data.id, type: 'parcel.updated', payload: { type: 'parcel.updated', timestamp: data.updated_at, data }, state: 'answered', attempts: 1,
      created_at: '2027-01-14T06:44:00Z', next_attempt_at: null, tried_at: '2027-01-14T06:44:01Z', last_status: 204, last_error: null, last_ms: 120,
    })).toMatchObject({ reference: 'order-1042', status: 'out_for_delivery', carrier: 'dhl', needs: [], text: 'With the driver', ended: null, answer: 204, ms: 120 });
  });
});
