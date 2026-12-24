import { languageStageStatus, type CarrierEvent, type CarrierResult, type Stage } from 'universal-parcel-scraper';
import { DateTime } from 'luxon';
import { eventTimestamp, resultTimezone } from 'universal-parcel-scraper/app';
import { carrierHomeZone } from 'universal-parcel-scraper/places';
import { scanDay } from './eventIdentity';
import { isRecord, type JsonObject } from './types';

/**
 * How far after a check a scan may be dated before its clock counts as read in
 * the wrong zone (`future_event_timestamp`). A lead under an hour is a clock
 * running a little fast.
 */
export const FUTURE_SCAN_MS = 60 * 60 * 1_000;

/** Whether a scan's time, read in `timezone`, is over an hour after `now`. */
export function datedAfterCheck(time: unknown, timezone: string, now: Date): boolean {
  const at = Date.parse(eventTimestamp(time, timezone) ?? '');
  return Number.isFinite(at) && at > now.getTime() + FUTURE_SCAN_MS;
}

/** A clock a few minutes fast is no plan. */
const PLANNED_SCAN_SKEW_MS = 5 * 60_000;

/**
 * The clocks of `result`'s scans dated, with their offset, more than a few minutes after `now`. A
 * carrier that enters some scans at their planned time (USPS, UPS, FedEx) holds them back from its
 * own lookup until they are due; a provider relaying one early waits for it too.
 */
export function plannedClocks(result: CarrierResult, now: Date): string[] {
  return (result.events ?? []).flatMap((event) => {
    const time = typeof event.time === 'string' ? event.time.trim() : '';
    return /(?:Z|[+-]\d{2}:?\d{2})$/i.test(time) && Date.parse(time) > now.getTime() + PLANNED_SCAN_SKEW_MS ? [time] : [];
  });
}

/**
 * A result whose summary a scan dated over an hour after its check gave (a
 * sender's notice on its own clock under the carrier's offset): its status
 * line, time and stage come from its newest scan before then, or from none when no scan comes before. The scan itself
 * is still stored and flagged, but it can't become the parcel's latest status,
 * then or once its time has passed: a stored row (`stored`, with `time`,
 * `description`, `occurred_at` and `created_at`) dated over an hour after it
 * was first stored keeps it out (`storedAhead`).
 */
export function withoutFutureSummary(result: CarrierResult, carrierId: string, now: Date,
  stored: readonly JsonObject[] = []): CarrierResult {
  const timezone = resultTimezone(carrierId, result);
  const events = result.events ?? [];
  const storedAhead = storedAheadOfCheck(stored);
  const ahead = events.filter((event) => datedAfterCheck(event.time, timezone, now)
    || storedAhead.has(scanKey(event)));
  if (ahead.length === 0) return result;
  const summaryAhead = datedAfterCheck(result.last_update, timezone, now)
    || ahead.some((event) => event.description === result.last_status_text);
  if (!summaryAhead) return result;
  const newest = events.filter((event) => !ahead.includes(event) && Number.isFinite(Date.parse(eventTimestamp(event.time, timezone) ?? '')))
    .sort((left, right) => Date.parse(eventTimestamp(right.time, timezone)!) - Date.parse(eventTimestamp(left.time, timezone)!))[0];
  if (!newest) {
    // No scan before the check tells the parcel: the answer gives no status line, time or stage of its own, and the
    // parcel keeps its own (a new one waits for its first scan).
    const rest: CarrierResult = { ...result, ...aheadStage(result, ahead) ? { status: 'pending', current_stage: 'pending' } : {} };
    delete rest.last_status_text;
    delete rest.last_update;
    return rest;
  }
  const stage = aheadStage(result, ahead) && newest.stage ? newest.stage as Stage : null;
  return {
    ...result,
    last_status_text: newest.description ?? result.last_status_text,
    last_update: newest.time ?? result.last_update,
    ...(stage ? { current_stage: stage, status: languageStageStatus(stage) } : {}),
  };
}

/**
 * A routing watermark (the newest scan's time) that a scan dated over an hour after its check set: the
 * router caps such a scan at the check, and a row stored so stands at its own time once that has passed.
 * Answers summarised by the newest scan before it (`withoutFutureSummary`) would read as older, and the
 * parcel would keep the status line it gave. The watermark comes back to the newest other scan, of the
 * answer (`events`, as normalized) or stored, when it is past that and no later than the check or the
 * newest scan dated ahead. Peek's own rows and sightings without a scan time are no scans.
 */
