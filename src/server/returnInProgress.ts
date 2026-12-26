import 'server-only';

import { currentEvent, EARLY_STAGES, isFinal, MOVING_STAGES, sortEventsDesc, tieOrder, withRelays } from '../lib/stages';
import type { ApiTrackingEventRow } from '../generated/apiContract';
import { toEvent } from '../store/apiRepo';
import type { Stage, TrackingEvent } from '../types';
import { returnState, type ReturnState } from './returnState';
import { isRecord, type JsonObject } from './types';

/**
 * The stages of the scans that leave a return going: its trip back, customs, and the problem that starts it. A delivery
 * round, a missed delivery, a pickup point, a delivery, a new label and a plain return, back with the sender, end it.
 */
const GOES_BACK: ReadonlySet<Stage> = new Set<Stage>(['in_transit', 'customs', 'exception']);

/** A scan with what its carrier says of a return there, on the scan itself or a row shown under it. */
export type ReturnScan = Pick<TrackingEvent, 'id' | 'stage' | 'occurredAt' | 'tieOrder'> & { returnState?: ReturnState };

/**
 * The parcel's scans, newest first, as its return is read over them. At one instant that tells of a return, such as the
 * day of a carrier that gives no time, the scan that ends the parcel's way is the newest; the others go in the order
 * their source listed them, then the one that calls the return off, the one that tells of it, and the rest: by its stage
 * alone, the missed delivery it follows would sort after it.
 */
export function newestFirst<T extends ReturnScan>(scans: readonly T[]): T[] {
  const at = (scan: ReturnScan) => Date.parse(scan.occurredAt) || 0;
  const telling = new Set(scans.filter((scan) => scan.returnState).map(at));
  const said = (scan: ReturnScan) => scan.returnState === 'called_off' ? 2 : scan.returnState ? 1 : 0;
  return sortEventsDesc(scans.filter((scan) => scan.stage !== 'pending')).sort((a, b) => at(b) - at(a) || (telling.has(at(a))
    ? Number(isFinal(b.stage)) - Number(isFinal(a.stage)) || tieOrder(b.tieOrder) - tieOrder(a.tieOrder) || said(b) - said(a) : 0));
}

/**
 * Whether the scan at `index` of these, newest first, that tells of no return itself leaves the return before it going:
 * one that carries the parcel back (`GOES_BACK`), or an announcement or an acceptance after the parcel moved, a notice
 * there as for its stage (`currentScan`), where after anything else it is a new shipment.
 */
export function leavesReturn(scans: readonly ReturnScan[], index: number): boolean {
  const early = (scan: ReturnScan) => EARLY_STAGES.includes(scan.stage);
  const scan = scans[index]!;
  if (!early(scan)) return GOES_BACK.has(scan.stage);
  const before = scans.slice(index + 1).find((older) => older.returnState || !early(older));
  return before !== undefined && (MOVING_STAGES.has(before.stage) || early(before));
}

/**
 * The scan that started the return a parcel is on at the first of these scans, newest first: the oldest one that says a
 * return is under way, while every scan since leaves it going (`leavesReturn`). Null once the return was called off, the
 * parcel went out again or its carrier has it back with the sender.
 */
function startOf(scans: readonly ReturnScan[]): string | null {
  let start: string | null = null;
  for (const [index, scan] of scans.entries()) {
    if (scan.returnState === 'called_off') break;
    if (scan.returnState === 'under_way') start = scan.id;
    else if (!leavesReturn(scans, index)) break;
  }
  return start;
}

/**
 * The scans the apps list, each with what it says of a return there: on the scan itself or a row shown under it
 * (`relays`).
 */
export function withRelayStates<T extends ReturnScan>(listed: readonly T[], relays: ReadonlyMap<string, readonly ReturnScan[]>): T[] {
  return listed.map((scan) => ({ ...scan, returnState: scan.returnState ?? relays.get(scan.id)?.find((row) => row.returnState)?.returnState }));
}

/** The scan that started the return a parcel is on, among its scans (`startOf`). */
export function returnStart(scans: readonly ReturnScan[]): string | null {
  return startOf(newestFirst(scans));
}

/**
 * The id of the scan that started the return a parcel is on (`return_scan`), read over the scans the apps list
 * (`served`, the row as withEventPlaces serves it), with what their stored rows say of it (`shown`). None for a parcel
 * the apps show returned or delivered: a carrier that never tells when the parcel is back is returned from the start
 * (sentBack.ts).
 */
export function returnScan(served: JsonObject, shown: readonly JsonObject[]): string | null {
  if (!shown.some((scan) => returnState(scan))) return null;
  const { scans, stage } = listedScans(served, shown);
  return stage === null || isFinal(stage) ? null : startOf(scans);
}

/**
 * The scans the apps list, newest first, each with what its stored rows say of a return, and the stage of the one that
 * heads the parcel.
 */
export function listedScans(served: JsonObject, shown: readonly JsonObject[]): { scans: (TrackingEvent & ReturnScan)[]; stage: Stage | null } {
  const said = new Map(shown.map((scan) => [String(scan.id), returnState(scan) ?? undefined]));
  const events = (Array.isArray(served.tracking_events) ? served.tracking_events : []).filter(isRecord).map((scan): TrackingEvent & ReturnScan => {
    const event = toEvent(scan as unknown as ApiTrackingEventRow);
    return { ...event, returnState: said.get(event.id) };
  });
  const { listed, relays } = withRelays(events);
  return {
    scans: newestFirst(withRelayStates(listed, relays)),
    stage: currentEvent(events, isRecord(served.carrier_data) && served.carrier_data.return_held === true)?.stage ?? null,
  };
}

/**
 * What a scan is to its parcel's return: the one that starts it, one while it goes on, a problem on the way back that
 * says nothing of the return, or the one that brings the parcel back to its sender.
 */
export type ReturnStep = 'starts' | 'goes_on' | 'problem' | 'ends';

/** Stages many readers ask no notification for: a scan in one of them may not have told them of the return. */
export const QUIET_STAGES: ReadonlySet<unknown> = new Set<Stage>([...EARLY_STAGES, 'in_transit']);

/**
 * A scan's `ReturnStep` among its parcel's scans, with the scan that started the return (`start`), whether the scan
 * itself says it (`says`) and the earlier ones that told of it, but in a stage many readers aren't told (`toldBy`). Null
 * outside a return, and for a carrier whose return starts and ends in one stage.
 */
export function returnStep(
  id: string, scans: readonly ReturnScan[],
): { step: ReturnStep; start: string; says: boolean; toldBy: string[] } | null {
  const sorted = newestFirst(scans);
  const at = sorted.findIndex((scan) => scan.id === id);
  const scan = sorted[at];
  if (!scan) return null;
  const ends = scan.stage === 'returned';
  // The carrier may say more than once that the sender has the parcel back.
  const end = (older: ReturnScan) => older.stage === 'returned' && older.returnState !== 'under_way';
  const from = ends ? sorted.findIndex((older, index) => index >= at && !end(older)) : at;
  const start = from < 0 || (ends && !end(scan)) ? null : startOf(sorted.slice(from));
  if (start === null) return null;
  const step = ends ? 'ends' : scan.stage === 'exception' && !scan.returnState ? 'problem' : start === id ? 'starts' : 'goes_on';
  const toldBy = sorted.slice(at + 1, sorted.findIndex((older) => older.id === start) + 1)
    .filter((older) => older.returnState && !QUIET_STAGES.has(older.stage)).map((older) => older.id);
  return { step, start, says: scan.returnState === 'under_way', toldBy };
}
