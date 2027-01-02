import 'server-only';

import { hash } from 'node:crypto';
import { SCHEDULED_DELIVERIES } from '../lib/carriers';
import { paymentPage } from '../lib/importCharges';
import { currentScan, EVENT_STAGE_ORDER, keptEnd, laterAtOneInstant, tieOrder } from '../lib/stages';
import { recordPeekAiServed, recordPlaceCountryImplausible } from './metrics';
import { captureOperationalError } from './observability';
import { CARRIER_DEFINITIONS, classifyWording, type CarrierId } from 'universal-parcel-scraper';
import { scanWords, trackingLocationCountries, trackingPlace } from 'universal-parcel-scraper/app';
import { placesForEvents, type EventPlace, type EventPoint } from 'universal-parcel-scraper/places';
import { clockDay, placesApart, placeWithin, placeWords, scanDay, UNWORDED_STEP } from './eventIdentity';
import { DIRECT_HISTORY, heldRows, providerCopies, providerCopyScans, toldLater } from './providerCopies';
import { outdatedTimetable } from './forwarderTimetable';
import { copyTellsProblem, currentCarrier, earlierCarrier, languageTwins, providerTwins, relayCopies } from './relayCopies';
import { otherLanguages, scanLanguage } from './scanLanguage';
import { scanAction } from './scanAction';
import { laterLeads, lineLeads, readWords, repeatFolds, RUN_MS, scanSource, wordingTwins } from './scanRepeats';
import { servedTemplate, STORED_WORDS, templateInCountry } from './scanTemplates';
import { inCountry } from './mainland';
import { keptStage, latestNotice, newestFirst, noticeScan, stageNotices } from './stageNotices';
import { servedCarrierOutage, servedCarrierRefusal, servedPickupAsk } from './carrierOutages';
import { COLLECT_BY, shownLastDay } from './collectBy';
import { passedEstimateDay } from './passedEstimate';
import { servedPickupHours } from './pickupHours';
import { deliveryToday } from './trackingSync';
import { deliveryRequest } from './deliveryRequest';
import { deliveryRound } from './deliveryRound';
import { waitingScan } from './longWait';
import { returnScan } from './returnInProgress';
import { roundToPoint } from './roundToPoint';
import { neededDetail, postcodeFindsNothing } from './neededDetail';
import { returnReason } from './returnReason';
import { pastBorders } from './pastBorders';
import { servedSentBack } from './sentBack';
import { PRIVATE_PLACE, PRIVATE_WORDS } from './privateDetails';
import { RETURN_STATE } from './returnState';
import { noteShownEstimate, peekAiCall, type PeekAiCall } from './peekAi';
import { storedAhead as storedAheadOf } from './futureScans';
import { checkedAt } from './checkedAt';
import { withCountryLine } from './countryLine';
import { withDeliveryTown } from './deliveryTown';
import { destinationPlace } from './destinationPlace';
import { withPickupPlace } from './pickupPlace';
import { countPlaces, scanCarrier } from './placesServed';
import { countPointAhead } from './pointAhead';
import { servedPlannedSteps, servedWrittenAhead, servedWrittenSteps, writtenDeliveryChecksStop } from './plannedSteps';
import { PLACEHOLDER_NUMBER, placeholderNumber } from './trackingFailure';
import { withReceivedBy } from './receivedBy';
import { remembered } from './remembered';
import { withShopReading } from './shopImport/served';
import { wordedAsPromise } from './orderPromise';
import { isRecord, type JsonObject } from './types';
import { wordingLanguage } from './wordingLanguage';

let reported = false;

/**
 * The stored point only feeds the place, the source, provider and stage source only tell
 * Peek's own rows, relay copies, provider copies and notices apart, the status code and the time the carrier's
 * system wrote the scan only feed Peek AI (peekAi.ts), what a scan says of a return names the parcel's
 * (`return_scan`, returnInProgress.ts), and its marks tell what a link's viewer never reads (privateDetails.ts): the API
 * returns none of them. A row of a relay pair names the other row instead (`relayLeads`),
 * a carrier's repeat of a scan the newest of its run (scanRepeats.ts), which names the run's first scan when the parcel
 * sat with it (`first_of_run`), and a
 * carrier's notice in the stage of its scan before it that scan (stageNotices.ts). A
 * scan dated by its day alone names that day. A scan or stage change its source
 * gave no words for is served without Peek's stand-in, so the apps name its
 * stage. A scan in which the carrier asks
 * the recipient to act names what (`recipient_action`, see `scanAction`), and a common scan the template that words
 * it in every language (`template`, scanTemplates.ts): the template of the row whose words it is served in (`words`),
 * its own or another row's of the same scan, at the stage of the line that shows them. Where a parcel has scans of
 * more than one carrier, each names the one whose words it is served in (`carrier`, `scanTellers`).
 */
function served(event: JsonObject, parcelCarrier: unknown, relayOf?: string, firstOfRun?: string, words: JsonObject = event): JsonObject {
  const action = scanAction(event);
  const template = servedTemplate(words, parcelCarrier);
  const rest: JsonObject = { ...dated(event), ...(relayOf ? { relay_of: relayOf } : {}), ...(firstOfRun ? { first_of_run: firstOfRun } : {}),
    ...(event.description === UNWORDED_STEP ? { description: '' } : {}), ...(template ? { template } : {}) };
  delete rest.point;
  delete rest.provider_event_id;
  delete rest.stored_at;
  delete rest.retimed_from;
  delete rest.provider_time_iso;
  delete rest.universal_provider;
  delete rest.stage_source;
  delete rest.kept_stage;
  delete rest.recipient_action;
  delete rest[RETURN_STATE];
  delete rest.provider_code;
  delete rest.written_at;
  delete rest[PRIVATE_WORDS];
  delete rest[PRIVATE_PLACE];
  delete rest[STORED_WORDS];
  if (tieOrder(rest.tie_order) < 0) delete rest.tie_order;
  if (rest.timed_position !== true) delete rest.timed_position;
  return action ? { ...rest, recipient_action: action } : rest;
}

/**
 * A scan with the times it was stored with read: the day it names, if any, and nothing else of
 * them. A wall clock in no zone dates its scan by its day too. A status the sync saw with no time
 * from the carrier is dated by the check that saw it, which the apps show as a day (`observed`),
 * unless the carrier named its day (Amazon's "Delivered 5 December").
 */
function dated(event: JsonObject): JsonObject {
  const day = scanDay(event) ?? (event.observed === true ? null : clockDay(event));
  const observed = event.observed === true && !day;
  const rest: JsonObject = { ...event, ...(day ? { day } : {}) };
  for (const key of ['time', 'local_time', 'observed']) delete rest[key];
  return observed ? { ...rest, observed: true } : rest;
}

/** A row Peek writes itself (`app:` source), such as "Tracking added". */
function isOwnRow(event: JsonObject): boolean {
  return typeof event.provider_event_id === 'string' && event.provider_event_id.startsWith('app:');
}

/**
 * The timeline is the carrier's story. Peek's own row, "Tracking added" or a
 * new carrier still to answer, only opens it: once a carrier scan is as old
 * as that row or older, the row is left out, so it never sits among the
 * scans or above a delivery. The stored row, the stage and alerts are not
 * affected.
 */
export function timeline(events: JsonObject[]): JsonObject[] {
  const time = (event: JsonObject) => Date.parse(String(event.occurred_at));
  const firstScan = Math.min(...events.filter((event) => !isOwnRow(event)).map(time).filter(Number.isFinite));
  return events.filter((event) => !isOwnRow(event) || !(firstScan <= time(event)));
}

/**
 * What the last probe of the carrier the followed one names as delivering found, while the parcel was not handed over:
 * `listed`, only the record the earlier carrier sent ahead (DHL's pre-advice), without a scan of its own; `unlisted`,
 * nothing under its number yet (Colis Privé, until it scans a parcel Amazon gives it).
 */
function deliveryProbed(data: JsonObject): 'listed' | 'unlisted' | null {
  const probe = data.delivery_probe;
  if (!isRecord(probe) || typeof data.delivery_carrier !== 'string' || probe.carrier !== data.delivery_carrier
    || data.original_carrier || data.active_tracking_carrier === data.delivery_carrier) return null;
  return probe.listed === true ? 'listed' : probe.unlisted === true ? 'unlisted' : null;
}

/**
 * The partner the last hand-off check found holding the parcel (`held`) while the followed carrier names none: served as
 * the delivering carrier, with the number it was asked with, so every card names it as it names one the carrier names.
 */
function probedPartner(data: JsonObject): JsonObject {
  const probe = data.delivery_probe;
  if (!isRecord(probe) || probe.held !== true || typeof probe.carrier !== 'string' || typeof data.delivery_carrier === 'string'
    || data.original_carrier || data.active_tracking_carrier === probe.carrier) return {};
  return { delivery_carrier: probe.carrier,
    ...typeof probe.number === 'string' && data.delivery_tracking_number == null ? { delivery_tracking_number: probe.number } : {} };
}

/**
 * The carrier data only the service reads, the delivering carrier's last check with its number (`delivery_probe`) among
 * them, the expected day a check stopped keeping once it passed, which is served as `expected_delivery_passed`, and the
 * last day to collect the parcel, served as `pickup_deadline` while it waits, as is the week of its point (`pickup_hours`).
 */
const SERVICE_DATA = ['add_recognition_pending', DIRECT_HISTORY, 'delivery_probe', 'last_expected_delivery', 'pickup_deadline', COLLECT_BY, 'pickup_hours'];

/**
 * The routing state served on its own: planned steps (`planned_events`) and the rows written ahead (`written_ahead_by`,
 * `written_ahead_events`). The carriers asked about a waybill one letter off (`letter_asks`) are not served at all.
 */
const SERVED_APART = ['planned', 'written_ahead', 'letter_asks'];

/**
 * A package row without the carrier data that only the service reads (`SERVICE_DATA`), and with what the card says of
 * the delivering carrier's check: the partner it found holding the parcel (`probedPartner`), whether that carrier has
 * only been told of it (`delivery_announced`), with the import charges it asks for by then, and whether it knows nothing
 * of it yet (`delivery_unlisted`). Planned steps and the rows written ahead are served on their own (`SERVED_APART`).
 */
function withoutServiceData(row: JsonObject, shown?: readonly JsonObject[]): JsonObject {
  const stored = isRecord(row.carrier_data) ? row.carrier_data : null;
  const apart = stored && isRecord(stored.routing) && SERVED_APART.some((key) => key in (stored.routing as JsonObject));
  const named = stored && { ...stored, ...probedPartner(stored) };
  // A parcel delivered or returned waits for no partner, whatever its last probe found: in the stage its scans show, as
  // the apps read them, where the row has none (the account's rows). But a carrier that writes the delivered step on a
  // schedule (GZYL) delivers nothing itself: the partner that only has the parcel announced is why the apps tell the
  // reader to ask the seller (`scheduledDelivery`).
  const probed = named && deliveryProbed(named);
  const waits = probed !== null && !['delivered', 'returned'].includes(shownStage(row, shown) ?? '');
  const announced = probed === 'listed' && (waits || SCHEDULED_DELIVERIES.has(String(row.carrier) as CarrierId));
  const unlisted = probed === 'unlisted' && waits;
  const charges = probed === 'listed' && waits && stored && isRecord(stored.delivery_probe) ? stored.delivery_probe.import_charges : null;
  if (!stored || !named || !(SERVICE_DATA.some((key) => key in stored) || apart)) return row;
  const data: JsonObject = { ...named, ...announced ? { delivery_announced: true } : {}, ...unlisted ? { delivery_unlisted: true } : {},
    ...isRecord(charges) && named.import_charges == null ? { import_charges: charges } : {} };
  for (const key of SERVICE_DATA) delete data[key];
  if (apart) {
    const routing = { ...stored.routing as JsonObject };
    for (const key of SERVED_APART) delete routing[key];
    data.routing = routing;
  }
  return { ...row, carrier_data: data };
}

