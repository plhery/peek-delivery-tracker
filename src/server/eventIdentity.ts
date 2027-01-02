/**
 * Stored event identity when a scan reaches the parcel more than once.
 *
 * A stored event is keyed by `provider_event_id`: the source carrier and a hash
 * of the scan's time, place and wording strings (`providerEventId` in
 * trackingSync.ts). The sync upserts on it, so a scan whose strings change gets
 * a second row, and the push views announce that row again.
 *
 * A new scan may instead take over a stored row: it gets that row's identity,
 * and the upsert updates the row in place (same row id, `created_at` and push
 * receipts), so nothing is copied or announced twice. Such a row's identity no
 * longer hashes its own strings (and a universal row's prefix no longer names
 * the source that worded it), so a repair that finds rows by recomputing
 * identities from their strings misses it.
 *
 * - The scraper opts sources into same-instant matching and declares whether
 *   their provider codes or other scan evidence must agree. A unique matching
 *   scan takes over the stored row at its instant (`sameInstantIdentities`).
 *   A policy that names the zone its source once read every wall clock in
 *   lets a scan whose wall clock now carries its own offset take over the row
 *   stored under the old label (India Post's scans abroad). One whose feeds
 *   put different offsets on a scan's wall clock lets the scan take over the
 *   row showing that wall clock under another offset (DHL Express's mobile API
 *   and global portal). A scan its source restates with or without its
 *   milliseconds takes over the row of that second (Royal Mail's locker drop-off).
 *   Whatever the policy, a carrier's scan a release reads on another clock,
 *   its wall clock under another offset with the same wording, place and
 *   stage, takes over the row stored under the old offset (`rezonedScans`),
 *   as does one a release also gave or dropped the place of, or moved a
 *   whole number of quarter hours, up to three hours (`rereadClock`), or up
 *   to 14 h where it moved two scans or more by as much (`shiftedTogether`).
 *   A scan of one code its carrier tells with its place in one answer and
 *   without it in another, in the same minute of the wall clock, is one row,
 *   the one with the place (`placelessScans`), before any other rule at a
 *   carrier that places its newest scan alone (`placesNewestScanOnly`).
 *   No scan that takes a row over, by any rule here, moves the row later than
 *   it was first stored: it keeps the row's time (`heldPastFirstStored`,
 *   `withHeldClocks`), but for a scan the carrier re-dated (below).
 * - Whatever the policy, a scan the carrier's own answer moved up to three
 *   hours later, or up to an hour earlier, takes over the row of the old time
 *   that the answer no longer lists (`retimedScans`). The row keeps that old
 *   time as the one it was first stored with (`RETIMED_FROM`). A scan later
 *   than the row was first stored is the next scan, and gets a row of its own,
 *   except a USPS departure, which USPS re-dates up to a day on. A carrier's
 *   status snapshot restated later in the same words takes over its earlier
 *   snapshot's row the same way, however much later (`supersededSnapshots`).
 * - A row taken over keeps its old identity while its strings follow the
 *   scan. When a later check meets the scan again, a policy that matched the
 *   old strings (AliExpress's town in brackets) no longer matches, so a scan
 *   whose source, time, place and wording equal a stored row's takes over
 *   that row whatever its identity (`restatedIdentities`). A scan dated by its
 *   day alone has no time to match by, and its place in the day's order moves:
 *   it takes over the row of its day, wording and place, and a row with a clock
 *   keeps it (`sameDayScans`).
 * - A universal provider copies a carrier's scans while the carrier's own
 *   lookup is down, sometimes only to the minute, sometimes in a zone it
 *   misread (Ship24 keeps GOFO's Pacific offset on Eastern clocks), sometimes
 *   in its own wording as well (a provider put Paack's scans two hours early). A universal copy of a stored scan is
 *   left out of the batch, and a carrier's scan takes over the universal copy
 *   stored while it was down (`sharedScans`). The other copies at its instant
 *   are absorbed: the sync deletes them, and leaves out a provider's later
 *   copy of a scan a carrier holds, and its copy to the minute of the one
 *   scan a carrier holds or answers in that minute.
 * - A row only a universal provider has written names that provider
 *   (`UNIVERSAL_PROVIDER`), and follows the provider's clock when a scraper
 *   fix moves it, and the stage a fix reads in a scan it held unclassified. A carrier's scan writes the row without the name, so the
 *   row keeps the carrier's instant and words from then on.
 * - A universal copy stored a zone away from a carrier's row of the scan,
 *   before a fix read the provider's clock right, goes with any check
 *   (`sharedScans`). So does one that shows the carrier scan's wall clock
 *   under another offset (a provider's UTC for Maersk eCommerce's US
 *   clocks), which the carrier's scan takes over when it is new.
 * - A stage change the sync stored at the time it saw it goes once a scan
 *   dates it, a scan new to the parcel taking its row over, and a new one a
 *   stored row dates is not stored (`datedObservations`). So does a universal
 *   provider's copy dated by its day alone, once the carrier's own timed scan
 *   of that step reaches the parcel.
 * - A handoff's batch carries the earlier carrier's scans too, and that
 *   carrier may relay the delivery carrier's scans in its own words and stage.
 *   Both are stored (relayCopies.ts), but only the delivery carrier's scan
 *   takes over a universal copy (`relayedScans`). A copy to the letter (the
 *   same instant, stage, wording and place) is one scan: the batch leaves it
 *   out (`sharedNetworkCopies`), and the delivery carrier's scan takes over
 *   such a row the earlier carrier stored (`handedOverTwins`).
 */
import { createHash } from 'node:crypto';
import { DateTime, FixedOffsetZone } from 'luxon';
import { carrierIdFromName, eventTimestamp, sameInstantIdentityPolicy, statusMapAnswer, trackingPlace, type SameInstantIdentityPolicy, type SameInstantScan } from 'universal-parcel-scraper/app';
import type { CarrierResult } from 'universal-parcel-scraper';
import { carrierHomeZone, locatePlace } from 'universal-parcel-scraper/places';
import { EVENT_STAGE_ORDER, tieOrder } from '../lib/stages';
import { copiesAmong } from './providerCopies';
import { remembered } from './remembered';
import { isRecord, type JsonObject } from './types';

/**
 * The `raw_data` key that names the universal provider (`tracking_provider`)
 * whose reading a row holds, set on its scans when they are built. A carrier's
 * scan replaces the row's raw data without it, a universal scan that rewrites
 * a row without it leaves it out (`withIdentities`), and rows stored before
 * the key existed have none.
 */
export const UNIVERSAL_PROVIDER = 'universal_provider';

/**
 * Which of a parcel's carriers wrote an `unknown` row that names no provider, a carrier's scan that took
 * over a provider's copy: the parcel's one carrier, or the one of a handed-over parcel's carriers whose
 * status map knows the row's code and wording (Ukrposhta's code on a parcel Chunghwa Post tracks since).
 * Null when none or several do.
 */
export function unnamedRowCarrier(carriers: readonly string[], providerCode: string | null, description: string): string | null {
  const known = carriers.length === 1 ? carriers
    : carriers.filter((carrier) => statusMapAnswer({ carrier, providerCode, description }).kind !== 'unknown');
  return known.length === 1 ? known[0]! : null;
}

/**
 * The `raw_data` key that keeps the time a row was first stored with, as its
 * source gave it, once its carrier moved the scan (`retimedScans`). The
 * row keeps its identity and creation time, so without it a moved scan reads
 * like one stored ahead of its time. Later checks carry it over while the row
 * shows another time (`withIdentities`).
 */
export const RETIMED_FROM = 'retimed_from';

/** Peek's words for a step its source gave none for, stored but served as none, so the apps name its stage. */
export const UNWORDED_STEP = 'Tracking update';

/** A stored scan's identity: its source, its time as the source gave it, its place and its wording. */
export function providerEventId(
  carrierId: string,
  rawTime: unknown,
  location: string,
  description: string,
): string {
  const material = JSON.stringify([
    carrierId,
    String(rawTime ?? ''),
    location.trim(),
    description.trim(),
  ]);
  return `${carrierId}:${createHash('sha256').update(material).digest('hex')}`;
}

function providerCode(row: JsonObject): string {
  const code = row.provider_code ?? (isRecord(row.raw_data) ? row.raw_data.provider_code : undefined);
  return typeof code === 'string' ? code : '';
}

function scanEvidence(row: JsonObject): SameInstantScan {
  return {
    stage: typeof row.stage === 'string' ? row.stage : '',
    description: typeof row.description === 'string' ? row.description : '',
    location: typeof row.location === 'string' ? row.location : '',
    providerCode: providerCode(row),
  };
}

function identity(row: JsonObject): string {
  return typeof row.provider_event_id === 'string' ? row.provider_event_id : '';
}

function byInstant(rows: readonly JsonObject[]): Map<number, JsonObject[]> {
  const grouped = new Map<number, JsonObject[]>();
  for (const row of rows) {
    const instant = Date.parse(String(row.occurred_at ?? ''));
    if (!Number.isFinite(instant)) continue;
    grouped.set(instant, [...(grouped.get(instant) ?? []), row]);
  }
  return grouped;
}

/**
 * Maps the computed identity of each new scan that should update a stored row
 * in place to that row's identity. Empty unless `sourceCarrierId` opted in.
 *
 * Only a scan from `sourceCarrierId` whose own identity is not stored yet is
 * considered. It takes over a stored row at the exact same instant whose
 * identity has an allowed prefix and is not carried by any event of this
 * batch. The scan and stored row must match uniquely in both directions.
 * A required provider code can distinguish scans sharing an instant. Sources
 * without required codes or a per-scan evidence matcher still require exactly
 * one new scan and one candidate there. Ambiguous scans are inserted as before.
 *
 * A policy's `relabelledFrom` zone adds a pass for the scans and rows left,
 * matched by `relabelled`, its `matchWallClock` two others, matched by
 * `sameWallClock`, then by `movedWallClock` or `placeFromWording` for a scan its `matches` accepts in
 * other words, and its `matchWithinMinute` another, for rows less than a
 * minute away that its `matches` accepts. A last pass, for every policy,
 * matches the scans and rows left by `restatedSecond`. The relabelled and
 * same-wall-clock passes put in `held` each scan whose instant is past when
 * the row it takes over was first stored (`pastFirstStored`), with that row.
 */
export function sameInstantIdentities(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  sourceCarrierId: string,
  held: Map<string, string> = new Map(),
): Map<string, string> {
  const reused = new Map<string, string>();
  const policy = sameInstantIdentityPolicy(sourceCarrierId, { supportsScanMatching: true });
  if (!policy || stored.length === 0) return reused;
  const prefixes = policy.storedSources.map((source) => `${source}:`);
  const storedIds = new Set(stored.map(identity));
  const claimed = new Set(events.map(identity));
  const unmatched = byInstant(events.filter((event) => (
    identity(event).startsWith(`${sourceCarrierId}:`) && !storedIds.has(identity(event)) && !observedOnly(event)
  )));
  const candidates = byInstant(stored.filter((row) => (
    prefixes.some((prefix) => identity(row).startsWith(prefix)) && !claimed.has(identity(row)) && !observedOnly(row)
  )));
  const matchEach = policy.requireProviderCode || (policy.matchEachScan === true && policy.matches !== undefined);
  for (const [instant, scans] of unmatched) {
    const rows = candidates.get(instant) ?? [];
    if (!matchEach && (scans.length !== 1 || rows.length !== 1)) continue;
    const matches = (scan: JsonObject, row: JsonObject) => {
      const code = providerCode(scan);
      if (policy.requireProviderCode && (!code || code.toLowerCase() === 'unknown' || code !== providerCode(row))) return false;
      return !policy.matches || policy.matches(scanEvidence(scan), scanEvidence(row));
    };
    for (const scan of scans) {
      const matching = rows.filter((row) => matches(scan, row));
      if (matching.length !== 1) continue;
      const saved = matching[0]!;
      if (scans.filter((other) => matches(other, saved)).length !== 1) continue;
      reused.set(identity(scan), identity(saved));
    }
  }
  const zone = relabelledFrom(policy);
  if (zone) matchLeft(reused, unmatched, candidates, (scan, row) => relabelled(zone, scan, row), held);
  const { matches } = policy;
  if (matchesWallClock(policy)) {
    matchLeft(reused, unmatched, candidates, sameWallClock, held);
    if (matches) {
      matchLeft(reused, unmatched, candidates,
        (scan, row) => (movedWallClock(scan, row) || placeFromWording(scan, row)) && matches(scanEvidence(scan), scanEvidence(row)), held);
    }
  }
  if (matchesWithinMinute(policy) && matches) {
    matchLeft(reused, unmatched, candidates, (scan, row) => withinMinute(scan, row) && matches(scanEvidence(scan), scanEvidence(row)));
  }
  matchLeft(reused, unmatched, candidates, (scan, row) => restatedSecond(policy, scan, row));
  return reused;
}

/**
 * Whether two carriers' rows tell one scan to the letter: the same instant, stage, wording and place, apart from case
 * and spacing (`samePlace`). Carriers that read one system give a handed-over parcel's scans so (DPD Group and DPD
 * Germany, Yanwen and the partner it hands its parcels to, DHLink and GOFO).
 */
function toTheLetter(scan: JsonObject, row: JsonObject): boolean {
  const instant = instantOf(scan);
  return Number.isFinite(instant) && instant === instantOf(row) && stageOf(scan) !== '' && stageOf(scan) === stageOf(row)
    && wordingOf(scan) !== '' && wordingOf(scan) === wordingOf(row) && samePlace(scan, row);
}

/**
 * Two rows' places alike apart from case and spacing, or one place that only one of them names with its country after
 * it, as `trackingPlace` reads a trailing country or country code: DHLink's "Carteret, NJ, US" is GOFO's "Carteret, NJ".
 * A place that is no more than a country matches only the same country, and an empty place only an empty one.
 */
function samePlace(left: JsonObject, right: JsonObject): boolean {
  const [first, second] = [placeOf(left), placeOf(right)];
  if (first === second) return true;
  if (first === '' || second === '') return false;
  const [one, other] = [trackingPlace(String(left.location)), trackingPlace(String(right.location))];
  const town = (place: string) => place.replace(/\s+/g, ' ').trim().toLocaleLowerCase('en-US');
  const countriesAgree = one.country === null || other.country === null || one.country === other.country;
  return countriesAgree && town(one.place) === town(other.place)
    && (town(one.place) !== '' || (one.country !== null && one.country === other.country));
}

/**
 * The earlier carrier's scans a handover's answer carries that the answering carrier lists too: to the letter
 * (`toTheLetter`), or by the answering carrier's policy when it shares rows with the earlier one (`storedSources`):
 * Royal Mail and Parcelforce read one network, and Royal Mail's answer for a Parcelforce parcel lists its scans at the
 * same instant with the same code. Each copy would claim its own stored row, so neither could take the other's over and
 * both would be stored. The earlier carrier's copy is left out; the answering carrier's stores the scan once.
 */
export function sharedNetworkCopies(
  earlier: readonly JsonObject[],
  events: readonly JsonObject[],
  sourceCarrierId: string,
  earlierCarrierId: string,
): Set<string> {
  const copies = new Set<string>();
  if (sourceCarrierId === earlierCarrierId) return copies;
  const ownScans = events.filter((event) => identity(event).startsWith(`${sourceCarrierId}:`) && !observedOnly(event));
  const theirScans = earlier.filter((event) => identity(event).startsWith(`${earlierCarrierId}:`) && !observedOnly(event));
  for (const copy of theirScans) {
    const twins = ownScans.filter((scan) => toTheLetter(scan, copy));
    if (twins.length === 1 && theirScans.filter((other) => toTheLetter(twins[0]!, other)).length === 1) copies.add(identity(copy));
  }
  const policy = sameInstantIdentityPolicy(sourceCarrierId, { supportsScanMatching: true });
  if (!policy || !policy.storedSources.includes(earlierCarrierId)) return copies;
  const own = byInstant(ownScans);
  const theirs = byInstant(theirScans);
  const matchEach = policy.requireProviderCode || (policy.matchEachScan === true && policy.matches !== undefined);
  const matches = (scan: JsonObject, copy: JsonObject) => {
    const code = providerCode(scan);
    if (policy.requireProviderCode && (!code || code.toLowerCase() === 'unknown' || code !== providerCode(copy))) return false;
    return !policy.matches || policy.matches(scanEvidence(scan), scanEvidence(copy));
  };
  for (const [instant, scans] of own) {
    const rows = theirs.get(instant) ?? [];
    if (!matchEach && (scans.length !== 1 || rows.length !== 1)) continue;
    for (const scan of scans) {
      const matching = rows.filter((row) => matches(scan, row));
      if (matching.length === 1 && scans.filter((other) => matches(other, matching[0]!)).length === 1) copies.add(identity(matching[0]!));
    }
  }
  return copies;
}

/**
 * Maps the computed identity of each scan of a handed-over parcel's delivery carrier to the earlier carrier's stored
 * row that tells it to the letter (`toTheLetter`): stored before the handover, or before `sharedNetworkCopies` left
 * such copies out. The scan takes the row over, so the parcel keeps one row a scan. Matched one to one, never an
 * observation, a scan whose own identity is not stored and a row no event of the batch carries.
 */
export function handedOverTwins(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  sourceCarrierId: string,
  earlierCarrierId: string | null,
): Map<string, string> {
  if (!earlierCarrierId || earlierCarrierId === sourceCarrierId) return new Map();
  return restatedRows(events, stored, (scan, row) => sourceOf(identity(scan)) === sourceCarrierId
    && sourceOf(identity(row)) === earlierCarrierId && toTheLetter(scan, row));
}

/** The scans of the earlier carrier that a stored row of the carrier tracking the parcel now tells to the letter. */
export function storedTwins(events: readonly JsonObject[], stored: readonly JsonObject[], carrierId: string): Set<string> {
  const rows = stored.filter((row) => sourceOf(identity(row)) === carrierId && !observedOnly(row));
  return new Set(events.filter((event) => sourceOf(identity(event)) !== carrierId && !observedOnly(event)
    && rows.some((row) => toTheLetter(event, row))).map(identity));
}

/**
 * One scan its source restated with or without its milliseconds: Royal Mail
 * first dated a locker drop-off 16:31:18.092, then 16:31:18. The same second,
 * one of the times that whole second, the same location and wording apart
 * from case and spacing, and the provider code the policy requires, or codes
 * that agree when both carry one.
 */
function restatedSecond(policy: SameInstantIdentityPolicy, scan: JsonObject, row: JsonObject): boolean {
  const [shown, saved] = [instantOf(scan), instantOf(row)];
  if (!Number.isFinite(shown) || !Number.isFinite(saved) || shown === saved
    || Math.floor(shown / 1_000) !== Math.floor(saved / 1_000) || (shown % 1_000 !== 0 && saved % 1_000 !== 0)) return false;
  const [code, savedCode] = [providerCode(scan), providerCode(row)];
  if (policy.requireProviderCode ? !code || code.toLowerCase() === 'unknown' || code !== savedCode : code && savedCode && code !== savedCode) {
    return false;
  }
  return wordingOf(scan) !== '' && wordingOf(scan) === wordingOf(row)
    && String(scan.location ?? '').trim() === String(row.location ?? '').trim();
}

/**
 * Each scan left whose one matching row left matches no other scan left takes that row over.
 * With `held`, a scan whose instant is past when that row was first stored goes in it too.
 */
function matchLeft(
  reused: Map<string, string>,
  unmatched: ReadonlyMap<number, JsonObject[]>,
  candidates: ReadonlyMap<number, JsonObject[]>,
  matches: (scan: JsonObject, row: JsonObject) => boolean,
  held?: Map<string, string>,
): void {
  const taken = new Set(reused.values());
  const scans = [...unmatched.values()].flat().filter((scan) => !reused.has(identity(scan)));
  const rows = [...candidates.values()].flat().filter((row) => !taken.has(identity(row)));
  for (const scan of scans) {
    const matching = rows.filter((row) => matches(scan, row));
    if (matching.length !== 1) continue;
    const saved = matching[0]!;
    if (scans.filter((other) => matches(other, saved)).length !== 1) continue;
    reused.set(identity(scan), identity(saved));
    if (held && pastFirstStored(scan, saved)) held.set(identity(scan), identity(saved));
  }
}

