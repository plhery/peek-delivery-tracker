import 'server-only';

import { setImmediate as othersTurn } from 'node:timers/promises';
import { scopedWordingStage, statusMapAnswer, type WordingScope } from 'universal-parcel-scraper/app';
import manifest from '../../package.json';
import { isPickupCode, normalizeTrackingNumber } from '../lib/carriers';
import { captureOperationalError, databaseUnavailable, errorType, inBackgroundScope, logOperationalEvent } from './observability';
import { SUPPORT_CASE_REVISION, type SupabaseServiceClient } from './supabase';
import { detectionOffers, trackingSupportContext, unansweredOrderNumber, unansweredShortNumber } from './trackingSupport';
import { isRecord, type JsonObject } from './types';
import { routingState } from './trackingRouting';
import { leftScheduleUnseen, linkAlertOn } from './unseenLookup';

/** Long enough for one replay; a server that dies holding it is relieved after this. */
const REPLAY_LEASE_SECONDS = 600;
/** After startup, so a server that keeps restarting does not replay on every start. */
const REPLAY_START_DELAY_MS = 60_000;
/** While another server holds the replay, or after a failure. */
const REPLAY_RETRY_MS = 5 * 60_000;
/** How many open cases a replay reads and closes at a time: it reads them all, and lets the server's other work through in between. */
export const REPLAYED_CASES_AT_ONCE = 100;
/** The most recently seen open status observations one replay reads. */
export const MAX_REPLAYED_OBSERVATIONS = 1000;
/**
 * A wording no sighting refreshed for this long expires: every check of a parcel records its
 * wording again, and a followed parcel is checked at least weekly. One a universal provider
 * relays (carrier `unknown`) expires too, though a provider is asked less often: its words can
 * name a person, and a sighting reopens it.
 */
export const UNSEEN_WORDING_EXPIRY_MS = 8 * 24 * 60 * 60_000;

/**
 * The tracking code this server runs: the scraper release the app pins and,
 * in an image, the app's commit. Review queue closings record it.
 */
export function deployedVersion(environment: Record<string, string | undefined> = process.env): string {
  const scraper = `universal-parcel-scraper@${manifest.dependencies['universal-parcel-scraper']}`;
  const commit = environment.IMAGE_COMMIT?.trim();
  return commit && /^[0-9a-f]{40}$/i.test(commit) ? `${scraper} app@${commit.slice(0, 12).toLowerCase()}` : scraper;
}

/**
 * Replays an open support case through this server's detection and
 * adapters: a note saying why no gap is left, or null while one is.
 */
export function replaySupportCase(trackingNumber: string, configuredCarrier: string | null, verifiedCarrier: string | null = null): string | null {
  const context = trackingSupportContext(trackingNumber, configuredCarrier ?? 'unknown', verifiedCarrier);
  if ((context.reasons as string[]).length > 0) return null;
  if (context.detection_carrier === 'unknown') {
    return `Replay found no gap: ${String(verifiedCarrier)}, one of the carriers its shape fits, tracks the number directly.`;
  }
  if (context.detection_carrier === 'intl-post') {
    return `Replay found no gap: ${String(verifiedCarrier)}, the carrier it is filed under, tracks this S10 number directly.`;
  }
  return `Replay found no gap: detection names ${String(context.detection_carrier)} with ${String(context.detection_confidence)} confidence.`;
}

/** A pickup code filed under no carrier was never a tracking number: the apps now ask for the parcel's own. */
export function pickupCodeNote(supportCase: JsonObject): string | null {
  const configured = supportCase.configured_carrier ?? 'unknown';
  return configured === 'unknown' && isPickupCode(String(supportCase.tracking_number ?? ''))
    ? 'Six digits filed under no carrier: a pickup code, not a tracking number. The apps ask for the parcel’s tracking number instead.'
    : null;
}

