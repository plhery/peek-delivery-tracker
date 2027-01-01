/**
 * Relay copies in a handed-over parcel's history.
 *
 * A carrier that hands a parcel over often goes on telling the new carrier's
 * scans in its own words, stamped within a minute of them and often without
 * the seconds: India Post tells La Poste's, DHL and Spring GDS tell Swiss
 * Post's, Chronopost tells DPD's. Both rows are stored and kept, because the
 * same rule would pair two distinct scans now and then. The parcel's timeline
 * serves the copy with `relay_of`, the id of the scan it repeats, or the scan
 * with the copy's when the copy alone says where it was, and the apps show the
 * row with `relay_of` under the other (eventPlaces.ts). Of the two rows, the one
 * that reached the parcel second announces nothing (push.ts). A copy that alone
 * tells a problem beside the scan's routine step (Chronopost's parcel held as
 * damaged beside DPD's "on its way") heads its pair, and announces.
 *
 * A copy that tells the scan's own words, within a minute of it, is its copy in
 * any stage (4PX's "Picked up", in transit after 4PX's own pickup, beside Post
 * Haste's acceptance in those words 22 seconds before it).
 *
 * Both carriers may also tell a hand-over, each in its own stage, at the same
 * second (4PX's "Parcel handed to dpd" and DPD's acceptance, Chronopost's
 * departure sort and DPD's): a second the two share, from places that do not
 * conflict, is one scan. On a minute's first second, which a carrier keeping
 * minutes gives every scan, the places must also share a word, or the two rows
 * tell the same words (La Poste's posting and Chronopost's, which alone names
 * the place), or one of them names no place and neither is a universal
 * provider's (AliExpress's hand-over to Spring GDS beside Spring GDS's
 * acceptance, DPD's notice of the sender's hand-over beside YunExpress's
 * scan), or both name the same country alone, in its code or its name (La
 * Poste's posting at "DE" and DHL's scan in "Germany"). A carrier that
 * keeps minutes tells the other's scan on that minute's first second: such a
 * row and the other carrier's row within that minute, with seconds, are one
 * scan in any stage too (Poczta Polska's posting and DHL's or bpost's first
 * row, PostNord's failed delivery and DHL's), when the places' names do not
 * conflict. That pairing comes after the others, so a minute's two scans each
 * carrier tells in its stage still pair stage by stage.
 *
 * The new carrier, in turn, may tell the steps the earlier one sent it over
 * the posts' data exchange: the posting and the departure from its country,
 * placed in that country alone and stamped when the message arrived, an hour
 * or two after the earlier carrier's own scan (Slovenská pošta tells Poczta
 * Polska's). Such a row goes under the earlier carrier's latest scan of its
 * stage, the one it follows. A gap of whole hours, to the second when both
 * keep seconds, is one record read on two clocks, which is the scraper's to
 * fix, and is no such pair.
 *
 * One exception: the earlier carrier may tell the new carrier's scan on another
 * clock, with no place, which the scraper cannot set right (CTT Express tells
 * CTT's scans an hour early). Its row that names no place, dated to the second
 * (off a minute's first second, or with milliseconds), one to three whole hours
 * to the second from the new carrier's row, in any stage, goes under that row.
 * So does such a row, placed or not, up to 14 whole hours away, when it tells
 * the new carrier's words in its stage from a place that does not conflict
 * (WanB Express tells J&T Australia's scans two hours early, placed in the
 * state; DHLink reads GOFO's US scans on Beijing's clock). Once such a pair
 * shows the clock, the earlier carrier's other rows on it, to the second, go
 * under the new carrier's row there in any stage and words, from a place that
 * does not conflict (DHLink's "Shipment has delivered" beside GOFO's
 * "Delivered, Door/Yard.", 14 hours early).
 *
 * The earlier carrier also publishes some of its own scans late, after the
 * new carrier's later ones are stored (trackingSync.ts asks it again for a day
 * after the handoff, and once more as the new carrier delivers). Those announce nothing either. *
 * A parcel that records no handoff may hold another carrier's rows too: the
 * carrier it was filed under before a correction, or one asked beside it, told
 * the same scans (BRT Chronopost's, SwiftX DHLink's). Such a row at the same
 * second as a row of the carrier tracking the parcel now, in the same stage or,
 * off a minute's first second, in any (JS Express tells Royal Mail's acceptance
 * as in transit), from places that do not conflict once their words are read
 * ("UTRECHT NL" and "Utrecht, UT, NL"), goes under that row. So does the row of
 * the carrier the parcel is filed under when one of the two keeps minutes and the
 * other seconds within that minute, in any stage but a delivery only one of them
 * tells (DPD France tells DPD Germany's scans, a problem among them), and, on a parcel tracked where it is filed,
 * any other carrier's, in the same stage alone (4PX's of a parcel filed under DHL again). So does a third carrier's row in a
 * handed-over parcel that no relay pair holds (Australia Post's rows of a
 * Parcelforce parcel EMS carries on), even under a scan that has the earlier
 * carrier's copy under it already.
 *
 * Another country's post may also copy a United States scan with "United States"
 * alone for its place, so its wall clock is read on New York's (China Post's,
 * DHL's and La Poste's copies of USPS's scans): hours early for a scan further
 * west, which the copy cannot tell. The US carrier's own row of that stage, at a
 * town, with the same wall clock on a US clock further west, is that scan,
 * whichever of the two carriers came first (`withCountryCopies`). A line that
 * names no place at all and states New York's offset on every US scan is read
 * the same way (Yanwen's and JS Express's copies of USPS's scans).
 */