/** How far a source's clock may run ahead of Peek's when a row is first stored (`pastFirstStored`). */
const FIRST_STORED_SKEW_MS = 5 * 60 * 1_000;

/**
 * A scan dated later than the row it would take over was first stored, beyond the clocks' skew,
 * and later than the row shows. Nothing is scanned after Peek stored it, so a wall clock read
 * under such an offset is read under the wrong one (USPS reads a label's wall clock in UTC or on
 * Pacific time depending on when it is read), and a carrier's later scan in the row's words is
 * the next one (DHL Express lists only a facility's latest "Processed at"), as is a provider's
 * later scan a zone shift from its own row (one lists only FedEx's latest "On the way").
 */
function pastFirstStored(scan: JsonObject, row: JsonObject): boolean {
  const first = Date.parse(String(row.created_at ?? ''));
  const at = instantOf(scan);
  return Number.isFinite(first) && at > first + FIRST_STORED_SKEW_MS && at > instantOf(row);
}

/**
 * `held` with each take-over in `reused` whose scan is past when its row was first stored
 * (`pastFirstStored`), whichever rule matched them: nothing is scanned after Peek stored it, so the
 * scan's clock is the misread one and the row keeps its time (a provider's USPS label at its UTC
 * instant, which USPS's own label row read on the facility's clock would move later). The take-overs
 * of a carrier re-dating its scan (`retimedScans`) are left out of `reused`: they move on purpose.
 * So does a row whose clock says more than the scan's day (`clockedThatDay`): BRT's page dates by its day the round
 * the DPD group's answer gave to the second.
 */
export function heldPastFirstStored(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  reused: ReadonlyMap<string, string>,
  held: ReadonlyMap<string, string> = new Map(),
): Map<string, string> {
  const scans = new Map(events.map((event) => [identity(event), event]));
  const rows = new Map(stored.map((row) => [identity(row), row]));
  const all = new Map(held);
  for (const [id, saved] of reused) {
    const scan = scans.get(id);
    const row = rows.get(saved);
    if (!all.has(id) && scan && row && (pastFirstStored(scan, row) || (sourceOf(id) === sourceOf(saved) && clockedThatDay(scan, row)))) {
      all.set(id, saved);
    }
  }
  return all;
}

/**
 * The raw data keys that hold a row's clock, which the stored identities carry (`withHeldClocks`): the zone the scraper
 * names for it too, or a held time would keep the scan's zone (the stored-scan replay reads it).
 */
const CLOCK_KEYS = ['time', 'local_time', 'time_zone', 'time_zone_basis', 'time_provenance', 'provider_time_iso'] as const;

/**
 * The batch with each scan `held` names at the time of the row it takes over, when it still
 * takes that row over (`reused`): the row's instant and the clock keys of its raw data, so the
 * row keeps its time and no second row holds the scan.
 */
export function withHeldClocks(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  reused: ReadonlyMap<string, string>,
  held: ReadonlyMap<string, string>,
): JsonObject[] {
  if (held.size === 0) return [...events];
  const rows = new Map(stored.map((row) => [identity(row), row]));
  return events.map((event) => {
    const row = rows.get(held.get(identity(event)) ?? '');
    if (!row || reused.get(identity(event)) !== identity(row) || !Number.isFinite(instantOf(row))) return event;
    const raw: JsonObject = { ...(isRecord(event.raw_data) ? event.raw_data : {}) };
    for (const key of CLOCK_KEYS) {
      const value = rawOf(row, key);
      if (typeof value === 'string' && value !== '') raw[key] = value;
      else delete raw[key];
    }
    const occurredAt = DateTime.fromMillis(instantOf(row), { zone: 'utc' }).toISO({ suppressMilliseconds: true });
    return { ...event, occurred_at: occurredAt, raw_data: raw };
  });
}

/** The zone a policy's source once read every wall clock in. Policies from scraper releases before the field name none. */
function relabelledFrom(policy: SameInstantIdentityPolicy): string | null {
  const zone = (policy as { relabelledFrom?: unknown }).relabelledFrom;
  return typeof zone === 'string' && DateTime.now().setZone(zone).isValid ? zone : null;
}

const WALL_CLOCK = "yyyy-LL-dd'T'HH:mm:ss";
const MINUTE_CLOCK = "yyyy-LL-dd'T'HH:mm";
const NUMERIC_OFFSET = /[+-]\d{2}:?\d{2}$/;

function timeOf(row: JsonObject): string {
  const time = row.time ?? (isRecord(row.raw_data) ? row.raw_data.time : undefined);
  return typeof time === 'string' ? time : '';
}

/** The wall clock a row's time shows under an offset of its own: not UTC's label, nor the zone's. */
function ownWallClock(zone: string, row: JsonObject): string | null {
  const time = timeOf(row);
  if (!NUMERIC_OFFSET.test(time)) return null;
  const shown = DateTime.fromISO(time, { setZone: true });
  if (!shown.isValid || shown.offset === shown.setZone(zone).offset) return null;
  return shown.toFormat(WALL_CLOCK);
}

/** The wall clock the zone shows at a row's instant, for a row labelled in it. */
function zoneWallClock(zone: string, row: JsonObject): string | null {
  const instant = instantOf(row);
  if (!Number.isFinite(instant) || ownWallClock(zone, row) !== null) return null;
  return DateTime.fromMillis(instant, { zone }).toFormat(WALL_CLOCK);
}

/**
 * One scan read on two clocks: one row shows a wall clock under an offset of
 * its own, the other carries the same wall clock under the zone's label. The
 * provider code must agree, and the location too; wording may differ. A scan
 * and a row that carry no code (Posti's) need the same wording instead.
 */
function relabelled(zone: string, scan: JsonObject, row: JsonObject): boolean {
  const code = providerCode(scan);
  if (code || providerCode(row) ? !code || code.toLowerCase() === 'unknown' || code !== providerCode(row)
    : wordingOf(scan) === '' || wordingOf(scan) !== wordingOf(row)) return false;
  if (String(scan.location ?? '').trim() !== String(row.location ?? '').trim()) return false;
  const shown = ownWallClock(zone, scan);
  const saved = ownWallClock(zone, row);
  return (shown !== null && shown === zoneWallClock(zone, row)) || (saved !== null && saved === zoneWallClock(zone, scan));
}

/** Whether a policy's source can put different offsets on one scan's wall clock. Policies from scraper releases before the field say nothing. */
function matchesWallClock(policy: SameInstantIdentityPolicy): boolean {
  return (policy as { matchWallClock?: unknown }).matchWallClock === true;
}

/** Whether a policy's source dates one scan apart in two feeds, to the minute and to the second. Policies from scraper releases before the field say nothing. */
function matchesWithinMinute(policy: SameInstantIdentityPolicy): boolean {
  return (policy as { matchWithinMinute?: unknown }).matchWithinMinute === true;
}

/**
 * Whether a carrier tells the place of its newest scan alone, so the next answer lists that scan bare: Correos. Policies
 * from scraper releases before the field say nothing.
 */
export function placesNewestScanOnly(carrier: string): boolean {
  const policy = sameInstantIdentityPolicy(carrier, { supportsScanMatching: true });
  return (policy as { placesNewestScanOnly?: unknown } | null)?.placesNewestScanOnly === true;
}

/**
 * The scans of `sources` listed without a place under the identity of a row that has one in their stage: the row was
 * first stored bare and got its place from a later answer, while the scan was still the newest.
 */
export function barePlacedRows(events: readonly JsonObject[], stored: readonly JsonObject[], sources: readonly string[]): string[] {
  const placed = new Map(stored.filter((row) => placeOf(row) !== '').map((row) => [identity(row), stageOf(row)]));
  return events.filter((scan) => sources.includes(sourceOf(identity(scan))) && placeOf(scan) === '' && placed.get(identity(scan)) === stageOf(scan))
    .map(identity);
}

/** Two instants less than a minute apart. */
function withinMinute(scan: JsonObject, row: JsonObject): boolean {
  const [shown, saved] = [instantOf(scan), instantOf(row)];
  return Number.isFinite(shown) && Number.isFinite(saved) && Math.abs(shown - saved) < MINUTE_MS;
}

const EXPLICIT_OFFSET = /(?:Z|[+-]\d{2}:?\d{2})$/i;

/** A row's time as its source labelled it, when the label names an offset (UTC's included). */
function labelledTime(row: JsonObject): DateTime | null {
  const time = timeOf(row);
  return EXPLICIT_OFFSET.test(time) ? offsetTime(time) : null;
}

const offsetTime = remembered((time: string): DateTime | null => {
  const shown = DateTime.fromISO(time, { setZone: true });
  return shown.isValid ? shown : null;
});

/**
 * One scan whose source's feeds label its wall clock with different offsets
 * (DHL Express's mobile API reads it on the facility's zone, its global portal
 * gives the offset of the system that wrote the record): `movedWallClock`, with
 * the same wording apart from case and spacing.
 */
function sameWallClock(scan: JsonObject, row: JsonObject): boolean {
  return wordingOf(scan) !== '' && wordingOf(scan) === wordingOf(row) && movedWallClock(scan, row);
}

/**
 * The same date and time, to the second, under another offset, at the same location, and the same provider code when
 * both carry one. Alone it proves no more than that. With a policy that knows the two wordings as one scan's, the row is
 * the scan's: USPS's newest step says "In Transit, Arriving On Time" and is read on the clock of the facility the item
 * left; once a later scan names the next one, it says "In Transit to Next Facility" and is read on that one's.
 */
function movedWallClock(scan: JsonObject, row: JsonObject): boolean {
  const shown = labelledTime(scan);
  const saved = labelledTime(row);
  if (!shown || !saved || shown.offset === saved.offset || shown.toFormat(WALL_CLOCK) !== saved.toFormat(WALL_CLOCK)) return false;
  const code = providerCode(scan);
  const savedCode = providerCode(row);
  if (code && savedCode && code !== savedCode) return false;
  return String(scan.location ?? '').trim() === String(row.location ?? '').trim();
}

/**
 * `movedWallClock` for a row stored with its place at the end of its wording, which the source now gives as the scan's
 * place and reads on that place's clock: YunExpress's relay of NAQEL's "Departed at : HONG KONG". Only a policy that
 * knows the two wordings as one scan's may say they are.
 */
function placeFromWording(scan: JsonObject, row: JsonObject): boolean {
  const place = String(scan.location ?? '').trim();
  return place !== '' && wordingOf(row) !== wordingOf(scan) && wordingOf(row).endsWith(` ${place.toLocaleLowerCase('en-US')}`)
    && movedWallClock({ ...scan, location: '' }, { ...row, location: '' });
}

function stringsOf(row: JsonObject): string {
  return JSON.stringify([timeOf(row), String(row.location ?? '').trim(), String(row.description ?? '').trim()]);
}

/**
 * Maps the computed identity of each new scan to the stored row an earlier
 * take-over left under another identity: the same source, the same instant,
 * and the time, place and wording the scan's identity hashes. Only a scan
 * whose own identity is not stored is considered, against rows no event of
 * the batch carries, never an observation, and the match must be unique.
 */
export function restatedIdentities(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
): Map<string, string> {
  const restated = new Map<string, string>();
  const storedIds = new Set(stored.map(identity));
  const claimed = new Set(events.map(identity));
  const rows = stored.filter((row) => (
    sourceOf(identity(row)) !== '' && !claimed.has(identity(row)) && !observedOnly(row) && timeOf(row) !== ''
  ));
  for (const event of events) {
    const id = identity(event);
    const source = sourceOf(id);
    if (source === '' || source === 'app' || storedIds.has(id) || observedOnly(event) || timeOf(event) === '') continue;
    const matching = rows.filter((row) => (
      sourceOf(identity(row)) === source && instantOf(row) === instantOf(event) && stringsOf(row) === stringsOf(event)
    ));
    if (matching.length === 1) restated.set(id, identity(matching[0]!));
  }
  return restated;
}

/** A clock at midnight: how releases wrote the time of a scan its carrier dates by its day alone. */
const MIDNIGHT = /T00:00(?::00(?:\.0+)?)?(?:Z|[+-]\d{2}:?\d{2})?$/i;

/** The day a stored row falls on by its source's own calendar: the day it was dated by, or its clock's; null for a bare UTC instant. */
function calendarDay(row: JsonObject): string | null {
  const time = timeOf(row).trim();
  return dayOf(row) ?? (NUMERIC_OFFSET.test(time) ? time.slice(0, 10) : LOCAL_CLOCK.exec(localTimeOf(row))?.[1] ?? null);
}

/** A row of the day a scan is dated by alone, whose own clock says more than that day. */
export function clockedThatDay(scan: JsonObject, row: JsonObject): boolean {
  const day = dayOf(scan);
  return day !== null && !dayAlone(row) && calendarDay(row) === day && !MIDNIGHT.test(timeOf(row).trim());
}

/**
 * Maps the computed identity of each new scan dated by its day alone to the stored row of that day the same source
 * told in the same words and place, with codes that agree when both carry one: a row in its stage first, else one a release
 * read in another stage, which the scan then restages. Such a scan stands after the
 * scans of its day (`afterSameDayScans`), so its instant moves from check to check and matches no row by it: BRT's page
 * gives a delivery round by its day, and the row it first took over is the DPD group's, stored under another identity.
 * Never an observation, a scan whose own identity is stored nor a row an event of the batch carries; of several rows,
 * the one stored first. A scan that takes over a row with a clock goes in `held`: the row keeps it (`withHeldClocks`).
 */
export function sameDayScans(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  held: Map<string, string> = new Map(),
): Map<string, string> {
  const matched = new Map<string, string>();
  const storedIds = new Set(stored.map(identity));
  const claimed = new Set(events.map(identity));
  const rows = stored.filter((row) => !claimed.has(identity(row)) && !observedOnly(row))
    .sort((left, right) => String(left.created_at ?? '').localeCompare(String(right.created_at ?? '')) || instantOf(left) - instantOf(right));
  for (const inItsStage of [true, false]) for (const scan of events) {
    const id = identity(scan);
    const day = dayOf(scan);
    if (day === null || matched.has(id) || ['', 'app'].includes(sourceOf(id)) || storedIds.has(id) || observedOnly(scan) || wordingOf(scan) === '') continue;
    const taken = new Set(matched.values());
    const row = rows.find((candidate) => !taken.has(identity(candidate)) && sameSource(scan, candidate) && calendarDay(candidate) === day
      && (!inItsStage || stageOf(candidate) === stageOf(scan)) && wordingOf(candidate) === wordingOf(scan) && placeOf(candidate) === placeOf(scan)
      && codesAgree(scan, candidate));
    if (!row) continue;
    matched.set(id, identity(row));
    if (clockedThatDay(scan, row)) held.set(id, identity(row));
  }
  return matched;
}

/** When Peek first stored a scan dated by its day alone (`created_at` of the row the same source told that day in the same words and place), or null. */
export function dayScanFirstRead(scan: JsonObject, day: string, stored: readonly JsonObject[]): number | null {
  const reads = stored.filter((row) => sameSource(scan, row) && !observedOnly(row) && dayOf(row) === day
    && wordingOf(row) === wordingOf(scan) && placeOf(row) === placeOf(scan))
    .map((row) => Date.parse(String(row.created_at ?? ''))).filter(Number.isFinite);
  return reads.length ? Math.min(...reads) : null;
}

/** A placeholder of a carrier's text template that an adapter left unfilled, such as `{{bboxRebrand}}`. */
const PLACEHOLDER = /\{\{[^{}]*\}\}/;

/** The wordings that fill each placeholder of a stored row's wording, or null when it has none. */
function filledTemplate(row: JsonObject): RegExp | null {
  const parts = String(row.description ?? '').replace(/\s+/g, ' ').trim().split(PLACEHOLDER);
  if (parts.length < 2) return null;
  return new RegExp(`^${parts.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\S.*?')}$`, 'iu');
}

/**
 * Maps the computed identity of each new scan to the one stored row `restates` says it restates, matched one to one:
 * never an observation, a scan whose own identity is not stored and a row no event of the batch carries.
 */
function restatedRows(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  restates: (scan: JsonObject, row: JsonObject) => boolean,
): Map<string, string> {
  const taken = new Map<string, string>();
  const storedIds = new Set(stored.map(identity));
  const claimed = new Set(events.map(identity));
  const rows = stored.filter((row) => sourceOf(identity(row)) !== '' && !claimed.has(identity(row)) && !observedOnly(row));
  if (rows.length === 0) return taken;
  const scans = events.filter((event) => {
    const source = sourceOf(identity(event));
    return source !== '' && source !== 'app' && !storedIds.has(identity(event)) && !observedOnly(event);
  });
  for (const scan of scans) {
    const matching = rows.filter((row) => restates(scan, row));
    if (matching.length !== 1) continue;
    if (scans.filter((other) => restates(other, matching[0]!)).length !== 1) continue;
    taken.set(identity(scan), identity(matching[0]!));
  }
  return taken;
}

/**
 * Maps the computed identity of each new scan to the stored row whose wording it fills in: a
 * row an adapter stored with a placeholder of the carrier's template left in ("Item available at
 * the {{bboxRebrand}}"), which the wording identifies, so the scraper's fix would otherwise store
 * the scan beside it. The same source, instant and place, never an observation, a scan whose own
 * identity is not stored and a row no event of the batch carries, matched one to one.
 */
export function filledPlaceholders(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
): Map<string, string> {
  const templates = new Map(stored.map((row) => [row, filledTemplate(row)]));
  return restatedRows(events, stored, (scan, row) => {
    const template = templates.get(row);
    return template !== null && template !== undefined
      && sourceOf(identity(row)) === sourceOf(identity(scan)) && instantOf(row) === instantOf(scan)
      && String(row.location ?? '').trim() === String(scan.location ?? '').trim()
      && !PLACEHOLDER.test(String(scan.description ?? ''))
      && template.test(String(scan.description ?? '').replace(/\s+/g, ' ').trim());
  });
}

/** A row and a scan of one source, and of one universal provider when that source is one. */
function sameSource(scan: JsonObject, row: JsonObject): boolean {
  return sourceOf(identity(row)) === sourceOf(identity(scan)) && providerOf(row) === providerOf(scan);
}

/** The parts of a scan's place between its commas, without case or extra spaces. */
function placeParts(row: JsonObject): string[] {
  return String(row.location ?? '').split(',')
    .map((part) => part.replace(/\s+/g, ' ').trim().toLocaleLowerCase('en-US')).filter(Boolean);
}

/** Two places of which one names the other with parts more: "São Paulo" and "São Paulo, SP", or none and "Poland". */
function requalified(left: JsonObject, right: JsonObject): boolean {
  const [one, other] = [placeParts(left), placeParts(right)];
  if (one.length === other.length) return false;
  const [fewer, more] = one.length < other.length ? [one, other] : [other, one];
  return fewer.every((part) => more.includes(part));
}

/**
 * Maps the computed identity of each new scan to the stored row whose place it names with a part
 * more or less: a release that adds a qualifier to the carrier's place ("São Paulo, SP" for
 * "São Paulo"), or a source that names the country in one answer and no place in the next, would
 * otherwise store the scan beside its row, the place being part of the identity. The same source
 * (and universal provider), instant and wording, codes that agree when both carry one, never an observation, a scan
 * whose own identity is not stored and a row no event of the batch carries, matched one to one. The stage may differ:
 * a release that reads a place in the words may read their stage anew too (JETSPEED's "[Guangzhou CHN] …", an
 * acceptance stored as a transit scan), and the row takes the scan's stage.
 */
export function requalifiedPlaces(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
): Map<string, string> {
  return restatedRows(events, stored, (scan, row) => sameSource(scan, row) && instantOf(row) === instantOf(scan)
    && wordingOf(row) !== '' && wordingOf(row) === wordingOf(scan) && codesAgree(scan, row) && requalified(scan, row));
}

/** An HTML tag an adapter left in a scan's words, such as a link around them. */
const MARKUP = /<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?\/?>/iu;
const MARKUP_TAGS = new RegExp(MARKUP.source, 'giu');