/** A shop's order number no carrier answered for was never a tracking number: its parcel says where that is. */
export function orderNumberNote(supportCase: JsonObject): string | null {
  const configured = String(supportCase.configured_carrier ?? 'unknown');
  const verified = typeof supportCase.direct_verified_carrier === 'string' ? supportCase.direct_verified_carrier : null;
  return unansweredOrderNumber(String(supportCase.tracking_number ?? ''), configured, verified)
    ? 'A shop’s order number that no carrier answered for, not a tracking number. Its parcel says where the tracking number is.'
    : null;
}

/** Four or five digits no carrier answered for leave detection no shape to learn, unless a carrier was picked for them. */
export function shortNumberNote(supportCase: JsonObject): string | null {
  const configured = String(supportCase.configured_carrier ?? 'unknown');
  const verified = typeof supportCase.direct_verified_carrier === 'string' ? supportCase.direct_verified_carrier : null;
  return unansweredShortNumber(String(supportCase.tracking_number ?? ''), configured, verified)
    ? 'Four or five digits filed under no carrier, which no carrier answered for: too short a number for detection to learn its shape.'
    : null;
}

/** Stages after which a parcel is no longer checked. */
const FINISHED_STAGES = new Set(['delivered', 'returned']);

/**
 * Whether an open case only waits for its carrier to confirm the number: the shape
 * fits several carriers, the parcel's carrier among them, and that carrier has not
 * tracked the number directly. Only a later check can close such a case.
 */
export function awaitsConfirmation(supportCase: JsonObject): boolean {
  const configured = typeof supportCase.configured_carrier === 'string' ? supportCase.configured_carrier : null;
  if (!configured || configured === 'unknown' || configured === 'intl-post') return false;
  const verified = typeof supportCase.direct_verified_carrier === 'string' ? supportCase.direct_verified_carrier : null;
  const context = trackingSupportContext(String(supportCase.tracking_number ?? ''), configured, verified);
  const reasons = context.reasons as string[];
  // While detection offers only other carriers, no confirmation closes the case: detection has its shape to learn.
  return reasons.length === 1 && reasons[0] === 'ambiguous_shape' && detectionOffers(context, configured);
}

/**
 * A case that only waits for its carrier's confirmation, on a number whose saved
 * parcels have all finished: no check is left to confirm it, so it needs no change.
 */
export function finishedParcelNote(supportCase: JsonObject, stages: readonly string[] | undefined): string | null {
  if (!stages?.length || !stages.every((stage) => FINISHED_STAGES.has(stage)) || !awaitsConfirmation(supportCase)) return null;
  return `Its parcel was ${stages.includes('delivered') ? 'delivered' : 'returned'} before ${String(supportCase.configured_carrier)}, `
    + 'one of the carriers its shape fits, confirmed the number directly: no check is left to confirm it.';
}

/**
 * A case no check is left to update: its saved parcels are all one-off lookups that left
 * the schedule before any carrier or provider answered for the number, or no parcel with
 * the number is saved any more and the last check of one got no answer for it. A case
 * only the Add sheet's recognition saw stays open: detection could still learn its shape.
 */
export function unseenLookupNote(
  supportCase: JsonObject,
  parcels: readonly JsonObject[] | undefined,
  now: Date,
): string | null {
  if (!parcels?.length) {
    if (supportCase.last_outcome !== 'waiting' || supportCase.direct_verified_carrier) return null;
    return 'No parcel with the number is saved any more, and its last check got no answer for it: '
      + 'no check is left to update the case.';
  }
  if (!parcels.every((parcel) => leftScheduleUnseen(parcel, now, linkAlertOn(parcel)))) return null;
  return 'Every parcel with the number is a one-off lookup that left the schedule before any carrier or provider '
    + 'answered for it: no check is left to update the case.';
}

