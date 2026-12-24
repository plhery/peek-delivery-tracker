import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LINK_ID, OWNER_KEY, pendingView, testView } from '../test/parcelLinks';
import { settleImports } from '../test/settleImports';
import type { PeekSession } from './session';

// The parcel's screens stand in as plain words, and arrive when the test lets them.
const mocks = vi.hoisted(() => ({ lookup: vi.fn(), arrive: () => undefined as void, fetched: 0, lists: 0 }));
vi.mock('./links', async (original) => ({ ...await original<typeof import('./links')>(), lookupParcel: mocks.lookup }));
/** The code as the next page will fetch it: it counts the fetch, and arrives when the test says. */
function parcelScreens() {
  vi.doMock('./ParcelScreens', async () => {
    mocks.fetched += 1;
    await new Promise<void>((resolve) => { mocks.arrive = resolve; });
    return {
      ParcelEntry: ({ linkId, entrance }: { linkId: string; entrance: string }) => <p>Parcel page {linkId}, {entrance}</p>,
    };
  });
  vi.doMock('./lookup/DeviceParcels', () => {
    mocks.lists += 1;
    return { DeviceParcels: () => <p>On this device</p> };
  });
}

const visitor: PeekSession = { account: 'visitor', signIn: () => undefined };
const root = document.documentElement;
/** Other work on the machine can hold a test back; what is waited for here comes in a moment otherwise. */
const WAIT = { timeout: 10_000 };

/** A page as it loads: its modules run anew, with what the browser holds at that moment. A parcel's address has no `door`. */
async function page({ door = true } = {}) {
  vi.resetModules();
  mocks.fetched = 0;
  mocks.lists = 0;
  parcelScreens();
  // What reads the door's field is in hand, as on a page that has fetched it: the parcel screens' code comes after it.
  await import('../test/doorCode');
  if (door) await import('../test/frontDoor');
  const { PeekRoot } = await import('./PeekRoot');
  const { rememberParcel, forgetAllRecents } = await import('./recents');
  return { PeekRoot, rememberParcel, forgetAllRecents };
}

beforeEach(() => { mocks.lookup.mockResolvedValue({ id: LINK_ID, key: OWNER_KEY, view: pendingView() }); });
afterEach(async () => {
  vi.useRealTimers();
  await settleImports(mocks.arrive);
  vi.doUnmock('./ParcelScreens'); vi.doUnmock('./lookup/DeviceParcels'); delete root.dataset.entry; localStorage.clear(); history.replaceState(null, '', '/');
}, 20_000);

describe('the parcel screens’ code', () => {
  it('is fetched once the door is live, so a lookup’s answer finds its page ready', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { PeekRoot } = await page();
    render(<PeekRoot session={visitor} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
    expect(mocks.fetched).toBe(0);
    await act(async () => { await vi.advanceTimersByTimeAsync(1_000); });
    expect(mocks.fetched).toBe(1);
  });

  it('keeps an answer that comes first at the door, and hands it over when the page’s code is here', async () => {
    const { PeekRoot } = await page();
    render(<PeekRoot session={visitor} />);
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox', { name: 'Tracking number or link' }), '1234577899');
    await user.click(screen.getByRole('button', { name: 'Track' }));
    await waitFor(() => expect(mocks.fetched).toBe(1), WAIT);
    // The answer is in, the code is not: the address has not moved, and the door still stands.
    expect(location.pathname).toBe('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeInTheDocument();
    await act(async () => { mocks.arrive(); });
    expect(await screen.findByText(`Parcel page ${LINK_ID}, reveal`, {}, WAIT)).toBeVisible();
    expect(location.pathname).toBe(`/p/${LINK_ID}`);
  });

  it('keeps the door at an address that became a parcel’s, until the page can be drawn', async () => {
    const { PeekRoot } = await page();
    render(<PeekRoot session={visitor} />);
    await act(async () => { history.pushState(null, '', `/p/${LINK_ID}`); window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeInTheDocument();
    expect(mocks.fetched).toBe(1);
    await act(async () => { mocks.arrive(); });
    expect(await screen.findByText(`Parcel page ${LINK_ID}, direct`, {}, WAIT)).toBeVisible();
  });

  it('leaves a parcel’s address the first part of its page, without the door, until it is here', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}`);
    const { PeekRoot } = await page({ door: false });
    const { parcelStart } = await import('./parcelCode');
    parcelStart.ParcelEntry = function FirstPart({ linkId }) { return <p>First part of {linkId}</p>; };
    render(<PeekRoot session={visitor} serverLinkId={LINK_ID} />);
    expect(screen.getByText(`First part of ${LINK_ID}`)).toBeVisible();
    expect(screen.queryByRole('heading', { level: 1, name: 'Where’s my parcel?' })).not.toBeInTheDocument();
    await waitFor(() => expect(mocks.fetched).toBe(1), WAIT);
    // Left before the door is here, the page says it is opening until it is.
    await act(async () => { history.pushState(null, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(screen.queryByText(`First part of ${LINK_ID}`)).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'Where’s my parcel?' }, WAIT)).toBeInTheDocument();
    // Over the door, a page needs the rest of its code to open.
    await act(async () => { history.pushState(null, '', `/p/${LINK_ID}`); window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(screen.queryByText(`First part of ${LINK_ID}`)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeInTheDocument();
    await act(async () => { mocks.arrive(); });
    expect(await screen.findByText(`Parcel page ${LINK_ID}, direct`, {}, WAIT)).toBeVisible();
  });

  it('comes before the door at a parcel’s address, which is for the way out', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}`);
    const { PeekRoot } = await page({ door: false });
    await import('../ParcelClientApplication');
    const { frontDoorCode } = await import('./frontDoorCode');
    await waitFor(() => expect(mocks.fetched).toBe(1), WAIT);
    expect(frontDoorCode.read()).toBeUndefined();
    mocks.arrive();
    await waitFor(() => expect(frontDoorCode.read()).toBeDefined(), WAIT);
    render(<PeekRoot session={visitor} serverLinkId={LINK_ID} />);
    expect(screen.queryByRole('heading', { level: 1, name: 'Where’s my parcel?' })).not.toBeInTheDocument();
    await act(async () => { history.pushState(null, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeInTheDocument();
  });

  it('brings the list of the device’s parcels to a door that has some', async () => {
    const { PeekRoot, rememberParcel, forgetAllRecents } = await page();
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    render(<PeekRoot session={visitor} />);
    expect(screen.queryByText('On this device')).not.toBeInTheDocument();
    expect(await screen.findByText('On this device', {}, WAIT)).toBeVisible();
    forgetAllRecents();
  });

  it('leaves the list first to a browser marked as having parcels on the device, which asks for it at once', async () => {
    root.dataset.entry = 'device';
    await page();
    await waitFor(() => expect(mocks.lists).toBe(1), WAIT);
    expect(mocks.fetched).toBe(0);
    delete root.dataset.entry;
    await page();
    expect(mocks.lists).toBe(0);
  });
});