import { DateTime } from 'luxon';
import { CARRIER_DEFINITIONS, type CarrierId } from 'universal-parcel-scraper';
import { trackingPlace } from 'universal-parcel-scraper/app';
import { stepRank } from '../lib/stages';
import { clockDay, clockedThatDay, placesApart, placesConflict, placeWithin, placeWords, sameMinuteScan, scanDay } from './eventIdentity';
import { scanLanguage } from './scanLanguage';
import { scanSource } from './scanRepeats';
import { isRecord, type JsonObject } from './types';

/** A copy is stamped within this of the scan it repeats, either way. */
const RELAY_WINDOW_MS = 60_000;
/** A step the new carrier learnt from the earlier one's message is stamped up to this long after the earlier one's scan. */
const EXCHANGE_WINDOW_MS = 3 * 60 * 60_000;
/** The earlier carrier tells the new one's scan on another clock up to this many whole hours away. */
const TWIN_HOURS = 3;
/** In the new carrier's words and stage, as far as any zone can put a clock read a zone away (UTC−12 to UTC+14). */
const WORDED_TWIN_HOURS = 14;
const SECOND_MS = 1000;
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
/** The clock a scan placed in the United States alone is read on, and the country's clocks further west. */
const US_DEFAULT_ZONE = 'America/New_York';
const US_WESTERN_ZONES = ['America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu'];

/** The carrier tracking a parcel now: the one it was handed over to, or its own. */
export function currentCarrier(row: JsonObject): string {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  return typeof data.active_tracking_carrier === 'string' ? data.active_tracking_carrier : String(row.carrier ?? '');
}

/** The carrier a parcel was handed over from, while another one tracks it; null for a parcel of one carrier. */
export function earlierCarrier(row: JsonObject): string | null {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const earlier = typeof data.original_carrier === 'string' ? data.original_carrier : '';
  return earlier && earlier !== currentCarrier(row) ? earlier : null;
}

/**
 * Whether two times lie whole hours apart: to the second when both keep seconds, otherwise to the minute. One record
 * read on two clocks shows such a gap.
 */
function wholeHours(at: number, other: number): boolean {
  const seconds = (time: number) => Math.floor(time / SECOND_MS) % 60 !== 0;
  const unit = seconds(at) && seconds(other) ? SECOND_MS : MINUTE_MS;
  return (Math.floor(at / unit) - Math.floor(other / unit)) * unit % HOUR_MS === 0;
}

/**
 * How far a copy lies from a scan. A time on a minute's first second beside one with seconds is the minute a carrier
 * keeping minutes cut it to, and stands for that whole minute: La Poste's 12:05 tells DHL's 12:05:38, not its 12:04:38.
 */
function relayGap(at: number, other: number): number {
  const onMinute = (time: number) => time % MINUTE_MS === 0;
  if (onMinute(at) === onMinute(other)) return Math.abs(at - other);
  const [minute, exact] = onMinute(at) ? [at, other] : [other, at];
  return exact < minute ? minute - exact : Math.max(0, exact - (minute + MINUTE_MS - 1));
}

/** Whether two times lie one to `hours` whole hours apart, to the second. */
function twinHours(at: number, other: number, hours = TWIN_HOURS): boolean {
  const gap = Math.abs(Math.floor(at / SECOND_MS) - Math.floor(other / SECOND_MS)) * SECOND_MS;
  return gap >= HOUR_MS && gap <= hours * HOUR_MS && gap % HOUR_MS === 0;
}

/** The countries a carrier delivers in under its own name. */
function homes(carrier: string): readonly string[] {
  return CARRIER_DEFINITIONS[carrier as CarrierId]?.countries ?? [];
}

/** The country a scan's place names, when it names nothing else. */
function countryOnly(location: unknown): string | null {
  if (typeof location !== 'string' || !location.trim()) return null;
  const { country, place } = trackingPlace(location);
  return country && !place ? country : null;
}

/** Who stored a scan: the carrier its identity starts with (`unknown` for a universal provider, `app` for Peek's own rows). */
function source(event: JsonObject): string {
  return typeof event.provider_event_id === 'string' ? event.provider_event_id.split(':')[0]! : '';
}

/** A universal provider's rows: their copies of a carrier's scans are providerCopies.ts's. */
const UNIVERSAL_SOURCE = 'unknown';
/** The provider a universal row stored without a provider's name stands for in `providerTwins`. */
const UNNAMED_PROVIDER = ' unnamed';

