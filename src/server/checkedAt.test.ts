import { describe, expect, it } from 'vitest';
import { checkedAt } from './checkedAt';
import { withEventPlaces } from './eventPlaces';

const routed = (lastSuccessAt: unknown) => ({ carrier_data: { routing: { last_success_at: lastSuccessAt } } });

describe('when Peek last heard from the carrier', () => {
  it('is the last check a source answered, not a later one no source answered', () => {
    expect(checkedAt({ last_synced_at: '2026-11-20T14:00:00Z', ...routed('2026-11-20T08:00:00Z') })).toBe('2026-11-20T08:00:00Z');
  });

  it('is the last check when the routing state records no answer', () => {
    expect(checkedAt({ last_synced_at: '2026-11-20T14:00:00Z' })).toBe('2026-11-20T14:00:00Z');
    expect(checkedAt({ last_synced_at: '2026-11-20T14:00:00Z', carrier_data: { routing: {} } })).toBe('2026-11-20T14:00:00Z');
    expect(checkedAt({ last_synced_at: '2026-11-20T14:00:00Z', ...routed('not a time') })).toBe('2026-11-20T14:00:00Z');
  });

  it('is the last answer that only lists the parcel, when it came after the last one with scans', () => {
    const row = (listedAt: unknown, lastSuccessAt?: string) => ({ last_synced_at: '2026-11-20T14:00:00Z',
      carrier_data: { routing: { listed_at: listedAt, last_success_at: lastSuccessAt } } });
    expect(checkedAt(row('2026-11-20T11:00:00Z', '2026-11-12T08:00:00Z'))).toBe('2026-11-20T11:00:00Z');
    expect(checkedAt(row('2026-11-12T08:00:00Z', '2026-11-20T11:00:00Z'))).toBe('2026-11-20T11:00:00Z');
    expect(checkedAt(row('2026-11-20T11:00:00Z'))).toBe('2026-11-20T11:00:00Z');
    expect(checkedAt(row('not a time', '2026-11-12T08:00:00Z'))).toBe('2026-11-12T08:00:00Z');
  });

  it('is never later than the last check, and none while the parcel waits for one', () => {
    expect(checkedAt({ last_synced_at: '2026-11-20T14:00:00Z', ...routed('2026-11-20T14:00:00.250Z') })).toBe('2026-11-20T14:00:00Z');
    expect(checkedAt({ last_synced_at: null, ...routed('2026-11-20T08:00:00Z') })).toBeNull();
  });

  it('is served beside the last check, which keeps its meaning', () => {
    const served = withEventPlaces({ id: 'parcel-1', carrier: 'dhl', last_synced_at: '2026-11-20T14:00:00Z', ...routed('2026-11-20T08:00:00Z') },
      { peekAi: false });
    expect(served).toMatchObject({ last_synced_at: '2026-11-20T14:00:00Z', checked_at: '2026-11-20T08:00:00Z' });
    expect(withEventPlaces({ id: 'parcel-2', carrier: 'dhl', last_synced_at: null }, { peekAi: false })).not.toHaveProperty('checked_at');
  });
});