/** A stage change the sync stamped with the time it saw it, not a scan of the carrier's. */
function sighted(event: JsonObject): boolean {
  return event.observed === true || event.observed_without_provider_timestamp === true;
}

/** Who stored a row: the carrier its identity starts with (`unknown` for a universal provider, `app` for Peek's own rows). */
function sourceOf(event: JsonObject): string {
  return typeof event.provider_event_id === 'string' ? event.provider_event_id.split(':')[0]! : '';
}

/**
 * The sightings a parcel has moved on from that a dated scan of their source tells in another stage: the sync stored
 * the stage the carrier's summary gave when no scan showed it, in the words of a scan that kept a stage of its own
 * (Swiss Post's summary read a poste restante scan as a missed delivery while the scan's code had no stage, and the
 * words made it ready for pickup). The scan, no later than the sighting and in the same words, tells it, once a later
 * scan shows the stage passed. A sighting in the scan's stage is the sync's to date (`datedObservations`), and one in
 * Peek's stand-in words names no scan. An announcement or acceptance seen while the source's own scans, no later and
 * listed since, had already moved the parcel further goes too, once the parcel has moved on (AliExpress's summary still
 * awaiting the seller's dispatch at the add, beside its acceptance of the day before): it is no step back. A new label
 * after a problem, a return or a delivery is, and stays.
 */
function restatedSightings(events: readonly JsonObject[]): Set<string> {
  const time = (event: JsonObject) => Date.parse(String(event.occurred_at));
  const scans = events.filter((event) => !sighted(event) && !['', 'app'].includes(sourceOf(event)) && Number.isFinite(time(event)));
  const progress = (stage: unknown) => EVENT_STAGE_ORDER.indexOf(String(stage));
  const passed = (scan: JsonObject, sighting: JsonObject) => EARLY_SIGHTINGS.has(String(sighting.stage))
    && PASSED_BY.has(String(scan.stage)) && progress(scan.stage) > progress(sighting.stage);
  return new Set(events.filter((sighting) => sighted(sighting) && !['', 'app'].includes(sourceOf(sighting))
    && scans.some((scan) => time(scan) > time(sighting))
    && scans.some((scan) => sourceOf(scan) === sourceOf(sighting) && time(scan) <= time(sighting)
      && ((worded(sighting) && scan.stage !== sighting.stage && words(scan) === words(sighting)) || passed(scan, sighting))))
    .map((sighting) => String(sighting.id)));
}

/** A row's words, whatever their spacing and case, and whether they are the carrier's rather than Peek's stand-in. */
function words(event: JsonObject): string {
  return String(event.description ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('en-US');
}

function worded(event: JsonObject): boolean {
  return !['', UNWORDED_STEP.toLocaleLowerCase('en-US')].includes(words(event));
}

/**
 * The sighting of the parcel's newest scan and that scan as one step: a check that brings a scan and, in the scan's
 * words, a summary in another stage stores both, the summary's dated at the check (Shouwu's status told the missed
 * delivery its scan read as in transit). The scan is shown with its own time, in the summary's stage, which is the
 * parcel's. A summary that changed at a later check than the scan's is a change of that check's and stays a step, as
 * does one beside a scan of a delivery or a return in another stage. Once a later scan shows the parcel moved on, the
 * scan's own stage tells it (`restatedSightings`).
 */
function withSightedStage(events: JsonObject[]): JsonObject[] {
  const [sighting, scan] = events.filter((event) => !isOwnRow(event)).sort(newestFirst);
  if (!sighting || !scan || !sighted(sighting) || sighted(scan) || !worded(sighting) || words(scan) !== words(sighting)
    || sourceOf(scan) !== sourceOf(sighting) || typeof scan.stored_at !== 'string' || scan.stored_at !== sighting.stored_at
    || (scan.stage !== sighting.stage && ['delivered', 'returned'].includes(String(scan.stage)))) return events;
  return events.filter((event) => event !== sighting)
    .map((event) => event === scan ? { ...event, stage: sighting.stage } : event);
}

/** The stages of a sighting a scan of its source can leave behind (`restatedSightings`), and the stages that do. */
const EARLY_SIGHTINGS: ReadonlySet<string> = new Set(['registered', 'accepted']);
const PASSED_BY: ReadonlySet<string> = new Set(['accepted', 'in_transit', 'customs']);

/**
 * Whether a row was stored over an hour before its own time (`storedAhead` in futureScans.ts): a step written ahead,
 * or a clock read in the wrong zone. It never set the parcel's stage, then or once its time passed.
 */
function storedAhead(event: JsonObject): boolean {
  return storedAheadOf(event, event.stored_at);
}

/**
 * A scan in the words its carrier's answer would have today (`scanWords`): one stored before the scraper read its wording
 * so may name its place twice, tell its step in Chinese and in English, or keep a gap the carrier left in it. The stored
 * row keeps its words, which its identity holds. A step whose words only promise a day has none (`wordedAsPromise`), so
 * the apps name its stage.
 */
function plainlyWorded(event: JsonObject): JsonObject {
  if (typeof event.description !== 'string' || isOwnRow(event)) return event;
  if (wordedAsPromise(event)) return { ...event, description: UNWORDED_STEP };
  const text = (value: unknown) => (typeof value === 'string' ? value : null);
  const description = plainWords(event.description, text(event.stage), text(event.location));
  return description === event.description ? event : { ...event, description, [STORED_WORDS]: event.description };
}

const plainWords = remembered((description: string, stage: string | null, location: string | null) => scanWords(description, stage, location));

/** A scan in the words it was stored with, those `plainlyWorded` changed included. */
function asStored(event: JsonObject): JsonObject {
  return typeof event[STORED_WORDS] === 'string' ? { ...event, description: event[STORED_WORDS] } : event;
}

/**
 * A row stored ahead of its time (`storedAhead`) is served without a stage, in its own words, as the server reads it: no
 * app takes it for the parcel's current step, its delivery or its postmark, then or once its time has passed.
 */
function withoutStageAhead(event: JsonObject): JsonObject {
  return event.stage !== 'pending' && storedAhead(event) ? { ...event, stage: 'pending' } : event;
}

/** The stage the server keeps a stored row in: an account's read names it `saved_stage`, which the response leaves out. */
function savedStage(row: JsonObject): unknown {
  return row.saved_stage ?? row.current_stage;
}

/**
 * The parcel's stored stage (`savedStage`) on its newest scan when that scan has none (a status code its adapter
 * doesn't map yet, as UPS's "receiver asked for another day" was) and the scans in a stage would tell another: the
 * summary of the answer that brought it gave the stage, and the apps would headline an older scan's. Not over a
 * delivery or a return, nor on a row stored ahead of its time (`storedAhead`), whose stage the server never takes.
 */
function withStoredStage(row: JsonObject, shown: JsonObject[]): JsonObject[] {
  const saved = savedStage(row);
  const stored = typeof saved === 'string' && saved !== 'pending' && EVENT_STAGE_ORDER.includes(saved) ? saved : null;
  if (!stored) return shown;
  const ordered = shown.filter((event) => !isOwnRow(event)).sort(newestFirst);
  const newest = ordered[0];
  if (newest?.stage !== 'pending' || storedAhead(newest) || newest.observed === true) return shown;
  const current = currentScan(ordered.filter((event) => event.stage !== 'pending'))?.stage;
  if (current === stored || current === 'delivered' || current === 'returned') return shown;
  return shown.map((event) => event === newest ? { ...event, stage: stored } : event);
}

/**
 * The scans dated after the end the server keeps the parcel at (`keptEnd`) without their stage, in their own words: the
 * journal lists them, and no app takes one for the parcel's current step. One without words has nothing left to say.
 * They are counted as the steps a notification reads (`pageScans`, push.ts): a row of a scan told twice, or a notice,
 * is part of the step it is shown under, and loses its stage with it.
 */
function withoutLateStages(row: JsonObject, shown: JsonObject[]): JsonObject[] {
  const saved = savedStage(row);
  const scans = shown.filter((event) => !isOwnRow(event) && event.stage !== 'pending').sort(newestFirst);
  const first = scans.map((scan) => scan.stage).lastIndexOf(saved);
  if (!SETTLED_STAGES.has(String(saved)) || !scans.slice(0, Math.max(first, 0)).some((scan) => scan.stage !== saved)) return shown;
  const copies = relayCopies({ ...row, tracking_events: shown });
  const under = new Map([...providerTwins(shown, new Set([...copies.keys(), ...copies.values()])), ...stageNotices(shown.map(noticeScan)), ...copies]);
  const stepOf = (event: JsonObject) => topRow(under, String(event.id));
  const rowsOf = new Map<string, JsonObject[]>();
  for (const scan of scans) rowsOf.set(stepOf(scan), [...rowsOf.get(stepOf(scan)) ?? [], scan]);
  // What only a row under a scan says is its step's news too: a return, or a problem (`copyTellsProblem`).
  const steps = scans.filter((scan) => stepOf(scan) === String(scan.id)).map((scan): JsonObject => {
    const rows = rowsOf.get(String(scan.id))!;
    return { ...scan, stage: rows.find((row) => copyTellsProblem(row, scan))?.stage ?? scan.stage,
      [RETURN_STATE]: scan[RETURN_STATE] ?? rows.find((row) => row[RETURN_STATE])?.[RETURN_STATE] };
  });
  const end = keptEnd(steps, saved);
  if (!end) return shown;
  const at = steps.indexOf(end);
  const [late, before] = [steps.slice(0, at), steps.slice(at)].map((some) => new Set(some.map((step) => String(step.id))));
  // A row under one without a stage is no step, and is late by its own time.
  const past = new Set(scans.slice(0, scans.findIndex((scan) => String(scan.id) === String(end.id))));
  const isLate = (event: JsonObject) => late!.has(stepOf(event)) || (past.has(event) && !before!.has(stepOf(event)));
  return shown.flatMap((event) => event.stage === 'pending' || !isLate(event) ? [event] : worded(event) ? [{ ...event, stage: 'pending' }] : []);
}

/**
 * The newest delivery of a parcel the server keeps returned (`savedStage`) in that stage, when another row of its instant
 * says the sender has the parcel, or the last scan to say anything of a return says it is under way: the delivery is the
 * sender's. WanB Express tells "delivered to sender" where Poste Italiane, whose row is on top, says "delivered", and a
 * tracking service told a return whose arrival another one tells as a delivery. Otherwise the apps would tell the
 * recipient that their parcel came. A source that tells the return itself in that instant keeps its delivery: the return
 * leads by its stage, and the two in one stage would go by the source's order, which may put "Delivered" on top.
 */
function withReturnedEnd(row: JsonObject, shown: JsonObject[]): JsonObject[] {
  if (savedStage(row) !== 'returned') return shown;
  const at = (event: JsonObject) => Date.parse(String(event.occurred_at));
  const scans = shown.filter((event) => !isOwnRow(event) && event.stage !== 'pending').sort(newestFirst);
  const newest = scans.find((event) => event.stage === 'delivered' || event.stage === 'returned');
  if (!newest || at(newest) !== at(scans[0]!)) return shown;
  const end = scans.filter((event) => at(event) === at(newest));
  if (!end.some((event) => event.stage === 'returned')
    && scans.find((event) => event[RETURN_STATE])?.[RETURN_STATE] !== 'under_way') return shown;
  const source = (event: JsonObject) => scanSource(event.provider_event_id, event.universal_provider);
  const told = new Set(end.filter((event) => event.stage === 'returned').map(source));
  return shown.map((event) => event.stage === 'delivered' && end.includes(event) && !told.has(source(event)) ? { ...event, stage: 'returned' } : event);
}

/** The row a row is shown under at the end of `under`, which names the one above each: itself when nothing is above it. */
function topRow(under: ReadonlyMap<string, string>, id: string): string {
  const seen = new Set<string>();
  let at = id;
  while (under.has(at) && !seen.has(at)) {
    seen.add(at);
    at = under.get(at)!;
  }
  return at;
}

/**
 * The scans of a stored package row its timeline shows: without a provider's copies of its carrier's scans, a
 * forwarder's timetable once another carrier has the parcel (`outdatedTimetable`), a sighting a scan already tells
 * (`restatedSightings`, `withSightedStage`) or a twin of a scan in La Poste's other wording (`wordingTwins`),
 * then as `timeline` keeps them; a row stored ahead of its time without its stage (`withoutStageAhead`), then one dated
 * after the parcel's end without its stage (`withoutLateStages`), and then the newest scan in the parcel's stored stage
 * when it has none (`withStoredStage`): a notice after such a late scan would otherwise be a second delivery. Last, a
 * delivery to the sender as the return it is (`withReturnedEnd`). A
 * placeholder number's scans are other people's shipments merged under it: only Peek's own rows are shown. `copied`
 * holds the ids of those copies, for a caller that has them.
 */
export function shownEvents(row: JsonObject, copied: Iterable<string> = providerCopies(row)): JsonObject[] {
  const placeholder = placeholderNumber(row);
  const events = Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord).map(plainlyWorded).map(withoutStageAhead) : [];
  const left = new Set([...copied, ...restatedSightings(events), ...outdatedTimetable({ ...row, tracking_events: events })]);
  const kept = withSightedStage(events.filter((event) => !left.has(String(event.id))));
  const twins = wordingTwins(kept);
  return withReturnedEnd(row, withStoredStage(row, withoutLateStages(row, timeline(kept.filter((event) => !twins.has(String(event.id))
    && (!placeholder || isOwnRow(event)))))));
}

