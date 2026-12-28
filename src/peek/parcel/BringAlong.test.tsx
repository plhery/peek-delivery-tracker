import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiAuth } from '../../lib/apiClient';
import { createDemoRepo } from '../../store/demoRepo';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, testView } from '../../test/parcelLinks';
import { noteLink } from '../deviceNotes';
import { archiveDeviceOrder, deviceOrders, forgetAllDeviceOrders, keepDeviceOrder } from '../deviceOrders';
import { ParcelLinkError } from '../links';
import { clearPendingKeep, rememberPendingKeep } from '../pending';
import * as keptNotes from '../keptNotes';
import * as noteFiles from '../noteFiles';
import { archiveRecent, forgetAllRecents, forgetRecent, freezeRecent, MAX_RECENTS, noteParcel, recentFor, rememberParcel, renameParcel, useRecents } from '../recents';
import { BringAlongInDemo, BringAlongParcels } from './BringAlong';
import { bringable, BRING_ALONG_STORAGE_KEY, bringAlong, bringAlongInDemo, markOffered, offeredParcels } from './deviceParcels';

const mocks = vi.hoisted(() => ({ claim: vi.fn(), read: vi.fn(), forget: vi.fn(), retryLoad: vi.fn(), fetch: vi.fn(), removeAlert: vi.fn() }));
vi.mock('../../lib/apiClient', async (original) => ({
  ...await original<typeof import('../../lib/apiClient')>(),
  authenticatedFetch: mocks.fetch,
}));
vi.mock('../links', async (original) => ({
  ...await original<typeof import('../links')>(),
  claimParcelLinks: mocks.claim,
  readParcelLink: mocks.read,
  forgetParcelLink: mocks.forget,
  removeParcelAlert: mocks.removeAlert,
}));
vi.mock('../../store/ParcelsContext', () => ({ useParcels: () => ({ retryLoad: mocks.retryLoad }) }));

const THIRD_LINK_ID = 'p4Rs9tUv2WxY';
const auth: ApiAuth = { userId: 'user-1', getAccessToken: async () => 'token' };
const ups = (id: string) => testView({ id, parcel: { carrier: 'ups', trackingNumber: '1ZDEMO202600000009', expectedDelivery: '2099-01-05' } });
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
/** `count` link ids that start alike. */
const linkIds = (start: string, count: number) => Array.from({ length: count }, (_, index) => `${start}${ALPHABET[Math.floor(index / 32)]}${ALPHABET[index % 32]}`);
/** Each link given is a lookup of the device's own, the last one newest. */
const lookUp = (ids: readonly string[], from = 10) => ids.forEach((id, index) => rememberParcel({ id, key: OWNER_KEY, view: testView({ id }), now: from + index }));
const keptAll = async (links: { id: string }[]) => links.map(({ id }) => ({ id, outcome: 'kept', packageId: 'p1' }));
const SHARED_LINK_ID = 'q5St3uVw4XyZ';
/** A parcel someone shared with this device, whose link shows its number and lets its viewers keep it. */
function shareKeepable(now = 4) {
  const view = testView({ id: SHARED_LINK_ID });
  rememberParcel({ id: SHARED_LINK_ID, view: { ...view, link: { ...view.link, role: 'viewer' } }, name: 'From a friend', now });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.forget.mockResolvedValue(undefined);
  rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), name: 'Coffee beans', now: 3 });
  rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: ups(OTHER_LINK_ID), now: 2 });
  // A link someone else shared has no key on this device: it is not this device's to bring.
  rememberParcel({ id: THIRD_LINK_ID, view: testView({ id: THIRD_LINK_ID, owner: false }), now: 1 });
});
afterEach(() => { forgetAllRecents(); forgetAllDeviceOrders(); clearPendingKeep(); });
/** The account's answer to keeping an order, or its refusal when it is full. */
const keptOrder = (status = 201) => async (_path: string, _auth: ApiAuth, init: RequestInit) => {
  const { label, note } = JSON.parse(init.body as string) as { label: string; note?: string };
  return status === 201
    ? new Response(JSON.stringify({ id: `order-${label}`, label, note: note ?? null, created_at: '2026-12-05T10:00:00.000Z' }), { status })
    : new Response(JSON.stringify({ error: 'Parcel limit reached' }), { status });
};