export function withoutAheadWatermark(time: number, events: readonly JsonObject[], stored: readonly JsonObject[], now: Date): number {
  if (!Number.isFinite(time)) return time;
  const raw = (row: JsonObject) => isRecord(row.raw_data) ? row.raw_data : row;
  const scans = [...events, ...stored].filter((row) => !String(row.provider_event_id ?? '').startsWith('app:')
    && raw(row).observed_without_provider_timestamp !== true);
  const ahead = aheadOfCheck(stored, now);
  const instants = (rows: readonly JsonObject[]) => rows.map((row) => Date.parse(String(row.occurred_at ?? ''))).filter(Number.isFinite);
  const aheadOf = instants(scans.filter(ahead));
  const others = instants(scans.filter((row) => !ahead(row)));
  if (aheadOf.length === 0 || others.length === 0) return time;
  const newest = Math.max(...others);
  return time > newest && time <= Math.max(now.getTime(), ...aheadOf) ? newest : time;
}

/**
 * The stored scan a saved status line (`line`) gives way to when only scans dated over an hour after their
 * check tell it: an answer set aside as older keeps the saved summary, and the parcel would keep their words
 * (a delivery partner's own newest scan older than the earlier carrier's). It is the newest other stored scan;
 * null when another scan tells the line, or none is stored.
 */
export function insteadOfAheadLine(line: unknown, stored: readonly JsonObject[], now: Date): JsonObject | null {
  const scans = stored.filter((row) => !String(row.provider_event_id ?? '').startsWith('app:')
    && row.observed_without_provider_timestamp !== true);
  const ahead = aheadOfCheck(stored, now);
  const telling = scans.filter((row) => row.description === line);
  if (telling.length === 0 || !telling.every(ahead)) return null;
  return scans.filter((row) => !ahead(row) && Number.isFinite(Date.parse(String(row.occurred_at ?? ''))))
    .sort((left, right) => Date.parse(String(right.occurred_at)) - Date.parse(String(left.occurred_at)))[0] ?? null;
}

/**
 * The stored rows dated over an hour after they were first stored (`storedAhead`), by `scanKey`.
 */
export function storedAheadOfCheck(stored: readonly JsonObject[]): Set<string> {
  return new Set(stored.filter((row) => storedAhead(row, row.created_at)).map(scanKey));
}

/**
 * Whether a stored row is dated over an hour after the check that first stored it (`storedAt`). Not a row a later
 * scan moved on purpose (`retimed_from`, a carrier re-dating its scan, see eventIdentity.ts): its clock was read
 * right, the carrier gave it a later time. Nor one whose provider dated it by then (17TRACK's `provider_time_iso`,
 * which the scraper read again in the zone of the scan's place): the scan had happened, and its wall clock was
 * read in a zone it isn't on (a carrier's home clock on a scan abroad), so it counts once its time has passed.
 * Nor one told by its day alone once that day had begun: the sync orders it among the day's scans (`afterSameDayScans`),
 * so its instant can pass the check by hours.
 */
export function storedAhead(row: JsonObject, storedAt: unknown): boolean {
  if (row.retimed_from || typeof storedAt !== 'string') return false;
  const check = new Date(storedAt);
  const ownInstant = Date.parse(typeof row.provider_time_iso === 'string' ? row.provider_time_iso : '');
  return datedAfterCheck(row.occurred_at, 'UTC', check) && !(ownInstant <= check.getTime() + FUTURE_SCAN_MS)
    && !dayBegun(row, check);
}

/** Whether a scan told by its day alone tells a day that had begun at the check, on its carrier's home clock. */
function dayBegun(row: JsonObject, check: Date): boolean {
  const day = scanDay(row);
  if (!day) return false;
  const zone = carrierHomeZone(String(row.provider_event_id ?? '').split(':')[0]!) ?? 'UTC';
  return DateTime.fromISO(day, { zone }).toMillis() <= check.getTime() + FUTURE_SCAN_MS;
}

/**
 * Whether a row, of an answer (`raw_data.time`) or stored (`time`), is dated over an hour after its check: after
 * `now`, or after when `stored` shows it was first stored.
 */
export function aheadOfCheck(stored: readonly JsonObject[], now: Date): (row: JsonObject) => boolean {
  const storedAhead = storedAheadOfCheck(stored);
  return (row) => datedAfterCheck(row.occurred_at, 'UTC', now)
    || storedAhead.has(scanKey(row));
}

/**
 * A scan as its carrier gave it, in an answer or its normalized event (`raw_data`), or as stored: its raw time, or the
 * day or wall clock alone where it gave no instant (`local_time`), and its wording.
 */
export function scanKey(scan: { time?: unknown; local_time?: unknown; description?: unknown; raw_data?: unknown }): string {
  const given = isRecord(scan.raw_data) ? scan.raw_data : scan;
  return JSON.stringify([given.time ?? given.local_time ?? null, scan.description ?? null]);
}

/** Whether the result's stage is the one a future scan gave it. */
function aheadStage(result: CarrierResult, ahead: readonly CarrierEvent[]): boolean {
  return Boolean(result.current_stage) && ahead.some((event) => event.stage === result.current_stage);
}