/**
 * Maps the computed identity of each new scan to the stored row whose words it gives without the
 * HTML an adapter left in them (YunExpress's link around "CARD LEFT"), which the scraper's fix
 * would otherwise store beside it, often in another stage. The same source (and universal
 * provider), instant and place, codes that agree when both carry one, in any stage, never an observation, a scan whose own
 * identity is not stored and a row no event of the batch carries, matched one to one.
 */
export function strippedMarkup(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
): Map<string, string> {
  return restatedRows(events, stored, (scan, row) => {
    const words = String(row.description ?? '');
    return sameSource(scan, row) && instantOf(row) === instantOf(scan)
      && placeOf(row) === placeOf(scan) && codesAgree(scan, row)
      && MARKUP.test(words) && !MARKUP.test(String(scan.description ?? '')) && wordingOf(scan) !== ''
      && words.replace(MARKUP_TAGS, ' ').replace(/\s+/g, ' ').trim().toLocaleLowerCase('en-US') === wordingOf(scan);
  });
}

/**
 * Maps the computed identity of each new scan to the stored row its universal provider gave to the whole minute: a
 * provider's answer listing one scan twice in a minute once kept the copy to the minute, and a release now keeps the
 * one to the second (`withoutMinuteCopies`), which would otherwise be stored beside the row. The same universal
 * provider, a row at the scan's minute, neither dated by its day alone, the same wording and stage, the same place or
 * one the scan adds, codes that agree when both carry one, never an observation, a scan whose own identity is not
 * stored and a row no event of the batch carries, matched one to one.
 */
export function restatedMinutes(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
): Map<string, string> {
  return restatedRows(events, stored, (scan, row) => {
    const [at, minute] = [instantOf(scan), instantOf(row)];
    return sourceOf(identity(scan)) === UNIVERSAL && providerOf(scan) !== '' && sameSource(scan, row)
      && Number.isFinite(at) && Number.isFinite(minute) && minute % MINUTE_MS === 0 && at % MINUTE_MS !== 0
      && at - (at % MINUTE_MS) === minute && !dayAlone(scan) && !dayAlone(row)
      && stageOf(row) === stageOf(scan) && wordingOf(row) !== '' && wordingOf(row) === wordingOf(scan)
      && codesAgree(scan, row) && (placeOf(row) === '' || placeOf(row) === placeOf(scan));
  });
}

const UNIVERSAL = 'unknown';
const MINUTE_MS = 60 * 1_000;
const QUARTER_HOUR_MS = 15 * MINUTE_MS;
const HOUR_MS = 60 * 60 * 1_000;
const MAX_ZONE_SHIFT_MS = 14 * HOUR_MS;

/**
 * Whole quarter hours apart, up to 14 h: one scan read in the wrong zone. A
 * copy may drop the milliseconds a carrier keeps (Vinted Go, InPost), so a
 * time in whole seconds is compared to the other's second.
 */
function zoneApart(left: number, right: number): boolean {
  const second = (at: number) => Math.floor(at / 1_000) * 1_000;
  const shift = left % 1_000 === 0 || right % 1_000 === 0 ? second(left) - second(right) : left - right;
  return shift !== 0 && shift % QUARTER_HOUR_MS === 0 && Math.abs(shift) <= MAX_ZONE_SHIFT_MS;
}

/** `zoneApart` for a copy of a carrier's scan in whole minutes, at the copy's minute: 17TRACK adds seconds to USPS's minute. */
function minuteApart(copy: number, scan: number): boolean {
  return scan % MINUTE_MS === 0 && zoneApart(Math.floor(copy / MINUTE_MS) * MINUTE_MS, scan);
}

function sourceOf(id: string): string {
  const separator = id.indexOf(':');
  return separator > 0 ? id.slice(0, separator) : '';
}

function instantOf(row: JsonObject): number {
  return Date.parse(String(row.occurred_at ?? ''));
}

