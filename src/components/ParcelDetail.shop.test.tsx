import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { resetShopShown } from '../lib/shopShown';
import { testParcel } from '../test/parcelLinks';
import type { ParcelWithEvents } from '../types';
import { ParcelDetail } from './ParcelDetail';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));

const parcel = testParcel({ id: 'package-1', label: 'New sneakers' });

function open(values: Partial<ParcelWithEvents> = {}) {
  return render(<ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
}
const shown = () => vi.mocked(trackAction).mock.calls.filter(([name]) => name === 'shop-badge-page-shown');

describe('the shop on a parcel’s page', () => {
  beforeEach(() => { resetShopShown(); vi.mocked(trackAction).mockClear(); });

  it('stands in a badge under the carrier, counted shown once by shop', () => {
    const { rerender } = open({ fromShop: { id: 'amazon', name: 'Amazon' } });
    const badge = document.querySelector('.detail__marks .detail__shop');
    expect(badge).toHaveTextContent(/^AmazonFrom Amazon$/);
    expect(badge?.previousElementSibling).toHaveClass('detail__carrier');
    expect(document.querySelector('.detail__marks')).not.toHaveClass('detail__marks--beside');
    expect(document.querySelector('.detail__hero')).toHaveClass('detail__hero--stacked');
    rerender(<ParcelDetail parcel={{ ...parcel, label: 'Boots', fromShop: { id: 'amazon', name: 'Amazon' } }} onBack={vi.fn()} onRename={vi.fn()}
      onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
    expect(shown()).toEqual([['shop-badge-page-shown', undefined, undefined, 'amazon']]);
  });

  it('stands beside the carrier where its line has room, adding no line to the card', () => {
    // A layout where the pill starts above the carrier's mark's bottom: it shares the mark's line.
    const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(20);
    try {
      open({ fromShop: { id: 'amazon', name: 'Amazon' } });
      expect(document.querySelector('.detail__marks')).toHaveClass('detail__marks--beside');
      expect(document.querySelector('.detail__hero')).not.toHaveClass('detail__hero--stacked');
    } finally { height.mockRestore(); }
  });

  it('shows no badge for a parcel without a shop', () => {
    open();
    expect(document.querySelector('.shop-badge')).toBeNull();
    expect(document.querySelector('.detail__hero')).not.toHaveClass('detail__hero--stacked');
    expect(screen.queryByText(/^From /)).toBeNull();
    expect(shown()).toEqual([]);
  });
});