/**
 * A case whose parcels are all filed under the carrier that tracked the number, so no gap is
 * left. Filed under no carrier, its parcel's checks opened it before a check filed the parcel
 * under a carrier its shape fits once that carrier tracked the number, such as FedEx, which
 * recognition asks only through a browser. Filed under that carrier, only a check with dated
 * progress verifies it, which a parcel the carrier only announced has not had. Either way a
 * one-off lookup can leave the schedule with no later check to clear the reasons. Or, filed
 * under that carrier or none, the number is a reference the carrier resolves to a barcode of its
 * own (`canonical_tracking_number`) that fits it, such as a Hermes Germany order number: every
 * check keeps the reference's reasons. An S10 number detection leaves to international post leaves no
 * gap once that carrier tracked it, nor does a shape several carriers issue once that carrier, one of
 * them, tracked it. While detection offers only other carriers, the case stays open.
 */
export function filedParcelNote(supportCase: JsonObject, parcels: readonly JsonObject[] | undefined): string | null {
  const confirmed = (parcels ?? []).map((parcel) => {
    const routing = routingState(parcel);
    return routing.confirmed_number === parcel.tracking_number && routing.confirmed_carrier === parcel.carrier ? parcel : null;
  });
  const carriers = new Set(confirmed.map((parcel) => parcel && String(parcel.carrier)));
  const [carrier] = carriers;
  if (carriers.size !== 1 || !carrier || ['unknown', 'intl-post'].includes(carrier)) return null;
  const unfiled = ['unknown', 'intl-post'].includes(String(supportCase.configured_carrier ?? 'unknown'));
  if (!unfiled && supportCase.configured_carrier !== carrier) return null;
  const context = (number: string) => trackingSupportContext(number, carrier, carrier);
  const fits = (number: string) => (context(number).reasons as string[]).length === 0;
  // A barcode of the carrier's own: detection names a carrier for it, or offers this one among those its shape fits.
  const ownShape = (number: string) => fits(number)
    && (context(number).detection_carrier !== 'unknown' || detectionOffers(context(number), carrier));
  const number = String(supportCase.tracking_number ?? '');
  if (fits(number) && context(number).detection_carrier === 'intl-post') {
    return unfiled
      ? `Its parcel was filed under ${carrier} once ${carrier} tracked this S10 number: no gap left.`
      : `Its parcel is filed under ${carrier}, and ${carrier} tracked this S10 number: no gap left.`;
  }
  if (fits(number)) {
    const among = detectionOffers(context(number), carrier) ? ', one of the carriers its shape fits,' : '';
    return unfiled
      ? `Its parcel was filed under ${carrier}${among} once ${carrier} tracked the number: no gap left.`
      : `Its parcel is filed under ${carrier}${among} and ${carrier} tracked the number: no gap left.`;
  }
  const barcodes = confirmed.map((parcel) => isRecord(parcel?.carrier_data) ? parcel.carrier_data.canonical_tracking_number : null)
    .filter((barcode): barcode is string => typeof barcode === 'string'
      && normalizeTrackingNumber(barcode) !== normalizeTrackingNumber(number));
  if (!barcodes.some(ownShape)) return null;
  return `${carrier} resolves the number to a barcode of its own, one its shape fits, and tracks that: no gap left.`;
}

/** How long before a number is saved a case on its start counts as that number being typed. */
const TYPING_WINDOW_MS = 60 * 60_000;

/**
 * Closes the cases detection opened on the start of a number just saved: most likely that
 * number being typed. A case has no owner, so only one detection saw within the hour counts.
 * Detection files a case under the number as it reads it, so a Tiui folio saved with its
 * hyphens is matched without them. A failure leaves them to expire with the other cases nobody follows.
 */
export async function settleTypedSupportCases(client: SupabaseServiceClient, trackingNumber: string, now = new Date()): Promise<void> {
  try {
    await client.ignoreTypedTrackingSupportCases(normalizeTrackingNumber(trackingNumber), new Date(now.getTime() - TYPING_WINDOW_MS), deployedVersion(),
      'Only detection saw the number, within the hour before a longer number starting with it was saved: '
      + 'that number being typed.');
  } catch (error) {
    // Without the number: a lookup's never reaches the logs.
    logOperationalEvent('tracking_support_write_failed', { operation: 'typed', error_type: errorType(error) }, 'error');
  }
}

