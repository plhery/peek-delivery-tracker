import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ParcelWithEvents } from '../types';
import { resetRoundOverShown } from '../lib/roundOverShown';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

const DAY = 86_400_000;
const isoDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
/** Out for delivery three days ago, its round over at that day's end, with no scan since and an estimate that passed. */
const sent = new Date(Date.now() - 3 * DAY);
const parcel: ParcelWithEvents = {
  id: 'parcel-round', carrier: 'swiss-post', trackingNumber: '993412345699999980', label: 'Winter boots', createdAt: '2026-09-10T12:00:00Z',
  syncStatus: 'ok', expectedDeliveryPassed: isoDay(sent), deliveryRoundEndsAt: new Date(sent.getTime() + DAY / 2).toISOString(),
  events: [{ id: 'scan', parcelId: 'parcel-round', stage: 'out_for_delivery', description: 'Out for delivery', occurredAt: sent.toISOString() }],
};
const day = new Intl.DateTimeFormat('en', { weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(sent);
const named = (type: string) => day.find((part) => part.type === type)!.value;
const shown = () => tracked.mock.calls.filter(([name]) => name === 'parcel-round-over-shown').length;

function show(values: Partial<ParcelWithEvents> = {}) {
  return render(<ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
}

beforeEach(() => { resetRoundOverShown(); tracked.mockClear(); });
afterEach(() => { resetRoundOverShown(); });

describe('a delivery round that is over with no delivery recorded', () => {
  it('names its day on the page and says no delivery was recorded, in place of the day it was expected', () => {
    show();
    expect(screen.getByText(`Out for delivery on ${named('weekday')} ${named('day')} ${named('month')}`)).toHaveClass('detail__state');
    expect(screen.getByText('No delivery recorded yet')).toHaveClass('detail__arrival--passed');
    expect(screen.queryByText(/^Was expected/)).toBeNull();
  });

  it('says it once on the card, with the flag saying only what is missing', () => {
    render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    expect(screen.getByText(`Out for delivery on ${named('weekday')} ${named('day')} ${named('month')}`)).toBeInTheDocument();
    expect(screen.queryByText(/No tracking update since/)).toBeNull();
  });

  it('is counted shown once a day for each parcel, however often it is drawn', () => {
    const view = show();
    view.rerender(<ParcelDetail parcel={{ ...parcel, label: 'Boots' }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
      onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
    render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    expect(shown()).toBe(1);
    render(<ParcelCard parcel={{ ...parcel, id: 'another' }} onOpen={vi.fn()} />);
    expect(shown()).toBe(2);
  });

  it('is not said or counted while the round lasts', () => {
    show({ deliveryRoundEndsAt: new Date(Date.now() + DAY).toISOString(), expectedDeliveryPassed: undefined });
    expect(document.querySelector('.detail__state')).toHaveTextContent(/^Out for delivery$/);
    expect(screen.queryByText('No delivery recorded yet')).toBeNull();
    expect(shown()).toBe(0);
  });
});
