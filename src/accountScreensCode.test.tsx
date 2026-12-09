import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REQUESTED_PARCEL_STORAGE_KEY } from './lib/requestedParcel';
import { createDemoRepo } from './store/demoRepo';
import { settleImports } from './test/settleImports';
import type { ParcelRepo, ParcelWithEvents } from './types';

// What opens over the deliveries stands in as plain words, and arrives when the test lets it.
const mocks = vi.hoisted(() => ({ arrive: () => undefined as void, fetched: 0 }));
vi.mock('./lib/pushNotifications', async (original) => ({
  ...await original<typeof import('./lib/pushNotifications')>(),
  inspectPushState: vi.fn().mockResolvedValue({ kind: 'unsupported' }),
}));
/** The code as the next page will fetch it: it counts the fetch, and arrives when the test says. */
function accountScreens() {
  vi.doMock('./AccountScreens', async () => {
    mocks.fetched += 1;
    await new Promise<void>((resolve) => { mocks.arrive = resolve; });
    return {
      AddParcelSheet: () => <p>The add sheet</p>,
      ParcelDetail: ({ parcel }: { parcel: ParcelWithEvents }) => <p>The page of {parcel.id}</p>,
      Passport: () => <p>The passport</p>,
      Friends: () => <p>Friends</p>,
      OrderPage: () => <p>An order</p>,
    };
  });
}

const apiAuth = { userId: 'account', getAccessToken: vi.fn().mockResolvedValue('token') };
const root = document.documentElement;
/** Other work on the machine can hold a test back; what is waited for here comes in a moment otherwise. */
const WAIT = { timeout: 10_000 };

/** A page as it loads: its modules run anew, with what the browser holds at that moment. */
async function page() {
  vi.resetModules();
  mocks.fetched = 0;
  accountScreens();
  const { default: App } = await import('./App');
  const { ParcelsProvider } = await import('./store/ParcelsContext');
  return { App, ParcelsProvider };
}

/** An account whose list comes when the test hands it over. */
function account() {
  let hand: (parcels: ParcelWithEvents[]) => void = () => undefined;
  const listed = new Promise<ParcelWithEvents[]>((resolve) => { hand = resolve; });
  const repo: ParcelRepo = {
    mode: 'api', add: vi.fn(), rename: vi.fn(), remove: vi.fn(), refresh: vi.fn(), cachedList: () => null,
    list: vi.fn(() => listed), subscribe: () => () => undefined,
  };
  return { repo, hand };
}

async function someParcels() {
  const parcels = await createDemoRepo(localStorage).list();
  localStorage.clear();
  return parcels;
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState({}, '', '/');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<!doctype html>', { status: 404, headers: { 'Content-Type': 'text/html' } })));
});
afterEach(async () => {
  await settleImports(mocks.arrive);
  vi.unstubAllGlobals(); vi.doUnmock('./AccountScreens'); delete root.dataset.entry; window.history.replaceState({}, '', '/');
}, 20_000);

describe('what opens over the deliveries', () => {
  it('is fetched once the deliveries are drawn, so it never shares a slow connection with them', async () => {
    const parcels = await someParcels();
    const { App, ParcelsProvider } = await page();
    const { repo, hand } = account();
    render(<ParcelsProvider repo={repo}><App apiAuth={apiAuth} /></ParcelsProvider>);
    await act(async () => { await Promise.resolve(); });
    expect(mocks.fetched).toBe(0);

    await act(async () => { hand(parcels); });
    await waitFor(() => expect(mocks.fetched).toBe(1), WAIT);
  });

  it('opens Add when its code comes, after a tap that came first', async () => {
    const parcels = await someParcels();
    const { App, ParcelsProvider } = await page();
    const { repo, hand } = account();
    render(<ParcelsProvider repo={repo}><App apiAuth={apiAuth} /></ParcelsProvider>);
    await act(async () => { hand(parcels); });
    await waitFor(() => expect(mocks.fetched).toBe(1), WAIT);

    await userEvent.setup().click(document.querySelector<HTMLButtonElement>('.app__add-button')!);
    expect(screen.queryByText('The add sheet')).toBeNull();
    await act(async () => { mocks.arrive(); });
    expect(await screen.findByText('The add sheet', {}, WAIT)).toBeVisible();
    expect(mocks.fetched).toBe(1);
  });

  it('is asked for with the deliveries on an address that opens a parcel', async () => {
    root.dataset.entry = 'app';
    window.history.replaceState({}, '', '/?parcel=00000000-0000-0000-0000-000000000001');
    await page();
    expect(mocks.fetched).toBe(1);
  });

  it('is asked for with the deliveries when a sign-in brings back the parcel its address asked for', async () => {
    root.dataset.entry = 'app';
    sessionStorage.setItem(REQUESTED_PARCEL_STORAGE_KEY, JSON.stringify({ id: '00000000-0000-0000-0000-000000000001', at: Date.now() }));
    await page();
    expect(mocks.fetched).toBe(1);
  });

  it('waits on an address that opens the deliveries alone', async () => {
    root.dataset.entry = 'app';
    await page();
    expect(mocks.fetched).toBe(0);
  });
});
