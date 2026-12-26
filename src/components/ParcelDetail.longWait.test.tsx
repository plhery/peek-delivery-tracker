import { render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { ParcelWithEvents } from '../types';
import { resetReturningShown } from '../lib/returningShown';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

/** At its pickup point, with nothing more from its carrier for three weeks. */
const parcel: ParcelWithEvents = {
  id: 'long-wait', carrier: 'packeta', trackingNumber: 'TEST00000001', label: 'Winter boots', createdAt: '2026-09-10T12:00:00Z', syncStatus: 'ok', waitingScan: 'waits',
  events: [{ id: 'waits', parcelId: 'long-wait', stage: 'ready_for_pickup', description: 'Ready', occurredAt: new Date(Date.now() - 25 * 86_400_000).toISOString() }],
};
const LINE = /^Waiting since (?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ [A-Z][a-z]+(?: \d{4})?\. It may have gone back to the sender\.$/;
const shown = () => tracked.mock.calls.filter(([action]) => action === 'parcel-long-wait-shown').length;
const page = (values: Partial<ParcelWithEvents> = {}) => <ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
  onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />;

beforeEach(() => { resetReturningShown(); tracked.mockClear(); });

it('says on the page since when the parcel waits and that it may have gone back, and counts it once', () => {
  const view = render(page());
  expect(screen.getByText(LINE)).toBeVisible();
  view.rerender(page({ label: 'Boots' }));
  expect(shown()).toBe(1);
});

it('says nothing of it on the card, nor once a newer scan is shown', () => {
  const { container, unmount } = render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
  expect(container).not.toHaveTextContent('Waiting since');
  unmount();
  render(page({ events: [...parcel.events, { id: 'next', parcelId: parcel.id, stage: 'delivered', description: 'Collected', occurredAt: new Date().toISOString() }] }));
  expect(screen.queryByText(LINE)).toBeNull();
  expect(shown()).toBe(0);
});