/** Open status observations to close with one resolution and note. */
export interface StatusObservationClosing {
  resolution: 'mapped' | 'ignored';
  note: string;
  keys: string[];
}

/** The carrier the router files a universal provider's scans under (trackingRouting.ts). */
const UNIVERSAL_CARRIER = 'unknown';

/** What the status map of the scraper this server runs says about an observed wording. */
function observedAnswer(observation: JsonObject) {
  return statusMapAnswer({
    carrier: String(observation.carrier ?? ''),
    providerCode: typeof observation.provider_code === 'string' ? observation.provider_code : null,
    description: String(observation.description_normalized ?? ''),
  });
}

/**
 * Whether a map's stage for a wording is the stage it was seen with: the same, or accepted
 * for a scan filed in transit, a hand-over or a later acceptance once the parcel moves.
 */
function sameReading(mapped: string, seen: unknown): boolean {
  return mapped === seen || (mapped === 'accepted' && seen === 'in_transit');
}

/**
 * Whether a universal provider's scan counts as mapped. No carrier map stands
 * behind those scans: the scraper's universal map, the reading the providers
 * give a scan, is theirs. A scan it gives the stage the sync chose is mapped,
 * and so is a hand-over it reads as accepted that the sync filed in transit,
 * such as DPD's "parcel handed". A wording rule scoped to the carrier behind
 * the scan, and to the provider that relayed it (`scope`), reads it first, as
 * the provider's reading does: BUFFALO's "Dispatching" as a tracker relays it. Wording
 * none of them reads, or reads as another stage, stays for review. Other
 * carriers' scans are mapped only by their own map.
 */
export function universalMapAgrees(observation: JsonObject, scope: WordingScope = {}): boolean {
  if (observation.carrier !== UNIVERSAL_CARRIER) return false;
  const scoped = scopedWordingStage(String(observation.description_normalized ?? ''), scope);
  if (scoped) return sameReading(scoped, observation.chosen_stage);
  const answer = observedAnswer(observation);
  return answer.kind === 'mapped' && sameReading(answer.stage, observation.chosen_stage);
}

/**
 * Whether the observed carrier's own map gives the observed wording the stage it was seen
 * with: how a universal provider's copy of that carrier's scan counts as mapped (trackingSync.ts).
 * A copy of a scan the carrier's map reads as accepted, filed in transit as the carrier's row
 * is, counts too (USPS's "Accepted at USPS Facility" at a distribution centre the parcel reached).
 */
export function carrierMapAgrees(observation: JsonObject): boolean {
  const answer = observedAnswer(observation);
  return answer.kind === 'mapped' && sameReading(answer.stage, observation.chosen_stage);
}

/**
 * Whether a carrier's own scan the scraper serves without a source of its own on purpose counts as mapped: one it
 * reads as the scan before told again, such as iMile's "Delivery attempt finished" after the failed attempt it ends
 * (`readAttemptEnds`), keeps the stage its carrier's map gives its wording and leaves the source to that scan, so
 * that it brings no news. The carrier's map giving that very stage stands behind it. A universal provider's scan is
 * the universal map's (`universalMapAgrees`).
 */
export function sourceLeftToScanBefore(observation: JsonObject): boolean {
  return observation.stage_source === 'none' && observation.carrier !== UNIVERSAL_CARRIER && carrierMapAgrees(observation);
}

