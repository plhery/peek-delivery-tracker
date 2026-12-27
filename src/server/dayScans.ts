import { DateTime } from 'luxon';
import { EVENT_STAGE_ORDER, isFinal } from '../lib/stages';
import { clockDay, scanDay, UNWORDED_STEP } from './eventIdentity';
import type { Stage } from '../types';
import type { JsonObject } from './types';

const SECOND_MS = 1_000;

/** For each of an answer's scans, newest first, the instant of the next one listed after it that has a clock. */
function clockedAfter(instants: readonly (string | null)[], days: readonly (string | null)[]): number[] {
  let next = Number.POSITIVE_INFINITY;
  return instants.map((instant, index) => {
    const listed = next;
    const at = Date.parse(String(instant ?? ''));
    if (!days[index] && Number.isFinite(at)) next = at;
    return listed;
  });
}

/** A scan its source gives by the day alone, by its day and words: another source's copy of it is the same step. */
export const dayStep = (day: string, words: unknown) => `${day} ${String(words ?? UNWORDED_STEP).trim()}`;

/**
 * The instants of an answer's scans (`instants`, as `buildEvents` dates them) once a scan its carrier
 * dates by its day alone (`days`, which start on `dayZone`) also follows the newest scan of that day
 * in a stage no further on than its own (`stages`), of the answer or stored from any source: a second
 * after it. FedEx gives its pickup by its day; 17TRACK timed the label that day. A scan Peek has had
 * since `firstReads` follows none of its own stage dated later than that: Česká pošta's morning scan
 * is not the step after the one DHL timed that evening. A delivery follows the delivery another source timed that
 * day, whatever was scanned after it. A delivery or a return also follows the scans another source gave by that day
 * alone, whose day may start later: the stored ones that are no scan of the answer (`given`, each `dayStep`). A scan
 * dated after the check (`now`) leads none. The answer's own order stands: such a scan stays at its date when the move
 * would take it past the next scan the answer lists after it, a scan of that day in a later stage, or a stage change
 * Peek saw that day without a time, in its stage or a later one. Then the scans of that day all stay as given, except a
 * delivery or a return, which still follows its day where its own move fits: 17TRACK timed a depot scan after the
 * round, and Česká pošta's delivery comes before neither. Those of other days move. A row that the scan its carrier
 * lists before it already stands past holds it back no more. A wall clock in no zone (YunExpress's) keeps its date and
 * leads none.
 */
export function afterSameDayScans(
  scans: readonly JsonObject[],
  days: readonly (string | null)[],
  dayZone: string,
  instants: readonly (string | null)[],
  stages: readonly string[],
  stored: readonly JsonObject[],
  firstReads: readonly (number | null)[],
  given: ReadonlySet<string>,
  now?: Date,
): (string | null)[] {
  const rank = (stage: unknown) => EVENT_STAGE_ORDER.indexOf(String(stage));
  const at = (value: unknown) => Date.parse(String(value ?? ''));
  const scan = (row: JsonObject) => !String(row.provider_event_id ?? '').startsWith('app:');
  // Scans with a clock in a stage of their own (Peek's pending is none), and stage changes seen without a time.
  const clocked = [
    ...instants.flatMap((instant, index) => days[index] ? [] : [{ at: at(instant), rank: rank(stages[index]) }]),
    ...stored.filter((row) => scan(row) && row.observed_without_provider_timestamp !== true && scanDay(row) === null && clockDay(row) === null)
      .map((row) => ({ at: at(row.occurred_at), rank: rank(row.stage) })),
  ].filter((row) => Number.isFinite(row.at) && row.rank > 0);
  const seen = stored.filter((row) => scan(row) && row.observed_without_provider_timestamp === true)
    .map((row) => ({ at: at(row.occurred_at), rank: rank(row.stage) })).filter((row) => Number.isFinite(row.at) && row.rank > 0);
  const byDay = stored.filter((row) => scan(row) && row.observed_without_provider_timestamp !== true)
    .map((row) => ({ day: scanDay(row) ?? clockDay(row), words: row.description, at: at(row.occurred_at), rank: rank(row.stage) }))
    .filter((row) => row.day !== null && !given.has(dayStep(row.day, row.words)) && Number.isFinite(row.at) && row.rank > 0);
  const nextClocked = clockedAfter(instants, days);
  const kept = new Set<string>();
  let moved = [...instants];
  let older = Number.NaN;
  for (let index = instants.length - 1; index >= 0; index -= 1) {
    const given = at(instants[index]);
    if (!Number.isFinite(given)) continue;
    const day = days[index];
    const stays = day !== null && day !== undefined && kept.has(day);
    if (!day || stays && !isFinal(stages[index] as Stage) || scanDay(scans[index]) === null) {
      older = given;
      continue;
    }
    const start = DateTime.fromISO(day, { zone: dayZone });
    const nextDay = start.plus({ days: 1 }).toMillis();
    const ofDay = (row: { at: number }) => row.at >= start.toMillis() && row.at < nextDay;
    const own = rank(stages[index]);
    const newest = (leads: (rank: number) => boolean, until = Number.POSITIVE_INFINITY) => Math.max(...clocked
      .filter((row) => ofDay(row) && leads(row.rank) && row.at <= until && (!now || row.at <= now.getTime())).map((row) => row.at));
    const delivery = stages[index] === 'delivered' ? newest((other) => other === own) : Number.NEGATIVE_INFINITY;
    const lead = Number.isFinite(delivery) ? delivery
      : Math.max(newest((other) => other < own), newest((other) => other === own, firstReads[index] ?? undefined),
        ...isFinal(stages[index] as Stage) ? byDay.filter((row) => row.day === day && row.rank < own && row.at + SECOND_MS < nextClocked[index]!
          && (!now || row.at <= now.getTime())).map((row) => row.at) : []);
    const to = Math.min(nextDay - 1, Math.max(given, ofDay({ at: older }) ? older + SECOND_MS : given, lead + SECOND_MS));
    const passed = (row: { at: number }) => row.at <= older;
    const bound = Math.min(nextClocked[index]!, ...clocked.filter((row) => ofDay(row) && row.rank > own && !passed(row)).map((row) => row.at),
      ...seen.filter((row) => ofDay(row) && row.rank >= own && !passed(row)).map((row) => row.at));
    if (to > given && to >= bound) {
      if (stays) {
        older = given;
        continue;
      }
      // Read again with that day's scans at their dates.
      kept.add(day);
      moved = [...instants];
      older = Number.NaN;
      index = instants.length;
      continue;
    }
    if (to > given) moved[index] = DateTime.fromMillis(to, { zone: 'utc' }).toISO({ suppressMilliseconds: true });
    older = to;
  }
  return moved;
}