/**
 * The stage a stored row's page heads with: the row's own, or where it has none (an account's read) the stage its shown
 * scans (`shown`) give as the apps read them (`currentScan`), Peek's own rows aside.
 */
export function shownStage(row: JsonObject, shown?: readonly JsonObject[]): string | null {
  const stage = row.current_stage
    ?? currentScan((shown ?? shownEvents(row)).filter((event) => event.stage !== 'pending').sort(newestFirst))?.stage;
  return typeof stage === 'string' ? stage : null;
}

/**
 * A parcel under a placeholder number is served as the owner's to correct, whatever was stored from it: what
 * providers answered for it, its status line, estimate and carrier data included, belongs to other people's
 * shipments.
 */
export function withoutPlaceholderAnswers(row: JsonObject): JsonObject {
  return placeholderNumber(row) ? {
    ...row, sync_status: 'error', sync_error: PLACEHOLDER_NUMBER, last_status_text: null, expected_delivery: null, carrier_data: {},
  } : row;
}

/** A stored package row with its events' sources left out, every row kept: the account's export. */
export function withoutEventSources(row: JsonObject): JsonObject {
  row = { ...withPaymentPage(withoutServiceData(withShopReading(row))) };
  delete row.saved_stage;
  if (!Array.isArray(row.tracking_events)) return row;
  return {
    ...row,
    tracking_events: row.tracking_events.map((event) => {
      if (!isRecord(event)) return event;
      const rest = dated(event);
      delete rest.provider_event_id;
      delete rest.stored_at;
      delete rest.retimed_from;
      delete rest.provider_time_iso;
      delete rest.universal_provider;
      delete rest.stage_source;
      delete rest.kept_stage;
      delete rest[PRIVATE_WORDS];
      delete rest[PRIVATE_PLACE];
      return rest;
    }),
  };
}

function eventPoint(value: unknown): EventPoint | null {
  if (!isRecord(value)) return null;
  const { latitude, longitude } = value;
  return typeof latitude === 'number' && typeof longitude === 'number' ? { latitude, longitude } : null;
}

/** Whether a stored scan says where it was: in words or as a point. */
function placed(event: JsonObject): boolean {
  return (typeof event.location === 'string' && event.location.trim() !== '') || eventPoint(event.point) !== null;
}

/**
 * A scan's words as a reader tells them apart: case, spacing and punctuation left out. Empty for a scan its source
 * gave no words for.
 */
function wordsRead(event: JsonObject): string {
  if (event.description === UNWORDED_STEP) return '';
  return String(event.description ?? '').normalize('NFC').toLocaleLowerCase('en-US').replace(/[^\p{L}\p{N}]+/gu, '');
}

/** Whether two rows of a relay pair tell the scan in the same words, spelt alike or not ("Designated Facility"). */
function sameWords(event: JsonObject, other: JsonObject): boolean {
  const words = wordsRead(event);
  return words !== '' && words === wordsRead(other);
}

/** Whether one row's words, as a reader tells them apart, hold the other's: an empty one is held by any. */
function wordsWithin(event: JsonObject, other: JsonObject): boolean {
  return wordsRead(event).includes(wordsRead(other));
}

/** A row's words of three letters or more, as a reader tells them apart. None for a scan its source gave no words for. */
function longWords(event: JsonObject): string[] {
  if (event.description === UNWORDED_STEP) return [];
  return textWords(event.description);
}

function textWords(text: unknown): string[] {
  return String(text ?? '').normalize('NFC').toLocaleLowerCase('en-US').split(/[^\p{L}\p{N}]+/u)
    .filter((word) => [...word].length >= 3);
}

/**
 * Whether an earlier carrier's copy tells its scan and nothing more, in the same stage, neither row dated by its day,
 * in words of three letters or more: at the scan's second (not a minute's first, which a carrier keeping minutes gives
 * every scan), sharing none with the scan's words or adding none to its words and place; or within a minute of the
 * scan, a minute's first second included, plainly in another language (`otherLanguages`), whatever words both use (a
 * carrier's name, a word both languages have: JS Express tells DHL's German scans in English, "DHL" in both), from a
 * place not apart from the scan's when both name one (a country alone is the country of the other's town: Austrian
 * Post tells Poczta Polska's acceptance at a post office as "angenommen" in "Polen"). The copy is then the scan in its own language (TopYou tells GOFO
 * France's "Colis en cours d'acheminement" as "The package left sorting center", HayPost a Russian Post bagging to the
 * minute), or the scan cut short (4PX tells iMile's "Your order has been received" at a centre as "【<centre>】
 * received"); a copy in the scan's language that shares a word and adds one may say more, one a second or more away in
 * that language may be a scan of its own, and one from another place is. A copy in the scan's very words is served in
 * the upper row's spelling (`wordedBy`).
 */
function toldAgain(copy: JsonObject, scan: JsonObject): boolean {
  const time = (row: JsonObject) => row.observed === true || scanDay(row) || clockDay(row) ? NaN : Date.parse(String(row.occurred_at));
  const second = (row: JsonObject) => Math.floor(time(row) / 1000);
  const copyWords = longWords(copy);
  const scanWords = longWords(scan);
  if (copy.stage !== scan.stage || !copyWords.length || !scanWords.length) return false;
  if (Math.abs(time(copy) - time(scan)) <= 60_000 && otherLanguages(copy.description, scan.description)
    && !(placed(copy) && placed(scan) && placesApart(copy, scan) && !placeWithin(copy, scan) && !placeWithin(scan, copy))) return true;
  const shared = copyWords.some((word) => scanWords.includes(word));
  if (second(copy) !== second(scan) || second(copy) % 60 === 0) return false;
  const told = [...scanWords, ...textWords(scan.location)];
  return !shared || (copyWords.every((word) => told.includes(word)) && !sameWords(copy, scan));
}

/** Common scans that tell a step and not how near its recipient the parcel is. */
const BARE_STEPS: ReadonlySet<string | undefined> = new Set(['on_the_way', 'processed_sorting_center', 'processing_at_facility']);
/** Common scans that tell the parcel has come to its recipient's country, region or depot. */
const NEARER_STEPS: ReadonlySet<string | undefined> = new Set(['arrived_destination_country', 'arrived_delivery_region', 'arrived_delivery_depot']);
/** Words too short to say more than their common scan, without a number or a place in brackets. */
const BARE_WORDS = /^[^\d【】]{1,60}$/u;

/**
 * Whether a copy is served in its scan's words, as far as the common scans the two tell (`copyStep`, `scanStep`) settle
 * it. It is when it says nothing but that the parcel is on its way, in the scan's stage and within its minute: a
 * provider's "In transit" beside DPD's scan at a depot. It isn't when it alone tells how near the parcel has come: YDH tells DHL's "Die
 * Sendung wurde im Briefzentrum bearbeitet" as an arrival in the recipient's region. Null otherwise.
 */
function stepTold(copy: JsonObject, scan: JsonObject, copyStep: string | undefined, scanStep: string | undefined): boolean | null {
  const minute = Math.abs(Date.parse(String(copy.occurred_at)) - Date.parse(String(scan.occurred_at))) <= 60_000;
  if (copyStep === 'on_the_way' && minute && copy.stage === scan.stage && BARE_WORDS.test(String(copy.description)) && longWords(scan).length > 0) return true;
  return NEARER_STEPS.has(copyStep) && BARE_STEPS.has(scanStep) ? false : null;
}

/** Words that send the recipient to a message their carrier wrote to them: GOFO e-mails a form for the right address. */
const NAMES_MESSAGE = /\be-?mails?\b/iu;

/**
 * Whether a copy of a problem sends the recipient to a message (`NAMES_MESSAGE`) the scan's words don't name: TopYou
 * tells GOFO's "Indirizzo errato" with "Please check the email sent by GOFO and complete the information update form".
 * It keeps its words, and no template in their place, as only they say what the carrier waits for. Not under a scan
 * told in Chinese, which its copy in English words for the reader, the message included.
 */
function namesMessage(copy: JsonObject, scan: JsonObject): boolean {
  if (scanLanguage(scan.description) === 'zh' && scanLanguage(copy.description) === 'en') return false;
  const names = (row: JsonObject) => NAMES_MESSAGE.test(String(row.description ?? ''));
  return ['exception', 'failed_attempt'].includes(String(copy.stage)) && names(copy) && !names(scan);
}

/**
 * Whether a row served under another (`relayOf`) tells that row's scan in another language, only as progress a stage
 * before it: within a minute, plainly in another language (`otherLanguages`), from a place not apart, in a routine
 * stage before customs and before the upper row's, which tells no problem. Two carriers stage one scan apart:
 * YunExpress reads DHL's loading onto the delivery van, which DHL calls out for delivery, as in transit. A row in a
 * further stage, customs or a problem, says more and keeps its words, as one under a problem, which it may explain.
 */
function toldBelow(row: JsonObject, top: JsonObject): boolean {
  const time = (one: JsonObject) => one.observed === true || scanDay(one) || clockDay(one) ? NaN : Date.parse(String(one.occurred_at));
  const rank = (one: JsonObject) => EVENT_STAGE_ORDER.indexOf(String(one.stage));
  return rank(row) >= 0 && rank(row) < EVENT_STAGE_ORDER.indexOf('customs') && rank(row) < rank(top)
    && !['exception', 'failed_attempt', 'returned'].includes(String(top.stage))
    && longWords(row).length > 0 && longWords(top).length > 0
    && Math.abs(time(row) - time(top)) <= 60_000 && otherLanguages(row.description, top.description)
    && !(placed(row) && placed(top) && placesApart(row, top) && !placeWithin(row, top) && !placeWithin(top, row));
}

/**
 * Whether a row names more of the place than another, every word of the other's included. A postcode or a number is
 * no more of the place for a reader: 4PX adds the ZIP code, its leading zero dropped, to SpeedX's town and state.
 */
function namesMoreOfThePlace(event: JsonObject, other: JsonObject): boolean {
  const words = (row: JsonObject) => placeWords(row).filter((word) => !/^\d+$/.test(word));
  const own = words(event);
  const others = words(other);
  return others.every((word) => own.includes(word)) && own.some((word) => !others.includes(word));
}

/**
 * Whether the earlier carrier's copy tells its scan in words that read as a stage neither row is in: TopYou tells
 * GOFO's arrival at a transfer centre as "Shipment is out for delivery", in a code it means as in transit. A copy that
 * alone tells a problem keeps its words: they are why it is shown on top (`relayLeads`).
 */
