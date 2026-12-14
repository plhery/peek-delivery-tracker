import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import type { ParcelLinkRead, ParcelLinkReadOptions } from './links';
import { holdMove, takeHeldMove } from './moveAddress';
import { deviceOrders, forgetAllDeviceOrders, keepDeviceOrder } from './deviceOrders';
import { archiveRecent, forgetAllRecents, freezeRecent, MAX_RECENTS, recentFor, rememberParcel, renameParcel, type RecentParcel } from './recents';
import { moveURL, ordersInMove, parcelsInMove, receiveMove, takeMove, useMoveArrival, type MovedParcel } from './transfer';

const mocks = vi.hoisted(() => ({ read: vi.fn(), announce: vi.fn() }));
vi.mock('./links', async (original) => ({ ...await original<typeof import('./links')>(), readParcelLink: mocks.read }));
vi.mock('./parcel/Toast', () => ({ announceNotice: mocks.announce }));

const THIRD_ID = 'p4Rt6yUw8ZaB';
const OTHER_KEY = 'B'.repeat(43);
/** Links of their own for `count` parcels. */
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const manyIds = (count: number) => Array.from({ length: count }, (_, index) => `pMany${ALPHABET[Math.floor(index / ALPHABET.length)]}${ALPHABET[index % ALPHABET.length]}wxyz2`);
const readAs = (owners: Record<string, string>, unavailable: string[] = []) => vi.fn(async (id: string, { key }: ParcelLinkReadOptions): Promise<ParcelLinkRead> =>
  unavailable.includes(id) ? 'unavailable' : testView({ id, owner: !!key && owners[id] === key }));

