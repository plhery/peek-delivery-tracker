import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ParcelWithEvents, PeekAi } from '../types';
import { SHOW_PEEK_AI_STORAGE_KEY } from '../lib/peekAi';
import { resetShownToday } from '../lib/shownToday';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

/** A label Swiss Post gave a day for, nothing scanned yet. */
const parcel: ParcelWithEvents = {
  id: 'parcel-label', carrier: 'swiss-post', trackingNumber: '993412345699999980', label: 'Winter boots', createdAt: '2026-09-10T12:00:00Z',
  syncStatus: 'ok', expectedDelivery: '2099-01-05',
  events: [{ id: 'label', parcelId: 'parcel-label', stage: 'registered', description: 'Label created', occurredAt: new Date(Date.now() - 3_600_000).toISOString() }],
};
/** Peek AI's doubt on that day: parcels with only a label came after theirs 62 times in 100. */
const doubt: PeekAi = { says: 'later', why: 'label', carrier_day: '2099-01-05', sure: 0.62 };
const shown = () => tracked.mock.calls.filter(([name]) => name === 'peek-ai-doubt-shown').length;

function page(values: Partial<ParcelWithEvents> = {}) {
  return <ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />;
}
const arrival = () => document.querySelector<HTMLElement>('.detail__arrival')!;

beforeEach(() => { resetShownToday(); tracked.mockClear(); });
afterEach(() => { resetShownToday(); localStorage.removeItem(SHOW_PEEK_AI_STORAGE_KEY); });

describe('the carrier’s day while the parcel has only its label', () => {
  it('is given as any other day, with no word on whose estimate it is', () => {
    render(page());
    expect(arrival()).toHaveTextContent(/^Expected: Mon 5 Jan/);
    expect(screen.queryByRole('img', { name: 'Peek AI: maybe after that day' })).toBeNull();
    expect(screen.queryByText(/estimate:/)).toBeNull();
    expect(shown()).toBe(0);
  });

  it('takes Peek AI’s “?” when it doubts the day, and its card says how often such a day was missed', () => {
    const view = render(page({ peekAi: doubt }));
    expect(within(arrival()).getByRole('img', { name: 'Peek AI: maybe after that day' })).toHaveTextContent('?');
    const card = screen.getByRole('note');
    expect(card).toHaveTextContent('Peek AImaybe after that day');
    expect(card).toHaveTextContent('Swiss Post hasn’t scanned the parcel yet. At this stage, parcels arrived after the carrier’s date 6 times in 10.');
    // Counted shown once a day for each parcel, however often it is drawn.
    view.rerender(page({ peekAi: doubt, label: 'Boots' }));
    expect(shown()).toBe(1);
    render(page({ peekAi: doubt, id: 'another' }));
    expect(shown()).toBe(2);
  });

  it('has no “?” with Peek AI switched off, nor once the parcel has arrived', () => {
    localStorage.setItem(SHOW_PEEK_AI_STORAGE_KEY, 'off');
    const view = render(page({ peekAi: doubt }));
    expect(screen.queryByRole('img', { name: 'Peek AI: maybe after that day' })).toBeNull();
    expect(screen.queryByRole('note')).toBeNull();
    view.unmount();
    localStorage.removeItem(SHOW_PEEK_AI_STORAGE_KEY);
    render(page({ peekAi: doubt, events: [...parcel.events, { id: 'done', parcelId: 'parcel-label', stage: 'delivered', description: 'Delivered', occurredAt: new Date().toISOString() }] }));
    expect(screen.queryByRole('img', { name: 'Peek AI: maybe after that day' })).toBeNull();
    expect(shown()).toBe(0);
  });
});
