import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetCollectByShown } from '../lib/collectByShown';
import { isoDay, localizedCalendarDate } from '../lib/format';
import type { ParcelWithEvents } from '../types';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

const inDays = (days: number) => { const date = new Date(); date.setDate(date.getDate() + days); return date; };
const parcel: ParcelWithEvents = {
  id: 'parcel-waiting', carrier: 'postnord', trackingNumber: '00370730254738209998', label: 'Winter boots', createdAt: '2026-09-10T12:00:00Z',
  syncStatus: 'ok', pickupDeadline: isoDay(inDays(5)),
  events: [{ id: 'scan', parcelId: 'parcel-waiting', stage: 'ready_for_pickup', description: 'Ready for pickup', occurredAt: new Date(Date.now() - 3_600_000).toISOString() }],
};
const named = `ollect by ${localizedCalendarDate(inDays(5), 'en')}`;
const shown = () => tracked.mock.calls.filter(([name]) => name === 'parcel-collect-by-shown').length;

const page = (values: Partial<ParcelWithEvents> = {}) => (
  <ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />
);

beforeEach(() => { resetCollectByShown(); tracked.mockClear(); });
afterEach(() => { resetCollectByShown(); });

describe('the last day to collect a parcel waiting at its pickup point', () => {
  it('stands under the status on its page', () => {
    render(page());
    expect(screen.getByText(`C${named}`)).toHaveClass('detail__arrival');
  });

  it('stands where a date does on its card, on a line of its own on Next up, and is read with the card', () => {
    const { unmount } = render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    expect(screen.getByText(`c${named}`)).toHaveClass('parcel-card__eta');
    expect(screen.getByRole('button', { name: new RegExp(`c${named}`) })).toBeInTheDocument();
    unmount();
    render(<ParcelCard parcel={parcel} onOpen={vi.fn()} variant="hero" />);
    expect(screen.getByText(`C${named}`)).toHaveClass('parcel-card__collect');
  });

  it('says tomorrow and the last day as such, and goes away after it', () => {
    const { rerender } = render(page({ pickupDeadline: isoDay(inDays(1)) }));
    expect(screen.getByText('Collect by tomorrow')).toBeInTheDocument();
    rerender(page({ pickupDeadline: isoDay(inDays(0)) }));
    expect(screen.getByText('Last day to collect')).toBeInTheDocument();
    rerender(page({ pickupDeadline: isoDay(inDays(-1)) }));
    expect(screen.queryByText(/ollect/)).toBeNull();
  });

  it('is counted shown once a day for each parcel, however often it is drawn, and not without a day', () => {
    const view = render(page());
    view.rerender(page({ label: 'Boots' }));
    render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    expect(shown()).toBe(1);
    render(<ParcelCard parcel={{ ...parcel, id: 'another' }} onOpen={vi.fn()} />);
    expect(shown()).toBe(2);
    render(<ParcelCard parcel={{ ...parcel, id: 'silent', pickupDeadline: undefined }} onOpen={vi.fn()} />);
    expect(shown()).toBe(2);
  });
});
