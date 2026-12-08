import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ParcelWithEvents } from '../types';
import { ParcelCard } from './ParcelCard';
import { InstanceFeaturesProvider } from './InstanceFeaturesContext';

// Friday 27 November 2026, 18:00 on this device's clock. Synthetic parcels only.
const NOW = new Date(2026, 10, 27, 18, 0);
// The carrier has only the label, made yesterday, and gives today as the day.
const labelOnly: ParcelWithEvents = {
  id: 'parcel', carrier: 'planzer', trackingNumber: 'TEST00000001', label: 'Winter coat', createdAt: '2026-11-27T05:00:00Z',
  syncStatus: 'ok', expectedDelivery: '2026-11-27',
  events: [{ id: 'label', parcelId: 'parcel', stage: 'registered', description: 'Scan', occurredAt: new Date(2026, 10, 26, 13, 33).toISOString() }],
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe('a card’s day', () => {
  it('gives a label’s day as the carrier’s word, as a bare one reads as the day the parcel came', () => {
    render(<ParcelCard parcel={labelOnly} onOpen={vi.fn()} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    expect(card.querySelector('.parcel-card__top > .parcel-card__eta')).toHaveTextContent(/^Planzer says today$/);
    expect(card).toHaveAccessibleName(/Planzer says today/);
  });

  it('follows the stage on Next up', () => {
    render(<ParcelCard parcel={labelOnly} variant="hero" onOpen={vi.fn()} />);
    const summary = screen.getByRole('button', { name: /Winter coat/ }).querySelector('.parcel-card__summary');
    expect(summary?.querySelector('.parcel-card__eta')).toHaveTextContent(/^Planzer says today$/);
    expect(summary?.querySelector('.parcel-card__state')).not.toHaveTextContent(/today/);
  });

  it('says the day is expected again once the parcel moves', () => {
    const moving = { ...labelOnly, events: [...labelOnly.events,
      { id: 'scan', parcelId: 'parcel', stage: 'in_transit' as const, description: 'Scan', occurredAt: new Date(2026, 10, 27, 9, 0).toISOString() }] };
    render(<ParcelCard parcel={moving} onOpen={vi.fn()} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    expect(card.querySelector('.parcel-card__top > .parcel-card__eta')).toHaveTextContent(/^expected today$/);
    expect(card).toHaveAccessibleName(/expected: today/);
  });

  it('gives the stage alone once the day has passed with no scan', () => {
    vi.setSystemTime(new Date(2026, 10, 28, 9, 0));
    render(<ParcelCard parcel={labelOnly} variant="hero" onOpen={vi.fn()} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    expect(card.querySelector('.parcel-card__eta')).toBeNull();
    expect(card).not.toHaveTextContent(/today|expected/);
  });
});

describe('last scan feature', () => {
  const moving: ParcelWithEvents = { ...labelOnly, events: [...labelOnly.events,
    { id: 'located', parcelId: 'parcel', stage: 'in_transit', description: 'Scan', location: 'Melbourne, AU', occurredAt: new Date(2026, 10, 27, 9, 0).toISOString() },
    { id: 'unlocated', parcelId: 'parcel', stage: 'in_transit', description: 'Scan', occurredAt: new Date(2026, 10, 27, 10, 0).toISOString() },
  ] };

  afterEach(() => vi.unstubAllGlobals());

  it('is hidden by default', () => {
    render(<ParcelCard parcel={moving} onOpen={vi.fn()} />);
    expect(screen.queryByText(/Last scan:/)).toBeNull();
  });

  it.each(['regular', 'hero'] as const)('shows the last known location on a %s card', async variant => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ lastScanLocation: true, lastScanTime: false }))));
    render(<InstanceFeaturesProvider enabled><ParcelCard parcel={moving} variant={variant} onOpen={vi.fn()} /></InstanceFeaturesProvider>);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    await waitFor(() => expect(card).toHaveAccessibleName(/Last scan: Melbourne/));
    expect(card.querySelector('.parcel-card__last-scan')).toHaveTextContent(/Melbourne/);
    expect(card.querySelector('.parcel-card__last-scan')).not.toHaveTextContent(/09:00/);
  });

  it('shows the time of the located scan rather than the newer unlocated scan', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ lastScanLocation: true, lastScanTime: true }))));
    render(<InstanceFeaturesProvider enabled><ParcelCard parcel={moving} onOpen={vi.fn()} /></InstanceFeaturesProvider>);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    await waitFor(() => expect(card.querySelector('.parcel-card__last-scan')).toHaveTextContent(/Melbourne.*(?:09:00|9:00)/));
    expect(card.querySelector('.parcel-card__last-scan')).not.toHaveTextContent(/10:00/);
  });

  it('does not display a location when the carrier has not reported one', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ lastScanLocation: true, lastScanTime: true })));
    vi.stubGlobal('fetch', fetcher);
    render(<InstanceFeaturesProvider enabled><ParcelCard parcel={labelOnly} onOpen={vi.fn()} /></InstanceFeaturesProvider>);
    await waitFor(() => expect(fetcher).toHaveBeenCalledWith('/api/instance/features', expect.anything()));
    expect(screen.queryByText(/Last scan:/)).toBeNull();
  });
});
