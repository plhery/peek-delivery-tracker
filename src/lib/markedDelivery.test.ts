import { describe, expect, it } from 'vitest';
import { testParcel } from '../test/parcelLinks';
import { currentEvent, currentStage } from './stages';
import { markable, markableStage, markedStepId, markOvertaken, withDeliveryMark } from './markedDelivery';

const MARK = '2026-10-02T12:00:00.000Z';

describe('a parcel its reader marked as delivered', () => {
  it('shows the mark as a last delivered step of its own, made again each time and never twice', () => {
    const parcel = testParcel();
    const marked = withDeliveryMark(parcel, MARK);
    expect(currentStage(marked.events)).toBe('delivered');
    expect(currentEvent(marked.events)).toEqual({
      id: markedStepId('parcel-1'), parcelId: 'parcel-1', stage: 'delivered', description: '', occurredAt: MARK, marked: true,
    });
    expect(marked.markedDeliveredAt).toBe(MARK);
    expect(withDeliveryMark(marked, MARK).events).toHaveLength(parcel.events.length + 1);
    // No mark, or none that reads as a time: the parcel as its carrier tells it.
    expect(withDeliveryMark(parcel, null)).toBe(parcel);
    expect(withDeliveryMark(parcel, 'soon')).toBe(parcel);
    const unmarked = withDeliveryMark(marked, undefined);
    expect(unmarked.events).toEqual(parcel.events);
    expect(unmarked).not.toHaveProperty('markedDeliveredAt');
  });

  it('is overtaken by any scan after the mark, or a last scan that delivers or returns the parcel', () => {
    const scans = testParcel().events;
    expect(markOvertaken(scans, MARK)).toBe(false);
    expect(markOvertaken(withDeliveryMark(testParcel(), MARK).events, MARK)).toBe(false);
    expect(markOvertaken([...scans, { ...scans[1], id: 'later', occurredAt: '2026-10-03T08:00:00.000Z' }], MARK)).toBe(true);
    expect(markOvertaken(testParcel({}, ['in_transit', 'delivered']).events, MARK)).toBe(true);
    expect(markOvertaken(testParcel({}, ['in_transit', 'returned']).events, MARK)).toBe(true);
    // A delivery its carrier took back with a later scan leaves the reader's word standing.
    expect(markOvertaken(testParcel({}, ['delivered', 'exception']).events, MARK)).toBe(false);
    expect(markOvertaken(scans, 'soon')).toBe(true);
  });

  it("is offered on the reader's own parcel with a number, until its carrier delivers or returns it", () => {
    expect(markable(testParcel())).toBe(true);
    expect(markable(withDeliveryMark(testParcel(), MARK))).toBe(true);
    expect(markable(testParcel({}, ['in_transit', 'delivered']))).toBe(false);
    expect(markable(testParcel({}, ['in_transit', 'returned']))).toBe(false);
    expect(markable(testParcel({ archivedAt: MARK }))).toBe(false);
    expect(markable(testParcel({ trackingNumber: ' ' }))).toBe(false);
    // A link's page may mask the number: its stage alone decides there.
    expect(markableStage(testParcel({ trackingNumber: '' }))).toBe(true);
  });
});
