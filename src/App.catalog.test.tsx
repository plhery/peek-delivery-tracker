import { Suspense } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CARRIER_IDS } from 'universal-parcel-scraper';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_CARRIERS } from './generated/cardCarriers';
import { ago, JOURNEYS, journey, PARCELS } from './test/parcelCards';
import { settleImports } from './test/settleImports';
import type { CarrierId, ParcelRepo, ParcelWithEvents } from './types';

/** The catalog arrives when the test lets it. */
const mocks = vi.hoisted(() => ({ asked: 0, bring: () => undefined as void }));
vi.mock('./lib/pushNotifications', async (original) => ({
  ...await original<typeof import('./lib/pushNotifications')>(),
  inspectPushState: vi.fn().mockResolvedValue({ kind: 'unsupported' }),
}));
const WAIT = { timeout: 10_000 };
const UNLISTED = CARRIER_IDS.find((id) => !Object.hasOwn(CARD_CARRIERS, id))!;

/** The deliveries as they start, in a module registry of their own: neither the catalog nor what opens over them, which brings it, is here. */
async function deliveries() {
  vi.resetModules();
  mocks.asked = 0;
  vi.doMock('./AccountScreens', () => ({ AddParcelSheet: () => null, ParcelDetail: () => null, OrderPage: () => null, Passport: () => null, Friends: () => null }));
  const arrival = new Promise<void>((resolve) => { mocks.bring = resolve; });
  vi.doMock('./lib/catalogReaders', async (original) => {
    mocks.asked += 1;
    await arrival;
    return original();
  });
  const [{ default: App }, { ParcelsProvider }, { CatalogNeeded, carrierInfo }] = await Promise.all([import('./App'), import('./store/ParcelsContext'), import('./lib/carrierAnswers')]);
  expect(() => carrierInfo(UNLISTED)).toThrow(CatalogNeeded);
  return (parcels: ParcelWithEvents[], refreshed = parcels) => {
    const repo: ParcelRepo = { mode: 'api', add: vi.fn(), rename: vi.fn(), remove: vi.fn(), refresh: vi.fn().mockResolvedValue(refreshed), cachedList: () => null, list: vi.fn().mockResolvedValue(parcels) };
    return render(<Suspense fallback={<p>Opening</p>}><ParcelsProvider repo={repo}><App /></ParcelsProvider></Suspense>).container;
  };
}

const parcel = (id: string, more: Partial<ParcelWithEvents> = {}): ParcelWithEvents => ({
  id, label: `Parcel ${id}`, trackingNumber: 'DEMO20260001', carrier: 'dhl', syncStatus: 'ok', createdAt: ago(200), checkedAt: ago(.1), lastSyncedAt: ago(.1),
  events: journey(JOURNEYS.moving, false, false).map((scan) => ({ ...scan, parcelId: id })), ...more,
});
/** A parcel at every step, with every line its card can have, and some of them put away. */
const EVERY = Object.entries(JOURNEYS).flatMap(([step, stages], row) => Object.entries(PARCELS).map(([kind, more], column) => parcel(`${step}, ${kind}`, {
  ...more, events: journey(stages, (row + column) % 2 === 0, (row + column) % 5 === 0), ...(row + column) % 9 === 0 ? { archivedAt: ago(3) } : {},
})));

beforeEach(() => {
  // One clock for both lists: their cards tell how long ago.
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() });
  window.history.replaceState({}, '', '/');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<!doctype html>', { status: 404, headers: { 'Content-Type': 'text/html' } })));
});
afterEach(async () => {
  await settleImports(mocks.bring);
  vi.useRealTimers(); vi.unstubAllGlobals(); vi.doUnmock('./AccountScreens'); vi.doUnmock('./lib/catalogReaders');
}, 20_000);

describe('the deliveries before the carrier catalog', () => {
  it('draw every card as they do with it', async () => {
    const show = await deliveries();
    const drawn = (root: HTMLElement) => root.innerHTML.replaceAll(/(_r_|:r)[\da-z]+(_|:)/g, 'id');
    const list = async () => {
      const root = show(EVERY);
      await waitFor(() => expect(root.querySelectorAll('[data-parcel-id]')).toHaveLength(EVERY.length), WAIT);
      // The drawings on the cards come after them.
      await waitFor(() => expect(root.querySelector('.parcel-card__engraving-map')).not.toBeNull(), WAIT);
      return drawn(root);
    };
    const before = await list();
    expect(mocks.asked).toBe(0);
    cleanup();
    const { carrierInfo } = await import('./lib/carriers');
    expect((await import('./lib/carrierAnswers')).carrierInfo(UNLISTED).name).toBe(carrierInfo(UNLISTED).name);
    expect(await list()).toBe(before);
  }, 60_000);

  it.each<[string, Partial<ParcelWithEvents>]>([
    ['its carrier', { carrier: UNLISTED }],
    ['the carrier it was handed to', { trackingSource: UNLISTED }],
    ['the carrier it was added under', { originalCarrier: UNLISTED }],
    ['the carrier that delivers it', { deliveryCarrier: UNLISTED }],
    ['the carrier Peek corrected', { autoChangedFrom: UNLISTED, autoChangedTo: 'dhl', autoChangedAt: ago(2) }],
    ['the carrier that wrote its steps ahead', { writtenAheadBy: UNLISTED }],
    ['the carrier whose site is down', { carrierOutage: { carrier: UNLISTED, since: ago(5) } }],
    ['the carrier that refuses it', { carrierRefusal: { carrier: UNLISTED, since: ago(50) } }],
    ['who follows a Swiss postal number', { carrier: 'swiss-post', trackingNumber: 'LX123456789CH' }],
  ])('wait for it when only it can tell %s', async (_, more) => {
    const show = await deliveries();
    const root = show([parcel('plain'), parcel('other', { carrier: 'ups' as CarrierId, ...more })]);
    await waitFor(() => expect(mocks.asked).toBe(1), WAIT);
    // The placeholders stand, as while the list is being read.
    expect(root.querySelector('[data-parcel-id]')).toBeNull();
    expect(root.querySelector('.parcel-card--skeleton')).not.toBeNull();
    await act(async () => { mocks.bring(); });
    expect(await screen.findByRole('button', { name: /Parcel other — / }, WAIT)).toBeVisible();
    expect(root.querySelectorAll('[data-parcel-id]')).toHaveLength(2);
  }, 30_000);

  it('stay on screen while a refresh hands one to a carrier only it can tell', async () => {
    const show = await deliveries();
    const other = parcel('other', { carrier: 'ups' as CarrierId });
    const root = show([parcel('plain'), other], [parcel('plain'), { ...other, trackingSource: UNLISTED }]);
    await waitFor(() => expect(root.querySelectorAll('[data-parcel-id]')).toHaveLength(2), WAIT);
    fireEvent.click(screen.getByRole('button', { name: 'Refresh tracking' }));
    await waitFor(() => expect(mocks.asked).toBe(1), WAIT);
    await act(async () => undefined);
    expect(screen.queryByText('Opening')).toBeNull();
    expect(screen.getByRole('img', { name: 'UPS' })).toBeVisible();
    await act(async () => { mocks.bring(); });
    await waitFor(() => expect(screen.queryByRole('img', { name: 'UPS' })).toBeNull(), WAIT);
    expect(root.querySelectorAll('[data-parcel-id]')).toHaveLength(2);
  }, 30_000);
});