function copyMisleads(copy: JsonObject, scan: JsonObject): boolean {
  const { stage, source } = wordingRead(typeof copy.description === 'string' ? copy.description : '');
  return source !== 'none' && stage !== copy.stage && stage !== scan.stage && !copyTellsProblem(copy, scan);
}

const wordingRead = remembered((description: string) => classifyWording(description));

/**
 * Whether an earlier carrier's copy in transit and the new carrier's acceptance are one hand-over scan: the same second,
 * off a minute's first, neither row dated by its day, both naming a place and the places not apart. YunExpress tells
 * GOFO France's acceptance at its sorting centre as an arrival there. The apps show the step once, in the new carrier's
 * words, and on the copy's row in transit (`relayLeads`): the acceptance on top would read as a step back from the
 * earlier carrier's scans on the way.
 */
function handOver(copy: JsonObject, scan: JsonObject, current: string): boolean {
  const second = (row: JsonObject) => row.observed === true || scanDay(row) || clockDay(row) ? NaN
    : Math.floor(Date.parse(String(row.occurred_at)) / 1000);
  return copy.stage === 'in_transit' && scan.stage === 'accepted' && scanSource(scan.provider_event_id, scan.universal_provider) === current
    && second(copy) === second(scan) && second(copy) % 60 !== 0 && placed(copy) && placed(scan) && !placesApart(copy, scan);
}

/** A letter of a script other than Latin. */
const OTHER_SCRIPT = /(?=\p{L})\P{Script=Latin}/u;

/**
 * Each relay pair as it is served: the row the apps show under the other, and that row's id
 * (`relay_of`). The earlier carrier's copy goes under the scan it repeats, unless the copy alone
 * says where it was: YunExpress and Yanwen tell Ecoscooting's scans with the town Ecoscooting's
 * own leave out, Chronopost tells DPD's with the depot. A scan past transit that the copy has not
 * reached stays on top all the same (Royal Mail's row in transit beside An Post's out for delivery).
 * Nor does a copy that alone tells a problem beside the scan's routine step (relayCopies.ts), nor one in the scan's stage and words that names
 * more of the place, nor one further on than a scan that only tells again, in its stage and words, a step its carrier
 * told before: La Poste tells Posti's deposit again whenever Posti's data reaches it, at the minute of Posti's sort.
 * Nor one in the scan's stage that names, in Latin letters, a town in the country the scan names alone, unless that
 * scan is the tracking carrier's own: Royal Mail's sorting office beside a universal provider's United Kingdom. The
 * apps show a place written in another script in it, so the country reads better there.
 * Nor one further on, that says where it was, than a scan that only registers the parcel, unless one row's words hold
 * the other's: bpost's notice that it has the parcel's data goes under Poczta Polska's posting at the office. A
 * consolidator's copy of the next carrier's notice tells that notice and stays under it.
 * Nor a posting that says where it was, the parcel's first step past registered, beside a scan in transit, unless one
 * row's words hold the other's: DHL tells Poczta Polska's posting as an arrival at its origin centre, naming the
 * country. A collection after an earlier posting, or a posting after a scan on the way, stays under it.
 * An earlier carrier's copy in transit of the new carrier's registration or acceptance is on top, placed or not, at a
 * minute's first second or not: the stage wins, as the acceptance on top would read as a step back from the scans on
 * the way and the apps' headline would fall back to an older scan. Not when the places are apart, nor when one row's
 * words hold the other's: a consolidator's copy of the next carrier's notice tells that notice and stays under it.
 * A copy with an hour is on top of a scan in its stage dated by its day alone, unless only the scan says where it was: Colis Privé
 * gives a delivery its day, JS Express the minute.
 * A copy an hour or more from its scan, on another clock, never is: the step is dated by the row on top.
 * The apps show the lower row's words, not its place. Of a scan's several copies, the first in `relays` that leads is the
 * one on top.
 */
function relayLeads(events: readonly JsonObject[], relays: Map<string, string>, current: string): Map<string, string> {
  const byId = new Map(events.map((event) => [String(event.id), event]));
  const source = (event: JsonObject) => scanSource(event.provider_event_id, event.universal_provider);
  const toldBefore = (scan: JsonObject) => events.some((other) => source(other) === source(scan) && other.stage === scan.stage
    && sameWords(other, scan) && Date.parse(String(other.occurred_at)) < Date.parse(String(scan.occurred_at)));
  const further = (copy: JsonObject, scan: JsonObject) =>
    EVENT_STAGE_ORDER.indexOf(String(copy.stage)) > EVENT_STAGE_ORDER.indexOf(String(scan.stage));
  const registeredAt = EVENT_STAGE_ORDER.indexOf('registered');
  const firstStep = (copy: JsonObject, scan: JsonObject) => {
    const start = Math.min(Date.parse(String(copy.occurred_at)), Date.parse(String(scan.occurred_at)));
    return !events.some((other) => other !== copy && other !== scan && EVENT_STAGE_ORDER.indexOf(String(other.stage)) > registeredAt
      && Date.parse(String(other.occurred_at)) < start);
  };
  const pastTransit = (scan: JsonObject, copy: JsonObject) => further(scan, copy)
    && EVENT_STAGE_ORDER.indexOf(String(scan.stage)) > EVENT_STAGE_ORDER.indexOf('in_transit');
  const namesTheTown = (copy: JsonObject, scan: JsonObject) => source(scan) !== current && placeWithin(scan, copy)
    && !placeWithin(copy, copy) && typeof copy.location === 'string' && !OTHER_SCRIPT.test(copy.location);
  // A copy an hour or more from its scan, on another clock (WanB Express tells J&T Australia's scans two hours early),
  // never leads: the step takes the time of the row on top.
  const otherClock = (copy: JsonObject, scan: JsonObject) =>
    Math.abs(Date.parse(String(copy.occurred_at)) - Date.parse(String(scan.occurred_at))) >= 59 * 60_000;
  // A hand-over: the earlier carrier's row in transit heads the new carrier's registration or acceptance, unless one
  // row's words hold the other's.
  const holds = (event: JsonObject, other: JsonObject) => wordsRead(other) !== '' && wordsWithin(event, other);
  const handedOn = (copy: JsonObject, scan: JsonObject) => copy.stage === 'in_transit'
    && (scan.stage === 'registered' || scan.stage === 'accepted') && source(scan) === current && !placesApart(copy, scan)
    && !holds(copy, scan) && !holds(scan, copy);
  const byDay = (event: JsonObject) => event.observed !== true && (scanDay(event) ?? clockDay(event)) !== null;
  const tellsTheHour = (copy: JsonObject, scan: JsonObject) => copy.stage === scan.stage && copy.observed !== true
    && byDay(scan) && !byDay(copy) && (placed(copy) || !placed(scan));
  const leads = (copy: JsonObject, scan: JsonObject) => !otherClock(copy, scan) && (tellsTheHour(copy, scan) || (placed(copy) && !placed(scan) && !pastTransit(scan, copy))
    || copyTellsProblem(copy, scan)
    || (copy.stage === scan.stage && sameWords(copy, scan) && namesMoreOfThePlace(copy, scan))
    || (copy.stage === scan.stage && namesTheTown(copy, scan))
    || (further(copy, scan) && toldBefore(scan))
    || (scan.stage === 'registered' && further(copy, scan) && placed(copy) && !wordsWithin(copy, scan) && !wordsWithin(scan, copy))
    || (copy.stage === 'accepted' && scan.stage === 'in_transit' && firstStep(copy, scan) && placed(copy)
      && !wordsWithin(copy, scan) && !wordsWithin(scan, copy))
    || handOver(copy, scan, current) || handedOn(copy, scan));
  // A scan told by several rows, or by a row that is itself told again, is one step: the first of its copies that leads
  // is on top and every other row of it goes under that one, as the apps show one row under another and no further.
  const steps = new Map<string, string[]>();
  for (const copy of relays.keys()) {
    const scan = topRow(relays, copy);
    if (scan !== copy) steps.set(scan, [...steps.get(scan) ?? [], copy]);
  }
  const shown = new Map<string, string>();
  for (const [scan, copies] of steps) {
    const head = copies.find((copy) => leads(byId.get(copy)!, byId.get(scan)!)) ?? scan;
    for (const id of [scan, ...copies]) if (id !== head) shown.set(id, head);
  }
  return shown;
}

/**
 * The rows with the place of a row under them (`relays`) where they say nothing of where they were: the apps show the
 * upper row's place alone, and TopYou's "in transit" is on top of GOFO's acceptance at its sorting centre in Paris.
 */
function withPlaceBelow(events: readonly JsonObject[], relays: ReadonlyMap<string, string>): JsonObject[] {
  const byId = new Map(events.map((event) => [String(event.id), event]));
  const below = new Map<string, JsonObject>();
  for (const [id, lead] of relays) {
    const row = byId.get(id);
    if (row && placed(row) && !below.has(lead)) below.set(lead, row);
  }
  return events.map((event) => {
    const row = placed(event) ? undefined : below.get(String(event.id));
    return row ? { ...event, location: row.location, point: row.point } : event;
  });
}

/** The stages before a parcel moves: a scan in one after another carrier's scan in transit is no step of its own. */
const BEFORE_MOVING: ReadonlySet<unknown> = new Set(['pending', 'registered', 'accepted']);

/**
 * The acceptances served in transit: a carrier taking over a parcel, its first scan past an announcement, after a scan
 * in transit on a step of its own of another named carrier that was carrying it (PostNord's acceptance after JS
 * Express's scans on the way, Hermes's after Packeta's) or of a universal provider, which tells a leg the carrier does
 * not (La Poste's acceptance after a provider's scans on the way): the timeline leaves out a provider's copies of the
 * carrier's own scans, and the carrier's own scan on the way before its acceptance keeps it as it is. It is the
 * hand-over on the way, as the scraper reads a provider's later acceptance; in its own stage the apps would headline
 * the older scan before it until the new carrier scanned again. Not after customs, whose stage the parcel keeps, nor a
 * row shown under another (`under`).
 */
function handedOverAcceptances(events: readonly JsonObject[], under: ReadonlySet<string>): Set<string> {
  const time = (event: JsonObject) => Date.parse(String(event.occurred_at));
  const named = (source: string) => !['', 'app', 'unknown'].includes(source);
  const listed = events.filter((event) => !under.has(String(event.id)) && event.stage !== 'pending' && sourceOf(event) !== 'app')
    .sort(newestFirst);
  const handed = new Set<string>();
  listed.forEach((event, index) => {
    const source = sourceOf(event);
    if (event.stage !== 'accepted' || !named(source) || !Number.isFinite(time(event))) return;
    if (events.some((other) => sourceOf(other) === source && !BEFORE_MOVING.has(other.stage) && time(other) < time(event))) return;
    const before = listed.slice(index + 1).find((other) => !BEFORE_MOVING.has(other.stage));
    if (before?.stage === 'in_transit' && time(before) < time(event) && sourceOf(before) !== '' && sourceOf(before) !== source) {
      handed.add(String(event.id));
    }
  });
  return handed;
}

/**
 * Each notice in the stage of its scan before it, with the row it is shown under (stageNotices.ts): that scan, or the
 * row the scan itself is shown under as a copy (`relays`) or a carrier's repeat. A row of a relay pair is no notice,
 * but its source's notices after it go under its step: a notice the evening after a failed delivery whose row is
 * shown under the delivery partner's own goes under that step, not under the attempt of the day before. A notice its
 * carrier sent twice is the newest of a run whose earlier row is shown under it (`repeats`): it heads that step itself.
 * One that tells of a place no other line does (`elsewhere`, see `noticesElsewhere`) is a scan with a line of its own,
 * and the notices after it go under it.
 */
