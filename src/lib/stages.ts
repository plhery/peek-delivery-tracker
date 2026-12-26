import type { Parcel, ParcelWithEvents, Stage, TrackingEvent } from '../types';

/** The happy path, in order. Progress is measured against these. */
export const CORE_STAGES: readonly Stage[] = [
  'pending',
  'registered',
  'accepted',
  'in_transit',
  'out_for_delivery',
  'delivered',
];

export interface StageMeta {
  label: string;
  emoji: string;
  /** Visual tone: ok = normal progress, warn = needs attention, done = final. */
  tone: 'ok' | 'warn' | 'done';
  /** Where this stage sits on the happy path (index into CORE_STAGES). */
  progress: number;
}

export const STAGE_META: Record<Stage, StageMeta> = {
  pending: { label: 'Tracked', emoji: '🔎', tone: 'ok', progress: 0 },
  registered: { label: 'Announced', emoji: '📝', tone: 'ok', progress: 1 },
  accepted: { label: 'Posted', emoji: '📮', tone: 'ok', progress: 2 },
  in_transit: { label: 'In transit', emoji: '🚚', tone: 'ok', progress: 3 },
  customs: { label: 'At customs', emoji: '🛃', tone: 'warn', progress: 3 },
  out_for_delivery: {
    label: 'Out for delivery',
    emoji: '🛵',
    tone: 'ok',
    progress: 4,
  },
  failed_attempt: {
    label: 'Delivery attempted',
    emoji: '📪',
    tone: 'warn',
    progress: 4,
  },
  ready_for_pickup: {
    label: 'Ready for pickup',
    emoji: '🏤',
    tone: 'warn',
    progress: 4,
  },
  exception: {
    label: 'Needs attention',
    emoji: '⚠️',
    tone: 'warn',
    progress: 3,
  },
  delivered: { label: 'Delivered', emoji: '✅', tone: 'done', progress: 5 },
  returned: { label: 'Returned to sender', emoji: '↩️', tone: 'warn', progress: 5 },
};

export function stageMeta(stage: Stage): StageMeta {
  return STAGE_META[stage];
}