afterEach(() => {
  takeHeldMove();
  forgetAllRecents();
  forgetAllDeviceOrders();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

describe('the address that moves the parcels on this device', () => {
  it('carries each link, its key, its fold and its name after the #, and the other device reads them back', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    renameParcel(LINK_ID, 'Shoes & socks #2 + 50% off. Café');
    archiveRecent(LINK_ID, true);
    rememberParcel({ id: OTHER_LINK_ID, key: null, view: testView({ id: OTHER_LINK_ID, owner: false }) });
    const url = new URL(moveURL(onDevice(), [], 'https://peek.example'));
    expect(`${url.origin}${url.pathname}${url.search}`).toBe('https://peek.example/move');
    const moved = parcelsInMove(url.hash);
    expect(moved).toHaveLength(2);
    expect(moved).toEqual(expect.arrayContaining<MovedParcel>([
      { id: OTHER_LINK_ID, key: null, name: null, archived: false },
      { id: LINK_ID, key: OWNER_KEY, name: 'Shoes & socks #2 + 50% off. Café', archived: true },
    ]));
  });

  it('carries each parcel’s shop after its link, and still reads an address without it', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), shop: 'Corner Shop. Ltd' });
    rememberParcel({ id: OTHER_LINK_ID, key: null, view: testView({ id: OTHER_LINK_ID, owner: false }) });
    const url = new URL(moveURL(onDevice(), [], 'https://peek.example'));
    expect(parcelsInMove(url.hash)).toEqual(expect.arrayContaining<MovedParcel>([
      { id: LINK_ID, key: OWNER_KEY, name: null, archived: false, shop: 'Corner Shop. Ltd' },
      { id: OTHER_LINK_ID, key: null, name: null, archived: false },
    ]));
    // A shop with no parcel before it, or after one that is not, goes with none.
    expect(parcelsInMove(`#ps=Temu&p=nope&ps=Temu&p=${LINK_ID}...&ps=%20`)).toEqual([{ id: LINK_ID, key: null, name: null, archived: false }]);
  });

  it('carries the orders by their names, never their notes, and the other device reads them back', () => {
    keepDeviceOrder('Running shoes', 'Door code 4812');
    keepDeviceOrder('Lamp. Blue & white #2');
    keepDeviceOrder('Running shoes');
    const url = new URL(moveURL([], deviceOrders(), 'https://peek.example'));
    expect(url.hash).not.toContain('Door');
    expect(parcelsInMove(url.hash)).toEqual([]);
    expect(ordersInMove(url.hash)).toEqual([{ name: 'Running shoes' }, { name: 'Lamp. Blue & white #2' }, { name: 'Running shoes' }]);
    expect(ordersInMove('#o=&o=%20%0A&o=Mug')).toEqual([{ name: 'Mug' }]);
  });

  it('carries each order’s shop, day and stage after its name, and still reads an address without them', () => {
    const now = Date.parse('2026-12-05T10:00:00.123Z');
    keepDeviceOrder('Running shoes', null, { shop: 'Amazon', orderedOn: '2026-12-01', stage: 'shipped' }, now);
    keepDeviceOrder('Lamp');
    keepDeviceOrder('Mug', null, { shop: 'Corner Shop. Ltd' });
    const url = new URL(moveURL([], deviceOrders(), 'https://peek.example'));
    expect([...new URLSearchParams(url.hash.slice(1))]).toEqual([
      ['o', 'Running shoes'], ['od', '2026-12-01.shipped.2026-12-05T10:00:00Z.Amazon'], ['o', 'Lamp'], ['o', 'Mug'], ['od', '...Corner Shop. Ltd'],
    ]);
    expect(ordersInMove(url.hash)).toEqual([
      { name: 'Running shoes', shop: 'Amazon', orderedOn: '2026-12-01', stage: 'shipped', stageAt: '2026-12-05T10:00:00Z' },
      { name: 'Lamp' },
      { name: 'Mug', shop: 'Corner Shop. Ltd' },
    ]);
    // An old address, details that don't read, and details with no order before them or after a blank name.
    expect(ordersInMove('#o=Lamp&o=Mug')).toEqual([{ name: 'Lamp' }, { name: 'Mug' }]);
    expect(ordersInMove('#od=..%20.Temu&o=Lamp&od=yesterday.lost.soon.&o=%20&od=...Temu&o=Mug')).toEqual([{ name: 'Lamp' }, { name: 'Mug' }]);
  });

  it('leaves out a copy the service forgot: its link is gone', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    freezeRecent(LINK_ID);
    expect(parcelsInMove(new URL(moveURL(onDevice(), [], 'https://peek.example')).hash)).toEqual([]);
  });

  it('passes over a part that is not a parcel, and a key of the wrong shape', () => {
    expect(parcelsInMove(`#p=nope.${OWNER_KEY}..&p=${LINK_ID}.short..&x=1&p=${LINK_ID}.${OWNER_KEY}..`)).toEqual([
      { id: LINK_ID, key: null, name: null, archived: false },
    ]);
  });

  it('reads no more parcels than a device holds, and each once', () => {
    const ids = manyIds(MAX_RECENTS + 20);
    const moved = parcelsInMove(`#${[ids[0], ...ids].map((id) => `p=${id}...`).join('&')}`);
    expect(moved.map((parcel) => parcel.id)).toEqual(ids.slice(0, MAX_RECENTS));
  });

  it('comes out of the address before the app starts, which keeps its path, query and history, and is taken once', () => {
    window.history.replaceState({ kept: true }, '', `/move?utm=qr#p=${LINK_ID}.${OWNER_KEY}..Lamp`);
    holdMove();
    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe('/move?utm=qr');
    expect(window.history.state).toEqual({ kept: true });
    expect(takeMove()).toEqual({ parcels: [{ id: LINK_ID, key: OWNER_KEY, name: 'Lamp', archived: false }], orders: [] });
    expect(takeMove()).toEqual({ parcels: [], orders: [] });
    window.history.replaceState(null, '', `/#p=${LINK_ID}.${OWNER_KEY}..`);
    holdMove();
    expect(takeMove()).toEqual({ parcels: [], orders: [] });
    expect(window.location.hash).not.toBe('');
  });
});