function noticeLeads(events: readonly JsonObject[], relays: ReadonlyMap<string, string>,
  repeats: ReadonlyMap<string, string>, elsewhere: ReadonlySet<string> = new Set()): Map<string, string> {
  const paired = new Set([...relays.keys(), ...relays.values()]);
  const notices = stageNotices(events.map(noticeScan)
    .map((scan) => elsewhere.has(scan.id) ? { ...scan, stageSource: null, kept: false } : scan), paired);
  return new Map([...notices].map(([notice, scan]) => [notice, relays.get(scan) ?? repeats.get(scan) ?? scan] as const)
    .filter(([notice, lead]) => notice !== lead));
}

/**
 * Common scans (scanTemplates.ts) an office tells wherever the parcel is: its data, its papers and customs file, its
 * charges, what was written to or asked by its recipient, and a collection that found no parcel to take.
 */
const OFFICE_TEMPLATES: ReadonlySet<string> = new Set(['shipment_info_received', 'awaiting_delivery_company', 'shipment_data_received',
  'order_confirmed', 'shipment_data_updated', 'tracking_number_changed', 'label_created', 'sender_preparing', 'awaiting_sender',
  'awaiting_carrier_pickup', 'collection_failed', 'customs_data_sent', 'customs_data_approved', 'customs_status_updated', 'duties_due',
  'duties_paid', 'duties_paid_or_billed', 'local_carrier_notified', 'recipient_notified', 'recipient_asked', 'delivery_address_changed',
  'delivery_preference_set', 'redelivery_booked']);

/** Those of a parcel its carrier has yet to receive, told where its label was made. */
const LABEL_TEMPLATES: ReadonlySet<string> = new Set(['shipment_info_received', 'awaiting_delivery_company', 'shipment_data_received',
  'order_confirmed', 'shipment_data_updated', 'label_created', 'sender_preparing', 'awaiting_sender']);

/**
 * The same in words no template has: a label or a manifest made, the shipment's data sent, a message to the recipient,
 * the instructions they gave, and customs in the languages DHL Express writes its customs notices in, which name an
 * office on the way ahead.
 */
const OFFICE_WORDS = /\b(?:label|manifest|(?:shipment|parcel|order) (?:data|details)|delivery instructions?|inform|notif|e-?mail|sms)|custom|douan|aduan|alf[aâ]ndeg|dogan|zoll/iu;

/** Whether a place says nothing `line` doesn't, as both are shown: the same words, the same town, or the country of its place. */
function toldAt(line: JsonObject, at: ScanPlace['place'], scan: JsonObject, place: NonNullable<ScanPlace['place']>): boolean {
  return readWords(line.location) === readWords(scan.location)
    || (at?.country === place.country && (place.precision === 'country' || at.name === place.name));
}

/**
 * The notices in transit that keep a line of their own, by id: the first to tell of a place the timeline would not name
 * otherwise. The apps show a notice's words under its scan and not its place, so the depot where Royal Mail kept a
 * parcel or the town DPD's lorry passed would be lost. Only a place the map has counts: carriers also name a department
 * ("Service d'avisage") or an operation centre there, and an office tells of data, papers and messages wherever the
 * parcel is (`OFFICE_TEMPLATES`, `OFFICE_WORDS`). It changes what the page lists alone: the alerts read `stageNotices`
 * themselves, and a notice whose line would head the page stays under its scan until a later scan heads it, as it can
 * name a place ahead of the parcel ("Console not arrived", at the hub that waits for it). `under` holds the rows shown
 * under another, `notices` each notice with its lead, `places` each row's place.
 */
function noticesElsewhere(events: readonly JsonObject[], under: ReadonlySet<string>, notices: ReadonlyMap<string, string>,
  places: readonly ScanPlace[]): Set<string> {
  const placeOf = new Map(events.map((event, index) => [event, places[index]!.place]));
  const lines = events.filter((event) => !under.has(String(event.id)) && !notices.has(String(event.id)));
  const head = (listed: readonly JsonObject[]) => currentScan(listed.filter((event) => event.stage !== 'pending').sort(newestFirst));
  const elsewhere = new Set<string>();
  for (const notice of [...events].sort(newestFirst).reverse()) {
    const place = placeOf.get(notice);
    if (!place || notice.stage !== 'in_transit' || !notices.has(String(notice.id))) continue;
    const template = servedTemplate(notice)?.id;
    if ((template && OFFICE_TEMPLATES.has(template)) || OFFICE_WORDS.test(String(notice.description ?? ''))) continue;
    if (lines.some((line) => toldAt(line, placeOf.get(line) ?? null, notice, place)) || head([...lines, notice]) !== head(lines)) continue;
    lines.push(notice);
    elsewhere.add(String(notice.id));
  }
  return elsewhere;
}

/**
 * The left-out provider copies that can place each carrier scan they repeat, best first: a copy that says where it
 * was and repeats that scan alone, at the scan's minute before one a zone or a few minutes away, then the nearest.
 * Correos Chile names its own office ("OFICINA INTERNACIONAL") where providers name the town. A copy that
 * dates the scan later places none: it names where its source read the scan.
 */
function placeLenders(row: JsonObject, copyScans: ReadonlyMap<string, ReadonlySet<string>>): Map<string, JsonObject[]> {
  const events = new Map((Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord) : [])
    .map((event) => [String(event.id), event]));
  const time = (event: JsonObject) => Date.parse(String(event.occurred_at));
  const minute = (event: JsonObject) => Math.floor(time(event) / 60_000);
  const lenders = new Map<string, JsonObject[]>();
  for (const [copy, scans] of copyScans) {
    const lender = events.get(copy);
    const [scan] = scans;
    if (scans.size === 1 && lender && placed(lender) && !toldLater(lender, events.get(scan)!)) lenders.set(scan, [...lenders.get(scan) ?? [], lender]);
  }
  for (const [scan, list] of lenders) {
    const own = events.get(scan)!;
    list.sort((a, b) => Number(minute(b) === minute(own)) - Number(minute(a) === minute(own))
      || Math.abs(time(a) - time(own)) - Math.abs(time(b) - time(own)));
  }
  return lenders;
}

/**
 * An API package row as it is served. Every scan gets a `place`: where its
 * free text locates it, or null. Places are worked out when the package is
 * served, so improving the gazetteer improves every parcel, old ones
 * included. An end of the journey that no scan names is served as a country (countryLine.ts), and a delivery that names
 * no town in the town of the parcel's last round, on the owner's own routes in its address's town first (deliveryTown.ts),
 * unless `line` is false: a
 * wrapped gift's page, and what reads no map. A universal provider's copy of a confirmed carrier's scan is left
 * out (providerCopies.ts), so is Peek's own opening row once carrier scans
 * reach back to it (see `timeline`), and a row of a relay pair, a carrier's repeat of a scan or its notice in the stage
 * of the scan before it names the row it is shown under (`relay_of`, see `relayLeads`, relayCopies.ts, scanRepeats.ts and
 * stageNotices.ts). A carrier's scan that names no place the
 * gazetteer finds, such as an office, takes the place of a left-out copy of it (`placeLenders`). A placeholder
 * number's parcel is served without what was stored from it (`withoutPlaceholderAnswers`). A parcel that waits at a
 * pickup point is placed in the town of its address (pickupPlace.ts), unless the caller hides the point
 * (`pickupPlace: false`: a wrapped gift), and one on its way to the point its carrier names counts as shown with it
 * (pointAhead.ts) where the country line does, as do what the map of one that moved lately has to draw and the places of
 * its scans (placesServed.ts). The steps its carrier
 * listed before they happen and that are still ahead are served apart from the scans, each with its place
 * (`planned_events`, plannedSteps.ts and `placedSteps`), and so is the carrier that writes the timeline in advance
 * (`written_ahead_by`, `servedWrittenAhead`), with the steps it wrote whose time has passed (`written_ahead_events`,
 * `servedWrittenSteps`) and, once the delivery it wrote passed long ago with no real scan since, when Peek stopped
 * checking the parcel on schedule (`checks_stopped_at`, `writtenDeliveryChecksStop`). `news_at` dates the parcel's latest scan as Peek stored it (`newsAt`), and `checked_at` when Peek
 * last heard from its carrier (checkedAt.ts). `latest_notice` names the newest row its carrier dated after the scan
 * the apps head it with (stageNotices.ts). A parcel whose carrier's
 * site is down says so (`carrier_outage`, carrierOutages.ts, without the link it was given where `storedLink` is false), one whose expected day passed up to a week ago names
 * it (`expected_delivery_passed`, passedEstimate.ts), one out for delivery says when that round and its day are over
 * (`delivery_round_ends_at`, `delivery_round_over_at`, deliveryRound.ts) and whether its carrier says it goes to a shop or a
 * locker (`round_to_pickup_point`, roundToPoint.ts), one with no flight or customs ahead says so (`past_borders`,
 * pastBorders.ts), one waiting at a pickup point names the last
 * day to collect it where its carrier states one (`pickup_deadline`, collectBy.ts) or, after three weeks without a word, the scan since which it
 * waits (`waiting_scan`, longWait.ts), and when that point is open (`pickup_hours`, pickupHours.ts), one on its way back to its sender the scan that started
 * the return (`return_scan`, returnInProgress.ts), which leaves it without an expected day, steps ahead, a pickup point or
 * a town it is addressed to, one sent back by a carrier that is not known to say when its sender has it says so
 * (`sent_back`, sentBack.ts), either of them or one returned names the scan that says why (`return_reason_scan`, returnReason.ts), one whose carrier waits for the right address says so, with who can give
 * it (`delivery_request`, deliveryRequest.ts), one that shows nothing before its owner gives a detail its carrier needs
 * names it (`needs_detail`, neededDetail.ts), its import charges link the page to pay them only on the carrier's own
 * site while they are owed (`withPaymentPage`),
 * and one Peek has a strong hint for says when Peek thinks it will
 * come (`peek_ai`, peekAi.ts), unless its carrier has planned the delivery among its steps or writes the timeline
 * ahead, or the caller shows no estimate (`peekAi: false`: emails, friends' passports, a link's preview); a caller that only
 * asks whether there is one doesn't count it as shown (`peekAi: 'uncounted'`). The owner's own routes also name the town
 * the parcel is addressed to (`destination: true`, `destination_place`, destinationPlace.ts), which no one else reads.
 * Who took the parcel is named where the carrier's words name someone (`withReceivedBy`). A parcel an app added from a
 * shop says so (`shop`) and shows the updates the phone read beside the server's (shopImport/served.ts). One its owner
 * marked as delivered is served with the mark while nothing its carrier said overtook it (`marked_delivered_at`,
 * `servedMark`), and with no passed day, delivery round, Peek AI estimate or trouble at its carrier.
 */