/**
 * Whether a carrier's own scan the scraper holds at pending on purpose counts as mapped: one its carrier's map
 * stages as a step past the announcement, served pending with no source of its own where it moves nothing, such as
 * AliExpress's import clearance start filed before the flight leaves, or at the second of the delivering carrier's
 * receipt. The map that stages its wording stands behind it; the scan's place among the parcel's scans keeps it from
 * a step of its own, which no map change would read otherwise. A registration served pending stays for review.
 */
export function heldPending(observation: JsonObject): boolean {
  if (observation.stage_source !== 'none' || observation.chosen_stage !== 'pending' || observation.carrier === UNIVERSAL_CARRIER) {
    return false;
  }
  const answer = observedAnswer(observation);
  return answer.kind === 'mapped' && !['pending', 'registered'].includes(answer.stage);
}

/**
 * Whether a scan is a registration told again after the parcel moved: the scraper serves a late
 * registration that repeats one from before the movement word for word as a notice on the stage the
 * parcel had, with no source of its own (`readLateRegistrations`). The map that reads its wording as
 * registered stands behind it: the scraper's universal map, after a wording rule scoped as for
 * `universalMapAgrees`, for a universal provider's scan.
 */
export function registrationEcho(observation: JsonObject, scope: WordingScope = {}): boolean {
  if (observation.stage_source !== 'none' || ['pending', 'registered'].includes(String(observation.chosen_stage ?? ''))) return false;
  const scoped = observation.carrier === UNIVERSAL_CARRIER
    ? scopedWordingStage(String(observation.description_normalized ?? ''), scope) : undefined;
  if (scoped) return scoped === 'registered';
  const answer = observedAnswer(observation);
  return answer.kind === 'mapped' && answer.stage === 'registered';
}

/**
 * How the scraper this server runs closes an observed wording: as mapped when
 * its carrier's status map gives it a stage, as ignored with the map's note
 * when the map leaves it without one on purpose. Null while no map knows it.
 */
export function statusMapClosing(observation: JsonObject): Omit<StatusObservationClosing, 'keys'> | null {
  const answer = observedAnswer(observation);
  if (answer.kind === 'intentional_gap') return { resolution: 'ignored', note: answer.note.slice(0, 500) };
  if (answer.kind !== 'mapped') return null;
  // A different stage from the sightings' says their stored scans may need a repair, unless the scraper held them at
  // pending on purpose.
  const seen = typeof observation.chosen_stage === 'string' ? observation.chosen_stage : '';
  if (heldPending(observation)) {
    return { resolution: 'mapped', note: `The carrier status map gives it ${answer.stage}; the scraper holds it at pending where it moves nothing.` };
  }
  return {
    resolution: 'mapped',
    note: seen && !sameReading(answer.stage, seen)
      ? `The carrier status map gives it ${answer.stage}; it was last seen as ${seen}.`
      : `The carrier status map gives it ${answer.stage}.`,
  };
}

/** The closings for these observations, one per resolution and note; `mapped` false keeps only the gaps. */
export function statusMapClosings(
  observations: readonly JsonObject[],
  options: { mapped?: boolean; version?: string } = {},
): StatusObservationClosing[] {
  const closings = new Map<string, StatusObservationClosing>();
  for (const observation of observations) {
    const key = String(observation.observation_key ?? '');
    const closing = statusMapClosing(observation);
    if (!key || !closing) continue;
    if (closing.resolution === 'mapped') {
      // Wording this version saw unmapped is covered by its map only sometimes.
      if (!options.mapped || (options.version && observation.last_seen_version === options.version)) continue;
    }
    const group = `${closing.resolution}\n${closing.note}`;
    const keys = closings.get(group)?.keys;
    if (keys) keys.push(key);
    else closings.set(group, { ...closing, keys: [key] });
  }
  return [...closings.values()];
}

export interface ReviewReplaySummary extends JsonObject {
  cases_replayed: number;
  cases_fixed: number;
  cases_ignored: number;
  observations_replayed: number;
  observations_mapped: number;
  observations_ignored: number;
  observations_expired: number;
}

