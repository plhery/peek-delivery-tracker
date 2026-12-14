import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ParcelWithEvents } from '../types';
import { resetCarrierEstimateShown } from '../lib/carrierEstimateShown';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

/** A label Swiss Post gave a day for, nothing scanned yet: Peek doubts the day. */
const parcel: ParcelWithEvents = {
  id: 'parcel-label', carrier: 'swiss-post', trackingNumber: '993412345699999980', label: 'Winter boots', createdAt: '2026-09-10T12:00:00Z',
  syncStatus: 'ok', expectedDelivery: '2099-01-05',
  events: [{ id: 'label', parcelId: 'parcel-label', stage: 'registered', description: 'Label created', occurredAt: new Date(Date.now() - 3_600_000).toISOString() }],
};
const shown = () => tracked.mock.calls.filter(([name]) => name === 'parcel-carrier-estimate-shown').length;

function show(values: Partial<ParcelWithEvents> = {}) {
  return render(<ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
}

beforeEach(() => { resetCarrierEstimateShown(); tracked.mockClear(); });
afterEach(() => { resetCarrierEstimateShown(); });

describe('a carrier’s day Peek doubts', () => {
  it('is named as the carrier’s on the page and counted shown once a day for each parcel, however often it is drawn', () => {
    const view = show();
    expect(screen.getByText(/^Swiss Post estimate: /)).toHaveClass('detail__arrival');
    view.rerender(<ParcelDetail parcel={{ ...parcel, label: 'Boots' }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
      onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
    expect(shown()).toBe(1);
    show({ id: 'another' });
    expect(shown()).toBe(2);
  });

  it('is not counted once the parcel moves, nor while no day is given', () => {
    show({ events: [...parcel.events, { id: 'scan', parcelId: 'parcel-label', stage: 'in_transit', description: 'Sorted', occurredAt: new Date().toISOString() }] });
    expect(screen.queryByText(/^Swiss Post estimate: /)).toBeNull();
    show({ id: 'no-day', expectedDelivery: undefined });
    expect(shown()).toBe(0);
  });
});