describe('receiving a move', () => {
  it('puts each parcel on the device as its link reads, keeping a key only when the link takes it as its owner’s', async () => {
    const read = readAs({ [LINK_ID]: OWNER_KEY });
    const outcome = await receiveMove({ parcels: [
      { id: LINK_ID, key: OWNER_KEY, name: 'Lamp', archived: true },
      { id: OTHER_LINK_ID, key: OTHER_KEY, name: null, archived: false },
      { id: THIRD_ID, key: null, name: null, archived: false },
    ] }, read);
    expect(outcome).toEqual({ added: 3, missed: 0, failed: 0, full: 0 });
    expect(read).toHaveBeenCalledWith(LINK_ID, { key: OWNER_KEY, hidden: true });
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'Lamp', archivedAt: expect.any(String) });
    expect(recentFor(OTHER_LINK_ID)).toMatchObject({ key: null });
    expect(recentFor(THIRD_ID)).toMatchObject({ key: null, snapshot: { link: { role: 'viewer' } } });
  });

  it('passes over a parcel the service no longer keeps, and one a read could not reach', async () => {
    const read = vi.fn(async (id: string): Promise<ParcelLinkRead> => {
      if (id === OTHER_LINK_ID) throw new Error('offline');
      return 'unavailable';
    });
    expect(await receiveMove({ parcels: [
      { id: LINK_ID, key: OWNER_KEY, name: null, archived: false },
      { id: OTHER_LINK_ID, key: null, name: null, archived: false },
    ] }, read)).toEqual({ added: 0, missed: 1, failed: 1, full: 0 });
    expect(recentFor(LINK_ID)).toBeNull();
  });

  it('leaves a parcel already here as it is, unless it gains the key it lacked', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    renameParcel(LINK_ID, 'Mine');
    rememberParcel({ id: OTHER_LINK_ID, key: null, view: testView({ id: OTHER_LINK_ID, owner: false }) });
    renameParcel(OTHER_LINK_ID, 'Kept name');
    const read = readAs({ [OTHER_LINK_ID]: OTHER_KEY });
    expect(await receiveMove({ parcels: [
      { id: LINK_ID, key: OTHER_KEY, name: 'Theirs', archived: true },
      { id: OTHER_LINK_ID, key: OTHER_KEY, name: 'New name', archived: true },
    ] }, read)).toEqual({ added: 1, missed: 0, failed: 0, full: 0 });
    expect(read).toHaveBeenCalledOnce();
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'Mine' });
    expect(recentFor(LINK_ID)?.archivedAt).toBeUndefined();
    expect(recentFor(OTHER_LINK_ID)).toMatchObject({ key: OTHER_KEY, name: 'Kept name' });
    expect(recentFor(OTHER_LINK_ID)?.archivedAt).toBeUndefined();
  });

  it('gives a parcel its shop, and one already here the shop it lacked', async () => {
    rememberParcel({ id: OTHER_LINK_ID, key: null, view: testView({ id: OTHER_LINK_ID, owner: false }) });
    rememberParcel({ id: THIRD_ID, key: null, view: testView({ id: THIRD_ID, owner: false }), shop: 'Amazon' });
    await receiveMove({ parcels: [
      { id: LINK_ID, key: OWNER_KEY, name: null, archived: false, shop: 'Temu' },
      { id: OTHER_LINK_ID, key: null, name: null, archived: false, shop: 'Temu' },
      { id: THIRD_ID, key: null, name: null, archived: false, shop: 'Temu' },
    ] }, readAs({ [LINK_ID]: OWNER_KEY }));
    expect(recentFor(LINK_ID)?.shop).toBe('Temu');
    expect(recentFor(OTHER_LINK_ID)?.shop).toBe('Temu');
    expect(recentFor(THIRD_ID)?.shop).toBe('Amazon');
  });

  it('keeps a move’s orders, each one already here answering for one of its name', async () => {
    keepDeviceOrder('Running shoes', 'Size 42');
    const read = readAs({});
    expect(await receiveMove({ parcels: [], orders: [{ name: 'Running shoes' }, { name: 'Lamp' }, { name: 'Running shoes' }] }, read))
      .toEqual({ added: 2, missed: 0, failed: 0, full: 0 });
    expect(deviceOrders()).toMatchObject([{ name: 'Running shoes', note: 'Size 42' }, { name: 'Lamp' }, { name: 'Running shoes' }]);
    expect(deviceOrders()[2].note).toBeUndefined();
    // The link opened again adds nothing.
    expect(await receiveMove({ parcels: [], orders: [{ name: 'Running shoes' }, { name: 'Lamp' }, { name: 'Running shoes' }] }, read))
      .toEqual({ added: 0, missed: 0, failed: 0, full: 0 });
    expect(deviceOrders()).toHaveLength(3);
    expect(read).not.toHaveBeenCalled();
  });

  it('keeps a move’s order with its shop, day and stage', async () => {
    expect(await receiveMove({ parcels: [], orders: [{ name: 'Running shoes', shop: 'Temu', orderedOn: '2026-12-01', stage: 'shipped', stageAt: '2026-12-05T10:00:00Z' }] }, readAs({})))
      .toEqual({ added: 1, missed: 0, failed: 0, full: 0 });
    expect(deviceOrders()).toMatchObject([{ name: 'Running shoes', shop: 'Temu', orderedOn: '2026-12-01', stage: 'shipped', stageAt: '2026-12-05T10:00:00Z' }]);
  });

  it('gives the orders the room the parcels leave', async () => {
    for (const id of manyIds(MAX_RECENTS - 2)) rememberParcel({ id, key: OWNER_KEY, view: testView({ id }) });
    const read = readAs({ [LINK_ID]: OWNER_KEY });
    expect(await receiveMove({ parcels: [{ id: LINK_ID, key: OWNER_KEY, name: null, archived: false }], orders: [{ name: 'Lamp' }, { name: 'Mug' }] }, read))
      .toEqual({ added: 2, missed: 0, failed: 0, full: 1 });
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY });
    expect(deviceOrders()).toMatchObject([{ name: 'Lamp' }]);
  });

  it('takes no more parcels than the device has room for, so none of its own makes way', async () => {
    const own = manyIds(MAX_RECENTS - 1);
    for (const id of own) rememberParcel({ id, key: OWNER_KEY, view: testView({ id }), now: Date.now() - 60_000 });
    const read = readAs({ [LINK_ID]: OWNER_KEY, [OTHER_LINK_ID]: OWNER_KEY });
    expect(await receiveMove({ parcels: [
      { id: LINK_ID, key: OWNER_KEY, name: null, archived: false },
      { id: own[0], key: OWNER_KEY, name: null, archived: false },
      { id: OTHER_LINK_ID, key: OWNER_KEY, name: null, archived: false },
    ] }, read)).toEqual({ added: 1, missed: 0, failed: 0, full: 1 });
    expect(own.filter((id) => recentFor(id)?.key === OWNER_KEY)).toEqual(own);
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY });
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
  });
});

