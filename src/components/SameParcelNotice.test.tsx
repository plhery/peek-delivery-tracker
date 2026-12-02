import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { ParcelDetail } from './ParcelDetail';
import { MERGED_LINE_MS, SameParcelNotice } from './SameParcelNotice';
import type { ParcelWithEvents } from '../types';

const now = new Date('2026-12-02T12:00:00Z');
const parcel: ParcelWithEvents = { id: 'kept', carrier: 'planzer', trackingNumber: '1234567890', label: 'Desk', createdAt: '2026-11-28T12:00:00Z', syncStatus: 'ok', events: [] };
const merged = { ...parcel, mergedParcel: { id: 'absorbed', trackingNumber: '9876543210', label: 'Chair', at: now.toISOString(), reason: 'carrier' as const } };
afterEach(() => { cleanup(); vi.useRealTimers(); });

it('names the merged parcel with Undo and Hide, and goes after a week', () => {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] }); vi.setSystemTime(now);
  const onAnswer = vi.fn(async () => undefined);
  render(<SameParcelNotice parcel={merged} onAnswer={onAnswer} />);
  expect(screen.getByText('Merged with Chair')).toBeInTheDocument();
  act(() => { screen.getByRole('button', { name: 'Undo' }).click(); });
  expect(onAnswer).toHaveBeenCalledWith('undo');
  act(() => { vi.advanceTimersByTime(MERGED_LINE_MS); });
  expect(screen.queryByText('Merged with Chair')).toBeNull();
});

it('stays hidden once closed, archived, or without the API', () => {
  const view = render(<SameParcelNotice parcel={{ ...merged, mergedParcel: { ...merged.mergedParcel, dismissedAt: now.toISOString() } }} onAnswer={vi.fn()} />);
  expect(view.container).toBeEmptyDOMElement();
  view.rerender(<SameParcelNotice parcel={{ ...merged, archivedAt: now.toISOString() }} onAnswer={vi.fn()} />);
  expect(view.container).toBeEmptyDOMElement();
  view.rerender(<SameParcelNotice parcel={merged} />);
  expect(view.container).toBeEmptyDOMElement();
});

it('offers Merge or Keep both for a suggested parcel and says when the answer failed', async () => {
  const onAnswer = vi.fn(async () => { throw new Error('offline'); });
  render(<SameParcelNotice parcel={parcel} suggested={{ ...parcel, id: 'other', label: '', carrier: 'dhl', trackingNumber: '00340434161234567890' }} onAnswer={onAnswer} />);
  expect(screen.getByText(/^Looks like the same parcel as 00340/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Keep both' }));
  expect(onAnswer).toHaveBeenCalledWith('keep_both');
  expect(await screen.findByRole('alert')).toBeInTheDocument();
});

it('lists the merged number as the other number on the parcel page', () => {
  render(<ParcelDetail parcel={merged} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
  const labels = [...document.querySelectorAll('.detail__tracking-label')].map((label) => label.textContent);
  expect(labels).toEqual(['Tracking number', 'Other number']);
  expect(screen.getByText('9876543210')).toBeInTheDocument();
});