/**
 * Steps that tell a problem, and the steps beside which such a step is the news: the routine ones, customs and the
 * delivery round (An Post's failed delivery beside Royal Mail's customs scan).
 */
const PROBLEM_STAGES = new Set(['exception', 'failed_attempt']);
const ROUTINE_STAGES = new Set(['pending', 'registered', 'accepted', 'in_transit', 'customs', 'out_for_delivery']);

/**
 * Whether the earlier carrier's copy tells a problem that its pair's scan, a routine step, customs or the round, does not.
 * A notice in the stage of the problem before it (`stage_source` `none`: "Delivery address corrected" after a missed
 * delivery) tells none itself, though beside a scan without a stage it says more.
 */
export function copyTellsProblem(copy: JsonObject, scan: JsonObject): boolean {
  return PROBLEM_STAGES.has(String(copy.stage)) && ROUTINE_STAGES.has(String(scan.stage))
    && (copy.stage_source !== 'none' || scan.stage === 'pending');
}

/** A scan's words, case, spacing and punctuation aside. */
function told(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

/** Whether a copy tells a scan's own words within a minute of it, from a place that does not conflict, in any stage. */
function sameWords(copy: Scan, scan: Scan): boolean {
  return told(copy.text) !== '' && told(copy.text) === told(scan.text) && Math.abs(scan.at - copy.at) <= RELAY_WINDOW_MS
    && !placesConflict(copy.words, scan.words);
}

/** What the pairing reads of a row. */
type Scan = {
  id: string; stage: unknown; source: string; at: number; text: string; country: string | null; words: string[]; placed: boolean;
  place: string; land: string | null;
  /** The minutes from UTC its source's time states; null for a time in UTC ("Z") or without an offset. */
  offset: number | null;
};

/** The offset a time states ("-05:00"), in minutes; null when it states none or is in UTC. */
function statedOffset(time: unknown): number | null {
  const [, sign, hours, minutes] = /T.*([+-])(\d{2}):?(\d{2})$/.exec(String(time ?? '')) ?? [];
  return sign ? (sign === '-' ? -1 : 1) * (Number(hours) * 60 + Number(minutes)) : null;
}

/**
 * A handed-over parcel's universal rows that tell a carrier's row over again, each with that row's id: the same
 * instant, stage, words and place (China Post's acceptance, and the universal row China Post's earlier answer took
 * over). The row they go under is the earlier carrier's, else the first carrier's by id, and it pairs for them all:
 * one scan stored twice must not use up the pair of the new carrier's row of it.
 */
function sameRows(scans: readonly Scan[], earlier: string): Map<string, string> {
  const groups = new Map<string, Scan[]>();
  for (const scan of scans) {
    if (told(scan.text) === '') continue;
    const key = JSON.stringify([scan.at, scan.stage, told(scan.text), scan.place]);
    groups.set(key, [...groups.get(key) ?? [], scan]);
  }
  const rank = (scan: Scan) => scan.source === earlier ? 0 : scan.source !== UNIVERSAL_SOURCE ? 1 : 2;
  const same = new Map<string, string>();
  for (const rows of groups.values()) {
    const [lead, ...others] = [...rows].sort((a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id));
    if (rank(lead!) === 2) continue;
    for (const other of others) if (other.source === UNIVERSAL_SOURCE) same.set(other.id, lead!.id);
  }
  return same;
}

/**
 * Whether two scans at one second are one: places that do not conflict and, when the second is a minute's first,
 * sharing a word, telling the same words, or, when neither is a universal provider's, one naming no place or both the
 * same country alone.
 */
function sameSecond(copy: Scan, scan: Scan): boolean {
  const second = (at: number) => Math.floor(at / SECOND_MS);
  if (second(copy.at) !== second(scan.at) || placesConflict(copy.words, scan.words)) return false;
  return second(copy.at) % 60 !== 0 || copy.words.some((word) => scan.words.includes(word))
    || (told(copy.text) !== '' && told(copy.text) === told(scan.text))
    || ((!copy.placed || !scan.placed || (copy.country !== null && copy.country === scan.country))
      && ![copy.source, scan.source].includes(UNIVERSAL_SOURCE));
}

/**
 * The relay pairs of a handed-over parcel, each copy with the id of the scan it repeats. The earlier carrier's scans
 * repeat a scan of another source at the same stage within a minute, or in its words within a minute from a place that
 * does not conflict, or in any stage at the same second, the closest
 * pairs first (`relayGap`: a row on a minute's first second is as close as can be to a scan within that minute, so there
 * the two telling the same words pair first) and, of pairs as close, the nearer to the second, then the new carrier's scan before a third carrier's (that row then goes under
 * the new carrier's scan of its second), then those telling the same words, then the same stage. Then, in any stage, a row on
 * a minute's first second repeats one with seconds within that minute (`sameMinuteScan`, which the sync's
 * `relayedScans` shares). Then a row of the new carrier placed only in a country
 * the earlier carrier delivers in, and the new carrier does not, repeats the earlier carrier's latest scan of its
 * stage, when it follows every such scan by up to three hours but not by whole hours. Last, a row of the earlier
 * carrier dated to the second repeats the new carrier's row one to three whole hours away, to the second: in any stage
 * when it names no place, else in the row's stage, with its words, from a place that does not conflict.
 * A scan is in one pair at most, so two scans of one minute that the earlier carrier tells once stay two rows. A
 * universal row that tells a carrier's row again (`sameRows`) goes under it first, and that row pairs for both. The
 * earlier carrier may tell the new carrier's one scan of a minute as several rows at one instant (DHL tells La Poste's
 * platform scan as its arrival in the country, at the parcel centre and its departure from the import parcel centre):
 * when its copy is on a minute's first second or the scan's own second, the new carrier has no other row in that minute
 * but rows at the scan's instant that each hold a copy of its own (Royal Mail's customs check and receipt at the hub,
 * which Spring GDS tells as three rows), no two of the rows name places that conflict or two countries, the instant's
 * other rows in transit or in the scan's stage repeat that scan too, a row in transit the new carrier's row in transit.
 * After these, a third carrier's row no pair holds repeats the new carrier's at its second and stage
 * (`otherCarrierCopies`).
 * A scan may so have several rows under it, and a row under it rows of its own: eventPlaces.ts shows them as one step.
 */
export function relayCopies(row: JsonObject): Map<string, string> {
  const earlier = earlierCarrier(row);
  const pairs = new Map<string, string>();
  if (!Array.isArray(row.tracking_events)) return pairs;
  const rows = row.tracking_events.filter(isRecord)
    .map((event): Scan => ({
      id: String(event.id), stage: event.stage, source: source(event), at: Date.parse(String(event.occurred_at)),
      text: String(event.description ?? '').trim(), country: countryOnly(event.location), words: placeWords(event),
      placed: typeof event.location === 'string' && event.location.trim() !== '',
      place: typeof event.location === 'string' ? event.location.trim().toLowerCase() : '',
      land: typeof event.location === 'string' && event.location.trim() ? trackingPlace(event.location).country : null,
      offset: statedOffset(event.time),
    }))
    .filter((scan) => Number.isFinite(scan.at) && scan.source !== '' && scan.source !== 'app');
  if (!earlier) {
    const current = currentCarrier(row);
    return withCountryCopies(rows, withMinuteCopies(rows, otherCarrierCopies(rows, current), String(row.carrier ?? ''), current));
  }
  const same = sameRows(rows, earlier);
  const scans = rows.filter((scan) => !same.has(scan.id));
  const candidates = scans.filter((copy) => copy.source === earlier).flatMap((copy) => scans
    .filter((scan) => scan.source !== earlier
      && ((scan.stage === copy.stage && Math.abs(scan.at - copy.at) <= RELAY_WINDOW_MS) || sameWords(copy, scan) || sameSecond(copy, scan)))
    .map((scan) => ({ copy, scan, gap: relayGap(copy.at, scan.at) })));
  const minutes = scans.filter((copy) => copy.source === earlier).flatMap((copy) => scans
    .filter((scan) => scan.source !== earlier && sameMinuteScan(copy.at, copy.words, scan.at, scan.words))
    .map((scan) => ({ copy, scan, gap: Math.abs(scan.at - copy.at) })));
  const current = currentCarrier(row);
  const exchanged = scans.filter((copy) => copy.source === current && copy.country !== null
    && homes(earlier).includes(copy.country) && !homes(current).includes(copy.country)).flatMap((copy) => {
    const before = scans.filter((scan) => scan.source === earlier && scan.stage === copy.stage);
    const scan = before.reduce<(typeof before)[number] | null>((latest, other) => !latest || other.at > latest.at ? other : latest, null);
    return scan && copy.at > scan.at && copy.at - scan.at <= EXCHANGE_WINDOW_MS && !wholeHours(copy.at, scan.at)
      ? [{ copy, scan, gap: copy.at - scan.at }] : [];
  });
  const worded = (copy: Scan, scan: Scan) => twinHours(copy.at, scan.at, WORDED_TWIN_HOURS) && copy.stage === scan.stage
    && told(copy.text) !== '' && told(copy.text) === told(scan.text) && !placesConflict(copy.words, scan.words);
  const twins = scans.filter((copy) => copy.source === earlier && copy.at % MINUTE_MS !== 0)
    .flatMap((copy) => scans.filter((scan) => scan.source === current
      && ((!copy.placed && twinHours(copy.at, scan.at)) || worded(copy, scan)))
      .map((scan) => ({ copy, scan, gap: Math.abs(scan.at - copy.at) })));
  // The clocks those in the same words show: the earlier carrier's other rows read on one of them, to the second, tell the
  // new carrier's scan there in words and a stage of their own (DHLink's "Shipment has delivered" for GOFO's "Delivered").
  const seconds = (at: number) => Math.floor(at / SECOND_MS);
  const clocks = new Set(twins.filter(({ copy, scan }) => worded(copy, scan)).map(({ copy, scan }) => seconds(scan.at) - seconds(copy.at)));
  const clocked = clocks.size === 0 ? [] : scans.filter((copy) => copy.source === earlier && copy.at % MINUTE_MS !== 0)
    .flatMap((copy) => scans.filter((scan) => scan.source === current && clocks.has(seconds(scan.at) - seconds(copy.at))
      && !placesConflict(copy.words, scan.words))
      .map((scan) => ({ copy, scan, gap: Math.abs(scan.at - copy.at) })));
  const paired = new Set<string>();
  // Of pairs as close, the new carrier's scan, then those telling the same words, then the same stage, so that each copy
  // goes under its own scan: a third carrier's row of that scan pairs with it after (otherCarrierCopies).
  const unlike = ({ copy, scan }: (typeof candidates)[number]) => (copy.text === scan.text ? 0 : 2) + (copy.stage === scan.stage ? 0 : 1);
  const other = ({ scan }: (typeof candidates)[number]) => scan.source === current ? 0 : 1;
  // Where only one of the two keeps seconds, how far they lie apart says nothing of which scan of the minute a copy tells.
  const reworded = ({ copy, scan }: (typeof candidates)[number]) =>
    (copy.at % MINUTE_MS === 0) !== (scan.at % MINUTE_MS === 0) && told(copy.text) !== told(scan.text) ? 1 : 0;
  for (const list of [candidates, minutes, exchanged, twins, clocked]) {
    const apart = ({ copy, scan }: (typeof candidates)[number]) => Math.abs(scan.at - copy.at);
    list.sort((a, b) => a.gap - b.gap || reworded(a) - reworded(b) || apart(a) - apart(b) || other(a) - other(b) || unlike(a) - unlike(b) || a.copy.at - b.copy.at
      || a.copy.id.localeCompare(b.copy.id) || a.scan.id.localeCompare(b.scan.id));
    for (const { copy, scan } of list) {
      if (paired.has(copy.id) || paired.has(scan.id)) continue;
      pairs.set(copy.id, scan.id);
      paired.add(copy.id);
      paired.add(scan.id);
    }
  }
  // The earlier carrier's other rows at the instant of its copy of the new carrier's one scan of that minute, or of one
  // of the new carrier's rows of one instant that each hold a copy of the earlier carrier's (Spring GDS tells Royal
  // Mail's customs check and receipt at the hub as three rows): a row in transit goes under the row in transit.
  const byId = new Map(scans.map((scan) => [scan.id, scan]));
  const minute = (at: number) => Math.floor(at / MINUTE_MS);
  const held = new Set([...pairs].filter(([copy]) => byId.get(copy)!.source === earlier).map(([, scan]) => scan));
  const inTransit = (scan: string) => byId.get(scan)!.stage === 'in_transit' ? 0 : 1;
  for (const [copyId, scanId] of [...pairs].sort(([, a], [, b]) => inTransit(a) - inTransit(b))) {
    const [copy, scan] = [byId.get(copyId)!, byId.get(scanId)!];
    if (copy.source !== earlier || scan.source !== current
      || (copy.at % MINUTE_MS !== 0 && Math.floor(copy.at / SECOND_MS) !== Math.floor(scan.at / SECOND_MS))
      || scans.some((other) => other.source === current && other !== scan && minute(other.at) === minute(scan.at)
        && (other.at !== scan.at || !held.has(other.id)))) continue;
    const others = scans.filter((other) => other.source === earlier && other !== copy && other.at === copy.at && !paired.has(other.id)
      && (other.stage === 'in_transit' || other.stage === scan.stage));
    const group = [scan, copy, ...others];
    if (group.some((one) => group.some((other) => placesConflict(one.words, other.words)))
      || new Set(group.map((one) => one.land).filter(Boolean)).size > 1) continue;
    for (const other of others) {
      pairs.set(other.id, scan.id);
      paired.add(other.id);
    }
  }
  // A third carrier's rows that no pair holds tell the current carrier's scans as a carrier asked beside it does.
  const third = scans.filter((scan) => scan.source === current || (scan.source !== earlier && !paired.has(scan.id)));
  for (const [copy, scan] of otherCarrierCopies(third, current)) pairs.set(copy, scan);
  for (const [row, lead] of same) pairs.set(row, lead);
  return withCountryCopies(scans, pairs);
}

/**
 * The pairs, with those of the scans none of them holds: a row another country's carrier places in the United States
 * alone, or nowhere, read on New York's clock, and the row of its stage a carrier delivering there gives at a town,
 * with the same wall clock (to the minute, and to the second when both keep seconds) under the offset of a US clock
 * further west that day, the one in its words first. One row goes under one scan: a second copy of it, or a copy whose
 * scan the US carrier does not give, stays a step.
 */
function withCountryCopies(scans: readonly Scan[], pairs: Map<string, string>): Map<string, string> {
  const held = new Set([...pairs.keys(), ...pairs.values()]);
  const free = scans.filter((scan) => !held.has(scan.id) && scan.source !== UNIVERSAL_SOURCE && scan.offset !== null)
    .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  const onClock = (scan: Scan, zone: string) => DateTime.fromMillis(scan.at, { zone }).offset === scan.offset;
  const copies = free.filter((copy) => (copy.country === 'US' || !copy.placed) && !homes(copy.source).includes('US') && onClock(copy, US_DEFAULT_ZONE));
  if (!copies.length) return pairs;
  const own = free.filter((scan) => homes(scan.source).includes('US') && scan.placed && !scan.country && (scan.land ?? 'US') === 'US'
    && US_WESTERN_ZONES.some((zone) => onClock(scan, zone)));
  const wall = (scan: Scan) => scan.at + scan.offset! * MINUTE_MS;
  const sameWall = (copy: number, scan: number) => {
    const unit = copy % MINUTE_MS === 0 || scan % MINUTE_MS === 0 ? MINUTE_MS : SECOND_MS;
    return Math.floor(copy / unit) === Math.floor(scan / unit);
  };
  for (const inItsWords of [true, false]) {
    for (const copy of copies) {
      if (pairs.has(copy.id)) continue;
      const scan = own.find((other) => !held.has(other.id) && other.at > copy.at && other.stage === copy.stage
        && sameWall(wall(copy), wall(other)) && (!inItsWords || told(other.text) === told(copy.text)));
      if (!scan) continue;
      pairs.set(copy.id, scan.id);
      held.add(scan.id);
    }
  }
  return pairs;
}

/**
 * On a parcel that records no handoff, the rows of another carrier that tell a scan of the carrier tracking the parcel
 * now, each with that scan's id: the same second, places that do not conflict, and the same stage, or, off a minute's
 * first second, any stage once the same stage's pairs are made. A scan holds one row of each other carrier at most, so
 * two carriers that both tell it (Royal Mail's round and AliExpress's beside Spring GDS's) both go under it. A carrier
 * with several rows at that second tells several scans: a carrier's only row there pairs first, and once another
 * carrier's row is under the scan, none of the several joins it. A universal provider's row is in no pair.
 */
function otherCarrierCopies(
  scans: readonly Pick<Scan, 'id' | 'stage' | 'source' | 'at' | 'words'>[], current: string,
): Map<string, string> {
  const second = (at: number) => Math.floor(at / SECOND_MS);
  const own = scans.filter((scan) => scan.source === current);
  const pairs = new Map<string, string>();
  /** The carriers each scan holds a row of. */
  const held = new Map<string, Set<string>>();
  const others = scans.filter((scan) => scan.source !== current && scan.source !== UNIVERSAL_SOURCE);
  const rows = new Map<string, number>();
  for (const copy of others) rows.set(`${copy.source} ${second(copy.at)}`, (rows.get(`${copy.source} ${second(copy.at)}`) ?? 0) + 1);
  const alone = (copy: (typeof others)[number]) => rows.get(`${copy.source} ${second(copy.at)}`) === 1;
  // Of a second's rows, a carrier's only row there pairs first.
  const copies = others.sort((a, b) => a.at - b.at || Number(!alone(a)) - Number(!alone(b)) || a.id.localeCompare(b.id));
  for (const sameStage of [true, false]) {
    for (const copy of copies) {
      if (pairs.has(copy.id)) continue;
      const scan = own.filter((other) => !held.get(other.id)?.has(copy.source) && (!held.has(other.id) || alone(copy))
        && second(other.at) === second(copy.at)
        && (sameStage ? other.stage === copy.stage : second(copy.at) % 60 !== 0) && !placesConflict(copy.words, other.words))
        .sort((a, b) => Number(held.has(a.id)) - Number(held.has(b.id)) || a.id.localeCompare(b.id))[0];
      if (!scan) continue;
      pairs.set(copy.id, scan.id);
      held.set(scan.id, new Set([...held.get(scan.id) ?? [], copy.source]));
    }
  }
  return pairs;
}

/**
 * The pairs, with those of a parcel filed under one carrier and tracked at another, no handoff recorded: a row of the
 * first that no pair holds goes under the second's nearest scan of its minute that holds none, when one of the two keeps
 * minutes and the other seconds (`sameMinuteScan`), in its stage first, then in any but a delivery that only one tells.
 * On a parcel tracked where it is filed, so does a row of any other carrier, in its stage alone: what a carrier it was
 * filed under before told of its scans stays with it.
 */
function withMinuteCopies(
  scans: readonly Pick<Scan, 'id' | 'stage' | 'source' | 'at' | 'words'>[], pairs: Map<string, string>, filed: string, current: string,
): Map<string, string> {
  const elsewhere = filed !== current;
  const held = new Set(pairs.values());
  const copies = scans.filter((scan) => !pairs.has(scan.id)
    && (elsewhere ? scan.source === filed : scan.source !== current && scan.source !== UNIVERSAL_SOURCE))
    .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  for (const sameStage of elsewhere ? [true, false] : [true]) {
    for (const copy of copies) {
      if (pairs.has(copy.id)) continue;
      const scan = scans.filter((other) => other.source === current && !held.has(other.id)
        && (sameStage ? other.stage === copy.stage : copy.stage !== 'delivered' && other.stage !== 'delivered')
        && sameMinuteScan(copy.at, copy.words, other.at, other.words))
        .sort((a, b) => Math.abs(a.at - copy.at) - Math.abs(b.at - copy.at) || a.id.localeCompare(b.id))[0];
      if (!scan) continue;
      pairs.set(copy.id, scan.id);
      held.add(scan.id);
    }
  }
  return pairs;
}

/**
 * Two or more universal providers' rows of one scan, which no rule leaves out without a carrier's scan beside them:
 * the same instant and stage, or the same minute and stage when only one instant of it has seconds and no provider has
 * two rows in it (a provider gives to the minute the China Post scan 17TRACK gives to the second), each its provider's
 * only row there, from places that are not apart or of which one names only the country the other's town is in
 * (a provider names the country of a posting Ship24 places in its town). Each row with the id of the row it is shown
 * under: of those, the one whose place says most, a town before a country before none, then the first stored. Rows in
 * `paired` are in no such group. Universal rows stored without a provider's name stand for one more provider (China
 * Post's scans to the minute, beside 17TRACK's to the second).
 */
export function providerTwins(events: readonly JsonObject[], paired: ReadonlySet<string> = new Set()): Map<string, string> {
  const provider = (event: JsonObject) => source(event) !== UNIVERSAL_SOURCE ? ''
    : typeof event.universal_provider === 'string' && event.universal_provider ? event.universal_provider : UNNAMED_PROVIDER;
  const minutes = new Map<string, JsonObject[]>();
  for (const event of events) {
    const at = Date.parse(String(event.occurred_at));
    if (!provider(event) || paired.has(String(event.id)) || !Number.isFinite(at)) continue;
    const key = `${Math.floor(at / MINUTE_MS)} ${String(event.stage)}`;
    minutes.set(key, [...minutes.get(key) ?? [], event]);
  }
  // A minute with two instants to the second, or a provider's two rows, holds two scans: each instant is a group of its own.
  const instant = (event: JsonObject) => Date.parse(String(event.occurred_at));
  const groups = [...minutes.values()].flatMap((rows) => new Set(rows.map(instant).filter((at) => at % MINUTE_MS !== 0)).size < 2
    && new Set(rows.map(provider)).size === rows.length ? [rows]
    : [...new Set(rows.map(instant))].map((at) => rows.filter((event) => instant(event) === at)));
  // A place the gazetteer finds only as a country lies within itself, and says less than any other place.
  const says = (event: JsonObject) => typeof event.location !== 'string' || !event.location.trim() ? 0
    : placeWithin(event, event) ? 1 : 2;
  const twins = new Map<string, string>();
  for (const rows of groups) {
    const ones = rows.filter((event) => rows.filter((other) => provider(other) === provider(event)).length === 1);
    if (ones.length < 2) continue;
    const [lead, ...others] = ones.sort((a, b) => says(b) - says(a)
      || String(a.created_at ?? a.stored_at).localeCompare(String(b.created_at ?? b.stored_at)) || String(a.id).localeCompare(String(b.id)));
    if (others.some((other) => placesApart(other, lead!) && !placeWithin(other, lead!) && !placeWithin(lead!, other))) continue;
    for (const other of others) twins.set(String(other.id), String(lead!.id));
  }
  return twins;
}

/**
 * One scan stored in Chinese and in English (17TRACK's Chinese and a provider's English of a consolidator's scan, or a
 * carrier that writes each scan in both): each Chinese row with the id of the English row the timeline shows it under,
 * served in the English words (eventPlaces.ts), so the step shows once, in the words more readers read. Only rows no
 * other pair holds, dated to the second, at one instant and stage, that instant's only Chinese row and only English one
 * of that stage, from places that are not apart: a place written in Chinese letters names no other. When one source
 * wrote both rows, it must write two of the parcel's scans so at least, or have told the scan again in the other
 * language at a later check (a provider's English words of a customs scan it gave in Chinese a check before): a carrier
 * that words some scans in Chinese and others in English stamps two of them at one second now and then (SF Express's
 * arrival in a town beside its departure for the next), and they come in one answer. Two rows of one language never pair.
 */
export function languageTwins(events: readonly JsonObject[], paired: ReadonlySet<string> = new Set()): Map<string, string> {
  const instants = new Map<string, { zh: JsonObject[]; en: JsonObject[] }>();
  for (const event of events) {
    const at = Date.parse(String(event.occurred_at));
    const language = scanLanguage(event.description);
    if (paired.has(String(event.id)) || !Number.isFinite(at) || ['', 'app'].includes(source(event))
      || event.observed === true || scanDay(event) || clockDay(event) || (language !== 'zh' && language !== 'en')) continue;
    const key = `${Math.floor(at / SECOND_MS)} ${String(event.stage)}`;
    const instant = instants.get(key) ?? { zh: [], en: [] };
    instant[language].push(event);
    instants.set(key, instant);
  }
  const from = (event: JsonObject) => scanSource(event.provider_event_id, event.universal_provider);
  const stored = (event: JsonObject) => String(event.created_at ?? event.stored_at ?? '');
  const twins = [...instants.values()].flatMap(({ zh, en }) => zh.length === 1 && en.length === 1
    && !(placesApart(zh[0]!, en[0]!) && !placeWithin(zh[0]!, en[0]!) && !placeWithin(en[0]!, zh[0]!)) ? [[zh[0]!, en[0]!] as const] : []);
  const bilingual = new Map<string, number>();
  for (const [chinese, english] of twins) {
    if (from(chinese) === from(english)) bilingual.set(from(chinese), (bilingual.get(from(chinese)) ?? 0) + 1);
  }
  return new Map(twins.filter(([chinese, english]) => from(chinese) !== from(english) || bilingual.get(from(chinese))! >= 2
    || stored(chinese) !== stored(english))
    .map(([chinese, english]) => [String(chinese.id), String(english.id)]));
}

/**
 * The rows of relay pairs that reached the parcel after another row of their
 * scan: their news was the parcel's already. Of a scan and the copies under it,
 * the row stored first is the news, the scan when a check stored it with a copy.
 * The scan is news again when it is a step further on than that row told
 * (`stepRank`): the earlier carrier's "in transit" at the second of the new
 * carrier's "out for delivery", which reaches the parcel a check later.
 * A copy that alone tells a problem is news whenever it came: its scan and the
 * scan's other copies are the repeats. Of rows one check stored, one in `hidden`, a universal
 * provider's copy its timeline leaves out, with the ids of the carrier's scans it repeats
 * (`providerCopyScans`), is not the news, unless an earlier check stored one of those scans in its
 * stage: the parcel had the news then. The scans need their `stage` and `created_at`.
 */
export function relayRepeats(row: JsonObject, hidden: ReadonlyMap<string, ReadonlySet<string>> = new Map()): Set<string> {
  const events = new Map((Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord) : [])
    .map((event) => [String(event.id), event]));
  const stored = (id: string) => Date.parse(String(events.get(id)!.created_at));
  const silent = (id: string) => hidden.has(id) && ![...hidden.get(id)!].some((scan) => events.has(scan)
    && events.get(scan)!.stage === events.get(id)!.stage && stored(scan) < stored(id));
  const under = new Map<string, string[]>();
  for (const [copy, scan] of relayCopies(row)) under.set(scan, [...under.get(scan) ?? [], copy]);
  const repeats = new Set<string>();
  for (const [scan, copies] of under) {
    const problems = copies.filter((copy) => copyTellsProblem(events.get(copy)!, events.get(scan)!));
    const first = copies.reduce((news, copy) => stored(copy) < stored(news)
      || stored(copy) === stored(news) && silent(news) && !hidden.has(copy) ? copy : news, scan);
    const further = stepRank(events.get(scan)!.stage) > stepRank(events.get(first)!.stage);
    const news = new Set(problems.length ? problems : further ? [first, scan] : [first]);
    for (const id of [scan, ...copies]) if (!news.has(id)) repeats.add(id);
  }
  return repeats;
}