function wordingOf(row: JsonObject): string {
  return String(row.description ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('en-US');
}

function stageOf(row: JsonObject): string {
  return typeof row.stage === 'string' ? row.stage : '';
}

function providerOf(row: JsonObject): string {
  const name = row[UNIVERSAL_PROVIDER] ?? (isRecord(row.raw_data) ? row.raw_data[UNIVERSAL_PROVIDER] : undefined);
  return typeof name === 'string' ? name : '';
}

/** A stored row that only the scan's universal provider has written, so it follows that provider's clock. */
function followsClock(row: JsonObject, scan: JsonObject): boolean {
  return providerOf(row) !== '' && providerOf(row) === providerOf(scan);
}

/** A stage change the sync stamped with the time it saw it, not a provider scan. */
function observedOnly(row: JsonObject): boolean {
  return row.observed_without_provider_timestamp === true
    || (isRecord(row.raw_data) && row.raw_data.observed_without_provider_timestamp === true);
}

/** A row stored with no stage of its own: no map or rule read its words, or it is a notice keeping the stage before it. */
function stageless(row: JsonObject): boolean {
  return (row.stage_source ?? (isRecord(row.raw_data) ? row.raw_data.stage_source : undefined)) === 'none';
}

/** The day of a scan dated by its day alone (`scanDay`), from a row of the batch or a stored one. */
function dayOf(row: JsonObject): string | null {
  return scanDay(isRecord(row.raw_data) ? row.raw_data : row);
}

/** A scan dated by its day alone: it stands at the start of that day, with no clock that could be off. */
function dayAlone(row: JsonObject): boolean {
  return dayOf(row) !== null;
}

/**
 * The same wording, or one with a further sentence after it (GOFO's support
 * line) or before it (a provider's heading for an Ecoscooting scan), or a
 * detail after an arrow (17TRACK's "Arrived at USPS Facility -> Your item…").
 */
function sameWording(left: string, right: string): boolean {
  if (!left || !right) return false;
  if (left === right) return true;
  const [shorter, longer] = left.length < right.length ? [left, right] : [right, left];
  return (/[.!?]$/.test(shorter) && longer.startsWith(`${shorter} `))
    || longer.startsWith(`${shorter} -> `)
    || (longer.endsWith(` ${shorter}`) && /[.!?]$/.test(longer.slice(0, -shorter.length - 1)));
}

/**
 * Two rows in the same wording (`sameWording`), once the place one of them adds after a comma is left out:
 * a provider's "Shipping Label Created, Example Town, ST 00000" is 17TRACK's bare label at that place.
 */
function sameWords(left: JsonObject, right: JsonObject): boolean {
  const [first, second] = [wordingOf(left), wordingOf(right)];
  const places = [placeOf(left), placeOf(right)].filter(Boolean);
  const placed = (words: string, bare: string) => bare !== '' && places.some((place) => words === `${bare}, ${place}`);
  return sameWording(first, second) || placed(first, second) || placed(second, first);
}

/**
 * Whether one wording opens with every word of the other, whatever the punctuation:
 * a provider's "Colis retardé durant l'acheminement. Livraison reportée…" and
 * Chronopost's "Colis retardé durant l'acheminement".
 */
function opensAlike(left: JsonObject, right: JsonObject): boolean {
  const words = (row: JsonObject) => wordingOf(row).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const [first, second] = [words(left), words(right)];
  const [shorter, longer] = first.length < second.length ? [first, second] : [second, first];
  return shorter.length > 0 && shorter.every((word, index) => longer[index] === word);
}

/** Of several rows that could hold a scan, the one whose wording opens alike, when only one does. */
function openingAlike(scan: JsonObject, rows: readonly JsonObject[]): JsonObject | undefined {
  const alike = rows.filter((row) => opensAlike(scan, row));
  return alike.length === 1 ? alike[0] : undefined;
}

/**
 * Two times of one second or minute, one of them that whole second or minute:
 * a source that keeps only seconds (a relay's copy of Nova Poshta's
 * milliseconds) or only minutes.
 */
function sameTruncated(left: number, right: number): boolean {
  return left !== right && [1_000, MINUTE_MS].some((unit) => {
    const whole = (at: number) => Math.floor(at / unit) * unit;
    return whole(left) === whole(right) && (left === whole(left) || right === whole(right));
  });
}

/** A whole minute and a time less than a minute before it: a source that rounds a scan up to the minute. */
function nextMinute(left: number, right: number): boolean {
  const [early, late] = left < right ? [left, right] : [right, left];
  return early !== late && late % MINUTE_MS === 0 && late - early < MINUTE_MS;
}

/**
 * Whether a row falls later in the whole minute or second a scan is dated to: the scan, to that minute or second,
 * may stand for it as well as for a row at its own instant (HayPost's relay of a Russian Post dispatch to the minute,
 * beside Russian Post's two scans of that minute to the second).
 */
function laterIn(at: number, row: JsonObject): boolean {
  const other = instantOf(row);
  return other !== at && !dayAlone(row) && [1_000, MINUTE_MS].some((unit) => at % unit === 0 && Math.floor(other / unit) * unit === at);
}

/** Stages that can name one scan: the same, or one source left it unclassified. */
function stagesAgree(left: string, right: string): boolean {
  return left === right || [left, right].some((stage) => stage === '' || stage === 'pending');
}

/** The provider codes of one scan: the same when both carry one. */
function codesAgree(left: JsonObject, right: JsonObject): boolean {
  return !providerCode(left) || !providerCode(right) || providerCode(left) === providerCode(right);
}

function placeOf(row: JsonObject): string {
  return String(row.location ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('en-US');
}

/**
 * A copy a whole number of hours from a scan, up to 14 h: the scan read in
 * another zone. A copy in whole minutes is compared to the scan's minute, a
 * copy in whole seconds to its second.
 */
function hoursApart(copy: number, scan: number): boolean {
  const unit = copy % MINUTE_MS === 0 ? MINUTE_MS : 1_000;
  const shift = copy - Math.floor(scan / unit) * unit;
  return shift !== 0 && shift % HOUR_MS === 0 && Math.abs(shift) <= MAX_ZONE_SHIFT_MS;
}

/**
 * How far a copy is from a scan read in another zone: a nonzero number of
 * quarter hours up to 14 h, compared to the minute when either is in whole
 * minutes (17TRACK adds seconds of its own to a carrier's minute) and to the
 * second otherwise. Zero for any other gap.
 */
function zoneShift(copy: number, scan: number): number {
  const unit = copy % MINUTE_MS === 0 || scan % MINUTE_MS === 0 ? MINUTE_MS : 1_000;
  const shift = Math.floor(copy / unit) * unit - Math.floor(scan / unit) * unit;
  return shift % QUARTER_HOUR_MS === 0 && Math.abs(shift) <= MAX_ZONE_SHIFT_MS ? shift : 0;
}

/** The codes carriers print for a state or province, in the countries whose places name one ("Hankamer, TX, US"). */
const REGION_CODES: Readonly<Record<string, ReadonlySet<string>>> = {
  US: new Set(('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'
    + ' PR VI GU AS MP AA AE AP').split(' ')),
  CA: new Set('AB BC MB NB NL NS NT NU ON PE QC SK YT'.split(' ')),
  AU: new Set('ACT NSW NT QLD SA TAS VIC WA'.split(' ')),
  BR: new Set('AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ')),
};
const ANY_REGION_CODE = new Set(Object.values(REGION_CODES).flatMap((codes) => [...codes]));

/**
 * A place without the state or province it names by its code after the town, alone or before a postcode ("Sierra
 * Blanca, TX", "SCARBOROUGH - ON", "Austin, TX 78701"), or as all of it: two towns of one state share no word by it.
 * A first field of several stays, as it is the town ("LA, CA").
 */
function withoutRegion(place: string, country: string | null): string {
  const codes = country === null ? ANY_REGION_CODE : REGION_CODES[country];
  if (!codes) return place;
  const fields = place.split(/\s*,\s*|\s+-\s+/);
  const region = (field: string) => /^([A-Z]{2,3})(?:\s+[A-Z]?\d[\dA-Z -]*)?$/.exec(field.trim())?.[1];
  return fields.map((field, index) => {
    const code = region(field);
    return code && codes.has(code) && (index > 0 || fields.length === 1) ? field.trim().slice(code.length) : field;
  }).join(', ');
}

/**
 * The words of a scan's place, without accents, case, countries or states ("Paris, FR"
 * and "PARIS CDG" share paris; "Sierra Blanca, TX, US" and "Hankamer, TX, US" share
 * none), umlauts spelt out (ZUERICH is Zürich). A US town that bears a country's name
 * and is told with its state keeps it ("JAMAICA,NY", "Lebanon, IN", "JAMAICA NY
 * DISTRIBUTION CENTER"), but for one before the country's own code ("Berlin Germany, DE").
 * A word with letters beyond a to z (Cyrillic, Chinese, ł) is left out.
 */
export function placeWords(row: JsonObject): string[] {
  return [...locationWords(String(row.location ?? ''))];
}

/** `placeWords` of a location: a check compares each scan's with every stored row's. */
const locationWords = remembered((location: string): readonly string[] => {
  const { place, country } = trackingPlace(location);
  const words = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
    .split(/[^\p{L}\p{N}]+/u);
  const stated = /^([^,]+?)(?:\s*,\s*|\s+)([A-Z]{2})\b/.exec(place);
  const town = new Set(stated && (country ?? 'US') === 'US' && REGION_CODES.US!.has(stated[2]!) ? words(stated[1]!) : []);
  const named = (word: string) => trackingPlace(word.toUpperCase()).country;
  return words(withoutRegion(place, country))
    .filter((word) => /^[a-z0-9]+$/.test(word) && (named(word) === null || (town.has(word) && named(word) !== stated![2])))
    .map((word) => word.replace(/([aou])e/g, '$1'));
});

/**
 * Two places named with no word in common. A place that names no more than a country or a state, or numbers alone (a
 * postcode beside town words read as country codes), conflicts with none.
 */
export function placesConflict(left: readonly string[], right: readonly string[]): boolean {
  const named = (place: readonly string[]) => place.some((word) => !/^\d+$/.test(word));
  return named(left) && named(right) && !left.some((word) => right.includes(word));
}

/**
 * Where the gazetteer finds each place: its country, and its town by the coordinates, one key for every spelling it
 * knows ("Warsaw", "Warszawa"), or null for a place found only as a country.
 */
const located = new Map<string, { country: string; town: string | null } | null>();

function locatedPlace(row: JsonObject): { country: string; town: string | null } | null {
  const location = String(row.location ?? '').trim();
  if (location === '') return null;
  let found = located.get(location);
  if (found === undefined) {
    let place = null;
    try {
      place = locatePlace(location);
    } catch { /* A place the gazetteer cannot read is in no known town. */ }
    found = place?.country ? { country: place.country,
      town: place.precision === 'city' ? `${place.country} ${place.latitude} ${place.longitude}` : null } : null;
    if (located.size >= 10_000) located.clear();
    located.set(location, found);
  }
  return found;
}

function townOf(row: JsonObject): string | null {
  return locatedPlace(row)?.town ?? null;
}

/** Whether the gazetteer finds a place only as a country, the one the other place is in. */
export function placeWithin(row: JsonObject, other: JsonObject): boolean {
  const place = locatedPlace(row);
  return place !== null && place.town === null && locatedPlace(other)?.country === place.country;
}

/**
 * Two scans' places that conflict (`placesConflict`), unless the gazetteer finds both in one
 * town: a provider's English for Poczta Polska's "Sortownia Warszawa" names no other place.
 */
export function placesApart(row: JsonObject, other: JsonObject): boolean {
  if (!placesConflict(placeWords(row), placeWords(other))) return false;
  const town = townOf(row);
  return town === null || town !== townOf(other);
}

/**
 * A provider's copy that shows a carrier's scan on the scan's wall clock under another offset, to
 * the minute, in any wording (one gave Maersk eCommerce's US scans their wall clock as UTC,
 * in words and places of its own), with stages and codes that agree and places that do not conflict.
 */
function readsWallClock(copy: JsonObject, scan: JsonObject): boolean {
  const [shown, own] = [labelledTime(copy), labelledTime(scan)];
  return shown !== null && own !== null && shown.offset !== own.offset && shown.toFormat(MINUTE_CLOCK) === own.toFormat(MINUTE_CLOCK)
    && stagesAgree(stageOf(copy), stageOf(scan)) && codesAgree(copy, scan) && !placesApart(copy, scan);
}

/**
 * Whether one of two rows shows the other's wall clock under another offset (`readsWallClock`), either way,
 * in its time or in a provider's own reading of the scan's clock (`statesWallClock`).
 */
function misreadOffset(left: JsonObject, right: JsonObject): boolean {
  return readsWallClock(left, right) || readsWallClock(right, left) || statesWallClock(left, right) || statesWallClock(right, left);
}

/**
 * A copy whose provider states the scan's wall clock apart from its instant (17TRACK's `provider_time_iso`)
 * and shows there the scan's wall clock under another offset: a carrier's scan without an offset of its own,
 * dated on a guessed clock, still takes over the copy stored before it.
 */
function statesWallClock(copy: JsonObject, scan: JsonObject): boolean {
  const stated = rawOf(copy, 'provider_time_iso');
  return typeof stated === 'string' && readsWallClock({ ...copy, time: stated }, scan);
}

/**
 * A provider's copy whose zone was guessed (`time_zone` on a `time_zone_basis` other than `stated`) that shows,
 * read in that zone, a carrier's scan's wall clock to the minute under another offset: Ship24 dated TopYou's
 * relayed scans on Shanghai time, which TopYou labels UTC.
 */
function guessedWallClock(copy: JsonObject, scan: JsonObject): boolean {
  const [zone, basis, own] = [rawOf(copy, 'time_zone'), rawOf(copy, 'time_zone_basis'), labelledTime(scan)];
  if (typeof zone !== 'string' || typeof basis !== 'string' || basis === STATED || own === null) return false;
  const guessed = DateTime.fromMillis(instantOf(copy), { zone });
  return guessed.isValid && guessed.offset !== own.offset && guessed.toFormat(MINUTE_CLOCK) === own.toFormat(MINUTE_CLOCK);
}

/**
 * The providers whose copies read two or more of a parcel's carrier scans that way, each copy the
 * one scan it reads (`readsWallClock`): the provider's clock, not two scans of one minute by chance.
 */
function wallClockReaders(copies: readonly JsonObject[], scans: readonly JsonObject[]): Set<string> {
  const read = new Map<string, Set<string>>();
  for (const copy of copies) {
    const twins = scans.filter((scan) => readsWallClock(copy, scan));
    if (twins.length === 1) read.set(providerOf(copy), (read.get(providerOf(copy)) ?? new Set<string>()).add(identity(twins[0]!)));
  }
  return new Set([...read].filter(([, scans]) => scans.size >= 2).map(([provider]) => provider));
}

/** A scan with a clock to compare: not dated by its day alone, nor at a whole hour, which unrelated scans share by chance. */
function minuteClock(row: JsonObject): boolean {
  return !dayAlone(row) && instantOf(row) % HOUR_MS !== 0;
}

/** Another provider's row that can name a scan: stages that agree, places that do not conflict. */
function alike(scan: JsonObject, row: JsonObject): boolean {
  return stagesAgree(stageOf(scan), stageOf(row)) && !placesApart(scan, row);
}

let zoneNames: readonly string[] | undefined;

/** Whether some zone's offset is an hour apart at the two instants: it entered or left summer time between them. */
function zoneChangesBetween(from: number, to: number): boolean {
  zoneNames ??= Intl.supportedValuesOf('timeZone');
  return zoneNames.some((zone) => Math.abs(DateTime.fromMillis(to, { zone }).offset - DateTime.fromMillis(from, { zone }).offset) === 60);
}

/**
 * The shift a provider's copies show from another source's rows: `before` up to the instant `from`, `after` from `to`,
 * either one between. One shift has `before` and `after` alike.
 */
interface LearnedShift { before: number; after: number; from: number; to: number }

function shiftsAt(clock: LearnedShift, instant: number): readonly number[] {
  return instant <= clock.from ? [clock.before] : instant >= clock.to ? [clock.after] : [clock.before, clock.after];
}

/**
 * The shift most instants show (`shifts`: each nonzero shift → the instants showing it): two instants at least, more
 * than `met` and more than any other shift. Two shifts an hour apart are one clock, three instants at least, when all
 * the instants of one come before all those of the other and the clock changed between them (`changed`, by default
 * some zone changing its offset by an hour): the zone a provider misreads, or the parcel's own, entered or left summer
 * time within the parcel's history. A plain hour's leeway would match unrelated scans. `steps` are the gaps between
 * the two shifts a clock change can make. Null when no shift stands out.
 */
function learnedShift(
  shifts: ReadonlyMap<number, readonly number[]>, met = 0,
  changed: (clock: LearnedShift) => boolean = (clock) => zoneChangesBetween(clock.from, clock.to),
  steps: readonly number[] = [HOUR_MS],
): LearnedShift | null {
  const ranked = [...shifts].map(([shift, instants]) => ({ shift, instants: [...instants].sort((left, right) => left - right) }))
    .sort((left, right) => right.instants.length - left.instants.length);
  const pairs = ranked.flatMap((early) => ranked.flatMap((late) => {
    const from = early.instants.at(-1)!;
    const to = late.instants[0]!;
    return steps.includes(Math.abs(early.shift - late.shift)) && from < to
      ? [{ early, late, from, to, size: early.instants.length + late.instants.length }] : [];
  })).sort((left, right) => right.size - left.size);
  const [pair, rival] = pairs;
  const paired = pair && { before: pair.early.shift, after: pair.late.shift, from: pair.from, to: pair.to };
  if (pair && paired && pair.size >= 3 && pair.size > met && (!rival || rival.size < pair.size)
    && ranked.every((group) => group === pair.early || group === pair.late || group.instants.length < pair.size)
    && changed(paired)) return paired;
  const [first, second] = ranked;
  return first && first.instants.length >= 2 && first.instants.length > met && (!second || second.instants.length < first.instants.length)
    ? { before: first.shift, after: first.shift, from: Infinity, to: Infinity } : null;
}

/**
 * The shift most of a provider's scans show from another provider's rows that are alike, in whole
 * quarter hours up to 14 h (`zoneShift`), as `learnedShift` reads it, more instants than meet a row
 * at their own. One of the two reads the parcel's clock in another zone, in wording and places of its
 * own: 17TRACK read a Dutch post's summer time as London's, another provider China Post's as UTC. Null when
 * no shift stands out.
 */
function providerShift(scans: readonly JsonObject[], rows: readonly JsonObject[]): LearnedShift | null {
  const shifts = new Map<number, Set<number>>();
  for (const scan of scans) {
    for (const row of rows) {
      if (!alike(scan, row)) continue;
      const same = instantOf(scan) === instantOf(row) || sameTruncated(instantOf(scan), instantOf(row));
      const shift = same ? 0 : zoneShift(instantOf(scan), instantOf(row));
      if (same || shift !== 0) shifts.set(shift, (shifts.get(shift) ?? new Set<number>()).add(instantOf(scan)));
    }
  }
  const met = shifts.get(0)?.size ?? 0;
  shifts.delete(0);
  return learnedShift(new Map([...shifts].map(([shift, instants]) => [shift, [...instants]])), met);
}

/** A carrier row's own offset in minutes: the one its time states, else its carrier's home zone's then. Null if neither. */
function rowOffset(row: JsonObject): number | null {
  const shown = labelledTime(row);
  if (shown) return shown.offset;
  const zone = carrierHomeZone(sourceOf(identity(row)));
  return zone ? DateTime.fromMillis(instantOf(row), { zone }).offset : null;
}

/** A provider's copy a shift from a carrier's row of the scan: the copy's instant, and the row's offset in minutes. */
interface ShiftedCopy { at: number; offset: number | null; shift: number }

/**
 * The zones a provider can have read a carrier's wall clocks in, from its copies a shift from the carrier's rows: those
 * whose offset at each copy's instant is the row's offset less the shift. Shiprocket's India clock read at +9 h 30 is
 * US Eastern summer time, or a Caribbean clock that keeps -04:00 all year. None when a row's offset is unknown.
 */
function misreadZones(copies: readonly ShiftedCopy[]): string[] {
  if (copies.length === 0 || copies.some(({ offset }) => offset === null)) return [];
  zoneNames ??= Intl.supportedValuesOf('timeZone');
  return zoneNames.filter((zone) => copies.every(({ at, offset, shift }) =>
    DateTime.fromMillis(at, { zone }).offset * MINUTE_MS === offset! * MINUTE_MS - shift));
}

/** The copies a learned clock stands on: its shift before its change up to it, its shift after from then. */
function standingOn(clock: LearnedShift, copies: readonly ShiftedCopy[]): ShiftedCopy[] {
  return copies.filter(({ at, shift }) => (shift === clock.before && at <= clock.from) || (shift === clock.after && at >= clock.to));
}

export interface SharedScans {
  /**
   * A scan's computed identity → the stored row it takes over in place: a
   * carrier's scan the universal copy, a universal scan a row only its
   * provider wrote, on another clock (its own row maps to itself).
   */
  reused: Map<string, string>;
  /** A universal scan left out of the batch → the stored identity it repeats. */
  skipped: Map<string, string>;
  /**
   * The scans of `reused` and `skipped` whose row stands at another instant, beyond the minute: one source's clock is off.
   * A scan or row dated by its day alone has no clock.
   */
  shifted: Set<string>;
  /** Stored universal copies of the carrier's scans at their instant that no scan takes over: deleted with the sync. */
  absorbed: Set<string>;
}

/** A row written by a carrier: its prefix, or a universal row that names no provider, which a carrier's scan took over or an earlier release wrote. */
function heldByCarrier(row: JsonObject): boolean {
  const source = sourceOf(identity(row));
  return source !== '' && source !== 'app' && (source !== UNIVERSAL || providerOf(row) === '');
}

/** The steps a parcel makes once a day at most: two sources that each tell one of a day tell the same one. */
const ONCE_A_DAY: ReadonlySet<string> = new Set([
  'registered', 'accepted', 'out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'delivered', 'returned',
]);

/**
 * The other source's copy of a classified scan at its instant, from no conflicting place, in
 * whatever stage it reads the scan (17TRACK's exception for UPS's out for delivery). At the instant
 * Peek gives a scan dated by its day alone, a copy tells it in its words or in a stage that agrees.
 */
function copiesAtInstant(scan: JsonObject, row: JsonObject): boolean {
  return instantOf(scan) === instantOf(row) && stageOf(scan) !== '' && !placesApart(scan, row)
    && (!(dayAlone(scan) || dayAlone(row)) || stagesAgree(stageOf(scan), stageOf(row)) || sameWords(scan, row));
}

/** Whether a scan's place names more than a country or a state. */
function namesTown(row: JsonObject): boolean {
  const { place, country } = trackingPlace(String(row.location ?? ''));
  return withoutRegion(place, country).replace(/[\s,]+/g, '') !== '';
}

/**
 * A provider's copy that tells more of a carrier's scan than the scan does: it names the town where the scan names
 * none, in the scan's stage (17TRACK gives the office of a step China Post's preview words bare, "In transit"). It
 * keeps its row, and the scan is left out.
 */
function fullerCopy(row: JsonObject, scan: JsonObject): boolean {
  return sourceOf(identity(row)) === UNIVERSAL && providerOf(row) !== '' && sourceOf(identity(scan)) !== UNIVERSAL
    && !namesTown(scan) && namesTown(row) && stageOf(scan) !== '' && stageOf(row) === stageOf(scan);
}

/** How much later a source may restate one of its scans: a correction of the scan's time, not the next round of scans. */
const RETIMED_WITHIN_MS = 3 * HOUR_MS;
/** How much earlier a carrier's answer may move a scan: USPS moved a facility arrival a minute earlier. */
const RETIMED_EARLIER_WITHIN_MS = HOUR_MS;
/**
 * How much later a carrier may re-date a departure: USPS moved one ten and a half hours on, past when Peek stored it,
 * and BRT moves a parcel's departure from its first depot a day on, to the minute.
 */
export const REDATED_DEPARTURE_WITHIN_MS = 24 * HOUR_MS;

/**
 * A departure its carrier re-dates after Peek stored it, and then lists only at its new time: USPS's ("Departed USPS
 * Facility") hours on, and BRT's ("DEPARTED", or "PARTITA" in Italian) a day on. USPS's scraper adapter gives these
 * scans no code of their own.
 */
export function redatedDeparture(source: string, scan: JsonObject): boolean {
  return (source === 'usps' && /^departed\b/.test(wordingOf(scan)))
    || (source === 'brt' && /^(?:departed|partita)$/.test(wordingOf(scan)));
}

/**
 * Maps the computed identity of each new scan of `source`, the carrier that answered, to the
 * stored row of that source the answer moved to it: USPS moved a departure from 01:55 to 03:00,
 * and then listed only the later one, and a facility arrival from 20:53 to 20:52. The scan is no
 * more than three hours after the row or an hour before it, with the same wording, place and
 * stage (any, for a row stored with no stage of its own: `stageless`, as Chronopost's SM notice
 * moved 3 seconds earlier), and codes that agree when both carry one. The answer no longer lists the row but still
 * lists a scan of the source older than both, so it is no shorter window of the history, and
 * neither the answer nor the stored rows hold a scan of the source between the two. Scans and rows another rule matched, observations, scans dated by their day alone and
 * universal or app rows are left out, and the match is one to one. A carrier that lists only the
 * latest of a run of the same scan (TNT's daily scan of a parcel held at its depot) moves it to
 * the next day: those are scans of their own, and stay. So is a scan later than the row was first
 * stored (`pastFirstStored`): DHL Express lists only a facility's latest "Processed at", and
 * replaced one Peek stored at 21:02 by one at 21:19. A re-dated departure is the exception
 * (`redatedDeparture`): USPS re-dates one up to a day on, after Peek stored it, and withdraws the
 * old time, so it takes over the row up to 24 hours later, whenever the row was stored. BRT re-dates
 * a parcel's departure from its first depot a day on to the minute, so its departure takes over the
 * row exactly 24 hours later, past the DPD network's milestones of a parcel BRT sent abroad, which
 * BRT's answer carries with codes of their own: they are no scans at BRT's depots.
 */
export function retimedScans(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  source: string,
  matched: ReadonlyMap<string, string> = new Map(),
): Map<string, string> {
  const retimed = new Map<string, string>();
  if (source === '' || source === UNIVERSAL || source === 'app') return retimed;
  const own = (row: JsonObject) => sourceOf(identity(row)) === source && !observedOnly(row) && !dayAlone(row)
    && Number.isFinite(instantOf(row));
  const storedIds = new Set(stored.map(identity));
  const listed = new Set([...events.map(identity), ...matched.values()]);
  const answer = events.filter(own);
  const held = [...answer, ...stored.filter(own)];
  const scans = answer.filter((scan) => !storedIds.has(identity(scan)) && !matched.has(identity(scan)));
  const rows = stored.filter((row) => own(row) && !listed.has(identity(row)));
  const earliest = Math.min(...answer.map(instantOf));
  const alike = (scan: JsonObject, row: JsonObject) => {
    const [from, to] = [instantOf(row), instantOf(scan)];
    const departure = redatedDeparture(source, scan);
    return to !== from && (departure && source === 'brt' ? to - from === REDATED_DEPARTURE_WITHIN_MS
      : to - from <= (departure ? REDATED_DEPARTURE_WITHIN_MS : RETIMED_WITHIN_MS))
      && from - to <= RETIMED_EARLIER_WITHIN_MS
      && earliest < Math.min(from, to)
      && wordingOf(scan) !== '' && wordingOf(scan) === wordingOf(row) && placeOf(scan) === placeOf(row)
      && stageOf(scan) !== '' && (stageOf(scan) === stageOf(row) || stageless(row)) && codesAgree(scan, row)
      && (departure || !pastFirstStored(scan, row));
  };
  for (const scan of scans) {
    const matching = rows.filter((row) => alike(scan, row));
    if (matching.length !== 1) continue;
    const row = matching[0]!;
    if (scans.filter((other) => alike(other, row)).length !== 1) continue;
    const [first, last] = [Math.min(instantOf(row), instantOf(scan)), Math.max(instantOf(row), instantOf(scan))];
    const partnerLeg = (other: JsonObject) => source === 'brt' && redatedDeparture(source, scan) && providerCode(other) !== '';
    if (held.some((other) => instantOf(other) > first && instantOf(other) < last && !partnerLeg(other))) continue;
    retimed.set(identity(scan), identity(row));
  }
  return retimed;
}

/**
 * Maps the computed identity of each new status snapshot of `source`, a carrier (`summary_snapshot`: Delhivery's
 * status dated by its own time, beside or instead of its scans), to the stored snapshot of that source it restates
 * later: the same wording, place, stage and leg, which the answer no longer lists, with no scan of the source, in the
 * answer or stored, between the two. The status is one row at its latest time, not a row for each time the carrier
 * restated it. Scans and rows another rule matched and observations are left out, and the match is one to one.
 */
export function supersededSnapshots(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  source: string,
  matched: ReadonlyMap<string, string> = new Map(),
): Map<string, string> {
  const superseded = new Map<string, string>();
  if (source === '' || source === UNIVERSAL || source === 'app') return superseded;
  const own = (row: JsonObject) => sourceOf(identity(row)) === source && !observedOnly(row) && Number.isFinite(instantOf(row));
  const snapshot = (row: JsonObject) => own(row) && rawOf(row, 'summary_snapshot') === true;
  const leg = (row: JsonObject) => String(rawOf(row, 'provider_leg') ?? '');
  const storedIds = new Set(stored.map(identity));
  const listed = new Set([...events.map(identity), ...matched.values()]);
  const held = [...events.filter(own), ...stored.filter(own)];
  const scans = events.filter((scan) => snapshot(scan) && !storedIds.has(identity(scan)) && !matched.has(identity(scan)));
  const rows = stored.filter((row) => snapshot(row) && !listed.has(identity(row)));
  matchLeft(superseded, new Map([[0, scans]]), new Map([[0, rows]]), (scan, row) => {
    const [from, to] = [instantOf(row), instantOf(scan)];
    return to > from && wordingOf(scan) !== '' && wordingOf(scan) === wordingOf(row) && placeOf(scan) === placeOf(row)
      && stageOf(scan) === stageOf(row) && leg(scan) === leg(row) && !held.some((other) => instantOf(other) > from && instantOf(other) < to);
  });
  return superseded;
}

/**
 * Maps the computed identity of each new scan of `source`, a carrier, to the stored row of that
 * source a scraper release read on another clock: Huaya Express's US scans, read on Beijing time
 * and then on the town's. The row shows the scan's date and time, to the second, under another
 * offset, with the same wording, place and stage, codes that agree when both carry one
 * (`sameWallClock`), and no scan of the answer carries it. Whatever the source's policy: a scan
 * whose only change is its offset is the one stored, and a row of its own would announce it again.
 * A release that also gave or dropped the scan's place, or read its wall clock as well, is matched
 * too (`rereadClock`), and one of several it moved alike (`shiftedTogether`). So is a row filed under no carrier that names no provider (`heldByCarrier`): the carrier's own
 * scan, stored before the parcel had its carrier. Scans and rows another rule matched, observations and a provider's
 * or the app's rows are left out, and the match is one to one. With `held`, a scan dated past when the row was first
 * stored keeps the row's time (`withHeldClocks`).
 */
export function rezonedScans(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  source: string,
  matched: ReadonlyMap<string, string> = new Map(),
  held?: Map<string, string>,
): Map<string, string> {
  const rezoned = new Map<string, string>();
  if (source === '' || source === UNIVERSAL || source === 'app') return rezoned;
  const own = (row: JsonObject) => sourceOf(identity(row)) === source && !observedOnly(row) && stageOf(row) !== '';
  const unnamed = (row: JsonObject) => sourceOf(identity(row)) === UNIVERSAL && heldByCarrier(row) && !observedOnly(row) && stageOf(row) !== '';
  const storedIds = new Set(stored.map(identity));
  const listed = new Set([...events.map(identity), ...matched.values()]);
  const scans = events.filter((scan) => own(scan) && !storedIds.has(identity(scan)) && !matched.has(identity(scan)));
  const rows = stored.filter((row) => (own(row) || unnamed(row)) && !listed.has(identity(row)));
  matchLeft(rezoned, new Map([[0, scans]]), new Map([[0, rows]]),
    (scan, row) => stageOf(scan) === stageOf(row) && (sameWallClock(scan, row) || rereadClock(scan, row)), held);
  shiftedTogether(rezoned, scans, rows, held);
  return rezoned;
}

/**
 * Adds to `rezoned` the scans left that stand the same whole number of quarter hours, up to 14 h, from a row left in
 * their very wording and stage, at the same place or one of them named with less or none (`requalified`), when there are
 * two or more: a release read the carrier on another clock (PostNord's scans in China, seven hours early), or the
 * carrier changed the clock it prints, and dropped the place with it (MailAmericas' origin warehouse). One scan alone
 * can be the carrier's next in the same words, and so can one it tells in two languages at the same instant (JRT's),
 * which count once. Of two rows a scan could take over so, or two scans a row, the shift more scans show wins, and
 * neither when as many do. Once one scan of a shift is past its row's first storing, `held` keeps the whole shift at its
 * rows' times: the scan held back would stand alone at the next check, and be stored as another one.
 */
function shiftedTogether(rezoned: Map<string, string>, scans: readonly JsonObject[], rows: readonly JsonObject[], held?: Map<string, string>): void {
  const taken = new Set(rezoned.values());
  const clocked = (row: JsonObject) => !dayAlone(row) && labelledTime(row) !== null;
  const pairs = scans.filter((scan) => !rezoned.has(identity(scan)) && clocked(scan) && wordingOf(scan) !== '').flatMap((scan) => rows
    .filter((row) => !taken.has(identity(row)) && clocked(row) && stageOf(scan) === stageOf(row) && wordingOf(scan) === wordingOf(row)
      && (placeOf(scan) === placeOf(row) || requalified(scan, row)) && codesAgree(scan, row) && zoneApart(instantOf(scan), instantOf(row)))
    .map((row) => ({ scan, row, quarters: Math.round((instantOf(scan) - instantOf(row)) / QUARTER_HOUR_MS) })));
  const instants = new Map<number, Set<number>>();
  for (const { scan, quarters } of pairs) instants.set(quarters, (instants.get(quarters) ?? new Set()).add(instantOf(scan)));
  // How many scans moved as far as each pair a scan or a row stands in.
  const moved = new Map<JsonObject, number[]>();
  for (const { scan, row, quarters } of pairs) {
    for (const one of [scan, row]) moved.set(one, [...moved.get(one) ?? [], instants.get(quarters)!.size]);
  }
  const won = pairs.filter(({ scan, row, quarters }) => {
    const alike = instants.get(quarters)!.size;
    return alike >= 2 && [scan, row].every((one) => moved.get(one)!.filter((other) => other >= alike).length === 1);
  });
  const past = new Set(won.filter(({ scan, row }) => pastFirstStored(scan, row)).map(({ quarters }) => quarters));
  for (const { scan, row, quarters } of won) {
    rezoned.set(identity(scan), identity(row));
    if (held && past.has(quarters)) held.set(identity(scan), identity(row));
  }
}

/**
 * One scan of a carrier two releases read under different offsets, with the same wording and codes that agree when both
 * carry one: at the same wall clock, to the second, where one release gave the scan's place and the other none (China
 * Post's scans read on the place's zone, then on the carrier's without the place), or where one names more of it than
 * the other (JCEX's flight arrival "US", on New York's clock, then "Chicago, US", on Chicago's), or at the same place a whole number
 * of quarter hours apart, up to three hours, where a release misread the offset it turned the wall clock with (JRT's
 * partner departure, read on Beijing time an hour early, then on the town's zone). Further apart, it is another scan,
 * unless others moved with it (`shiftedTogether`).
 */
function rereadClock(scan: JsonObject, row: JsonObject): boolean {
  const shown = labelledTime(scan);
  const saved = labelledTime(row);
  if (!shown || !saved || shown.offset === saved.offset || !codesAgree(scan, row)
    || wordingOf(scan) === '' || wordingOf(scan) !== wordingOf(row)) return false;
  if (shown.toFormat(WALL_CLOCK) === saved.toFormat(WALL_CLOCK)) return requalified(scan, row);
  const apart = Math.abs(instantOf(scan) - instantOf(row));
  return placeOf(scan) === placeOf(row) && apart > 0 && apart <= RETIMED_WITHIN_MS && apart % QUARTER_HOUR_MS === 0;
}

/**
 * A carrier's scans that two of its answers tell with and without the place, where the one names it and the other gives
 * the bare step: FedEx's delivery, its place and other seconds only in a later answer, Correos Express's second feed,
 * on Madrid's clock for a scan its page places in Portugal. Two scans of one answer stay two, as Chronopost's delivery,
 * told to the second and to the minute. The same source, stage and provider code, the same minute on the wall clock each
 * shows, under one offset or two, in any wording. A new scan with the place takes over the bare row (`reused`); a new
 * bare scan adds nothing to the row with the place, which keeps its time and words (`skipped`). Scans and rows another
 * rule matched, rows the answer lists, observations and universal or app rows are left out, and the match is one to one.
 */
export function placelessScans(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  source: string,
  matched: ReadonlyMap<string, string> = new Map(),
): { reused: Map<string, string>; skipped: Map<string, string> } {
  const paired = { reused: new Map<string, string>(), skipped: new Map<string, string>() };
  if (source === '' || source === UNIVERSAL || source === 'app') return paired;
  const minuteOf = (row: JsonObject) => labelledTime(row)?.toFormat(MINUTE_CLOCK);
  const own = (row: JsonObject) => sourceOf(identity(row)) === source && !observedOnly(row) && !dayAlone(row) && stageOf(row) !== ''
    && !['', 'unknown'].includes(providerCode(row).toLowerCase()) && minuteOf(row) !== undefined;
  const storedIds = new Set(stored.map(identity));
  const listed = new Set([...events.map(identity), ...matched.values()]);
  const scans = events.filter((scan) => own(scan) && !storedIds.has(identity(scan)) && !matched.has(identity(scan)));
  const rows = stored.filter((row) => own(row) && !listed.has(identity(row)));
  const found = new Map<string, string>();
  matchLeft(found, new Map([[0, scans]]), new Map([[0, rows]]), (scan, row) => stageOf(scan) === stageOf(row)
    && providerCode(scan) === providerCode(row) && (placeOf(scan) === '') !== (placeOf(row) === '') && minuteOf(scan) === minuteOf(row));
  for (const scan of scans) {
    const id = identity(scan);
    if (found.has(id)) (placeOf(scan) === '' ? paired.skipped : paired.reused).set(id, found.get(id)!);
  }
  return paired;
}

/**
 * Maps the computed identity of each new scan to the stored row of its old wording: a source
 * rewords a scan it lists and no longer lists the old words (DPD UK rewrote a failed attempt
 * when it delivered the parcel). The row is of the same source, at the same instant and in the
 * same stage, or in any stage when it had none of its own (a release that gives a carrier's
 * words in English and maps them) or when both carry the same code (InPost's acceptance at its
 * logistics centre, stored in English as a transit scan, then in Polish as the acceptance a
 * newer release reads that code as), with codes that agree when both carry one, and no scan of
 * the answer carries it.
 * Scans and rows another rule matched, observations and universal or app rows are left out, and
 * the match is one to one: two new scans, or two rows, of one instant and stage are scans of
 * their own, unless each of those scans then takes the one row left there in its own words,
 * whatever the place (a release renamed the pickup point of DPD France's SMS and email notices of
 * one minute), or the one whose words it opens with (`addsToWording`: "Delivered", then "Delivered
 * (Front porch)" once a release reads the courier's note). A scan dated by its day alone takes
 * a row of that day only that last way: it shares the day with others, and its order in the day
 * gives it its instant (`afterSameDayScans`).
 */
export function rewordedScans(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  matched: ReadonlyMap<string, string> = new Map(),
): Map<string, string> {
  const reworded = new Map<string, string>();
  const own = (row: JsonObject) => {
    const source = sourceOf(identity(row));
    return source !== '' && source !== UNIVERSAL && source !== 'app' && stageOf(row) !== ''
      && !observedOnly(row) && Number.isFinite(instantOf(row));
  };
  const storedIds = new Set(stored.map(identity));
  const listed = new Set([...events.map(identity), ...matched.values()]);
  const scans = events.filter((scan) => own(scan) && !storedIds.has(identity(scan)) && !matched.has(identity(scan)));
  const rows = stored.filter((row) => own(row) && !listed.has(identity(row)));
  const sameStep = (scan: JsonObject, row: JsonObject) => sourceOf(identity(scan)) === sourceOf(identity(row)) && codesAgree(scan, row)
    && (stageOf(scan) === stageOf(row) || stageless(row) || (providerCode(scan) !== '' && providerCode(scan) === providerCode(row)));
  const alike = (scan: JsonObject, row: JsonObject) => !dayAlone(scan) && !dayAlone(row)
    && instantOf(scan) === instantOf(row) && sameStep(scan, row);
  const pair = (matches: (scan: JsonObject, row: JsonObject) => boolean) => {
    const taken = new Set(reworded.values());
    const left = scans.filter((scan) => !reworded.has(identity(scan)));
    for (const scan of left) {
      const matching = rows.filter((row) => !taken.has(identity(row)) && matches(scan, row));
      if (matching.length !== 1) continue;
      const row = matching[0]!;
      if (left.filter((other) => matches(other, row)).length !== 1) continue;
      reworded.set(identity(scan), identity(row));
    }
  };
  pair(alike);
  pair((scan, row) => alike(scan, row) && wordingOf(scan) !== '' && wordingOf(scan) === wordingOf(row));
  pair((scan, row) => dayOf(scan) === dayOf(row) && (dayAlone(scan) || instantOf(scan) === instantOf(row))
    && sameStep(scan, row) && addsToWording(wordingOf(scan), wordingOf(row)));
  return reworded;
}

/** Whether a wording is another one with more after its last word: "Delivered (Front porch)" for "Delivered". */
function addsToWording(longer: string, shorter: string): boolean {
  return shorter !== '' && longer.startsWith(shorter) && /^[^\p{L}\p{N}]+[\p{L}\p{N}]/u.test(longer.slice(shorter.length));
}

/**
 * Keeps one row per scan when a carrier and a universal provider report it.
 *
 * Only scans whose own identity is not stored are matched, against stored rows
 * that no event of this batch carries and `reused` has not taken, never the
 * app's own rows, and never a scan the sync observed without a provider time.
 * A row matches a scan at the exact same instant when it is the only row there
 * with the same wording, or the only row there at all, with a stage that
 * agrees (La Poste's French scan and a provider's unclassified English copy),
 * and the scan the only new scan there, unless the scan is dated to a whole
 * minute or second that holds other rows later in it, any of which it may
 * stand for (HayPost's relay of a Russian Post dispatch to the minute, beside
 * Russian Post's two scans of that minute). With no row at that instant, a row at
 * an instant no scan of the batch shows matches when one of the two is dated
 * to the second or minute the other falls in (UPS to the second, a provider to
 * the minute): with the same wording, or else alone in other wording when a
 * provider's copy and a carrier's scan meet, one to the minute and the other
 * to the second, or both in one second, one of them to the whole second, in
 * any stage and from no conflicting place (FedEx's own wording of a scan a
 * provider copied, 17TRACK's seconds on Shiprocket's minutes, a provider's
 * whole second of CTT Express's milliseconds); a universal row that names no
 * provider is a carrier's there for a provider's copy (FedEx's scans a
 * universal lookup gave in FedEx's codes). The `relaying` carrier, the one
 * a parcel was handed over from, retells the next one's scans to the minute,
 * as India Post does La Poste's, or in the same second, so neither its scan to
 * the minute nor one in the copy's second meets a copy to the second. A scan
 * or row dated by its day alone has no clock, so it meets no other there: a
 * copy of it matches at its own instant (FedEx's pickup of the day dated a
 * second after 17TRACK's label of that minute is no copy of the label). Two
 * scans both dated by their day alone match by that day instead, whatever
 * instant Peek gave each, in the same words or as the only scan either source
 * tells of a step a day sees once, a delivery and not the round before it
 * (`sameOfDay`). Of
 * several rows in other wording there, the one whose wording opens with every
 * word of the scan's, or the scan's with every word of its, is the match
 * (one dates two Chronopost scans to one minute, and adds the reason
 * after "Colis retardé durant l'acheminement"). When none does, as many new
 * scans of one source (and provider) as such rows pair with them from the
 * oldest, if each pair's stages agree (the English copies of two
 * Austrian Post scans of one minute). Failing that, a provider's copy matches
 * another provider's row in the same wording, in a stage that agrees and from
 * no conflicting place, one of them a whole minute and the other less than a
 * minute before it (17TRACK dated a delivery to the minute after the second
 * Ship24 gave), one to one. Failing that, the same wording matches a
 * whole number of quarter hours up to 14 h away: the same scan read in the
 * wrong zone, a copy compared to the minute of a carrier's scan in whole
 * minutes (17TRACK's seconds on USPS's minute). Wording followed by its place after a comma is the same
 * wording in each of these (a provider's USPS label, 17TRACK's bare one). Failing that, a carrier's row for a universal scan, or a
 * universal row for a carrier's scan, at least an hour away matches in any
 * wording when the stages agree and the time has seconds other than zero: a provider whose clock is
 * off by a zone's offset from UTC. Times to the minute fall whole quarter
 * hours apart too often by chance, and carriers stamp some scans 15 or 30
 * minutes after another to the second (Swiss Post sorts a parcel a quarter
 * hour after customs clear it). Across a zone's offset, two places that share
 * no word, countries aside, are two scans. Failing all that, a carrier's scan
 * matches a provider's copy that shows its wall clock, to the minute, under
 * another offset, in any wording, with stages and codes that agree, when the
 * copy's wording opens alike or its provider reads two of the parcel's
 * carrier scans that way (`readsWallClock`). A row that two scans match is
 * ambiguous and stays unmatched.
 *
 * A carrier's scan takes over the universal row it matches, unless the row is a provider's copy in the scan's minute,
 * second or instant that names the town the scan does not, in its stage (`fullerCopy`): the copy keeps its row, and
 * the scan is left out, unless the page would leave that copy out beside another of
 * the carrier's scans (`copiesAmong`). A universal scan that matches any row is left out, unless it states the offset of a carrier's
 * row whose zone the scraper deduced, at the row's wall clock: it takes the row
 * over, and the carrier's scan keeps that offset (`withStatedClocks`). A universal scan whose own identity
 * is stored at another instant is left out too: a carrier's scan has taken that row over and corrected
 * its time. So is one whose own row a carrier's scan took over at its instant in other words or at
 * another place, so the row keeps the carrier's words instead of switching with each source that
 * answers (a relay's copies of FedEx's scans while FedEx's own lookup is challenged).
 *
 * At each instant of the batch's classified carrier scans, every other
 * universal row from no conflicting place copies one of them, in whatever
 * stage it reads it: a provider that reads a scan twice (one of Speedaf's in two
 * rows), two providers that each copied it (InPost), or one that reads it as
 * another stage (17TRACK's exception for UPS's out for delivery). A scan
 * that matched no row takes one over, in its own stage when one is, and the
 * others are absorbed. Which of several scans at the instant takes which copy
 * does not matter, as the scan rewrites the row; the carrier's own scans there
 * stay apart (FedEx's departure and "On the way"). A universal scan that copies
 * a row a carrier holds at its instant, by its prefix or because the row names
 * no provider, is left out, so an absorbed copy does not come back with the
 * provider's next answer. Of several such rows it repeats the one whose wording
 * opens alike, when one alone does, else the first. A universal scan to the
 * whole second repeats the one row a carrier holds in that second, neither of
 * them dated by its day alone, unless the row is an earlier carrier's relay
 * (Ship24 copies a CTT Express scan twice, in CTT Express's words and in CTT
 * Portugal's, without the milliseconds). A provider that copies the one scan a
 * carrier holds or answers at an instant, with none of the carrier's later in
 * the whole minute or second the instant may be, by any of these rules, tells it
 * again in its other scans or rows of that instant in a stage that agrees,
 * from any place and in any words: they are left out or absorbed too (Ship24
 * gives a Poste Italiane scan in Poste Italiane's words and again in capitals
 * at the province's main town).
 *
 * A provider's scan that matched nothing repeats another provider's row at the
 * shift most of its scans show from that provider's rows, in whole quarter
 * hours up to 14 h, in any wording, with stages that agree and places that do
 * not conflict: two instants at least, more than any other shift and more than
 * meet a row at their own instant (17TRACK's copies of a Dutch post's scans,
 * its summer time read as London's). It is left out and the shift flagged.
 * Scans dated by their day alone or at a whole hour do not count.
 *
 * A row that only the scan's universal provider has written follows that
 * provider's clock instead (a scraper fix that reads its scans in another
 * zone), but for a scan dated past when the row was first stored, which is
 * the provider's next scan (`pastFirstStored`), and the stage a fix now reads in a scan the row holds unclassified,
 * at the row's instant from no conflicting place: the scan takes the row over. A scan whose own row it is moves the row to the scan's instant,
 * unless another row matches the scan by the rules above: that row holds the
 * scan already, so the scan is left out and its row on the old clock goes. So
 * does such a row the fix gave another identity, when the provider's answer no
 * longer shows its instant, shows an older scan, and shows the scan a zone
 * shift away where another row holds it. A scan that matches such a
 * row across an offset, not just within a minute, takes it over as a carrier's
 * scan would.
 *
 * A row only a universal provider wrote, a whole number of hours from a
 * carrier's own row, up to 14 h, in the same wording and place, with stages
 * and provider codes that agree, is a copy an earlier release read on the
 * wrong clock: it is absorbed, and a universal scan that matches a stored
 * carrier row that way is left out. A copy in whole minutes is compared to
 * the carrier's minute. So is one, in any wording or stage, at the carrier
 * row's place by the shift in whole quarter hours that most of the
 * provider's copies of the parcel show, two at least. Failing both, so is one
 * on a carrier row's wall clock under another offset by the rule above. A
 * row at the copy's own minute and place, the carrier's or one written before
 * rows named their provider, the provider's reading at the carrier row's
 * minute, a scan that takes the row over or repeats it, or a second copy of
 * the carrier row from the provider keeps it.
 */
export function sharedScans(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  reused: ReadonlyMap<string, string> = new Map(),
  relaying: string | null = null,
  heldClocks: ReadonlyMap<string, string> = new Map(),
): SharedScans {
  const shared: SharedScans = { reused: new Map(), skipped: new Map(), shifted: new Set(), absorbed: new Set() };
  if (stored.length === 0) return shared;
  const storedById = new Map(stored.map((row) => [identity(row), row] as const));
  const taken = new Set([...events.map(identity), ...reused.values()]);
  const rows = stored.filter((row) => {
    const source = sourceOf(identity(row));
    return source !== '' && source !== 'app' && !taken.has(identity(row)) && !observedOnly(row)
      && Number.isFinite(instantOf(row));
  });
  const pending: JsonObject[] = [];
  // Universal scans whose own row, which only their provider wrote, stands at another instant.
  const moving: JsonObject[] = [];
  for (const event of events) {
    const id = identity(event);
    const source = sourceOf(id);
    if (source === '' || source === 'app' || reused.has(id) || observedOnly(event) || !Number.isFinite(instantOf(event))) continue;
    const own = storedById.get(id);
    if (!own) pending.push(event);
    else if (source === UNIVERSAL && instantOf(own) !== instantOf(event)) {
      if (followsClock(own, event)) moving.push(event);
      else shared.skipped.set(id, id);
      if (!sameTruncated(instantOf(own), instantOf(event)) && !dayAlone(own) && !dayAlone(event)) shared.shifted.add(id);
    } else if (source === UNIVERSAL && heldByCarrier(own) && (wordingOf(own) !== wordingOf(event) || placeOf(own) !== placeOf(event))) {
      shared.skipped.set(id, id);
    }
  }
  const newAt = new Map<number, number>();
  for (const event of pending) newAt.set(instantOf(event), (newAt.get(instantOf(event)) ?? 0) + 1);
  const occupied = new Set(rows.map(instantOf));
  // The scans each source tells of a day by that day alone, each once under the row that holds it.
  const daysTold = new Map<string, JsonObject[]>();
  const toldThatDay = (row: JsonObject) => [sourceOf(identity(row)), providerOf(row), dayOf(row)].join('\n');
  for (const row of new Map([...stored, ...events].filter((row) => dayAlone(row) && !observedOnly(row))
    .map((row) => [reused.get(identity(row)) ?? identity(row), row] as const)).values()) {
    daysTold.set(toldThatDay(row), [...daysTold.get(toldThatDay(row)) ?? [], row]);
  }
  const onlyOfDay = (row: JsonObject) => daysTold.get(toldThatDay(row))?.filter((told) => stageOf(told) === stageOf(row)).length === 1;
  const bothByDay = (scan: JsonObject, row: JsonObject) => dayAlone(scan) && dayAlone(row) && !sameSource(scan, row);
  /**
   * Whether two sources tell one scan of a day, each by that day alone, wherever the day starts on their clocks and
   * whatever order Peek gave it there: from no conflicting place, in the same words, or as the only scan either tells of
   * a step a day sees once. In other words, two "in transit" of a day can be two scans.
   */
  const sameOfDay = (scan: JsonObject, row: JsonObject) => bothByDay(scan, row) && dayOf(scan) === dayOf(row) && stageOf(scan) !== ''
    && !placesApart(scan, row) && (sameWords(scan, row)
      || (ONCE_A_DAY.has(stageOf(scan)) && stageOf(row) === stageOf(scan) && onlyOfDay(scan) && onlyOfDay(row)));
  const copies = (scan: JsonObject, row: JsonObject) => copiesAtInstant(scan, row) || sameOfDay(scan, row);
  // A row the batch shows at its own instant is that scan's, not a shifted copy's.
  const shown = new Set(events.map(instantOf));
  // A provider's copy on a carrier scan's wall clock under another offset, from a provider that reads two of the
  // parcel's carrier scans that way, or in wording that opens alike.
  const carrierHeld = [...new Map([...stored, ...events].filter((row) => !['', 'app', UNIVERSAL].includes(sourceOf(identity(row)))
    && !observedOnly(row)).map((row) => [identity(row), row] as const)).values()];
  const readers = wallClockReaders([...rows, ...events].filter((row) => sourceOf(identity(row)) === UNIVERSAL && providerOf(row) !== ''
    && !observedOnly(row)), carrierHeld);
  const readsClock = (copy: JsonObject, scan: JsonObject) => providerOf(copy) !== '' && readsWallClock(copy, scan)
    && (readers.has(providerOf(copy)) || opensAlike(copy, scan));
  /**
   * The rows another source wrote in a scan's minute that may hold it in other wording, and any stage: a
   * provider's copy and a carrier's scan, one of them to the minute, or both in one second (a provider's whole
   * second of CTT Express's milliseconds), with no row at the scan's own instant. A universal row that names
   * no provider is a carrier's for a provider's copy (FedEx's scans a universal lookup gave in FedEx's codes). An
   * earlier carrier's relay of a delivery scan (India Post's to the minute, Nova Poshta's) is no such pair.
   */
  const rowsByMinute = new Map<number, JsonObject[]>();
  for (const row of rows) {
    const minute = Math.floor(instantOf(row) / MINUTE_MS);
    const bucket = rowsByMinute.get(minute);
    if (bucket) bucket.push(row);
    else rowsByMinute.set(minute, [row]);
  }
  const restagedOf = (event: JsonObject): JsonObject[] => {
    const universal = sourceOf(identity(event)) === UNIVERSAL;
    const at = instantOf(event);
    if (stageOf(event) === '' || occupied.has(at) || dayAlone(event)) return [];
    const sameMinute = rowsByMinute.get(Math.floor(at / MINUTE_MS)) ?? [];
    return sameMinute.filter((row) => {
      if ((universal ? !heldByCarrier(row) : sourceOf(identity(row)) !== UNIVERSAL) || dayAlone(row) || !sameTruncated(at, instantOf(row))
        || shown.has(instantOf(row)) || placesApart(event, row)) return false;
      const [copy, own] = universal ? [event, row] : [row, event];
      const second = (at: number) => Math.floor(at / 1_000);
      return instantOf(copy) % MINUTE_MS === 0 || (sourceOf(identity(own)) !== relaying
        && (instantOf(own) % MINUTE_MS === 0 || second(instantOf(copy)) === second(instantOf(own))));
    });
  };
  /**
   * Of several such rows in none of the scans' words, the one in the scan's place when the new scans of its
   * source (and provider) that the same rows could hold are as many, both taken from the oldest, and the stages
   * of each pair agree: the English copies of two Austrian Post scans of one minute, dated to that minute.
   */
  const candidatesByEvent = new Map(pending.map(event => [event, restagedOf(event)]));
  const peersByGroup = new Map<string, JsonObject[]>();
  const groupByEvent = new Map<JsonObject, string>();
  for (const [event, candidates] of candidatesByEvent) {
    if (candidates.length < 2) continue;
    const key = JSON.stringify([sourceOf(identity(event)), providerOf(event), candidates.map(identity)]);
    groupByEvent.set(event, key);
    const peers = peersByGroup.get(key);
    if (peers) peers.push(event);
    else peersByGroup.set(key, [event]);
  }
  const inOrder = (event: JsonObject, candidates: readonly JsonObject[]): JsonObject | undefined => {
    const key = groupByEvent.get(event);
    const peers = key === undefined ? undefined : peersByGroup.get(key);
    if (!peers || peers.length !== candidates.length || peers.some((scan) => candidates.some((row) => (
      sameWording(wordingOf(scan), wordingOf(row)) || opensAlike(scan, row))))) return undefined;
    const tie = (row: JsonObject) => tieOrder(row.tie_order ?? (isRecord(row.raw_data) ? row.raw_data.tie_order : undefined));
    const oldestFirst = (list: readonly JsonObject[]) => [...list].sort((left, right) => instantOf(left) - instantOf(right)
      || EVENT_STAGE_ORDER.indexOf(stageOf(left)) - EVENT_STAGE_ORDER.indexOf(stageOf(right))
      || tie(left) - tie(right) || identity(left).localeCompare(identity(right)));
    const [scans, ordered] = [oldestFirst(peers), oldestFirst(candidates)];
    return scans.every((scan, index) => stagesAgree(stageOf(scan), stageOf(ordered[index]!))) ? ordered[scans.indexOf(event)] : undefined;
  };
  /** The row a scan repeats; `alone` when no other new scan stands at its instant. */
  const matchOf = (event: JsonObject, alone: boolean): JsonObject | undefined => {
    const universal = sourceOf(identity(event)) === UNIVERSAL;
    const at = instantOf(event);
    const eligible = universal ? rows : rows.filter((row) => sourceOf(identity(row)) === UNIVERSAL);
    // Two scans dated by their day alone share the start of that day by chance, unless they tell one step.
    const exact = eligible.filter((row) => instantOf(row) === at
      ? !bothByDay(event, row) || sameWords(event, row) || stagesAgree(stageOf(row), stageOf(event)) : sameOfDay(event, row));
    const worded = exact.filter((row) => sameWords(row, event));
    const truncated = occupied.has(at) || dayAlone(event) ? []
      : eligible.filter((row) => !dayAlone(row) && sameTruncated(at, instantOf(row)) && !shown.has(instantOf(row)));
    const minuted = truncated.filter((row) => sameWords(row, event));
    const restaged = candidatesByEvent.get(event) ?? restagedOf(event);
    // Another provider's row of the scan less than a minute before or after a copy, one of them at the whole minute.
    const rounded = !universal || providerOf(event) === '' || occupied.has(at) || dayAlone(event) ? []
      : rows.filter((row) => sourceOf(identity(row)) === UNIVERSAL && ![providerOf(event), ''].includes(providerOf(row))
        && !dayAlone(row) && nextMinute(at, instantOf(row)) && !shown.has(instantOf(row)) && sameWords(row, event)
        && stagesAgree(stageOf(row), stageOf(event)) && !placesApart(event, row));
    // A scan of the provider's own row dated past when the row was first stored is its next scan, not the row on a
    // corrected clock: one provider lists only FedEx's latest "On the way", 13 h after the one it replaced. So is a
    // carrier's scan past when a provider's copy was stored, unless one shows the other's wall clock under another
    // offset (USPS's label, read on UTC or on Pacific time): no provider copies a scan before it happens.
    const apart = occupied.has(at) ? [] : eligible.filter((row) => !shown.has(instantOf(row)) && !placesApart(event, row)
      && !(pastFirstStored(event, row) && (followsClock(row, event) || (!universal && !misreadOffset(row, event)))));
    const zoned = apart.filter((row) => zoneApart(at, instantOf(row)));
    const paired = (row: JsonObject) => (sourceOf(identity(row)) === UNIVERSAL) !== universal;
    const shifted = apart.filter((row) => sameWords(row, event) && (zoneApart(at, instantOf(row))
      || (paired(row) && (universal ? minuteApart(at, instantOf(row)) : minuteApart(instantOf(row), at)))));
    const reclocked = Math.floor(at / 1_000) % 60 === 0 || dayAlone(event) ? [] : zoned.filter((row) => (
      !dayAlone(row) && (sourceOf(identity(row)) === UNIVERSAL) !== universal && Math.abs(at - instantOf(row)) >= HOUR_MS
      && stagesAgree(stageOf(row), stageOf(event))
    ));
    const clocked = universal ? [] : apart.filter((row) => readsClock(row, event));
    const staged = exact.length === 1 && stageOf(event) !== '' && stagesAgree(stageOf(exact[0]!), stageOf(event))
      && (instantOf(exact[0]!) !== at || (alone && !eligible.some((row) => laterIn(at, row))));
    return worded.length === 1 ? worded[0]
      : worded.length === 0 && staged ? exact[0]
        : minuted.length > 0 ? (minuted.length === 1 ? minuted[0] : undefined)
          : restaged.length > 0 ? (restaged.length === 1 ? restaged[0] : openingAlike(event, restaged) ?? inOrder(event, restaged))
            : rounded.length > 0 ? (rounded.length === 1 ? rounded[0] : undefined)
            : shifted.length === 1 ? shifted[0]
              : shifted.length === 0 && reclocked.length === 1 ? reclocked[0]
                : shifted.length + reclocked.length === 0 && clocked.length === 1 ? clocked[0] : undefined;
  };
  const picks = new Map<string, JsonObject[]>();
  for (const event of pending) {
    const match = matchOf(event, newAt.get(instantOf(event)) === 1);
    if (match) picks.set(identity(match), [...(picks.get(identity(match)) ?? []), event]);
  }
  for (const [rowId, scans] of picks) {
    if (scans.length !== 1) continue;
    const scan = scans[0]!;
    const id = identity(scan);
    const row = storedById.get(rowId)!;
    const offset = !bothByDay(scan, row) && instantOf(scan) !== instantOf(row) && !sameTruncated(instantOf(scan), instantOf(row))
      && !nextMinute(instantOf(scan), instantOf(row));
    // Either way round: a copy that states the offset of the carrier's scan it meets, or the scan of a stored copy's.
    const restated = offset && (sourceOf(id) === UNIVERSAL ? restates(scan, row) : sourceOf(rowId) === UNIVERSAL && restates(row, scan));
    // The provider's own row of a scan it gave in words no release classified then, which a fix now reads as a stage
    // (a relayed Russian Post delivery): the row takes it rather than staying pending beside the parcel's stage.
    const classified = instantOf(scan) === instantOf(row) && followsClock(row, scan) && stageOf(row) === 'pending'
      && !['', 'pending'].includes(stageOf(scan)) && !placesApart(scan, row);
    // A carrier's scan takes the provider's copy over, on its own clock, unless the copy in its minute or second tells more.
    const fuller = !offset && fullerCopy(row, scan);
    if (!fuller && (sourceOf(id) !== UNIVERSAL || (offset && followsClock(row, scan)) || restated || classified)) shared.reused.set(id, rowId);
    else shared.skipped.set(id, rowId);
    if (offset && !restated && !dayAlone(row) && !dayAlone(scan)) shared.shifted.add(id);
  }
  // Each copy at a carrier's instant goes: a scan that matched no row takes one over, and the others are absorbed.
  const kept = new Set([...shared.reused.values(), ...shared.skipped.values()]);
  const waiting = new Set(pending.map(identity));
  const carrierScans = events.filter((event) => !['', 'app', UNIVERSAL].includes(sourceOf(identity(event))) && !observedOnly(event));
  const carrierDays = new Map<string, JsonObject[]>();
  for (const scan of carrierScans.filter(dayAlone)) carrierDays.set(dayOf(scan)!, [...carrierDays.get(dayOf(scan)!) ?? [], scan]);
  const copyRows = rows.filter((row) => sourceOf(identity(row)) === UNIVERSAL && !kept.has(identity(row)));
  for (const [at, scans] of copyRows.length ? [...byInstant(carrierScans.filter((scan) => !dayAlone(scan))), ...carrierDays] : []) {
    const copied = copyRows.filter((row) => scans.some((scan) => copies(scan, row)));
    for (const scan of scans) {
      const id = identity(scan);
      if (!waiting.has(id) || shared.reused.has(id) || shared.skipped.has(id)) continue;
      const fit = copied.filter((row) => copies(scan, row));
      const row = fit.find((candidate) => stageOf(candidate) === stageOf(scan)) ?? fit[0];
      if (!row) continue;
      if (fullerCopy(row, scan)) shared.skipped.set(id, identity(row));
      else shared.reused.set(id, identity(row));
      copied.splice(copied.indexOf(row), 1);
    }
    // The provider of a copy of the one scan a carrier gives and holds at the instant tells it again in its other rows
    // there in a stage that agrees, from any place and in any words.
    const [only] = scans;
    const there = copyRows.filter((row) => instantOf(row) === at);
    if (typeof at === 'number' && there.length && scans.length === 1 && only && stageOf(only) !== '' && ![...stored, ...events].some((row) => (
      heldByCarrier(row) && !observedOnly(row) && ((instantOf(row) === at && identity(row) !== identity(only)) || laterIn(at, row))))) {
      const taken = storedById.get(shared.reused.get(identity(only)) ?? shared.skipped.get(identity(only)) ?? reused.get(identity(only)) ?? '');
      const told = [...copied, ...(taken && instantOf(taken) === at ? [taken] : [])];
      const providers = new Set(told.map(providerOf).filter(Boolean));
      copied.push(...there.filter((row) => (
        !told.includes(row) && providers.has(providerOf(row)) && stagesAgree(stageOf(row), stageOf(only))
      )));
    }
    // Where a copy's row alone stands for the scan, no carrier's row would meet a copy in another stage when its provider
    // tells it again, and it would come back as news: it stays.
    const bare = scans.every((scan) => {
      const copy = storedById.get(shared.skipped.get(identity(scan)) ?? '');
      return copy !== undefined && !heldByCarrier(copy);
    });
    for (const row of copied) {
      if (!bare || scans.some((scan) => stagesAgree(stageOf(row), stageOf(scan)))) shared.absorbed.add(identity(row));
    }
  }
  // The timeline leaves a provider's copy out beside a carrier's scan it seems to repeat (`copiesAmong`), and a bare scan
  // told by such a copy with it. That scan takes the copy's row over instead, which may hide another copy in turn.
  let told = events.filter((event) => shared.skipped.has(identity(event)) && sourceOf(identity(event)) !== UNIVERSAL);
  while (told.length) {
    const left = new Map(stored.filter((row) => !shared.absorbed.has(identity(row))).map((row) => [identity(row), row]));
    const saved = events.filter((event) => sourceOf(identity(event)) !== UNIVERSAL && !shared.skipped.has(identity(event)));
    const taking = new Map([...reused, ...shared.reused]);
    const timed = withHeldClocks(saved, stored, taking, heldPastFirstStored(saved, stored, taking, heldClocks));
    for (const row of withIdentities(timed, taking, stored)) left.set(identity(row), row);
    const times = events.map(instantOf).filter(Number.isFinite);
    const held = [...left].flatMap(([id, row]) => (sourceOf(id) === UNIVERSAL && heldByCarrier(row) ? [id] : []));
    const hidden = copiesAmong([...left].map(([id, row]) => ({ ...row, id })), { from: Math.min(...times), to: Math.max(...times), held: new Set(held) });
    const unseen = told.filter((event) => hidden.has(shared.skipped.get(identity(event))!));
    if (!unseen.length) break;
    for (const event of unseen) {
      shared.reused.set(identity(event), shared.skipped.get(identity(event))!);
      shared.skipped.delete(identity(event));
    }
    told = told.filter((event) => !unseen.includes(event));
  }
  // A copy of a scan a carrier holds stays out, so the copies it absorbed do not come back.
  const held = stored.filter((row) => heldByCarrier(row) && !observedOnly(row));
  // A copy to the whole second repeats the one row a carrier holds in that second (Ship24 tells a CTT Express scan in
  // its words and in CTT Portugal's, both without the milliseconds): two such copies meet the row, which the one-to-one
  // match above gives to neither. An earlier carrier's relay in the second is no such row.
  const heldInSecond = (event: JsonObject) => {
    const at = instantOf(event);
    const rows = at % 1_000 === 0 && !dayAlone(event)
      ? held.filter((row) => !dayAlone(row) && Math.floor(instantOf(row) / 1_000) * 1_000 === at) : [];
    const row = rows.length === 1 ? rows[0]! : undefined;
    return row && stageOf(event) !== '' && sourceOf(identity(row)) !== relaying && !placesApart(event, row) ? row : undefined;
  };
  const heldCopy = (event: JsonObject) => {
    const twins = held.filter((row) => copies(event, row));
    return twins.length > 1 ? openingAlike(event, twins) ?? twins[0] : twins[0] ?? heldInSecond(event);
  };
  for (const event of pending) {
    const id = identity(event);
    if (sourceOf(id) !== UNIVERSAL || shared.skipped.has(id) || shared.reused.has(id)) continue;
    const twin = heldCopy(event);
    if (twin) shared.skipped.set(id, identity(twin));
  }
  // A provider that copies the one scan a carrier holds at an instant tells it again in its other scans there in a
  // stage that agrees, from any place and in any words: Ship24 gives a Poste Italiane scan in Poste Italiane's words
  // and again in capitals at the province's main town.
  const copiedBy = (event: JsonObject, rowId: string) => events.some((other) => (
    other !== event && sourceOf(identity(other)) === UNIVERSAL && providerOf(other) !== '' && providerOf(other) === providerOf(event)
    && instantOf(other) === instantOf(event) && (shared.skipped.get(identity(other)) === rowId || identity(other) === rowId)
  ));
  for (const event of pending) {
    const id = identity(event);
    if (sourceOf(id) !== UNIVERSAL || shared.skipped.has(id) || shared.reused.has(id) || stageOf(event) === '' || dayAlone(event)) continue;
    const there = held.filter((row) => instantOf(row) === instantOf(event));
    const row = there.length === 1 && ![...held, ...events].some((other) => heldByCarrier(other) && !observedOnly(other)
      && laterIn(instantOf(event), other)) ? there[0]! : undefined;
    if (row && stagesAgree(stageOf(row), stageOf(event)) && copiedBy(event, identity(row))) shared.skipped.set(id, identity(row));
  }
  // A provider's copy to the whole minute of the one scan a carrier holds or answers in that minute, in a stage that
  // agrees, from no conflicting place and with no row at the copy's own instant, repeats that scan when no other copy
  // of the provider's meets it: a "Departed country of origin" of 23:11 beside Royal Mail's "Item Leaving the
  // UK" of 23:11:14 in the check that answered both, where the batch shows the carrier's row and so pairs it with no
  // copy above. An earlier carrier's relay is no such scan.
  const minuteScans = [...new Map([...held, ...events.filter((event) => heldByCarrier(event) && !observedOnly(event))]
    .filter((row) => !dayAlone(row) && Number.isFinite(instantOf(row)) && sourceOf(identity(row)) !== relaying)
    .map((row) => [identity(row), row] as const)).values()];
  const minuteCopies = new Map<string, string[]>();
  for (const event of pending) {
    const id = identity(event);
    const at = instantOf(event);
    if (sourceOf(id) !== UNIVERSAL || providerOf(event) === '' || shared.skipped.has(id) || shared.reused.has(id)
      || stageOf(event) === '' || at % MINUTE_MS !== 0 || dayAlone(event) || occupied.has(at)) continue;
    const inMinute = minuteScans.filter((row) => Math.floor(instantOf(row) / MINUTE_MS) * MINUTE_MS === at);
    const scan = inMinute.length === 1 ? inMinute[0]! : undefined;
    if (!scan || instantOf(scan) === at || !stagesAgree(stageOf(event), stageOf(scan)) || placesApart(event, scan)) continue;
    const scanId = shared.reused.get(identity(scan)) ?? reused.get(identity(scan)) ?? identity(scan);
    minuteCopies.set(scanId, [...minuteCopies.get(scanId) ?? [], id]);
  }
  for (const [scanId, ids] of minuteCopies) if (ids.length === 1) shared.skipped.set(ids[0]!, scanId);
  // A provider's scan that matched nothing, at the shift most of its scans show from another provider's
  // rows (`providerShift`), repeats the row there: the row holds the scan, and the shift is flagged.
  const unmatched = pending.filter((event) => sourceOf(identity(event)) === UNIVERSAL && providerOf(event) !== ''
    && !shared.skipped.has(identity(event)) && !shared.reused.has(identity(event)) && minuteClock(event));
  const providerRows = rows.filter((row) => sourceOf(identity(row)) === UNIVERSAL && providerOf(row) !== '' && minuteClock(row));
  for (const provider of new Set(unmatched.map(providerOf))) {
    const scans = events.filter((event) => sourceOf(identity(event)) === UNIVERSAL && providerOf(event) === provider
      && !observedOnly(event) && Number.isFinite(instantOf(event)) && minuteClock(event));
    for (const other of new Set(providerRows.map(providerOf))) {
      const theirs = providerRows.filter((row) => providerOf(row) === other);
      const clock = other === provider ? null : providerShift(scans, theirs);
      if (!clock) continue;
      for (const event of unmatched) {
        const id = identity(event);
        if (providerOf(event) !== provider || shared.skipped.has(id)) continue;
        const shifts = shiftsAt(clock, instantOf(event));
        const twins = theirs.filter((row) => alike(event, row) && shifts.includes(zoneShift(instantOf(event), instantOf(row))));
        const twin = twins.length > 1 ? openingAlike(event, twins) ?? twins[0] : twins[0];
        if (!twin) continue;
        shared.skipped.set(id, identity(twin));
        shared.shifted.add(id);
      }
    }
  }
  // Moving its own row beside another row that holds the scan would store the scan twice:
  // the scan stays out, and its own row, on the clock the fix corrected, goes.
  for (const event of moving) {
    const id = identity(event);
    if (matchOf(event, !newAt.has(instantOf(event))) || heldCopy(event)) {
      shared.skipped.set(id, id);
      shared.absorbed.add(id);
    } else shared.reused.set(id, id);
  }
  // A fix can change the time a scan's identity hashes too. A row its provider alone wrote,
  // at an instant the provider's answer no longer shows though another of its scans is older,
  // is the stale copy of a scan the answer shows a zone shift away, once another row holds it.
  // A scan past when the row was first stored is a later one (`pastFirstStored`): the provider's
  // next scan in the same words, which replaced the row's in an answer listing only the newest.
  const holders = new Map<string, string>();
  for (const event of events) {
    const id = identity(event);
    const holder = shared.reused.get(id) ?? shared.skipped.get(id) ?? (storedById.has(id) ? id : undefined);
    if (holder) holders.set(id, holder);
  }
  const claimed = new Set([...holders.values(), ...shared.absorbed]);
  for (const row of rows) {
    const id = identity(row);
    if (sourceOf(id) !== UNIVERSAL || providerOf(row) === '' || claimed.has(id) || shown.has(instantOf(row))) continue;
    const answer = events.filter((event) => followsClock(row, event));
    const copy = answer.find((event) => holders.has(identity(event)) && zoneApart(instantOf(event), instantOf(row))
      && sameWording(wordingOf(event), wordingOf(row)) && !placesApart(event, row) && !pastFirstStored(event, row));
    if (copy && answer.some((event) => event !== copy && instantOf(event) < instantOf(row))) shared.absorbed.add(id);
  }
  // A provider's copy of a carrier's row stored before a fix read the provider's clock right goes,
  // and the provider's copies at that time stay out: one a whole number of hours away in the same
  // wording and place (a copy of UPS's customs scan, 11 h late), or one at the shift in
  // whole quarter hours that most of the provider's copies of the parcel show, two at least, in
  // any wording or stage at the carrier row's place (17TRACK's copies of Shiprocket's scans, India's
  // clock read as US Eastern). Failing both, one on a carrier row's wall clock under another offset
  // (`readsClock`). A row at the copy's own minute and place, the provider's reading at
  // the carrier row's minute, or a second copy of the row from the provider makes it another scan.
  // A universal scan is matched with stored rows alone.
  const carrierRows = stored.filter((row) => !taken.has(identity(row)) && heldByCarrier(row) && !observedOnly(row)
    && Number.isFinite(instantOf(row)));
  const batchScans = events.filter((event) => heldByCarrier(event) && !observedOnly(event) && Number.isFinite(instantOf(event)));
  const minute = (at: number) => Math.floor(at / MINUTE_MS);
  const own = (row: JsonObject) => sourceOf(identity(row)) !== UNIVERSAL;
  const sameScan = (copy: JsonObject, row: JsonObject) => wordingOf(copy) !== '' && wordingOf(row) === wordingOf(copy)
    && placeOf(row) === placeOf(copy) && codesAgree(copy, row) && stagesAgree(stageOf(row), stageOf(copy));
  // Each copy, with the rows it is matched with.
  const candidates = new Map<string, readonly [JsonObject, readonly JsonObject[]]>();
  for (const event of events) {
    const id = identity(event);
    if (sourceOf(id) !== UNIVERSAL || providerOf(event) === '' || reused.has(id) || shared.reused.has(id)
      || shared.skipped.has(id) || observedOnly(event) || !Number.isFinite(instantOf(event))) continue;
    candidates.set(id, [event, carrierRows]);
  }
  // A row another scan takes over or repeats holds that scan.
  const holding = new Set([...shared.reused.values(), ...shared.skipped.values(), ...shared.absorbed]);
  for (const row of rows) {
    const id = identity(row);
    if (sourceOf(id) !== UNIVERSAL || providerOf(row) === '' || holding.has(id) || candidates.has(id)) continue;
    candidates.set(id, [row, [...carrierRows, ...batchScans]]);
  }
  // The shift most of a provider's copies show from carrier rows of the same scan (`learnedShift`), each copy counted
  // once, and the zones the provider can have misread (`misreadZones`). Two shifts make one clock only when a zone it
  // can have misread changed between them, by an hour or by half an hour (Lord Howe Island).
  const shiftsOf = new Map<string, Map<number, Map<string, number>>>();
  const copiesBy = new Map<string, ShiftedCopy[]>();
  for (const [id, [copy, among]] of candidates) {
    const shifts = shiftsOf.get(providerOf(copy)) ?? new Map<number, Map<string, number>>();
    shiftsOf.set(providerOf(copy), shifts);
    for (const row of among) {
      const shift = own(row) && sameScan(copy, row) ? zoneShift(instantOf(copy), instantOf(row)) : 0;
      if (shift === 0 || shifts.get(shift)?.has(id)) continue;
      shifts.set(shift, (shifts.get(shift) ?? new Map<string, number>()).set(id, instantOf(copy)));
      copiesBy.set(providerOf(copy), [...copiesBy.get(providerOf(copy)) ?? [], { at: instantOf(copy), offset: rowOffset(row), shift }]);
    }
  }
  const clocks = new Map<string, { clock: LearnedShift; zones: readonly string[] }>();
  for (const [provider, shifts] of shiftsOf) {
    const copies = copiesBy.get(provider) ?? [];
    const clock = learnedShift(new Map([...shifts].map(([shift, found]) => [shift, [...found.values()]])), 0,
      (paired) => misreadZones(standingOn(paired, copies)).length > 0, [HOUR_MS, HOUR_MS / 2]);
    if (clock) clocks.set(provider, { clock, zones: misreadZones(standingOn(clock, copies)) });
  }
  const carrierRowOf = (copy: JsonObject, among: readonly JsonObject[]): JsonObject | undefined => {
    const learned = clocks.get(providerOf(copy));
    const shifts = learned ? shiftsAt(learned.clock, instantOf(copy)) : [];
    // A copy past the copies the clock was learned from, across a change of a zone the provider can have misread, is
    // on that zone's new offset: the provider read the next scans on it too.
    const zoned = (row: JsonObject) => {
      const offset = rowOffset(row);
      return offset === null ? [] : (learned?.zones ?? []).map((zone) =>
        offset * MINUTE_MS - DateTime.fromMillis(instantOf(copy), { zone }).offset * MINUTE_MS);
    };
    // No shift is none: a row on the misread zone's own offset (TopYou's +08:00 scans beside Ship24's Shanghai
    // reading) is not on the clock at every gap.
    const onClock = (row: JsonObject) => {
      const shift = zoneShift(instantOf(copy), instantOf(row));
      return shift !== 0 && (shifts.includes(shift) || zoned(row).includes(shift));
    };
    // A carrier's scan past when the copy was stored is a later one, not the scan the copy misread.
    const misread = among.filter((row) => own(row) && !(pastFirstStored(row, copy) && !misreadOffset(copy, row)) && (learned === undefined
      ? sameScan(copy, row) && hoursApart(instantOf(copy), instantOf(row))
      : placeOf(row) === placeOf(copy) && codesAgree(copy, row) && onClock(row)));
    // Of several, the one the copy's guessed zone reads it on (`guessedWallClock`).
    const guessed = misread.length > 1 ? misread.filter((row) => guessedWallClock(copy, row)) : [];
    const apart = guessed.length === 1 ? guessed
      : misread.length > 0 ? misread : among.filter((row) => own(row) && readsClock(copy, row));
    if (apart.length !== 1) return undefined;
    const carrier = apart[0]!;
    const at = (row: JsonObject, instant: number) => placeOf(row) === placeOf(copy) && minute(instantOf(row)) === minute(instant);
    return among.some((row) => at(row, instantOf(copy)))
      || events.some((event) => providerOf(event) === providerOf(copy) && at(event, instantOf(carrier))) ? undefined : carrier;
  };
  const stale = new Map<string, JsonObject>();
  for (const [id, [copy, among]] of candidates) {
    const carrier = carrierRowOf(copy, among);
    if (carrier) stale.set(id, carrier);
  }
  const copiesOf = new Map<string, number>();
  const key = (id: string, carrier: JsonObject) => `${identity(carrier)}\n${providerOf(candidates.get(id)![0])}`;
  for (const [id, carrier] of stale) copiesOf.set(key(id, carrier), (copiesOf.get(key(id, carrier)) ?? 0) + 1);
  for (const [id, carrier] of stale) {
    if (copiesOf.get(key(id, carrier)) !== 1) continue;
    if (storedById.has(id)) shared.absorbed.add(id);
    if (events.some((event) => identity(event) === id)) shared.skipped.set(id, storedById.has(identity(carrier)) ? identity(carrier) : id);
  }
  return shared;
}

const BARE_DATES = ['yyyy-MM-dd', 'dd.MM.yyyy', 'dd/MM/yyyy'];
/**
 * The day of a scan the carrier dated without a clock time: a bare date given as its time, or
 * its local time when that is a bare date and its time gives no instant (NACEX's calendar headings).
 */
export function scanDay(scan: JsonObject): string | null {
  return dayGiven(typeof scan.time === 'string' ? scan.time.trim() : '', typeof scan.local_time === 'string' ? scan.local_time : null);
}

const dayGiven = remembered((time: string, localTime: string | null): string | null => {
  const day = time ? BARE_DATES.map((format) => DateTime.fromFormat(time, format)).find((date) => date.isValid) : undefined;
  if (day) return day.toISODate();
  if (eventTimestamp(time)) return null;
  const local = localTime === null ? undefined : DateTime.fromFormat(localTime, 'yyyy-MM-dd');
  return local?.isValid ? local.toISODate() : null;
});

const LOCAL_CLOCK = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2})?$/;
/**
 * The day of a scan the carrier gave a wall clock in no zone (`local_time`) and no instant:
 * YunExpress dates some scans of a history so and the others in full.
 */
