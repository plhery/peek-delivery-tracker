import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('./observability', async (original) => ({
  ...await original<typeof import('./observability')>(), captureOperationalError: vi.fn(),
}));
vi.mock('./metrics', async (original) => ({
  ...await original<typeof import('./metrics')>(), recordPeekAiServed: vi.fn(),
}));

import { withEventPlaces } from './eventPlaces';
import { recordPeekAiServed } from './metrics';
import { shownParcel } from './parcelFeedback';
import { captureOperationalError } from './observability';
import {
  closedDays, keepPeekAiModel, peekAiBlob, peekAiBlobFrom, peekAiCall, peekAiFor, peekAiOffered, setPeekAiBlob, setPeekAiCallRecord, shortestRange, shownEstimate,
  type PeekAiBlob, type PeekAiHourly,
} from './peekAi';
import type { PeekAiTree } from './peekAiModel';
import type { JsonObject } from './types';

const logit = (p: number) => Math.log(p / (1 - p));

/** One tree whose chance of arrival within h delivery days is F[h], whatever the scans tell. */
function curve(F: readonly number[]): PeekAiTree {
  const last = F.length - 1;
  const tree = { f: [] as number[], t: [] as number[], d: [] as number[], m: [] as number[], l: [] as number[], r: [] as number[], v: F.map(logit) };
  for (let i = 0; i < last; i++) {
    tree.f.push(0); tree.t.push(i + 0.5); tree.d.push(1); tree.m.push(0); tree.l.push(~i); tree.r.push(i + 1 < last ? i + 1 : ~last);
  }
  return tree;
}

let versions = 0;
/** A synthetic Peek AI: its rules as trained, with a model that gives every parcel the chances F. */
function blob(F: readonly number[] = [0.1, 0.85, 0.95, 0.99]): PeekAiBlob {
  return {
    version: `test-${++versions}`, trainedThrough: '2026-11-19', parcels: 1000,
    deliveryDays: { 'swiss-post': [0, 1, 2, 3, 4, 5], dpd: [0, 1, 2, 3, 4] }, homeCountries: { 'swiss-post': ['CH'], dpd: ['DE'] },
    offsets: { CH: 1, US: -6 }, defaultOffset: 1,
    notToday: { default: { from: 14, sure: { 14: 0.84, 15: 0.875, 16: 0.915, 19: 1 }, parcels: { 14: 90, 15: 89, 16: 86, 19: 84 } }, gofo: { from: null } },
    byTime: {
      'swiss-post': { by: '15:30', startBefore: '10:00', sure: 0.946, days: 300, parcels: 290, shares: [0.02, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.95, 0.97, 0.98, 0.99, 1, 1] },
    },
    lateOut: { default: { from: 20, sure: 0.885, parcels: 508 } },
    ofdUnreliable: ['china-post'],
    claims: { tau: 0.8, byDayWidth: 2, weekTau: 0.8, soonerLead: 2, soonerTau: 0.8, recentCheckHours: 3 },
    sure: { today_or_tomorrow: 0.89, by_day: 0.85, this_week: 0.91, by_end_of_next_week: 0.91, sooner: 0.88, missed_date: 0.89 },
    model: { horizon: F.length - 1, features: ['h'], categories: {}, targetEncoding: { prior: [3, 0.3], k: 8, cap: 12, keys: {} }, trees: [curve(F)] },
  };
}

/**
 * A synthetic Peek AI trained on the hour: the same model, read at the current hour, with its calls by lane, its
 * out-for-delivery hours, the chances from which it names its likeliest day, and the carriers it stays quiet for.
 */
function hourly(F: readonly number[] = [0.1, 0.86, 0.95, 0.99], parts: Partial<PeekAiHourly> = {}): PeekAiBlob {
  return {
    ...blob(F),
    model: {
      horizon: F.length - 1, features: ['h'], categories: {}, trees: [curve(F)],
      encodings: { ks: { horizons: [0, 1], prior: [0.1, 0.4], keys: { 'swiss-post|d:in_transit': [0.2, 0.7, 3.1] } } },
    },
    hourly: {
      out: {
        default: { hours: { 21: { notToday: true, sure: 0.86, parcels: 300 } } },
        'swiss-post': { hours: { 10: { by: '15:30', sure: 0.9, parcels: 120 } }, shares: [0.02, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.95, 0.97, 0.98, 0.99, 1, 1] },
        dpd: { hours: { 10: { by: '16:00', sure: 0.9, parcels: 80 } } },
      },
      claims: {
        default: { soon: [0.85, 0.9], day: [0.9, 0.86], week: [0.9, 0.87] },
        domestic: { soon: [0.8, 0.91], day: [0.85, 0.88], week: [0.85, 0.87] },
      },
      dayAhead: 6, likely: [[0.25, 0.25], [0.4, 0.45], [0.6, 0.7]], quiet: { noDate: ['dpd'], sooner: ['dpd'] },
      ...parts,
    },
  };
}

const scan = (stage: string, occurred_at: string, fields: JsonObject = {}): JsonObject => ({
  id: `e-${stage}-${occurred_at}`, package_id: 'p1', stage, description: stage, location: null, occurred_at, stored_at: occurred_at,
  provider_event_id: `swiss-post:${stage}:${occurred_at}`, ...fields,
});
const ACCEPTED = scan('accepted', '2026-11-18T09:00:00Z');
const IN_TRANSIT = scan('in_transit', '2026-11-19T18:00:00Z');

/** A Swiss Post parcel on Zurich's clock, checked at 15:00 on Friday 20 November. */
function row(fields: JsonObject = {}, events: JsonObject[] = [ACCEPTED, IN_TRANSIT]): JsonObject {
  return {
    id: 'p1', carrier: 'swiss-post', tracking_number: 'TEST00000001', expected_delivery: null, archived_at: null,
    last_synced_at: '2026-11-20T14:00:00Z', carrier_data: { timezone: 'Europe/Zurich' }, tracking_events: events, ...fields,
  };
}
const ai = (parcel: JsonObject, now: string, model: PeekAiBlob | null = blob()) => peekAiFor(parcel, parcel, new Date(now), model);

afterEach(() => {
  setPeekAiBlob(null);
  setPeekAiCallRecord('missed_date', null);
  vi.useRealTimers();
  vi.mocked(captureOperationalError).mockClear();
});

describe('the carrier says today', () => {
  it('says not today once nothing has gone out for delivery in the afternoon, a check having just looked', () => {
    const today = row({ expected_delivery: '2026-11-20' });
    expect(ai(today, '2026-11-20T14:30:00Z')).toEqual({
      says: 'not_today', why: 'no_out_for_delivery', carrier_day: '2026-11-20', sure: 0.875, parcels_about: 'dozens', ends_at: '2026-11-21T00:00:00+01:00',
    });
    // Late in the evening: right every time it said so, shown as at most 95 in 100.
    expect(ai(row({ expected_delivery: '2026-11-20', last_synced_at: '2026-11-20T19:00:00Z' }), '2026-11-20T19:30:00Z')?.sure).toBe(0.95);
    // Too early, or no recent check.
    expect(ai(today, '2026-11-20T12:30:00Z')).toBeNull();
    expect(ai(row({ expected_delivery: '2026-11-20', last_synced_at: '2026-11-20T10:00:00Z' }), '2026-11-20T14:30:00Z')).toBeNull();
    // A recent check no source answered is no look: the carrier last answered in the morning.
    expect(ai(row({ expected_delivery: '2026-11-20', carrier_data: { timezone: 'Europe/Zurich', routing: { last_success_at: '2026-11-20T10:00:00Z' } } }),
      '2026-11-20T14:30:00Z')).toBeNull();
    expect(ai(row({ expected_delivery: '2026-11-20', carrier_data: { timezone: 'Europe/Zurich', routing: { last_success_at: '2026-11-20T13:55:00Z' } } }),
      '2026-11-20T14:30:00Z')).toMatchObject({ says: 'not_today', why: 'no_out_for_delivery' });
    // A carrier for which it never held.
    expect(ai(row({ carrier: 'gofo', expected_delivery: '2026-11-20' }), '2026-11-20T14:30:00Z')).toBeNull();
  });

  it('says nothing while a slot the carrier names for today is still open', () => {
    const slot = (expected_delivery: string) => ai(row({ expected_delivery, last_synced_at: '2026-11-20T18:00:00Z' }), '2026-11-20T18:30:00Z');
    expect(slot('2026-11-20 19:00-21:00')).toBeNull();
    expect(slot('2026-11-20T21:00:00+01:00')).toBeNull();
    // Once it has passed, the hint holds again.
    expect(slot('2026-11-20 16:00-18:00')).toMatchObject({ says: 'not_today', why: 'no_out_for_delivery' });
  });

  it("counts the hours on the destination's clock when no scan or carrier names a zone", () => {
    // 15:30 in the United States' middle: 22:30 in Zurich would be "19:00 and after".
    const american = row({ expected_delivery: '2026-11-20', last_synced_at: '2026-11-20T21:00:00Z', carrier_data: { destination_country: 'US' } });
    expect(ai(american, '2026-11-20T21:30:00Z')?.sure).toBe(0.875);
  });
});