/** Shared with notification ordering; coarse carrier times resolve by delivery progress. */
export const EVENT_STAGE_ORDER: readonly string[] = ['pending', 'registered', 'accepted', 'in_transit', 'customs',
  'exception', 'out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'delivered', 'returned'];

/**
 * A scan's place among those its source dated alike, from the oldest (`tie_order`), which orders
 * scans of one instant in one stage; -1 for a scan without one, read as older than those with one.
 */
export function tieOrder(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : -1;
}

/** How far along a stage is among `EVENT_STAGE_ORDER`, customs and in transit as one step; -1 for none. */
export function stepRank(stage: unknown): number {
  return EVENT_STAGE_ORDER.indexOf(String(stage === 'customs' ? 'in_transit' : stage));
}

/** A scan of one instant, as `laterAtOneInstant` orders it: its stage and its place in its source's listing (`tie_order`). */
export interface InstantScan { stage: unknown; tie: unknown }

/**
 * How two scans of one instant are ordered, positive when `right` came later: by delivery progress, then in the order
 * their source listed them (`tie_order`). Customs and in transit go by that order before their progress: a source that
 * lists a clearance and the leg after it, or that leg and a clearance after it, in one second says which came last.
 * Elsewhere the stage says it, over a source that lists an acceptance after the parcel moved on.
 */
export function laterAtOneInstant(left: InstantScan, right: InstantScan): number {
  const progress = (stage: unknown) => EVENT_STAGE_ORDER.indexOf(String(stage));
  return stepRank(right.stage) - stepRank(left.stage) || tieOrder(right.tie) - tieOrder(left.tie) || progress(right.stage) - progress(left.stage);
}

/** What ordering a scan needs: the server's rows and the apps' events both have it. */
type OrderedScan = Pick<TrackingEvent, 'id' | 'stage' | 'occurredAt' | 'tieOrder'>;

/** Newest first, scans of one instant as `laterAtOneInstant` orders them, then stable event identity. */
export function sortEventsDesc<T extends OrderedScan>(events: readonly T[]): T[] {
  const times = new Map(events.map((event) => [event, Date.parse(event.occurredAt) || 0]));
  return [...events].sort((a, b) => times.get(b)! - times.get(a)!
    || laterAtOneInstant({ stage: a.stage, tie: a.tieOrder }, { stage: b.stage, tie: b.tieOrder })
    || b.id.localeCompare(a.id));
}

export function latestEvent(events: TrackingEvent[]): TrackingEvent | null {
  return sortEventsDesc(events)[0] ?? null;
}

/** Carrier stages before the parcel moves, in order. */
export const EARLY_STAGES: readonly Stage[] = ['registered', 'accepted'];
/** Stages of a parcel on its way, short of a final one. */
export const MOVING_STAGES: ReadonlySet<Stage> = new Set<Stage>(['in_transit', 'customs', 'out_for_delivery', 'failed_attempt', 'ready_for_pickup']);

/** What the server holds a return over (`return_held`): the trip back, customs, or a problem. */
const RETURN_HOLDING: ReadonlySet<Stage> = new Set<Stage>(['in_transit', 'customs', 'exception']);

/**
 * The event that represents the parcel's current delivery state.
 *
 * The step its owner marked delivered (`marked`) stands there while it does, over a scan its carrier dated ahead too.
 *
 * A pending event only records that tracking was added to this app. Carrier
 * history can predate that action, so pending must not override a real update
 * merely because it has a newer timestamp. An announcement or acceptance after
 * the parcel has moved on is a notice or a reworded scan, not a step back: the
 * scan before it still says where the parcel is. After a problem, a return or
 * a delivery, a new label starts over. A delivery holds over the scans on the way
 * the carrier logs within the hour after it (`deliveryKept`), as the server keeps
 * the parcel delivered. A return holds while the scans after it
 * only carry the parcel back (`returnUnderWay`). A scan the journal shows as a
 * line under another (`relayOf`) is part of that scan's step, whichever is newer.
 * While the server holds the parcel's return (`returnHeld`), the return stays its
 * event over a trip scan, customs or a problem, as the server stores it: a row
 * an earlier check dated at the check in a problem's stage can sit after it.
 */
export function currentEvent(events: TrackingEvent[], returnHeld = false): TrackingEvent | null {
  const marked = events.find((event) => event.marked);
  if (marked) return marked;
  const scans = sortEventsDesc(withRelays(events).listed.filter((event) => event.stage !== 'pending'));
  const current = currentScan(scans) ?? latestEvent(events);
  return returnHeld && current && RETURN_HOLDING.has(current.stage)
    ? scans.find((scan) => scan.stage === 'returned') ?? current : current;
}

/**
 * The row the days without an update count from: the current scan, or the newest its carrier dated after it, such as a
 * notice that a flight is late (`latestNotice`), which leaves the headline on the scan.
 */
export function latestUpdate(parcel: ParcelWithEvents): TrackingEvent | null {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const notice = parcel.latestNotice ? parcel.events.find((event) => event.id === parcel.latestNotice) : undefined;
  return current && notice && Date.parse(notice.occurredAt) > Date.parse(current.occurredAt) ? notice : current;
}

/** The stage a parcel is at: its current scan's, and none before its first scan. */
export function parcelStage(parcel: ParcelWithEvents): Stage | null {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  return current && current.stage !== 'pending' ? current.stage : null;
}

/**
 * The scans the journal lists, and the rows each one has under it: a row served under another (`relayOf`: another
 * carrier's copy of that scan, its repeat or a notice) is part of the scan it names, and keeps a row of its own when
 * that scan is not there.
 */
export function withRelays<T extends Pick<TrackingEvent, 'id' | 'relayOf'>>(events: readonly T[]): { listed: T[]; relays: Map<string, T[]> } {
  const byId = new Map(events.map((event) => [event.id, event]));
  const relays = new Map<string, T[]>();
  const folded = new Set<T>();
  for (const event of events) {
    const scan = event.relayOf ? byId.get(event.relayOf) : undefined;
    if (!scan || scan === event || scan.relayOf) continue;
    relays.set(scan.id, [...(relays.get(scan.id) ?? []), event]);
    folded.add(event);
  }
  return { listed: events.filter((event) => !folded.has(event)), relays };
}

/**
 * What the rows under a scan (`withRelays`) say in other words than the scan's own, once each, for an assistant: with the
 * day they were told where that is another one, as the newest notice under a scan can be days younger.
 */
export function relayWords<T extends Pick<TrackingEvent, 'description'>>(scan: T, rows: readonly T[] = [], dayOf: (row: T) => string): string[] {
  const words = (row: T) => row.description.normalize('NFC').trim();
  const seen = new Set(['', words(scan)]);
  return rows.flatMap((row) => {
    const told = words(row);
    if (seen.has(told)) return [];
    seen.add(told);
    return [dayOf(row) === dayOf(scan) ? told : `${told} (${dayOf(row)})`];
  });
}

/** A scan as `currentScan` reads it: an app's event (`occurredAt`) or a stored row (`occurred_at`). */
type CurrentScanInput = { stage?: unknown; occurredAt?: unknown; occurred_at?: unknown };
/** One as `keptEnd` does, with what it says of a return (`ReturnState`, returnState.ts). */
type KeptScanInput = CurrentScanInput & { returnState?: unknown; return_state?: unknown };

/** `currentEvent` of a parcel's carrier scans, newest first: the server reads its rows by it too. */
export function currentScan<T extends CurrentScanInput>(newestFirst: readonly T[]): T | undefined {
  const early = (scan: T) => EARLY_STAGES.indexOf(scan.stage as Stage);
  let current = newestFirst[0];
  if (!current) return undefined;
  for (const event of newestFirst.slice(1)) {
    if (early(current) < 0) break;
    if (MOVING_STAGES.has(event.stage as Stage)) {
      current = event;
      break;
    }
    if (early(event) < 0) break;
    if (early(event) > early(current)) current = event;
  }
  const fromCurrent = newestFirst.slice(newestFirst.indexOf(current));
  return returnUnderWay(fromCurrent) ?? deliveryKept(fromCurrent) ?? current;
}

/**
 * How long after its delivery a scan of the parcel on its way is the round's own bookkeeping rather than news: the
 * carrier's next stop, or the shelf it was collected from. The server keeps such a parcel delivered
 * (`movedAfterDelivery`, trackingSync.ts), and the apps read its scans the same way.
 */
export const MOVED_AFTER_DELIVERY_MS = 3_600_000;

/**
 * The delivery that the scans on the way after it, newest first, leave current: the newest of them came within
 * `MOVED_AFTER_DELIVERY_MS` of it. Undefined when the newest scan is not on the way, when no delivery comes straight
 * before the scans on the way, or when the newest came an hour or more after it, when the carrier has the parcel on its
 * way again. Undefined too when that newest scan has the parcel ready for pickup and nothing had it wait there before
 * the delivery: the carrier told the drop-off at the point as a delivery, and the parcel waits for its reader.
 */
function deliveryKept<T extends CurrentScanInput>(newestFirst: readonly T[]): T | undefined {
  const newest = newestFirst[0];
  if (!newest || !MOVING_STAGES.has(newest.stage as Stage)) return undefined;
  const index = newestFirst.findIndex((scan) => !MOVING_STAGES.has(scan.stage as Stage));
  const before = newestFirst[index];
  if (before?.stage !== 'delivered') return undefined;
  if (newest.stage === 'ready_for_pickup' && !newestFirst.slice(index).some((scan) => scan.stage === 'ready_for_pickup')) return undefined;
  const at = (scan: T) => Date.parse(String(scan.occurredAt ?? scan.occurred_at ?? ''));
  return at(newest) - at(before) < MOVED_AFTER_DELIVERY_MS ? before : undefined;
}

/**
 * The scans, newest first, without those logged after the delivery they leave current (`deliveryKept`): they are the
 * round's next stop or the shelf it was collected from, nowhere the parcel went on to.
 */
export function withoutScansPastDelivery<T extends CurrentScanInput>(newestFirst: readonly T[]): readonly T[] {
  const current = currentScan(newestFirst.filter((scan) => scan.stage !== 'pending'));
  return current?.stage === 'delivered' ? newestFirst.slice(newestFirst.indexOf(current)) : newestFirst;
}

/** How many scans dated after a parcel's end, and how long after it, are its paperwork: more, or later, is another trip. */
const LATE_SCANS = 2;
const LATE_SCANS_MS = 30 * 86_400_000;
/** How long after a delivery a round or a missed one can be the same day's, told late: a later one is another round. */
const LATE_ROUND_MS = 12 * 3_600_000;

/**
 * The scan that ended a parcel the server keeps `delivered` or `returned` (`saved`), when the scans dated after it,
 * newest first, are only late paperwork: a hub's scan published after the door's, a label's notice, a copy on another
 * clock. The server weighs what the carrier's own answer says before it takes a parcel back from its end
 * (`movedAfterDelivery`, trackingSync.ts), so while it keeps one there, such a scan heads no page and is no news.
 * Undefined when the scans already show that end, and when what follows may be the parcel's own story: a problem or a
 * return after a delivery, one a scan in any stage says is under way included, a round past the day's own, a pickup
 * point it had not waited at before, a delivery round after a return, or more and later scans than paperwork has, as
 * under a number its carrier gave to another parcel.
 */
export function keptEnd<T extends KeptScanInput>(newestFirst: readonly T[], saved: unknown): T | undefined {
  if ((saved !== 'delivered' && saved !== 'returned') || currentScan(newestFirst)?.stage === saved) return undefined;
  const index = newestFirst.findIndex((scan) => scan.stage === saved);
  if (index < 1) return undefined;
  const end = newestFirst[index]!;
  const after = newestFirst.slice(0, index);
  if (saved === 'returned') return after.every((scan) => RETURN_HOLDING.has(scan.stage as Stage)) ? end : undefined;
  const at = (scan: T) => Date.parse(String(scan.occurredAt ?? scan.occurred_at ?? ''));
  const waited = newestFirst.slice(index).some((scan) => scan.stage === 'ready_for_pickup');
  const says = (scan: T) => scan.returnState ?? scan.return_state;
  const off = after.findIndex((scan) => says(scan) === 'called_off');
  // One called off since leaves the parcel where it was.
  const goesBack = (scan: T, place: number) => says(scan) === 'under_way' && (off < 0 || place < off);
  const paperwork = (scan: T, place: number) => goesBack(scan, place) ? false
    : scan.stage === 'out_for_delivery' || scan.stage === 'failed_attempt' ? at(scan) - at(end) <= LATE_ROUND_MS
      : scan.stage === 'ready_for_pickup' ? waited : scan.stage !== 'exception' && scan.stage !== 'returned';
  return after.length <= LATE_SCANS && at(after[0]!) - at(end) <= LATE_SCANS_MS && after.every(paperwork) ? end : undefined;
}

/** Stages of the scans that carry a parcel back to its sender once its return started. */
const RETURN_TRIP: ReadonlySet<unknown> = new Set<Stage>(['in_transit', 'customs']);

/**
 * The scan that returned the parcel to its sender, while the scans after it only carry the parcel
 * back (in transit, through customs): the carrier keeps scanning it on the way, and none of those
 * scans brings a delivery. A delivery round, a problem or a new label after the return ends it.
 * Undefined when the newest scan, newest first, is no such movement after a return.
 */
export function returnUnderWay<T extends { stage?: unknown }>(newestFirst: readonly T[]): T | undefined {
  if (!RETURN_TRIP.has(newestFirst[0]?.stage)) return undefined;
  const before = newestFirst.find((scan) => !RETURN_TRIP.has(scan.stage));
  return before?.stage === 'returned' ? before : undefined;
}

/** Whether a scan of this stage after a return only carries the parcel back (`returnUnderWay`). */
export function carriesBack(stage: unknown): boolean {
  return RETURN_TRIP.has(stage);
}

/** How long a label may wait before the page explains that the sender still has the parcel. */
export const HANDOVER_WAIT_MS = 24 * 3_600_000;

/** Whether the carrier has only ever announced the parcel: its label, and no scan. */
export function announcedOnly(events: readonly Pick<TrackingEvent, 'stage'>[]): boolean {
  const carrier = events.filter((event) => event.stage !== 'pending');
  return carrier.length > 0 && carrier.every((event) => event.stage === 'registered');
}

/**
 * Whether the carrier has only ever announced the parcel, its first label at
 * least a day ago: the sender made the label and still has the parcel. The
 * carrier has nothing more to say until they hand it over.
 */
export function awaitingHandover(events: readonly Pick<TrackingEvent, 'stage' | 'occurredAt'>[], now = Date.now()): boolean {
  if (!announcedOnly(events)) return false;
  const first = Math.min(...events.filter((event) => event.stage !== 'pending').map((event) => Date.parse(event.occurredAt) || now));
  return now - first >= HANDOVER_WAIT_MS;
}

/**
 * Whether a parcel shown as returned is a held return (`returnHeld`): the carrier is still scanning it on its way
 * back, and the server keeps checking it. Its pages say so under the return.
 */
export function heldReturn(parcel: Pick<Parcel, 'returnHeld'>, stage: Stage | null | undefined): boolean {
  return stage === 'returned' && parcel.returnHeld === true;
}

/**
 * Whether the parcel is on its way back to its sender (`returnScan`): its carrier announced the return and has not
 * brought it back yet. The apps say "Return in progress" in place of its stage, and it stays among the active parcels.
 */
export function returnInProgress(parcel: ParcelWithEvents): boolean {
  const stage = parcel.returnScan ? parcelStage(parcel) : null;
  return stage !== null && !isFinal(stage);
}

/**
 * Whether the parcel goes back to its sender with a carrier that is not known to say when it gets there (`sentBack`): the
 * apps say "Sent back" in place of "Return in progress" or "Returned to sender", which that carrier's word can't tell apart.
 */
export function wasSentBack(parcel: ParcelWithEvents): boolean {
  return parcel.sentBack === true && (parcelStage(parcel) === 'returned' || returnInProgress(parcel));
}

/**
 * Whether the round the parcel is out on goes to a shop or a locker, as its carrier says (`roundToPickupPoint`): the apps
 * say "On its way to the pickup point" in place of "Out for delivery". Its stage stays out for delivery.
 */
export function goesToPickupPoint(parcel: ParcelWithEvents): boolean {
  return parcel.roundToPickupPoint === true && parcelStage(parcel) === 'out_for_delivery' && !returnInProgress(parcel);
}

/**
 * Whether an answer names a last day to collect the parcel or a return its page did not show, which can come with no new
 * scan. Neither ending is news: the day has passed, or the parcel is back, which its scan says.
 */
export function namesDayOrReturn(parcel: Pick<Parcel, 'pickupDeadline' | 'returnScan'>, before: Pick<Parcel, 'pickupDeadline' | 'returnScan'>): boolean {
  return (!!parcel.pickupDeadline && parcel.pickupDeadline !== before.pickupDeadline)
    || (!!parcel.returnScan && parcel.returnScan !== before.returnScan);
}

/** The scan that started the return the parcel is on, where its history holds it. */
export function returnStart(parcel: ParcelWithEvents): TrackingEvent | null {
  return returnInProgress(parcel) ? parcel.events.find((event) => event.id === parcel.returnScan) ?? null : null;
}

/** The scan that tells of a parcel's return, whose carrier takes it back: the one that started it while it is in progress, else the one on top. */
export function returnTold(parcel: ParcelWithEvents): TrackingEvent | null {
  return returnInProgress(parcel) ? returnStart(parcel) : currentEvent(parcel.events, parcel.returnHeld) ?? null;
}

/** The stage a parcel takes its colours and Pip's mood from: a return's from the day it starts. */
export function lookStage(parcel: ParcelWithEvents): Stage | null {
  return returnInProgress(parcel) ? 'returned' : parcelStage(parcel);
}

/**
 * Whether a parcel shown as returned is still followed (`returnFollowedUntil`): the server checks it for three
 * days after the return was first read, and its link can still take an alert.
 */
export function followedReturn(parcel: Pick<Parcel, 'returnFollowedUntil'>, stage: Stage | null | undefined, now: number): boolean {
  return stage === 'returned' && Date.parse(parcel.returnFollowedUntil ?? '') > now;
}

/**
 * Whether a parcel shown as delivered was delivered by a tracking service's word alone, which its carrier has not shown
 * (`unconfirmedDeliveryUntil`): the server checks it daily for three days in case the carrier disputes the delivery,
 * and its link can still take an alert.
 */
export function unconfirmedDelivery(parcel: Pick<Parcel, 'unconfirmedDeliveryUntil'>, stage: Stage | null | undefined, now: number): boolean {
  return stage === 'delivered' && Date.parse(parcel.unconfirmedDeliveryUntil ?? '') > now;
}

/**
 * Whether a link's alerts are over for a parcel at this stage: delivered or returned, but for a held return, a return
 * still followed and a delivery still unconfirmed, which the server keeps alerting on and takes an alert for.
 */
export function linkAlertsOver(
  parcel: Pick<Parcel, 'returnHeld' | 'returnFollowedUntil' | 'unconfirmedDeliveryUntil'>, stage: Stage | null | undefined, now: number,
): boolean {
  return !!stage && isFinal(stage) && !heldReturn(parcel, stage) && !followedReturn(parcel, stage, now)
    && !unconfirmedDelivery(parcel, stage, now);
}

/** Stages that move a parcel: notices (announced, posted), problem reports and a delivery itself do not. */
const MOVEMENTS: ReadonlySet<Stage> = new Set<Stage>([...MOVING_STAGES, 'returned']);

/**
 * Whether a delivered parcel was collected from its pickup point: its last
 * movement before the delivery made it ready for pickup. Notices, problem
 * reports and further delivery scans moved nothing. A parcel taken back out
 * for delivery after it waited was brought to the door; one sent on or
 * returned was not collected there either. Null when no scan moved it.
 */
export function collectedFromPickupPoint(events: readonly OrderedScan[]): boolean | null {
  const moved = sortEventsDesc(events).find((event) => MOVEMENTS.has(event.stage));
  return moved ? moved.stage === 'ready_for_pickup' : null;
}

/**
 * The scans up to the parcel's newest delivery, newest first, and all of them while none is a delivery. What the
 * carrier logs after a delivery (its closing scan, the point's shelf) does not say how the parcel was delivered.
 */
export function scansToDelivery<T extends OrderedScan>(events: readonly T[]): T[] {
  const newestFirst = sortEventsDesc(events);
  return newestFirst.slice(Math.max(0, newestFirst.findIndex((event) => event.stage === 'delivered')));
}

export function currentStage(events: TrackingEvent[], returnHeld = false): Stage | null {
  return currentEvent(events, returnHeld)?.stage ?? null;
}

export function isDelivered(events: TrackingEvent[]): boolean {
  return currentStage(events) === 'delivered';
}

export function isFinal(stage: Stage): boolean {
  return stage === 'delivered' || stage === 'returned';
}