export function withEventPlaces(row: JsonObject, { peekAi: withPeekAi = true, destination: withDestination = false, storedLink = true, line = true, pickupPlace = true }:
  { peekAi?: boolean | 'uncounted'; destination?: boolean; storedLink?: boolean; line?: boolean | 'uncounted'; pickupPlace?: boolean } = {}): JsonObject {
  row = withReceivedBy(withShopReading(row));
  const { shown, placed, news } = timelineOf(row);
  const checked = checkedAt(row);
  const marked = servedMark(row, shown);
  const told: JsonObject = 'marked_delivered_at' in placed || 'saved_stage' in placed ? { ...placed } : placed;
  delete told.saved_stage;
  if (!marked) delete told.marked_delivered_at;
  let served = news || checked ? { ...told, ...news ? { news_at: news } : {}, ...checked ? { checked_at: checked } : {} } : told;
  // With the parcel's stage, which an account's read names `saved_stage`: a carrier's plan ends with its delivery there too.
  const answered: JsonObject = { ...withoutPlaceholderAnswers(row), current_stage: savedStage(row) };
  const ahead = servedWrittenAhead(answered);
  const written = ahead ? placedSteps(row, servedWrittenSteps(answered, shown)) : [];
  const stopped = ahead ? writtenDeliveryChecksStop(answered, shown) : null;
  const outage = marked ? null : servedCarrierOutage(row, shown, { storedLink });
  const refusal = marked || outage ? null : servedCarrierRefusal(row, shown, { storedLink });
  const back = marked ? null : returnScan(served, shown);
  const sentBack = !marked && servedSentBack(served, shown, back !== null);
  const why = back || sentBack || answered.current_stage === 'returned' ? returnReason(served, shown, back) : null;
  if (pickupPlace && !back && !sentBack) served = withPickupPlace(row, served);
  const needed = marked ? null : neededDetail(row, answered.current_stage);
  const pickupAsk = !marked && !back && !sentBack && servedPickupAsk(answered);
  const refusedPostcode = !marked && postcodeFindsNothing(row, answered.current_stage) ? withRefusedPostcode(served) : null;
  // A parcel its owner has in hand is expected no more, nor is one on its way back, whose steps to its reader and pickup
  // point no longer hold.
  const planned = back ? [] : placedSteps(row, servedPlannedSteps(answered, shown));
  const passed = marked || back ? null : passedEstimateDay(row, served);
  const round = marked || back ? null : deliveryRound(row, served);
  const toPoint = !marked && !back && !sentBack && roundToPoint(row, served, shown);
  const lastDay = marked || back ? null : shownLastDay(row, served, deliveryToday(row, new Date()));
  const waiting = marked || back || sentBack ? null : waitingScan(row, served, lastDay);
  const hours = marked || back || sentBack ? null : servedPickupHours(row, served);
  const request = marked || back || sentBack ? null : deliveryRequest(row, served, shown);
  const past = !marked && !back && !sentBack && pastBorders(row, served, shown);
  // A carrier that has planned the delivery has given its word: Peek AI's calls are made against the carrier's date. One
  // that writes the timeline ahead gives no scans to read: the apps tell the reader its steps are estimates.
  const ai = marked || back || !withPeekAi || ahead || planned.some((step) => DELIVERY_STEPS.has(String(step.stage))) ? null
    : peekAi(row, request ? { ...served, delivery_request: request as unknown as JsonObject } : served, withPeekAi !== 'uncounted');
  const town = withDestination && !back ? destinationPlace(row, served) : null;
  if (line === true && !marked && !back && !sentBack) countPointAhead(served, answered.current_stage);
  // Last: a round's clock and an estimate read where the carrier's own words put a scan.
  const drawn = line && !back && !sentBack
    ? withDeliveryTown(row, withCountryLine(row, served, shown, line !== 'uncounted'), { count: line !== 'uncounted', owner: withDestination }) : served;
  if (line === true) countPlaces(row, drawn, shown);
  if (!planned.length && !ahead && !outage && !refusal && !passed && !round && !toPoint && !past && !lastDay && !waiting && !hours && !request && !back && !sentBack && !why && !needed && !pickupAsk && !refusedPostcode && !ai && !town) return drawn;
  return { ...drawn, ...planned.length ? { planned_events: planned } : {}, ...ahead ? { written_ahead_by: ahead } : {},
    ...town ? { destination_place: town } : {},
    ...written.length ? { written_ahead_events: written } : {}, ...stopped ? { checks_stopped_at: stopped } : {}, ...outage ? { carrier_outage: outage } : {},
    ...refusal ? { carrier_refusal: refusal } : {}, ...needed ? { needs_detail: needed } : {},
    ...pickupAsk ? { pickup_postcode_asked: true } : {}, ...refusedPostcode,
    ...passed ? { expected_delivery_passed: passed } : {}, ...round ? { delivery_round_ends_at: round.ends, delivery_round_over_at: round.over } : {}, ...toPoint ? { round_to_pickup_point: true } : {}, ...past ? { past_borders: true } : {},
    ...lastDay ? { pickup_deadline: lastDay } : {}, ...waiting ? { waiting_scan: waiting } : {}, ...hours ? { pickup_hours: hours as unknown as JsonObject } : {}, ...request ? { delivery_request: request as unknown as JsonObject } : {}, ...back ? { return_scan: back, expected_delivery: null, ...withoutPickupPoint(served) } : {}, ...sentBack ? { sent_back: true } : {}, ...why ? { return_reason_scan: why } : {},
    ...ai ? { peek_ai: ai as unknown as JsonObject } : {} };
}

/** The row with its import charges' page to pay them only while they are owed, on the carrier's own site (`paymentPage`). */
function withPaymentPage(row: JsonObject): JsonObject {
  const { carrier_data: data } = row;
  if (!isRecord(data) || !isRecord(data.import_charges) || !('payment_url' in data.import_charges)) return row;
  const charges = { ...data.import_charges };
  const page = paymentPage(charges);
  if (page) charges.payment_url = page.url;
  else delete charges.payment_url;
  return { ...row, carrier_data: { ...data, import_charges: charges } };
}

/** The served row's carrier data naming its own carrier as one that found no parcel with its postcode (`postcodeFindsNothing`). */
function withRefusedPostcode({ carrier, carrier_data: data }: JsonObject): JsonObject | null {
  if (!isRecord(data) || !isRecord(data.routing)) return null;
  return { carrier_data: { ...data, routing: { ...data.routing, postcode_refused: { carrier } as JsonObject } } };
}

/** The served row's carrier data without the pickup point the parcel went to before its return. */
function withoutPickupPoint({ carrier_data: data }: JsonObject): JsonObject {
  if (!isRecord(data) || !('pickup_point' in data)) return {};
  const rest = { ...data };
  delete rest.pickup_point;
  return { carrier_data: rest };
}

const SETTLED_STAGES: ReadonlySet<string> = new Set(['delivered', 'returned']);

/**
 * When its owner marked the parcel as delivered, or null: a mark is served while what its carrier said last neither
 * delivers nor returns the parcel and is no newer than the mark. The database takes a mark away as such a row is
 * stored (20261215180000_marked_delivered.sql); a mark made after it is left out here. Peek's own rows say nothing.
 * Nor does a scan stored before the mark that a clock read ahead dates after it: its owner marked the parcel over it,
 * and the database keeps the mark, with the parcel off the schedule.
 */
export function servedMark(row: JsonObject, shown: readonly JsonObject[]): string | null {
  const mark = typeof row.marked_delivered_at === 'string' ? row.marked_delivered_at : null;
  const at = mark === null ? NaN : Date.parse(mark);
  if (!Number.isFinite(at)) return null;
  let last: JsonObject | null = null;
  for (const event of shown) {
    if (isOwnRow(event)) continue;
    if (Date.parse(String(event.occurred_at)) > at && !(Date.parse(String(event.stored_at)) <= at)) return null;
    if (!last || Date.parse(String(event.occurred_at)) >= Date.parse(String(last.occurred_at))) last = event;
  }
  return last && SETTLED_STAGES.has(String(last.stage)) ? null : mark;
}

let peekAiReported = false;
const DELIVERY_STEPS: ReadonlySet<string> = new Set(['out_for_delivery', 'delivered']);

/** The call each parcel was last counted with, the newest last; a list left open asks for its parcels every 30 seconds. */
const countedCalls = new Map<string, string>();
const COUNTED_PARCELS = 50_000;

/** Counts a parcel's estimate, and keeps it to be stored, once a day for each call, however often it is served. */
function countPeekAi(row: JsonObject, made: PeekAiCall): void {
  const { ai } = made;
  const call = `${new Date().toISOString().slice(0, 10)}|${ai.says}|${ai.why}|${ai.ends_at ?? ''}`;
  const parcel = typeof row.id === 'string' ? row.id : '';
  if (parcel && countedCalls.get(parcel) === call) return;
  if (parcel) {
    countedCalls.delete(parcel);
    countedCalls.set(parcel, call);
    if (countedCalls.size > COUNTED_PARCELS) countedCalls.delete(countedCalls.keys().next().value!);
  }
  recordPeekAiServed(ai.says);
  noteShownEstimate(row, made);
}

/** Peek AI's estimate for the served row, or null; a failure leaves the parcel served without it, reported once. */
function peekAi(row: JsonObject, served: JsonObject, counted: boolean): PeekAiCall['ai'] | null {
  try {
    const made = peekAiCall(row, served);
    if (made && counted) countPeekAi(row, made);
    return made?.ai ?? null;
  } catch (error) {
    if (!peekAiReported) captureOperationalError(error, { component: 'api', operation: 'peek_ai' });
    peekAiReported = true;
    return null;
  }
}

/**
 * When the parcel's latest scan was first stored (`news_at`), or null without a scan, which leaves it out: the time the list's mark of a
 * parcel with news compares with the owner's last opening of it (`seen_at`). The latest scan is the one its carrier
 * dates last, so older history filled in later is no news. A row the timeline shows under another (`under`, by id:
 * a relay copy, a carrier's repeat or its notice) tells that row's step, and so does a provider's copy the timeline
 * leaves out once the carrier tells the scan itself (`copied`, by the scan's id): the step counts from when the first
 * of them was stored. One shown under a later scan of its own (`laterLeads`) is a step too. Of the steps at the
 * latest moment, one in a stage none stored before it is in, or in other words from the same source, is a scan of its
 * own and news when it arrives; another source's copy of one is not. Peek's own rows are no scans.
 */
export function newsAt(shown: readonly JsonObject[], copied: ReadonlyMap<string, string> = new Map(),
  under: ReadonlyMap<string, string> = new Map()): string | null {
  const byId = new Map(shown.map((event) => [String(event.id), event]));
  const steps = new Map<string, { scan: JsonObject; time: number; stored: string }>();
  for (const event of shown) {
    const id = String(event.id);
    const time = Date.parse(String(event.occurred_at));
    const at = earlier(typeof event.stored_at === 'string' ? event.stored_at : null, copied.get(id) ?? null);
    if (isOwnRow(event) || at === null || !Number.isFinite(time)) continue;
    const lead = under.get(id) ?? id;
    const step = steps.get(lead);
    if (step) {
      step.time = Math.max(step.time, time);
      step.stored = earlier(step.stored, at)!;
    } else steps.set(lead, { scan: byId.get(lead) ?? event, time, stored: at });
  }
  const latest = Math.max(...[...steps.values()].map((step) => step.time));
  const told: JsonObject[] = [];
  let news: string | null = null;
  for (const step of [...steps.values()].filter((step) => step.time === latest)
    .sort((a, b) => Date.parse(a.stored) - Date.parse(b.stored))) {
    if (!told.some((scan) => sameScan(scan, step.scan))) news = step.stored;
    told.push(step.scan);
  }
  return news;
}

/** The news visible on a shared timeline after removing recipient-only rows. */
export function visibleNewsAt(row: JsonObject, ids: ReadonlySet<string>): string | null {
  const copyScans = providerCopyScans(row);
  const { steps } = timelineOf(withReceivedBy(withShopReading(row)));
  return newsAt(shownEvents(row, copyScans.keys()).filter((event) => ids.has(String(event.id))), storedAsCopies(row, copyScans), steps);
}

/** Two rows of one moment tell one scan when they are in one stage, from two sources or in the same words. */
function sameScan(a: JsonObject, b: JsonObject): boolean {
  return a.stage === b.stage && (scanSource(a.provider_event_id, a.universal_provider) !== scanSource(b.provider_event_id, b.universal_provider)
    || String(a.description ?? '').trim() === String(b.description ?? '').trim());
}

/** Each served row shown under another, with that row's id (`relay_of`). */
function shownUnder(served: JsonObject): Map<string, string> {
  const events = Array.isArray(served.tracking_events) ? served.tracking_events.filter(isRecord) : [];
  return new Map(events.flatMap((event) => typeof event.relay_of === 'string' ? [[String(event.id), event.relay_of] as const] : []));
}

function earlier(a: string | null, b: string | null): string | null {
  return a === null || (b !== null && Date.parse(b) < Date.parse(a)) ? b : a;
}

/**
 * When a universal provider's copy of each carrier scan was first stored, for the scans the timeline shows in the
 * carrier's own row (`providerCopyScans`): the provider may have told the scan hours before the carrier answered.
 */
