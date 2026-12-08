import { describe, expect, it } from 'vitest';
import type { TrackingEvent } from '../types';
import { lastLocatedScan } from './lastScanLocation';

function scan(id: string, day: number, extra: Partial<TrackingEvent> = {}): TrackingEvent {
  return { id, parcelId: 'test-parcel', stage: 'in_transit', description: 'Scan', occurredAt: new Date(2026, 0, day).toISOString(), ...extra };
}

describe('last known scan', () => {
  it('finds the latest located scan even when a newer scan has no place', () => {
    const latest = scan('located', 2, { location: 'Melbourne, AU' });
    expect(lastLocatedScan([scan('new', 3), scan('old', 1, { location: 'Sydney, AU' }), latest])).toBe(latest);
  });
  it('ignores labels, app-only updates, folded copies and blank locations', () => {
    const actual = scan('actual', 1, { location: 'Hobart, AU' });
    expect(lastLocatedScan([actual, scan('label', 2, { stage: 'registered', location: 'Sydney' }),
      scan('pending', 3, { stage: 'pending', location: 'Sydney' }), scan('observed', 4, { observed: true, location: 'Sydney' }),
      scan('relay', 5, { relayOf: 'actual', location: 'Sydney' }), scan('blank', 6, { location: '   ' })])).toBe(actual);
  });
  it('returns no scan when no valid location is known', () => {
    expect(lastLocatedScan([scan('empty', 1), scan('invalid', 2, { location: 'Sydney', occurredAt: 'bad' })])).toBeUndefined();
  });
});