export function clockDay(scan: JsonObject): string | null {
  return dayOnClock(timeOf(scan).trim(), localTimeOf(scan));
}

const dayOnClock = remembered((time: string, localTime: string): string | null => {
  if (eventTimestamp(time)) return null;
  const day = LOCAL_CLOCK.exec(localTime)?.[1];
  return day && DateTime.fromISO(day).isValid ? day : null;
});

/**
 * The newest day, up to `today`, a result gives a scan or its summary without an instant: a bare date, or a wall clock
 * in no zone (`scanDay`, `clockDay`). '' without one. A partner that keeps only the day of its scans (Česká pošta,
 * Israel Post, Colis Privé) dates every row so.
 */
export function newestScanDay(result: CarrierResult, today: string): string {
  return [{ time: result.last_update, local_time: (result as JsonObject).last_update_local }, ...(result.events ?? [])]
    .map((row) => scanDay(row as JsonObject) ?? clockDay(row as JsonObject) ?? '')
    .reduce((newest, day) => (day > newest && day <= today ? day : newest), '');
}

/** The wall clock a row kept (`local_time`), with or without the time of day. */
function localTimeOf(row: JsonObject): string {
  const local = row.local_time ?? (isRecord(row.raw_data) ? row.raw_data.local_time : undefined);
  return typeof local === 'string' ? local : '';
}

