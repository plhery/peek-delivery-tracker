import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// The door's code is in hand too: a lookup's Track waits for it, and its first fetch, cold on a busy runner, could
// outlast waitFor's 5 seconds before the hand-over this file tests.
import '../test/doorCode';
import '../test/frontDoor';
import { pageStatus } from '../test/parcelCode';
import { shutOff } from '../test/modalBackground';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, pendingView, testView } from '../test/parcelLinks';
import { PeekRoot } from './PeekRoot';
import { deviceOrders, forgetAllDeviceOrders, keepDeviceOrder } from './deviceOrders';
import { forgetAllRecents, noteParcel, recentFor, rememberParcel, RECENTS_STORAGE_KEY } from './recents';
import { usePeekSession, type PeekSession } from './session';

const mocks = vi.hoisted(() => ({ lookup: vi.fn(), read: vi.fn(), forget: vi.fn() }));
vi.mock('./links', async (original) => ({
  ...await original<typeof import('./links')>(),
  lookupParcel: mocks.lookup,
  readParcelLink: mocks.read,
  forgetParcelLink: mocks.forget,
}));

const signIn = vi.fn();
const visitor: PeekSession = { account: 'visitor', signIn };
const moved = () => new Promise<void>((resolve) => window.addEventListener('popstate', () => resolve(), { once: true }));

async function track() {
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox', { name: 'Tracking number or link' }), '1234577899');
  await user.click(screen.getByRole('button', { name: 'Track' }));
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.lookup.mockResolvedValue({ id: LINK_ID, key: OWNER_KEY, view: pendingView() });
  mocks.read.mockResolvedValue(testView());
  mocks.forget.mockResolvedValue(undefined);
});
afterEach(() => {
  forgetAllRecents();
  forgetAllDeviceOrders();
  vi.unstubAllGlobals();
  delete (document as { startViewTransition?: unknown }).startViewTransition;
  delete (document as { visibilityState?: unknown }).visibilityState;
  history.replaceState(null, '', '/');
});

