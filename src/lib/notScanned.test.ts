import { describe, expect, it } from 'vitest';
import type { ParcelWithEvents, Stage } from '../types';
import { announcedLong, goneQuiet, notScannedLine } from './notScanned';

const now = Date.parse('2026-06-30T10:00:00Z');
const DAY = 24 * 3_600_000;
const daysAgo = (days: number) => new Date(now - days * DAY).toISOString();

/** A parcel added so many days ago, with the scans given, newest last. */
function parcel(scans: [stage: Stage, days: number][], more: Partial<ParcelWithEvents> = {}): ParcelWithEvents {
  return { id: 'parcel', trackingNumber: 'TEST0000001', carrier: 'dhl', syncStatus: 'waiting', createdAt: daysAgo(scans[0]?.[1] ?? 0),
    events: scans.map(([stage, days], index) => ({ id: `scan-${index}`, parcelId: 'parcel', stage, description: 'Scan', occurredAt: daysAgo(days) })), ...more } as ParcelWithEvents;
}
const reason = (shown: ParcelWithEvents) => notScannedLine(shown, now)?.reason ?? null;

describe('notScannedLine', () => {
  it('expects the first scan within a day or two only for the first two days, then says the carrier found nothing', () => {
    expect(notScannedLine(parcel([['pending', 0]]), now)).toEqual({ key: 'link.notScanned', reason: 'new' });
    expect(reason(parcel([['pending', 1.9]]))).toBe('new');
    expect(notScannedLine(parcel([['pending', 2]]), now)).toEqual({ key: 'tracking.failure.notFound', reason: 'not-found' });
    expect(reason(parcel([['pending', 6.9]]))).toBe('not-found');
    expect(notScannedLine(parcel([['pending', 7]]), now)).toEqual({ key: 'link.unknown.week', reason: 'week' });
    expect(reason(parcel([['pending', 40]]))).toBe('week');
  });

  it('says the sender still has a parcel its carrier lists without a scan, as of a label', () => {
    expect(reason(parcel([['pending', 1]], { carrierListed: true }))).toBe('new');
    for (const days of [2, 8]) expect(notScannedLine(parcel([['pending', days]], { carrierListed: true }), now)).toEqual({ key: 'parcel.awaitingHandover', reason: 'sender' });
    expect(reason(parcel([['registered', .9]]))).toBe('new');
    expect(notScannedLine(parcel([['registered', 1]]), now)).toEqual({ key: 'parcel.awaitingHandover', reason: 'sender' });
    expect(reason(parcel([['registered', 30]]))).toBe('sender');
  });

  it('says from the first day that a carrier that gets its parcels after a flight had it announced, and nothing of the sender', () => {
    for (const carrier of ['gofo', 'ctt-express', 'poste-italiane'] as const) {
      for (const days of [0, 1, 12]) expect(notScannedLine(parcel([['registered', days]], { carrier }), now), carrier).toEqual({ key: 'parcel.deliveryAnnounced', reason: 'flight' });
      expect(reason(parcel([['pending', 0]], { carrier, carrierListed: true }))).toBe('flight');
      // It says nothing of a number the carrier doesn't know.
      expect(reason(parcel([['pending', 0]], { carrier }))).toBe('new');
      expect(reason(parcel([['pending', 3]], { carrier }))).toBe('not-found');
    }
    // The carrier shown counts, not one it names as delivering, which has a line of its own.
    expect(reason(parcel([['registered', 3]], { deliveryCarrier: 'gofo', deliveryAnnounced: true }))).toBe('sender');
  });

  it('leaves a parcel the carrier has scanned, one whose carrier writes ahead, and an old label after other scans without a line', () => {
    expect(reason(parcel([['registered', 3], ['accepted', 2]], { syncStatus: 'ok' }))).toBeNull();
    expect(reason(parcel([['registered', 3]], { writtenAheadBy: 'gzyl' }))).toBeNull();
    expect(reason(parcel([['pending', 3]], { writtenAheadBy: 'gzyl', carrierListed: true }))).toBeNull();
    expect(reason(parcel([['exception', 9], ['registered', 1]], { syncStatus: 'ok' }))).toBe('new');
    expect(reason(parcel([['exception', 9], ['registered', 3]], { syncStatus: 'ok' }))).toBeNull();
    // A check that failed says why itself.
    expect(reason(parcel([['pending', 3]], { syncStatus: 'error' }))).toBeNull();
  });
});

describe('announcedLong', () => {
  it('tells the reader to ask the seller once a parcel has only been announced for three weeks', () => {
    const quiet = (shown: ParcelWithEvents) => [announcedLong(shown, now), goneQuiet(shown, now)];
    expect(quiet(parcel([['registered', 20.9]]))).toEqual([false, false]);
    expect(quiet(parcel([['pending', 21], ['registered', 21]]))).toEqual([true, true]);
    // A word from the carrier since is news.
    expect(quiet(parcel([['registered', 30], ['registered', 5]]))).toEqual([false, false]);
    expect(quiet(parcel([['registered', 30]], { writtenAheadBy: 'gzyl' }))).toEqual([false, false]);
    // On its way, it goes quiet as before.
    expect(quiet(parcel([['registered', 30], ['in_transit', 25]]))).toEqual([false, true]);
  });
});