/** How a carrier's scan on a wall clock in no zone got its offset: `stated` once another source gave it (`withStatedClocks`). */
const STATED = 'stated';

function rawOf(row: JsonObject, key: string): unknown {
  return row[key] ?? (isRecord(row.raw_data) ? row.raw_data[key] : undefined);
}

/**
 * The wall clock and offset the carrier stated for a scan: a provider's copy
 * that kept the carrier's own offset (17TRACK's `carrier_reported` time), or
 * a carrier's scan that took one. 17TRACK marks offsets the copy's reading sets
 * aside too (HYWL's "+00:00", Swiss Post's on the destination post's scans it
 * relays): the offset is the carrier's only when the copy is dated by it.
 */
function statedClock(row: JsonObject): DateTime | null {
  const reported = rawOf(row, 'time_provenance') === 'carrier_reported';
  const time = reported ? rawOf(row, 'provider_time_iso')
    : rawOf(row, 'time_zone_basis') === STATED ? rawOf(row, 'time') : undefined;
  if (typeof time !== 'string' || !NUMERIC_OFFSET.test(time)) return null;
  const clock = DateTime.fromISO(time, { setZone: true });
  return clock.isValid && (!reported || clock.toMillis() === instantOf(row)) ? clock : null;
}

/**
 * The wall clock, to the minute, of a carrier's scan whose zone the scraper deduced (`time_zone_basis`) from anything
 * but the scan's own place. The place's clock is surer than an offset a copy states: 17TRACK gives JS Express's scans at
 * American airports their summer offset in December, and Shouwu's at Amsterdam China's.
 */
