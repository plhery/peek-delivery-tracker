import { describe, expect, it } from 'vitest';
import { compareParcelPriority, expectedDeliveryDay, nextPriorityParcel, parcelAttention, parcelOnDeliveryRound, prioritizeActiveParcels } from './parcelPriority';
import type { ParcelWithEvents, Stage } from '../types';

const NOW = new Date(2026, 7, 5, 12).getTime();

function parcel(
  id: string,
  stage: Stage = 'in_transit',
  occurredAt = '2026-08-05T08:00:00Z',
): ParcelWithEvents {
  return {
    id,
    trackingNumber: `TRACK${id}1`,
    label: id,
    carrier: 'swiss-post',
    createdAt: '2026-08-01T08:00:00Z',
    syncStatus: 'ok',
    events: [{ id: `event-${id}`, parcelId: id, stage, description: stage, occurredAt }],
  };
}

describe('parcel priority', () => {
  it.each(['ready_for_pickup', 'failed_attempt', 'customs', 'exception'] as const)(
    'keeps %s actionable even when the latest check failed', (stage) => {
      expect(parcelAttention({ ...parcel('action', stage), syncStatus: 'error' }, NOW)).toBe(stage);
    },
  );

  it('lists a parcel on its way back among those that need a look, whatever its newest scan or check says', () => {
    for (const stage of ['exception', 'in_transit', 'customs'] as const) {
      const back = { ...parcel('back', stage), returnScan: 'event-back', expectedDelivery: '2026-08-05' };
      expect(parcelAttention(back, NOW)).toBe('returning');
      expect(parcelAttention({ ...back, syncStatus: 'error' }, NOW)).toBe('returning');
      expect(nextPriorityParcel([back], NOW)).toBeNull();
      expect(prioritizeActiveParcels([back], NOW).attention).toHaveLength(1);
    }
    // Back with its sender, it is over.
    expect(parcelAttention({ ...parcel('back', 'returned'), returnScan: 'event-back' }, NOW)).toBeNull();
    const round = { ...parcel('back', 'out_for_delivery'), deliveryRoundOverAt: new Date(NOW + 3_600_000).toISOString() };
    expect(parcelOnDeliveryRound(round, NOW)).toBe(true);
    expect(parcelOnDeliveryRound({ ...round, returnScan: 'event-back' }, NOW)).toBe(false);
  });

  it('highlights an immediate delivery before a sync outage, but preserves pickup urgency', () => {
    const outage = { ...parcel('outage'), syncStatus: 'error' as const };
    const delivery = parcel('delivery', 'out_for_delivery');
    const pickup = { ...parcel('pickup', 'ready_for_pickup'), syncStatus: 'error' as const };
    expect(nextPriorityParcel([outage, delivery], NOW)?.id).toBe('delivery');
    expect(nextPriorityParcel([outage, delivery, pickup], NOW)?.id).toBe('pickup');
    expect(nextPriorityParcel([outage, { ...delivery, archivedAt: '2026-08-05' }], NOW)).toBeNull();
    expect(nextPriorityParcel([], NOW)).toBeNull();
  });
  it('flags a generated track whatever its age or the latest check, and never as the next arrival', () => {
    const track = parcel('generated');
    track.events = [0, 1, 2, 3].map((step) => ({
      id: `move-${step}`, parcelId: 'generated', stage: 'in_transit', description: 'In transit', location: `Place ${step}`,
      occurredAt: new Date(Date.parse('2026-07-20T09:00:00Z') + step * 86_111_000).toISOString(),
    }));
    expect(parcelAttention(track, NOW)).toBe('generated');
    expect(parcelAttention({ ...track, syncStatus: 'error' }, NOW)).toBe('generated');
    expect(nextPriorityParcel([track], NOW)).toBeNull();
  });

  it('asks the recipient to act while the carrier\'s customs request is the newest scan', () => {
    const held = parcel('held', 'customs');
    held.events[0] = { ...held.events[0]!, description: 'Duties or taxes are due on this package', recipientAction: 'duties' };
    expect(parcelAttention(held, NOW)).toBe('customs_duties');
    expect(parcelAttention({ ...held, syncStatus: 'error' }, NOW)).toBe('customs_duties');
    expect(nextPriorityParcel([held], NOW)).toBeNull();
    // Paid: the carrier moved on.
    held.events.push({ id: 'event-released', parcelId: 'held', stage: 'in_transit', description: 'Released by customs', occurredAt: '2026-08-05T10:00:00Z' });
    expect(parcelAttention(held, NOW)).toBeNull();
  });

  it('separates customs and failed delivery notices from the next arrival', () => {
    const customs = { ...parcel('customs', 'customs'), expectedDelivery: '2026-08-05' };
    const failed = parcel('failed', 'failed_attempt');
    const delivery = { ...parcel('delivery', 'out_for_delivery'), syncStatus: 'error' as const };
    expect(nextPriorityParcel([customs, failed, delivery], NOW)?.id).toBe('delivery');
    expect(nextPriorityParcel([customs, failed], NOW)).toBeNull();
    expect(prioritizeActiveParcels([customs, failed], NOW).attention).toHaveLength(2);
  });

  it('takes the next one due rather than one whose day has passed, and lists that one after it', () => {
    const late = { ...parcel('late'), expectedDelivery: '2026-08-02' };
    const tomorrow = { ...parcel('tomorrow'), expectedDelivery: '2026-08-06' };
    expect(nextPriorityParcel([late, tomorrow], NOW)?.id).toBe('tomorrow');
    expect(prioritizeActiveParcels([late, tomorrow], NOW).onTheWay.map((item) => item.id)).toEqual(['tomorrow', 'late']);
  });

  it('takes the day an estimate falls on for its reader, whichever day its carrier wrote', () => {
    // Late this evening here, which is tomorrow already on the clock its carrier wrote it with.
    const tonight = { ...parcel('tonight', 'in_transit', '2026-08-05T07:00:00Z'), expectedDelivery: `${new Date(new Date(2026, 7, 5, 22).getTime() + 14 * 3_600_000).toISOString().slice(0, 19)}+14:00` };
    // Early tomorrow here, which is still today on the clock its carrier wrote it with.
    const early = { ...parcel('early', 'in_transit', '2026-08-05T09:00:00Z'), expectedDelivery: `${new Date(new Date(2026, 7, 6, 2).getTime() - 12 * 3_600_000).toISOString().slice(0, 19)}-12:00` };
    expect([tonight, early].map((item) => expectedDeliveryDay(item.expectedDelivery))).toEqual(['2026-08-06', '2026-08-05']);
    expect(nextPriorityParcel([early, tonight], NOW)?.id).toBe('tonight');
    expect([early, tonight].sort((first, second) => compareParcelPriority(first, second, NOW)).map(({ id }) => id)).toEqual(['tonight', 'early']);
    // Days without an hour are the same day everywhere.
    const today = { ...tonight, id: 'today', expectedDelivery: '2026-08-05' };
    expect(nextPriorityParcel([{ ...early, expectedDelivery: '2026-08-06' }, today], NOW)?.id).toBe('today');
  });

  it('prefers a parcel whose route can be drawn when two are due the same day', () => {
    const zurich = { latitude: 47.37, longitude: 8.55, precision: 'city' as const, country: 'CH', name: 'Zürich' };
    const newer = { ...parcel('newer', 'in_transit', '2026-08-05T09:00:00Z'), expectedDelivery: '2026-08-06' };
    const placed = { ...parcel('placed', 'in_transit', '2026-08-05T07:00:00Z'), expectedDelivery: '2026-08-06' };
    placed.events = [{ ...placed.events[0], place: zurich }];
    expect(nextPriorityParcel([newer, placed], NOW)?.id).toBe('placed');
    // Neither has a date: the map decides as well.
    expect(nextPriorityParcel([{ ...newer, expectedDelivery: undefined }, { ...placed, expectedDelivery: undefined }], NOW)?.id).toBe('placed');
    // An earlier day or a more urgent stage still comes first.
    expect(nextPriorityParcel([{ ...newer, expectedDelivery: '2026-08-05' }, placed], NOW)?.id).toBe('newer');
    expect(nextPriorityParcel([parcel('pickup', 'ready_for_pickup'), placed], NOW)?.id).toBe('pickup');
  });

  it('recognizes dates with or without delivery windows', () => {
    expect(expectedDeliveryDay('2026-08-05')).toBe('2026-08-05');
    expect(expectedDeliveryDay('2026-08-05 13:00–15:00')).toBe('2026-08-05');
    expect(expectedDeliveryDay('Awaiting estimate')).toBeNull();
  });

  it('identifies actionable and stale parcels', () => {
    expect(parcelAttention(parcel('failed', 'failed_attempt'), NOW)).toBe('failed_attempt');
    expect(parcelAttention(parcel('problem', 'exception'), NOW)).toBe('exception');
    expect(parcelAttention(parcel('pickup', 'ready_for_pickup'), NOW)).toBe('ready_for_pickup');
    expect(parcelAttention(parcel('customs', 'customs'), NOW)).toBe('customs');
    expect(
      parcelAttention(parcel('stalled', 'in_transit', '2026-07-30T08:00:00Z'), NOW),
    ).toBe('stalled');
    expect(parcelAttention({ ...parcel('error'), syncStatus: 'error' }, NOW)).toBe('sync_error');
  });

  it('counts the days without an update from a notice its carrier dated after the scan', () => {
    const silent = parcel('silent', 'in_transit', '2026-07-30T08:00:00Z');
    const notice = (occurredAt: string) => ({ ...silent, latestNotice: 'event-notice', events: [...silent.events,
      { ...silent.events[0]!, id: 'event-notice', description: 'Example notice of a later flight', occurredAt, relayOf: 'event-silent' }] });
    expect(parcelAttention(notice('2026-08-03T08:00:00Z'), NOW)).toBeNull();
    expect(parcelAttention(notice('2026-07-31T08:00:00Z'), NOW)).toBe('stalled');
    // As from a server before it, or an old copy without the row.
    expect(parcelAttention({ ...notice('2026-08-03T08:00:00Z'), latestNotice: undefined }, NOW)).toBe('stalled');
    expect(parcelAttention({ ...silent, latestNotice: 'event-notice' }, NOW)).toBe('stalled');
  });

  it('flags a parcel out for delivery once its round is over on the parcel\'s clock, whatever the device\'s', () => {
    // Out at 07:10 in Sydney on the 6th, which the server ends at Sydney's midnight; still the 5th on a European device.
    const out = { ...parcel('out', 'out_for_delivery', '2026-08-05T21:10:00Z'), deliveryRoundEndsAt: '2026-08-07T00:00:00+10:00' };
    expect(parcelAttention(out, Date.parse('2026-08-06T13:59:59Z'))).toBeNull();
    expect(parcelAttention(out, Date.parse('2026-08-06T14:00:00Z'))).toBe('stalled');
    // On Los Angeles' clock, the round ends at its own midnight, when a European device is already in the next morning.
    const evening = { ...out, deliveryRoundEndsAt: '2026-08-06T00:00:00-07:00' };
    expect(parcelAttention(evening, Date.parse('2026-08-06T06:59:59Z'))).toBeNull();
    expect(parcelAttention(evening, Date.parse('2026-08-06T07:00:00Z'))).toBe('stalled');
    // Without the moment, as from a server before it, an old copy or another stage: nothing changes.
    expect(parcelAttention(parcel('older', 'out_for_delivery', '2026-07-20T08:00:00Z'), NOW)).toBeNull();
    expect(parcelAttention({ ...parcel('moved', 'in_transit'), deliveryRoundEndsAt: '2026-08-05T00:00:00+02:00' }, NOW)).toBeNull();
    expect(parcelAttention({ ...parcel('held', 'ready_for_pickup'), deliveryRoundEndsAt: '2026-08-05T00:00:00+02:00' }, NOW)).toBe('ready_for_pickup');
  });

  it('only escalates an unannounced parcel after two days', () => {
    const recent = parcel('recent', 'pending', '2026-08-04T08:00:00Z');
    recent.createdAt = '2026-08-04T13:00:00Z';
    recent.syncStatus = 'waiting';
    expect(parcelAttention(recent, NOW)).toBeNull();

    const old = parcel('old', 'pending', '2026-08-01T08:00:00Z');
    old.syncStatus = 'waiting';
    expect(parcelAttention(old, NOW)).toBe('not_announced');
  });

  it('creates disjoint attention, today, and ordinary groups', () => {
    const attention = parcel('attention', 'customs');
    attention.expectedDelivery = '2026-08-05';
    const today = parcel('today');
    today.expectedDelivery = '2026-08-05 14:00–16:00';
    const later = parcel('later');
    later.expectedDelivery = '2026-08-07';

    const result = prioritizeActiveParcels([later, attention, today], NOW);

    expect(result.attention.map((item) => item.parcel.id)).toEqual(['attention']);
    expect(result.arrivingToday.map((item) => item.id)).toEqual(['today']);
    expect(result.onTheWay.map((item) => item.id)).toEqual(['later']);
  });

  it('puts a parcel on today\'s round among today\'s, whichever day its estimate named', () => {
    // Out at 07:10 in Sydney with the carrier's estimate days later; the round's day ends at Sydney's midnight, and a
    // round of China Post's days later.
    const out = { ...parcel('out', 'out_for_delivery', '2026-08-05T21:10:00Z'), expectedDelivery: '2026-08-09',
      deliveryRoundOverAt: '2026-08-07T00:00:00+10:00', deliveryRoundEndsAt: '2026-08-10T00:00:00+10:00' };
    const sections = (parcels: ParcelWithEvents[], at: number) => {
      const result = prioritizeActiveParcels(parcels, at);
      return [result.arrivingToday.map((item) => item.id), result.onTheWay.map((item) => item.id)];
    };
    expect(sections([out], Date.parse('2026-08-06T13:59:59Z'))).toEqual([['out'], []]);
    expect(sections([out], Date.parse('2026-08-06T14:00:00Z'))).toEqual([[], ['out']]);
    // Without the moments, as from a server before them, the scan's day on this device.
    const older = { ...parcel('older', 'out_for_delivery', '2026-08-05T08:00:00Z'), expectedDelivery: '2026-08-09' };
    expect(sections([older], NOW)).toEqual([['older'], []]);
    expect(sections([{ ...older, events: parcel('older', 'out_for_delivery', '2026-08-03T08:00:00Z').events }], NOW))
      .toEqual([[], ['older']]);
    // Another stage keeps its estimate's day.
    expect(sections([{ ...out, events: parcel('moved').events }], Date.parse('2026-08-06T10:00:00Z'))).toEqual([[], ['out']]);
  });
});
