/**
 * Universal copies a parcel's timeline leaves out once its own carrier answers.
 *
 * A universal provider copies a carrier's scans, sometimes reworded, a zone
 * away or a few minutes off. The sync stores one row of a scan when it can
 * tell the copy from the carrier's scan (eventIdentity.ts); the copies it
 * cannot tell apart stay stored. Once a direct carrier is confirmed for the
 * parcel, its timeline leaves out such a copy: a row only a universal provider
 * wrote, at the minute of one of the carrier's scans, in that scan's stage
 * within 15 minutes or a whole number of hours up to 14 h away, within an hour
 * in the scan's words, alone or followed by the copy's place, or so worded up
 * to three hours before it at its place (one dates a USPS departure at
 * the time USPS first gave it, before USPS moved the departure on), up to a
 * day before a USPS departure, which USPS re-dates that far, at the minute the
 * carrier first gave a scan it re-dated since (`retimed_from`), in its stage
 * (17TRACK keeps a USPS departure at its first time, hours away), or in any stage
 * and words whole hours away to the second when that second is not a minute's
 * first (a provider reads ECMS's Japanese scans an hour off). A copy only
 * whole hours from the carrier's scans shows the provider read them a zone
 * away, so its provider's other rows of that minute are copies too, in any
 * stage (Swiss Post dates a London office's scans on Swiss time, and
 * a provider tells the departure twice). So is the provider's twin of a copy,
 * in its words, place and stage whole hours from it (one tells a
 * Chilean posting on the right clock and again on Chile's wall clock read as
 * UTC), and its row whole hours from a carrier's scan, in any stage and at
 * any place, by the shift another of its copies shows (17TRACK's export-unit
 * scan, read as information received, beside its departure three hours early;
 * a provider's airport scans by the shift of its copy at a delivery depot);
 * the provider's other rows of their minute are copies too. A carrier's
 * scan dated by its day, on a wall clock in no zone (YunExpress's), has no
 * instant to compare: a copy whose time shows that wall clock whole quarter
 * hours away up to 14 h, in its words and stage (or none), or at its second
 * when that is not a minute's first, is left out, and so is a copy at the wall
 * clock read as UTC, to the second, in its stage (a provider's reworded
 * MailAmericas scans). Of a scan dated by its day alone, with no time of day,
 * a copy in its words and stage (or none) at the start of that day on the
 * copy's own wall clock is left out: the provider knew the day alone too
 * (Track123's copy of FedEx's pickup). The other way round, a provider's rows
 * dated by their day alone, in a stage the carrier scanned that day with a time
 * of day, are copies when the carrier's scans of that stage that day are as
 * many or more (one gives Japan Post's posting and export steps their
 * day alone). A provider can also date a scan when it reached its source, hours
 * after the carrier did: its row in the scan's stage and words, with or without
 * the comment the carrier adds to them in brackets, up to a day later (three
 * days for a customs step, two for a problem, 12 hours for a delivery round, as
 * the next day's is another one) is that scan's copy, one to one, when no other
 * row of the provider tells the scan and neither place denies it, or whatever
 * the places once the provider tells three of the parcel's scans so (one
 * dates SkyPostal's scans at the hub that sent them on). A provider's step the
 * carrier never shows, such as another leg's scans, stays.
 * Push leaves the copies unannounced too (push.ts).
 *
 * A row a carrier's scan took over keeps its universal identity and loses the
 * provider's name, and rows stored before rows named their provider have none
 * either: the two only differ by whether a carrier's answer holds them. Each
 * check that stores a carrier's dated scans keeps the universal rows they hold
 * and the time they cover (`direct_history`), and an unnamed universal row in
 * that time that no answer held counts as the provider's.
 */
import { DateTime } from 'luxon';
import { clockDay, REDATED_DEPARTURE_WITHIN_MS, redatedDeparture } from './eventIdentity';
import { isRecord, type JsonObject } from './types';

/** The `carrier_data` key of the universal rows carrier answers held and the time those answers covered. */
export const DIRECT_HISTORY = 'direct_history';