/**
 * Replays the review queues once for this version, across servers and
 * restarts. 'running' while another server holds the replay, 'done' once one
 * finished it. Each sync closes the wording its scraper maps or leaves
 * unmapped on purpose as it sees it (trackingSync.ts); the replay closes the
 * rest, such as the wording of finished parcels, which no sync sees again.
 */
export async function replayReviewQueues(
  client: SupabaseServiceClient,
  version: string,
  now = new Date(),
): Promise<'running' | 'done' | ReviewReplaySummary> {
  const claim = await client.claimTrackingReviewRun(version, REPLAY_LEASE_SECONDS);
  if (claim !== 'claimed') return claim;
  const replayed = { cases: 0, fixed: 0, ignored: 0 };
  for (let after: string | null = null; ;) {
    const cases: JsonObject[] = await client.listOpenTrackingSupportCases(REPLAYED_CASES_AT_ONCE, after);
    const { fixed, ignored } = await replayCases(client, version, cases, now);
    replayed.cases += cases.length;
    replayed.fixed += fixed;
    replayed.ignored += ignored;
    if (cases.length < REPLAYED_CASES_AT_ONCE) break;
    after = String(cases.at(-1)!.id);
    await othersTurn();
  }
  const observations = await client.listOpenTrackingStatusObservations(MAX_REPLAYED_OBSERVATIONS);
  const closed = { mapped: 0, ignored: 0 };
  for (const closing of statusMapClosings(observations, { mapped: true, version })) {
    closed[closing.resolution] += await client.closeTrackingStatusObservations(version, closing);
  }
  // A carrier adapter composes its wording, and a release that composes it otherwise leaves the
  // old wording on no parcel: once no check has shown it for UNSEEN_WORDING_EXPIRY_MS, no map is
  // left to close it. Its row expires, and a sighting reopens it.
  const expired = await client.expireTrackingStatusObservations(version, new Date(now.getTime() - UNSEEN_WORDING_EXPIRY_MS));
  const summary = {
    cases_replayed: replayed.cases, cases_fixed: replayed.fixed, cases_ignored: replayed.ignored, observations_replayed: observations.length,
    observations_mapped: closed.mapped, observations_ignored: closed.ignored, observations_expired: expired,
  };
  await client.finishTrackingReviewRun(version, summary);
  return summary;
}

