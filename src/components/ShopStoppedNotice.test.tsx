import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { resetShopStoppedShown } from '../lib/shopStopped';
import type { ParcelWithEvents, ShopPause } from '../types';
import { ParcelDetail } from './ParcelDetail';
import { ShopStoppedBanners, ShopStoppedNotice } from './ShopStoppedNotice';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));

// A synthetic account's parcel Amazon delivers itself, added from amazon.fr.
const parcel = (paused: ShopPause | null): ParcelWithEvents => ({
  id: 'parcel', carrier: 'amazon-logistics', trackingNumber: 'FR0000000001', label: 'Lamp', createdAt: '2026-12-01T08:00:00Z',
  syncStatus: 'ok', fromShop: { id: 'amazon', name: 'Amazon' }, shop: { site: 'amazon.fr', readAt: '2026-12-10T08:00:00Z', paused },
  events: [{ id: 'scan', parcelId: 'parcel', stage: 'in_transit', description: 'On its way', occurredAt: '2026-12-09T08:00:00Z' }],
});

beforeEach(() => { resetShopStoppedShown(); vi.mocked(trackAction).mockClear(); });

describe('a parcel’s page when its updates from the shop stopped', () => {
  it.each([
    ['signed_out', 'amazon.fr signed you out. Sign in again to keep following this parcel.'],
    ['check', 'amazon.fr wants to confirm it’s you. Confirm it to keep following this parcel.'],
    ['disconnected', 'You disconnected amazon.fr. Connect it again to keep following this parcel.'],
  ] as const)('says why (%s), points to the device that reads the site, and offers no button', (reason, line) => {
    render(<ShopStoppedNotice parcel={parcel(reason)} />);
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent('Updates from Amazon stopped');
    expect(note).toHaveTextContent(line);
    expect(note).toHaveTextContent('Open Peek on the device you connected amazon.fr on.');
    expect(screen.queryByRole('button')).toBeNull();
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('shop-stopped-shown', undefined, 'page', reason);
  });

  it('shows on an account’s parcel page, counted once per parcel on this page load', () => {
    const props = { onBack: vi.fn(), onRename: vi.fn(), onChangeCarrier: vi.fn(), onSetNotificationsMuted: vi.fn(),
      onRefresh: vi.fn(), onRestore: vi.fn(), onArchive: vi.fn(), onDelete: vi.fn() };
    const { rerender, unmount } = render(<ParcelDetail parcel={parcel('check')} {...props} />);
    expect(document.querySelector('[data-shop-stopped="check"]')).toHaveTextContent('Updates from Amazon stopped');
    rerender(<ParcelDetail parcel={parcel('check')} {...props} />);
    unmount();
    render(<ParcelDetail parcel={parcel('check')} {...props} />);
    expect(vi.mocked(trackAction).mock.calls.filter(([name]) => name === 'shop-stopped-shown')).toEqual([['shop-stopped-shown', undefined, 'page', 'check']]);
  });

  it('shows nothing while the shop is read', () => {
    render(<ShopStoppedNotice parcel={parcel(null)} />);
    expect(screen.queryByRole('note')).toBeNull();
    expect(trackAction).not.toHaveBeenCalled();
  });
});

describe('the list’s banner for a site whose parcels stopped updating', () => {
  const at = (id: string, site: string, paused: ShopPause | null): ParcelWithEvents =>
    ({ ...parcel(paused), id, shop: { site, readAt: '2026-12-10T08:00:00Z', paused } });

  it('says it once for each site and pause, with how many parcels stopped, and names the device', () => {
    render(<ShopStoppedBanners parcels={[at('a', 'amazon.fr', 'signed_out'), at('b', 'amazon.fr', 'signed_out'),
      at('c', 'amazon.de', 'check'), at('d', 'amazon.it', null)]} />);
    const notes = screen.getAllByRole('note');
    expect(notes).toHaveLength(2);
    expect(notes[0]).toHaveTextContent('amazon.fr signed you out. 2 parcels stopped updating.');
    expect(notes[0]).toHaveTextContent('Open Peek on the device you connected amazon.fr on.');
    expect(notes[1]).toHaveTextContent('amazon.de wants to confirm it’s you. 1 parcel stopped updating.');
    expect(screen.queryByRole('button')).toBeNull();
    expect(vi.mocked(trackAction).mock.calls).toEqual([
      ['shop-stopped-shown', undefined, 'banner', 'signed_out'], ['shop-stopped-shown', undefined, 'banner', 'check']]);
  });

  it('counts a site once on this page load', () => {
    const { rerender } = render(<ShopStoppedBanners parcels={[at('a', 'amazon.fr', 'disconnected')]} />);
    expect(screen.getByRole('note')).toHaveTextContent('You disconnected amazon.fr. 1 parcel stopped updating.');
    rerender(<ShopStoppedBanners parcels={[at('a', 'amazon.fr', 'disconnected'), at('b', 'amazon.fr', 'disconnected')]} />);
    expect(screen.getByRole('note')).toHaveTextContent('2 parcels stopped updating.');
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('shop-stopped-shown', undefined, 'banner', 'disconnected');
  });

  it('shows nothing while every site is read', () => {
    const { container } = render(<ShopStoppedBanners parcels={[at('a', 'amazon.fr', null)]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
