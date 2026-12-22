import { describe, expect, it } from 'vitest';
import { COLLECT_BY, lastDayKept, lastDayToCollect, shownLastDay } from './collectBy';
import { withEventPlaces } from './eventPlaces';
import type { JsonObject } from './types';

const ZONE = 'Europe/Zurich';

describe('the last day to collect a parcel', () => {
  it('is the day the carrier states', () => {
    expect(lastDayToCollect('2026-12-28', ZONE)).toBe('2026-12-28');
    expect(lastDayToCollect(' 2026-12-28 ', ZONE)).toBe('2026-12-28');
  });

  it('is the day of a moment, on the offset it states, or on the carrier\'s clock for one in UTC', () => {
    expect(lastDayToCollect('2026-12-28T20:00:00+01:00', ZONE)).toBe('2026-12-28');
    expect(lastDayToCollect('2026-12-28T23:59:59-05:00', ZONE)).toBe('2026-12-28');
    expect(lastDayToCollect('2026-12-28T19:00:00Z', ZONE)).toBe('2026-12-28');
    expect(lastDayToCollect('2026-12-28T22:59:59Z', ZONE)).toBe('2026-12-28');
  });

  it('is the day before a moment at midnight or in the night', () => {
    expect(lastDayToCollect('2026-12-29T00:00:00+01:00', ZONE)).toBe('2026-12-28');
    expect(lastDayToCollect('2026-12-28T23:00:00Z', ZONE)).toBe('2026-12-28');
    expect(lastDayToCollect('2026-12-29T03:00:00+01:00', ZONE)).toBe('2026-12-28');
    expect(lastDayToCollect('2026-12-29T07:00:00+01:00', ZONE)).toBe('2026-12-29');
  });

  it('is unknown for anything else', () => {
    for (const value of [null, undefined, '', 'soon', '28.12.2026', '2026-12-28 ', '2026-13-45T10:00:00Z', 20261228]) {
      expect(lastDayToCollect(value, ZONE)).toBe(value === '2026-12-28 ' ? '2026-12-28' : null);
    }
  });
});

describe('the last day saved with a check', () => {
  const saved = { carrier: 'postnord', current_stage: 'ready_for_pickup', carrier_data: { [COLLECT_BY]: '2026-12-28' } };
  const kept = (data: JsonObject, stage: string, parcel: JsonObject = saved, carrier = 'postnord') => lastDayKept(parcel, data, stage, carrier, ZONE);

  it('is the one the answer names while the parcel waits, a later one too', () => {
    expect(kept({ pickup_deadline: '2026-12-30' }, 'ready_for_pickup')).toBe('2026-12-30');
    expect(kept({ pickup_deadline: '2026-12-30' }, 'ready_for_pickup', { carrier: 'postnord' })).toBe('2026-12-30');
  });

  it('is gone once the carrier waits without naming one', () => {
    expect(kept({}, 'ready_for_pickup')).toBeNull();
    expect(kept({}, 'ready_for_pickup', { ...saved, current_stage: 'in_transit' })).toBeNull();
  });

  it('stays while a universal provider answers for the carrier in the same wait', () => {
    expect(kept({ tracking_provider: 'parcelsapp' }, 'ready_for_pickup')).toBe('2026-12-28');
    expect(kept({ tracking_provider: 'parcelsapp' }, 'ready_for_pickup', { ...saved, current_stage: 'in_transit' })).toBeNull();
  });

  it('stays once the parcel left the point, collected or on its way back', () => {
    for (const stage of ['delivered', 'exception', 'in_transit', 'returned']) expect(kept({}, stage), stage).toBe('2026-12-28');
    expect(kept({}, 'returned', { ...saved, current_stage: 'exception' })).toBe('2026-12-28');
    // The deadline an answer still names after the wait is not read again.
    expect(kept({ pickup_deadline: '2027-01-04' }, 'delivered')).toBe('2026-12-28');
    expect(kept({ pickup_deadline: '2027-01-04' }, 'in_transit', { carrier: 'postnord', current_stage: 'accepted' })).toBeNull();
  });

  it('does not follow the parcel to another carrier', () => {
    expect(kept({ tracking_provider: 'parcelsapp' }, 'ready_for_pickup', saved, 'dhl')).toBeNull();
    expect(kept({ active_tracking_carrier: 'dhl' }, 'delivered')).toBeNull();
  });
});

describe('pickup_deadline', () => {
  const now = Date.now();
  const at = (days: number) => new Date(now + days * 86_400_000);
  const day = (days: number) => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(at(days));
  const scan = (stage: string, occurredAt: Date) => ({
    id: `e-${stage}`, package_id: 'p1', stage, description: stage, location: null, occurred_at: occurredAt.toISOString(), provider_event_id: `swiss-post:${stage}`,
  });
  const row = (carrierData: JsonObject, fields: JsonObject = {}): JsonObject => ({
    id: 'p1', carrier: 'swiss-post', tracking_number: 'TEST00000001', expected_delivery: null, archived_at: null,
    carrier_data: carrierData, tracking_events: [scan('in_transit', at(-2)), scan('ready_for_pickup', at(-1))], ...fields,
  });

  it('is served while the parcel waits, up to that day, and never as the carrier wrote it', () => {
    const served = withEventPlaces(row({ [COLLECT_BY]: day(3), pickup_deadline: `${day(3)}T20:00:00+01:00` }));
    expect(served.pickup_deadline).toBe(day(3));
    expect(served.carrier_data).not.toHaveProperty(COLLECT_BY);
    expect(served.carrier_data).not.toHaveProperty('pickup_deadline');
    expect(withEventPlaces(row({ [COLLECT_BY]: day(0) })).pickup_deadline).toBe(day(0));
    expect(withEventPlaces(row({ [COLLECT_BY]: day(-1) }))).not.toHaveProperty('pickup_deadline');
    expect(withEventPlaces(row({}))).not.toHaveProperty('pickup_deadline');
  });

  it('is not served once the parcel was collected, moved on or was archived', () => {
    const data = { [COLLECT_BY]: day(3) };
    for (const stage of ['delivered', 'returned', 'in_transit']) {
      expect(withEventPlaces(row(data, { tracking_events: [scan('ready_for_pickup', at(-1)), scan(stage, at(-0.1))] }))).not.toHaveProperty('pickup_deadline');
    }
    expect(withEventPlaces(row(data, { archived_at: at(-0.1).toISOString() }))).not.toHaveProperty('pickup_deadline');
  });

  it('ends at the moment the carrier states on its last day', () => {
    const data = { [COLLECT_BY]: '2026-12-28', pickup_deadline: '2026-12-28T20:00:00+01:00' };
    const parcel = row(data, { tracking_events: [scan('ready_for_pickup', new Date('2026-12-21T09:00:00Z'))] });
    expect(shownLastDay(parcel, parcel, '2026-12-28', Date.parse('2026-12-28T18:59:00Z'))).toBe('2026-12-28');
    expect(shownLastDay(parcel, parcel, '2026-12-28', Date.parse('2026-12-28T19:01:00Z'))).toBeNull();
    expect(shownLastDay(parcel, parcel, '2026-12-29', Date.parse('2026-12-28T18:59:00Z'))).toBeNull();
  });
});