/** Replays some open support cases, and closes those that need no change. Answers how many it marked fixed and ignored. */
async function replayCases(
  client: SupabaseServiceClient,
  version: string,
  cases: readonly JsonObject[],
  now: Date,
): Promise<{ fixed: number; ignored: number }> {
  // A case is closed only as replay read it: a check since may have found a gap the note does not explain.
  const revision = (supportCase: JsonObject) => Object.fromEntries(SUPPORT_CASE_REVISION.map((field) => [field, supportCase[field] ?? null]));
  // No replay fixes a pickup code, a shop's order number or a number too short to name a carrier: none is a shape to learn.
  const untracked = cases.flatMap((supportCase) => {
    const note = pickupCodeNote(supportCase) ?? orderNumberNote(supportCase) ?? shortNumberNote(supportCase);
    return note ? [{ id: String(supportCase.id), note, revision: revision(supportCase) }] : [];
  });
  const untrackedIds = new Set(untracked.map(({ id }) => id));
  const resolved = cases.filter((supportCase) => !untrackedIds.has(String(supportCase.id))).flatMap((supportCase) => {
    const configuredCarrier = typeof supportCase.configured_carrier === 'string' ? supportCase.configured_carrier : null;
    const verifiedCarrier = typeof supportCase.direct_verified_carrier === 'string' ? supportCase.direct_verified_carrier : null;
    // Each check of a saved parcel replaces its shape and carrier reasons: one it
    // left without a reason found no gap, whatever its carrier confirmed.
    const note = replaySupportCase(String(supportCase.tracking_number ?? ''), configuredCarrier, verifiedCarrier)
      ?? (Array.isArray(supportCase.reasons) && supportCase.reasons.length === 0
        ? 'Replay found no gap: the latest check of its parcel gave no reason.' : null);
    return note ? [{ id: String(supportCase.id), configured_carrier: configuredCarrier, note }] : [];
  });
  const fixed = resolved.length ? await client.fixReplayedTrackingSupportCases(version, resolved) : 0;
  // Finished parcels are not checked again, so a case waiting for a check would stay open for ever.
  const resolvedIds = new Set(resolved.map(({ id }) => id));
  const waiting = cases.filter((supportCase) => !resolvedIds.has(String(supportCase.id)) && awaitsConfirmation(supportCase));
  const stages = waiting.length ? await client.trackingNumberStages(waiting.map((supportCase) => String(supportCase.tracking_number))) : new Map();
  const finished = waiting.flatMap((supportCase) => {
    const note = finishedParcelNote(supportCase, stages.get(String(supportCase.tracking_number)));
    return note ? [{ id: String(supportCase.id), note, revision: revision(supportCase) }] : [];
  });
  // Nor are lookups nobody answered for once they leave the schedule, or once they are gone, nor
  // parcels filed under the carrier that tracked the number, as typed or as its own barcode.
  const settled = new Set([...resolvedIds, ...untrackedIds, ...finished.map(({ id }) => id)]);
  const remaining = cases.filter((supportCase) => !settled.has(String(supportCase.id)));
  const parcels = remaining.length ? await client.trackingNumberParcels(remaining.map((supportCase) => String(supportCase.tracking_number))) : new Map();
  const unseen = remaining.flatMap((supportCase) => {
    const found = parcels.get(String(supportCase.tracking_number));
    const unfiled = ['unknown', 'intl-post', null, undefined].includes(supportCase.configured_carrier as string | null | undefined);
    const note = filedParcelNote(supportCase, found) ?? (unfiled ? unseenLookupNote(supportCase, found, now) : null);
    return note ? [{ id: String(supportCase.id), note, revision: revision(supportCase) }] : [];
  });
  const closings = [...untracked, ...finished, ...unseen];
  const ignored = closings.length ? await client.ignoreReplayedTrackingSupportCases(version, closings) : 0;
  return { fixed, ignored };
}

/** Runs the replay a while after startup, then retries until a server has done it for this version. */
export class ReviewQueueReplay {
  #timer: NodeJS.Timeout | null = null;
  #running = false;
  #stopped = false;
  #done = false;
  #reported = false;

  constructor(
    readonly client: SupabaseServiceClient,
    readonly version = deployedVersion(),
  ) {}

  start(): void {
    this.#stopped = false;
    if (!this.#timer && !this.#running && !this.#done) this.schedule(REPLAY_START_DELAY_MS);
  }

  stop(): void {
    this.#stopped = true;
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
  }

  private schedule(delayMs: number): void {
    this.#timer = setTimeout(() => {
      this.#timer = null;
      void inBackgroundScope('review-queues', () => this.run());
    }, delayMs);
    this.#timer.unref();
  }

  private async run(): Promise<void> {
    this.#running = true;
    try {
      const outcome = await replayReviewQueues(this.client, this.version);
      if (outcome === 'running') return;
      this.#done = true;
      if (outcome !== 'done') logOperationalEvent('review_queues_replayed', { version: this.version, ...outcome });
    } catch (error) {
      logOperationalEvent('review_queue_replay_failed', { version: this.version, error_type: errorType(error) }, 'error');
      // The sync worker reports a database that stays unreachable.
      if (!databaseUnavailable(error) && !this.#reported) {
        this.#reported = true;
        captureOperationalError(error, { component: 'review-queues', operation: 'replay' });
      }
    } finally {
      this.#running = false;
      if (!this.#stopped && !this.#done) this.schedule(REPLAY_RETRY_MS);
    }
  }
}
