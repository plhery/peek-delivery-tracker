import { describe, expect, it } from 'vitest';
import type { ParcelWithEvents, TrackingEvent } from '../types';
import {
  awaitingHandover,
  collectedFromPickupPoint,
  CORE_STAGES,
  currentEvent,
  currentStage,
  isDelivered,
  isFinal,
  keptEnd,
  latestEvent,
  lookStage,
  progressIndex,
  returnInProgress,
  returnStart,
  sortEventsDesc,
  STAGE_META,
} from './stages';

function makeEvent(overrides: Partial<TrackingEvent>): TrackingEvent {
  return {
    id: 'e1',
    parcelId: 'p1',
    stage: 'registered',
    description: '',
    occurredAt: '2026-06-01T10:00:00.000Z',
    ...overrides,
  };
}

describe('CORE_STAGES', () => {
  it('goes from pre-announcement to delivery in order', () => {
    expect(CORE_STAGES).toEqual([
      'pending',
      'registered',
      'accepted',
      'in_transit',
      'out_for_delivery',
      'delivered',
    ]);
  });

  it('has metadata whose progress matches the happy-path order', () => {
    CORE_STAGES.forEach((stage, i) => {
      expect(STAGE_META[stage].progress).toBe(i);
    });
  });

  it('maps exceptions onto sensible happy-path positions', () => {
    expect(STAGE_META.customs.progress).toBe(STAGE_META.in_transit.progress);
    expect(STAGE_META.failed_attempt.progress).toBe(
      STAGE_META.out_for_delivery.progress,
    );
    expect(STAGE_META.ready_for_pickup.progress).toBe(
      STAGE_META.out_for_delivery.progress,
    );
    // A reported problem does not move the parcel; it only needs attention.
    expect(STAGE_META.exception.progress).toBe(STAGE_META.in_transit.progress);
    expect(STAGE_META.exception.tone).toBe('warn');
    expect(isFinal('exception')).toBe(false);
  });
});

describe('sortEventsDesc / latestEvent', () => {
  const older = makeEvent({ id: 'a', occurredAt: '2026-06-01T08:00:00.000Z' });
  const newer = makeEvent({
    id: 'b',
    stage: 'in_transit',
    occurredAt: '2026-06-02T08:00:00.000Z',
  });

  it('sorts newest first regardless of input order', () => {
    expect(sortEventsDesc([older, newer])[0]).toBe(newer);
    expect(sortEventsDesc([newer, older])[0]).toBe(newer);
  });

  it('does not mutate the input', () => {
    const input = [older, newer];
    sortEventsDesc(input);
    expect(input[0]).toBe(older);
  });

  it("orders scans of one instant and stage as their source listed them, then by id", () => {
    const at = '2026-06-02T08:00:00.000Z';
    const arrived = makeEvent({ id: 'z', stage: 'in_transit', occurredAt: at, tieOrder: 0 });
    const departed = makeEvent({ id: 'a', stage: 'in_transit', occurredAt: at, tieOrder: 1 });
    expect(sortEventsDesc([arrived, departed])).toEqual([departed, arrived]);
    expect(sortEventsDesc([departed, arrived])).toEqual([departed, arrived]);
    expect(currentEvent([arrived, departed])).toBe(departed);
    // A scan stored before the order goes after those with one, customs among scans in transit; then progress, then the id.
    const customs = makeEvent({ id: 'c', stage: 'customs', occurredAt: at });
    const unordered = makeEvent({ id: 'b', stage: 'in_transit', occurredAt: at });
    expect(sortEventsDesc([unordered, arrived, departed, customs]).map((event) => event.id)).toEqual(['a', 'z', 'c', 'b']);
    expect(sortEventsDesc([unordered, makeEvent({ id: 'd', stage: 'in_transit', occurredAt: at })]).map((event) => event.id)).toEqual(['d', 'b']);
    // Delivery progress decides over the listing for any other stage.
    const out = makeEvent({ id: 'o', stage: 'out_for_delivery', occurredAt: at });
    expect(sortEventsDesc([departed, out]).map((event) => event.id)).toEqual(['o', 'a']);
  });

  it('orders a clearance and a scan in transit of one instant as their source listed them', () => {
    const at = '2026-11-28T19:55:00.000Z';
    // AliExpress lists "clearance started" (customs), then "clearance complete" (in transit), in one minute.
    const started = makeEvent({ id: 'z', stage: 'customs', occurredAt: at, tieOrder: 0 });
    const complete = makeEvent({ id: 'a', stage: 'in_transit', occurredAt: at, tieOrder: 1 });
    expect(sortEventsDesc([started, complete])).toEqual([complete, started]);
    expect(currentStage([started, complete])).toBe('in_transit');
    // A source that lists the leg, then the clearance, keeps the clearance last.
    const leg = makeEvent({ id: 'b', stage: 'in_transit', occurredAt: at, tieOrder: 0 });
    const held = makeEvent({ id: 'y', stage: 'customs', occurredAt: at, tieOrder: 1 });
    expect(currentStage([leg, held])).toBe('customs');
    // Without the source's order, the clearance stays last, as before.
    expect(currentStage([makeEvent({ id: 'b', stage: 'in_transit', occurredAt: at }), makeEvent({ id: 'a', stage: 'customs', occurredAt: at })]))
      .toBe('customs');
  });

  it.each([
    ['FedEx', 'accepted', 'in_transit'],
    ['SXW Express', 'accepted', 'in_transit'],
    ['Spring GDS', 'accepted', 'in_transit'],
    ['Spring GDS', 'in_transit', 'out_for_delivery'],
  ] as const)('keeps %s\'s %s listed after %s of one instant behind it', (_carrier, listedLast, moved) => {
    const at = '2026-11-20T09:00:00.000Z';
    const first = makeEvent({ id: 'a', stage: moved, occurredAt: at, tieOrder: 0 });
    const last = makeEvent({ id: 'z', stage: listedLast, occurredAt: at, tieOrder: 1 });
    expect(sortEventsDesc([last, first])).toEqual([first, last]);
    expect(currentStage([first, last])).toBe(moved);
  });

  it('latestEvent returns null for no events', () => {
    expect(latestEvent([])).toBeNull();
  });

  it('latestEvent picks the most recent one', () => {
    expect(latestEvent([older, newer])?.stage).toBe('in_transit');
  });
});