describe('out for delivery', () => {
  const OUT = scan('out_for_delivery', '2026-11-20T07:10:00Z');
  const out = (fields: JsonObject = {}) => row(fields, [ACCEPTED, IN_TRANSIT, OUT]);

  it("says by the hour the carrier's deliveries mostly come by, with the share of each hour", () => {
    const said = ai(out(), '2026-11-20T09:00:00Z')!;
    expect(said).toMatchObject({
      says: 'by_time', why: 'out_for_delivery', time: '15:30', start_before: '10:00', sure: 0.946, parcels_about: 'hundreds',
      out_since: '2026-11-20T08:10:00+01:00', ends_at: '2026-11-20T15:30:00+01:00',
    });
    expect(said.hours).toHaveLength(13);
    expect(said.hours![0]).toEqual({ time: '08:00', share: 0.1 });
    expect(said.hours!.at(-1)).toEqual({ time: '20:00', share: 0 });
  });

  it('says nothing once the hour has passed, when the carrier names its own hour, or for a carrier whose rounds seldom end in a delivery', () => {
    expect(ai(out(), '2026-11-20T14:45:00Z')).toBeNull();
    expect(ai(out({ expected_delivery: '2026-11-20T13:00:00+01:00' }), '2026-11-20T09:00:00Z')).toBeNull();
    expect(ai(out({ carrier: 'china-post' }), '2026-11-20T09:00:00Z')).toBeNull();
    // Out after the hour: no hour to say.
    expect(ai(row({}, [ACCEPTED, scan('out_for_delivery', '2026-11-20T14:40:00Z')]), '2026-11-20T14:50:00Z')).toBeNull();
  });

  it('names no hour for a round that left at or after the time the hour holds for: later rounds end later', () => {
    const leftAt = (occurred: string, model = blob()) => ai(row({}, [ACCEPTED, IN_TRANSIT, scan('out_for_delivery', occurred)]), '2026-11-20T10:00:00Z', model);
    expect(leftAt('2026-11-20T08:55:00Z')).toMatchObject({ says: 'by_time', time: '15:30', start_before: '10:00' });
    expect(leftAt('2026-11-20T09:00:00Z')).toBeNull();
    expect(leftAt('2026-11-20T09:40:00Z')).toBeNull();
    // A model trained before the rounds' start was looked at: every round that left before the hour.
    const unbounded = blob();
    unbounded.byTime['swiss-post'] = { by: '15:30', sure: 0.946, days: 300, shares: unbounded.byTime['swiss-post']!.shares };
    const said = leftAt('2026-11-20T09:40:00Z', unbounded);
    expect(said).toMatchObject({ says: 'by_time', time: '15:30' });
    expect(said).not.toHaveProperty('start_before');
    expect(said).not.toHaveProperty('parcels_about');
  });

  it('names no hour for a parcel the carrier sent out on a day with no time, which may have left after it', () => {
    // Stored at the start of its day, or a second after the scan before it that day.
    const dayOnly = (occurred: string) => scan('out_for_delivery', occurred, { time: '2026-11-20' });
    expect(ai(row({}, [ACCEPTED, IN_TRANSIT, dayOnly('2026-11-19T23:00:00Z')]), '2026-11-20T09:00:00Z')).toBeNull();
    const sorted = scan('in_transit', '2026-11-20T05:30:00Z');
    expect(ai(row({}, [ACCEPTED, sorted, dayOnly('2026-11-20T05:30:01Z')]), '2026-11-20T09:00:00Z')).toBeNull();
    // Still out late in the evening, it says not today all the same.
    expect(ai(row({}, [ACCEPTED, IN_TRANSIT, dayOnly('2026-11-19T23:00:00Z')]), '2026-11-20T19:15:00Z')).toMatchObject({ says: 'not_today', why: 'late_out' });
  });

  it('says not today when still out late in the evening', () => {
    expect(ai(out(), '2026-11-20T19:15:00Z')).toEqual({
      says: 'not_today', why: 'late_out', sure: 0.885, parcels_about: 'hundreds', out_since: '2026-11-20T08:10:00+01:00', ends_at: '2026-11-21T00:00:00+01:00',
    });
    // Not inside the carrier's own slot, and again once it has passed.
    expect(ai(out({ expected_delivery: '2026-11-20 19:00-21:00' }), '2026-11-20T19:15:00Z')).toBeNull();
    expect(ai(out({ expected_delivery: '2026-11-20 17:00-19:00' }), '2026-11-20T19:15:00Z')).toMatchObject({ why: 'late_out' });
  });

  it('says about how many parcels a call stands on, never how many: none under two dozen', () => {
    const about = (parcels: number) => {
      const model = blob();
      model.lateOut.default = { from: 20, sure: 0.885, parcels };
      const said = ai(out(), '2026-11-20T19:15:00Z', model);
      expect(said).not.toHaveProperty('parcels');
      return said?.parcels_about ?? null;
    };
    expect([23, 24, 99, 100, 999, 1_000, 40_000].map(about)).toEqual([null, 'dozens', 'dozens', 'hundreds', 'hundreds', 'thousands', 'thousands']);
  });
});

describe("the carrier's day has passed", () => {
  const missed = (fields: JsonObject = {}) => row({ expected_delivery: '2026-11-19', ...fields }, [ACCEPTED, scan('in_transit', '2026-11-20T06:00:00Z')]);

  it('says today or tomorrow when a scan came since, by the next day the carrier delivers on, until that day ends', () => {
    setPeekAiCallRecord('missed_date', { cases: 40, right: 35 });
    expect(ai(missed(), '2026-11-20T14:30:00Z')).toEqual({
      says: 'today_or_tomorrow', why: 'missed_date', day: '2026-11-21', carrier_day: '2026-11-19', sure: 0.87, ends_at: '2026-11-21T00:00:00+01:00',
    });
    // DPD does not deliver on Saturdays.
    expect(ai(missed({ carrier: 'dpd' }), '2026-11-20T14:30:00Z')).toMatchObject({ says: 'by_day', day: '2026-11-23', ends_at: '2026-11-21T00:00:00+01:00' });
  });

  it('says nothing without a scan in the day since, or once the day is further back', () => {
    setPeekAiCallRecord('missed_date', { cases: 40, right: 35 });
    expect(ai(row({ expected_delivery: '2026-11-19' }), '2026-11-20T20:30:00Z')).toBeNull();
    expect(ai(missed({ expected_delivery: '2026-11-17' }), '2026-11-20T14:30:00Z')).toBeNull();
  });

  it("waits until 30 of the server's own cases are known and it was right on 7 in 10 of them", () => {
    const now = '2026-11-20T14:30:00Z';
    // The model's own figure is not enough: the training measured it on a wider set of parcels.
    expect(ai(missed(), now)).toBeNull();
    setPeekAiCallRecord('missed_date', { cases: 29, right: 29 });
    expect(ai(missed(), now)).toBeNull();
    setPeekAiCallRecord('missed_date', { cases: 30, right: 20 });
    expect(ai(missed(), now)).toBeNull();
    setPeekAiCallRecord('missed_date', { cases: 30, right: 21 });
    expect(ai(missed(), now)).toMatchObject({ why: 'missed_date', sure: 0.7 });
    setPeekAiCallRecord('missed_date', { cases: 30, right: 30 });
    expect(ai(missed(), now)).toMatchObject({ sure: 0.95 });
  });

  it('notes each case once, with the end of the day it names, whether or not it is said, and again when storing it failed', async () => {
    const notePeekAiCase = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue(undefined);
    const stop = keepPeekAiModel({ latestPeekAiModelVersion: vi.fn().mockResolvedValue(null), peekAiModel: vi.fn(), notePeekAiCase });
    const first = { package_id: 'noted-1', why: 'missed_date', carrier_day: '2026-11-19', holds_until: '2026-11-22T00:00:00+01:00' };
    ai(missed({ id: 'noted-1' }), '2026-11-20T14:30:00Z');
    await vi.waitFor(() => expect(notePeekAiCase).toHaveBeenCalledTimes(1));
    ai(missed({ id: 'noted-1' }), '2026-11-20T15:30:00Z');
    ai(missed({ id: 'noted-1' }), '2026-11-20T16:30:00Z');
    ai(missed({ id: 'noted-2', carrier: 'dpd' }), '2026-11-20T14:30:00Z');
    expect(notePeekAiCase.mock.calls).toEqual([[first], [first], [{ ...first, package_id: 'noted-2', holds_until: '2026-11-24T00:00:00+01:00' }]]);
    // Not for a call it would not make.
    ai(missed({ id: 'noted-3', expected_delivery: '2026-11-17' }), '2026-11-20T14:30:00Z');
    expect(notePeekAiCase).toHaveBeenCalledTimes(3);
    stop();
    ai(missed({ id: 'noted-4' }), '2026-11-20T14:30:00Z');
    expect(notePeekAiCase).toHaveBeenCalledTimes(3);
  });
});