function deducedClock(row: JsonObject): string | null {
  const basis = rawOf(row, 'time_zone_basis');
  const local = localTimeOf(row);
  return typeof basis === 'string' && basis !== STATED && basis !== 'place' && LOCAL_CLOCK.test(local) ? local.slice(0, 16) : null;
}

/** A copy that states the offset of a carrier's row whose zone was deduced, at the row's wall clock. */
function restates(copy: JsonObject, row: JsonObject): boolean {
  const clock = statedClock(copy);
  return clock !== null && clock.toFormat(MINUTE_CLOCK) === deducedClock(row);
}

/**
 * A carrier's scan whose zone the scraper deduced for its wall clock, but not
 * from the scan's own place (`deducedClock`), takes the
 * offset the carrier stated elsewhere for that wall clock, to the minute, in
 * the same wording and from no conflicting place: in a provider's copy, stored
 * or in the batch (17TRACK's USPS times, which USPS's own scans lack), or in
 * the scan's row that took it, so the offset outlasts the copy. The scan then
 * says so (`time_zone_basis` `stated`, its `time` at that offset). Stated
 * offsets that disagree leave it as it is.
 */
export function withStatedClocks(events: readonly JsonObject[], stored: readonly JsonObject[]): JsonObject[] {
  const stated = [...stored, ...events].flatMap((row) => {
    const clock = statedClock(row);
    return clock && !observedOnly(row) ? [{ row, clock }] : [];
  });
  if (stated.length === 0) return [...events];
  return events.map((event) => {
    const wall = deducedClock(event);
    if (!wall || ['', 'app', UNIVERSAL].includes(sourceOf(identity(event))) || observedOnly(event)) return event;
    const offsets = new Set(stated.filter(({ row, clock }) => clock.toFormat(MINUTE_CLOCK) === wall
      && sameWording(wordingOf(row), wordingOf(event)) && !placesApart(row, event))
      .map(({ clock }) => clock.offset));
    if (offsets.size !== 1) return event;
    const time = DateTime.fromISO(localTimeOf(event), { zone: FixedOffsetZone.instance([...offsets][0]!) });
    if (time.toMillis() === instantOf(event)) return event;
    const raw: JsonObject = { ...(isRecord(event.raw_data) ? event.raw_data : {}),
      time: time.toISO({ suppressMilliseconds: true }), time_zone_basis: STATED };
    delete raw.time_zone;
    return { ...event, occurred_at: time.toUTC().toISO({ suppressMilliseconds: true }), raw_data: raw };
  });
}

/** Whether a scan's instant can be the wall clock a sighting kept: in the scan's zone or another, up to 14 h away. */
export function showsClock(local: string, instant: number): boolean {
  if (local === '') return true;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(local);
  const wall = Date.parse(day ? `${local}T00:00:00Z` : `${local.slice(0, 19)}Z`);
  if (!Number.isFinite(wall)) return true;
  if (day) return instant >= wall - MAX_ZONE_SHIFT_MS && instant < wall + 24 * HOUR_MS + MAX_ZONE_SHIFT_MS;
  const unit = wall % MINUTE_MS === 0 || instant % MINUTE_MS === 0 ? MINUTE_MS : 1_000;
  const shift = Math.floor(wall / unit) * unit - Math.floor(instant / unit) * unit;
  return shift % QUARTER_HOUR_MS === 0 && Math.abs(shift) <= MAX_ZONE_SHIFT_MS;
}

/** A place without its postcode: each of its parts without the words that hold a digit ("example town, ca 90001" → "example town, ca"). */
function withoutPostcode(place: string): string {
  return place.split(/\s*,\s*/).map((part) => part.split(' ').filter((word) => !/\d/.test(word)).join(' '))
    .filter(Boolean).join(', ');
}

/**
 * Whether a universal provider's copy dated by its day alone tells a carrier's timed scan: the
 * same stage, the scan's place or that place without its postcode, codes that agree, the scan's
 * words (`sameWording`) or those words followed by the copy's place (a provider's "Departed
 * Shipping Partner Facility, Example Town, CA"), and the scan's instant on the copy's day, on the
 * clock the scan states or on its carrier's home clock, where the sync starts a carrier's day.
 */
function toldOnDay(copy: JsonObject, scan: JsonObject): boolean {
  const [words, place] = [wordingOf(scan), placeOf(copy)];
  return onCopyDay(copy, scan) && stageOf(copy) === stageOf(scan)
    && (placeOf(scan) === place || (place !== '' && withoutPostcode(placeOf(scan)) === place))
    && codesAgree(copy, scan)
    && (sameWording(wordingOf(copy), words) || (words !== '' && place !== '' && wordingOf(copy) === `${words}, ${place}`));
}

/** Whether a carrier's timed scan falls on a copy's day, on the clock the scan states or on its carrier's home clock. */
function onCopyDay(copy: JsonObject, scan: JsonObject): boolean {
  const day = dayOf(copy);
  const zone = carrierHomeZone(sourceOf(identity(scan)));
  const days = [labelledTime(scan)?.toISODate(), LOCAL_CLOCK.exec(localTimeOf(scan))?.[1],
    zone ? DateTime.fromMillis(instantOf(scan), { zone }).toISODate() : null];
  return day !== null && days.includes(day);
}

/** The steps on the way, in order: a scan further on, a customs scan as in transit, holds the steps before it. */
const ON_THE_WAY = ['registered', 'accepted', 'in_transit'];

/**
 * Whether a universal provider's copy dated by its day alone says nothing the carrier's timed scan
 * of that day does not: for a step on the way (`ON_THE_WAY`), the scan is further on, at the copy's
 * place or that place with its postcode when the copy names one; or the copy names no place, and
 * the scan is of its stage, with codes that agree (in other words at the scan's place, the copy may
 * tell another step there: an arrival beside the departure). The copy names no other carrier as
 * the one that reported it (`reporting_carrier`).
 */
function coveredOnDay(copy: JsonObject, scan: JsonObject): boolean {
  const [stage, place] = [stageOf(copy), placeOf(copy)];
  const reached = ON_THE_WAY.indexOf(stageOf(scan) === 'customs' ? 'in_transit' : stageOf(scan));
  const reporter = rawOf(copy, 'reporting_carrier');
  return stage !== '' && !stageless(copy) && stageOf(scan) !== '' && !stageless(scan) && onCopyDay(copy, scan)
    && (stageOf(scan) === stage ? place === '' && codesAgree(copy, scan)
      : ON_THE_WAY.includes(stage) && reached > ON_THE_WAY.indexOf(stage)
        && (place === '' || placeOf(scan) === place || withoutPostcode(placeOf(scan)) === place))
    && (typeof reporter !== 'string' || reporter.trim() === ''
      || carrierIdFromName(reporter) === sourceOf(identity(scan)));
}

export interface DatedObservations {
  /** A scan's computed identity → the sighting's row it takes over in place. */
  reused: Map<string, string>;
  /** Stored sightings whose scan another row holds: deleted with the sync. */
  absorbed: Set<string>;
  /** Sightings of the batch whose scan a stored row holds: left out. */
  skipped: Set<string>;
}

/**
 * The stage changes the sync stamped with the time it saw them that one dated
 * scan holds (DPD UK's registration once its scans carry London's clock, a
 * provider's copy of a scan the carrier gave on local clocks): the same stage
 * and wording, the same provider code when both carry one, and the same place
 * unless one names none. The scan is no later than the sighting, and a
 * sighting that kept the scan's wall clock shows it, in the scan's zone or
 * whole quarter hours away up to 14 h. A stored sighting is matched with the
 * batch's scans, and with the stored rows too when it kept the time of day,
 * as is a sighting of the batch; without it, a stage seen twice in the same
 * words could be taken for one scan. A sighting two scans could date stays.
 *
 * A scan of the batch new to the parcel, with a time of day, from the
 * sighting's source or dating a universal provider's sighting, takes the
 * stored sighting's row over, so it is not announced again; the row then
 * holds the scan as any row of that source does. Otherwise the sighting is
 * absorbed, or left out of the batch. A stored sighting in words its source
 * no longer gives is the scan of its stage before it, in the same way.
 *
 * A universal provider's copy dated by its day alone is the carrier's own
 * timed scan of that step (`toldOnDay`), one to one: a scan new to the parcel
 * takes the copy's row over, unless `matches.absorbed` deletes it, and a copy
 * of a scan the carrier holds already is absorbed, or left out of the batch. So is a copy that
 * tells several, or that another of the provider's copies tells too, and one that tells none in its
 * words once the carrier's timed scans of its day hold its step (`coveredOnDay`).
 *
 * The earlier carrier's relays of the batch (`matches.relays`, `relayedScans`)
 * date a sighting no scan of the batch dates: a provider seen giving WANB's
 * words for GOFO's failed delivery, which WANB relays in those words. The
 * sighting goes, or stays out of the batch, and the relay keeps its own row.
 */
