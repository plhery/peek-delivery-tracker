import 'server-only';

import type { ApiTrackingEventRow } from '../generated/apiContract';
import { currentEvent, isFinal, MOVING_STAGES, sortEventsDesc, withRelays } from '../lib/stages';
import { toEvent } from '../store/apiRepo';
import { TOLD_AGAIN_MS } from './scanRepeats';
import { isRecord, type JsonObject } from './types';

/** Pickup points keep a parcel for one to two weeks, hardly any for three: after that long without a word it may have gone back. */
const LONG_WAIT_MS = 21 * 24 * 60 * 60_000;

/**
 * The id of the scan since which a parcel waits at its pickup point (`waiting_scan`), once its carrier has said nothing
 * more for three weeks (`LONG_WAIT_MS`): the first that made it ready for pickup since it last moved. Read over the scans
 * the apps list (`served`, the row as withEventPlaces serves it), and the one that told that step first, minutes before, under
 * its line (`laterLeads`). A reminder or any other notice starts the three weeks
 * again, and the parcel's next scan ends it. None while the carrier's own last day to collect is still ahead (`lastDay`),
 * nor once the parcel is archived.
 */
export function waitingScan(row: JsonObject, served: JsonObject, lastDay: string | null, now = Date.now()): string | null {
  if (row.archived_at || lastDay || !Array.isArray(served.tracking_events)) return null;
  const events = served.tracking_events.filter(isRecord).map((event) => toEvent(event as unknown as ApiTrackingEventRow));
  const current = currentEvent(events);
  if (current?.stage !== 'ready_for_pickup') return null;
  const notice = events.find((event) => event.id === served.latest_notice);
  const heard = Math.max(...[current, notice].map((event) => Date.parse(event?.occurredAt ?? '') || 0));
  if (now - heard < LONG_WAIT_MS) return null;
  const { listed, relays } = withRelays(events);
  const scans = sortEventsDesc(listed);
  let first = current;
  for (const scan of scans.slice(scans.indexOf(current) + 1)) {
    if (scan.stage === 'ready_for_pickup') first = scan;
    else if (MOVING_STAGES.has(scan.stage) || isFinal(scan.stage)) break;
  }
  if (first.firstOfRun) return first.firstOfRun;
  const at = (event: typeof first) => Date.parse(event.occurredAt);
  const told = (relays.get(first.id) ?? []).filter((event) => event.stage === 'ready_for_pickup' && at(first) - at(event) <= TOLD_AGAIN_MS);
  return told.reduce((oldest, event) => (at(event) < at(oldest) ? event : oldest), first).id;
}
