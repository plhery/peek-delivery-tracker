import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ParcelsProvider, useParcels } from './ParcelsContext';
import type { ParcelRepo, ParcelWithEvents } from '../types';

function Collection({ refreshId }: { refreshId: string }) {
  const { parcels, refreshParcel } = useParcels();
  return <><button onClick={() => void refreshParcel(refreshId)}>Refresh</button>
    <ul>{parcels.map((parcel) => <li key={parcel.id}>{parcel.label}</li>)}</ul></>;
}

describe('automatic parcel merge', () => {
  it.each(['origin', 'delivery'])('replaces both entries after refreshing %s', async (refreshId) => {
    const origin: ParcelWithEvents = {
      id: 'origin', label: 'GLS', carrier: 'gls-de', trackingNumber: '123459999981',
      createdAt: '2026-09-01', syncStatus: 'ok', events: [],
    };
    const delivery: ParcelWithEvents = { ...origin, id: 'delivery', label: 'Post', carrier: 'swiss-post' };
    const merged = { ...delivery, label: 'GLS / Post', originalParcelId: origin.id };
    const repo: ParcelRepo = {
      mode: 'api', list: vi.fn().mockResolvedValue([origin, delivery]), add: vi.fn(), rename: vi.fn(),
      remove: vi.fn(), refresh: vi.fn(), refreshParcel: vi.fn().mockResolvedValue(merged),
    };
    render(<ParcelsProvider repo={repo}><Collection refreshId={refreshId} /></ParcelsProvider>);
    await screen.findByText('GLS');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Refresh' }));
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(1));
    expect(screen.getByText('GLS / Post')).toBeVisible();
  });
});

describe('Undo of a merge', () => {
  const kept: ParcelWithEvents = {
    id: 'kept', label: 'Books', carrier: 'gls-de', trackingNumber: '123459999981',
    createdAt: '2026-09-01', syncStatus: 'ok', events: [],
  };
  const other: ParcelWithEvents = { ...kept, id: 'other', label: 'Lamp', carrier: 'swiss-post' };
  const merged: ParcelWithEvents = {
    ...kept, mergedParcel: { id: 'other', trackingNumber: other.trackingNumber, at: '2026-12-02T12:00:00Z', reason: 'scans' },
  };
  const found: (string | undefined)[] = [];
  /** A page opened under the merged parcel's id, as from an earlier notification: App.tsx finds its parcel this way. */
  function OpenPage() {
    const { parcels, answerSameParcel, loading } = useParcels();
    const parcel = parcels.find(({ id, mergedParcel }) => id === 'other' || mergedParcel?.id === 'other');
    if (!loading) found.push(parcel?.label);
    return <><button onClick={() => void answerSameParcel('kept', 'undo')}>Undo</button>
      <ul>{parcels.map(({ id, label, mergedParcel }) => <li key={id}>{label}{mergedParcel ? ' merged' : ''}</li>)}</ul></>;
  }
  const open = async (after: () => Promise<ParcelWithEvents[]>) => {
    found.length = 0;
    const repo: ParcelRepo = {
      mode: 'api', list: vi.fn(after).mockResolvedValueOnce([merged]), add: vi.fn(), rename: vi.fn(),
      remove: vi.fn(), refresh: vi.fn(), refreshParcel: vi.fn(), answerSameParcel: vi.fn().mockResolvedValue(kept),
    };
    render(<ParcelsProvider repo={repo}><OpenPage /></ParcelsProvider>);
    await screen.findByText('Books merged');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Undo' }));
  };

  it('never leaves a page open under the merged parcel without one', async () => {
    await open(async () => {
      await new Promise((resolve) => { setTimeout(resolve, 20); });
      return [kept, other];
    });
    expect(await screen.findByText('Lamp')).toBeVisible();
    expect(screen.getByText('Books')).toBeVisible();
    expect(new Set(found)).toEqual(new Set(['Books', 'Lamp']));
  });

  it('shows the kept parcel as one again even where the list can’t be read after', async () => {
    await open(async () => { throw new Error('offline'); });
    expect(await screen.findByText('Books')).toBeVisible();
  });
});
