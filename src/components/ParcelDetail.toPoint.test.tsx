import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ParcelWithEvents } from '../types';
import { resetReturningShown } from '../lib/returningShown';
import { resetRoundOverShown } from '../lib/roundOverShown';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

const DAY = 86_400_000;
const sent = new Date(Date.now() - 60_000);
/** Out for delivery, on a round its carrier says goes to a shop or a locker. */
const parcel: ParcelWithEvents = {
  id: 'parcel-to-point', carrier: 'chronopost', trackingNumber: 'XY123456789FR', label: 'Winter boots', createdAt: '2026-09-10T12:00:00Z',
  syncStatus: 'ok', roundToPickupPoint: true, deliveryRoundEndsAt: new Date(sent.getTime() + DAY).toISOString(),
  events: [{ id: 'scan', parcelId: 'parcel-to-point', stage: 'out_for_delivery', description: 'Loaded', occurredAt: sent.toISOString() }],
};
const WORDS = 'On its way to the pickup point';
const shown = (name = 'parcel-to-point-shown') => tracked.mock.calls.filter(([action]) => action === name).length;
const page = (values: Partial<ParcelWithEvents> = {}) => <ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
  onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />;

beforeEach(() => { resetReturningShown(); resetRoundOverShown(); tracked.mockClear(); });

describe('a round its carrier says goes to a pickup point', () => {
  it('is said on the page, its steps included, and on the card, in place of "Out for delivery"', () => {
    const { unmount } = render(page());
    expect(document.querySelector('.detail__state')).toHaveTextContent(WORDS);
    expect(document.querySelector('.progress-track')).toHaveAccessibleName(new RegExp(`${WORDS}$`));
    expect(screen.queryByText('Out for delivery')).toBeNull();
    unmount();
    const { container } = render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    expect(container).toHaveTextContent(WORDS);
    expect(container).not.toHaveTextContent('Out for delivery');
  });

  it('is counted shown once a day for each parcel, however often it is drawn, and not where nothing says it', () => {
    const view = render(page());
    view.rerender(page({ label: 'Boots' }));
    render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    expect(shown()).toBe(1);
    render(<ParcelCard parcel={{ ...parcel, id: 'door', roundToPickupPoint: undefined }} onOpen={vi.fn()} />);
    expect(shown()).toBe(1);
  });

  it('names its day once it is over, as a round to the door does', () => {
    const { container } = render(<ParcelCard parcel={{ ...parcel, deliveryRoundEndsAt: new Date(Date.now() - 1_000).toISOString(),
      events: [{ ...parcel.events[0]!, occurredAt: new Date(Date.now() - 3 * DAY).toISOString() }] }} onOpen={vi.fn()} />);
    expect(container).toHaveTextContent(/Left for the pickup point on (?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ [A-Z]/);
    expect([shown('parcel-round-over-shown'), shown()]).toEqual([1, 1]);
  });

  it('gives way to any later step, and to a return', () => {
    const next = (stage: ParcelWithEvents['events'][number]['stage']): ParcelWithEvents => ({ ...parcel,
      events: [...parcel.events, { id: 'next', parcelId: parcel.id, stage, description: 'Next', occurredAt: new Date().toISOString() }] });
    const { container, rerender } = render(<ParcelCard parcel={next('ready_for_pickup')} onOpen={vi.fn()} />);
    expect(container).toHaveTextContent('Ready for pickup');
    rerender(<ParcelCard parcel={next('failed_attempt')} onOpen={vi.fn()} />);
    expect(container).toHaveTextContent('Delivery attempted');
    rerender(<ParcelCard parcel={{ ...parcel, returnScan: 'scan' }} onOpen={vi.fn()} />);
    expect(container).toHaveTextContent('Return in progress');
    expect(container).not.toHaveTextContent(WORDS);
    expect(shown()).toBe(0);
  });
});