/**
 * The deliveries told with their hour after another source had told them by their day alone (a delivery Česká pošta
 * dates by its day, then YunExpress to the minute), each with that source's row. The day is the later row's own
 * calendar's (`clockedThatDay`). The scans need their `time`, `local_time` and `created_at`.
 */
export function deliveriesToldByDay(row: JsonObject): [timed: string, day: string][] {
  const deliveries = (Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord) : [])
    .filter((event) => event.stage === 'delivered' && !['', 'app'].includes(source(event)));
  const stored = (event: JsonObject) => Date.parse(String(event.created_at));
  return deliveries.flatMap((timed) => deliveries
    .filter((day) => source(day) !== source(timed) && stored(day) < stored(timed) && clockedThatDay(day, timed))
    .slice(0, 1).map((day): [string, string] => [String(timed.id), String(day.id)]));
}

/**
 * The earlier carrier's scans that reached the parcel after a later scan was
 * stored: older than news the parcel already had. Scans stored by one check
 * never make each other late. The scans need their `created_at`.
 */
export function lateScans(row: JsonObject): Set<string> {
  const earlier = earlierCarrier(row);
  if (!earlier || !Array.isArray(row.tracking_events)) return new Set();
  const scans = row.tracking_events.filter(isRecord)
    .map((event) => ({
      id: String(event.id), source: source(event),
      at: Date.parse(String(event.occurred_at)), stored: Date.parse(String(event.created_at)),
    }))
    .filter((scan) => Number.isFinite(scan.at) && Number.isFinite(scan.stored) && scan.source !== 'app');
  return new Set(scans.filter((scan) => scan.source === earlier
    && scans.some((other) => other.stored < scan.stored && other.at > scan.at)).map((scan) => scan.id));
}