export function datedObservations(
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  matches: {
    reused: ReadonlyMap<string, string>; skipped: ReadonlyMap<string, string>; absorbed?: ReadonlySet<string>;
    relays?: readonly JsonObject[];
  },
): DatedObservations {
  const dated: DatedObservations = { reused: new Map(), absorbed: new Set(), skipped: new Set() };
  const storedIds = new Set(stored.map(identity));
  const batchIds = new Set(events.map(identity));
  // A stored row a scan of the batch takes over or repeats is that scan.
  const held = new Set([...batchIds, ...matches.reused.values(), ...matches.skipped.values()]);
  const dates = (row: JsonObject) => !['', 'app'].includes(sourceOf(identity(row))) && !observedOnly(row)
    && Number.isFinite(instantOf(row));
  const scans = events.filter(dates);
  const relays = (matches.relays ?? []).filter(dates);
  const rows = stored.filter((row) => dates(row) && !held.has(identity(row)));
  const sightings = [...stored, ...events.filter((event) => !storedIds.has(identity(event)))]
    .filter((row) => observedOnly(row) && !['', 'app'].includes(sourceOf(identity(row))) && wordingOf(row) !== '');
  // Whether a scan takes the stored sighting's row over. One dated by its day alone keeps its own row: a later check
  // finds a row by its time.
  const takesOver = (row: JsonObject, id: string) => {
    const scan = identity(row);
    return !batchIds.has(id) && batchIds.has(scan) && !storedIds.has(scan) && !matches.reused.has(scan) && !matches.skipped.has(scan)
      && !dated.reused.has(scan) && timeOf(row) !== '' && [sourceOf(scan), UNIVERSAL].includes(sourceOf(id));
  };
  for (const sighting of sightings) {
    const id = identity(sighting);
    const clocked = /T\d{2}:\d{2}/.test(localTimeOf(sighting));
    const kept = storedIds.has(id);
    if (!kept && !clocked) continue;
    const dating = (scan: JsonObject) => stageOf(scan) === stageOf(sighting)
      && wordingOf(scan) === wordingOf(sighting) && codesAgree(scan, sighting)
      && (placeOf(scan) === placeOf(sighting) || !placeOf(scan) || !placeOf(sighting))
      && instantOf(scan) <= instantOf(sighting) && showsClock(localTimeOf(sighting), instantOf(scan));
    const byScans = (clocked ? [...scans, ...rows] : scans).filter(dating);
    // A relay is not of the batch: it dates the sighting, and takes no row over.
    const matching = byScans.length > 0 ? byScans : relays.filter(dating);
    if (new Set(matching.map(identity)).size !== 1) continue;
    const scan = identity(matching[0]!);
    // A sighting the batch writes again is left out, so its stored row can go.
    if (batchIds.has(id)) dated.skipped.add(id);
    if (!kept) continue;
    if (takesOver(matching[0]!, id)) dated.reused.set(scan, id);
    else dated.absorbed.add(id);
  }
  // A carrier's scan dated by its day, its wall clock in no zone (`clockDay`), is the scan a later
  // reply of that source gives with its time: the same stage, wording, provider code and place, and
  // an instant showing that wall clock. The scan takes the row over, one to one.
  const dayRows = stored.filter((row) => !held.has(identity(row)) && dates(row) && clockDay(row) !== null);
  const timedScans = scans.filter((scan) => !storedIds.has(identity(scan)) && !matches.reused.has(identity(scan))
    && !matches.skipped.has(identity(scan)) && clockDay(scan) === null && timeOf(scan) !== '');
  const pairs = dayRows.map((row) => [row, timedScans.filter((scan) => sourceOf(identity(scan)) === sourceOf(identity(row))
    && stageOf(scan) === stageOf(row) && wordingOf(scan) === wordingOf(row) && codesAgree(scan, row)
    && placeOf(scan) === placeOf(row) && showsClock(localTimeOf(row), instantOf(scan)))] as const);
  const claims = new Map<string, number>();
  for (const [, matching] of pairs) for (const scan of matching) claims.set(identity(scan), (claims.get(identity(scan)) ?? 0) + 1);
  for (const [row, matching] of pairs) {
    const scan = matching.length === 1 ? identity(matching[0]!) : '';
    if (scan && claims.get(scan) === 1 && !dated.reused.has(scan)) dated.reused.set(scan, identity(row));
  }
  // A universal provider's copy dated by its day alone (one of a shipping partner's step under UPS, Ship24's
  // of ECMS's flights) is the carrier's own scan of that step with its time, from the batch or stored: the copy tells
  // that one scan, and the scan no other copy of the provider's. A scan new to the parcel takes the copy's row over,
  // as it takes over a copy at its instant (`sharedScans`); a copy of a scan the carrier holds already goes, or stays
  // out of the batch. The copy never takes the carrier's row over.
  const holderOf = (id: string) => matches.reused.get(id) ?? matches.skipped.get(id) ?? dated.reused.get(id) ?? id;
  const carrierTimed = (row: JsonObject) => heldByCarrier(row) && !observedOnly(row) && Number.isFinite(instantOf(row))
    && !dayAlone(row) && clockDay(row) === null && timeOf(row) !== '';
  // Each of the carrier's timed scans under the row that holds it, or its own identity when it is new.
  const timed = new Map<string, JsonObject>();
  for (const row of [...stored, ...events]) if (carrierTimed(row)) timed.set(holderOf(identity(row)), row);
  const dayCopy = (row: JsonObject) => sourceOf(identity(row)) === UNIVERSAL && providerOf(row) !== '' && !observedOnly(row)
    && Number.isFinite(instantOf(row)) && dayAlone(row);
  // A copy of the batch another rule matched to another row is that row's.
  const dayCopies = [...stored.filter((row) => dayCopy(row) && !held.has(identity(row))),
    ...events.filter((event) => dayCopy(event) && holderOf(identity(event)) === identity(event))];
  const told = dayCopies.map((copy) => [copy, [...timed].filter(([, scan]) => toldOnDay(copy, scan)).map(([key]) => key)] as const);
  const teller = (key: string, copy: JsonObject) => `${key}\n${providerOf(copy)}`;
  const tellers = new Map<string, number>();
  for (const [copy, keys] of told) for (const key of keys) tellers.set(teller(key, copy), (tellers.get(teller(key, copy)) ?? 0) + 1);
  const storedById = new Map(stored.map((row) => [identity(row), row] as const));
  for (const [copy, keys] of told) {
    if (keys.length !== 1 || tellers.get(teller(keys[0]!, copy)) !== 1) continue;
    const id = identity(copy);
    const scan = identity(timed.get(keys[0]!)!);
    if (batchIds.has(id)) dated.skipped.add(id);
    // A row the carrier's scan took over keeps the copy's identity: it holds the scan, and stays.
    const row = storedById.get(id);
    if (!row || !dayCopy(row)) continue;
    if (!batchIds.has(id) && keys[0] === scan && batchIds.has(scan) && !storedIds.has(scan) && !dated.reused.has(scan)
      && !matches.absorbed?.has(id)) dated.reused.set(scan, id);
    else dated.absorbed.add(id);
  }
  // A copy dated by its day alone that tells none of those scans in its words (a "picked up by the driver" for
  // DPD's own pick-up scan, stored while the parcel had no carrier) would stand at the start of its day, before the scans
  // that hold its step (`coveredOnDay`). It goes, or stays out of the batch.
  // So does a copy that tells two of the carrier's scans, or one another of the provider's copies tells too.
  const handled = new Set([...dated.skipped, ...dated.absorbed, ...dated.reused.values()]);
  for (const [copy, keys] of told) {
    const id = identity(copy);
    if (handled.has(id) || (keys.length === 0 && ![...timed.values()].some((scan) => coveredOnDay(copy, scan)))) continue;
    if (batchIds.has(id)) dated.skipped.add(id);
    const row = storedById.get(id);
    if (row && dayCopy(row)) dated.absorbed.add(id);
  }
  // A stored sighting whose words its source's answer no longer lists, as when the scraper rewords a
  // status or a carrier's summary words a delivery otherwise than its scan (GOFO), is the scan of that
  // answer that holds the change it saw: the answer's newest scan dated before it, from its universal
  // provider if it has one, is of its stage and code. One such scan takes the row over, as above, so
  // the change is not announced again. Otherwise the sighting goes.
  const taken = new Set(dated.reused.values());
  for (const sighting of stored) {
    const id = identity(sighting);
    if (!observedOnly(sighting) || ['', 'app'].includes(sourceOf(id)) || wordingOf(sighting) === '' || held.has(id)
      || dated.absorbed.has(id) || taken.has(id)) continue;
    const answer = events.filter((event) => sourceOf(identity(event)) === sourceOf(id) && providerOf(event) === providerOf(sighting));
    if (answer.some((event) => wordingOf(event) === wordingOf(sighting))) continue;
    const before = answer.filter((scan) => dates(scan) && instantOf(scan) <= instantOf(sighting));
    const newest = Math.max(...before.map(instantOf));
    const last = before.filter((scan) => instantOf(scan) === newest);
    if (last.length === 0 || !last.every((scan) => stageOf(scan) === stageOf(sighting) && codesAgree(scan, sighting))) continue;
    if (last.length === 1 && takesOver(last[0]!, id)) dated.reused.set(identity(last[0]!), id);
    else dated.absorbed.add(id);
  }
  return dated;
}

/**
 * Whether two scans of one minute are one, told by a carrier that keeps minutes only and one that keeps seconds: one
 * on the minute's first second and the other within it, from places whose names, without their codes, do not
 * conflict (a postcode or an office number names no other place). Two scans on the minute's first second, or two
 * with seconds, are no such pair.
 */
export function sameMinuteScan(at: number, words: readonly string[], other: number, otherWords: readonly string[]): boolean {
  const first = (time: number) => Math.floor(time / 1_000) % 60 === 0;
  const names = (place: readonly string[]) => place.filter((word) => !/\d/.test(word));
  return Math.floor(at / MINUTE_MS) === Math.floor(other / MINUTE_MS) && first(at) !== first(other)
    && !placesConflict(names(words), names(otherWords));
}

/**
 * The identities of the earlier carrier's scans in a handoff's batch that
 * relay a delivery scan: Nova Poshta tells each GOFO scan in its own words at
 * the same second and place. A relay falls in the same second as a delivery
 * scan, from places that share a word or name no more than a country; wording
 * may differ. The stages may differ too, as relayCopies.ts pairs the two (JS
 * Express calls La Poste's return notice an exception), except on a minute's
 * first second, which a carrier keeping minutes gives every scan: there the
 * stages agree, the places share a word or one of the two names no place
 * (AliExpress's hand-over beside Spring GDS's acceptance). A relay also falls in the minute
 * of a delivery scan, in any stage, when one of the two keeps minutes only and
 * the other seconds (`sameMinuteScan`, Hrvatska pošta's minute of Royal Mail's
 * customs scan). Left out of `sharedScans`, a relay stays a row of the earlier
 * carrier, which relayCopies.ts pairs with the scan, and the delivery scan
 * takes over a universal copy alone: the copy on the minute's first second
 * that the relay would otherwise take at its own instant, or the copy of the
 * relay's second that a scan on the minute would then reach.
 */
export function relayedScans(earlier: readonly JsonObject[], delivery: readonly JsonObject[]): Set<string> {
  const scans = delivery.filter((row) => !observedOnly(row) && Number.isFinite(instantOf(row)));
  const second = (row: JsonObject) => Math.floor(instantOf(row) / 1_000);
  const relays = (row: JsonObject, scan: JsonObject) => {
    const [words, scanWords] = [placeWords(row), placeWords(scan)];
    if (sameMinuteScan(instantOf(row), words, instantOf(scan), scanWords)) return true;
    const unplaced = (event: JsonObject) => String(event.location ?? '').trim() === '';
    return second(scan) === second(row) && !placesConflict(scanWords, words) && (stagesAgree(stageOf(scan), stageOf(row))
      || second(row) % 60 !== 0 || words.some((word) => scanWords.includes(word)) || unplaced(row) || unplaced(scan));
  };
  return new Set(earlier.filter((row) => !observedOnly(row) && Number.isFinite(instantOf(row))
    && scans.some((scan) => relays(row, scan))).map(identity));
}

/** Clocks a few minutes apart: a scan dated this little past the check that returned it is no misread zone. */
const SIGHTING_LEEWAY_MS = 5 * MINUTE_MS;

/**
 * Whether two places are named with no word in common, where a word may also
 * shorten another to its first letters (Swiss Post's "LON E ET BEA" office is
 * a provider's "LONDON BPI").
 */
function placesDiffer(left: readonly string[], right: readonly string[]): boolean {
  const shortens = (short: string, long: string) => short.length >= 3 && long.startsWith(short);
  return left.length > 0 && right.length > 0
    && !left.some((word) => right.some((other) => word === other || shortens(word, other) || shortens(other, word)));
}

/**
 * The universal rows that cannot make a carrier's own answer look older, or a
 * provider's newer, than it is, with the instant each counts at. A provider's
 * copy of a carrier's scan the sync could not tell from it (other wording, a
 * clock to the minute) counts at the scan's instant: one later in the scan's
 * minute (17TRACK adds seconds to USPS's minute), or a whole number of hours
 * up to 14 h later, the scan read in another zone (a provider reads a London
 * office's wall clock as UTC), with stages that agree and from no other place,
 * unless such a scan falls in the copy's own minute, or the same provider
 * copied that scan in its own minute. The latest such scan
 * counts. A scan dated by its day alone has no clock: it neither dates a copy
 * nor counts as a misdated one. A provider's scan dated more than a few
 * minutes past the check that first returned it counts at none (NaN): no clock
 * but a misread zone does that. `scans` are a check's scans, `stored` the
 * parcel's rows, each first seen at its `created_at` (else at `checkedAt`, the
 * check's time). A row written by a carrier, or one naming no provider, is no
 * copy.
 */
export function misdatedCopies(scans: readonly JsonObject[], stored: readonly JsonObject[], checkedAt: number): Map<string, number> {
  const storedById = new Map(stored.map((row) => [identity(row), row] as const));
  const rows = [...new Map([...stored, ...scans].map((row) => [identity(row), row] as const)).values()]
    .filter((row) => !observedOnly(row) && Number.isFinite(instantOf(row)));
  const carriers = rows.filter((row) => heldByCarrier(row) && !dayAlone(row));
  const misdated = new Map<string, number>();
  for (const row of rows) {
    if (sourceOf(identity(row)) !== UNIVERSAL || providerOf(row) === '' || dayAlone(row)) continue;
    const at = instantOf(row);
    const sighted = Date.parse(String(storedById.get(identity(row))?.created_at ?? ''));
    if (at > (Number.isFinite(sighted) ? sighted : checkedAt) + SIGHTING_LEEWAY_MS) {
      misdated.set(identity(row), Number.NaN);
      continue;
    }
    const agrees = (scan: JsonObject) => stagesAgree(stageOf(row), stageOf(scan)) && !placesDiffer(placeWords(row), placeWords(scan));
    // A carrier's scan in the copy's own minute dates it: a scan whole hours away only shares its minute of the hour.
    const dated = carriers.some((scan) => Math.floor(instantOf(scan) / MINUTE_MS) === Math.floor(at / MINUTE_MS) && agrees(scan));
    // Nor is the copy a scan in another zone when the same provider also copied that scan in its own minute: it reads
    // the carrier's clock there, and the copy is a later scan of the place (Ship24's copy of FedEx's release at a hub,
    // an hour after its copy of the arrival scan).
    const copiedOnTime = (scan: JsonObject) => rows.some((other) => other !== row && sourceOf(identity(other)) === UNIVERSAL
      && providerOf(other) === providerOf(row) && Math.floor(instantOf(other) / MINUTE_MS) === Math.floor(instantOf(scan) / MINUTE_MS)
      && stagesAgree(stageOf(other), stageOf(scan)) && !placesDiffer(placeWords(other), placeWords(scan)));
    const twins = carriers.filter((scan) => at > instantOf(scan) && agrees(scan)
      && (sameTruncated(at, instantOf(scan)) || (!dated && hoursApart(at, instantOf(scan)) && !copiedOnTime(scan))));
    if (twins.length) misdated.set(identity(row), Math.max(...twins.map(instantOf)));
  }
  return misdated;
}

/**
 * A newest-event time (the routing watermark, a result's summary time) that
 * universal copies read in the wrong zone may have set hours late. A skipped
 * copy counts at its stored twin's instant, and a stored copy a scan takes over
 * (a carrier's, or its provider's on a corrected clock) at that scan's
 * instant. The time drops to the newest instant left
 * only when it is later than that and no later than the newest instant a copy
 * claimed, so the copies explain the excess (the router caps a future-dated
 * copy at the time of the check); a time they do not explain stands. The batch
 * always counts, `stored` rows only with `withStored`, and `also` adds instants
 * the batch rows do not carry. `explained` adds times copies are known to have
 * set: a universal provider's summary time is its newest scan's, which the
 * sync stored. `misdated` rows count at the instant it gives them
 * (`misdatedCopies`). The app's own rows ("Tracking added") are no scans: a parcel
 * added after its newest scan keeps that scan's time.
 */
export function withoutCopyDrift(
  time: number,
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  matches: { reused: ReadonlyMap<string, string>; skipped: ReadonlyMap<string, string> },
  options: { withStored?: boolean; also?: readonly number[]; explained?: readonly number[]; misdated?: ReadonlyMap<string, number> } = {},
): number {
  if (!Number.isFinite(time)) return time;
  const storedById = new Map(stored.map((row) => [identity(row), row] as const));
  const claimed: number[] = [...(options.explained ?? [])];
  const retimed = new Map<string, number>();
  const kept: number[] = [...(options.also ?? [])];
  const counted = (row: JsonObject, at: number) => {
    const misdated = options.misdated?.get(identity(row));
    if (misdated !== undefined) claimed.push(at);
    kept.push(misdated ?? at);
  };
  for (const event of events) {
    if (observedOnly(event)) continue;
    const takenOver = storedById.get(matches.reused.get(identity(event)) ?? '');
    if (takenOver) {
      claimed.push(instantOf(takenOver));
      retimed.set(identity(takenOver), instantOf(event));
    }
    const twin = storedById.get(matches.skipped.get(identity(event)) ?? '');
    if (twin) {
      claimed.push(instantOf(event));
      kept.push(instantOf(twin));
    } else counted(event, instantOf(event));
  }
  if (options.withStored) {
    // A row stored when the sync first saw it, a provider having given no instant, holds no scan time.
    for (const row of stored) {
      if (sourceOf(identity(row)) === 'app' || observedOnly(row)) continue;
      const moved = retimed.get(identity(row));
      if (moved !== undefined) kept.push(moved);
      else counted(row, instantOf(row));
    }
  }
  const newest = Math.max(...kept.filter(Number.isFinite));
  const claimedNewest = Math.max(...claimed.filter(Number.isFinite));
  return Number.isFinite(newest) && time > newest && time <= claimedNewest ? newest : time;
}

/**
 * The events as persisted: a reused identity replaces the computed one. A
 * universal scan that rewrites a stored row naming no provider (a carrier
 * wrote it, or it was stored before rows named one) leaves it unnamed. A scan
 * that takes over the row of an earlier time (`retimed`) keeps the time that
 * row was first stored with (`RETIMED_FROM`), and so does any scan that
 * rewrites such a row at another time.
 */
export function withIdentities(
  events: readonly JsonObject[],
  identities: ReadonlyMap<string, string>,
  stored: readonly JsonObject[] = [],
  retimed: ReadonlyMap<string, string> = new Map(),
): JsonObject[] {
  const unnamed = new Set(stored.filter((row) => providerOf(row) === '').map(identity));
  const rows = new Map(stored.map((row) => [identity(row), row]));
  return events.map((event) => {
    const reused = identities.get(identity(event));
    const persisted = reused ? { ...event, provider_event_id: reused } : event;
    const row = rows.get(identity(persisted));
    const kept = row ? rawOf(row, RETIMED_FROM) : undefined;
    const first = typeof kept === 'string' ? kept
      : row && reused && retimed.get(identity(event)) === reused ? timeOf(row) || String(row.occurred_at ?? '') : '';
    const moved = first !== '' && first !== timeOf(event);
    const unnaming = unnamed.has(identity(persisted)) && providerOf(event) !== '';
    if (!isRecord(persisted.raw_data) || (!moved && !unnaming)) return persisted;
    const raw = { ...persisted.raw_data };
    if (moved) raw[RETIMED_FROM] = first;
    if (unnaming) delete raw[UNIVERSAL_PROVIDER];
    return { ...persisted, raw_data: raw };
  });
}
