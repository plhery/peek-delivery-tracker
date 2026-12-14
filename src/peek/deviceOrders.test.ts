import { afterEach, describe, expect, it } from 'vitest';
import { LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import {
  archiveDeviceOrder, asParcelOrder, changeDeviceOrder, deviceOrderFor, deviceOrders, forgetAllDeviceOrders, forgetDeviceOrder, keepDeviceOrder, ORDERS_STORAGE_KEY,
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
    const shoes = keepDeviceOrder('  Running\u0000 shoes  ', '  Size 42 ', {}, Date.parse('2026-12-05T10:00:00Z'));
    const lamp = keepDeviceOrder('Desk lamp', null, {}, Date.parse('2026-12-05T11:00:00Z'));
    expect(keepDeviceOrder('   ')).toBeNull();
    expect(deviceOrders()).toEqual([
      { id: shoes!.id, name: 'Running shoes', note: 'Size 42', createdAt: '2026-12-05T10:00:00.000Z' },
      { id: lamp!.id, name: 'Desk lamp', createdAt: '2026-12-05T11:00:00.000Z' },
    ]);
    expect(shoes!.id).not.toBe(lamp!.id);
    // What is saved is read back the same by the next page.
    expect(JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY)!)).toHaveLength(2);
  });

  it('keeps the shop, the day it was ordered and the stage, dating a stage given without its time', () => {
    const now = Date.parse('2026-12-05T10:00:00Z');
    const shoes = keepDeviceOrder('Shoes', null, { shop: ' amazon.fr ', orderedOn: '2026-12-01', stage: 'shipped' }, now)!;
    const lamp = keepDeviceOrder('Lamp', null, { shop: 'Corner   Lamps', stage: 'preparing', stageAt: '2026-12-04T09:00:00.000Z' }, now)!;
    expect(deviceOrderFor(shoes.id)).toEqual({
      id: shoes.id, name: 'Shoes', createdAt: '2026-12-05T10:00:00.000Z', shop: 'Amazon', orderedOn: '2026-12-01', stage: 'shipped', stageAt: '2026-12-05T10:00:00.000Z',
    });
    expect(deviceOrderFor(lamp.id)).toMatchObject({ shop: 'Corner Lamps', stage: 'preparing', stageAt: '2026-12-04T09:00:00.000Z' });
    // Renaming or noting it keeps what else it knows.
    changeDeviceOrder(shoes.id, { name: 'Trail shoes', note: 'Size 43' });
    expect(deviceOrderFor(shoes.id)).toMatchObject({ name: 'Trail shoes', shop: 'Amazon', orderedOn: '2026-12-01', stage: 'shipped' });
  });

  it('reads orders leniently: those kept before details still load, and a detail that is not one is dropped', () => {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([
      { id: 'a', name: 'Shoes', createdAt: '2026-12-05T10:00:00.000Z' },
      { id: 'b', name: 'Lamp', createdAt: '2026-12-05T10:00:00.000Z', shop: '  ', orderedOn: '2026-02-30', stage: 'lost', stageAt: '2026-12-05T10:00:00.000Z' },
      { id: 'c', name: 'Mug', createdAt: '2026-12-05T10:00:00.000Z', shop: 42, orderedOn: 'yesterday', stage: 'delivered', stageAt: 'soon' },
    ]));
    expect(deviceOrders()).toEqual([
      { id: 'a', name: 'Shoes', createdAt: '2026-12-05T10:00:00.000Z' },
      { id: 'b', name: 'Lamp', createdAt: '2026-12-05T10:00:00.000Z' },
      { id: 'c', name: 'Mug', createdAt: '2026-12-05T10:00:00.000Z', stage: 'delivered' },
    ]);
  });

  it('is served as an account’s order is, for the same cards and page', () => {
    const shoes = keepDeviceOrder('Shoes', 'Size 42', { shop: 'Temu', orderedOn: '2026-12-01', stage: 'shipped' }, Date.parse('2026-12-05T10:00:00Z'))!;
    expect(asParcelOrder(shoes)).toEqual({
      id: shoes.id, label: 'Shoes', note: 'Size 42', created_at: '2026-12-05T10:00:00.000Z',
      from_shop: { id: 'temu', name: 'Temu' }, ordered_on: '2026-12-01', stage: 'shipped', stage_at: '2026-12-05T10:00:00.000Z',
    });
    const corner = keepDeviceOrder('Lamp', null, { shop: 'Corner Lamps' })!;
    expect(asParcelOrder(corner)).toEqual({ id: corner.id, label: 'Lamp', note: null, created_at: corner.createdAt, from_shop: { id: null, name: 'Corner Lamps' } });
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

  it('archives an order and brings it back, kept in this browser and served as an account’s archived order', () => {
    const shoes = keepDeviceOrder('Shoes', 'Size 42', { shop: 'Temu' }, Date.parse('2026-12-05T10:00:00Z'))!;
    archiveDeviceOrder(shoes.id, true, Date.parse('2026-12-06T09:00:00Z'));
    expect(deviceOrderFor(shoes.id)).toMatchObject({ name: 'Shoes', note: 'Size 42', shop: 'Temu', archivedAt: '2026-12-06T09:00:00.000Z' });
    expect(asParcelOrder(deviceOrderFor(shoes.id)!)).toMatchObject({ archived_at: '2026-12-06T09:00:00.000Z' });
    // Archiving it again keeps the day it was first archived.
    archiveDeviceOrder(shoes.id, true, Date.parse('2026-12-07T09:00:00Z'));
    expect(deviceOrderFor(shoes.id)?.archivedAt).toBe('2026-12-06T09:00:00.000Z');
    archiveDeviceOrder(shoes.id, false);
    expect(deviceOrderFor(shoes.id)).not.toHaveProperty('archivedAt');
    expect(asParcelOrder(deviceOrderFor(shoes.id)!)).not.toHaveProperty('archived_at');
    // A day that is not one reads as not archived.
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([{ id: 'a', name: 'Mug', createdAt: '2026-12-05T10:00:00.000Z', archivedAt: 'yesterday' }]));
    expect(deviceOrders()).toEqual([{ id: 'a', name: 'Mug', createdAt: '2026-12-05T10:00:00.000Z' }]);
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