const UNIVERSAL = 'unknown';
const SECOND_MS = 1_000;
const MINUTE_MS = 60_000;
const NEAR_MS = 15 * MINUTE_MS;
const QUARTER_HOUR_MS = 15 * MINUTE_MS;
const HOUR_MS = 60 * MINUTE_MS;
const MAX_SHIFT_MS = 14 * HOUR_MS;
/** How much later a carrier may move a scan on (`retimedScans` in eventIdentity.ts). */
const MOVED_ON_MS = 3 * HOUR_MS;
/** How much later than the carrier a provider may date a scan, by its stage (`toldLater`). */
const TOLD_LATER_MS = 24 * HOUR_MS;
const STAGE_TOLD_LATER_MS: Readonly<Record<string, number>> = {
  customs: 72 * HOUR_MS, exception: 48 * HOUR_MS, out_for_delivery: 12 * HOUR_MS, failed_attempt: 12 * HOUR_MS,
};
/** How many scans a provider tells later before its place no longer matters: it names where it read them, not theirs. */
const TELLS_LATER = 3;
const MAX_HELD = 500;

function identity(event: JsonObject): string {
  return typeof event.provider_event_id === 'string' ? event.provider_event_id : '';
}

/** Who stored a scan: the carrier its identity starts with (`unknown` for a universal provider, `app` for Peek's own rows). */
function source(event: JsonObject): string {
  const id = identity(event);
  const separator = id.indexOf(':');
  return separator > 0 ? id.slice(0, separator) : '';
}

function instant(event: JsonObject): number {
  return Date.parse(String(event.occurred_at ?? ''));
}

function observed(event: JsonObject): boolean {
  return event.observed === true || event.observed_without_provider_timestamp === true
    || (isRecord(event.raw_data) && event.raw_data.observed_without_provider_timestamp === true);
}

function providerName(event: JsonObject): string {
  const name = event.universal_provider ?? (isRecord(event.raw_data) ? event.raw_data.universal_provider : undefined);
  return typeof name === 'string' ? name : '';
}

function named(event: JsonObject): boolean {
  return providerName(event) !== '';
}

/** The time a parcel's carriers' dated scans cover, and the identities of the universal rows they hold (`directHistory`). */
interface DirectHistory { from: number; to: number; held: Set<string> }

function storedHistory(data: unknown): DirectHistory | null {
  const history = isRecord(data) ? data : null;
  const from = Date.parse(String(history?.from ?? ''));
  const to = Date.parse(String(history?.to ?? ''));
  if (!history || !Number.isFinite(from) || !Number.isFinite(to)) return null;
  return { from, to, held: new Set(Array.isArray(history.held) ? history.held.filter((id): id is string => typeof id === 'string') : []) };
}

/**
 * The identities of the universal rows a carrier's answer holds (`direct_history.held`): a carrier's scan that took a
 * provider's row of it over, stored under the provider's identity. They are the carrier's own scans.
 */
export function heldRows(row: JsonObject): Set<string> {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  return storedHistory(data[DIRECT_HISTORY])?.held ?? new Set();
}

/**
 * The `direct_history` a check leaves: the time its carriers' dated scans
 * cover and the universal rows they hold, with those of the parcel's earlier
 * answers whose rows are still stored. `scans` are the check's scans as they
 * were built and `persisted` the same scans with the identities they are
 * stored under. Null when the check stores no carrier's dated scan.
 */
export function directHistory(
  scans: readonly JsonObject[], persisted: readonly JsonObject[], previous: unknown, stored: readonly JsonObject[],
): JsonObject | null {
  const own = scans.flatMap((scan, index) => {
    const at = instant(scan);
    return ['', 'app', UNIVERSAL].includes(source(scan)) || observed(scan) || !Number.isFinite(at) ? [] : [{ at, id: identity(persisted[index] ?? scan) }];
  });
  if (!own.length) return null;
  const earlier = storedHistory(previous);
  const kept = new Set(stored.map(identity));
  const times = [...own.map((scan) => scan.at), ...(earlier ? [earlier.from, earlier.to] : [])];
  const held = new Set([...[...earlier?.held ?? []].filter((id) => kept.has(id)),
    ...own.map((scan) => scan.id).filter((id) => id.startsWith(`${UNIVERSAL}:`))]);
  return {
    from: new Date(Math.min(...times)).toISOString(),
    to: new Date(Math.max(...times)).toISOString(),
    held: [...held].slice(-MAX_HELD),
  };
}