describe('the model', () => {
  it('names a day when the carrier gives none, from the latest morning or afternoon it was trained at', () => {
    const said = ai(row(), '2026-11-20T14:30:00Z');
    expect(said).toEqual({
      says: 'today_or_tomorrow', why: 'no_date', day: '2026-11-21', sure: 0.89, parcels_about: 'thousands', last: { kind: 'scan', at: '2026-11-19T19:00:00+01:00' },
      days: [{ day: '2026-11-20', p: 0.1 }, { day: '2026-11-21', p: 0.75 }, { day: '2026-11-23', p: 0.1 }, { day: '2026-11-24', p: 0.04 }],
      ends_at: '2026-11-22T00:00:00+01:00',
    });
    expect(ai(row({ carrier: 'dpd' }), '2026-11-20T14:30:00Z')).toMatchObject({ says: 'by_day', day: '2026-11-23', sure: 0.85 });
  });

  it('says this week, or by the end of next week, when no shorter run of days is likely enough', () => {
    const tuesday = (F: number[]) => ai(row({ last_synced_at: '2026-11-17T08:30:00Z' }, [scan('accepted', '2026-11-16T09:00:00Z'),
      scan('in_transit', '2026-11-16T18:00:00Z')]), '2026-11-17T09:00:00Z', blob(F));
    expect(tuesday([0.15, 0.3, 0.45, 0.6, 0.88, 0.93, 0.96, 0.99])).toMatchObject({ says: 'this_week', day: '2026-11-22', sure: 0.91 });
    expect(tuesday([0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 0.9, 0.95, 0.97, 0.98]))
      .toMatchObject({ says: 'by_end_of_next_week', day: '2026-11-29', sure: 0.91 });
    expect(tuesday([0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.65, 0.7, 0.75])).toBeNull();
  });

  it("says maybe sooner when parcels like it usually come well before the carrier's day", () => {
    const later = (expected_delivery: string, F: number[]) => ai(row({ expected_delivery }), '2026-11-20T14:30:00Z', blob(F));
    expect(later('2026-11-24', [0.02, 0.85, 0.95, 0.99])).toMatchObject({
      says: 'sooner', why: 'ahead', carrier_day: '2026-11-24', day: '2026-11-21', sure: 0.88, parcels_about: 'thousands', ends_at: '2026-11-24T00:00:00+01:00',
    });
    // Not two days ahead, or not likely enough before it.
    expect(later('2026-11-21', [0.02, 0.85, 0.95, 0.99])).toBeNull();
    expect(later('2026-11-24', [0.02, 0.3, 0.6, 0.99])).toBeNull();
    // The carrier gives a window of days: sooner would only repeat its first.
    const window = row({ expected_delivery: '2026-11-24', carrier_data: { timezone: 'Europe/Zurich', expected_delivery_from: '2026-11-21' } });
    expect(ai(window, '2026-11-20T14:30:00Z', blob([0.02, 0.85, 0.95, 0.99]))).toBeNull();
  });

  it('names no day the carriers of the country the parcel goes to close on, such as Thanksgiving in the US', () => {
    // A DPD parcel on New York's clock, checked on Wednesday 25 November 2026, the day before Thanksgiving.
    const us = (fields: JsonObject = {}, country = 'US', model = blob()) => ai(row({ carrier: 'dpd', last_synced_at: '2026-11-25T19:00:00Z',
      carrier_data: { timezone: 'America/New_York', destination_country: country }, ...fields },
    [scan('accepted', '2026-11-23T14:00:00Z'), scan('in_transit', '2026-11-24T23:00:00Z')]), '2026-11-25T19:30:00Z', model);
    expect(us({}, 'CH')).toMatchObject({ says: 'today_or_tomorrow', day: '2026-11-26' });
    const said = us();
    expect(said).toMatchObject({ says: 'by_day', day: '2026-11-27' });
    expect(said?.days?.map(({ day }) => day)).not.toContain('2026-11-26');
    const sooner = blob([0.02, 0.85, 0.95, 0.99]);
    expect(us({ expected_delivery: '2026-11-30' }, 'CH', sooner)).toMatchObject({ says: 'sooner', carrier_day: '2026-11-30', day: '2026-11-26' });
    expect(us({ expected_delivery: '2026-11-30' }, 'US', sooner)).toMatchObject({ says: 'sooner', carrier_day: '2026-11-30', day: '2026-11-27' });
    // A holiday on a weekend closes the Friday before or the Monday after it.
    expect([...closedDays('US', [2026, 2027])].map((day) => new Date(day * 86_400_000).toISOString().slice(0, 10)).sort()).toEqual([
      '2026-01-01', '2026-05-25', '2026-07-03', '2026-07-04', '2026-09-07', '2026-11-26', '2026-12-25',
      '2027-01-01', '2027-05-31', '2027-07-04', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24', '2027-12-25',
    ]);
    expect(closedDays('JP', [2026]).size).toBe(0);
  });

  it("names no day the country closes on over Christmas or Easter, as the parcel's carrier keeps it", () => {
    // A parcel on Berlin's clock, checked in the afternoon.
    const de = (carrier: string, now: string, country = 'DE') => ai(row({ carrier, last_synced_at: now,
      carrier_data: { timezone: 'Europe/Berlin', destination_country: country } },
    [scan('accepted', new Date(Date.parse(now) - 2 * 86_400_000).toISOString()), scan('in_transit', `${now.slice(0, 10)}T05:00:00Z`)]), now);
    // On Christmas Eve, a Thursday: Christmas and Boxing Day close Germany, a weekend follows.
    expect(de('dpd', '2026-12-24T13:30:00Z', 'JP')).toMatchObject({ says: 'today_or_tomorrow', day: '2026-12-25' });
    expect(de('dpd', '2026-12-24T13:30:00Z')).toMatchObject({ says: 'by_day', day: '2026-12-28' });
    // On Easter Sunday: DPD keeps Easter Monday, Amazon delivers on it. Neither delivers on a Sunday in Germany.
    expect(de('dpd', '2026-04-05T12:30:00Z')).toMatchObject({ says: 'by_day', day: '2026-04-07' });
    expect(de('amazon-logistics', '2026-04-05T12:30:00Z')).toMatchObject({ says: 'by_day', day: '2026-04-06' });
  });

  it('names no closed day while it lasts: neither "today or tomorrow" nor today as the likeliest day', () => {
    // A parcel on Berlin's clock, checked at 09:00, likely the same day: 0.7 of the chance.
    const F = [0.7, 0.95, 0.98, 0.99];
    const at = (now: string, carrier: string, model: PeekAiBlob, country = 'DE') => ai(row({ carrier, last_synced_at: now,
      carrier_data: { timezone: 'Europe/Berlin', destination_country: country } },
    [scan('accepted', new Date(Date.parse(now) - 2 * 86_400_000).toISOString()), scan('in_transit', new Date(Date.parse(now) - 6 * 3_600_000).toISOString())]), now, model);
    const daily = (carrier: string, days: number[], model: PeekAiBlob) => ({ ...model, deliveryDays: { ...model.deliveryDays, [carrier]: days } });
    for (const model of [() => blob(F), () => hourly(F)]) {
      // Christmas Day, a Friday: Boxing Day and the Sunday are closed too.
      expect(at('2026-12-25T08:00:00Z', 'gls', model())).toMatchObject({ says: 'by_day', day: '2026-12-28' });
      expect(at('2026-12-25T08:00:00Z', 'gls', model())?.days?.[0]).toMatchObject({ day: '2026-12-28', p: 0.95 });
      // A Sunday before a working Monday.
      expect(at('2026-11-22T08:00:00Z', 'gls', model())).toMatchObject({ says: 'by_day', day: '2026-11-23' });
      // A normal day, and carriers that deliver on that Sunday or that holiday.
      expect(at('2026-11-24T08:00:00Z', 'gls', model())).toMatchObject({ says: 'today_or_tomorrow', day: '2026-11-25' });
      expect(at('2026-11-22T08:00:00Z', 'ywe', daily('ywe', [0, 1, 2, 3, 4, 5, 6], model()))).toMatchObject({ says: 'today_or_tomorrow', day: '2026-11-23' });
      expect(at('2026-05-14T08:00:00Z', 'gls', model())).toMatchObject({ says: 'by_day', day: '2026-05-15' });
      expect(at('2026-05-14T08:00:00Z', 'amazon-logistics', model())).toMatchObject({ says: 'today_or_tomorrow', day: '2026-05-15' });
    }
    const likely = (now: string, carrier = 'gls', model = hourly(F)) => at(now, carrier, model)?.likely_day;
    expect(likely('2026-12-25T08:00:00Z')).toBe('2026-12-28');
    expect(likely('2026-11-22T08:00:00Z')).toBe('2026-11-23');
    expect(likely('2026-11-24T08:00:00Z')).toBe('2026-11-24');
    expect(likely('2026-11-22T08:00:00Z', 'ywe', daily('ywe', [0, 1, 2, 3, 4, 5, 6], hourly(F)))).toBe('2026-11-22');
  });

  it("names tomorrow alone after a carrier's day that has passed, on a day it doesn't deliver", () => {
    setPeekAiCallRecord('missed_date', { cases: 30, right: 26 });
    const missed = (day: string) => ai(row({ expected_delivery: new Date(Date.parse(`${day}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10),
      last_synced_at: `${day}T08:00:00Z` }, [ACCEPTED, scan('in_transit', `${day}T02:00:00Z`)]), `${day}T08:00:00Z`);
    expect(missed('2026-11-24')).toMatchObject({ says: 'today_or_tomorrow', why: 'missed_date', day: '2026-11-25' });
    expect(missed('2026-11-22')).toMatchObject({ says: 'by_day', why: 'missed_date', day: '2026-11-23' });
  });

  it('reads the holidays of the country the parcel is most likely going to when nothing names it', () => {
    // On Christmas Eve, a Thursday, with no country the parcel goes to: "tomorrow" is a day off in Germany and France.
    const eve = (carrier: string, data: JsonObject, location: string | null = null) => ai(row({ carrier, last_synced_at: '2026-12-24T13:30:00Z',
      carrier_data: { timezone: 'Europe/Berlin', ...data } },
    [scan('accepted', '2026-12-22T13:30:00Z', { location }), scan('in_transit', '2026-12-24T05:00:00Z', { location })]), '2026-12-24T13:30:00Z')?.day;
    const [open, afterwards] = ['2026-12-25', '2026-12-28'];
    // DPD is at home in Germany alone here, and Mondial Relay's countries aren't known.
    expect(eve('dpd', {})).toBe(afterwards);
    expect(eve('dpd', {}, 'Shenzhen, China')).toBe(afterwards);
    expect(eve('mondial-relay', {})).toBe(open);
    expect(eve('mondial-relay', { lookup_country_hint: 'FR' })).toBe('2026-12-26');
    expect(eve('mondial-relay', { lookup_country_hint: 'JP', postcode_country: 'FR' })).toBe('2026-12-26');
    // A scan's place comes before the country it was looked up from: a parcel in China, seen from France, may stay there.
    expect(eve('mondial-relay', { lookup_country_hint: 'FR' }, 'Shenzhen, China')).toBe(open);
    expect(eve('dpd', { destination_country: 'JP' })).toBe(open);
  });

  it('works out each country\'s holidays for the year, Easter\'s with it, and a carrier\'s own', () => {
    const days = (country: string, years: number[], carrier?: string) =>
      [...closedDays(country, years, carrier)].map((day) => new Date(day * 86_400_000).toISOString().slice(0, 10)).sort();
    // Good Friday, Easter Monday, Ascension and Whit Monday move with Easter, 5 April 2026 and 28 March 2027.
    expect(days('DE', [2026, 2027])).toEqual([
      '2026-01-01', '2026-04-03', '2026-04-06', '2026-05-01', '2026-05-14', '2026-05-25', '2026-10-03', '2026-12-25', '2026-12-26',
      '2027-01-01', '2027-03-26', '2027-03-29', '2027-05-01', '2027-05-06', '2027-05-17', '2027-10-03', '2027-12-25', '2027-12-26',
    ]);
    // Greece's follow the Orthodox Easter, 12 April 2026.
    expect(days('GR', [2026])).toEqual(expect.arrayContaining(['2026-02-23', '2026-04-13']));
    expect(days('GR', [2026])).not.toContain('2026-04-06');
    // Poland's Corpus Christi and Christmas Eve; Italy's Saint Francis, a Monday in 2027.
    expect(days('PL', [2026])).toEqual(expect.arrayContaining(['2026-06-04', '2026-12-24']));
    expect(days('IT', [2027])).toContain('2027-10-04');
    // King's Day on a Sunday is kept the Saturday before; Midsummer Eve is the Friday from 19 June.
    expect(days('NL', [2025, 2026])).toEqual(expect.arrayContaining(['2025-04-26', '2026-04-27']));
    expect(days('SE', [2026, 2027])).toEqual(expect.arrayContaining(['2026-06-19', '2027-06-25']));
    // In the UK only Christmas, Boxing and New Year's Day close every carrier; Royal Mail keeps every bank holiday, and
    // the Monday after a Boxing Day on a Saturday, or both weekdays after a Christmas on one.
    expect(days('GB', [2026])).toEqual(['2026-01-01', '2026-12-25', '2026-12-26']);
    expect(days('GB', [2026, 2027], 'royal-mail')).toEqual([
      '2026-01-01', '2026-04-03', '2026-04-06', '2026-05-04', '2026-05-25', '2026-08-31', '2026-12-25', '2026-12-26', '2026-12-28',
      '2027-01-01', '2027-03-26', '2027-03-29', '2027-05-03', '2027-05-31', '2027-08-30', '2027-12-25', '2027-12-26', '2027-12-27', '2027-12-28',
    ]);
    // New Zealand moves a holiday on a weekend to the weekday after it, its second of January too; of the countries
    // fewer parcels go to, Peek knows the days that close them all.
    expect(days('NZ', [2026, 2027])).toEqual(['2026-01-01', '2026-01-02', '2026-12-25', '2026-12-26', '2026-12-28',
      '2027-01-01', '2027-01-02', '2027-01-04', '2027-12-25', '2027-12-26', '2027-12-27', '2027-12-28']);
    expect(days('CZ', [2026])).toEqual(['2026-01-01', '2026-12-25', '2026-12-26']);
    expect(days('CO', [2026])).toEqual(['2026-01-01', '2026-12-25']);
    // A carrier's own days hold only in its country.
    expect(days('DE', [2026], 'royal-mail')).toEqual(days('DE', [2026]));
    // USPS also closes on the other federal holidays, Juneteenth 2027 on the Friday before.
    expect(days('US', [2026, 2027], 'usps')).toEqual(expect.arrayContaining([
      '2026-01-19', '2026-02-16', '2026-06-19', '2026-10-12', '2026-11-11', '2027-06-18',
    ]));
    expect(days('US', [2026])).not.toContain('2026-11-11');
    // Canada Post keeps Easter Monday, Truth and Reconciliation and Remembrance Day besides the couriers' days.
    expect(days('CA', [2026])).toEqual([
      '2026-01-01', '2026-04-03', '2026-05-18', '2026-07-01', '2026-09-07', '2026-10-12', '2026-12-25', '2026-12-26', '2026-12-28',
    ]);
    expect(days('CA', [2026], 'canada-post')).toEqual(expect.arrayContaining(['2026-04-06', '2026-09-30', '2026-11-11']));
    // BRT and Poste Italiane also close on 24 and 31 December, in Italy only.
    for (const carrier of ['brt', 'poste-italiane']) {
      expect(days('IT', [2026], carrier).filter((day) => !days('IT', [2026]).includes(day))).toEqual(['2026-12-24', '2026-12-31']);
      expect(days('FR', [2026], carrier)).toEqual(days('FR', [2026]));
    }
    // Poste Italiane closes on 2 January 2027 as well, a Saturday between two days off; on a weekday it delivers.
    expect(days('IT', [2027], 'poste-italiane')).toContain('2027-01-02');
    expect(days('IT', [2027], 'brt')).not.toContain('2027-01-02');
    expect(days('IT', [2029], 'poste-italiane')).not.toContain('2029-01-02');
    // Réunion keeps France's holidays, and 20 December.
    expect(days('RE', [2026])).toEqual([...days('FR', [2026]), '2026-12-20'].sort());
    // DPD, Swiss Post, which brings GLS's parcels there too, and Quickpac close on 2 January, which most cantons don't keep.
    for (const carrier of ['dpd-ch', 'swiss-post', 'gls-ch', 'quickpac']) {
      expect(days('CH', [2027], carrier).filter((day) => !days('CH', [2027]).includes(day))).toEqual(['2027-01-02']);
    }
    expect(days('CH', [2027], 'planzer')).toEqual(days('CH', [2027]));
    expect(days('DE', [2027], 'swiss-post')).toEqual(days('DE', [2027]));
    // Amazon closes on Christmas Day, and in the US on New Year's Day and Thanksgiving, on no weekday instead.
    expect(days('DE', [2026], 'amazon-order')).toEqual(['2026-12-25']);
    expect(days('US', [2027], 'amazon-shipping')).toEqual(['2027-01-01', '2027-11-25', '2027-12-25']);
  });

  it("places the scans to tell how far the parcel has come, on the clock of the destination it reached", () => {
    const placed = row({ carrier_data: { destination_country: 'CH' } }, [
      scan('accepted', '2026-11-17T09:00:00Z', { location: 'Paris, France' }),
      scan('customs', '2026-11-18T09:00:00Z', { location: 'Basel, Switzerland', description: 'Import customs clearance' }),
      scan('in_transit', '2026-11-19T18:00:00Z', { location: 'Zürich, Switzerland', description: 'Arrived at the delivery depot' }),
    ]);
    expect(ai(placed, '2026-11-20T14:30:00Z')?.last).toEqual({ kind: 'depot', at: '2026-11-19T19:00:00+01:00' });
    const customs = row({ carrier_data: { destination_country: 'CH' } }, [
      scan('accepted', '2026-11-17T09:00:00Z', { location: 'Paris, France' }),
      scan('customs', '2026-11-19T18:00:00Z', { location: 'Basel, Switzerland', description: 'Import customs clearance' }),
    ]);
    expect(ai(customs, '2026-11-20T14:30:00Z')?.last).toEqual({ kind: 'customs', at: '2026-11-19T19:00:00+01:00' });
    const reached = row({ carrier_data: { destination_country: 'CH' } }, [
      scan('accepted', '2026-11-17T09:00:00Z', { location: 'Paris, France' }),
      scan('in_transit', '2026-11-19T18:00:00Z', { location: 'Basel, Switzerland' }),
    ]);
    expect(ai(reached, '2026-11-20T14:30:00Z')?.last).toEqual({ kind: 'country', at: '2026-11-19T19:00:00+01:00', country: 'CH' });
  });

  it("tells a lookup from an account's parcel by its owner, or by what a link's row says of it", () => {
    // A model that gives a lookup good chances from today on, and an account's parcel poor ones.
    const base = blob();
    const split: PeekAiTree = { f: [1], t: [0.5], d: [1], m: [0], l: [~0], r: [~1], v: [logit(0.2), logit(0.97)] };
    const byOwner: PeekAiBlob = { ...base, model: { ...base.model, features: ['h', 'lookup'], trees: [split] } };
    // Each its own parcel: a parcel's chances are kept with its scans.
    const said = (id: string, fields: JsonObject) => ai(row({ id, ...fields }), '2026-11-20T14:30:00Z', byOwner);
    const lookup = said('p-guest', { user_id: null });
    expect(lookup).not.toBeNull();
    expect(said('p-guest-link', { lookup: true })).toEqual(lookup);
    const account = said('p-account', { user_id: 'an-account' });
    expect(said('p-account-link', { lookup: false })).toEqual(account);
    expect(account).not.toEqual(lookup);
  });

  it('reads again what the carrier adds of the parcel with no new scan, such as its weight', () => {
    // A model that gives a light parcel good chances from today on, and a heavy one poor ones.
    const base = blob();
    const split: PeekAiTree = { f: [1], t: [5], d: [1], m: [0], l: [~0], r: [~1], v: [logit(0.97), logit(0.2)] };
    const byWeight: PeekAiBlob = { ...base, model: { ...base.model, features: ['h', 'weight'], trees: [split] } };
    const said = (weight: string) =>
      ai(row({ id: 'p-weighed', carrier_data: { timezone: 'Europe/Zurich', weight_kg: weight } }), '2026-11-20T14:30:00Z', byWeight);
    const heavy = said('12');
    const light = said('1.2');
    expect(light).not.toBeNull();
    expect(light).not.toEqual(heavy);
  });

  it('waits for a check when the last one is more than a day and a half old', () => {
    expect(ai(row({ last_synced_at: '2026-11-18T12:00:00Z' }), '2026-11-20T14:30:00Z')).toBeNull();
  });
});

describe('parcels Peek AI says nothing of', () => {
  it('leaves out a parcel archived, arrived, waiting at a pickup point or returned, and says nothing with no model', () => {
    const now = '2026-11-20T14:30:00Z';
    expect(ai(row(), now, null)).toBeNull();
    expect(ai(row({ archived_at: '2026-11-20T10:00:00Z' }), now)).toBeNull();
    expect(ai(row({ current_stage: 'delivered' }), now)).toBeNull();
    expect(ai(row({}, [ACCEPTED, IN_TRANSIT, scan('delivered', '2026-11-20T10:00:00Z')]), now)).toBeNull();
    expect(ai(row({}, [ACCEPTED, IN_TRANSIT, scan('ready_for_pickup', '2026-11-20T10:00:00Z')]), now)).toBeNull();
    expect(ai(row({}, [ACCEPTED, scan('returned', '2026-11-19T10:00:00Z'), IN_TRANSIT]), now)).toBeNull();
  });

  it('says nothing of a track whose newest moves look generated', () => {
    const now = '2026-11-20T14:30:00Z';
    // Four moves, each to a new place six hours on: seconds apart beyond that, a generated track; on whole minutes, a carrier's.
    const moves = (drift: number) => ['00', '06', '12', '18'].map((hour, index) =>
      scan('in_transit', `2026-11-19T${hour}:00:${String(drift * index).padStart(2, '0')}Z`, { location: `Hub ${index + 1}` }));
    expect(ai(row({}, [ACCEPTED, ...moves(0)]), now)).toMatchObject({ says: 'today_or_tomorrow' });
    expect(ai(row({}, [ACCEPTED, ...moves(7)]), now)).toBeNull();
  });

  it("reads only the carrier's own dated scans, as the model was trained on them", () => {
    const now = '2026-11-20T14:30:00Z';
    // Peek's own row and a scan stamped with when the carrier's system wrote it are not the carrier's journey.
    expect(ai(row({}, [scan('accepted', '2026-11-18T09:00:00Z', { provider_event_id: 'app:added' })]), now)).toBeNull();
    expect(ai(row({}, [scan('accepted', '2026-11-18T09:00:00Z', { written_at: '2026-11-18T09:00:00Z' })]), now)).toBeNull();
    expect(ai(row({}, [scan('accepted', '2026-11-18T09:00:00Z', { observed: true })]), now)).toBeNull();
  });
});

describe('served', () => {
  it("serves Peek AI's word on the parcel, never the scans' status codes or written times", () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-20T14:30:00Z'));
    setPeekAiBlob(blob());
    const served = withEventPlaces(row({}, [ACCEPTED, scan('in_transit', '2026-11-19T18:00:00Z', { provider_code: '13', written_at: null })]));
    expect(served.peek_ai).toMatchObject({ says: 'today_or_tomorrow', why: 'no_date' });
    // Emails, friends' passports and a link's preview show no estimate, so none is worked out for them.
    expect(withEventPlaces(row({}, [ACCEPTED, scan('in_transit', '2026-11-19T18:00:00Z')]), { peekAi: false })).not.toHaveProperty('peek_ai');
    for (const event of served.tracking_events as JsonObject[]) {
      expect(event).not.toHaveProperty('provider_code');
      expect(event).not.toHaveProperty('written_at');
    }
    setPeekAiBlob(null);
    expect(withEventPlaces(row())).not.toHaveProperty('peek_ai');
  });

  it("is kept with a reader's answer as the page gave it, for an answer that says the estimate was wrong", () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-20T14:30:00Z'));
    setPeekAiBlob(blob());
    expect(shownParcel(row({ id: 'answered-1', expected_delivery: '2026-11-20' })).peek_ai)
      .toEqual({ says: 'not_today', why: 'no_out_for_delivery', day: null, time: null, carrier_day: '2026-11-20' });
    setPeekAiBlob(null);
    expect(shownParcel(row({ id: 'answered-1' }))).not.toHaveProperty('peek_ai');
  });

  it('says nothing once the carrier has planned the delivery among its steps', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-20T14:30:00Z'));
    setPeekAiBlob(blob());
    const planned = (stage: string) => row({ carrier_data: { timezone: 'Europe/Zurich', routing: { version: 1, planned: {
      number: 'TEST00000001', carriers: { 'swiss-post': [{ time: '2026-11-21T09:00:00+01:00', description: 'Planned step', stage }] },
    } } } });
    expect(withEventPlaces(planned('in_transit')).peek_ai).toMatchObject({ says: 'today_or_tomorrow' });
    expect(withEventPlaces(planned('out_for_delivery'))).not.toHaveProperty('peek_ai');
    expect(withEventPlaces(planned('delivered'))).not.toHaveProperty('peek_ai');
  });

  it('says nothing of a parcel whose carrier writes the timeline ahead, its steps estimates', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-20T14:30:00Z'));
    setPeekAiBlob(blob());
    const ahead = row({ carrier_data: { timezone: 'Europe/Zurich', routing: { version: 1, written_ahead: {
      number: 'TEST00000001', carriers: { 'swiss-post': ['2026-11-19T18:00:00+01:00'] },
    } } } });
    expect(withEventPlaces(row()).peek_ai).toMatchObject({ says: 'today_or_tomorrow' });
    expect(withEventPlaces(ahead)).toMatchObject({ written_ahead_by: 'swiss-post' });
    expect(withEventPlaces(ahead)).not.toHaveProperty('peek_ai');
  });

  it("names no day while the carrier waits for the right address, or customs for the reader's papers or payment, until the parcel moves again", () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-20T14:30:00Z'));
    setPeekAiBlob(blob());
    const kept = scan('exception', '2026-11-19T19:00:00Z', { location: 'Exampleton' });
    const moved = scan('in_transit', '2026-11-20T06:00:00Z', { location: 'Sampleville' });
    const served = (newest: JsonObject, ...later: JsonObject[]) => withEventPlaces(row({}, [ACCEPTED, IN_TRANSIT, newest, ...later]));
    expect(served(kept).peek_ai).toMatchObject({ says: 'today_or_tomorrow' });

    const wrongAddress = { ...kept, description: 'Wrong address' };
    vi.mocked(recordPeekAiServed).mockClear();
    expect(served(wrongAddress)).toMatchObject({ delivery_request: { kind: 'address' } });
    expect(served(wrongAddress)).not.toHaveProperty('peek_ai');
    for (const asked of ['tax_id', 'duties', 'documents']) {
      expect(served({ ...kept, stage: 'customs', recipient_action: asked }), asked).not.toHaveProperty('peek_ai');
    }
    expect(recordPeekAiServed).not.toHaveBeenCalled();

    expect(served(wrongAddress, moved)).not.toHaveProperty('delivery_request');
    expect(served(wrongAddress, moved).peek_ai).toMatchObject({ says: 'today_or_tomorrow' });
    expect(served({ ...kept, stage: 'customs', recipient_action: 'duties' }, moved).peek_ai).toMatchObject({ says: 'today_or_tomorrow' });
    // A payment asked for once customs is done is made at the door, as La Poste's: the parcel is on its way.
    expect(served({ ...kept, stage: 'in_transit', recipient_action: 'duties' }).peek_ai).toMatchObject({ says: 'today_or_tomorrow' });
    // Charges a carrier lists hold nothing by themselves either.
    expect(withEventPlaces(row({ carrier_data: { timezone: 'Europe/Zurich', import_charges: { currency: 'CHF', customs: 12, paid: false } } })).peek_ai)
      .toMatchObject({ says: 'today_or_tomorrow' });
  });

  it("still takes back or doubts the carrier's day, which stays, while the parcel waits on its reader", () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-20T14:30:00Z'));
    const wrongAddress = scan('exception', '2026-11-19T19:00:00Z', { location: 'Exampleton', description: 'Wrong address' });
    const papers = scan('customs', '2026-11-19T19:00:00Z', { recipient_action: 'documents' });
    const served = (newest: JsonObject, expected_delivery: string) => withEventPlaces(row({ expected_delivery }, [ACCEPTED, IN_TRANSIT, newest]));
    for (const newest of [wrongAddress, papers]) {
      setPeekAiBlob(blob());
      expect(served(newest, '2026-11-20')).toMatchObject({ expected_delivery: '2026-11-20', peek_ai: { says: 'not_today' } });
      setPeekAiBlob(hourly([0.02, 0.15, 0.6, 0.99], { doubt: { label: { sure: 0.62, parcels: 20 }, behind: { ahead: 1, steps: [[0.8, 0.58], [0.9, 0.66]], parcels: 80 } } }));
      expect(served(newest, '2026-11-21')).toMatchObject({ expected_delivery: '2026-11-21', peek_ai: { says: 'later' } });
      // Sooner than the carrier's day is a day of Peek's own.
      setPeekAiBlob(blob([0.6, 0.95, 0.99, 0.99]));
      expect(served(IN_TRANSIT, '2026-11-27')).toMatchObject({ peek_ai: { says: 'sooner' } });
      expect(served(newest, '2026-11-27')).not.toHaveProperty('peek_ai');
    }
  });

  it('counts a parcel once a day for each call, however often a list left open serves it', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    setPeekAiBlob(blob());
    vi.mocked(recordPeekAiServed).mockClear();
    const counted = (id: string, at: string) => {
      vi.setSystemTime(new Date(at));
      withEventPlaces(row({ id }));
      return vi.mocked(recordPeekAiServed).mock.calls.length;
    };
    expect(counted('counted-1', '2026-11-20T14:30:00Z')).toBe(1);
    expect(counted('counted-1', '2026-11-20T14:30:30Z')).toBe(1);
    expect(counted('counted-2', '2026-11-20T14:31:00Z')).toBe(2);
    // The next day it is counted again.
    expect(counted('counted-1', '2026-11-21T08:00:00Z')).toBe(3);
  });
});

describe('estimates stored', () => {
  it('keeps each estimate served once a day for its parcel, with what it stood on, and stores them each minute', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-20T14:30:00Z'));
    const stored = blob();
    setPeekAiBlob(stored);
    const notePeekAiEstimates = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue(1);
    const settlePeekAiEstimates = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue(2);
    const stop = keepPeekAiModel({
      latestPeekAiModelVersion: vi.fn().mockResolvedValue(stored.version), peekAiModel: vi.fn(), notePeekAiEstimates, settlePeekAiEstimates,
    }, { every: 10_000, storeEvery: 1000 });
    await vi.advanceTimersByTimeAsync(0);
    expect(captureOperationalError).toHaveBeenCalledWith(expect.any(Error), { component: 'api', operation: 'settle_peek_ai_estimates' });
    const id = '00000000-0000-4000-8000-000000000201';
    withEventPlaces(row({ id, expected_delivery: '2026-11-20' }));
    withEventPlaces(row({ id, expected_delivery: '2026-11-20' }));
    // A lookup, with no parcel stored, is served and not kept.
    withEventPlaces(row({ id: 'lookup-201' }));
    await vi.advanceTimersByTimeAsync(1000);
    expect(captureOperationalError).toHaveBeenCalledWith(expect.any(Error), { component: 'api', operation: 'note_peek_ai_estimates' });
    // A batch that failed is stored the next minute.
    await vi.advanceTimersByTimeAsync(1000);
    expect(notePeekAiEstimates).toHaveBeenCalledTimes(2);
    expect(notePeekAiEstimates.mock.calls[1]![0]).toEqual([{
      package_id: id, shown_on: '2026-11-20', first_shown_at: '2026-11-20T14:30:00.000Z', says: 'not_today', why: 'no_out_for_delivery',
      day: null, hour: null, carrier_day: '2026-11-20', ends_at: '2026-11-21T00:00:00+01:00', utc_offset: 60, sure: 0.875, carrier: 'swiss-post',
      carrier_expected: '2026-11-20', carrier_expected_from: null, model_version: stored.version, basis: { parcels_about: 'dozens' },
    }]);
    expect(notePeekAiEstimates.mock.calls[1]![0]).toEqual(notePeekAiEstimates.mock.calls[0]![0]);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(settlePeekAiEstimates).toHaveBeenCalledTimes(2);
    // Once the server stops storing them, none are kept.
    stop();
    withEventPlaces(row({ id: '00000000-0000-4000-8000-000000000202' }));
    await vi.advanceTimersByTimeAsync(1000);
    expect(notePeekAiEstimates).toHaveBeenCalledTimes(2);
  });

  it("dates an estimate on the clock of the parcel's destination, with the call's own words", () => {
    const parcel = row({ id: '00000000-0000-4000-8000-000000000203' });
    const now = new Date('2026-11-20T14:30:00Z');
    const made = peekAiCall(parcel, parcel, now, blob())!;
    expect(shownEstimate(parcel, made, new Date('2026-11-20T23:30:00Z'))).toMatchObject({
      shown_on: '2026-11-21', utc_offset: 60, says: 'today_or_tomorrow', why: 'no_date', day: made.ai.day, ends_at: made.ai.ends_at,
      basis: { features: made.features },
    });
    expect(shownEstimate({ ...parcel, id: 'lookup' }, made, now)).toBeNull();
  });
});

describe('the stored model', () => {
  it('loads the newest, keeps it while its version stands and drops it when none is stored', async () => {
    const stored = blob();
    const source = { latestPeekAiModelVersion: vi.fn().mockResolvedValue(stored.version), peekAiModel: vi.fn().mockResolvedValue(stored) };
    vi.useFakeTimers();
    const stop = keepPeekAiModel(source, { every: 1000 });
    await vi.advanceTimersByTimeAsync(0);
    expect(peekAiBlob()?.version).toBe(stored.version);
    await vi.advanceTimersByTimeAsync(1000);
    expect(source.peekAiModel).toHaveBeenCalledTimes(1);
    source.latestPeekAiModelVersion.mockResolvedValue(null);
    await vi.advanceTimersByTimeAsync(1000);
    expect(peekAiBlob()).toBeNull();
    stop();
  });

  it('offers Peek AI while a model is loaded, and until the database first answers, so the switches show through a start', async () => {
    expect(peekAiOffered()).toBe(false);
    const stored = blob();
    const source = { latestPeekAiModelVersion: vi.fn().mockRejectedValue(new Error('down')), peekAiModel: vi.fn().mockResolvedValue(stored) };
    vi.useFakeTimers();
    const stop = keepPeekAiModel(source, { every: 1000 });
    expect(peekAiOffered()).toBe(true);
    await vi.advanceTimersByTimeAsync(0);
    // No answer yet: the switches stay.
    expect(peekAiOffered()).toBe(true);
    source.latestPeekAiModelVersion.mockResolvedValue(stored.version);
    await vi.advanceTimersByTimeAsync(1000);
    expect(peekAiOffered()).toBe(true);
    source.latestPeekAiModelVersion.mockResolvedValue(null);
    await vi.advanceTimersByTimeAsync(1000);
    expect(peekAiOffered()).toBe(false);
    // A model a self-hoster trains and stores later brings them back within the hour.
    source.latestPeekAiModelVersion.mockResolvedValue(stored.version);
    await vi.advanceTimersByTimeAsync(1000);
    expect(peekAiOffered()).toBe(true);
    stop();
  });

  it('offers no Peek AI on a server whose database says no model is stored', async () => {
    vi.useFakeTimers();
    const stop = keepPeekAiModel({ latestPeekAiModelVersion: vi.fn().mockResolvedValue(null), peekAiModel: vi.fn() }, { every: 1000 });
    await vi.advanceTimersByTimeAsync(0);
    expect(peekAiOffered()).toBe(false);
    stop();
  });

  it('reads the model that comes with the code when the database stores none, once, and gives way to a stored one', async () => {
    const own = { ...blob(), version: 'own.public' };
    const stored = blob();
    const shipped = vi.fn().mockResolvedValue(own);
    const source = { latestPeekAiModelVersion: vi.fn().mockResolvedValue(null), peekAiModel: vi.fn().mockResolvedValue(stored) };
    vi.useFakeTimers();
    const stop = keepPeekAiModel(source, { every: 1000, shipped });
    await vi.advanceTimersByTimeAsync(0);
    expect(peekAiBlob()?.version).toBe('own.public');
    expect(peekAiOffered()).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    expect(shipped).toHaveBeenCalledTimes(1);
    // A model the site stores takes its place, and leaves it again when it goes.
    source.latestPeekAiModelVersion.mockResolvedValue(stored.version);
    await vi.advanceTimersByTimeAsync(1000);
    expect(peekAiBlob()?.version).toBe(stored.version);
    source.latestPeekAiModelVersion.mockResolvedValue(null);
    await vi.advanceTimersByTimeAsync(1000);
    expect(peekAiBlob()?.version).toBe('own.public');
    expect(shipped).toHaveBeenCalledTimes(1);
    stop();
  });

  it('offers no Peek AI when the model that comes with the code is missing or cannot be read, and reports the latter', async () => {
    vi.useFakeTimers();
    const cases = [[vi.fn().mockResolvedValue(null), 0], [vi.fn().mockResolvedValue({ version: 'broken' }), 1], [vi.fn().mockRejectedValue(new Error('unreadable')), 1]] as const;
    for (const [shipped, reported] of cases) {
      const stop = keepPeekAiModel({ latestPeekAiModelVersion: vi.fn().mockResolvedValue(null), peekAiModel: vi.fn() }, { every: 1000, shipped });
      await vi.advanceTimersByTimeAsync(2000);
      expect(peekAiOffered()).toBe(false);
      expect(shipped).toHaveBeenCalledTimes(1);
      expect(captureOperationalError).toHaveBeenCalledTimes(reported);
      vi.mocked(captureOperationalError).mockClear();
      stop();
    }
  });

  it("loads how the calls it proves on its own cases turned out, keeping the last when that fails", async () => {
    const source = {
      latestPeekAiModelVersion: vi.fn().mockResolvedValue(null), peekAiModel: vi.fn(),
      peekAiCallRecord: vi.fn().mockResolvedValue({ cases: 31, right: 26 }),
    };
    const parcel = row({ expected_delivery: '2026-11-19' }, [ACCEPTED, scan('in_transit', '2026-11-20T06:00:00Z')]);
    vi.useFakeTimers();
    const stop = keepPeekAiModel(source, { every: 1000 });
    await vi.advanceTimersByTimeAsync(0);
    expect(source.peekAiCallRecord).toHaveBeenCalledWith('missed_date', 30, 365);
    expect(ai(parcel, '2026-11-20T14:30:00Z')).toMatchObject({ why: 'missed_date', sure: 0.83 });
    source.peekAiCallRecord.mockRejectedValue(new Error('down'));
    await vi.advanceTimersByTimeAsync(1000);
    expect(captureOperationalError).toHaveBeenCalledWith(expect.any(Error), { component: 'api', operation: 'load_peek_ai_call_record' });
    expect(ai(parcel, '2026-11-20T14:30:00Z')).toMatchObject({ why: 'missed_date' });
    source.peekAiCallRecord.mockResolvedValue({ cases: 40, right: 27 });
    await vi.advanceTimersByTimeAsync(1000);
    expect(ai(parcel, '2026-11-20T14:30:00Z')).toBeNull();
    stop();
  });

  it('reports a model it cannot read and keeps the one in place', async () => {
    const kept = blob();
    setPeekAiBlob(kept);
    const source = { latestPeekAiModelVersion: vi.fn().mockResolvedValue('next'), peekAiModel: vi.fn().mockResolvedValue({ version: 'next' }) };
    vi.useFakeTimers();
    const stop = keepPeekAiModel(source, { every: 1000 });
    await vi.advanceTimersByTimeAsync(0);
    expect(peekAiBlob()).toBe(kept);
    expect(captureOperationalError).toHaveBeenCalledWith(expect.any(Error), { component: 'api', operation: 'load_peek_ai_model' });
    source.latestPeekAiModelVersion.mockRejectedValue(new Error('down'));
    await vi.advanceTimersByTimeAsync(1000);
    expect(peekAiBlob()).toBe(kept);
    expect(captureOperationalError).toHaveBeenCalledTimes(2);
    stop();
  });

  it('accepts only a document with every part Peek AI reads', () => {
    expect(peekAiBlobFrom(blob())).not.toBeNull();
    expect(peekAiBlobFrom(null)).toBeNull();
    expect(peekAiBlobFrom({ ...blob(), claims: { tau: 'high' } })).toBeNull();
    expect(peekAiBlobFrom({ ...blob(), lateOut: {} })).toBeNull();
    const noModel: Record<string, unknown> = { ...blob() };
    delete noModel.model;
    expect(peekAiBlobFrom(noModel)).toBeNull();
    // A part missing would serve "right NaN times in 10", or say sooner of every parcel.
    const sure: Record<string, number> = { ...blob().sure };
    delete sure.today_or_tomorrow;
    expect(peekAiBlobFrom({ ...blob(), sure })).toBeNull();
    const claims: Record<string, number> = { ...blob().claims };
    delete claims.soonerTau;
    expect(peekAiBlobFrom({ ...blob(), claims })).toBeNull();
  });

  it('says nothing a model measured right less than 7 times in 10', () => {
    const weak = blob();
    weak.sure.today_or_tomorrow = 0.69;
    expect(ai(row(), '2026-11-20T14:30:00Z', weak)).toBeNull();
    weak.sure.today_or_tomorrow = 0.74;
    expect(ai(row(), '2026-11-20T14:30:00Z', weak)).toMatchObject({ says: 'today_or_tomorrow', sure: 0.74 });
  });
});

describe('a model trained on the hour', () => {
  const at = '2026-11-20T14:30:00Z';

  it('is read at this hour, with the scans stored by now, what the carrier says of its day and how parcels fared after this status', () => {
    const parcel = row();
    const made = peekAiCall(parcel, parcel, new Date(at), hourly())!;
    // 15:30 in Zurich: the hour is 15, not the 14:00 a model of mornings and afternoons is read at.
    expect(made.features).toMatchObject({
      hour: 15, stage: 'in_transit', lane: 'unknown', open_today: 1, open_tomorrow: 1, eta_known: 1, eta_has: 0, eta_bd: null,
      ks_p0: 0.2, ks_p1: 0.7, ks_n: 3.1,
    });
    const dated = row({ expected_delivery: '2026-11-25' });
    expect(peekAiCall(dated, dated, new Date(at), hourly([0.02, 0.85, 0.95, 0.99]))!.features).toMatchObject({ eta_has: 1, eta_bd: 4, eta_cal: 5 });
    // A scan newer than the hour's start is read too.
    const fresh = row({}, [ACCEPTED, IN_TRANSIT, scan('customs', '2026-11-20T14:10:00Z')]);
    expect(peekAiCall(fresh, fresh, new Date(at), hourly())!.features).toMatchObject({ stage: 'customs', prev_stage: 'in_transit', age_h: 0 });
  });

  it('says today or tomorrow, by a day, or by the end of next week, each from the chance it was measured at, and else nothing', () => {
    // Friday 20 November: tomorrow from 0.85, a day from 0.9 within six days, next week's Sunday from 0.9.
    expect(ai(row(), at, hourly())).toMatchObject({ says: 'today_or_tomorrow', why: 'no_date', day: '2026-11-21', sure: 0.9, parcels_about: 'thousands' });
    expect(ai(row(), at, hourly([0.05, 0.5, 0.7, 0.92, 0.97, 0.99]))).toMatchObject({ says: 'by_day', day: '2026-11-24', sure: 0.86 });
    // Likely enough by Saturday the 28th alone: more than six days ahead, within next week.
    expect(ai(row(), at, hourly([0.02, 0.1, 0.2, 0.35, 0.5, 0.62, 0.74, 0.91, 0.97])))
      .toMatchObject({ says: 'by_end_of_next_week', day: '2026-11-29', sure: 0.87, ends_at: '2026-11-30T00:00:00+01:00' });
    // By Monday the 30th: past next week.
    expect(ai(row(), at, hourly([0.02, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.92, 0.97]))).toBeNull();
    expect(ai(row(), at, hourly([0.02, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]))).toBeNull();
    // Likely today already, on a Saturday the carrier does not follow with a delivery day: a day, not "or tomorrow".
    expect(ai(row({ last_synced_at: '2026-11-21T09:00:00Z' }), '2026-11-21T09:30:00Z', hourly([0.9, 0.95, 0.99])))
      .toMatchObject({ says: 'by_day', day: '2026-11-21', sure: 0.9 });
  });

  it('names a day further ahead than a week from its own chance: before the end of next week, or when that call does not hold', () => {
    const further = (far: [number, number], week: [number, number] = [0.9, 0.87]) => ({
      claims: { default: { soon: [0.85, 0.9], day: [0.9, 0.86], week, far } }, farAhead: 13,
    }) as Partial<PeekAiHourly>;
    // Friday 20 November. Likely enough by Saturday the 28th: a day of its own, a day before next week's Sunday.
    const slow = [0.02, 0.1, 0.2, 0.35, 0.5, 0.62, 0.74, 0.91, 0.97];
    expect(ai(row(), at, hourly(slow, further([0.9, 0.76]))))
      .toMatchObject({ says: 'by_day', why: 'no_date', day: '2026-11-28', sure: 0.76, ends_at: '2026-11-29T00:00:00+01:00' });
    // Its chance asks for more than the week's: the end of next week it is.
    expect(ai(row(), at, hourly(slow, further([0.98, 0.76])))).toMatchObject({ says: 'by_end_of_next_week', day: '2026-11-29', sure: 0.87 });
    // By Monday the 30th, past next week: a day where the week's call does not hold, none past the days it was measured on.
    const slower = [0.02, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.92, 0.97];
    expect(ai(row(), at, hourly(slower, further([0.9, 0.76])))).toMatchObject({ says: 'by_day', day: '2026-11-30', sure: 0.76 });
    expect(ai(row(), at, hourly(slower, { ...further([0.9, 0.76]), farAhead: 9 }))).toBeNull();
    // A day within the week keeps the chance it was measured at, and a model with no such call says as before.
    expect(ai(row(), at, hourly([0.05, 0.5, 0.7, 0.92, 0.97, 0.99], further([0.6, 0.76])))).toMatchObject({ says: 'by_day', day: '2026-11-24', sure: 0.86 });
    expect(ai(row(), at, hourly(slow))).toMatchObject({ says: 'by_end_of_next_week' });
    // Said under 7 times in 10, it is not said.
    expect(ai(row(), at, hourly(slow, further([0.9, 0.69])))).toBeNull();
    expect(peekAiBlobFrom({ ...hourly(), hourly: { ...hourly().hourly, claims: { default: { soon: [0.85, 0.9], day: [0.9, 0.86], week: [0.9, 0.87], far: [0.9] } } } })).toBeNull();
    expect(peekAiBlobFrom({ ...hourly(), hourly: { ...hourly().hourly, farAhead: '13' } })).toBeNull();
  });

  it('measures each call apart for parcels that stay in one country', () => {
    const swiss = row({ carrier_data: { timezone: 'Europe/Zurich', destination_country: 'CH' } }, [
      scan('accepted', '2026-11-18T09:00:00Z', { location: 'Basel, Switzerland' }),
      scan('in_transit', '2026-11-19T18:00:00Z', { location: 'Zürich, Switzerland' }),
    ]);
    const F = [0.1, 0.82, 0.95, 0.99];
    expect(ai(swiss, at, hourly(F))).toMatchObject({ says: 'today_or_tomorrow', day: '2026-11-21', sure: 0.91 });
    // A parcel that shows no origin waits for 0.85, reached on Monday.
    expect(ai(row(), at, hourly(F))).toMatchObject({ says: 'by_day', day: '2026-11-23', sure: 0.86 });
  });

  it('adds the likeliest day when its chance reaches a step of the table, with how often it was the day', () => {
    // Saturday holds 0.76 of the chance.
    expect(ai(row(), at, hourly())).toMatchObject({ says: 'today_or_tomorrow', likely_day: '2026-11-21', likely_sure: 0.7 });
    expect(ai(row(), at, hourly([0.05, 0.5, 0.7, 0.92, 0.97, 0.99]))).toMatchObject({ says: 'by_day', day: '2026-11-24', likely_day: '2026-11-21', likely_sure: 0.45 });
    // Wednesday the 25th holds 0.3 of a call that runs to the end of next week.
    expect(ai(row(), at, hourly([0.02, 0.05, 0.1, 0.15, 0.45, 0.6, 0.75, 0.92, 0.97])))
      .toMatchObject({ says: 'by_end_of_next_week', day: '2026-11-29', likely_day: '2026-11-25', likely_sure: 0.25 });
    // No day stands out.
    const flat = ai(row(), at, hourly([0.02, 0.1, 0.2, 0.35, 0.5, 0.62, 0.74, 0.91, 0.97]))!;
    expect(flat.says).toBe('by_end_of_next_week');
    expect(flat).not.toHaveProperty('likely_day');
    // Sooner than the carrier's Tuesday, most likely on Saturday; and sooner with no day that stands out.
    expect(ai(row({ expected_delivery: '2026-11-24' }), at, hourly([0.02, 0.85, 0.95, 0.99])))
      .toMatchObject({ says: 'sooner', carrier_day: '2026-11-24', day: '2026-11-21', likely_day: '2026-11-21', likely_sure: 0.7 });
    const spread = ai(row({ expected_delivery: '2026-11-25' }), at, hourly([0.2, 0.42, 0.63, 0.84, 0.99]))!;
    expect(spread.says).toBe('sooner');
    expect(spread).not.toHaveProperty('likely_day');
  });

  it("says maybe sooner as sure as parcels as likely as this one to come before the carrier's day were, never less than the call", () => {
    const dated = row({ expected_delivery: '2026-11-24' });
    const F = [0.02, 0.85, 0.95, 0.99];
    // Monday, the delivery day before the carrier's Tuesday, holds 0.95.
    expect(ai(dated, at, hourly(F, { sooner: [[0.8, 0.84], [0.9, 0.92]] }))).toMatchObject({ says: 'sooner', sure: 0.92 });
    // A step under the call's own record says the record; a chance under every step, too.
    expect(ai(dated, at, hourly(F, { sooner: [[0.8, 0.84], [0.96, 0.97]] }))).toMatchObject({ says: 'sooner', sure: 0.88 });
    expect(ai(dated, at, hourly(F, { sooner: [[0.97, 0.97]] }))).toMatchObject({ says: 'sooner', sure: 0.88 });
    // Never more than Peek's word, and the call's own record with no table.
    expect(ai(dated, at, hourly(F, { sooner: [[0.9, 0.99]] }))).toMatchObject({ says: 'sooner', sure: 0.95 });
    expect(ai(dated, at, hourly(F))).toMatchObject({ says: 'sooner', sure: 0.88 });
  });

  it('keeps the likeliest day with the estimate it stores', () => {
    const parcel = row({ id: '00000000-0000-4000-8000-000000000204' });
    const made = peekAiCall(parcel, parcel, new Date(at), hourly())!;
    expect(shownEstimate(parcel, made, new Date(at))).toMatchObject({ says: 'today_or_tomorrow', basis: { likely_day: '2026-11-21', likely_sure: 0.7 } });
  });

  it('stays quiet for a carrier its calls did not hold for', () => {
    expect(ai(row({ carrier: 'dpd' }), at, hourly())).toBeNull();
    expect(ai(row({ carrier: 'dpd', expected_delivery: '2026-11-25' }), at, hourly([0.02, 0.85, 0.95, 0.99]))).toBeNull();
    expect(ai(row({ expected_delivery: '2026-11-25' }), at, hourly([0.02, 0.85, 0.95, 0.99]))).toMatchObject({ says: 'sooner' });
  });

  it('says by when a parcel out for delivery comes from what held at this hour for parcels a check had just read as still out', () => {
    const out = (fields: JsonObject = {}, left = '2026-11-20T07:10:00Z') => row(fields, [ACCEPTED, IN_TRANSIT, scan('out_for_delivery', left)]);
    const morning = { last_synced_at: '2026-11-20T09:00:00Z' };
    const said = ai(out(morning), '2026-11-20T09:20:00Z', hourly())!;
    expect(said).toMatchObject({
      says: 'by_time', why: 'out_for_delivery', time: '15:30', sure: 0.9, parcels_about: 'hundreds', out_since: '2026-11-20T08:10:00+01:00',
      ends_at: '2026-11-20T15:30:00+01:00',
    });
    expect(said.hours).toHaveLength(13);
    expect(said).not.toHaveProperty('start_before');
    // An hour the table does not hold, a check three hours old, a carrier with no hours to show, one that names its own.
    expect(ai(out({ last_synced_at: '2026-11-20T10:00:00Z' }), '2026-11-20T10:20:00Z', hourly())).toBeNull();
    expect(ai(out({ last_synced_at: '2026-11-20T06:00:00Z' }), '2026-11-20T09:20:00Z', hourly())).toBeNull();
    expect(ai(out({ ...morning, carrier: 'dpd' }), '2026-11-20T09:20:00Z', hourly())).toBeNull();
    expect(ai(out({ ...morning, expected_delivery: '2026-11-20T13:00:00+01:00' }), '2026-11-20T09:20:00Z', hourly())).toBeNull();
    // Still out at 21:00, for any carrier: not today.
    expect(ai(out({ carrier: 'dpd', last_synced_at: '2026-11-20T20:00:00Z' }), '2026-11-20T20:30:00Z', hourly()))
      .toEqual({ says: 'not_today', why: 'late_out', sure: 0.86, parcels_about: 'hundreds', out_since: '2026-11-20T08:10:00+01:00', ends_at: '2026-11-21T00:00:00+01:00' });
    expect(ai(out({ carrier: 'china-post', last_synced_at: '2026-11-20T20:00:00Z' }), '2026-11-20T20:30:00Z', hourly())).toBeNull();
  });

  describe("doubting the carrier's day", () => {
    const LABEL = [scan('registered', '2026-11-19T09:00:00Z')];
    const doubting = (F?: readonly number[], doubt: PeekAiHourly['doubt'] = { label: { sure: 0.62, parcels: 20 }, behind: { ahead: 1, steps: [[0.8, 0.58], [0.9, 0.66]], parcels: 80 } }) =>
      hourly(F, { doubt });

    it('says maybe after that day of a day the carrier names while the parcel has only its label, with how often such parcels came after it', () => {
      // Friday afternoon: the carrier says Saturday. Twenty parcels are too few to name as dozens.
      expect(ai(row({ expected_delivery: '2026-11-21' }, LABEL), at, doubting())).toEqual({
        says: 'later', why: 'label', carrier_day: '2026-11-21', sure: 0.62, ends_at: '2026-11-22T00:00:00+01:00',
      });
      // A day far ahead, and today's until the day is over.
      expect(ai(row({ expected_delivery: '2026-12-02' }, LABEL), at, doubting())).toMatchObject({ says: 'later', carrier_day: '2026-12-02' });
      expect(ai(row({ expected_delivery: '2026-11-20T18:00:00+01:00' }, LABEL), at, doubting()))
        .toMatchObject({ says: 'later', why: 'label', carrier_day: '2026-11-20', ends_at: '2026-11-21T00:00:00+01:00' });
      // No date, a date gone by, a check too old to tell that it still hasn't moved.
      expect(ai(row({}, LABEL), at, doubting())).toBeNull();
      expect(ai(row({ expected_delivery: '2026-11-19' }, LABEL), at, doubting())).toBeNull();
      expect(ai(row({ expected_delivery: '2026-11-21', last_synced_at: '2026-11-18T14:00:00Z' }, LABEL), at, doubting())).toBeNull();
      // A model that measured no such doubt, one whose measure fell under every other time, a carrier it is not said for.
      expect(ai(row({ expected_delivery: '2026-11-21' }, LABEL), at, hourly())).toBeNull();
      expect(ai(row({ expected_delivery: '2026-11-21' }, LABEL), at, doubting(undefined, { label: { sure: 0.49 } }))).toBeNull();
      expect(ai(row({ expected_delivery: '2026-11-21' }, LABEL), at, doubting(undefined, { label: { sure: 0.62 }, quiet: ['swiss-post'] }))).toBeNull();
      // Many parcels are named in words.
      expect(ai(row({ expected_delivery: '2026-11-21' }, LABEL), at, doubting(undefined, { label: { sure: 0.62, parcels: 240 } })))
        .toMatchObject({ says: 'later', parcels_about: 'hundreds' });
    });

    it('says nothing of a parcel with only its label when the carrier names no day, as before', () => {
      expect(ai(row({}, LABEL), at, doubting())).toBeNull();
      expect(ai(row({}, LABEL), at, blob())).toBeNull();
      expect(ai(row({ expected_delivery: '2026-11-21' }, LABEL), at, blob())).toBeNull();
    });

    it("says maybe after that day of the next delivery day when the model finds the parcel behind, from the chance it was measured at", () => {
      // Saturday is the next day Swiss Post delivers: 85 in 100 that it comes after it.
      const behind = ai(row({ expected_delivery: '2026-11-21' }), at, doubting([0.02, 0.15, 0.6, 0.99]))!;
      expect(behind).toMatchObject({
        says: 'later', why: 'behind', carrier_day: '2026-11-21', sure: 0.58, parcels_about: 'dozens', ends_at: '2026-11-22T00:00:00+01:00',
      });
      expect(behind.days?.map(({ day }) => day)).toEqual(['2026-11-20', '2026-11-21', '2026-11-23', '2026-11-24']);
      expect(behind).not.toHaveProperty('day');
      // A higher chance, a higher step.
      expect(ai(row({ expected_delivery: '2026-11-21' }), at, doubting([0.01, 0.05, 0.6, 0.99]))).toMatchObject({ says: 'later', sure: 0.66 });
      // Not behind enough, and a day further ahead than the measure went.
      expect(ai(row({ expected_delivery: '2026-11-21' }), at, doubting([0.02, 0.3, 0.6, 0.99]))).toBeNull();
      expect(ai(row({ expected_delivery: '2026-11-23' }), at, doubting([0.02, 0.05, 0.1, 0.99]))).toBeNull();
      // A Sunday is one delivery day away too: Saturday.
      expect(ai(row({ expected_delivery: '2026-11-22' }), at, doubting([0.02, 0.05, 0.1, 0.99]))).toMatchObject({ says: 'later', carrier_day: '2026-11-22' });
      // A carrier it is not said for, and a model with no such measure.
      expect(ai(row({ expected_delivery: '2026-11-21' }), at, doubting([0.02, 0.15, 0.6, 0.99], { behind: { ahead: 1, steps: [[0.8, 0.58]] }, quiet: ['swiss-post'] }))).toBeNull();
      expect(ai(row({ expected_delivery: '2026-11-21' }), at, hourly([0.02, 0.15, 0.6, 0.99]))).toBeNull();
    });

    it('still says maybe sooner where that holds, and doubts a day in a window of days', () => {
      expect(ai(row({ expected_delivery: '2026-11-24' }), at, doubting([0.02, 0.85, 0.95, 0.99]))).toMatchObject({ says: 'sooner' });
      const window = row({ expected_delivery: '2026-11-21', carrier_data: { timezone: 'Europe/Zurich', expected_delivery_from: '2026-11-20' } });
      expect(ai(window, at, doubting([0.02, 0.15, 0.6, 0.99]))).toMatchObject({ says: 'later', why: 'behind', carrier_day: '2026-11-21' });
    });

    it('is stored with the estimates served, to be counted right when the parcel came after that day', () => {
      const parcel = row({ id: '00000000-0000-4000-8000-000000000205', expected_delivery: '2026-11-21' }, LABEL);
      const made = peekAiCall(parcel, parcel, new Date(at), doubting())!;
      expect(shownEstimate(parcel, made, new Date(at))).toMatchObject({
        says: 'later', why: 'label', day: null, carrier_day: '2026-11-21', ends_at: '2026-11-22T00:00:00+01:00', sure: 0.62, carrier_expected: '2026-11-21',
      });
    });

    it('is read only when well formed', () => {
      expect(peekAiBlobFrom(doubting())).not.toBeNull();
      expect(peekAiBlobFrom(doubting(undefined, {}))).not.toBeNull();
      const broken = (doubt: unknown) => peekAiBlobFrom({ ...hourly(), hourly: { ...hourly().hourly, doubt } });
      expect(broken({ label: {} })).toBeNull();
      expect(broken({ label: { sure: 0.6, parcels: 'many' } })).toBeNull();
      expect(broken({ behind: { ahead: 1, steps: [[0.8]] } })).toBeNull();
      expect(broken({ behind: { steps: [[0.8, 0.58]] } })).toBeNull();
      expect(broken({ quiet: [1] })).toBeNull();
      expect(broken('none')).toBeNull();
    });
  });

  it('is accepted only with every part read of it', () => {
    expect(peekAiBlobFrom(hourly())).not.toBeNull();
    const without = (part: keyof PeekAiHourly) => {
      const parts: Record<string, unknown> = { ...hourly().hourly };
      delete parts[part];
      return { ...hourly(), hourly: parts };
    };
    for (const part of ['out', 'claims', 'dayAhead', 'likely', 'quiet'] as const) expect(peekAiBlobFrom(without(part))).toBeNull();
    // No call for the parcels of no lane named, a call with no measure, a step with no rate, a quiet list of one kind.
    expect(peekAiBlobFrom(hourly(undefined, { claims: { domestic: hourly().hourly!.claims.domestic! } }))).toBeNull();
    expect(peekAiBlobFrom({ ...hourly(), hourly: { ...hourly().hourly, claims: { default: { soon: [0.85], day: [0.9, 0.86], week: [0.9, 0.87] } } } })).toBeNull();
    expect(peekAiBlobFrom({ ...hourly(), hourly: { ...hourly().hourly, likely: [[0.3]] } })).toBeNull();
    expect(peekAiBlobFrom(hourly(undefined, { sooner: [[0.8, 0.85]] }))).not.toBeNull();
    expect(peekAiBlobFrom({ ...hourly(), hourly: { ...hourly().hourly, sooner: [[0.8]] } })).toBeNull();
    expect(peekAiBlobFrom({ ...hourly(), hourly: { ...hourly().hourly, quiet: { noDate: [] } } })).toBeNull();
    // Its encodings, in place of the one a model of mornings and afternoons brings.
    expect(peekAiBlobFrom({ ...hourly(), model: blob().model })).toBeNull();
  });
});

describe('the shortest likely run of days', () => {
  it('is the narrowest run holding enough of the chance, the likeliest of its width', () => {
    expect(shortestRange([0.1, 0.85, 0.95], 0.8)).toEqual({ a: 0, b: 1 });
    expect(shortestRange([0.02, 0.85, 0.95], 0.8)).toEqual({ a: 1, b: 1 });
    expect(shortestRange([0.1, 0.2], 0.8)).toBeNull();
  });
});