describe('PeekRoot', () => {
  it('shows the front door at / and passes its sign-in button to the session', async () => {
    render(<PeekRoot session={visitor} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Sign in' }));
    expect(signIn).toHaveBeenCalledWith();
  });

  it('hands a lookup over: the key is saved, the address becomes the parcel’s, the page opens revealed', async () => {
    render(<PeekRoot session={visitor} />);
    const entries = history.length;
    await track();
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    expect(history.length).toBe(entries + 1);
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, syncStatus: 'pending' });
    expect(document.querySelector('.peekp-main')).toHaveAttribute('data-entrance', 'reveal');
    // The page starts from the lookup's answer instead of reading again.
    expect(screen.getByRole('heading', { level: 1, name: 'Checking for updates' })).toBeVisible();
    expect(mocks.read).not.toHaveBeenCalled();
    // The door waits under the page, started over: its field is empty again, and it lists the parcel.
    const door = document.querySelector<HTMLElement>('.door')!;
    expect(shutOff(door)).toBe(true);
    expect(within(door).getByLabelText('Tracking number or link')).toHaveValue('');
    expect(door.querySelector(`[data-parcel-link="${LINK_ID}"]`)).toHaveAttribute('href', `/p/${LINK_ID}`);
    expect(screen.getByRole('dialog', { name: 'Parcel details' })).toContainElement(document.querySelector('.peekp-main'));
  });

  it('leaves the page opened from the door while a lookup ran, and lists the parcel once it answers', async () => {
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: pendingView(OTHER_LINK_ID), name: 'Box' });
    let answer!: () => void;
    mocks.lookup.mockImplementation(() => new Promise((resolve) => { answer = () => resolve({ id: LINK_ID, key: OWNER_KEY, view: pendingView() }); }));
    // The door is a child of the body itself, as on the site.
    render(<PeekRoot session={visitor} />, { container: document.body });
    await track();
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalled());
    await userEvent.setup().click(screen.getByRole('link', { name: /Box/ }));
    expect(location.pathname).toBe(`/p/${OTHER_LINK_ID}`);
    const entries = history.length;
    await act(async () => { answer(); });
    await waitFor(() => expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY }));
    const door = document.querySelector<HTMLElement>('.door')!;
    await waitFor(() => expect(door.querySelector(`[data-parcel-link="${LINK_ID}"]`)).not.toBeNull());
    expect(location.pathname).toBe(`/p/${OTHER_LINK_ID}`);
    expect(history.length).toBe(entries);
    // The door started over under the open page, and is still shut off.
    expect(shutOff(door)).toBe(true);
    expect(within(door).getByLabelText('Tracking number or link')).toHaveValue('');
  });

  it('gives the parcel of an order’s number the order’s name and note, and lets the order go', async () => {
    keepDeviceOrder('Running shoes', 'Size 42');
    const user = userEvent.setup();
    render(<PeekRoot session={visitor} />);
    await user.click(await screen.findByRole('button', { name: 'Add tracking number' }));
    await user.type(within(screen.getByRole('dialog', { name: 'Running shoes' })).getByRole('textbox', { name: 'Tracking number' }), '1234577899{Enter}');
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'Running shoes', note: 'Size 42' });
    expect(deviceOrders()).toEqual([]);
  });

  it('keeps the note a parcel already has when an order’s number turns out to be one of the device’s', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: pendingView() });
    noteParcel(LINK_ID, 'Gift for Sam');
    const order = keepDeviceOrder('Running shoes', 'Size 42')!;
    mocks.lookup.mockResolvedValue({ id: LINK_ID, key: OWNER_KEY, view: pendingView() });
    const user = userEvent.setup();
    render(<PeekRoot session={visitor} />);
    await user.click(await screen.findByRole('button', { name: 'Add tracking number' }));
    await user.type(within(screen.getByRole('dialog', { name: 'Running shoes' })).getByRole('textbox', { name: 'Tracking number' }), '1234577800{Enter}');
    await waitFor(() => expect(deviceOrders()).toEqual([]));
    expect(recentFor(LINK_ID)).toMatchObject({ name: 'Running shoes', note: 'Gift for Sam' });
    expect(order.note).toBe('Size 42');
  });

  it('opens the parcel of an order’s number the device already follows, with the order’s name and note, and lets the order go', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: pendingView(), name: 'Box' });
    keepDeviceOrder('Running shoes', 'Size 42');
    const user = userEvent.setup();
    render(<PeekRoot session={visitor} />);
    await user.click(await screen.findByRole('button', { name: 'Add tracking number' }));
    await user.type(within(screen.getByRole('dialog', { name: 'Running shoes' })).getByRole('textbox', { name: 'Tracking number' }), '1234567899{Enter}');
    // The parcel's page opens at once, and stays: the order's page took its own step back first.
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(location.pathname).toBe(`/p/${LINK_ID}`);
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(deviceOrders()).toEqual([]);
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'Running shoes', note: 'Size 42' });
  });

  it('gives the parcel of an order’s number the order’s shop, kept on the device, and its card says it', async () => {
    keepDeviceOrder('Running shoes', null, { shop: 'amazon.fr', orderedOn: '2026-12-01' });
    const user = userEvent.setup();
    render(<PeekRoot session={visitor} />);
    await user.click(await screen.findByRole('button', { name: /^Running shoes, Amazon — / }));
    await user.type(within(screen.getByRole('dialog', { name: 'Running shoes' })).getByRole('textbox', { name: 'Tracking number' }), '1234577899{Enter}');
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, name: 'Running shoes', shop: 'Amazon' });
    expect(document.querySelector(`.door [data-parcel-link="${LINK_ID}"]`)).toHaveTextContent('From Amazon');
  });

  it('gives a parcel the device already follows the shop of the order whose number it is', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: pendingView(), name: 'Box' });
    keepDeviceOrder('Running shoes', null, { shop: 'Temu' });
    const user = userEvent.setup();
    render(<PeekRoot session={visitor} />);
    await user.click(await screen.findByRole('button', { name: /^Running shoes, Temu — / }));
    await user.type(within(screen.getByRole('dialog', { name: 'Running shoes' })).getByRole('textbox', { name: 'Tracking number' }), '1234567899{Enter}');
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    expect(deviceOrders()).toEqual([]);
    expect(recentFor(LINK_ID)).toMatchObject({ name: 'Running shoes', shop: 'Temu' });
  });

  it('lets a lookup take the place of its number’s start, looked up here a minute before', async () => {
    const start = pendingView(OTHER_LINK_ID);
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: {
      link: { ...start.link, createdAt: new Date(Date.now() - 60_000).toISOString() },
      parcel: { ...start.parcel, trackingNumber: '1234567' },
      numberHint: null,
    } });
    render(<PeekRoot session={visitor} />);
    await track();
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY });
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
    expect(mocks.forget).toHaveBeenCalledWith(OTHER_LINK_ID, OWNER_KEY);
  });

  it('opens a parcel of the device over the door, and closes it back to the door’s own step in the history', async () => {
    const user = userEvent.setup();
    render(<PeekRoot session={visitor} />);
    await track();
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    let waiting = moved();
    history.back();
    await act(() => waiting);
    const entries = history.length;
    const title = document.title;
    await user.click(screen.getByRole('link', { name: /DHL/ }));
    expect(location.pathname).toBe(`/p/${LINK_ID}`);
    expect(history.state).toEqual({ peekDoorSteps: 1 });
    const page = screen.getByRole('dialog', { name: 'Parcel details' });
    expect(shutOff(document.querySelector('.door'))).toBe(true);
    expect(document.title).not.toBe(title);
    // Its name leads home: the page closes, and Back from the door does not come back to it.
    waiting = moved();
    await user.click(within(page).getByRole('button', { name: 'Peek' }));
    await act(() => waiting);
    expect(location.pathname).toBe('/');
    expect(history.length).toBe(entries);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(shutOff(document.querySelector('.door'))).toBe(false);
    expect(screen.getByRole('link', { name: /DHL/ })).toHaveFocus();
    await waitFor(() => expect(document.title).toBe(title));
    // Escape closes it too.
    await user.click(screen.getByRole('link', { name: /DHL/ }));
    waiting = moved();
    await user.keyboard('{Escape}');
    await act(() => waiting);
    expect(location.pathname).toBe('/');
  });

  it('returns to the front door on Back, and opens the page like any link on Forward', async () => {
    render(<PeekRoot session={visitor} />);
    await track();
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    let waiting = moved();
    history.back();
    await act(() => waiting);
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
    expect(screen.getByRole('link', { name: /DHL/ })).toHaveAttribute('href', `/p/${LINK_ID}`);
    waiting = moved();
    history.forward();
    await act(() => waiting);
    expect(await pageStatus('In transit')).toBeVisible();
    expect(document.querySelector('.peekp-main')).toHaveAttribute('data-entrance', 'direct');
    expect(mocks.read).toHaveBeenCalledWith(LINK_ID, expect.objectContaining({ key: OWNER_KEY }));
  });

  it('opens the sample parcel from Pip: its own address, the page revealed with it, and nothing kept on the device', async () => {
    // Someone who asked for less motion: the box opens at once.
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    render(<PeekRoot session={visitor} />);
    const entries = history.length;
    await userEvent.setup().click(screen.getByRole('link', { name: 'Open a sample parcel' }));
    await waitFor(() => expect(location.pathname).toBe('/sample'));
    expect(history.length).toBe(entries + 1);
    expect(screen.getByText('Sample parcel')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: 'In transit' })).toBeVisible();
    expect(screen.getByText('Moon lamp 🌙')).toBeVisible();
    // The page opens with the sample the door read: no link is asked for, and no parcel is remembered.
    expect(document.querySelector('.peekp-main')).toHaveAttribute('data-entrance', 'reveal');
    expect(mocks.read).not.toHaveBeenCalled();
    expect(localStorage.getItem(RECENTS_STORAGE_KEY)).toBeNull();
    const waiting = moved();
    history.back();
    await act(() => waiting);
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
    expect(document.querySelector('.door')).toHaveAttribute('data-view', 'first');
  });

  it('lets the browser move Pip between the two views where it can', async () => {
    // A transition the browser skips, such as when the tab goes to the background, rejects its `ready`.
    const skipped = () => Promise.reject(new DOMException('View transition was skipped', 'InvalidStateError'));
    const startViewTransition = vi.fn((update: () => void) => { update(); return { ready: skipped() }; });
    Object.assign(document, { startViewTransition });
    render(<PeekRoot session={visitor} />);
    await track();
    await waitFor(() => expect(startViewTransition).toHaveBeenCalledOnce());
    // The update the browser runs has both the address and the page in place when it returns.
    expect(location.pathname).toBe(`/p/${LINK_ID}`);
    expect(document.querySelector('.peekp-main')).toHaveAttribute('data-entrance', 'reveal');
  });

  it('skips the transition in a background tab, and still lands on the revealed page', async () => {
    const startViewTransition = vi.fn();
    Object.assign(document, { startViewTransition });
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    render(<PeekRoot session={visitor} />);
    await track();
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    expect(startViewTransition).not.toHaveBeenCalled();
    expect(document.querySelector('.peekp-main')).toHaveAttribute('data-entrance', 'reveal');
  });

  it('skips the transition under reduced motion, and still lands on the revealed page', async () => {
    const startViewTransition = vi.fn();
    Object.assign(document, { startViewTransition });
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    render(<PeekRoot session={visitor} />);
    await track();
    await waitFor(() => expect(location.pathname).toBe(`/p/${LINK_ID}`));
    expect(startViewTransition).not.toHaveBeenCalled();
    expect(document.querySelector('.peekp-main')).toHaveAttribute('data-entrance', 'reveal');
  });

  it('opens the parcel page for a parcel address, a malformed one included', async () => {
    history.replaceState(null, '', `/p/${LINK_ID}`);
    const view = render(<PeekRoot session={visitor} serverLinkId={LINK_ID} />);
    expect(await pageStatus('In transit')).toBeVisible();
    expect(document.querySelector('.peekp-main')).toHaveAttribute('data-entrance', 'direct');
    view.unmount();
    mocks.read.mockResolvedValue('unavailable');
    history.replaceState(null, '', '/p/not-a-link');
    render(<PeekRoot session={visitor} serverLinkId="unavailable" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'This parcel has been forgotten' })).toBeVisible();
    expect(mocks.read).toHaveBeenLastCalledWith('not-a-link', expect.anything());
  });

  it('shuts the page off behind a sheet opened on a parcel’s own address, and gives it back when the sheet closes', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
    history.replaceState(null, '', `/p/${LINK_ID}`);
    const user = userEvent.setup();
    const signInWith = {
      configured: true, googleEnabled: true, appleEnabled: false, emailOtpEnabled: false,
      signInWithGoogle: vi.fn(async () => undefined), signInWithApple: vi.fn(async () => undefined),
      sendCode: vi.fn(async () => undefined), verifyCode: vi.fn(async () => undefined),
    };
    render(<PeekRoot session={{ ...visitor, signInWith }} serverLinkId={LINK_ID} />);
    await pageStatus('In transit');
    // No door opened under it: the page is the whole screen.
    expect(document.querySelector('.door')).toBeNull();
    const page = document.querySelector<HTMLElement>('.peekp')!;
    const keep = within(page).getByRole('button', { name: /Create an account/ });
    await user.click(keep);
    const sheet = screen.getByRole('dialog', { name: 'Sign in to keep it' });
    expect(shutOff(page)).toBe(true);
    expect(shutOff(sheet)).toBe(false);
    // The keyboard goes round the sheet and never back onto the page.
    for (let step = 0; step < 4; step++) {
      await user.tab();
      expect(sheet).toContainElement(document.activeElement as HTMLElement);
    }
    keep.focus();
    expect(sheet).toContainElement(document.activeElement as HTMLElement);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(shutOff(page)).toBe(false);
    expect(page.closest('[aria-hidden]')).toBeNull();
    expect(keep).toHaveFocus();
  });

  it('gives the screens the session, signed in or not', () => {
    const seen: PeekSession[] = [];
    function Probe() {
      seen.push(usePeekSession());
      return null;
    }
    render(<Probe />);
    expect(seen[0].account).toBe('visitor');
    expect(seen[0].signIn()).toBeUndefined();
  });
});