function storedAsCopies(row: JsonObject, copyScans: ReadonlyMap<string, ReadonlySet<string>>): Map<string, string> {
  const events = new Map((Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord) : [])
    .map((event) => [String(event.id), event]));
  const first = new Map<string, string>();
  for (const [copy, scans] of copyScans) {
    const stored = events.get(copy)?.stored_at;
    if (typeof stored !== 'string') continue;
    for (const scan of scans) first.set(scan, earlier(first.get(scan) ?? null, stored)!);
  }
  return first;
}

/**
 * Planned steps with the place each one's location names, found as a scan's from the parcel's destination and
 * carriers, so the apps name its town as they name a scan's (a place written in another script is shown by it). No
 * map shows them. Without the gazetteer they are served as listed.
 */
function placedSteps(row: JsonObject, steps: JsonObject[]): JsonObject[] {
  if (!steps.length) return steps;
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  try {
    const destination = typeof data.destination_country === 'string' ? data.destination_country : null;
    const carriers = [data.active_tracking_carrier, row.carrier].filter((carrier): carrier is string => typeof carrier === 'string');
    const locations = steps.map((step) => typeof step.location === 'string' ? step.location : null);
    const places = placesForEvents(locations, { destinationCountry: destination, carriers });
    const written = writtenPlaces(locations, places.map((place) => place?.country), parcelCountries(destination, carriers));
    return steps.map((step, index) => {
      const template = step.template as { id: string } | undefined;
      return { ...step, ...template ? { template: templateInCountry(template, places[index]?.country, destination) } : {},
        place: places[index] ?? null, ...written[index] ? { written_place: written[index] } : {} };
    });
  } catch (error) {
    if (!reported) captureOperationalError(error, { component: 'api', operation: 'locate_event_places' });
    reported = true;
    return steps;
  }
}

/** The countries a parcel's scans may be in, as the place lookup takes them: its destination and its carriers' home countries. */
function parcelCountries(destination: string | null, carriers: readonly string[]): string[] {
  return [...new Set([destination, ...carriers.flatMap((carrier) => CARRIER_DEFINITIONS[carrier as CarrierId]?.countries ?? [])]
    .filter((country): country is string => Boolean(country)))];
}

/**
 * How each location's words read (`written_place`), by the scraper's reader, so the apps read them as the web does
 * without a reader of their own: the country they name and the rest of them, read against the country the gazetteer
 * placed the scan in and the parcel's `countries` (`trackingPlace`; "BENTIVOGLIO (BO)" on a parcel to Italy is in
 * Italy). Scans in order, with `times`, also get the country the passport counts (`passport_country`,
 * `trackingLocationCountries`, which weighs the scans around each one and drops a code the parcel could not have reached:
 * `implausible` hears of each one dropped).
 */
function writtenPlaces(locations: readonly (string | null)[], placed: readonly (string | null | undefined)[], countries: readonly string[],
  times?: readonly (string | null)[], implausible?: (index: number) => void): (JsonObject | null)[] {
  const passport = times ? trackingLocationCountries(locations.map((location, index) =>
    ({ location, time: times[index], placed: placed[index] ?? null })), countries) : null;
  passport?.forEach((read, index) => { if (read.implausible) implausible?.(index); });
  return locations.map((location, index) => {
    if (!location?.trim()) return null;
    const { country, place } = trackingPlace(location, { placed: placed[index] ?? null, countries });
    const stamp = passport?.[index]?.country;
    return { ...country ? { country } : {}, name: place, ...stamp ? { passport_country: stamp } : {} };
  });
}

/** A place written as a code alone, as an airport's ("AMS") or a Chinese province's or city's ("SH"). */
const CODE_ALONE = /^[A-Z]{2,3}$/;

/**
 * How a location's words read (`writtenPlaces`), a code, alone or with its country, by the town it was placed in: "AMS"
 * and "AMS, NL" are Amsterdam. A town that shares its country's name reads as the country alone, as that name in words
 * does: "HKG" is Hong Kong, said once.
 */
function placedCodeName(location: unknown, place: EventPlace | null, written: JsonObject): JsonObject {
  if (place?.precision !== 'city' || typeof location !== 'string') return written;
  if (!CODE_ALONE.test(location.trim()) && !(written.country === place.country && CODE_ALONE.test(String(written.name)))) return written;
  const named = trackingPlace(place.name);
  return { ...written, country: place.country, name: named.country === place.country ? named.place : place.name };
}

const countedImplausible = new Set<string>();
const COUNTED_IMPLAUSIBLE = 50_000;

/**
 * Counts a scan whose words name a country the parcel could not have reached (`place_country_implausible_total`), once
 * per scan however often it is served, by the carrier whose words they are: the scan's source, or the parcel's carrier
 * for a universal provider's copy or Peek's own row.
 */
function countImplausible(row: JsonObject, event: JsonObject): void {
  const id = String(event.id ?? '');
  if (!id || countedImplausible.has(id)) return;
  countedImplausible.add(id);
  if (countedImplausible.size > COUNTED_IMPLAUSIBLE) countedImplausible.delete(countedImplausible.values().next().value!);
  recordPlaceCountryImplausible(scanCarrier(row, event));
}

/** Each of a stored parcel's rows its timeline shows as a line under another row, with that row's id. */
export function rowsShownUnder(row: JsonObject): Map<string, string> {
  return shownUnder(timelineOf(row).placed);
}

/** What a stored row's own scans say, whenever it is read: nothing here reads the clock, an outage or Peek AI. */
interface Timeline {
  /** The scans its timeline shows (`shownEvents`). */
  shown: JsonObject[];
  /** The row with those scans placed and worded as they are served (`placedEvents`). */
  placed: JsonObject;
  /** The rows that tell another's step, with its id: those shown under another, but one each was news of its own (`laterLeads`). */
  steps: ReadonlyMap<string, string>;
  /** When its latest scan was first stored (`newsAt`). */
  news: string | null;
}

/**
 * The timelines last served, by the stored row each was read from, the one served last at the end. A list left open
 * asks for its parcels every 30 seconds, one opened again after hours finds most of them as they were, and working their
 * timelines out takes longer than the rest of the request.
 * One for the process: Next compiles the routes and the background work into different module instances.
 */
const keptKey = Symbol.for('peek.servedTimelines');
const processState = globalThis as typeof globalThis & { [keptKey]?: { timelines: Map<string, Timeline & { servedAt: number }>; scans: number } };
// `next dev` reads this module again when the code changes: what the old code made of a row goes.
if (process.env.NODE_ENV === 'development') delete processState[keptKey];
const kept = processState[keptKey] ??= { timelines: new Map(), scans: 0 };
/** Scans kept in all, about a kilobyte each. */
const KEPT_SCANS = 40_000;
/** A timeline nobody asked for this long is let go, as is the one of a row that changed since. */
const KEPT_MS = 12 * 60 * 60_000;
/** Rows whose scans could not be placed: the next read tries again. */
const unplaced = new WeakSet<JsonObject>();

/** The timeline of a stored row, worked out again only when anything of the row changed. */
function timelineOf(row: JsonObject): Timeline {
  if (!Array.isArray(row.tracking_events) || !row.tracking_events.length) return readTimeline(row);
  const key = hash('sha256', JSON.stringify(row), 'base64');
  const now = performance.now();
  const known = kept.timelines.get(key);
  const timeline = known ?? readTimeline(row);
  if (known) forget(key, known);
  if (!unplaced.has(timeline.placed)) {
    kept.timelines.set(key, { ...timeline, servedAt: now });
    kept.scans += scansOf(timeline);
  }
  for (const [oldest, last] of kept.timelines) {
    if (kept.scans <= KEPT_SCANS && last.servedAt > now - KEPT_MS) break;
    forget(oldest, last);
  }
  // The caller's own rows: what one read does to them changes no other.
  const { placed, shown, news, steps } = timeline;
  return { news, steps, shown: [...shown], placed: { ...placed, tracking_events: (placed.tracking_events as JsonObject[]).map((event) => ({ ...event })) } };
}

/** What a timeline takes of `KEPT_SCANS`: a parcel with no scan to show takes room too. */
const scansOf = ({ shown }: Timeline) => shown.length + 1;

function forget(key: string, timeline: Timeline): void {
  kept.timelines.delete(key);
  kept.scans -= scansOf(timeline);
}

function readTimeline(row: JsonObject): Timeline {
  const copyScans = providerCopyScans(row);
  const shown = shownEvents(row, copyScans.keys());
  const { placed, steps } = placedEvents(row, shown, copyScans);
  return { shown, placed, steps, news: newsAt(shown, storedAsCopies(row, copyScans), steps) };
}