describe('currentStage / progressIndex', () => {
  it('returns null / -1 with no events', () => {
    expect(currentStage([])).toBeNull();
    expect(progressIndex([])).toBe(-1);
  });

  it('follows the latest event', () => {
    const events = [
      makeEvent({ id: 'a', stage: 'registered', occurredAt: '2026-06-01T08:00:00.000Z' }),
      makeEvent({ id: 'b', stage: 'out_for_delivery', occurredAt: '2026-06-03T08:00:00.000Z' }),
    ];
    expect(currentStage(events)).toBe('out_for_delivery');
    expect(progressIndex(events)).toBe(4);
  });

  it('does not let a newer app tracking event override a carrier status', () => {
    const carrierUpdate = makeEvent({
      id: 'carrier',
      stage: 'in_transit',
      occurredAt: '2026-06-01T08:00:00.000Z',
    });
    const trackingAdded = makeEvent({
      id: 'app',
      stage: 'pending',
      occurredAt: '2026-06-03T08:00:00.000Z',
    });

    expect(latestEvent([carrierUpdate, trackingAdded])).toBe(trackingAdded);
    expect(currentEvent([carrierUpdate, trackingAdded])).toBe(carrierUpdate);
    expect(currentStage([carrierUpdate, trackingAdded])).toBe('in_transit');
    expect(progressIndex([carrierUpdate, trackingAdded])).toBe(3);
  });

  it('does not let a newer announcement or acceptance step a moving parcel back', () => {
    const transit = makeEvent({ id: 'transit', stage: 'in_transit', occurredAt: '2026-06-02T08:00:00.000Z' });
    const accepted = makeEvent({ id: 'accepted', stage: 'accepted', occurredAt: '2026-06-03T08:00:00.000Z' });
    const notice = makeEvent({ id: 'notice', stage: 'registered', occurredAt: '2026-06-04T08:00:00.000Z' });
    const added = makeEvent({ id: 'added', stage: 'pending', occurredAt: '2026-06-05T08:00:00.000Z' });
    expect(currentEvent([transit, accepted, notice, added])).toBe(transit);
    expect(currentStage([notice, makeEvent({ ...transit, stage: 'out_for_delivery' })])).toBe('out_for_delivery');
    expect(currentEvent([makeEvent({ id: 'label', stage: 'registered', occurredAt: '2026-06-01T08:00:00.000Z' }), accepted, notice]))
      .toBe(accepted);
    expect(currentEvent([notice])).toBe(notice);
  });

  it('reads a relay pair as the scan the journal shows, not the line under it', () => {
    // The earlier carrier's copy names the place, so it heads the pair; the delivery carrier's scan is a few seconds newer.
    const head = makeEvent({ id: 'b-head', stage: 'in_transit', description: 'Sorted', occurredAt: '2026-06-02T08:00:00.000Z' });
    const line = makeEvent({ id: 'a-line', stage: 'in_transit', description: 'Sortiert', occurredAt: '2026-06-02T08:00:20.000Z', relayOf: 'b-head' });
    expect(currentEvent([head, line])).toBe(head);
    // At the same second the id no longer decides, in another stage neither does the stage.
    expect(currentEvent([head, { ...line, id: 'c-line', occurredAt: head.occurredAt, stage: 'customs' }])).toBe(head);
    // A copy whose scan is not there keeps a row of its own.
    expect(currentEvent([line])).toBe(line);
  });

  it('keeps the newest scan in a stage current past a carrier notice in none', () => {
    // The server stores a scan no rule gives a stage as pending where in transit would step back.
    const notice = makeEvent({ id: 'notice', stage: 'pending', description: 'Carrier notice', occurredAt: '2026-06-03T15:08:00.000Z' });
    for (const stage of ['delivered', 'exception', 'out_for_delivery', 'ready_for_pickup'] as const) {
      const scan = makeEvent({ id: stage, stage, occurredAt: '2026-06-03T14:59:00.000Z' });
      expect(latestEvent([scan, notice])).toBe(notice);
      expect(currentEvent([scan, notice])).toBe(scan);
      expect(currentStage([notice, scan])).toBe(stage);
    }
  });

  it('lets a new label start over after a problem, a return or a delivery', () => {
    const label = makeEvent({ id: 'label', stage: 'registered', occurredAt: '2026-06-04T08:00:00.000Z' });
    for (const stage of ['exception', 'returned', 'delivered'] as const) {
      const before = makeEvent({ id: 'before', stage, occurredAt: '2026-06-03T08:00:00.000Z' });
      const transit = makeEvent({ id: 'transit', stage: 'in_transit', occurredAt: '2026-06-02T08:00:00.000Z' });
      expect(currentEvent([transit, before, label])).toBe(label);
    }
    // A newer movement or problem is the current state, as before.
    const problem = makeEvent({ id: 'problem', stage: 'exception', occurredAt: '2026-06-05T08:00:00.000Z' });
    expect(currentEvent([label, problem])).toBe(problem);
  });

  it('keeps a return while the scans after it only carry the parcel back', () => {
    const at = (day: number) => `2026-06-${String(day).padStart(2, '0')}T08:00:00.000Z`;
    const failed = makeEvent({ id: 'failed', stage: 'failed_attempt', occurredAt: at(4) });
    const returned = makeEvent({ id: 'returned', stage: 'returned', occurredAt: at(5) });
    const hub = makeEvent({ id: 'hub', stage: 'in_transit', occurredAt: at(6) });
    const border = makeEvent({ id: 'border', stage: 'customs', occurredAt: at(7) });
    expect(currentEvent([failed, returned, hub])).toBe(returned);
    expect(currentEvent([failed, returned, hub, border])).toBe(returned);
    // A notice after the trip back reads as the trip's scan, which is still the return.
    const notice = makeEvent({ id: 'notice', stage: 'accepted', occurredAt: at(8) });
    expect(currentEvent([failed, returned, hub, notice])).toBe(returned);
    // A delivery round or a problem after the return is news of its own, and so is the trip after it.
    for (const stage of ['out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'delivered', 'exception'] as const) {
      const round = makeEvent({ id: 'round', stage, occurredAt: at(8) });
      expect(currentEvent([failed, returned, hub, round])).toBe(round);
      const after = makeEvent({ id: 'after', stage: 'in_transit', occurredAt: at(9) });
      expect(currentEvent([failed, returned, hub, round, after])).toBe(after);
    }
    // A new label after the return starts over, and its parcel moves on its own.
    const label = makeEvent({ id: 'label', stage: 'registered', occurredAt: at(8) });
    const moved = makeEvent({ id: 'moved', stage: 'in_transit', occurredAt: at(9) });
    expect(currentEvent([returned, hub, label, moved])).toBe(moved);
  });

  it('keeps a return the server holds over a problem row and the trip after it, and over nothing else', () => {
    const at = (day: number, hour = 8) => `2026-06-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:00:00.000Z`;
    const failed = makeEvent({ id: 'failed', stage: 'failed_attempt', occurredAt: at(4) });
    const returned = makeEvent({ id: 'returned', stage: 'returned', occurredAt: at(5) });
    // A check dated the carrier's summary of a problem at the check, before the return scan was listed.
    const problem = makeEvent({ id: 'problem', stage: 'exception', occurredAt: at(5, 13) });
    const hub = makeEvent({ id: 'hub', stage: 'in_transit', occurredAt: at(7) });
    expect(currentEvent([failed, returned, problem], true)).toBe(returned);
    expect(currentEvent([failed, returned, problem, hub], true)).toBe(returned);
    expect(currentStage([failed, returned, problem, hub], true)).toBe('returned');
    // Without the hold, the problem row ends the return.
    expect(currentEvent([failed, returned, problem, hub])).toBe(hub);
    // A delivery round after the return is news of its own, held or not.
    const round = makeEvent({ id: 'round', stage: 'out_for_delivery', occurredAt: at(8) });
    expect(currentEvent([failed, returned, problem, hub, round], true)).toBe(round);
    // A hold with no return among the rows reads them as they are.
    expect(currentEvent([failed, hub], true)).toBe(hub);
  });

  it('keeps progress at in-transit level while at customs', () => {
    const events = [
      makeEvent({ id: 'a', stage: 'customs', occurredAt: '2026-06-03T08:00:00.000Z' }),
    ];
    expect(progressIndex(events)).toBe(3);
  });
});

describe('isDelivered / isFinal', () => {
  it('detects delivery from the latest event', () => {
    const events = [
      makeEvent({ id: 'a', stage: 'delivered', occurredAt: '2026-06-04T08:00:00.000Z' }),
      makeEvent({ id: 'b', stage: 'in_transit', occurredAt: '2026-06-02T08:00:00.000Z' }),
    ];
    expect(isDelivered(events)).toBe(true);
    expect(isDelivered([events[1]])).toBe(false);
  });

  it('keeps a parcel delivered when tracking was added later', () => {
    const events = [
      makeEvent({ id: 'delivered', stage: 'delivered', occurredAt: '2026-06-01T08:00:00.000Z' }),
      makeEvent({ id: 'app', stage: 'pending', occurredAt: '2026-06-04T08:00:00.000Z' }),
    ];

    expect(isDelivered(events)).toBe(true);
  });

  it('treats delivered and returned as final', () => {
    expect(isFinal('delivered')).toBe(true);
    expect(isFinal('returned')).toBe(true);
    expect(isFinal('out_for_delivery')).toBe(false);
    expect(isFinal('ready_for_pickup')).toBe(false);
  });
});

describe('collectedFromPickupPoint', () => {
  const journey = (...stages: TrackingEvent['stage'][]) => stages.map((stage, index) =>
    makeEvent({ id: `e${index}`, stage, occurredAt: new Date(Date.UTC(2026, 5, 1, 8 + index)).toISOString() }));

  it('is true when the last movement before the delivery made the parcel ready for pickup', () => {
    expect(collectedFromPickupPoint(journey('accepted', 'in_transit', 'ready_for_pickup', 'delivered'))).toBe(true);
    // Notices, problem reports and further delivery scans move nothing.
    expect(collectedFromPickupPoint(journey('in_transit', 'ready_for_pickup', 'registered', 'exception', 'pending', 'delivered', 'delivered'))).toBe(true);
    // The order is the scans' own, not the order they arrive in.
    expect(collectedFromPickupPoint(journey('in_transit', 'ready_for_pickup', 'delivered').reverse())).toBe(true);
  });

  it('is false for a parcel taken back out for delivery, sent on or returned after it waited', () => {
    expect(collectedFromPickupPoint(journey('ready_for_pickup', 'out_for_delivery', 'delivered'))).toBe(false);
    expect(collectedFromPickupPoint(journey('failed_attempt', 'ready_for_pickup', 'in_transit', 'delivered'))).toBe(false);
    expect(collectedFromPickupPoint(journey('ready_for_pickup', 'returned', 'delivered'))).toBe(false);
    expect(collectedFromPickupPoint(journey('in_transit', 'out_for_delivery', 'delivered'))).toBe(false);
  });

  it('is null when no scan moved the parcel', () => {
    expect(collectedFromPickupPoint([])).toBeNull();
    expect(collectedFromPickupPoint(journey('pending', 'registered', 'delivered'))).toBeNull();
  });
});

describe('awaitingHandover', () => {
  const now = Date.parse('2026-06-03T10:00:00.000Z');
  const at = (stage: TrackingEvent['stage'], occurredAt: string, id = `${stage}-${occurredAt}`) => makeEvent({ id, stage, occurredAt });

  it('is true once the only carrier scans are labels, the first a day old or more', () => {
    expect(awaitingHandover([at('pending', '2026-06-01T08:00:00.000Z'), at('registered', '2026-06-02T10:00:00.000Z')], now)).toBe(true);
    // A label reprinted since: the first still counts.
    expect(awaitingHandover([at('registered', '2026-06-01T10:00:00.000Z'), at('registered', '2026-06-03T09:00:00.000Z')], now)).toBe(true);
  });

  it('waits a day after the label', () => {
    expect(awaitingHandover([at('registered', '2026-06-02T10:00:01.000Z')], now)).toBe(false);
  });

  it('is false once the carrier has the parcel, or before it has said anything', () => {
    expect(awaitingHandover([at('registered', '2026-05-30T10:00:00.000Z'), at('accepted', '2026-06-01T10:00:00.000Z')], now)).toBe(false);
    expect(awaitingHandover([at('registered', '2026-05-30T10:00:00.000Z'), at('exception', '2026-06-01T10:00:00.000Z')], now)).toBe(false);
    expect(awaitingHandover([at('pending', '2026-05-30T10:00:00.000Z')], now)).toBe(false);
    expect(awaitingHandover([], now)).toBe(false);
  });
});

describe('keptEnd', () => {
  const scan = (stage: TrackingEvent['stage'], day: number, hour = 10) => ({ stage, occurredAt: new Date(Date.UTC(2026, 5, day, hour)).toISOString() });
  const round = scan('out_for_delivery', 9);
  const delivered = scan('delivered', 10);
  const returned = scan('returned', 10);

  it('keeps a delivery over late paperwork while the server keeps the parcel delivered', () => {
    for (const late of [scan('in_transit', 11), scan('registered', 21), scan('accepted', 11), scan('failed_attempt', 10, 20)]) {
      expect(keptEnd([late, delivered, round], 'delivered')).toBe(delivered);
    }
    expect(keptEnd([scan('in_transit', 12), scan('out_for_delivery', 10, 22), delivered, round], 'delivered')).toBe(delivered);
    // The shelf it was collected from, told again the next day.
    expect(keptEnd([scan('ready_for_pickup', 11), delivered, scan('ready_for_pickup', 8)], 'delivered')).toBe(delivered);
  });

  it('leaves what may be the parcel\'s own story to its scans', () => {
    // The server took it back from its delivery.
    expect(keptEnd([scan('in_transit', 11), delivered, round], 'in_transit')).toBeUndefined();
    for (const news of [scan('exception', 11), scan('returned', 11), scan('ready_for_pickup', 11)]) {
      expect(keptEnd([news, delivered, round], 'delivered')).toBeUndefined();
    }
    expect(keptEnd([scan('in_transit', 11), scan('exception', 11), delivered], 'delivered')).toBeUndefined();
    // The next day's round: the parcel goes on, whatever the delivery said.
    for (const again of [scan('out_for_delivery', 11, 7), scan('failed_attempt', 11, 12)]) {
      expect(keptEnd([again, delivered, round], 'delivered')).toBeUndefined();
      expect(keptEnd([again, scan('in_transit', 10, 21), delivered, round], 'delivered')).toBeUndefined();
    }
    // Another parcel under its number, weeks later, and a trip that goes on.
    expect(keptEnd([scan('registered', 41), delivered, round], 'delivered')).toBeUndefined();
    expect(keptEnd([scan('in_transit', 13), scan('in_transit', 12), scan('in_transit', 11), delivered], 'delivered')).toBeUndefined();
    expect(keptEnd([scan('out_for_delivery', 11), returned], 'returned')).toBeUndefined();
  });

  it('leaves a return that starts after the delivery to its scans, whatever their stage', () => {
    // An app's event and a stored row name what the scan says of a return apart.
    for (const name of ['returnState', 'return_state']) {
      const back = { ...scan('in_transit', 11), [name]: 'under_way' };
      expect(keptEnd([back, delivered, round], 'delivered')).toBeUndefined();
      expect(keptEnd([scan('in_transit', 12), back, delivered, round], 'delivered')).toBeUndefined();
      // One called off leaves the parcel where it was.
      expect(keptEnd([{ ...back, [name]: 'called_off' }, delivered, round], 'delivered')).toBe(delivered);
      const off = { ...scan('in_transit', 12), [name]: 'called_off' };
      expect(keptEnd([off, back, delivered, round], 'delivered')).toBe(delivered);
      expect(keptEnd([{ ...back, ...scan('in_transit', 13) }, off, delivered, round], 'delivered')).toBeUndefined();
      // Delivered after all.
      expect(keptEnd([scan('in_transit', 11), delivered, { ...round, [name]: 'under_way' }], 'delivered')).toBe(delivered);
    }
  });

  it('keeps a return over the trip back and a problem told of it', () => {
    expect(keptEnd([scan('exception', 11), returned, round], 'returned')).toBe(returned);
    expect(keptEnd([scan('in_transit', 13), scan('exception', 11), returned], 'returned')).toBe(returned);
  });

  it('has nothing to keep when the scans already show the end, or none does', () => {
    expect(keptEnd([delivered, round], 'delivered')).toBeUndefined();
    expect(keptEnd([scan('in_transit', 11), returned], 'returned')).toBeUndefined();
    expect(keptEnd([scan('in_transit', 11), round], 'delivered')).toBeUndefined();
    expect(keptEnd([], 'delivered')).toBeUndefined();
  });
});

describe('returnInProgress', () => {
  const problem = makeEvent({ id: 'refused', stage: 'exception', occurredAt: '2026-06-03T08:00:00.000Z' });
  const onItsWay = makeEvent({ id: 'back', stage: 'in_transit', occurredAt: '2026-06-04T08:00:00.000Z' });
  const parcel = (events: TrackingEvent[], returnScan?: string): ParcelWithEvents => ({
    id: 'p1', trackingNumber: 'TEST00000001', label: 'Boots', carrier: 'postnord', createdAt: '2026-06-01T08:00:00.000Z', syncStatus: 'ok', events,
    ...returnScan ? { returnScan } : {},
  });

  it('holds from the scan that started the return, whatever the newest one says, and looks like a return', () => {
    for (const events of [[problem], [problem, onItsWay]]) {
      expect(returnInProgress(parcel(events, 'refused'))).toBe(true);
      expect(returnStart(parcel(events, 'refused'))).toBe(problem);
      expect(lookStage(parcel(events, 'refused'))).toBe('returned');
    }
  });

  it('ends with the parcel back at its sender or delivered, and never holds without that scan', () => {
    for (const stage of ['returned', 'delivered'] as const) {
      const over = parcel([problem, makeEvent({ id: 'end', stage, occurredAt: '2026-06-05T08:00:00.000Z' })], 'refused');
      expect(returnInProgress(over)).toBe(false);
      expect(returnStart(over)).toBeNull();
      expect(lookStage(over)).toBe(stage);
    }
    expect(returnInProgress(parcel([problem]))).toBe(false);
    expect(lookStage(parcel([problem]))).toBe('exception');
    expect(returnInProgress(parcel([], 'refused'))).toBe(false);
    // A scan the history no longer holds starts it still, without a day.
    expect(returnInProgress(parcel([onItsWay], 'gone'))).toBe(true);
    expect(returnStart(parcel([onItsWay], 'gone'))).toBeNull();
  });
});
