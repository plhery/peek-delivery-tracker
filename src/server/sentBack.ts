import 'server-only';

import { neverTellsArrival, sentBack } from 'universal-parcel-scraper/app';
import { currentEvent, withRelays } from '../lib/stages';
import type { ApiTrackingEventRow } from '../generated/apiContract';
import { toEvent } from '../store/apiRepo';
import type { Stage, TrackingEvent } from '../types';
import { leavesReturn, newestFirst, withRelayStates, type ReturnScan } from './returnInProgress';
import { returnState } from './returnState';
import { scanSource } from './scanRepeats';
import { isRecord, type JsonObject } from './types';

/** A scan as the word on its parcel's return is read: what it says of one, in which words, and who told it (`scanSource`). */
export type ToldScan = ReturnScan & Pick<TrackingEvent, 'description'> & { source: string };

/**
 * What a scan of a return means with a carrier that is not known to say when the sender has the parcel (the scraper's
 * sentBack.ts): that the parcel was sent back, though its stage is `returned`, or that the sender does have it. Null for
 * any other carrier, whose stage tells the two apart. A universal provider's row of no named carrier is the parcel's own
 * carrier's.
 */
export function returnWord(scan: Pick<ToldScan, 'stage' | 'description' | 'source' | 'returnState'>, parcelCarrier: string): 'sent_back' | 'with_sender' | null {
  const [told, provider] = scan.source.split('/');
  const carrier = told && told !== 'unknown' ? told : parcelCarrier;
  if (!neverTellsArrival(carrier)) return null;
  // The scraper words the delivery that ends a provider's copy of a return itself, on such a copy alone.
  const said = { stage: scan.stage, description: scan.description, return_state: scan.returnState, ...provider ? { provider_leg: 'return' } : {} };
  if (sentBack(carrier, said)) return 'sent_back';
  return scan.stage === 'returned' ? 'with_sender' : null;
}

/**
 * The scans that tell of the way back a parcel is on, newest first, each with the rows shown under it that do (`relays`):
 * none once it was called off, the parcel went out again or was sent anew.
 */
export function wayBack<T extends ToldScan>(scans: readonly T[], relays: ReadonlyMap<string, readonly T[]> = new Map()): T[] {
  const rows = new Map(scans.map((scan) => [scan.id, [scan, ...relays.get(scan.id) ?? []]]));
  const told: T[] = [];
  const steps = newestFirst(withRelayStates(scans, relays));
  for (const [index, step] of steps.entries()) {
    if (step.returnState === 'called_off') break;
    told.push(...rows.get(step.id)!.filter((row) => row.stage === 'returned' || row.returnState === 'under_way'));
    if (step.stage !== 'returned' && step.returnState !== 'under_way' && !leavesReturn(steps, index)) break;
  }
  return told;
}

/**
 * Whether the parcel reads "Sent back" by the scans that tell of its way back (`wayBack`): no carrier that takes it back
 * is known to say when the sender has it. At `returned`, only the scans in that stage could say that it is there.
 */
export function isSentBack(told: readonly ToldScan[], parcelCarrier: string, returned: boolean): boolean {
  const said = returned ? told.filter((scan) => scan.stage === 'returned') : told;
  return said.length > 0 && said.every((scan) => returnWord(scan, parcelCarrier) === 'sent_back');
}

/** A stored row, or one about to be, as the word on its parcel's return is read. */
export function toldScan(row: JsonObject): ToldScan {
  return {
    id: String(row.id), stage: row.stage as Stage, occurredAt: String(row.occurred_at), description: String(row.description ?? ''),
    source: scanSource(row.provider_event_id, row.universal_provider), returnState: returnState(row) ?? undefined,
    ...typeof row.tie_order === 'number' ? { tieOrder: row.tie_order } : {},
  };
}

/** Whether a row about to be stored says that the sender has the parcel though its carrier is listed as never saying so. */
export function tellsArrival(row: JsonObject, parcelCarrier: string): boolean {
  return returnWord(toldScan({ ...isRecord(row.raw_data) ? row.raw_data : {}, ...row }), parcelCarrier) === 'with_sender';
}

/**
 * Whether the apps say "Sent back" (`sent_back`) of a parcel on its way back (`returning`: its `return_scan` is served) or
 * shown returned, read over the stored rows of the scans the apps list (`shown`).
 */
export function servedSentBack(served: JsonObject, shown: readonly JsonObject[], returning: boolean): boolean {
  const stored = new Map(shown.map(toldScan).map((scan) => [scan.id, scan]));
  const carrier = String(served.carrier ?? '');
  if (![...stored.values()].some((scan) => returnWord(scan, carrier) === 'sent_back')) return false;
  const events = Array.isArray(served.tracking_events) ? served.tracking_events.filter(isRecord).map((scan) => toEvent(scan as unknown as ApiTrackingEventRow)) : [];
  if (!returning && currentEvent(events, isRecord(served.carrier_data) && served.carrier_data.return_held === true)?.stage !== 'returned') return false;
  const rows = (list: readonly TrackingEvent[]) => list.flatMap((event) => stored.get(event.id) ?? []);
  const { listed, relays } = withRelays(events);
  const told = wayBack(rows(listed), new Map([...relays].map(([id, copies]) => [id, rows(copies)])));
  return isSentBack(told, carrier, !returning);
}