/** The row with the scans its timeline shows (`events`) placed and worded as they are served, and their steps. `copyScans` are its provider copies. */
function placedEvents(row: JsonObject, events: readonly JsonObject[], copyScans: ReadonlyMap<string, ReadonlySet<string>>): Pick<Timeline, 'placed' | 'steps'> {
  const stored = row;
  row = withoutPlaceholderAnswers(withPaymentPage(withoutServiceData(row, events)));
  if (!Array.isArray(row.tracking_events) || !row.tracking_events.length) return { placed: row, steps: new Map() };
  const relayed = relayCopies({ ...row, tracking_events: events });
  const twins = new Map([...relayed, ...providerTwins(events, new Set([...relayed.keys(), ...relayed.values()]))]);
  const translated = languageTwins(events.map(asStored), new Set([...twins.keys(), ...twins.values()]));
  const pairs = new Map([...twins, ...translated]);
  const current = currentCarrier(row);
  const relays = relayLeads(events, pairs, current);
  const apart = new Set([...relays.keys(), ...relays.values()]);
  const { leads: repeats, starts } = repeatFolds(events, apart, heldRows(stored));
  const located = withPlaceBelow(events, relays);
  const places = scanPlaces(stored, row, located, relays, copyScans);
  const folded = noticeLeads(events, relays, repeats);
  const elsewhere = places ? noticesElsewhere(events, new Set([...relays.keys(), ...repeats.keys()]), folded, places) : new Set<string>();
  const notices = elsewhere.size ? noticeLeads(events, relays, repeats, elsewhere) : folded;
  const byId = new Map(events.map((event) => [String(event.id), event]));
  // The apps show a relay row's words under the other row unless they are that row's: in the same words spelt
  // otherwise, it is served in the other row's spelling, so they are shown once. So is an earlier carrier's copy whose
  // words read as a stage neither row is in, that tells the scan's stage and nothing more (`toldAgain`), or that tells
  // the new carrier's acceptance at its second and place (`handOver`), in the words of the carrier whose scan it tells,
  // whichever row is on top. Such a row takes the template of the row whose words it is served in too, so a reader of
  // another language reads both rows in the same words and the step once (YunExpress tells J&T Germany's English
  // scans in German at their second: the German reader read J&T's template in German and J&T's English words under it).
  // A scan stored in Chinese and in English (`languageTwins`) is served in the English words on both rows. A copy that
  // alone names a message to the recipient (`namesMessage`) keeps its words.
  const asking = new Set([...pairs].filter(([copy, scan]) => namesMessage(byId.get(copy)!, byId.get(scan)!)).map(([copy]) => copy));
  const stepOf = (event: JsonObject) => servedTemplate(event, stored.carrier)?.id;
  const retold = new Map([...pairs].map(([copy, scan]) => [byId.get(copy)!, byId.get(scan)!] as const)
    .filter(([copy]) => !asking.has(String(copy.id))).filter(([copy, scan]) => translated.has(String(copy.id)) || copyMisleads(copy, scan)
      || (stepTold(copy, scan, stepOf(copy), stepOf(scan)) ?? (toldAgain(copy, scan) && !copyTellsProblem(copy, scan))) || handOver(copy, scan, current))
    .map(([copy, scan]) => [String(copy.id), scan]));
  // A step told in Chinese and in English is served in the English words, whichever row is on top: more readers read them.
  const english = new Map([...retold].flatMap(([copy, scan]) => scanLanguage(scan.description) === 'zh'
    && scanLanguage(byId.get(copy)!.description) === 'en' ? [[String(scan.id), byId.get(copy)!] as const] : []));
  // The row whose words a row is served in: its own, or those of the scan it tells.
  const told = (event: JsonObject) => {
    const words = retold.get(String(event.id)) ?? event;
    return english.get(String(words.id)) ?? words;
  };
  // A forwarder's copy on top of its carrier's scan is read as that scan, whose words it is served in: iMile receives a
  // parcel and has it arrive at the centre half a minute later, whichever of the four rows are on top. A copy that
  // moved is no announcement.
  const asRead = (event: JsonObject): JsonObject => {
    const words = told(event);
    return words === event || words.stage === 'registered' ? event
      : { ...words, id: event.id, occurred_at: event.occurred_at, location: event.location || words.location };
  };
  // Two of the rows left that read as one line are shown as the newer, with what each has under it.
  const headed = new Set([...relays.keys(), ...repeats.keys(), ...notices.keys()]);
  const lines = lineLeads(events.filter((event) => !headed.has(String(event.id))).sort(newestFirst).map(asRead), heldRows(stored), stored.carrier);
  for (const [id, lead] of lines) if (starts.has(id) && !starts.has(lead)) starts.set(lead, starts.get(id)!);
  const steps = new Map(events.flatMap(({ id }): [string, string][] => {
    const lead = relays.get(String(id)) ?? notices.get(String(id)) ?? repeats.get(String(id));
    const line = lines.get(lead ?? String(id)) ?? lead;
    return line ? [[String(id), line]] : [];
  }));
  // Of the rows left, the announcements of a parcel nobody has yet are shown as the newest, whoever tells them, and a scan as the one its carrier moves it on with.
  // Two of one instant go in the apps' order (`sortEventsDesc`): the database gives them in any.
  const later = laterLeads(events.filter((event) => !steps.has(String(event.id)))
    .sort((left, right) => newestFirst(left, right) || String(right.id).localeCompare(String(left.id))).map(asRead), heldRows(stored), stored.carrier);
  // Such an announcement says since when it was told, as a parcel that sat does: from its oldest row, or the first of that row's own run.
  const timeOf = new Map(events.map((event) => [String(event.id), Date.parse(String(event.occurred_at))]));
  const stageOf = new Map(events.map((event) => [String(event.id), event.stage]));
  for (const lead of new Set(later.values())) {
    const rows = [lead, ...[...later].flatMap(([id, top]) => top === lead && stageOf.get(id) === stageOf.get(lead) ? [id] : [])];
    const first = rows.map((id) => starts.get(id) ?? id).reduce((oldest, id) => timeOf.get(id)! < timeOf.get(oldest)! ? id : oldest);
    if (timeOf.get(lead)! - timeOf.get(first)! > RUN_MS) starts.set(lead, first);
  }
  const under = new Set([...steps.keys(), ...later.keys()]);
  const latest = latestNotice(events, under, new Set(relays.keys()));
  row = latest ? { ...row, latest_notice: latest } : row;
  const wordedBy = (event: JsonObject, under: JsonObject | undefined) => {
    const own = told(event);
    const other = under && told(under);
    return other && sameWords(own, other) && own.description !== other.description ? other : own;
  };
  // A row under another that tells its scan in another language a stage before it (`toldBelow`) and the row above are
  // served in the same words, so the step shows once: those of the one that reads in every language (a template), the
  // upper row's when both or neither do.
  const below = new Map<string, JsonObject>();
  for (const [id, lead] of relays) {
    const row = byId.get(id);
    const top = byId.get(lead);
    if (!row || !top || !toldBelow(row, top)) continue;
    const reads = (event: JsonObject) => servedTemplate({ ...told(event), stage: top.stage }, stored.carrier) !== undefined;
    const words = reads(top) || !reads(row) ? told(top) : told(row);
    below.set(id, words);
    if (!below.has(lead)) below.set(lead, words);
  }
  const handed = handedOverAcceptances(events, under);
  const tellers = scanTellers(events, stored);
  const staged = (event: JsonObject): JsonObject => handed.has(String(event.id)) ? { ...event, stage: 'in_transit' } : event;
  const wordsOf = (event: JsonObject, relayOf: string | undefined) =>
    below.get(String(event.id)) ?? wordedBy(event, relayOf ? byId.get(relayOf) : undefined);
  const shown = (event: JsonObject) => {
    const relayOf = relays.get(String(event.id));
    const step = steps.get(String(event.id));
    const words = wordsOf(event, relayOf);
    // A row in the words of the row it is shown under reads as that one, whatever its own stage, so the step shows once.
    const top = relayOf ? byId.get(relayOf) : undefined;
    const line = top && wordsOf(top, relays.get(relayOf!)).description === words.description ? top : event;
    const row = served(words === event ? staged(event) : { ...staged(event), description: words.description }, stored.carrier,
      later.get(step ?? String(event.id)) ?? step, starts.get(String(event.id)), { ...words, stage: staged(line).stage });
    if (top && asking.has(String(event.id))) delete row.template;
    const teller = tellers.get(sourceOf(words));
    // The language of a carrier's words that no template turns into the reader's, for the apps to name the step above them.
    // A notice that keeps the stage of the scan before it ("Your address has been updated") tells no step to name.
    const language = row.template || isOwnRow(event) || keptStage(event.kept_stage) ? null : wordingLanguage(row.description);
    return { ...row, ...language ? { wording_language: language } : {}, ...teller ? { carrier: teller } : {} };
  };
  // A map is a nice extra: the parcel still loads without one.
  if (!places) {
    const plain = { ...row, tracking_events: events.map(shown) };
    unplaced.add(plain);
    return { placed: plain, steps };
  }
  const destination = isRecord(stored.carrier_data) && typeof stored.carrier_data.destination_country === 'string' ? stored.carrier_data.destination_country : null;
  // Once a scan stood in the destination's country, an arrival elsewhere isn't on the way there: the parcel goes back, or its carrier named the wrong destination.
  const there = destination === null ? undefined : events.filter((event, index) => event.stage !== 'pending' && event.stage !== 'registered'
    && inCountry(places[index]!.place?.country, destination)).map((event) => String(event.occurred_at)).sort()[0];
  const countries = new Map(events.map(({ id, occurred_at }, index) =>
    [String(id), there !== undefined && String(occurred_at) > there ? undefined : places[index]!.place?.country]));
  return { steps, placed: {
    ...row,
    tracking_events: events.map((event, index) => {
      const { place, written } = places[index]!;
      const line = shown(event) as JsonObject & { template?: { id: string } };
      // A copy reads as the scan it is shown under, wherever each was.
      const template = line.template && templateInCountry(line.template, countries.get(relays.get(String(event.id)) ?? String(event.id)), destination);
      return { ...line, ...template ? { template } : {}, ...located[index] !== event ? { location: located[index]!.location } : {}, place,
        ...written ? { written_place: written } : {} };
    }),
  } };
}

/**
 * The carriers that told a parcel's scans, by their source, for the apps to name where they quote one or say who takes
 * the parcel back: none while the carrier its page names, which is the one followed too, told them all. A universal
 * provider's rows don't say whose they are.
 */
function scanTellers(events: readonly JsonObject[], row: JsonObject): ReadonlyMap<string, CarrierId> {
  const known = new Set(events.map(sourceOf).filter((source) => source !== 'unknown' && Object.hasOwn(CARRIER_DEFINITIONS, source)));
  const followed = currentCarrier(row);
  const alone = earlierCarrier(row) === null && [...known].every((source) => source === followed);
  return new Map(alone ? [] : [...known].map((source) => [source, source as CarrierId]));
}

/** Where a scan was, as it is served: its place, or null, and the country or town its words don't write (`writtenPlaces`). */
type ScanPlace = { place: ReturnType<typeof placesForEvents>[number]; written: ReturnType<typeof writtenPlaces>[number] | null };

/**
 * The place of each scan of a row (`events`, the rows its timeline shows as `withPlaceBelow` leaves them), in their
 * order, or null when they could not be placed. `relays` are its relay rows, `copyScans` its provider copies.
 */
function scanPlaces(stored: JsonObject, row: JsonObject, events: readonly JsonObject[], relays: ReadonlyMap<string, string>,
  copyScans: ReadonlyMap<string, ReadonlySet<string>>): ScanPlace[] | null {
  const carrierData = isRecord(row.carrier_data) ? row.carrier_data : {};
  const byId = new Map(events.map((event) => [String(event.id), event]));
  try {
    const ordered = [...events].sort((a, b) => String(a.occurred_at).localeCompare(String(b.occurred_at))
      || laterAtOneInstant({ stage: b.stage, tie: b.tie_order }, { stage: a.stage, tie: a.tie_order }));
    const destination = typeof carrierData.destination_country === 'string' ? carrierData.destination_country : null;
    const carriers = [carrierData.active_tracking_carrier, row.carrier].filter((carrier): carrier is string => typeof carrier === 'string');
    const locate = (where: readonly JsonObject[]) => placesForEvents(where.map((event) => typeof event.location === 'string' ? event.location : null), {
      destinationCountry: destination,
      // Their countries and their own hubs. The carrier delivering now says more than the one the parcel was added with.
      carriers,
      points: where.map((event) => eventPoint(event.point)),
      // Paperwork filed where the parcel is not, such as customs at the destination's office, gets no place; the scan keeps its text.
      // A copy served under another carrier's scan (`relay_of`) is placed in that scan's stage: its own can be stale (SXW's
      // copies of Australia Post's pre-advice, stored in transit at Melbourne while the parcel was still in China).
      // The next carrier's data or label, which a forwarder tells in transit, registers the parcel wherever it is by then.
      stages: ordered.map((event) => {
        const lead = relays.get(String(event.id));
        const stage = lead !== undefined ? byId.get(lead)?.stage ?? event.stage : event.stage;
        if (stage === 'in_transit' && LABEL_TEMPLATES.has(servedTemplate(event, stored.carrier)?.id ?? '')) return 'registered';
        return typeof stage === 'string' ? stage : null;
      }),
      times: ordered.map((event) => typeof event.occurred_at === 'string' ? event.occurred_at : null),
    });
    const places = locate(ordered);
    // A scan with no place and no point of its own is placed where the best copy of it says, at its own time and stage,
    // in a country the parcel is going to, its carriers deliver in or its scans already show; every other scan keeps
    // the place it had.
    const lenders = placeLenders(stored, copyScans);
    const lent = ordered.map((event, index) => places[index] === null && eventPoint(event.point) === null
      ? lenders.get(String(event.id))?.[0] : undefined);
    if (lent.some(Boolean)) {
      const borrowed = locate(ordered.map((event, index) => lent[index] ?? event));
      const countries = new Set([destination, ...carriers.flatMap((carrier) => CARRIER_DEFINITIONS[carrier as CarrierId]?.countries ?? []),
        ...places.map((place) => place?.country)]);
      lent.forEach((lender, index) => {
        if (lender && countries.has(borrowed[index]?.country)) places[index] = borrowed[index];
      });
    }
    const written = writtenPlaces(ordered.map((event) => typeof event.location === 'string' ? event.location : null),
      places.map((place) => place?.country), parcelCountries(destination, carriers),
      ordered.map((event) => typeof event.occurred_at === 'string' ? event.occurred_at : null),
      (index) => countImplausible(row, ordered[index]!));
    const byEvent = new Map(ordered.map((event, index) => {
      const place = places[index] ?? null;
      return [event, { place, written: written[index] && placedCodeName(event.location, place, written[index]) }];
    }));
    return events.map((event) => byEvent.get(event) ?? { place: null, written: null });
  } catch (error) {
    if (!reported) captureOperationalError(error, { component: 'api', operation: 'locate_event_places' });
    reported = true;
    return null;
  }
}
