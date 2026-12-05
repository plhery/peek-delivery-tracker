import { afterEach, describe, expect, it } from 'vitest';
import { LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import {
  changeDeviceOrder, deviceOrderFor, deviceOrders, forgetAllDeviceOrders, forgetDeviceOrder, keepDeviceOrder, ORDERS_STORAGE_KEY,
} from './deviceOrders';
import { forgetAllRecents, MAX_RECENTS, recentsRoom, rememberParcel } from './recents';

afterEach(() => {
  forgetAllDeviceOrders();
  forgetAllRecents();
  localStorage.removeItem(ORDERS_STORAGE_KEY);
});

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const linkId = (index: number) => `p2Rs3tUv${ALPHABET[Math.floor(index / 32) % 32]}${ALPHABET[index % 32]}Xy`;

describe('device orders', () => {
  it('keeps an order by its cleaned name and note, oldest first, and nothing for a blank name', () => {
    const shoes = keepDeviceOrder('  Running\u0000 shoes  ', '  Size 42 ', Date.parse('2026-12-05T10:00:00Z'));
    const lamp = keepDeviceOrder('Desk lamp', null, Date.parse('2026-12-05T11:00:00Z'));
    expect(keepDeviceOrder('   ')).toBeNull();
    expect(deviceOrders()).toEqual([
      { id: shoes!.id, name: 'Running shoes', note: 'Size 42', createdAt: '2026-12-05T10:00:00.000Z' },
      { id: lamp!.id, name: 'Desk lamp', createdAt: '2026-12-05T11:00:00.000Z' },
    ]);
    expect(shoes!.id).not.toBe(lamp!.id);
    // What is saved is read back the same by the next page.
    expect(JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY)!)).toHaveLength(2);
  });

  it('renames an order and changes its note, removes a blank note, and keeps the name when the new one is blank', () => {
    const order = keepDeviceOrder('Shoes', 'Size 42')!;
    changeDeviceOrder(order.id, { name: 'Trail shoes', note: 'Size 43' });
    expect(deviceOrderFor(order.id)).toMatchObject({ name: 'Trail shoes', note: 'Size 43' });
    changeDeviceOrder(order.id, { name: 'Trail shoes', note: '  ' });
    expect(deviceOrderFor(order.id)).not.toHaveProperty('note');
    changeDeviceOrder(order.id, { name: ' ', note: null });
    expect(deviceOrderFor(order.id)?.name).toBe('Trail shoes');
  });

  it('forgets one order, or all of them', () => {
    const first = keepDeviceOrder('Shoes')!;
    keepDeviceOrder('Lamp');
    forgetDeviceOrder(first.id);
    expect(deviceOrders().map((order) => order.name)).toEqual(['Lamp']);
    forgetAllDeviceOrders();
    expect(deviceOrders()).toEqual([]);
    expect(localStorage.getItem(ORDERS_STORAGE_KEY)).toBeNull();
  });

  it('passes over damaged entries, and reads damaged storage as no orders', () => {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([{ id: 'a', name: 'Shoes', createdAt: '2026-12-05T10:00:00.000Z' }, { id: 'b' }, 'c']));
    expect(deviceOrders().map((order) => order.id)).toEqual(['a']);
    localStorage.setItem(ORDERS_STORAGE_KEY, '{not json');
    expect(deviceOrders()).toEqual([]);
  });

  it('takes the device’s room as its parcels do: a lookup on a full device makes way for the orders', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    keepDeviceOrder('Shoes');
    expect(recentsRoom()).toBe(MAX_RECENTS - 2);
    for (let index = 0; index < MAX_RECENTS; index += 1) {
      const id = linkId(index);
      rememberParcel({ id, key: OWNER_KEY, view: testView({ id }), now: 1_000 + index });
    }
    expect(recentsRoom()).toBe(0);
    const stored = JSON.parse(localStorage.getItem('sdt.peek.parcels.v1')!) as unknown[];
    expect(stored).toHaveLength(MAX_RECENTS - 1);
    expect(deviceOrders()).toHaveLength(1);
  });
});