describe('a page opened with a move', () => {
  it('says how many parcels it added, that it could not reach them all, or that Peek forgot them', async () => {
    window.history.replaceState(null, '', `/move#p=${LINK_ID}.${OWNER_KEY}..&p=${OTHER_LINK_ID}...`);
    holdMove();
    mocks.read.mockImplementation(async (id: string) => id === LINK_ID ? testView() : 'unavailable');
    renderHook(() => useMoveArrival());
    await waitFor(() => expect(mocks.announce).toHaveBeenCalledWith('move.received.many', { count: 1 }, 'success'));
    expect(window.location.hash).toBe('');

    // One parcel added and one not reached: the link is to be opened again for the rest.
    forgetAllRecents();
    mocks.announce.mockClear();
    window.history.replaceState(null, '', `/move#p=${LINK_ID}...&p=${OTHER_LINK_ID}...`);
    holdMove();
    mocks.read.mockImplementation(async (id: string) => {
      if (id === OTHER_LINK_ID) throw new Error('offline');
      return testView({ owner: false });
    });
    renderHook(() => useMoveArrival());
    await waitFor(() => expect(mocks.announce).toHaveBeenCalledWith('move.failed'));
    expect(mocks.announce).toHaveBeenCalledOnce();
    expect(recentFor(LINK_ID)).not.toBeNull();

    mocks.announce.mockClear();
    window.history.replaceState(null, '', `/move#p=${LINK_ID}...&p=${OTHER_LINK_ID}...`);
    holdMove();
    for (const id of manyIds(MAX_RECENTS - 1)) rememberParcel({ id, key: null, view: testView({ id, owner: false }) });
    mocks.read.mockResolvedValue(testView({ id: OTHER_LINK_ID, owner: false }));
    renderHook(() => useMoveArrival());
    await waitFor(() => expect(mocks.announce).toHaveBeenCalledWith('move.full', { limit: MAX_RECENTS }));

    forgetAllRecents();
    mocks.announce.mockClear();
    window.history.replaceState(null, '', `/move#p=${LINK_ID}...`);
    holdMove();
    mocks.read.mockResolvedValue('unavailable');
    renderHook(() => useMoveArrival());
    await waitFor(() => expect(mocks.announce).toHaveBeenCalledWith('move.missed'));
  });

  it('takes a move of orders alone, which reads no link', async () => {
    mocks.read.mockClear();
    mocks.announce.mockClear();
    window.history.replaceState(null, '', '/move#o=Running+shoes&o=Lamp');
    holdMove();
    renderHook(() => useMoveArrival());
    await waitFor(() => expect(mocks.announce).toHaveBeenCalledWith('move.received.many', { count: 2 }, 'success'));
    expect(deviceOrders()).toMatchObject([{ name: 'Running shoes' }, { name: 'Lamp' }]);
    expect(mocks.read).not.toHaveBeenCalled();
  });
});

/** The parcels of these tests the device holds now. */
function onDevice(): RecentParcel[] {
  return [LINK_ID, OTHER_LINK_ID, THIRD_ID].map((id) => recentFor(id)).filter((recent) => recent !== null);
}