const sheet = () => screen.getByRole('dialog', { name: 'Bring these parcels too?' });

describe('BringAlong', () => {
  it('offers the parcels this device looked up, each with its name or number and its status, and takes them with one request', async () => {
    mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }, { id: OTHER_LINK_ID, outcome: 'already', packageId: 'p2' }]);
    const user = userEvent.setup();
    render(<BringAlongParcels auth={auth} />);
    expect(sheet()).toHaveAccessibleDescription('You followed them on this device before signing in.');
    const rows = within(sheet()).getAllByRole('checkbox');
    expect(rows).toHaveLength(2);
    expect(rows.every((row) => (row as HTMLInputElement).checked)).toBe(true);
    expect(within(sheet()).getByLabelText(/Coffee beans/)).toBeInTheDocument();
    expect(within(sheet()).getByLabelText(/1ZDEMO2…0009.*In transit · Expected: /)).toBeInTheDocument();
    expect(sheet()).not.toHaveTextContent('1ZDEMO202600000009');
    await user.click(within(sheet()).getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.claim).toHaveBeenCalledExactlyOnceWith([
      { id: LINK_ID, key: OWNER_KEY, label: 'Coffee beans' }, { id: OTHER_LINK_ID, key: OWNER_KEY, label: null },
    ], auth, undefined);
    // What the account has leaves the device; a shared link stays.
    expect(recentFor(LINK_ID)).toBeNull();
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
    expect(recentFor(THIRD_LINK_ID)).not.toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('2 parcels added to your deliveries');
    expect(mocks.retryLoad).toHaveBeenCalledOnce();
  });

  it('brings only what stays ticked, and does not ask about the rest again', async () => {
    mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }]);
    const user = userEvent.setup();
    const { unmount } = render(<BringAlongParcels auth={auth} />);
    await user.click(within(sheet()).getByLabelText(/1ZDEMO2…0009/));
    await user.click(within(sheet()).getByRole('button', { name: 'Add 1 parcel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.claim.mock.calls[0][0]).toEqual([{ id: LINK_ID, key: OWNER_KEY, label: 'Coffee beans' }]);
    expect(screen.getByRole('status')).toHaveTextContent('1 parcel added to your deliveries');
    expect(recentFor(OTHER_LINK_ID)).not.toBeNull();
    unmount();
    render(<BringAlongParcels auth={auth} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    // The parcel the account took is no longer the device's to remember.
    expect([...offeredParcels()]).toEqual([OTHER_LINK_ID]);
  });

  it('keeps everything on the device on “Not now”, and never asks about those parcels again', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<BringAlongParcels auth={auth} />);
    await user.click(within(sheet()).getByRole('button', { name: 'Not now' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.claim).not.toHaveBeenCalled();
    expect(recentFor(LINK_ID)).not.toBeNull();
    unmount();
    render(<BringAlongParcels auth={auth} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    // A parcel looked up later is asked about on its own.
    const later = 'q5St2uVw3XyZ';
    act(() => rememberParcel({ id: later, key: OWNER_KEY, view: testView({ id: later }) }));
    expect(within(sheet()).getAllByRole('checkbox')).toHaveLength(1);
  });

  it('cannot add nothing, and says so when the request fails, keeping the choice', async () => {
    mocks.claim.mockRejectedValueOnce(new Error('offline')).mockResolvedValue([{ id: LINK_ID, outcome: 'quota' }, { id: OTHER_LINK_ID, outcome: 'unavailable' }]);
    const user = userEvent.setup();
    render(<BringAlongParcels auth={auth} />);
    for (const row of within(sheet()).getAllByRole('checkbox')) await user.click(row);
    expect(within(sheet()).getByRole('button', { name: 'Add 0 parcels' })).toBeDisabled();
    for (const row of within(sheet()).getAllByRole('checkbox')) await user.click(row);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 2 parcels' }));
    expect(await within(sheet()).findByRole('alert')).toHaveTextContent('Couldn’t add these parcels. Try again.');
    expect(recentFor(LINK_ID)).not.toBeNull();
    // A full account or a link that is gone brings nothing: the full account says so.
    await user.click(within(sheet()).getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('status')).toHaveTextContent('Your list is full, so 1 parcel stayed on this device. Archive or delete a few, and Peek will offer it again.');
    expect(screen.getByRole('status')).not.toHaveTextContent('added');
    expect(recentFor(LINK_ID)).not.toBeNull();
    expect(mocks.retryLoad).not.toHaveBeenCalled();
    // The parcel the account had no room for is offered again; the gone link stays, no longer updated, and is not.
    expect(offeredParcels().has(LINK_ID)).toBe(false);
    expect(recentFor(OTHER_LINK_ID)).toMatchObject({ key: null, frozen: expect.any(String) });
    expect(offeredParcels().has(OTHER_LINK_ID)).toBe(false);
  });

  it('reloads the deliveries when a later request fails, and offers again only the parcels still on the device', async () => {
    const ids = linkIds('r7Qm2xHd9R', 25);
    lookUp(ids);
    mocks.claim.mockImplementation(keptAll).mockImplementationOnce(keptAll).mockRejectedValueOnce(new ParcelLinkError('offline'));
    const user = userEvent.setup();
    render(<BringAlongParcels auth={auth} />);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 27 parcels' }));
    expect(await within(sheet()).findByRole('alert')).toHaveTextContent('Couldn’t add these parcels. Try again.');
    // The first twenty are in the account and gone from the device: the deliveries show them, and the sheet does not.
    const first = (mocks.claim.mock.calls[0][0] as { id: string }[]).map(({ id }) => id);
    expect(first).toHaveLength(20);
    expect(first.every((id) => recentFor(id) === null)).toBe(true);
    expect(mocks.retryLoad).toHaveBeenCalledOnce();
    expect(within(sheet()).getAllByRole('checkbox')).toHaveLength(7);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 7 parcels' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.claim.mock.calls[2][0]).toHaveLength(7);
    expect(screen.getByRole('status')).toHaveTextContent('7 parcels added to your deliveries');
    expect(mocks.retryLoad).toHaveBeenCalledTimes(2);
  });

  it('says what was added and what stayed when the account fills up halfway, and offers the rest again', async () => {
    mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }, { id: OTHER_LINK_ID, outcome: 'quota' }]);
    const user = userEvent.setup();
    const { unmount } = render(<BringAlongParcels auth={auth} />);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('status')).toHaveTextContent('1 parcel added to your deliveries');
    expect(screen.getByRole('alert')).toHaveTextContent('Your list is full, so 1 parcel stayed on this device.');
    expect(recentFor(LINK_ID)).toBeNull();
    expect(recentFor(OTHER_LINK_ID)).not.toBeNull();
    expect(mocks.retryLoad).toHaveBeenCalledOnce();
    unmount();
    render(<BringAlongParcels auth={auth} />);
    expect(within(sheet()).getAllByRole('checkbox')).toHaveLength(1);
    expect(sheet()).toHaveTextContent('1ZDEMO2…0009');
  });

  it('waits for the parcel that is being kept on its own, lets the deliveries say so first, and leaves it out', async () => {
    vi.useFakeTimers();
    rememberPendingKeep(LINK_ID);
    render(<BringAlongParcels auth={auth} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(5_000); });
    expect(screen.queryByRole('dialog')).toBeNull();
    // The parcel is kept: its copy leaves the device and the note is dropped.
    act(() => { forgetRecent(LINK_ID); clearPendingKeep(LINK_ID); });
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(1_600); });
    expect(within(sheet()).getAllByRole('checkbox')).toHaveLength(1);
    expect(sheet()).toHaveTextContent('1ZDEMO2…0009');
    vi.useRealTimers();
  });

  it('offers the orders this device kept after its parcels, and keeps each in the account, with its note', async () => {
    mocks.claim.mockImplementation(keptAll);
    mocks.fetch.mockImplementation(keptOrder());
    keepDeviceOrder('Running shoes', 'Size 42');
    keepDeviceOrder('Desk lamp');
    const user = userEvent.setup();
    render(<BringAlongParcels auth={auth} />);
    const rows = within(sheet()).getAllByRole('checkbox');
    expect(rows).toHaveLength(4);
    expect(rows[2]).toHaveAccessibleName(/^Running shoes.*Waiting for a tracking number$/);
    expect(rows[3]).toHaveAccessibleName(/^Desk lamp.*Waiting for a tracking number$/);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 4 parcels' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.fetch.mock.calls.map(([path, , init]) => [path, (init as RequestInit).method, JSON.parse((init as RequestInit).body as string)])).toEqual([
      ['/api/orders', 'POST', { label: 'Running shoes', note: 'Size 42', from_device: true }],
      ['/api/orders', 'POST', { label: 'Desk lamp', from_device: true }],
    ]);
    // What the account keeps leaves the device.
    expect(deviceOrders()).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('4 parcels added to your deliveries');
  });

  it('keeps each order in the account with its shop, day and stage, and its parcel’s shop with the claim', async () => {
    mocks.claim.mockImplementation(keptAll);
    mocks.fetch.mockImplementation(keptOrder());
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), shop: 'Temu' });
    keepDeviceOrder('Running shoes', null, { shop: 'Amazon', orderedOn: '2026-12-01', stage: 'shipped' });
    const user = userEvent.setup();
    render(<BringAlongParcels auth={auth} />);
    // The sheet says where the order stands, as its card does.
    expect(within(sheet()).getAllByRole('checkbox')[2]).toHaveAccessibleName(/^Running shoes.*Shipped, no tracking number yet$/);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 3 parcels' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.claim.mock.calls[0]![0]).toContainEqual({ id: LINK_ID, key: OWNER_KEY, label: 'Coffee beans', shop: 'Temu' });
    expect(mocks.fetch.mock.calls.map(([, , init]) => JSON.parse((init as RequestInit).body as string))).toEqual([
      { label: 'Running shoes', shop: 'Amazon', ordered_on: '2026-12-01', stage: 'shipped', from_device: true },
    ]);
    expect(deviceOrders()).toEqual([]);
  });

  it('keeps an order archived on this device archived in the account', async () => {
    mocks.claim.mockImplementation(keptAll);
    mocks.fetch.mockImplementation(keptOrder());
    forgetAllRecents();
    archiveDeviceOrder(keepDeviceOrder('Running shoes', 'Size 42')!.id, true);
    keepDeviceOrder('Desk lamp');
    const user = userEvent.setup();
    render(<BringAlongParcels auth={auth} />);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.fetch.mock.calls.map(([, , init]) => JSON.parse((init as RequestInit).body as string))).toEqual([
      { label: 'Running shoes', note: 'Size 42', from_device: true, archived: true },
      { label: 'Desk lamp', from_device: true },
    ]);
    expect(deviceOrders()).toEqual([]);
  });

  it('keeps an order by its name and note when the account refuses what else it knows', async () => {
    mocks.claim.mockImplementation(keptAll);
    mocks.fetch.mockImplementation(async (path: string, authed: ApiAuth, init: RequestInit) => (JSON.parse(init.body as string) as { ordered_on?: string }).ordered_on
      ? new Response(JSON.stringify({ error: 'ordered_on must be a recent day, as YYYY-MM-DD' }), { status: 400 })
      : keptOrder()(path, authed, init));
    forgetAllRecents();
    keepDeviceOrder('Running shoes', 'Size 42', { shop: 'Amazon', orderedOn: '2026-12-01' });
    const user = userEvent.setup();
    render(<BringAlongParcels auth={auth} />);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 1 parcel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(mocks.fetch.mock.calls.map(([, , init]) => JSON.parse((init as RequestInit).body as string))).toEqual([
      { label: 'Running shoes', note: 'Size 42', shop: 'Amazon', ordered_on: '2026-12-01', from_device: true },
      { label: 'Running shoes', note: 'Size 42', from_device: true },
    ]);
    expect(deviceOrders()).toEqual([]);
  });

  it('leaves an order the account has no room for on the device, and offers it again', async () => {
    mocks.fetch.mockImplementation(keptOrder(409));
    const order = keepDeviceOrder('Running shoes')!;
    forgetAllRecents();
    const user = userEvent.setup();
    render(<BringAlongParcels auth={auth} />);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 1 parcel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('status')).toHaveTextContent('Your list is full, so 1 parcel stayed on this device.');
    expect(deviceOrders()).toMatchObject([{ id: order.id, name: 'Running shoes' }]);
    expect(offeredParcels().has(order.id)).toBe(false);
    expect(mocks.claim).not.toHaveBeenCalled();
  });

  it('remembers the orders declined, as it does the parcels', async () => {
    const order = keepDeviceOrder('Running shoes')!;
    const user = userEvent.setup();
    const { unmount } = render(<BringAlongParcels auth={auth} />);
    await user.click(within(sheet()).getByRole('button', { name: 'Not now' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(offeredParcels().has(order.id)).toBe(true);
    expect(deviceOrders()).toHaveLength(1);
    unmount();
    render(<BringAlongParcels auth={auth} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('moves the chosen parcels into the demo deliveries with their history and name, and forgets their links', async () => {
    const repo = createDemoRepo(window.localStorage);
    const before = (await repo.list()).length;
    mocks.read.mockImplementation(async (id: string) => id === LINK_ID ? testView({ parcel: { trackingNumber: 'DEMOTEST20260009' } }) : ups(OTHER_LINK_ID));
    const user = userEvent.setup();
    render(<BringAlongInDemo repo={repo} />);
    await user.click(within(sheet()).getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    const parcels = await repo.list();
    expect(parcels).toHaveLength(before + 2);
    expect(parcels.find((parcel) => parcel.label === 'Coffee beans')).toMatchObject({ trackingNumber: 'DEMOTEST20260009', events: expect.objectContaining({ length: 2 }) });
    expect(mocks.forget).toHaveBeenCalledWith(LINK_ID, OWNER_KEY);
    expect(mocks.forget).toHaveBeenCalledWith(OTHER_LINK_ID, OWNER_KEY);
    expect(recentFor(LINK_ID)).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('2 parcels added to your deliveries');
  });

  it('offers the demo no orders: its deliveries keep none', () => {
    keepDeviceOrder('Running shoes');
    render(<BringAlongInDemo repo={createDemoRepo(window.localStorage)} />);
    expect(within(sheet()).getAllByRole('checkbox')).toHaveLength(2);
    expect(sheet()).not.toHaveTextContent('Running shoes');
  });
});

describe('the device’s parcels to bring along', () => {
  function recents() {
    let list: ReturnType<typeof useRecents> = [];
    function Probe() { list = useRecents(); return null; }
    render(<Probe />);
    return list;
  }

  it('are the ones looked up here, without the one being kept and the ones already offered', () => {
    const all = recents();
    expect(bringable(all, null).map((recent) => recent.id)).toEqual([LINK_ID, OTHER_LINK_ID]);
    expect(bringable(all, LINK_ID).map((recent) => recent.id)).toEqual([OTHER_LINK_ID]);
    markOffered([OTHER_LINK_ID]);
    expect(bringable(all, null).map((recent) => recent.id)).toEqual([LINK_ID]);
    expect(JSON.parse(window.localStorage.getItem(BRING_ALONG_STORAGE_KEY)!)).toEqual([OTHER_LINK_ID]);
  });

  it('take a parcel shared with the device whose link lets it be kept, not one that hides it or one the service forgot', () => {
    shareKeepable();
    expect(recentFor(SHARED_LINK_ID)?.key).toBeNull();
    expect(bringable(recents(), null).map((recent) => recent.id)).toEqual([SHARED_LINK_ID, LINK_ID, OTHER_LINK_ID]);
    expect(freezeRecent(OTHER_LINK_ID)).toBe(true);
    expect(bringable(recents(), null).map((recent) => recent.id)).toEqual([SHARED_LINK_ID, LINK_ID]);
    // Declining it is remembered while the device holds it, as for a lookup.
    markOffered([SHARED_LINK_ID]);
    expect(bringable(recents(), null).map((recent) => recent.id)).toEqual([LINK_ID]);
    expect(offeredParcels().has(SHARED_LINK_ID)).toBe(true);
    forgetRecent(SHARED_LINK_ID);
    markOffered([]);
    expect(offeredParcels().has(SHARED_LINK_ID)).toBe(false);
  });

  it('remember what was offered for the page’s life when storage cannot, and read a damaged list as empty', () => {
    window.localStorage.setItem(BRING_ALONG_STORAGE_KEY, '{not json');
    expect(offeredParcels().size).toBe(0);
    window.localStorage.setItem(BRING_ALONG_STORAGE_KEY, JSON.stringify({ not: 'a list' }));
    expect(offeredParcels().size).toBe(0);
    const setItem = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => { throw new Error('full'); });
    markOffered([LINK_ID]);
    expect(offeredParcels().has(LINK_ID)).toBe(true);
    setItem.mockRestore();
    // Storage works again: the list goes back to it.
    markOffered([OTHER_LINK_ID]);
    expect(JSON.parse(window.localStorage.getItem(BRING_ALONG_STORAGE_KEY)!)).toEqual([LINK_ID, OTHER_LINK_ID]);
  });

  it('keep out every declined parcel still on the device, the newest too, and drop the ones that left it', () => {
    forgetAllRecents();
    const ids = linkIds('s7Qm2xHd9R', MAX_RECENTS + 1);
    lookUp(ids.slice(0, MAX_RECENTS));
    // Asked about all hundred, newest first, and declined.
    markOffered(bringable(recents(), null).map((recent) => recent.id));
    // One more lookup takes the oldest's place, and is declined in turn.
    lookUp([ids[MAX_RECENTS]], 100);
    markOffered([ids[MAX_RECENTS]]);
    expect(bringable(recents(), null)).toEqual([]);
    expect(offeredParcels().size).toBe(MAX_RECENTS);
    expect(offeredParcels().has(ids[0])).toBe(false);
  });

  it('count what the account took, name what it refused and why, and leave the rest on the device', async () => {
    mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }, { id: OTHER_LINK_ID, outcome: 'quota' }]);
    expect(await bringAlong([recentFor(LINK_ID)!, recentFor(OTHER_LINK_ID)!], auth)).toEqual({ brought: 1, refused: [{ id: OTHER_LINK_ID, reason: 'quota' }] });
    expect(recentFor(LINK_ID)).toBeNull();
    expect(recentFor(OTHER_LINK_ID)).not.toBeNull();
  });

  it('lose this browser’s alert on each parcel the account took, where the account’s notifications reach it, and keep the others’', async () => {
    const endpoint = 'https://push.example/this-browser';
    for (const id of [LINK_ID, OTHER_LINK_ID]) noteLink(id, { alert: { preset: 'important', endpoint } });
    mocks.fetch.mockResolvedValue(Response.json({ active: true, expired: false }));
    mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }, { id: OTHER_LINK_ID, outcome: 'quota' }]);
    await bringAlong([recentFor(LINK_ID)!, recentFor(OTHER_LINK_ID)!], auth);
    await waitFor(() => expect(mocks.removeAlert).toHaveBeenCalledExactlyOnceWith(LINK_ID, endpoint));
    expect(mocks.fetch).toHaveBeenCalledExactlyOnceWith('/api/push/subscriptions/status', auth, { method: 'POST', body: JSON.stringify({ endpoint }) });
  });

  it('keep on the device one of its own whose link expired, no longer updated, with its note and files, for the reader to delete', async () => {
    noteParcel(OTHER_LINK_ID, 'Door code 4812');
    shareKeepable();
    const files = vi.spyOn(noteFiles, 'forgetDeviceNoteFiles');
    mocks.claim.mockResolvedValue([
      { id: LINK_ID, outcome: 'kept', packageId: 'p1' }, { id: OTHER_LINK_ID, outcome: 'unavailable' }, { id: SHARED_LINK_ID, outcome: 'unavailable' },
    ]);
    expect(await bringAlong([recentFor(LINK_ID)!, recentFor(OTHER_LINK_ID)!, recentFor(SHARED_LINK_ID)!], auth)).toEqual({
      brought: 1, refused: [{ id: OTHER_LINK_ID, reason: 'unavailable' }, { id: SHARED_LINK_ID, reason: 'unavailable' }],
    });
    expect(recentFor(LINK_ID)).toBeNull();
    expect(recentFor(OTHER_LINK_ID)).toMatchObject({ key: null, frozen: expect.any(String), note: 'Door code 4812' });
    expect(files).toHaveBeenCalledExactlyOnceWith(LINK_ID);
    // Someone else's stays as it was.
    expect(recentFor(SHARED_LINK_ID)).toMatchObject({ key: null, name: 'From a friend' });
    expect(recentFor(SHARED_LINK_ID)?.frozen).toBeUndefined();
    // It isn't offered again, and the reader deletes it like any other.
    expect(bringable([recentFor(OTHER_LINK_ID)!], null)).toEqual([]);
    forgetRecent(OTHER_LINK_ID);
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
    expect(files).toHaveBeenLastCalledWith(OTHER_LINK_ID);
    files.mockRestore();
  });

  it('keep a shared parcel without a key, as its viewer, and let it leave the device once kept', async () => {
    shareKeepable();
    mocks.claim.mockImplementation(keptAll);
    expect(await bringAlong([recentFor(SHARED_LINK_ID)!], auth)).toEqual({ brought: 1, refused: [] });
    expect(mocks.claim).toHaveBeenCalledWith([{ id: SHARED_LINK_ID, key: null, label: 'From a friend' }], auth, undefined);
    expect(recentFor(SHARED_LINK_ID)).toBeNull();
  });

  it('ask the account, in the claim itself, to keep archived a parcel archived on this device', async () => {
    archiveRecent(LINK_ID, true);
    mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }, { id: OTHER_LINK_ID, outcome: 'already', packageId: 'p2' }]);
    expect(await bringAlong([recentFor(LINK_ID)!, recentFor(OTHER_LINK_ID)!], auth)).toEqual({ brought: 2, refused: [] });
    const [claimed] = mocks.claim.mock.calls[0] as [{ id: string; archived?: boolean; muted?: boolean }[]];
    expect(claimed.map(({ id, archived, muted }) => ({ id, archived, muted }))).toEqual([
      { id: LINK_ID, archived: true, muted: undefined }, { id: OTHER_LINK_ID, archived: undefined, muted: undefined },
    ]);
    // Nothing is left to ask afterwards, which a closed tab or a lost connection could leave out.
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(recentFor(LINK_ID)).toBeNull();
  });

  it('ask the account, in the claim itself, to keep quiet a parcel whose alerts were turned off on this device', async () => {
    noteLink(LINK_ID, { muted: true });
    mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }, { id: OTHER_LINK_ID, outcome: 'already', packageId: 'p2' }]);
    expect(await bringAlong([recentFor(LINK_ID)!, recentFor(OTHER_LINK_ID)!], auth)).toEqual({ brought: 2, refused: [] });
    const [claimed] = mocks.claim.mock.calls[0] as [{ id: string; archived?: boolean; muted?: boolean }[]];
    expect(claimed.map(({ id, archived, muted }) => ({ id, archived, muted }))).toEqual([
      { id: LINK_ID, archived: undefined, muted: true }, { id: OTHER_LINK_ID, archived: undefined, muted: undefined },
    ]);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(recentFor(LINK_ID)).toBeNull();
  });

  it('in the demo, mute a parcel whose alerts were turned off on this device', async () => {
    const repo = createDemoRepo(window.localStorage);
    noteLink(OTHER_LINK_ID, { muted: true });
    mocks.read.mockResolvedValueOnce(ups(OTHER_LINK_ID));
    expect(await bringAlongInDemo([recentFor(OTHER_LINK_ID)!], repo)).toEqual({ brought: 1, refused: [] });
    const kept = (await repo.list()).find((parcel) => parcel.trackingNumber === '1ZDEMO202600000009');
    expect(kept?.notificationsMuted).toBe(true);
  });

  it('in the demo, archive a parcel archived on this device', async () => {
    const repo = createDemoRepo(window.localStorage);
    archiveRecent(OTHER_LINK_ID, true);
    mocks.read.mockResolvedValueOnce(ups(OTHER_LINK_ID));
    expect(await bringAlongInDemo([recentFor(OTHER_LINK_ID)!], repo)).toEqual({ brought: 1, refused: [] });
    const kept = (await repo.list()).find((parcel) => parcel.trackingNumber === '1ZDEMO202600000009');
    expect(kept?.archivedAt).toEqual(expect.any(String));
  });

  it('take a parcel’s note along: its words in the request, then its files to the parcel the account holds', async () => {
    noteParcel(LINK_ID, 'Door code 4812');
    const handed = vi.spyOn(keptNotes, 'handOverNoteFiles').mockResolvedValue(undefined);
    mocks.claim.mockResolvedValue([{ id: LINK_ID, outcome: 'kept', packageId: 'p1' }, { id: OTHER_LINK_ID, outcome: 'quota' }]);
    await bringAlong([recentFor(LINK_ID)!, recentFor(OTHER_LINK_ID)!], auth);
    expect(mocks.claim.mock.calls[0][0]).toEqual([
      { id: LINK_ID, key: OWNER_KEY, label: 'Coffee beans', note: 'Door code 4812' },
      { id: OTHER_LINK_ID, key: OWNER_KEY, label: null },
    ]);
    expect(handed).toHaveBeenCalledExactlyOnceWith(LINK_ID, 'p1', auth);
    handed.mockRestore();
  });

  it('in the demo, keep a parcel’s note with it', async () => {
    const repo = createDemoRepo(window.localStorage);
    noteParcel(OTHER_LINK_ID, 'Door code 4812');
    mocks.read.mockResolvedValueOnce(ups(OTHER_LINK_ID));
    expect(await bringAlongInDemo([recentFor(OTHER_LINK_ID)!], repo)).toEqual({ brought: 1, refused: [] });
    const kept = (await repo.list()).find((parcel) => parcel.trackingNumber === '1ZDEMO202600000009');
    expect(kept?.note).toBe('Door code 4812');
  });

  it('keep more than twenty parcels twenty to a request', async () => {
    const ids = linkIds('r7Qm2xHd9R', 25);
    lookUp(ids);
    mocks.claim.mockImplementation(keptAll);
    expect(await bringAlong(ids.map((id) => recentFor(id)!), auth)).toEqual({ brought: 25, refused: [] });
    expect(mocks.claim.mock.calls.map(([links]) => links.length)).toEqual([20, 5]);
    expect(ids.every((id) => recentFor(id) === null)).toBe(true);
  });

  it('in the demo, leave on the device a shared parcel whose link no longer lets it be kept', async () => {
    shareKeepable();
    const repo = createDemoRepo(window.localStorage);
    const before = (await repo.list()).length;
    mocks.read.mockResolvedValueOnce(testView({ id: SHARED_LINK_ID, owner: false }));
    expect(await bringAlongInDemo([recentFor(SHARED_LINK_ID)!], repo)).toEqual({ brought: 0, refused: [{ id: SHARED_LINK_ID, reason: 'unavailable' }] });
    expect((await repo.list()).length).toBe(before);
    expect(recentFor(SHARED_LINK_ID)).not.toBeNull();
  });

  it('in the demo, skip a link that is gone, count a parcel the demo already has, and fall back to the device’s last answer', async () => {
    const repo = createDemoRepo(window.localStorage);
    renameParcel(LINK_ID, null);
    mocks.read.mockResolvedValueOnce('unavailable').mockRejectedValueOnce(new Error('unreadable'));
    expect(await bringAlongInDemo([recentFor(LINK_ID)!, recentFor(OTHER_LINK_ID)!], repo)).toEqual({ brought: 1, refused: [{ id: LINK_ID, reason: 'unavailable' }] });
    expect(recentFor(LINK_ID)).toMatchObject({ key: null, frozen: expect.any(String) });
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
    // The same number again: the demo has it, and the device copy goes all the same.
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: ups(OTHER_LINK_ID) });
    mocks.read.mockResolvedValue(ups(OTHER_LINK_ID));
    expect(await bringAlongInDemo([recentFor(OTHER_LINK_ID)!], repo)).toEqual({ brought: 1, refused: [] });
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
    // A repository without `adopt` adds the number, and a failure other than a duplicate is the caller's.
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    mocks.read.mockResolvedValue(testView());
    const add = vi.fn(async () => { throw new Error('storage full'); });
    await expect(bringAlongInDemo([recentFor(LINK_ID)!], { ...repo, adopt: undefined, add })).rejects.toThrow('storage full');
    expect(add).toHaveBeenCalledWith({ trackingNumber: '1234567899', label: '', carrier: 'dhl' });
  });
});
