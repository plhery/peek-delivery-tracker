import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { resetShopShown } from '../lib/shopShown';
import type { ParcelWithEvents } from '../types';
import { ParcelCard } from './ParcelCard';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));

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
  it('gives no day while the carrier has only the label, whose day often doesn’t hold', () => {
    render(<ParcelCard parcel={labelOnly} onOpen={vi.fn()} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    expect(card.querySelector('.parcel-card__eta')).toBeNull();
    expect(card).not.toHaveTextContent(/today|expected|Planzer says/);
    expect(card).not.toHaveAccessibleName(/today|expected/);
  });

  it('gives the stage alone on Next up', () => {
    render(<ParcelCard parcel={labelOnly} variant="hero" onOpen={vi.fn()} />);
    const summary = screen.getByRole('button', { name: /Winter coat/ }).querySelector('.parcel-card__summary');
    expect(summary?.querySelector('.parcel-card__eta')).toBeNull();
    expect(summary?.querySelector('.parcel-card__state')).toHaveTextContent('Label created');
    expect(summary).not.toHaveTextContent(/today/);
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

describe('a card’s shop', () => {
  beforeEach(() => { resetShopShown(); vi.mocked(trackAction).mockClear(); });

  it('says the shop it was bought from under its name, and counts it shown once and opened', () => {
    const onOpen = vi.fn();
    const { rerender } = render(<ParcelCard parcel={{ ...labelOnly, fromShop: { id: 'temu', name: 'Temu' } }} onOpen={onOpen} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    expect(card).toHaveTextContent('From Temu');
    expect(card).toHaveAccessibleName(/From Temu/);
    rerender(<ParcelCard parcel={{ ...labelOnly, fromShop: { id: 'temu', name: 'Temu' } }} onOpen={onOpen} />);
    expect(vi.mocked(trackAction).mock.calls).toEqual([['shop-line-shown', undefined, undefined, 'temu']]);
    card.click();
    expect(vi.mocked(trackAction)).toHaveBeenLastCalledWith('shop-line-open', undefined, undefined, 'temu');
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('says nothing more when its name already says the shop, or it names none', () => {
    render(<ParcelCard parcel={{ ...labelOnly, id: 'named', label: 'Amazon order', fromShop: { id: 'amazon', name: 'Amazon' } }} onOpen={vi.fn()} />);
    render(<ParcelCard parcel={{ ...labelOnly, id: 'plain' }} onOpen={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Amazon order/ })).not.toHaveTextContent('From Amazon');
    expect(screen.getByRole('button', { name: /Winter coat/ })).not.toHaveTextContent(/From/);
    expect(trackAction).not.toHaveBeenCalled();
  });

  it('names a shop Peek doesn’t know, counted as another', () => {
    render(<ParcelCard parcel={{ ...labelOnly, fromShop: { id: null, name: 'Corner Shop' } }} onOpen={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Winter coat/ })).toHaveTextContent('From Corner Shop');
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('shop-line-shown', undefined, undefined, 'other');
  });
});
