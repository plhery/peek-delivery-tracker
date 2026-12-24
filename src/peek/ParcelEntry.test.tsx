import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CARD_CARRIERS } from '../generated/cardCarriers';
import { CARRIERS } from '../lib/carriers';
import { everyCarrierPages } from '../lib/carrierPagesCode';
import { LINK_ID, testView } from '../test/parcelLinks';
import { renderOnPeek } from '../test/site';
import type { CarrierId } from '../types';
import { ParcelEntry } from './ParcelEntry';
import { parcelCode } from './parcelCode';
import { forgetAllRecents } from './recents';

const mocks = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock('./links', async (original) => ({ ...await original<typeof import('./links')>(), readParcelLink: mocks.read }));
// The list of every carrier's pages is on its way for as long as the test lasts.
vi.mock('universal-parcel-scraper/pages', () => new Promise(() => undefined));

const home = () => screen.getByRole('button', { name: 'Peek' });
const share = () => screen.queryByRole('button', { name: 'Share this parcel' });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  history.replaceState(null, '', `/p/${LINK_ID}`);
});
afterEach(() => {
  vi.useRealTimers();
  forgetAllRecents();
  history.replaceState(null, '', '/');
});

it('hands a parcel over to its whole page, which keeps the focus and then stays whatever carrier comes', async () => {
  const unlisted = Object.keys(CARRIERS).find((id) => id !== 'unknown' && !Object.hasOwn(CARD_CARRIERS, id)) as CarrierId;
  mocks.read.mockResolvedValueOnce({ ...testView(), checkQueued: true }).mockResolvedValue(testView({ parcel: { carrier: unlisted } }));
  renderOnPeek(<ParcelEntry linkId={LINK_ID} />);
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
  // The first part: the card, without what the whole page has around it.
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  expect(share()).toBeNull();
  home().focus();

  const { ParcelPage, ...screens } = await import('./ParcelScreens');
  await act(async () => { parcelCode.provide({ ParcelPage, ...screens }); });
  expect(share()).toBeInTheDocument();
  expect(home()).toHaveFocus();

  const button = share();
  await act(async () => { await vi.advanceTimersByTimeAsync(2_000); });
  expect(mocks.read.mock.calls.length).toBeGreaterThan(1);
  expect(everyCarrierPages.read()).toBeUndefined();
  // The very same page, so what the reader has open on it stays open.
  expect(share()).toBe(button);
  expect(screen.getAllByText(new RegExp(CARRIERS[unlisted].name.replaceAll(/[^\w ]/g, '.')))[0]).toBeInTheDocument();
});