function wording(event: JsonObject): string {
  return String(event.description ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('en-US');
}

/** The wall clock of a scan dated by its day (`clockDay`), read as if in UTC; NaN for any other scan. */
function wallClock(event: JsonObject): number {
  return clockDay(event) ? DateTime.fromISO(String(event.local_time), { zone: 'utc' }).toMillis() : Number.NaN;
}

function rawField(event: JsonObject, key: string): string {
  const value = event[key] ?? (isRecord(event.raw_data) ? event.raw_data[key] : undefined);
  return typeof value === 'string' ? value : '';
}

/** The day of a scan its carrier dated by the day alone, with no time of day (FedEx's pickup); null for any other scan. */
function dayAlone(event: JsonObject): string | null {
  const day = rawField(event, 'local_time');
  return rawField(event, 'time').trim() === '' && /^\d{4}-\d{2}-\d{2}$/.test(day) && DateTime.fromISO(day).isValid ? day : null;
}

/**
 * Whether `copy` tells a scan its carrier dated by its day alone, in its words and stage (or none), by that day alone
 * or at its start on the copy's own wall clock: the provider knew the day alone too (Track123's copy of FedEx's
 * pickup, a provider's of USPS's label).
 */
function startsScanDay(copy: JsonObject, scan: JsonObject): boolean {
  const day = dayAlone(scan);
  return day !== null && [day, `${day}T00:00`, `${day}T00:00:00`].includes(rawField(copy, 'local_time'))
    && stagesAgree(copy, scan) && wording(scan) !== '' && wording(copy) === wording(scan);
}

/** A time to its second. */
function second(at: number): number {
  return Math.floor(at / SECOND_MS) * SECOND_MS;
}

/** Stages that can name one scan: the same, or the copy's provider left it unclassified. */
function stagesAgree(copy: JsonObject, scan: JsonObject): boolean {
  return copy.stage === scan.stage || ['', 'pending'].includes(String(copy.stage ?? ''));
}

/** Whether `copy` tells `scan` in its words, alone or followed by the copy's place. */
function scanWords(copy: JsonObject, scan: JsonObject): boolean {
  const words = wording(scan);
  return words !== '' && [words, `${words}, ${place(copy)}`].includes(wording(copy));
}

/**
 * Whether `copy` tells `scan` in its words, or in any words when the scan announces the parcel: a provider tells that
 * notice in its own language (17TRACK's English for Swiss Post's French).
 */
function inScanWords(copy: JsonObject, scan: JsonObject): boolean {
  return scan.stage === 'registered' || scanWords(copy, scan);
}

/** Whether `copy` names `scan`'s place, as the scan does or without what follows it (a provider leaves out USPS's postcode). */
function atScanPlace(copy: JsonObject, scan: JsonObject): boolean {
  const [named, own] = [place(copy), place(scan)];
  return named !== '' && (own === named || own.startsWith(`${named} `));
}

/**
 * Whether `copy` tells `scan` in its words at its place, up to three hours before it, or a day before a USPS or BRT
 * departure (`redatedDeparture`): the carrier moved the scan on.
 */
function movedOn(copy: JsonObject, scan: JsonObject): boolean {
  const ahead = instant(scan) - instant(copy);
  const within = redatedDeparture(source(scan), scan) ? REDATED_DEPARTURE_WITHIN_MS : MOVED_ON_MS;
  return ahead > 0 && ahead <= within && scanWords(copy, scan) && atScanPlace(copy, scan);
}

/**
 * Whether `copy` repeats the carrier's `scan`: at its minute, or in its stage close to it, within an
 * hour in its words (any words for the parcel's announcement), up to three hours before it in its
 * words at its place, or whole hours from it, or whole hours from it to the second when that second is not a minute's first (a
 * provider reads the carrier's seconds on another clock, in its own words and stage). A scan dated
 * by its day is repeated at its wall clock in some zone: in its stage and words, or at that second
 * when it is not a minute's first, or at the wall clock itself, read as UTC, to the second, in its stage. A scan
 * dated by its day alone is repeated only in its words and stage at the start of that day on the copy's wall clock.
 */
function copies(copy: JsonObject, scan: JsonObject): boolean {
  if (firstGivenAt(copy, scan)) return true;
  const clock = wallClock(scan);
  if (Number.isFinite(clock)) {
    const shift = Math.floor(instant(copy) / MINUTE_MS) * MINUTE_MS - Math.floor(clock / MINUTE_MS) * MINUTE_MS;
    const seconds = second(instant(copy)) - clock;
    return (stagesAgree(copy, scan) && wording(copy) === wording(scan)
      && shift % QUARTER_HOUR_MS === 0 && Math.abs(shift) <= MAX_SHIFT_MS)
      || (clock % MINUTE_MS !== 0 && seconds % QUARTER_HOUR_MS === 0 && Math.abs(seconds) <= MAX_SHIFT_MS)
      || (seconds === 0 && copy.stage === scan.stage);
  }
  // A scan dated by its day alone has no clock: the time the sync gave it to keep the day's order proves nothing.
  if (dayAlone(scan) !== null) return startsScanDay(copy, scan);
  const minutes = Math.abs(Math.floor(instant(copy) / MINUTE_MS) - Math.floor(instant(scan) / MINUTE_MS)) * MINUTE_MS;
  if (minutes === 0) return true;
  if (second(instant(scan)) % MINUTE_MS !== 0 && wholeHours(second(instant(copy)) - second(instant(scan)))) return true;
  const apart = Math.abs(instant(copy) - instant(scan));
  return copy.stage === scan.stage
    && (apart <= NEAR_MS || (apart <= HOUR_MS && inScanWords(copy, scan)) || movedOn(copy, scan)
      || (minutes % HOUR_MS === 0 && minutes <= MAX_SHIFT_MS));
}

/** Whether `copy` is worded as `scan`, or as it without the comment its carrier adds in brackets at the end (SkyPostal's). */
function wordedAs(copy: JsonObject, scan: JsonObject): boolean {
  const words = wording(copy);
  return words !== '' && [wording(scan), wording(scan).replace(/\s*\([^()]*\)$/, '')].includes(words);
}

/** Whether `copy` may tell `scan`, dated when the scan reached the provider's source: later, in its stage and words. */
export function toldLater(copy: JsonObject, scan: JsonObject): boolean {
  const behind = instant(copy) - instant(scan);
  return !copies(copy, scan) && !Number.isFinite(wallClock(scan)) && dayAlone(scan) === null
    && behind > 0 && behind <= (STAGE_TOLD_LATER_MS[String(scan.stage)] ?? TOLD_LATER_MS)
    && copy.stage === scan.stage && wordedAs(copy, scan);
}

/** The minutes from `scan` to `row`, each read to the minute, in milliseconds. */
function minutesApart(row: JsonObject, scan: JsonObject): number {
  return (Math.floor(instant(row) / MINUTE_MS) - Math.floor(instant(scan) / MINUTE_MS)) * MINUTE_MS;
}

/** Whether a shift is a whole number of hours, up to 14 h, and not none. */
function wholeHours(shift: number): boolean {
  return shift !== 0 && shift % HOUR_MS === 0 && Math.abs(shift) <= MAX_SHIFT_MS;
}

/**
 * Whether `copy` repeats the carrier's `scan` whole hours from it, and so on a clock a zone away. A copy at the time
 * the carrier first gave a scan it re-dated shows no zone.
 */
function hoursAway(copy: JsonObject, scan: JsonObject): boolean {
  return !Number.isFinite(wallClock(scan)) && !firstGivenAt(copy, scan) && copies(copy, scan)
    && wholeHours(minutesApart(copy, scan));
}

/**
 * Whether `copy` is at the minute the carrier first gave `scan`, before it re-dated the scan (`retimed_from`), in
 * its stage or none: the provider kept the first time (17TRACK's copy of a USPS departure USPS moved on).
 */
function firstGivenAt(copy: JsonObject, scan: JsonObject): boolean {
  const first = Date.parse(rawField(scan, 'retimed_from'));
  return Number.isFinite(first) && Math.floor(first / MINUTE_MS) === Math.floor(instant(copy) / MINUTE_MS) && stagesAgree(copy, scan);
}

function place(event: JsonObject): string {
  return String(event.location ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('en-US');
}

/**
 * The stored rows of `row` its timeline leaves out as a universal provider's copies of its carrier's scans, each with
 * the ids of the carrier's scans it repeats.
 */
export function providerCopyScans(row: JsonObject): Map<string, Set<string>> {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const routing = isRecord(data.routing) ? data.routing : {};
  if (typeof routing.confirmed_carrier !== 'string' || routing.confirmed_carrier === UNIVERSAL
    || !Array.isArray(row.tracking_events)) return new Map();
  return copiesAmong(row.tracking_events.filter(isRecord), storedHistory(data[DIRECT_HISTORY]));
}

/** `providerCopyScans` for the rows of a parcel whose carrier has answered: `history` is its `direct_history`. */
export function copiesAmong(rows: readonly JsonObject[], history: DirectHistory | null): Map<string, Set<string>> {
  const copied = new Map<string, Set<string>>();
  const scans = rows.filter((event) => !observed(event) && Number.isFinite(instant(event)));
  const universal = (event: JsonObject) => source(event) === UNIVERSAL && !history?.held.has(identity(event));
  const own = scans.filter((event) => !['', 'app'].includes(source(event)) && !universal(event));
  const providerOnly = (event: JsonObject) => universal(event)
    && (named(event) || (history !== null && history.from <= instant(event) && instant(event) <= history.to));
  const minute = (event: JsonObject) => `${providerName(event)}@${Math.floor(instant(event) / MINUTE_MS)}`;
  const ids = (list: readonly JsonObject[]) => new Set(list.map((scan) => String(scan.id)));
  const repeats = scans.filter((event) => providerOnly(event) && own.some((scan) => copies(event, scan)));
  // A copy that only repeats scans whole hours away shows its provider read them a zone away.
  const zoned = repeats.filter((event) => own.every((scan) => !copies(event, scan) || hoursAway(event, scan)));
  // That provider reads the carrier's other scans on the same clock: its row whole hours from a carrier's scan, by the
  // shift of such a copy, lands on that scan's minute once read on the carrier's clock. A provider can read each place
  // on its own clock, but a row of another step falls at the minute of that shift from one of the carrier's scans
  // too seldom to tell it by its place.
  const clock = (event: JsonObject, shift: number) => `${providerName(event)}@${shift}`;
  const shifts = new Set(zoned
    .flatMap((event) => own.filter((scan) => hoursAway(event, scan)).map((scan) => clock(event, minutesApart(event, scan)))));
  const twin = (event: JsonObject, copy: JsonObject) => providerName(event) === providerName(copy) && wording(event) === wording(copy)
    && place(event) === place(copy) && event.stage === copy.stage && wholeHours(minutesApart(event, copy));
  for (const event of repeats) copied.set(String(event.id), ids(own.filter((scan) => copies(event, scan))));
  for (const event of scans) {
    if (!providerOnly(event) || copied.has(String(event.id))) continue;
    // The provider's twin of a copy, in its words, place and stage whole hours away, is the same scan on another clock.
    const twins = repeats.filter((copy) => twin(event, copy));
    const shifted = own.filter((scan) => !Number.isFinite(wallClock(scan)) && dayAlone(scan) === null
      && shifts.has(clock(event, minutesApart(event, scan))));
    if (twins.length || shifted.length) {
      copied.set(String(event.id), new Set([...twins.flatMap((copy) => [...copied.get(String(copy.id))!]), ...ids(shifted)]));
      zoned.push(event);
    }
  }
  // A provider that reads the carrier's scans a zone away tells every scan of that minute on the same clock: its
  // rows at the minute of a copy that only repeats scans whole hours away repeat that scan too, whatever their stage.
  const shifted = new Map<string, Set<string>>();
  for (const event of zoned) {
    shifted.set(minute(event), new Set([...shifted.get(minute(event)) ?? [], ...copied.get(String(event.id))!]));
  }
  for (const event of scans) {
    const repeated = shifted.get(minute(event));
    if (providerOnly(event) && repeated && !copied.has(String(event.id))) copied.set(String(event.id), repeated);
  }
  // A provider's rows dated by their day alone repeat the carrier's scans with a time of day in their stage that day
  // when those are as many or more: the provider gave the carrier's steps their day alone (as in copies of
  // Japan Post's posting and export steps). Its row in a stage the carrier did not scan that day stays.
  const scannedOn = new Map<string, JsonObject[]>();
  for (const scan of own) {
    const day = timedDay(scan);
    if (day !== null) scannedOn.set(`${String(scan.stage)}@${day}`, [...scannedOn.get(`${String(scan.stage)}@${day}`) ?? [], scan]);
  }
  const dated = scans.filter((event) => providerOnly(event) && dayAlone(event) !== null && !['', 'pending'].includes(String(event.stage ?? '')));
  const datedOn = (event: JsonObject) => `${String(event.stage)}@${dayAlone(event)!}`;
  const peers = new Map<string, number>();
  for (const event of dated) peers.set(`${providerName(event)}#${datedOn(event)}`, (peers.get(`${providerName(event)}#${datedOn(event)}`) ?? 0) + 1);
  for (const event of dated) {
    const scanned = scannedOn.get(datedOn(event)) ?? [];
    if (copied.has(String(event.id)) || !scanned.length || peers.get(`${providerName(event)}#${datedOn(event)}`)! > scanned.length) continue;
    copied.set(String(event.id), ids(scanned));
  }
  // A provider's row that tells a scan later than the carrier dates it, one to one: the nearest scan before it that no
  // other row of the provider tells, or whose row can tell an earlier one instead.
  const told = new Set([...copied].flatMap(([id, repeated]) => {
    const provider = providerName(scans.find((event) => String(event.id) === id)!);
    return [...repeated].map((scan) => `${provider}#${scan}`);
  }));
  const tellers = new Map<string, { event: JsonObject; scan: JsonObject }>();
  const tells = (event: JsonObject, tried: Set<string>): boolean => own
    .filter((scan) => toldLater(event, scan) && !told.has(`${providerName(event)}#${String(scan.id)}`))
    .sort((one, other) => instant(other) - instant(one))
    .some((scan) => {
      const key = `${providerName(event)}#${String(scan.id)}`;
      if (tried.has(key)) return false;
      tried.add(key);
      const teller = tellers.get(key);
      if (teller && !tells(teller.event, tried)) return false;
      tellers.set(key, { event, scan });
      return true;
    });
  for (const event of [...scans].sort((one, other) => instant(one) - instant(other))) {
    if (providerOnly(event) && named(event) && !copied.has(String(event.id))) tells(event, new Set());
  }
  const later = new Map<string, { event: JsonObject; scan: JsonObject }[]>();
  for (const pair of tellers.values()) {
    later.set(providerName(pair.event), [...later.get(providerName(pair.event)) ?? [], pair]);
  }
  for (const { event, scan } of [...later.values()].flatMap((list) => list.length >= TELLS_LATER ? list
    : list.filter((pair) => !place(pair.event) || !place(pair.scan) || atScanPlace(pair.event, pair.scan)))) {
    copied.set(String(event.id), ids([scan]));
  }
  return copied;
}

/**
 * The day of a scan with a time of day, on its own wall clock: its local time's, else that of a time its carrier gave
 * with its own offset (Poczta Polska's); null for a scan dated by its day or none, or only in UTC.
 */
function timedDay(event: JsonObject): string | null {
  const time = rawField(event, 'time').trim();
  const local = rawField(event, 'local_time');
  const wall = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(local) ? local
    : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?[+-]\d{2}(?::?\d{2})?$/.test(time) ? time : '';
  return time !== '' && wall !== '' && DateTime.fromISO(wall.slice(0, 10)).isValid ? wall.slice(0, 10) : null;
}

/** The ids of the stored rows of `row` its timeline leaves out as a universal provider's copies of its carrier's scans. */
export function providerCopies(row: JsonObject): Set<string> {
  return new Set(providerCopyScans(row).keys());
}
