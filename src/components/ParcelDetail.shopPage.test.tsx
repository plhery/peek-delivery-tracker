import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { resetShopShown } from '../lib/shopShown';
import { shopPageUrl } from '../lib/shopWaitsApi';
import { testParcel } from '../test/parcelLinks';
import { renderOnPeek } from '../test/site';
import type { ParcelWithEvents } from '../types';
import { ParcelDetail } from './ParcelDetail';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));
vi.mock('../lib/shopWaitsApi', async (original) => ({ ...await original<typeof import('../lib/shopWaitsApi')>(), shopPageUrl: vi.fn() }));

const auth = { userId: 'user-1', getAccessToken: async () => 'token' };
// A made-up order page: the real one opens the reader's order, with their name and address.
const PAGE = 'https://shop.example.test/orders/1?token=t';
const parcel = testParcel({ id: 'package-1', label: 'New sneakers' });

function open(values: Partial<ParcelWithEvents> = {}, signedIn = true) {
  return renderOnPeek(<ParcelDetail parcel={{ ...parcel, ...values }} {...signedIn ? { apiAuth: auth } : {}} onBack={vi.fn()} onRename={vi.fn()}
    onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
}
const counted = (name: string) => vi.mocked(trackAction).mock.calls.filter(([action]) => action === name);

beforeEach(() => {
  resetShopShown();
  vi.mocked(trackAction).mockClear();
  vi.mocked(shopPageUrl).mockReset();
  vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>(async () => new Response(null, { status: 204 })));
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('the shop’s order page on a parcel’s page', () => {
  it('opens from the ••• menu in a new tab, read as it opens and counted by shop', async () => {
    const tab = { opener: {}, location: { href: '' }, close: vi.fn() };
    const popup = vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
    vi.mocked(shopPageUrl).mockResolvedValue(PAGE);
    const user = userEvent.setup();
    open({ shopPage: true, fromShop: { id: null, name: 'H&M' } });
    await user.click(screen.getByLabelText('Parcel actions'));
    expect(counted('shop-page-shown')).toEqual([['shop-page-shown', undefined, 'parcel', 'other']]);
    await user.click(screen.getByRole('button', { name: 'See the order at H&M' }));
    expect(popup).toHaveBeenCalledWith('', '_blank');
    expect(shopPageUrl).toHaveBeenCalledWith({ packageId: 'package-1' }, auth);
    await waitFor(() => expect(tab.location.href).toBe(PAGE));
    expect(tab.opener).toBeNull();
    expect(counted('shop-page-open')).toEqual([['shop-page-open', 'success', 'parcel', 'other']]);
    popup.mockRestore();
  });

  it('says so when the page could not be read, and closes the tab it opened', async () => {
    const tab = { opener: {}, location: { href: '' }, close: vi.fn() };
    const popup = vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
    vi.mocked(shopPageUrl).mockRejectedValue(new Error('Shop links answered 404'));
    const user = userEvent.setup();
    open({ shopPage: true });
    await user.click(screen.getByLabelText('Parcel actions'));
    await user.click(screen.getByRole('button', { name: 'See the order at the shop' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t open the shop’s page. Try again.');
    expect(tab.close).toHaveBeenCalled();
    expect(counted('shop-page-open')).toEqual([['shop-page-open', 'error', 'parcel', 'other']]);
    popup.mockRestore();
  });

  it('is offered only for an account’s parcel whose page Peek keeps', async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByLabelText('Parcel actions'));
    expect(screen.queryByRole('button', { name: /^See the order/ })).toBeNull();
    expect(counted('shop-page-shown')).toEqual([]);
  });
});

describe('the shop’s word for where a parcel stands', () => {
  it('is said apart from the carrier’s until the carrier scans the parcel, counted once by shop', () => {
    const { unmount } = open({ events: [], shopStage: 'preparing', fromShop: { id: 'amazon', name: 'Amazon' } });
    expect(screen.getByText('Amazon says: being prepared')).toHaveClass('detail__shop-stage');
    unmount();
    open({ events: [], shopStage: 'preparing', fromShop: { id: 'amazon', name: 'Amazon' } });
    expect(counted('shop-stage-shown')).toEqual([['shop-stage-shown', undefined, undefined, 'amazon']]);
  });

  it('gives way to the carrier’s scans, unless the shop cancelled the parcel', () => {
    const { unmount } = open({ shopStage: 'shipped' });
    expect(screen.queryByText(/says: shipped/)).toBeNull();
    unmount();
    open({ shopStage: 'cancelled' });
    expect(screen.getByText('The shop says: cancelled')).toBeInTheDocument();
  });
});
