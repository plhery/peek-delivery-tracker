import 'server-only';
import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';
import { ABSTAINED_REASONS, carrierErrorReason, PHONE_REASON, refusedNumberCode, selfPacedRefusal, sharedQuotaRefusal, SUMMARY_ONLY, trackingFailureCode, undatedHistoryCarrier, UNKNOWN_ITEM_REASONS, WITHHELD_REASON } from './trackingFailure';

import { DateTime } from 'luxon';
import { appAsksInput, appInputField, detectCarrierMatch, needsUnaskedInput, postcodeInputs, unrecognizedTrackingNumber } from '../lib/carriers';
import { EVENT_STAGE_ORDER } from '../lib/stages';
import { activeRequirements, AUTOMATIC_CARRIER_IDS, carrierAdapter, carrierTimezone, parcelPhoneDigits, requiredRequirements } from './carriers';
import { checksumRejections, fillPartialAnswer, inferStage, isPartialAnswer, normalizeCarrierResult, resultStage, STAGES, type CarrierResult } from 'universal-parcel-scraper';
import { isRecord, type JsonObject } from './types';
import { STORED_EVENT_IDENTITIES } from './supabase';
import { priorityUniversalSource, stillReadingMs, universalPlan, universalSourceBudget, universalSourcePatience } from 'universal-parcel-scraper';
import type { ObservedCoverage, UniversalSource } from 'universal-parcel-scraper';
import { isCarrierFeedName, isKnownCarrierName, statusMapAnswer } from 'universal-parcel-scraper/app';
import { brandCarrierIds, carrierBrand, carrierIdFromName, universalCarrierHints } from 'universal-parcel-scraper/app';
import { errorType, raiseProviderBlock, reportRoutingEvent, reportTrackingRecognition, type UnreadEstimateValue } from './observability';
import { markLookup, unmarkLookups } from './stepRecorder';
import { recordChecksumRejection, recordFirstRefusal, recordProviderInput, recordProviderLimited, recordProviderRefused, recordRateLimitAwaited, recordRestDeferred } from './metrics';
import { CarrierError, carrierErrorKind, CARRIER_DEFINITIONS, deliveryHandoff, IndeterminateError, InputRequiredError, NoHistoryError, RateLimitedError, retryAfterMsOf, withoutWrittenAhead, writtenAheadClocks } from 'universal-parcel-scraper';
import { BLOCK_PAUSE_MS, type ProviderRefusals } from './providerRefusals';
import { providerAllowed, providerRefused } from './providerPolicy';
import { proxyTunnelStatus } from './trackingProxy';
import { personalIdNumber } from './cpfNumbers';
import { captureDirectLocalHistory, directHistoryNumber, directLocalHistory, hasUnresolvedDirectCurrent, hasUnresolvedDirectHistory } from './directLocalHistory';
import { withoutDisputedDelivery } from './disputedDelivery';
import { plannedClocks } from './futureScans';
import { atWrittenClock, plannedStepsOf, type PlannedStep } from './plannedSteps';
import { eventTimestamp, latestResultTime, resultTimezone } from 'universal-parcel-scraper/app';
import { placesForEvents } from 'universal-parcel-scraper/places';
import type { Recognition, TrackingContext } from 'universal-parcel-scraper/node';
import { isoTime, MAX_RECOGNITIONS, recognitionCandidates, recognizeAll, settleRecognition, type RecognitionCandidate, type RecognitionOutcome } from 'universal-parcel-scraper';
import { BROWSER_RECOGNITION_BUDGET_MS, browserRecognitionWorkBudget, BrowserRecognitionBusy, MAX_BROWSER_RECOGNITIONS } from './browserRecognition';
import { namesBrandOf, providerCarrier } from './providerCarrier';
import { normalizedLookupCountry } from './lookupCountry';
import { mainland } from './mainland';
import manifest from '../../package.json';
import { getRecognitionPriorities } from './recognitionRanking';
import { partnerTold, recipientTold } from './recipientTold';
import { guessedCarrier, likelyCarrier } from './likelyCarrier';
import { letterAsksDue, letterGuesses, type LetterAsks } from './letterAsks';
import { confirmationLookup } from './trackingHealth';
import { RoyalBrowserPaused } from './royalBrowserAdmission';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Failures of the source's service rather than of the number asked: any answer from it ends them. */
const SERVICE_FAILURES: readonly string[] = ['rate_limited', 'verification', 'schema', 'transport'];
/** Those that come and go, so the carrier's next read usually passes: its site unreachable or on an outage page, a bot check. */
const PASSING_FAILURES: readonly string[] = ['verification', 'transport'];
/** The longest a scheduled check waits for the retry of a carrier that failed in passing before the providers stand in. */
const CARRIER_RETRY_AWAIT_MAX_MS = HOUR;
/**
 * How long after each ask that failed in passing a new parcel's carrier is asked again, nothing having answered yet
 * (`first_refused`): an outage lasts minutes or an hour or two, and its interval would leave the parcel empty for longer.
 */
const FIRST_RETRIES_MS: readonly number[] = [10, 20, 30, 60].map((minutes) => minutes * 60_000);
/**
 * A provider whose rest a new parcel's first check met is asked as the rest ends, a minute after that check at least. A
 * provider that still can't be asked then gets its turn at the next end, until so many checks came for it.
 */
const FIRST_REST_MARGIN_MS = 60_000;
const FIRST_REST_CHECKS = 4;
/**
 * Those that refuse Peek as a rule: ten minutes later they mostly refuse again, so a failure of theirs brings no check forward.
 * Poste Italiane is one only while its site refuses every read: take it out once it answers again.
 */
const REFUSING_CARRIERS: ReadonlySet<string> = new Set(['fedex', 'pasarex', 'poste-italiane', 'royal-mail']);
/**
 * A carrier's failure that names the carrier holding the number's record, which is asked under the
 * same number: DHL's tracking holding only DHL Paket's record of a piece in DHL Express's range.
 */
const RECORD_HOLDERS: Readonly<Record<string, string>> = { parcel_de_division: 'dhl' };
/**
 * The network of the carrier's own brand that its answer without history hands the number to, under the same
 * number, which holds the parcel's record as RECORD_HOLDERS' carriers do: Evri UK's tracking sends an Evri
 * International parcel to Evri International. A partner of another brand is a later leg, not the parcel's carrier.
 */
function sisterHolder(carrier: string, number: string, error: unknown): string | undefined {
  const brand = carrierBrand(carrier);
  let current = error;
  for (let i = 0; brand && i < 8 && current instanceof Error; i++, current = current.cause) {
    if (!(current instanceof NoHistoryError)) continue;
    const { deliveryCarrier: partner, deliveryTrackingNumber: partnerNumber } = current;
    if (partner && partner !== carrier && carrierBrand(partner) === brand && (!partnerNumber || partnerNumber === number)) return partner;
  }
  return undefined;
}
/**
 * A carrier's answers without history that show it has the order: the shipment listed, booked or labelled without a
 * scan (`listed`), or only steps it wrote ahead of their time (`written_ahead`).
 */
const KNOWN_REASONS: ReadonlySet<string> = new Set(['listed', 'written_ahead']);
// no_history: a universal provider, or the carrier listing the parcel without scans, answered without any history.
// invalid_input: the source refused the number or an input as one it does not issue, or found several parcels under it.
export type RoutingFailureKind = 'rate_limited' | 'not_found' | 'no_history' | 'input_required' | 'invalid_input' | 'verification' | 'schema' | 'transport';
/** How a provider's lookup ended, for its health (`ProviderHealth.finishTrackingProvider`). */
export type ProviderLookupEnd = Exclude<RoutingFailureKind, 'no_history' | 'input_required' | 'invalid_input'> | 'unanswered' | null;
export interface ProviderHealth {
  /**
   * A lease on a provider's next lookup. `background`: nobody waits for the answer, and the lookup leaves the reserve
   * of the provider's hourly allowance (providerPolicy.ts). A refused lease (`token` null) is `limited` when that
   * allowance refused it, and `held` while another check calls the provider or spaces it after its call; with
   * neither the provider rests (a cooldown after a failure).
   */
  acquireTrackingProvider(provider: string, background?: boolean): Promise<{ token: string | null; retry_at: string; held?: boolean; limited?: true }>;
  /**
   * Ends a lease. `kind` null: the provider answered with history; `not_found`: it answered for the number without any,
   * which ends its run of failures too; `unanswered`: the lookup ended without its answer (cancelled, cut by the
   * caller's wait, behind the provider's block, the provider still reading), which neither counts nor ends that run.
   */
  finishTrackingProvider(provider: string, token: string, kind: ProviderLookupEnd, retryAfterMs: number, durationMs: number): Promise<void>;
}
export interface RoutedResult {
  correction?: { carrier: string; trackingUrl: string | null; postcode: string | null };
  /** A fresh, unchanged partial answer checked the parcel; its saved fuller history stays. */
  preserveHistory?: true;
  result: CarrierResult;
  sourceCarrierId: string;
  swissPostReady: boolean | null;
  handoffFallbackErrorType: string | null;
  earlierResult?: CarrierResult;
  earlierCarrierId?: string;
  /** The earlier carrier asked again after a handoff: its late scans join the history, not the watermark. */
  earlierFollowUp?: boolean;
  /** The earlier carrier asked again read the parcel delivered or returned before the delivery carrier held it: it answers again. */
  handedBack?: true;
}
/**
 * `abstained`: the carrier's verification its adapter declined on purpose (ABSTAINED_REASONS), which the refresh health
 * leaves out. `wrong_number`: the carrier's answer said the number is wrong (R+L's failed check digit).
 */
/**
 * `holder`: the carrier the failure says holds the number's record (RECORD_HOLDERS, sisterHolder). `listed`: the carrier's own
 * answer without history lists the shipment, booked or labelled without a scan, or holds only the steps it wrote
 * ahead of their time (KNOWN_REASONS), so it knows the number. `withheld`: the carrier's own answer holds the number
 * but withholds its scans (WITHHELD_REASON), and is asked again 6 h on, then daily. `phone_asked`: the carrier says
 * nothing about the number without phone digits (PHONE_REASON), kept until it answers something about the number.
 */
interface Failure {
  count: number; retry_at: string; kind: RoutingFailureKind; user_error?: string; abstained?: true; wrong_number?: true; holder?: string;
  listed?: true; withheld?: true; phone_asked?: true;
  /** A carrier's own "not found" right after it answered for the number: a passing miss, not an answer (`fail`). */
  passing?: true;
  /** When a refresh by hand may ask again, sooner than `retry_at`: the wait without the catalog's pause (`refusalPause`). */
  refresh_at?: string;
  /** Since when the carrier has refused this parcel's reads, with no other answer between (`refusedSince`). */
  refused_since?: string;
}
/**
 * Older than the parcel's newest scan; no movement; dated only by a local clock; not dated at
 * all; or behind a provider's delivered or returned stage. Absent: older.
 */
export type SetAsideReason = 'older' | 'no_movement' | 'local_clock' | 'undated' | 'behind_final';
export interface SetAside { reason?: SetAsideReason; checked_at: string; newest?: string; watermark?: string; count: number; new_scans?: number }
export interface RoutingState extends JsonObject {
  version: 1;
  configured_carrier: string;
  preferred_provider?: UniversalSource;
  preferred_number?: string;
  confirmed_carrier?: string;
  confirmed_number?: string;
  confirmed_tracking_url?: string | null;
  confirmed_postcode?: string | null;
  /**
   * The carrier and number last confirmed, kept when the confirmation of a parcel left under
   * unknown is cleared (clearConfirmation). That confirmation was reported and counted:
   * confirming them again is no news. It files nothing, and the next confirmation takes its place.
   */
  cleared_confirmation?: { carrier: string; number: string };
  /**
   * The carrier the parcel is filed under (`picked`, chosen by hand) refuses its number as one it does not
   * issue, while the carrier confirmed for the number (`carrier`) keeps being asked and its news is shown.
   */
  served_elsewhere?: { picked: string; carrier: string };
  discovered_carrier?: string;
  last_success_at?: string;
  /**
   * When a carrier last answered that it holds the number without a scan yet (`Failure.listed`). No success, as the
   * parcel gains nothing, but the carrier was heard: `checked_at` counts it.
   */
  listed_at?: string;
  consecutive_failures: number;
  last_event_at?: string;
  next_check_at?: string;
  /**
   * A check nobody answered found every source a scheduled check may ask waiting its turn past
   * `next_check_at`: the earliest turn. Scheduled checks wait for it (quietUntil).
   */
  quiet_until?: string;
  direct_retry_at?: string;
  last_probe_at?: string;
  /**
   * Per-candidate schedule of the recognitions that ask carriers the number points to. `known`: the carrier last said
   * it knows the number, though its lookup was not adopted. `unanswered`: it gave no answer when last asked (an
   * outage, a block or a timeout), so a lookup nobody has answered for stays on the schedule for its next turn.
   * `asked_as`: what the carrier was asked with when it said it does not know the number (`recognitionAsk`); its wait
   * holds only while the parcel still asks with the same. `misses`: from the second, how many times in a row it said so
   * asked with the same; from the third, each doubles the wait.
   */
  candidate_probes?: Record<string, { count: number; retry_at: string; known?: true; unanswered?: true; asked_as?: string; misses?: number }>;
  /**
   * When the number last asked each carrier with a minimum interval of its own (`minimumInterval`) that the parcel
   * is not filed under, by recognition or a lookup: until the interval has passed, it is not asked again.
   */
  paced_asks?: Record<string, string>;
  /**
   * The minute the parcel's hour opens at (trackingSync's parcelWindowStart), once its own carrier's pacing deferred a
   * check: the minute of the turn it came back at (`paced_turn`). Unset, its number gives the minute.
   */
  slot_minute?: number;
  /**
   * The parcel's last check was deferred by its own carrier's pacing and asked nobody: it is due again at its turn
   * (`next_check_at`), not after its carrier's interval, until a check runs from that turn on.
   */
  paced_turn?: true;
  /**
   * When its own carrier's pacing first deferred a check of a parcel followed without an account, no source having
   * answered since: an hour on, a check it defers asks the providers.
   */
  paced_since?: string;
  /**
   * The check that started the parcel's streak of missed checks came over 3 h after its last answer: it is due again
   * at `next_check_at` (scheduled checks wait for `quiet_until` too), whatever its cadence, rather than show
   * "updated" over the missed check for hours. Once per streak: the next check clears it, and shows the stale chip
   * if it fails too (`defer`). Its carrier's interval still counts, and `slot_minute` stays.
   */
  early_recheck?: true;
  /**
   * The parcel's own carrier met its first ask with a rate limit of its own, or failed in passing (`no_answer`: its site
   * unreachable, a bot check), nothing having answered for the parcel yet: while `due`, a scheduled check asks it again
   * at `next_check_at`, whatever the parcel's cadence and the carrier's interval, which would leave a new parcel empty
   * for up to an hour or more. So is a carrier recognition asked that failed in passing, for a parcel filed under none.
   * The carrier's rest still puts that check off (`paced_turn`). Once per parcel: `due` ends for good when the carrier
   * answers or refuses, a source answers, or it failed in passing at the last of its repeats (`asks`, FIRST_RETRIES_MS).
   * Or a provider was resting when it would first have been asked for a parcel nobody had (`rested`, `carrier` its name):
   * the check comes as its rest ends, and `due` ends once it is asked, or after FIRST_REST_CHECKS that could not (`asks`).
   */
  first_refused?: { carrier: string; due: boolean; no_answer?: true; asks?: number; rested?: true };
  /** A carrier that knows the number but cannot track it without the user's input. */
  input_needed?: { carrier: string; field: string };
  /** The filed carrier refused the delivery postcode stored for it, until it answers. */
  postcode_refused?: { carrier: string };
  /**
   * The postcode Peek gave the parcel itself for its carrier (accountPostcode.ts), until that carrier answers with it or
   * refuses it, or its owner saves another, or the same one after a miss; and when the carrier first found no parcel
   * with it before the parcel's first scan (`missed_at`).
   */
  given_postcode?: { carrier: string; postcode: string; missed_at?: string };
  /** The filed carrier refused the phone digits stored for it, until it answers. */
  phone_digits_refused?: { carrier: string };
  /** A carrier the number of a parcel filed under no carrier points to, which needs the user's input before it can be asked (suggestedInput). */
  input_suggested?: { carrier: string; field: 'dpdPostcode' };
  /**
   * For a parcel filed under no carrier, the carrier its number points to, which was asked and did not say it knows
   * the number (likelyCarrier.ts), and when a check first found it so.
   */
  likely_carrier?: { carrier: string; since: string };
  /**
   * When the filed carrier first answered that it has not found the number, or has no history for it, while nothing had
   * answered for the parcel: two days on, the parcel asks its owner to check it (NUMBER_UNKNOWN). Any answer clears it.
   */
  unknown_since?: { carrier: string; since: string };
  /**
   * A universal provider asks the owner for the delivery postcode. `refused_postcode`: the parcel's own postcode it was
   * sent and asked again with, which the owner is asked to check; the request ends once they change it.
   */
  provider_input_needed?: { provider: string; field: 'dpdPostcode'; refused_postcode?: string };
  /**
   * When providers last held no fuller history than the filed carrier's partial answer, or no
   * progress beside its label alone (LABEL_WAIT).
   */
  partial_checked_at?: string;
  /**
   * The providers' last rounds beside the filed carrier's label alone or its partial answer: how many in a row
   * added no scan (labelSpacing, partialSpacing), the most scans the carrier and a provider held at the last one,
   * the carrier's partial answer they stood beside (`partialMark`), and the provider whose history the last one served.
   */
  label_rounds?: LabelRounds;
  /** The China Post preview whose fuller provider history was last fetched. The digest binds the lookup inputs and scraper rules too. */
  partial_history?: { fingerprint: string; provider: string; checked_at: string };
  /**
   * The filed carrier's own answer (its label, part of its history or local clocks) a provider's fuller history was
   * last served beside, while the parcel's newest scan was QUIET_AFTER old (QUIET_HOLD).
   */
  quiet_history?: { fingerprint: string; provider: string; checked_at: string };
  /**
   * The filed carrier's local-clock answer that a provider's history last matched, adding no scan or stage,
   * or only guessing the clock of a scan the carrier dates by its day alone: then the carrier's answer was kept.
   */
  provider_copy?: { carrier: string; number: string; scans: number; stage: string | null; provider: string; checked_at: string; kept?: boolean };
  /**
   * Carriers whose answer a check set aside: why, when, how many checks in a row set that same
   * answer aside, and for one older than the parcel's newest scan, the answer's newest scan and
   * the watermark it lost to. `new_scans` counts the answer's scans the parcel's rows lack, so
   * the review tells an answer that only knows an earlier leg from one that loses scans. Asking
   * the carrier again replaces it, and an answer on local clocks the check then takes leaves nothing.
   */
  set_aside?: Record<string, SetAside>;
  /**
   * The clocks of the rows each carrier named as written ahead of them for the number (a scripted
   * tenant's timeline), kept once it stops naming them: a provider still relays them as scans. The
   * carrier's own answer showing one at its clock frees it.
   */
  written_ahead?: { number: string; carriers: Record<string, string[]> };
  /**
   * The steps each carrier listed for the number before they happen (`plannedStepsOf`): rows written ahead of their
   * clock and scans not due yet, kept as listed whether their time has passed or not. Only the timeline shows them,
   * greyed (`servedPlannedSteps`, and once passed those at a clock in `written_ahead`, `servedWrittenSteps`). The
   * carrier's answer replaces its own, as does its finding no history for the number; a failed check keeps them.
   */
  planned?: { number: string; carriers: Record<string, PlannedStep[]> };
  /** The forwarders asked about the waybills one letter slip away from this number, and what each said (letterAsks.ts). */
  letter_asks?: LetterAsks;
  probe_cursor: number;
  discovery_cursor: number;
  failures: Record<string, Failure>;
  /** The scraper release and catalog rules that last routed the parcel (`catalogRules`). */
  rules?: string;
  /**
   * For a parcel filed under no carrier, the carriers recognition could ask about its number, looked up from its
   * country, under those rules (`recognizers`): a release that adds one checks it again (redetection.ts).
   * From CANDIDATE_PROBE_WINDOW on it keeps those of the last check that could ask one.
   */
  recognizers?: string[];
  /**
   * For a parcel filed under no carrier, the carrier detection names with high confidence for its number under those
   * rules, null for none: a release whose rules name another asks that one again (redetection.ts).
   */
  detected?: string | null;
  /**
   * The carrier the provider's names saved with the parcel (`reported_carriers`) read as under those rules, null for
   * none; unset without names. A check asks the carrier its provider's answer settled on (`discovered_carrier`), which
   * the scans can make another one: only a release whose rules read the names otherwise asks that carrier (redetection.ts).
   */
  named?: string | null;
  /**
   * The carriers a release asked about the number of a parcel filed under no carrier, past the month recognition asks
   * in, once each (`lateCarriers` in redetection.ts).
   */
  late_asks?: string[];
  /**
   * For a lookup without an account: the carriers that told a release's check a delivery old enough for the lookup to be
   * forgotten at once, and from when its reader's next visit asks each again (`carriersForReader` in redetection.ts).
   */
  awaits_reader?: Record<string, string>;
  /** The last check that ran a lookup opened a browser: its own or the browser service. */
  browser_check?: true;
  /**
   * When a provider filed the parcel under a carrier with an adapter of its own that the
   * check did not ask, or named one for a parcel filed under none: the next run asks it
   * (see the schedule). The next check clears it.
   */
  carrier_named_at?: string;
  /** The carrier without an adapter of its own last reported as a candidate for one: a number counts once. */
  support_opportunity?: string;
  /**
   * For a parcel filed under no carrier that nothing has answered for, when a check last asked a universal provider
   * about its number. From 3 days after the parcel was added, a check nobody asked for asks one again only 3 days on
   * (NAMING_SPACING_MS).
   */
  naming_asked_at?: string;
}

let rules: string | undefined;
/**
 * The scraper release and what its catalog says about numbers and names, as a
 * short digest: the release's version, each carrier's detection rules, names,
 * whether it has an adapter of its own and whether that adapter's clocks are
 * local. Every release changes it: one can change what an adapter answers with
 * its catalog entry unchanged (Mayi Yinfu's came to date the scans it gave on
 * local clocks).
 */
export function catalogRules(): string {
  rules ??= createHash('sha256').update(JSON.stringify([manifest.dependencies['universal-parcel-scraper'],
    Object.entries(CARRIER_DEFINITIONS).map(([id, definition]) => [id,
      definition.displayName, definition.aliases, definition.detectionRules, definition.tracking.mode, definition.tracking.adapter,
      definition.tracking.localClocks === true])]))
    .digest('base64url').slice(0, 16);
  return rules;
}

/**
 * The least time between two lookups of one number a carrier allows (the catalog's `tracking.refresh.minMinutes`, or its
 * `outForDeliveryMinutes` for a parcel out for delivery), in milliseconds, zero when it sets none: Poste Italiane's half
 * hour keeps the parcels it follows within its searches a minute.
 */
export function minimumInterval(carrier: string, outForDelivery = false): number {
  const refresh = CARRIER_DEFINITIONS[carrier as keyof typeof CARRIER_DEFINITIONS]?.tracking.refresh;
  return ((outForDelivery ? refresh?.outForDeliveryMinutes : undefined) ?? refresh?.minMinutes ?? 0) * 60_000;
}

/**
 * How long a check nobody asked for leaves a carrier alone after its check refused the right answer
 * (`verification_refused`), in milliseconds: the catalog's `tracking.refresh.afterFailureMinutes`, zero when it sets
 * none. ZTO refuses the more, the more it is asked.
 */
function refusalPause(carrier: string, error: unknown): number {
  if (carrierErrorReason(error) !== 'verification_refused') return 0;
  return (CARRIER_DEFINITIONS[carrier as keyof typeof CARRIER_DEFINITIONS]?.tracking.refresh?.afterFailureMinutes ?? 0) * 60_000;
}

/**
 * Since when a carrier has refused a parcel's reads, after this failure: a bot check, a refusal or a rate limit of its
 * own. A lost connection between two refusals neither starts nor ends it; any answer does end it, a "not found" too.
 * What stopped before the carrier is none: the proxy, a quota every caller shares, a check the adapter left unanswered.
 */
function refusedSince(carrier: string, kind: RoutingFailureKind, error: unknown, previous: Failure | undefined, at: string): string | undefined {
  const own = proxyTunnelStatus(error) === null && !sharedQuotaRefusal(carrier, error) && !ABSTAINED_REASONS.has(carrierErrorReason(error) ?? '');
  if (own && (kind === 'verification' || kind === 'rate_limited')) return previous?.refused_since ?? at;
  return own && kind !== 'transport' ? undefined : previous?.refused_since;
}

/** Carriers whose lookup can open a browser (the catalog's `tracking.browser`). */
const BROWSER_CARRIERS = new Set(Object.entries(CARRIER_DEFINITIONS).filter(([, carrier]) => carrier.tracking.browser).map(([id]) => id));
export function opensBrowser(carrier: string): boolean {
  return BROWSER_CARRIERS.has(carrier);
}

/**
 * Whether recognition asks a candidate only once every other candidate has missed the number, never beside them (the
 * scraper's `lastResort`): its numbers are another carrier's outside its countries, and the lookup country is none of
 * them, or unknown (`outsideCountry`, which a release without `lastResort` sets alone), or only a rule too weak to ask
 * it beside the others offers it the number.
 */
export function lastResort(candidate: RecognitionCandidate): boolean {
  return ('lastResort' in candidate && candidate.lastResort === true)
    || ('outsideCountry' in candidate && candidate.outsideCountry === true);
}

/**
 * What recognition asks a carrier with, as a short digest kept in the routing state: the number, the parcel's carrier,
 * the carrier a provider named and the lookup country.
 */
export function recognitionAsk(number: string, filed: string, named: string | undefined, country: string | null | undefined): string {
  return createHash('sha256').update([number, filed, named ?? '', country ?? ''].join('\n')).digest('base64url').slice(0, 12);
}

/**
 * The carriers recognition can ask about a number, over HTTP or in a browser. A rule can keep its carrier to lookups from
 * the countries it serves (Mondial Relay's ten digits), so a parcel's are read with the country it was looked up from.
 */
export function recognizers(number: string, countryHint?: string | null): string[] {
  return [...new Set([...recognitionCandidates(number, { countryHint }), ...recognitionCandidates(number, { countryHint, phase: 'browser' })]
    .map(({ carrier }) => carrier))];
}

/**
 * Whether a scraper release ends a carrier's wait after this failure: its
 * adapter refused the number or could not read the answer, a verdict the
 * release's adapter may not repeat. A carrier whose lookup can open a browser
 * keeps its wait.
 */
export function releaseLapses(carrier: string, failure: { kind?: unknown } | undefined): boolean {
  return directCarrier(carrier) && !opensBrowser(carrier) && (failure?.kind === 'invalid_input' || failure?.kind === 'schema');
}

/** Whether a source's failure is one of its service (SERVICE_FAILURES), which says nothing about the number asked. */
export function serviceFailure(failure: { kind?: unknown } | undefined): boolean {
  return SERVICE_FAILURES.includes(String(failure?.kind));
}

/**
 * Until when scheduled checks leave the parcel, as epoch milliseconds, zero when they don't: its
 * last check found every source they may ask waiting its turn (`quiet_until`). Whatever ends a
 * wait sooner ends it too: the owner's input and a new carrier drop `next_check_at`, and a scraper
 * release ends a carrier's wait (releaseLapses), and the wait a carrier that opens no browser keeps
 * while a provider serves the parcel (`direct_retry_at`), down to its failure's turn. A release
 * leaves every other wait, the turn's included, as it was.
 */
export function quietUntil(parcel: JsonObject): number {
  const state = storedRouting(parcel);
  if (state.next_check_at === undefined) return 0;
  if (state.rules === catalogRules()) return millis(state.quiet_until);
  if (Object.entries(state.failures).some(([carrier, failure]) => releaseLapses(carrier, failure))) return 0;
  const number = String(parcel.tracking_number ?? '');
  const primary = state.confirmed_number === number && state.confirmed_carrier ? state.confirmed_carrier : String(parcel.carrier);
  // As the check's next turn: the carrier's own wait counts only while a provider serves the parcel.
  if (state.direct_retry_at !== undefined && state.preferred_provider && !opensBrowser(primary)) {
    return Math.min(millis(state.quiet_until), millis(state.failures[primary]?.retry_at));
  }
  return millis(state.quiet_until);
}

/** The parcel's routing for a check to change: a copy, apart from the parcel. */
export function routingState(parcel: JsonObject): RoutingState {
  return routingOf(parcel, structuredClone(keptRouting(parcel)));
}

type Stored<T> = T extends object ? { readonly [Key in keyof T]: Stored<T[Key]> } : T;
/**
 * The parcel's routing to read only, as the schedule does several times for each parcel it looks at: not a copy, so
 * nothing may write to it.
 */
export function storedRouting(parcel: JsonObject): Stored<RoutingState> {
  return routingOf(parcel, keptRouting(parcel));
}

function keptRouting(parcel: JsonObject): Partial<RoutingState> {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  return isRecord(data.routing) && data.routing.version === 1 ? data.routing : {};
}

function routingOf(parcel: JsonObject, state: Partial<RoutingState>): RoutingState {
  const changed = state.configured_carrier !== parcel.carrier;
  return {
    ...state, version: 1, configured_carrier: String(parcel.carrier),
    failures: isRecord(state.failures) ? state.failures : {},
    probe_cursor: Number.isSafeInteger(state.probe_cursor) ? state.probe_cursor! : 0,
    discovery_cursor: Number.isSafeInteger(state.discovery_cursor) ? state.discovery_cursor! : 0,
    consecutive_failures: !changed && Number.isSafeInteger(state.consecutive_failures) && state.consecutive_failures! > 0
      ? Math.min(20, state.consecutive_failures!) : 0,
    ...(changed ? { direct_retry_at: undefined, next_check_at: undefined, browser_check: undefined, paced_turn: undefined,
      paced_since: undefined, early_recheck: undefined } : {}),
    // Migration compatibility: an ok fetch is a success; failed attempts are not.
    last_success_at: typeof state.last_success_at === 'string' ? state.last_success_at
      : parcel.sync_status === 'ok' && typeof parcel.last_synced_at === 'string' ? parcel.last_synced_at : undefined,
  };
}

/**
 * Drops the carrier confirmed for a parcel left under unknown, whichever check leaves it there:
 * one the sync completes, or one deferred after that carrier answered not found or without
 * history. A confirmed carrier would stop routing from filing the parcel any other way. The
 * carrier and number it had confirmed stay apart (`cleared_confirmation`).
 */
export function clearConfirmation(routing: JsonObject): void {
  if (typeof routing.confirmed_carrier === 'string' && typeof routing.confirmed_number === 'string') {
    routing.cleared_confirmation = { carrier: routing.confirmed_carrier, number: routing.confirmed_number };
  }
  delete routing.confirmed_carrier; delete routing.confirmed_number;
  delete routing.confirmed_tracking_url; delete routing.confirmed_postcode;
}

/** How long after a carrier first found no parcel with a postcode Peek gave it, before the first scan, a miss tells the owner. */
const GIVEN_POSTCODE_MISS_MS = 6 * HOUR;
/** How recent the last successful check is while it still stands for the parcel's progress, around the clock. */
export const FRESHNESS_WINDOW_MS = HOUR;
/** How old the last answer is when a parcel's first missed check brings its next check forward (`early_recheck`). */
const EARLY_RECHECK_AFTER_MS = 3 * HOUR;

/** An account's parcel: lookups without an account have no owner (`one_off`), and every account's parcel has one. */
export function accountParcel(parcel: JsonObject): boolean {
  return parcel.one_off === false || (parcel.one_off == null && typeof parcel.user_id === 'string');
}
/** How often a parcel asks the universal providers, around the clock. */
const UNIVERSAL_SPACING_MS = 15 * 60_000;
/**
 * How long before the filed carrier's turn another source's turn waits for it, so the check that comes asks the
 * carrier too: as long as the providers' own spacing.
 */
const OWN_TURN_GRACE_MS = UNIVERSAL_SPACING_MS;
/**
 * A number filed under no carrier that nothing has answered for by 3 days after the parcel was added
 * (NAMING_SLOW_AFTER_MS) is rarely named later by a provider: a check nobody asked for then asks one provider about
 * it once every 3 days from the last check that asked one (NAMING_SPACING_MS), not on each of its checks. A check
 * someone asked for (adding, opening, refreshing or changing the parcel) asks them as before.
 */
const NAMING_SLOW_AFTER_MS = 3 * DAY;
const NAMING_SPACING_MS = 3 * DAY;
/**
 * Beside the filed carrier's label alone, a round asks two providers rather than all of them, these two first: the ones
 * whose history most often brought news there, mostly the legs before the carrier's own. About 1 round in 100 brings
 * any, so asking every provider costs far more lookups than it is worth.
 */
const LABEL_ROUND: readonly UniversalSource[] = ['17TRACK', 'Ship24'];
/**
 * Carriers beside whose label alone no provider is asked: over a month of rounds beside the labels of ten parcels or
 * more each, none ever showed a move the carrier did not. Their label is the whole truth until their own first scan. The
 * origins and Cainiao, which follow the leg before the carrier's, keep their turns, and a parcel that has moved, or that
 * a provider's history serves, keeps its providers. A carrier with fewer parcels stays off this list.
 */
const LABEL_SETTLED: ReadonlySet<string> = new Set(['aliexpress', 'allegro-one', 'brt', 'canada-post', 'chronopost', 'correios-br',
  'ctt-express', 'dpd-pl', 'fedex', 'four-px', 'gofo-fr', 'huahan', 'jadlog', 'jcex', 'jrt', 'js-express', 'la-poste',
  'lingdong', 'mondial-relay', 'pasarex', 'sameday', 'sengi-express', 'spx-br', 'straightship', 'techlink', 'wanbexpress',
  'whatsship', 'yanwen', 'yunexpress', 'ywe']);
const millis =(value: unknown): number => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? Date.parse(value) : 0;
const iso = (value: number): string => new Date(value).toISOString();
/**
 * A filed carrier still answering with the parcel's label alone this long after it first listed
 * it may only scan the parcel once it reaches its own leg, while providers follow the legs before
 * it: they are asked too, as for a partial answer, at labelSpacing while none shows progress.
 * A carrier that delivers at home scans most labels within a day; one that takes a parcel over
 * after a border, within days.
 */
const LABEL_WAIT = 2 * DAY;
/**
 * How long a provider's fuller history stands beside the carrier's partial answer while that answer stays the
 * same: any scan the carrier adds ends it at once.
 */
const PARTIAL_HOLD = 3 * HOUR;
/**
 * China Post's guest answer lists its newest scans alone. Once the parcel's stored rows hold the part it leaves out,
 * a scheduled check stores that answer itself, its new scans included, and asks the providers beside it once a day
 * rather than on each new scan: their history held the same scans, and the rest is history that no longer changes.
 * The daily round keeps the legs only a provider relays.
 */
const TRUNCATED_ROUND = DAY;
/**
 * Beside the carrier's own answer, providers follow the cadence of a parcel they alone answer for: once the parcel's
 * newest scan is QUIET_AFTER old, a scheduled check that gets the same answer from the carrier keeps the history a
 * provider served beside it for QUIET_HOLD. The carrier is still asked every check, so its news shows at once.
 */
const QUIET_HOLD = 3 * HOUR;
const QUIET_AFTER = DAY;
/**
 * How long a provider without history for a number nothing has answered for waits before it is asked again,
 * by its answers without history in a row, unless the parcel is filed under a carrier with no adapter of its own: at
 * the first hourly check, at the last one, half a day on, then daily. A carrier's own adapter finds nearly every
 * first scan that comes after the first hour. Where the providers alone track the carrier, they keep the usual waits.
 */
const UNANSWERED_PROVIDER_WAITS = [45 * 60_000, 4 * HOUR, 12 * HOUR, DAY];
const LABEL_SPACING = 6 * HOUR;
interface LabelRounds { empty: number; carrier: number; providers: number; answer?: string; served?: string }
const scanCount = (result: CarrierResult): number => result.events?.length ?? 0;
/**
 * How long the providers wait after their last round beside the carrier's label alone: LABEL_SPACING,
 * 12 h after a round that added no scan and a day after a second. A scan the carrier adds since, or
 * one a provider added in that round, brings LABEL_SPACING back. The carrier is still asked every check.
 */
function labelSpacing(rounds: LabelRounds | undefined, carrierScans: number): number {
  if (!rounds || rounds.empty === 0 || carrierScans > rounds.carrier) return LABEL_SPACING;
  return rounds.empty === 1 ? 12 * HOUR : DAY;
}
/**
 * How long the providers wait after their last round beside the carrier's partial answer, or beside its label once
 * a provider's progress served the parcel: UNIVERSAL_SPACING_MS, an hour after a round that brought nothing new and
 * 6 h after a second, whether the round served the parcel a provider's history or found none fuller. A scan the carrier
 * adds since brings UNIVERSAL_SPACING_MS back, as does news in its partial answer (`partialNews`).
 */
function partialSpacing(rounds: LabelRounds | undefined, carrierScans: number): number {
  if (!rounds || rounds.empty === 0 || carrierScans > rounds.carrier) return UNIVERSAL_SPACING_MS;
  return rounds.empty === 1 ? HOUR : 6 * HOUR;
}
/** The carrier's partial answer as the providers' rounds compare it: its stage and when it was updated. */
const partialMark = (result: CarrierResult): string => `${resultStage(result) ?? ''}@${result.last_update ?? ''}`;
/**
 * Whether the carrier's partial answer says something the providers' last round did not stand beside: another stage or
 * a later update. Before a round noted the answer, its stage other than the parcel's. A provider's history that serves
 * the parcel can leave it in another stage than the carrier's summary for as long as neither changes, which is no news.
 */
function partialNews(rounds: LabelRounds | undefined, result: CarrierResult, parcelStage: unknown): boolean {
  return rounds?.answer !== undefined ? rounds.answer !== partialMark(result) : resultStage(result) !== parcelStage;
}
/**
 * The round just made: `providers` is the most scans one held beside the carrier's answer, the history that served the
 * parcel's included, `answer` the carrier's partial answer (`partialMark`) and `served` the provider that served it.
 */
function labelRound(last: LabelRounds | undefined, carrier: number, providers: number, answer?: string, served?: string): LabelRounds {
  const added = carrier > (last?.carrier ?? carrier) || providers > (last?.providers ?? carrier)
    || (answer !== undefined && last?.answer !== undefined && answer !== last.answer);
  return { empty: added ? 0 : Math.min(2, (last?.empty ?? 0) + 1), carrier, providers,
    ...(answer !== undefined ? { answer } : {}), ...(served ? { served } : {}) };
}
/** When an answer first listed the parcel: its earliest dated scan or update, else when the parcel was added. 0 when nothing dates it. */
function listedSince(value: RoutedResult, addedAt: unknown): number {
  const zone = resultTimezone(value.sourceCarrierId, value.result);
  const times = [value.result.last_update, ...(value.result.events ?? []).map((event) => event.time)]
    .map((time) => Date.parse(eventTimestamp(time, zone) ?? '')).filter((time) => time > 0);
  return times.length ? Math.min(...times) : millis(addedAt);
}
/**
 * Whether a scan is as new as the parcel's newest. A scan dated to the minute (Sameday's) is as
 * new as anything within that minute: the parcel's newest may be the same scan read to the
 * second, or the moment the parcel was added.
 */
export function asNewAs(scan: number, watermark: number): boolean {
  return scan % 60_000 === 0 ? scan + 60_000 > watermark : scan >= watermark;
}
export function routingFailure(error: unknown): { kind: RoutingFailureKind; retryAfterMs: number } {
  // Errors from the carrier package carry their kind; classify those first so
  // a wrong shipment or malformed payload keeps its hourly retry, and only fall
  // back to status sniffing for errors raised outside the taxonomy.
  const kind = carrierErrorKind(error);
  if (kind !== null) {
    const retryAfterMs = Math.max(0, Math.min(7 * DAY, retryAfterMsOf(error) ?? 0));
    if (kind === 'rate_limited') return { kind: 'rate_limited', retryAfterMs };
    if (kind === 'not_found') return { kind: 'not_found', retryAfterMs: 0 };
    if (kind === 'challenge') return { kind: 'verification', retryAfterMs: 0 };
    if (kind === 'input_required') return { kind: 'input_required', retryAfterMs: 0 };
    // A number the carrier does not issue waits as a parser failure does: no sooner retry can succeed.
    if (kind === 'schema' || kind === 'invalid_input') return { kind, retryAfterMs: 0 };
    // So does one it finds several parcels under, until the owner adds each parcel's own number.
    if (trackingFailureCode(error) === 'carrier:several_parcels') return { kind: 'invalid_input', retryAfterMs: 0 };
    return { kind: 'transport', retryAfterMs };
  }
  let current = error;
  for (let i = 0; i < 8 && current instanceof Error; i++, current = current.cause) {
    const details = current as Error & { status?: number; retryAfterMs?: number };
    if (details.status === 429) return { kind: 'rate_limited', retryAfterMs: Number.isFinite(details.retryAfterMs) ? Math.max(0, Math.min(7 * DAY, details.retryAfterMs!)) : 0 };
    if (details.status === 404) return { kind: 'not_found', retryAfterMs: 0 };
    if (details.status === 401 || details.status === 403 || /Challenge|Verification/.test(current.name)) return { kind: 'verification', retryAfterMs: 0 };
  }
  return { kind: error instanceof TypeError || error instanceof RangeError || error instanceof SyntaxError ? 'schema' : 'transport', retryAfterMs: 0 };
}
/**
 * An adapter's own verdict that it holds no history for the number (17TRACK code 400,
 * Postal Ninja's empty lookup, a national post's miss) describes the number. A provider's other inconclusive
 * answers (busy, a guest request refused, a quota spent, the carrier it asks unavailable), like an HTTP 5xx,
 * describe the provider: it did not answer.
 */
export function answeredWithoutHistory(error: unknown, carrier = false): boolean {
  let current = error;
  for (let i = 0; i < 8 && current instanceof Error; i++, current = current.cause) {
    // Only a parcel the source lists without scans, or one its tracking does not know yet, is an answer;
    // a provider's history of undated rows alone is one too.
    if (current instanceof CarrierError) return current instanceof NoHistoryError
      || (current instanceof IndeterminateError && (UNKNOWN_ITEM_REASONS.has(current.reason ?? '')
        || (!carrier && current.reason === 'undated_history')));
  }
  return false;
}
/**
 * Whether a universal provider's postcode request can be about this number:
 * its shape fits a carrier, or a carrier named for the parcel takes a postcode.
 * A number that no carrier issues in that shape was misread, and no postcode
 * answers that.
 */
export function plausibleInputRequest(number: string, carriers: readonly (string | undefined)[] = []): boolean {
  const detected = detectCarrierMatch(number);
  return detected.carrier !== 'unknown' || detected.candidates.length > 0 || carriers.some((carrier) => carrier !== undefined
    && carrier in CARRIER_DEFINITIONS && postcodeInputs(carrier, number).length > 0);
}
/**
 * Countries a carrier's parcels reach beside those its catalog entry lists: Mondial Relay's for Italy, which InPost
 * delivers there under the same number, and Spring GDS's, which is mail to every country.
 */
const ALSO_SERVES: Readonly<Record<string, readonly string[] | 'everywhere'>> = { 'mondial-relay': ['IT'], 'spring-gds': 'everywhere' };
/** The carrier whose postcode a universal provider asks for, when it names one. */
export function askingCarrier(error: unknown): string | undefined {
  let current = error;
  for (let depth = 0; depth < 8 && current instanceof Error; depth += 1) {
    if (current instanceof InputRequiredError) return current.carrier;
    current = current.cause;
  }
  return undefined;
}
/**
 * Whether a universal provider's postcode request can be about a parcel filed under no carrier. The provider names the
 * carrier that wants the postcode from the number's shape alone, so one that does not serve the country the number was
 * looked up from is a wrong guess, and no postcode answers it. A request that names no carrier, or one the catalog
 * places in no country, and a lookup from an unknown country still ask.
 */
export function servedInputRequest(carrier: string | undefined, country: string | null | undefined): boolean {
  const countries = carrier ? countriesOf(carrier) : [];
  if (!carrier || !country || !countries.length) return true;
  const also = ALSO_SERVES[carrier];
  return countries.includes(country) || also === 'everywhere' || also?.includes(country) === true;
}
/**
 * The carrier to offer for a number no carrier or provider has answered for yet: the first
 * carrier detection lists for it that serves the country it was looked up from (Italy for Mondial
 * Relay too, `ALSO_SERVES`; a carrier of every country's mail only where the catalog places it), takes the
 * delivery postcode and nothing else for numbers of this shape, and that recognition cannot ask
 * about it without it (Mondial Relay's 8-digit shipments, and Paack's SHEIN numbers, whose
 * postcode is optional because other sources are asked without it). Nothing says that carrier
 * has the parcel.
 */
export function suggestedPostcodeCarrier(number: string, country: string | null): string | undefined {
  if (!country) return undefined;
  const detected = detectCarrierMatch(number);
  if (detected.confidence !== 'low') return undefined;
  const askable = new Set([...recognitionCandidates(number, { countryHint: country }),
    ...recognitionCandidates(number, { countryHint: country, phase: 'browser' })].map(({ carrier }) => carrier));
  return detected.candidates.find((candidate) => AUTOMATIC_CARRIER_IDS.has(candidate) && !askable.has(candidate)
    && [...CARRIER_DEFINITIONS[candidate]?.countries ?? [], ...Array.isArray(ALSO_SERVES[candidate]) ? ALSO_SERVES[candidate] : []].includes(country)
    && activeRequirements(candidate, number).map(({ field }) => field).join() === 'postcode');
}
/** The carrier to offer the owner of a parcel filed under no carrier that no carrier or provider has answered for yet (suggestedPostcodeCarrier). */
export function suggestedInput(parcel: JsonObject, state: RoutingState): RoutingState['input_suggested'] {
  const metadata = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const country = normalizedLookupCountry(metadata.lookup_country_hint);
  if (String(parcel.carrier) !== 'unknown' || !country || ['delivered', 'returned'].includes(String(parcel.current_stage))
    || metadata.original_carrier || state.last_event_at || state.confirmed_carrier || state.discovered_carrier
    || state.input_needed) return undefined;
  const carrier = suggestedPostcodeCarrier(String(parcel.tracking_number ?? ''), country);
  return carrier ? { carrier, field: 'dpdPostcode' } : undefined;
}
/**
 * The universal providers a recheck of a number nobody has answered may ask, of
 * `ordered`, the check's own order; it contacts one of them at most. The first carrier its
 * detection names or lists with coverage evidence gives those that had history for it, fuller
 * first. A number pointing to no such carrier, or to one no provider had history for, gets
 * the HTTP provider the Add preflight asks, Ship24: the browser-service ones cost more, and
 * nothing points to them.
 */
export function recheckSources(number: string, ordered: readonly UniversalSource[], enablePostalNinja?: boolean): UniversalSource[] {
  const detected = detectCarrierMatch(number);
  const plan = universalPlan({ carriers: detected.confidence === 'high' ? [detected.carrier] : detected.candidates,
    trackingNumber: number, enablePostalNinja });
  const covered = plan.carrier ? plan.sources.filter((source) => ordered.includes(source) && ['full', 'partial'].includes(plan.tier(source))) : [];
  return covered.length ? covered : ordered.filter((source) => source === 'Ship24');
}
/** A parcel carrier's own zone, when its catalog names one. */
function carrierZone(carrier: string): string | null {
  try {
    const zone = carrierTimezone(carrier);
    return zone === 'UTC' ? null : zone;
  } catch { return null; }
}
// A field path as the scraper names it in `unread_estimates`, short enough for a signal's subject.
const UNREAD_ESTIMATE_FIELD = /^[A-Za-z][\w.[\]-]{0,79}$/;

/**
 * A reply field's value the scraper gives beside the name (`unread_estimate_values`), when it is a scalar: a finite
 * number, a boolean, or a string of 1 to 64 characters (Australia Post's minutes and stops away on the run).
 */
function unreadEstimateValue(result: CarrierResult, field: string): { value?: UnreadEstimateValue } {
  const values = (result as { unread_estimate_values?: unknown }).unread_estimate_values;
  const value = isRecord(values) && Object.hasOwn(values, field) ? values[field] : undefined;
  const scalar = typeof value === 'number' ? Number.isFinite(value) : typeof value === 'boolean'
    || (typeof value === 'string' && value.trim().length >= 1 && value.trim().length <= 64);
  return scalar ? { value: typeof value === 'string' ? value.trim() : value as number | boolean } : {};
}

/** The reply fields an adapter's answer names as holding an estimate it does not read yet. */
function unreadEstimates(result: CarrierResult): string[] {
  const named = result.unread_estimates;
  return Array.isArray(named)
    ? [...new Set(named.filter((field): field is string => typeof field === 'string' && UNREAD_ESTIMATE_FIELD.test(field)))].slice(0, 8)
    : [];
}

/** Whether an answer holds anything: a scan, or a status or stage past unknown or pending. */
export function usable(value: CarrierResult): boolean {
  return Boolean(value.events?.length || value.status && !['unknown', 'pending'].includes(value.status)
    || value.current_stage && value.current_stage !== 'pending');
}
const PROGRESS_STAGES = new Set<string>(STAGES.filter((stage) => !['pending', 'registered'].includes(stage)));
/** Movement worth retaining a provider for; registration alone only establishes the label. */
export function hasRoutingProgress(result: CarrierResult): boolean {
  return PROGRESS_STAGES.has(resultStage(result) ?? '') || (result.events ?? []).some((event) =>
    PROGRESS_STAGES.has(event.stage ?? '') || PROGRESS_STAGES.has(inferStage(event.description ?? '', 'pending')));
}
/**
 * The saved stage as today's scraper reads the scans the parcel keeps, for the progress an answer
 * must show. A row only a universal provider wrote is staged by its wording, which a scraper fix
 * can re-read as an earlier stage (a provider's relay of ePost Global's "in transit to the
 * processing center" is its label). Once no row reads past registration, neither does the parcel:
 * an answer without progress takes nothing back. A row at a clock a carrier now holds back as
 * written ahead of it (`routing.written_ahead`, by default the parcel's own) is no scan either: a
 * release that did not yet hold a tracker's script back stored its first steps as scans. A parcel
 * loaded without its rows, whose saved progress no row showed, or that is delivered, returned or
 * held by an exception keeps its stage.
 */
export function rereadStage(parcel: JsonObject,
  routing: unknown = isRecord(parcel.carrier_data) ? parcel.carrier_data.routing : undefined): string {
  const saved = String(parcel.current_stage ?? 'pending');
  const stored = parcel[STORED_EVENT_IDENTITIES];
  if (!PROGRESS_STAGES.has(saved) || ['delivered', 'returned', 'exception'].includes(saved) || !Array.isArray(stored)) return saved;
  const rows = stored.filter(isRecord);
  const kept = isRecord(routing) && isRecord(routing.written_ahead) ? routing.written_ahead : null;
  const held = kept && kept.number === parcel.tracking_number && isRecord(kept.carriers)
    ? Object.values(kept.carriers).flatMap((clocks) => Array.isArray(clocks) ? clocks.filter((clock): clock is string => typeof clock === 'string') : [])
    : [];
  const clock = (value: unknown) => typeof value === 'string' ? value : undefined;
  const read = rows.map((row) => held.length && atWrittenClock({ time: clock(row.time), local_time: clock(row.local_time) }, held) ? 'pending'
    : typeof row.universal_provider === 'string'
      ? inferStage(String(row.description ?? ''), String(row.stage ?? 'pending')) : String(row.stage ?? 'pending'));
  if (!rows.some((row) => PROGRESS_STAGES.has(String(row.stage ?? ''))) || read.some((stage) => PROGRESS_STAGES.has(stage))) return saved;
  return read.includes('registered') ? 'registered' : 'pending';
}
/** What a carrier's local-clock answer shows: its scans and its stage. */
function localAnswer(result: CarrierResult): { scans: number; stage: string | null } {
  return { scans: result.events?.length ?? 0, stage: resultStage(result) };
}
/**
 * Whether a provider dates every scan of a carrier's local-clock answer: a scan of the same
 * stage at the instant the scan's local time gives in the carrier's catalog zone, to the
 * minute, or an hour off (SEUR's Canary Islands run an hour behind Madrid). Only provider
 * times with an offset count; a carrier the catalog places in no zone has none to read.
 */
function datesEveryScan(carrier: string, answer: CarrierResult, provider: CarrierResult): boolean {
  const zone = carrierZone(carrier);
  const scans = answer.events ?? [];
  const minute = (time: unknown, timezone?: string) => Math.floor(Date.parse(eventTimestamp(time, timezone) ?? '') / 60_000);
  const stage = (event: { stage?: string; description?: string }) => event.stage ?? inferStage(event.description ?? '', 'pending');
  const dated = (provider.events ?? []).filter((event) => typeof event.time === 'string' && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(event.time));
  return zone !== null && scans.length > 0 && scans.every((scan) => {
    const local = minute(scan.local_time ?? scan.time, zone);
    return dated.some((event) => stage(event) === stage(scan) && [0, 60].includes(Math.abs(minute(event.time) - local)));
  });
}
const DAY_ALONE = /^\d{4}-\d{2}-\d{2}$/;
const offsetTime = (time: unknown): time is string => typeof time === 'string' && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(time);
/**
 * Whether a provider's history is a carrier's answer whose scans are dated, or dated by their day
 * alone, with nothing more than a guess at the clock of those days: each of the provider's scans
 * is at an instant the carrier gives, to the minute, at midnight of one of those days (on the
 * carrier's catalog clock, or UTC), or itself dated by one of those days alone.
 */
function guessesDayClocks(carrier: string, answer: CarrierResult, provider: CarrierResult): boolean {
  const zone = carrierZone(carrier) ?? 'UTC';
  const scans = answer.events ?? [];
  const days = new Set(scans.flatMap((scan) => !offsetTime(scan.time) && DAY_ALONE.test(scan.local_time ?? '') ? [scan.local_time!] : []));
  const instants = new Set(scans.flatMap((scan) => offsetTime(scan.time) ? [Math.floor(Date.parse(scan.time) / 60_000)] : []));
  const events = provider.events ?? [];
  if (!days.size || events.length !== scans.length
    || scans.some((scan) => !offsetTime(scan.time) && !DAY_ALONE.test(scan.local_time ?? ''))) return false;
  return events.every((event) => {
    if (!offsetTime(event.time)) return DAY_ALONE.test(event.local_time ?? '') && days.has(event.local_time!);
    if (instants.has(Math.floor(Date.parse(event.time) / 60_000))) return true;
    return [zone, 'UTC'].some((clock) => {
      const at = DateTime.fromISO(event.time as string, { zone: clock });
      return at.isValid && at.toFormat('HH:mm:ss') === '00:00:00' && days.has(at.toISODate()!);
    });
  });
}
/** The newest instant of a routed result, read in its source's zone exactly as its events are persisted. */
function latest(value: RoutedResult): number {
  return latestResultTime(value.result, value.sourceCarrierId);
}
// Numbers are reused, and carriers' number spaces overlap (a 12-digit Yamato
// number can be an old FedEx parcel). A history that ended three months before
// the parcel was added, without a delivery or return, is the number's earlier
// parcel, whichever source gives it and whichever carrier it names: a seller's
// label can wait a month for the parcel, and an old delivery may be a parcel
// looked up again. For a parcel filed under a specific carrier, so is a
// universal history that ended a month before and names only other catalog carriers.
// A number of eight characters or fewer that no carrier recognized recurs across
// carriers and years, and a universal matches it to any of them: for such a parcel,
// a history that reached a delivery or return a week before it was added is a stranger's.
const OLD_LABEL_GAP = 90 * DAY;
const OTHER_CARRIER_GAP = 30 * DAY;
const SHORT_NUMBER_LENGTH = 8;
const SHORT_NUMBER_GAP = 7 * DAY;
// Carriers give out bare runs of digits this short again within months, several of them at once (DPD Ireland and TNT
// nine, DHL Express ten): a delivery two weeks before the parcel was added, all of it in other countries than the
// reader's, is more likely a stranger's than the reader's own.
const REUSED_DIGITS_LENGTH = 10;
const REUSED_DIGITS_GAP = 14 * DAY;
/**
 * Shipping platforms a shop books other carriers through. A provider can name one beside the
 * parcel's carrier, or in its place, but no catalog entry or adapter of its own could track it.
 * Wish Post is Wish's: a provider names it between HuaHan and Cainiao on a HuaHan waybill. ShipBob is a
 * fulfilment company that books USPS and others for the shops it ships for. CoolRunner sells shops
 * Bring, DAO, GLS and PostNord labels in Denmark.
 */
const SHIPPING_PLATFORMS: ReadonlySet<string> = new Set(['coolrunner', 'easyship', 'packlink', 'sendcloud', 'shipbob', 'shiprocket', 'wishpost']);
function isShippingPlatformName(name: string): boolean {
  return SHIPPING_PLATFORMS.has(name.toLowerCase().replace(/[^a-z0-9]/g, ''));
}
/**
 * Whether a reported name can mean this carrier: the carrier the name names read with the number, as the
 * scraper reads a provider's name ("Jumppoint" names the network the number belongs to), its id, a brand
 * network of it, or a name the catalog doesn't know.
 */
function mayNameCarrier(name: string, carrier: string, number: string): boolean {
  if (universalCarrierHints([name], number).discovered_carrier === carrier) return true;
  const id = carrierIdFromName(name);
  if (id) return id === carrier;
  const networks = brandCarrierIds(name);
  if (networks.length) return networks.includes(carrier);
  const brand = carrierBrand(carrier);
  if (brand && name.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(brand)) return true;
  return !isKnownCarrierName(name);
}
/**
 * The newest scan of the answers, read closely enough to tell an age in months: a wall clock
 * without an offset reads as UTC, and so does a scan an adapter dates on the carrier's local
 * clock alone (`local_time`), which `latestResultTime` leaves out. 0 when nothing is dated.
 */
function newestScan(results: readonly (CarrierResult | undefined)[]): number {
  return Math.max(0, ...results.flatMap((result) => result ? [latestResultTime(result, 'unknown'),
    ...[result.last_update_local, ...(result.events ?? []).map((event) => event.local_time)]
      .map((time) => Date.parse(eventTimestamp(time) ?? '') || 0)] : []));
}
/** Whether an answer reached a delivery or a return. */
function finished(result: CarrierResult): boolean {
  return [resultStage(result), ...(result.events ?? []).map((event) => event.stage)]
    .some((stage) => stage === 'delivered' || stage === 'returned');
}
/**
 * Whether an answer is a reused number's earlier parcel: its newest scan, a handoff's earlier
 * leg included, ended three months before the parcel was added, and it never reached a
 * delivery or return. An answer without a date is no older parcel.
 */
export function oldLabel(addedAt: unknown, ...results: (CarrierResult | undefined)[]): boolean {
  const newest = newestScan(results);
  return newest > 0 && newest < millis(addedAt) - OLD_LABEL_GAP
    && !results.some((result) => result && finished(result));
}
/**
 * Whether an answer's oldest scan, a handoff's earlier leg included, came once the parcel was past the month recognition
 * asks in: a parcel is on its way within weeks of being added, so it is another one the number was given to since. An
 * answer without a date is no later parcel.
 */
function beganLater(addedAt: unknown, ...results: (CarrierResult | undefined)[]): boolean {
  const oldest = Math.min(...results.flatMap((result) => (result?.events ?? []).map((event) => event.time ?? event.local_time))
    .map((time) => Date.parse(eventTimestamp(time) ?? '')).filter(Number.isFinite));
  return Number.isFinite(oldest) && oldest > millis(addedAt) + CANDIDATE_PROBE_WINDOW;
}
/**
 * Whether a lookup without an account would be forgotten as soon as it is filed with this answer: 30 days after its
 * delivery or return, as public.parcel_link_forget_at counts them. The lookup itself is older than that.
 */
function forgottenOnceFiled(result: CarrierResult, now: Date): boolean {
  const stage = resultStage(result);
  if (stage !== 'delivered' && stage !== 'returned') return false;
  const ended = Math.max(0, ...(result.events ?? []).filter((event) => event.stage === stage)
    .map((event) => Date.parse(eventTimestamp(event.time ?? event.local_time) ?? '')).filter((time) => time <= now.getTime()));
  return ended + 30 * DAY <= now.getTime();
}
/** The furthest a local clock runs ahead of UTC. */
const WALL_CLOCK_AHEAD = 14 * HOUR;
/**
 * The carrier recognition settles on for a parcel. An answer whose newest scan came after the parcel was added is that
 * parcel's, however long ago it ended: it is not aged as a reused number's earlier parcel is, whose scans all came
 * before. A time on a local clock came after once it did in every zone.
 */
function settledFor(addedAt: unknown, outcomes: readonly RecognitionOutcome[], now: Date) {
  const added = millis(addedAt);
  const movedSince = ({ lastActivityAt, lastActivityLocal }: RecognitionOutcome) => {
    const at = Date.parse(lastActivityAt ?? '');
    const wall = isoTime(lastActivityLocal, 'UTC')?.timestamp ?? Number.NaN;
    return (Number.isFinite(at) ? at : wall - WALL_CLOCK_AHEAD) >= added;
  };
  return settleRecognition(added ? outcomes.map((outcome) => movedSince(outcome) ? { ...outcome, lastActivityAt: now.toISOString() } : outcome) : outcomes, now);
}
/** The countries the catalog places a carrier in; none for one it places in no country. */
const countriesOf = (carrier: string): readonly string[] =>
  (CARRIER_DEFINITIONS as Record<string, { countries?: readonly string[] } | undefined>)[carrier]?.countries ?? [];
/** Stages a carrier's own scan shows on the way to a delivery. */
const BEFORE_DELIVERY: ReadonlySet<string> = new Set(['registered', 'accepted', 'in_transit', 'customs', 'out_for_delivery', 'failed_attempt', 'ready_for_pickup']);
/**
 * Whether the carrier's own stored scans moved on after an answer's delivery: one of them on the
 * way to a delivery, dated by the carrier more than a day after the answer's newest delivery. A
 * day covers a provider that reads the carrier's wall clock as UTC.
 */
function deliveryBehindOwnScans(result: CarrierResult, carrier: string, stored: unknown): boolean {
  const delivered = Math.max(0, ...(result.events ?? []).filter((event) => event.stage === 'delivered')
    .map((event) => Date.parse(eventTimestamp(event.time) ?? '') || 0));
  return delivered > 0 && Array.isArray(stored) && stored.filter(isRecord).some((row) =>
    String(row.provider_event_id ?? '').startsWith(`${carrier}:`) && row.observed_without_provider_timestamp !== true
    && BEFORE_DELIVERY.has(String(row.stage ?? '')) && millis(row.occurred_at) > delivered + DAY);
}
/**
 * Whether an answer that reached a delivery or return ended a month before the carrier's own first stored
 * scan: a parcel is not delivered or returned before its carrier first scans it, whatever carrier the answer
 * names, so it is the reused number's earlier parcel (DPD Romania's, which a provider names as DPD Romania).
 * A history that only starts early stands, as a seller's label that waits for the parcel, and the month leaves a
 * provider's delivery that the carrier's scans contradict within weeks to the stage rules.
 */
function finishedBeforeOwnScans(result: CarrierResult, carrier: string, stored: unknown): boolean {
  if (!finished(result) || !Array.isArray(stored)) return false;
  const first = Math.min(...stored.filter(isRecord).filter((row) => String(row.provider_event_id ?? '').startsWith(`${carrier}:`)
    && row.observed_without_provider_timestamp !== true).map((row) => millis(row.occurred_at)).filter((at) => at > 0));
  const newest = newestScan([result]);
  return Number.isFinite(first) && newest > 0 && newest < first - OTHER_CARRIER_GAP;
}
/**
 * Whether every carrier an answer names refuses the number by its check digit (`checksumRejections`): none
 * of them issued it, so the provider matched the number to another one.
 */
function namesOnlyRefusing(result: CarrierResult, number: string): boolean {
  const names = Array.isArray(result.reported_carriers)
    ? result.reported_carriers.filter((name): name is string => typeof name === 'string') : [];
  const refusing = new Set<string>(checksumRejections(number).map(({ carrier }) => carrier));
  return names.length > 0 && names.every((name) => refusing.has(carrierIdFromName(name) ?? ''));
}
/**
 * Whether a universal history is the number's earlier parcel, not the one filed under this carrier
 * at this time. One that names no carrier is when the carrier's own stored scans moved on after its
 * delivery: the provider matched the number to another parcel. Whatever it names, so is one that
 * finished a month before the carrier's own first scan. Under no carrier, so is one that finished a
 * month before the parcel was added naming only carriers that refuse the number: Ship24 names DHL
 * Express, with a delivery months old, for ten digits that fail DHL Express's waybill check.
 */
export function foreignHistory(result: CarrierResult, carrier: string, addedAt: unknown, number: string, stored?: unknown): boolean {
  if (oldLabel(addedAt, result)) return true;
  if (carrier === 'unknown' && number.length <= SHORT_NUMBER_LENGTH && finished(result)) {
    const newest = newestScan([result]);
    return newest > 0 && newest < millis(addedAt) - SHORT_NUMBER_GAP;
  }
  if (carrier === 'unknown' && finished(result) && namesOnlyRefusing(result, number)) {
    const newest = newestScan([result]);
    if (newest > 0 && newest < millis(addedAt) - OTHER_CARRIER_GAP) return true;
  }
  if (carrier === 'unknown' || carrier === 'intl-post') return false;
  if (finishedBeforeOwnScans(result, carrier, stored)) return true;
  const names = Array.isArray(result.reported_carriers)
    ? result.reported_carriers.filter((name): name is string => typeof name === 'string') : [];
  if (!names.length) return deliveryBehindOwnScans(result, carrier, stored);
  if (names.some((name) => mayNameCarrier(name, carrier, number))) return false;
  const newest = newestScan([result]);
  return newest > 0 && newest < millis(addedAt) - OTHER_CARRIER_GAP;
}
/** Digits alone, few enough for carriers to give them out again within months. */
const reusedDigits = (number: string) => number.length <= REUSED_DIGITS_LENGTH && /^\d+$/.test(number);
/**
 * The countries of a history that may be a stranger's: delivered or returned three months before the parcel was added,
 * two weeks for ten digits or fewer, under digits alone, which several carriers give one parcel each. Those of its
 * scans, where they can be placed, and the one it was going to. None for any other history, nor for one that tells
 * neither where it ended nor where it was going: scans that stop at the sender's border may be the reader's own parcel,
 * whose delivery names no place. `carrier`: whose own answer it is.
 */
export function oldDeliveryCountries(result: CarrierResult, addedAt: unknown, number: string, carrier: unknown = result.discovered_carrier): string[] {
  if (!/^\d+$/.test(number) || !finished(result)) return [];
  const newest = newestScan([result]);
  if (!newest || newest >= millis(addedAt) - (reusedDigits(number) ? REUSED_DIGITS_GAP : OLD_LABEL_GAP)) return [];
  const destination = typeof result.destination_country === 'string' ? result.destination_country.toUpperCase() : null;
  const at = (event: NonNullable<CarrierResult['events']>[number]) => Date.parse(eventTimestamp(event.time ?? event.local_time) ?? '') || 0;
  const scans = [...result.events ?? []].sort((first, second) => at(first) - at(second));
  const places = placesForEvents(scans.map((event) => event.location), { destinationCountry: destination,
    carriers: typeof carrier === 'string' ? [carrier] : [] });
  if (!destination && !scans.some(({ stage }, index) => (stage === 'delivered' || stage === 'returned') && places[index])) return [];
  return [...new Set([...(destination ? [destination] : []), ...places.flatMap((place) => place ? [place.country] : [])])];
}
/** Whether an old delivery that touched these countries (`oldDeliveryCountries`) never touched the reader's. */
export function endedElsewhere(countries: readonly string[], country: string | null): boolean {
  return country !== null && countries.length > 0 && !countries.some((touched) => mainland(touched) === mainland(country));
}
/**
 * Whether a universal's history for a parcel filed under no carrier, or a `carrier`'s own, is a stranger's old delivery
 * (`oldDeliveryCountries`) that never touched the country of the reader's lookup: FedEx delivered twelve digits in
 * Tennessee a year and a half before a reader in Finland typed them. One that touches it may be the reader's own, looked
 * up again.
 */
export function deliveredElsewhere(result: CarrierResult, addedAt: unknown, number: string, country: string | null, carrier?: string): boolean {
  return country !== null && endedElsewhere(oldDeliveryCountries(result, addedAt, number, carrier), country);
}
/** A row Peek writes itself (`app:` source), such as "Tracking added". */
export const ownRow = (row: JsonObject) => String(row.provider_event_id ?? '').startsWith('app:');
/** The stored rows of a parcel, all but Peek's own, read as one answer: null when they were not loaded, when there is none, or for a handoff. */
function storedAnswer(parcel: JsonObject): { ids: string[]; answer: CarrierResult } | null {
  const stored = parcel[STORED_EVENT_IDENTITIES];
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  if (!Array.isArray(stored) || data.original_carrier) return null;
  const rows = stored.filter(isRecord).filter((row) => !ownRow(row));
  if (!rows.length || !rows.every((row) => typeof row.provider_event_id === 'string')) return null;
  return { ids: rows.map((row) => String(row.provider_event_id)),
    answer: { status: 'pending', current_stage: String(parcel.current_stage ?? 'pending') as CarrierResult['current_stage'],
      last_update: null, events: rows.map((row) => ({ description: String(row.description ?? ''), stage: String(row.stage ?? 'pending'),
        // A stage change a check stored when it saw it is dated by that check, not by the carrier.
        ...(row.observed_without_provider_timestamp === true ? {} : { time: String(row.occurred_at ?? '') }),
        ...(typeof row.local_time === 'string' ? { local_time: row.local_time } : {}) })) } };
}
/**
 * The stored rows of a parcel that are all a reused number's earlier parcel, as `oldLabel`
 * reads an answer today: the parcel's stage and its rows, other than Peek's own, whose newest
 * scan ended three months before the parcel was added, none of them a delivery or a return. A
 * release or an Add preflight before that rule stored them. The provider ids of those rows;
 * null when the rows were not loaded, when they are not all that parcel's, or for a handoff.
 * A scan a carrier stops listing is not one: the parcel's own scans are not that much older
 * than the parcel, and they stay (`scans_withdrawn`).
 */
export function earlierParcelRows(parcel: JsonObject): string[] | null {
  const stored = storedAnswer(parcel);
  return stored && oldLabel(parcel.created_at, stored.answer) ? stored.ids : null;
}
/**
 * The stored rows of a parcel that are all the number's earlier parcel, now that its carrier has given the number again:
 * they reached a delivery or return and ended a month before the parcel was added, and every scan of the carrier's own
 * answer came a month after them (UPS then lists the new label alone). The provider ids of those rows, or null. A
 * parcel its owner followed to its end was added before it, and keeps it.
 */
export function givenAgainRows(parcel: JsonObject, result: CarrierResult): string[] | null {
  const stored = storedAnswer(parcel);
  if (!stored || !finished(stored.answer)) return null;
  const ended = newestScan([stored.answer]);
  const scans = (result.events ?? []).map((event) => Date.parse(eventTimestamp(event.time ?? event.local_time) ?? ''));
  return ended > 0 && ended < millis(parcel.created_at) - OTHER_CARRIER_GAP
    && scans.length > 0 && scans.every((at) => at > ended + OTHER_CARRIER_GAP) ? stored.ids : null;
}
/** What a parcel keeps of its carrier data once it forgets a reused number's earlier parcel: what the owner gave and the number's cooldowns. */
const KEPT_WITHOUT_EARLIER_PARCEL = ['lookup_country_hint', 'lookup_language', 'postcode_country', 'account_postcode', 'universal_input', 'add_recognition_pending', 'delivery_probe', 'earlier_checked_at'];
/** Routing a reused number's earlier parcel taught: where its answers came from, its watermark and what filed or confirmed it. */
const EARLIER_PARCEL_ROUTING = ['last_event_at', 'last_success_at', 'discovered_carrier', 'preferred_provider', 'preferred_number',
  'reported_carriers_seen', 'provider_copy', 'set_aside', 'partial_history', 'quiet_history', 'partial_checked_at', 'label_rounds', 'carrier_named_at', 'input_suggested', 'likely_carrier', 'written_ahead', 'planned'];
/**
 * The parcel as if it had never stored a reused number's earlier parcel (`earlierParcelRows`):
 * no stage, summary, estimate or rows of that parcel, nor the routing it taught, so the check
 * routes it as a number nobody has seen (the postcode it may suggest, recognition, discovery).
 * The cooldowns the number met stay.
 */
export function withoutEarlierParcel(parcel: JsonObject): JsonObject {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const routing = routingState(parcel);
  for (const key of EARLIER_PARCEL_ROUTING) delete routing[key];
  clearConfirmation(routing);
  const stored = parcel[STORED_EVENT_IDENTITIES];
  return { ...parcel, current_stage: 'pending', last_status_text: null, expected_delivery: null,
    carrier_data: { ...Object.fromEntries(KEPT_WITHOUT_EARLIER_PARCEL.filter((key) => data[key] !== undefined).map((key) => [key, data[key]])), routing },
    ...(Array.isArray(stored) ? { [STORED_EVENT_IDENTITIES]: stored.filter((row) => isRecord(row) && ownRow(row)) } : {}) };
}
/** The routing an answer about the number's next parcel leaves (`givenAgainRows`): what the earlier parcel had taught goes, what the answer set stays. */
export function routingGivenAgain(parcel: JsonObject, routing: JsonObject): JsonObject {
  const before: JsonObject = routingState(parcel);
  return Object.fromEntries(Object.entries(routing)
    .filter(([key, value]) => !EARLIER_PARCEL_ROUTING.includes(key) || !isDeepStrictEqual(value, before[key])));
}
/** Whether a carrier has an adapter of its own for the router to ask. */
export function directCarrier(carrier: string): boolean {
  return AUTOMATIC_CARRIER_IDS.has(carrier) && carrierAdapter(carrier) !== 'universal';
}
/**
 * Whether detection alone names this carrier for the number. Correcting a
 * parcel to it, such as one filed before the rule existed, is the designed
 * outcome and shows no gap in the detection rules.
 */
export function detectionNames(number: string, carrier: string): boolean {
  const detected = detectCarrierMatch(number);
  return detected.confidence === 'high' && detected.carrier === carrier;
}
/**
 * Whether every coded scan of an answer, which has one at least, carries a code the
 * filed carrier's own status map stages from the code alone: the scans are that
 * carrier's, served by a tracker its group shares, as Correos's localizador lists
 * Correos Express's. A carrier sharing the filed one's adapter reads the same map,
 * which proves nothing.
 */
export function filedCarrierCodes(declared: string, carrier: string, result: CarrierResult): boolean {
  if (!directCarrier(declared) || carrierAdapter(declared) === carrierAdapter(carrier)) return false;
  const codes = (result.events ?? []).flatMap((event) => event.provider_code ? [event.provider_code] : []);
  // A wording no map reads leaves the code alone to stage the scan.
  return codes.length > 0 && codes.every((code) => statusMapAnswer({ carrier: declared, providerCode: code, description: '-' }).kind === 'mapped');
}
/**
 * Whether an answer of the EMS Cooperative's tracker, which shows the items of the posts that belong to it, is about an
 * item of the post the parcel is filed under, which detection names for its number and which has an adapter of its own.
 * The post tells more once it answers again (Correios its duties to pay), so the parcel stays with it.
 */
export function issuersItem(declared: string, carrier: string, number: string): boolean {
  return carrier === 'ems' && directCarrier(declared) && detectionNames(number, declared);
}
/**
 * Whether detection names this carrier for the number, prefers it, or lists it
 * first among the carriers recognition asks for the lookup country. In each
 * case the parcel turning out to be that carrier's shows no gap in the
 * detection rules, so no alert is raised.
 */
export function detectionExpects(number: string, carrier: string, countryHint?: string | null): boolean {
  return detectionNames(number, carrier) || detectCarrierMatch(number).preferred[0] === carrier
    || recognitionCandidates(number, { countryHint })[0]?.carrier === carrier;
}

/** How long after a parcel is added recognition asks the carriers its number could belong to. */
export const CANDIDATE_PROBE_WINDOW = 30 * DAY;

/** Whether the parcel was added too long ago for recognition to ask about its number. */
export function pastRecognition(parcel: JsonObject, now = Date.now()): boolean {
  return typeof parcel.created_at === 'string' && now - millis(parcel.created_at) >= CANDIDATE_PROBE_WINDOW;
}

/**
 * How long a carrier that said it does not know the number of a parcel added less than a day ago waits, the first
 * time: the carrier often gets its data an hour or two after the parcel is added. Later misses wait a day.
 */
const FIRST_MISS_WAIT = 2 * HOUR;
/**
 * How many times the wait after a miss doubles, from a day: from the third miss in a row asked with the same, each waits
 * twice as long as the one before, up to 32 days, past the month recognition asks in. A carrier that never knows a
 * parcel's number is asked about six times in that month rather than every day.
 */
const MISS_DOUBLINGS = 5;
/** The asks, 1, 2, 4 then 6 hours apart, of a carrier the number points to, about a parcel's first day. */
const EARLY_ASKS = 6;
/** Every recognition answer a sync waits for; later answers are ignored. */
const RECOGNITION_BUDGET_MS = 15_000;
/**
 * Carriers whose tracker needs longer than that to answer at all, with the time their recognition gets. La Poste
 * Tunisienne's host holds every new connection for some sixteen seconds. A check a reader waits for, the first or a
 * refresh, leaves them to the next scheduled one.
 */
const SLOW_RECOGNITION_MS: ReadonlyMap<string, number> = new Map([['la-poste-tunisienne', 30_000]]);
/** A recognition answer in a check's trail, from the least to the most a carrier said. */
const RECOGNITION_VERDICTS = ['failed', 'unknown', 'no_history', 'known'] as const;
/**
 * A provider busy for no longer than this is only spaced after another check
 * (5 s after a healthy call): it is waited for, at most twice per provider.
 * A lease that says so (`held`) waits as long as the call keeps its budget.
 */
const PACING_WAIT_MS = 6_000;
const PACING_ROUNDS = 2;
/** How often a check waiting for another check's call asks for the provider again. */
const HELD_POLL_MS = 2_000;
/** The most clocks of rows written ahead kept for each carrier of a parcel. */
const WRITTEN_AHEAD_KEPT = 50;

export class RoutingDeferred extends Error {
  /**
   * `attempted` counts providers actually contacted; zero means every tier was still cooling down.
   * `awaitsCarrier`: the check waits for the retry of the carrier that failed in passing, asking no provider.
   */
  constructor(readonly routing: RoutingState, readonly stale: boolean, readonly attempted = 0, readonly awaitsCarrier = false) {
    super(stale ? 'Tracking providers are temporarily unavailable. Previous progress has been kept; another check is scheduled.'
      : 'Previous tracking has been kept; another check is scheduled.');
    // Ends in "Error" so the audit trail records it instead of a bare "Error".
    this.name = 'RoutingDeferredError';
  }
}

/** Per-parcel affinity lives in carrier_data; provider protection is shared in Postgres. */
export class TrackingRouter {
  constructor(readonly options: {
    direct: (parcel: JsonObject, carrier: string) => Promise<RoutedResult>;
    /**
     * The delivery carrier a provider's answer names for a parcel filed under `carrier`, asked as
     * the named partner of a carrier's own answer is (fetchResult): its result once it takes the
     * parcel over, else the provider's answer with the probe's marker.
     */
    handoff?: (parcel: JsonObject, carrier: string, origin: CarrierResult) => Promise<RoutedResult>;
    /** Whether a `direct` lookup failed at the carrier the parcel was handed to, not at the one it names. */
    failedAtPartner?: (error: unknown) => boolean;
    /** Told of the answer that moved the parcel at its own carrier, when the check asks others next (earlyAnswer.ts). */
    goesOn?: (answer: CarrierResult, carrier: string) => void;
    // postcode is the parcel's stored delivery postcode, if the user supplied
    // one, for a provider that submits it with its lookup (17TRACK).
    // timezone is the parcel carrier's catalog zone; when that is UTC, the zone
    // of the carrier confirmed for the same number, else null.
    // carrier is the catalog carrier a direct lookup confirmed for the number,
    // else the one it is filed under (a delivery leg's own for its number),
    // null when unknown: 17TRACK asks about it when its own detection misses.
    // A hint, never proof of the carrier.
    universal: (source: UniversalSource, number: string, timeoutMs: number, postcode: string | null, timezone: string | null, carrier: string | null) => Promise<CarrierResult>;
    health: ProviderHealth;
    preflightInputNeeded?: (number: string, country: string | null) => { provider: string; field: 'dpdPostcode' } | undefined;
    takePrefetchedUniversal?: (source: UniversalSource, number: string, postcode: string | null) => CarrierResult | undefined;
    /**
     * The answer another check of the same run already got, or awaits, for
     * exactly this lookup. Reusing it contacts nobody, so it takes no lease.
     */
    reusedUniversal?: (source: UniversalSource, number: string, postcode: string | null, timezone: string | null, carrier: string | null) => Promise<CarrierResult> | undefined;
    /** A carrier's cheap check of whether it knows a number; without it, no recognition runs. */
    recognize?: (carrier: string, number: string, context?: TrackingContext) => Promise<Recognition>;
    recognizeBrowser?: (carrier: string, number: string, context?: TrackingContext, previousError?: unknown) => Promise<Recognition>;
    /** Whether a carrier's adapter refuses the number as one it does not issue, without a request. */
    refuses?: (carrier: string, number: string) => Promise<boolean>;
    /**
     * When a handoff probe last asked a carrier about the number (`delivery_probe`), as epoch milliseconds, zero
     * when none did: its minimum interval runs from the later of that ask and the router's own (`paced_asks`).
     */
    askedElsewhere?: (carrier: string, number: string) => number;
    /** Told of each ask the router paces (`paced_asks`), so a handoff probe in the same check waits for it too. */
    onAsk?: (carrier: string) => void;
    /** Until when the check leaves a carrier resting from a spell of refusals, as epoch milliseconds, zero when it
     * doesn't (carrierRests.ts): given to scheduled checks only. */
    restsUntil?: (carrier: string) => number;
    /** Whether scheduled checks leave the carrier now, resting from a spell of refusals: given to every check. */
    resting?: (carrier: string) => boolean;
    /**
     * Given to a release's check of a parcel past CANDIDATE_PROBE_WINDOW: the carriers it asks (`lateCarriers` in
     * redetection.ts). It asks no other carrier and no provider.
     */
    lateAsks?: ReadonlySet<string>;
    /** The parcel is a lookup without an account that nobody is reading: a delivery it would be forgotten for waits (`awaits_reader`). */
    unread?: boolean;
    /**
     * The turn of a check the parcel's own carrier's pacing deferred until `free`, as epoch milliseconds: a run apart
     * from the other checks that carrier deferred (pacedTurns.ts). Without it, `free`.
     */
    pacedTurn?: (carrier: string, free: number) => number;
    /** Whether a carrier enters some scans at their planned time, which its own lookup holds back until due (its adapter's `plannedScans`). */
    plannedScans?: (carrier: string) => boolean;
    /**
     * The watermark without what a universal provider's copies of this
     * answer's own scans, read in the wrong zone, add to it: the parcel's
     * stored rows, and `provider`'s answer from this check.
     */
    withoutCopies?: (watermark: number, value: RoutedResult, provider?: CarrierResult) => number;
    /** How many of an answer's scans the parcel's stored rows lack; undefined when they were not loaded. */
    newScans?: (value: RoutedResult) => number | undefined;
    /**
     * Whether an answer that gives its scans' days alone goes past the parcel's stored rows, or for a carrier confirmed for
     * the number before, says the same step on their newest day (daysPast in trackingSync.ts).
     */
    daysPast?: (value: RoutedResult, confirmed: boolean) => boolean;
    /**
     * Whether the parcel's stored rows already hold the part of its history an answer listing the carrier's newest
     * scans alone leaves out (holdsTruncatedPart in trackingSync.ts); undefined when they were not loaded.
     */
    holdsTruncatedPart?: (value: RoutedResult) => boolean | undefined;
    /**
     * For a number nobody has seen, when its hourly checks end (unseenLookup.ts), as epoch
     * milliseconds: the waits it asks again after end by the last of those checks.
     */
    hourlyUntil?: number;
    /** Universal providers' "no history" answers for numbers they tracked, across checks; without it, no block is found. */
    refusals?: ProviderRefusals;
    now?: () => Date;
    /** Waits out a provider's spacing; tests replace the timer. */
    wait?: (ms: number, signal?: AbortSignal) => Promise<unknown>;
    enablePostalNinja?: boolean;
    /**
     * Given to a parcel's first check: under no carrier, Postal Ninja's ask starts beside 17TRACK's once Ship24's turn is
     * over, rather than after it. Told of the ask when another source serves the check: its answer, or null for none.
     */
    besideAnswer?: (answer: Promise<RoutedResult | null>) => void;
    enableTrack123?: boolean;
    /** What each provider had for a carrier's parcels here (providerCoverage.ts): it grades the plan's order for that carrier. */
    observed?: (carrier: string) => Partial<Record<UniversalSource, ObservedCoverage>> | undefined;
    /** `TRACKING_UNIVERSAL_PROVIDERS`: the universal providers a check may ask (providerPolicy.ts); all of them when unset. */
    providers?: string;
    /**
     * A refresh by hand, or an email about the parcel, asked for this check: the parcel's own carrier, which last did
     * not know the number, is asked again before its wait is over (`askedEarly`).
     */
    refreshed?: boolean;
  }) {}

  /**
   * `sparse`: a recheck nobody asked for of a number nobody has answered, which asks the
   * carriers as usual and contacts one universal provider at most (recheckSources).
   */
  async fetch(parcel: JsonObject, scheduled: boolean, signal?: AbortSignal, addition = false, sparse = false): Promise<RoutedResult> {
    const now = () => this.options.now?.() ?? new Date();
    const state = routingState(parcel);
    // Last routed under another scraper release, whose adapters may have answered otherwise.
    const released = state.rules !== catalogRules();
    state.rules = catalogRules();
    if (released) {
      for (const [carrier, failure] of Object.entries(state.failures)) {
        if (releaseLapses(carrier, failure)) failure.retry_at = now().toISOString();
      }
    }
    // Whoever refreshes doesn't wait for the pause a refusal set for the checks nobody asked for (`refusalPause`).
    if (this.options.refreshed) {
      for (const failure of Object.values(state.failures)) {
        if (!failure?.refresh_at || millis(failure.refresh_at) > now().getTime()) continue;
        if (state.direct_retry_at === failure.retry_at) state.direct_retry_at = failure.refresh_at;
        failure.retry_at = failure.refresh_at;
        delete failure.refresh_at;
      }
    }
    delete state.carrier_named_at;
    delete state.quiet_until;
    delete state.paced_turn;
    delete state.early_recheck;
    // This check comes as the rest of a provider that nobody could ask for the new parcel ends (`first_refused`).
    const restEnds = scheduled && state.first_refused?.due === true && state.first_refused.rested === true;
    // A carrier whose minimum interval has passed may be asked again: its ask is forgotten.
    const pacedAsks = Object.entries(isRecord(state.paced_asks) ? state.paced_asks : {})
      .filter(([carrier, at]) => millis(at) + minimumInterval(carrier) > now().getTime());
    if (pacedAsks.length) state.paced_asks = Object.fromEntries(pacedAsks);
    else delete state.paced_asks;
    const previousFailures = state.consecutive_failures;
    const declared = String(parcel.carrier);
    const number = String(parcel.tracking_number ?? '');
    const postcode = String(parcel.dpd_postcode ?? '').trim();
    // The owner changing the postcode clears the parcel's last check: the refusal was of the old one.
    if (state.postcode_refused?.carrier !== declared || !postcode || parcel.last_synced_at == null) delete state.postcode_refused;
    if (state.given_postcode?.carrier !== declared || state.given_postcode.postcode !== postcode
      || parcel.last_synced_at == null && state.given_postcode.missed_at) delete state.given_postcode;
    // And so for the phone digits.
    if (state.phone_digits_refused?.carrier !== declared || !parcelPhoneDigits(parcel, declared) || parcel.last_synced_at == null) {
      delete state.phone_digits_refused;
    }
    const young = !pastRecognition(parcel, now().getTime());
    if (declared === 'unknown' || declared === 'intl-post') {
      if (young) state.recognizers = recognizers(number, normalizedLookupCountry(isRecord(parcel.carrier_data)
        ? parcel.carrier_data.lookup_country_hint : undefined));
      const named = detectCarrierMatch(number);
      state.detected = named.confidence === 'high' ? named.carrier : null;
    } else {
      delete state.recognizers;
      delete state.detected;
    }
    const metadata = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
    const savedNames = Array.isArray(metadata.reported_carriers)
      ? metadata.reported_carriers.filter((name): name is string => typeof name === 'string') : [];
    if (savedNames.length) state.named = universalCarrierHints(savedNames, number).discovered_carrier ?? null;
    else delete state.named;
    // The parcel filed by hand under a carrier whose adapter refuses its number, while another carrier answered for this
    // very number: that carrier is asked at every check its interval allows, and the parcel stays where the reader filed it.
    const servedBy = declared !== 'unknown' && !metadata.original_carrier && typeof state.confirmed_carrier === 'string'
      && state.confirmed_carrier !== declared && state.confirmed_number === number && directCarrier(state.confirmed_carrier)
      && await this.options.refuses?.(declared, number) ? state.confirmed_carrier : undefined;
    if (servedBy) state.served_elsewhere = { picked: declared, carrier: servedBy };
    else delete state.served_elsewhere;
    const countryHint = normalizedLookupCountry(metadata.lookup_country_hint);
    // No carrier's rule takes the number, but one letter slip parts it from these forwarders' waybills (letterAsks.ts).
    const guesses = letterGuesses(number);
    const suggested = suggestedInput(parcel, state);
    if (suggested) state.input_suggested = suggested;
    else delete state.input_suggested;
    const kept = likelyCarrier(parcel, state, now());
    if (kept) state.likely_carrier = kept;
    else delete state.likely_carrier;
    let localDirectFallback: { value: RoutedResult; carrier: string } | undefined;
    let localHistory: JsonObject | undefined;
    // The filed carrier's status alone, part of its history, or its label alone after LABEL_WAIT, while
    // providers are asked for the rest.
    let partialDirect: { value: RoutedResult; carrier: string; label?: true } | undefined;
    const partialHistoryKey = (value: RoutedResult): string | undefined => declared === 'china-post'
      && value.sourceCarrierId === declared && !metadata.original_carrier && isPartialAnswer(value.result)
      && hasRoutingProgress(value.result)
      ? createHash('sha256').update(JSON.stringify([declared, number, parcel.tracking_url,
        parcel.dpd_postcode, metadata.universal_input, value.result])).digest('base64url') : undefined;
    // Any filed carrier's whole answer, with the lookup inputs (QUIET_HOLD). Neither key holds the scraper release, which
    // comes several times a day: a release that changes the carrier's answer changes the key, and the hold ends.
    const answerKey = (value: RoutedResult): string => createHash('sha256').update(JSON.stringify([declared, number,
      parcel.tracking_url, parcel.dpd_postcode, metadata.universal_input, value.sourceCarrierId, value.result])).digest('base64url');
    // Carriers asked in this check whose own answer for the number moved but had only
    // local clocks: the answer, the local history it brought, and how to confirm the carrier.
    const localAnswers = new Map<string, { value: RoutedResult; history: JsonObject | undefined; confirm: () => void }>();
    // Carriers asked in this check whose answer, set aside as undated, goes past the parcel's rows by its days (daysPast):
    // how to take it after all.
    const dayAnswers = new Map<string, () => RoutedResult>();
    // Carriers asked in this check whose own answer for the number was its label alone, set aside
    // as no movement: whether on local clocks, the local history it brought, and how to confirm it.
    const labelAnswers = new Map<string, { value: RoutedResult; history: JsonObject | undefined; confirm: () => void; local: boolean }>();
    // The carrier this check's recognition settled on alone.
    let recognized: string | undefined;
    // That carrier when the parcel's country settled it among a brand's networks and its lookup
    // requires no input (GLS Austria for a parcel in Austria): a provider naming only the brand names it.
    let homeNetwork: string | undefined;
    // Asked again, or its answer on local clocks taken, a carrier has nothing set aside.
    const clearSetAside = (carrier: string) => {
      if (!state.set_aside?.[carrier]) return;
      delete state.set_aside[carrier];
      if (!Object.keys(state.set_aside).length) delete state.set_aside;
    };
    const universalNumber = metadata.original_carrier && metadata.active_tracking_carrier
      && typeof metadata.active_tracking_number === 'string' ? metadata.active_tracking_number : number;
    // The owner's answer to a provider's postcode request, for this number only.
    const providerInput = isRecord(metadata.universal_input) && metadata.universal_input.number === universalNumber
      && typeof metadata.universal_input.postcode === 'string' ? metadata.universal_input.postcode : null;
    // The postcode every universal provider receives.
    const providerPostcode = providerInput ?? (typeof parcel.dpd_postcode === 'string' ? parcel.dpd_postcode : null);
    if (state.preferred_number && state.preferred_number !== universalNumber) state.preferred_provider = undefined;
    // The delivery leg's own carrier when its number is the one looked up.
    const universalCarrier = universalNumber !== number && typeof metadata.active_tracking_carrier === 'string'
      ? metadata.active_tracking_carrier : declared;
    const inputPlausible = plausibleInputRequest(universalNumber, [universalCarrier, state.discovered_carrier,
      state.confirmed_number === universalNumber ? state.confirmed_carrier : undefined]);
    // A provider sent the parcel's own postcode that asked for one all the same asks the owner to check it, until they
    // change it.
    const refusedOwn = Boolean(postcode && !providerInput && state.provider_input_needed?.refused_postcode === postcode);
    // Any other request is saved only while the parcel holds no postcode: one it holds now, or one other than the
    // postcode refused, was given since, as the owner's answer in the carrier's field, and the providers that asked
    // wait for it no longer. Counted as the separate field's answer was, with what this check's lookups find with it.
    const answeredInField = Boolean(postcode && state.provider_input_needed && !refusedOwn);
    if (answeredInField) {
      recordProviderInput(state.provider_input_needed!.provider, 'supplied');
      for (const [provider, failure] of Object.entries(state.failures)) {
        if (failure.kind === 'input_required' && !directCarrier(provider)) delete state.failures[provider];
      }
    }
    // A request saved before it was found implausible stops asking the owner. So does one answered in the carrier's
    // field: every provider receives that postcode. One the parcel holds no postcode for names none refused.
    if (!inputPlausible || (postcode && !refusedOwn)) delete state.provider_input_needed;
    else if (!postcode) delete state.provider_input_needed?.refused_postcode;
    // The country a provider's postcode request must fit (servedInputRequest), while no carrier is known for the parcel.
    const requestCountry = () => declared === 'unknown' && !metadata.original_carrier && !state.confirmed_carrier
      && !state.discovered_carrier ? countryHint : null;
    if (inputPlausible && !postcode && !metadata.universal_input && !state.provider_input_needed) {
      state.provider_input_needed = this.options.preflightInputNeeded?.(universalNumber, requestCountry());
      if (state.provider_input_needed) recordProviderInput(state.provider_input_needed.provider, 'asked');
    }
    // Ordered by that carrier's coverage evidence, which includes what the providers had for its parcels here, else
    // by the carrier confirmed or discovered for the number, else the default order. Providers with equally full
    // history share the numbers; a check someone waits for asks the HTTP ones first.
    const plan = universalPlan({
      carriers: [universalCarrier, state.confirmed_number === universalNumber ? state.confirmed_carrier : undefined, state.discovered_carrier],
      trackingNumber: universalNumber, enablePostalNinja: this.options.enablePostalNinja, enableTrack123: this.options.enableTrack123,
      background: scheduled, observed: this.options.observed?.(universalCarrier),
    });
    // A person's id goes to no universal provider (personalIdNumber): only a carrier that tracks by it, as Braspress by a
    // CPF, is asked.
    const sources = personalIdNumber(universalNumber, countryHint, [universalCarrier, declared, state.confirmed_carrier,
      state.discovered_carrier]) ? [] : plan.sources.filter((source) => providerAllowed(source, this.options.providers));
    // A provider this parcel is no longer looked up with, as none is for a carrier no provider tracks, asks its owner for
    // no postcode: nothing would be sent it.
    if (state.provider_input_needed && !sources.some((source) => source === state.provider_input_needed?.provider)) delete state.provider_input_needed;
    // A provider that asked for a postcode the parcel still lacks would only ask
    // again: scheduled checks leave it until a postcode is given. One that asked with the
    // parcel's own is asked again after its wait: it may find the parcel once the carrier lists it.
    const awaitsInput = (provider: string) => sources.includes(provider as UniversalSource)
      && state.failures[provider]?.kind === 'input_required' && !providerPostcode;
    const prefetchedUniversal = new Map<UniversalSource, CarrierResult>();
    // Show an Add preflight's history immediately; speculative confirmation can wait for the next check.
    if (declared === 'unknown' && !state.confirmed_carrier && !metadata.original_carrier
      && !parcel.dpd_postcode && !metadata.universal_input && String(parcel.current_stage ?? 'pending') === 'pending') {
      for (const source of sources) {
        const result = this.options.takePrefetchedUniversal?.(source, universalNumber, null);
        // A stranger's old delivery names no carrier for this number, and keeps none from being asked.
        if (result && usable(result) && !deliveredElsewhere(result, parcel.created_at, universalNumber, countryHint)) {
          prefetchedUniversal.set(source, result); break;
        }
      }
    }
    // Sparse postal fallback must never become sticky, including saved state.
    if (state.preferred_provider === 'UPU') state.preferred_provider = undefined;
    const recent = () => millis(state.last_success_at) > 0 && now().getTime() - millis(state.last_success_at) < FRESHNESS_WINDOW_MS;
    const report = (code: string, provider: string, kind?: string, error?: unknown) => reportRoutingEvent(code, {
      carrier: declared, provider, category: kind, trackingNumber: number,
      ...(error ? { errorClass: errorType(error), error } : {}),
    });
    const raiseBlock = (provider: string, error: unknown) => raiseProviderBlock({
      carrier: declared, provider, trackingNumber: number, errorClass: errorType(error), error,
    });
    // A carrier tracked through a provider for want of an adapter is reported once per number,
    // not on every check that tracks it.
    const opportunity = (carrier: string) => {
      if (state.support_opportunity === carrier) return;
      state.support_opportunity = carrier;
      report('direct_support_opportunity', carrier);
    };
    // The carrier confirmed for the number before the sync cleared it: confirming it again is no news.
    const confirmedBefore = (carrier: string) => state.cleared_confirmation?.carrier === carrier
      && state.cleared_confirmation.number === number;
    // While a number nobody has seen is checked hourly, a wait after a carrier's "not found" or
    // an answer without history that would outlast those checks ends an hour before they do,
    // half an hour after the ask at the soonest: the last hourly check asks again before the
    // checks slow down, or a lookup leaves the schedule.
    const beforeHourlyEnd = (retryAt: number) => {
      const end = this.options.hourlyUntil;
      const at = now().getTime();
      return end === undefined || at >= end - HOUR ? retryAt : Math.min(retryAt, Math.max(end - HOUR, at + HOUR / 2));
    };
    // A carrier a provider named for the number, other than the filed one and not confirmed for it.
    const providerNamed = (carrier: string) => carrier !== declared && carrier === state.discovered_carrier
      && !(state.confirmed_carrier === carrier && state.confirmed_number === number);
    // The parcel's own carrier, asked on a refresh before the wait its last "not found" set is over: whoever refreshes
    // often knows the parcel is on its way. When it finds nothing again, or answers nothing of the number (a bot check,
    // a rate limit, a lost connection), it keeps that wait and its count, and the check is no new failure, so refreshes
    // put no scheduled check off and bring none forward.
    let askedEarly: string | undefined;
    let nothingEarly = false;
    /** The wait each source that failed in this check named itself, zero when it named none. */
    const namedWaits = new Map<string, number>();
    const fail = (provider: string, error: unknown, universalSource = false): Failure => {
      const classified = routingFailure(error);
      const kind = classified.kind === 'transport' && answeredWithoutHistory(error, !universalSource)
        ? 'no_history' : classified.kind;
      const { retryAfterMs } = classified;
      namedWaits.set(provider, retryAfterMs);
      const previous = state.failures[provider];
      const firstScanAwaited = universalSource && kind === 'no_history' && !state.last_success_at && !state.last_event_at;
      // Filed under a carrier the providers alone track, the parcel keeps the usual waits.
      const unanswered = firstScanAwaited && (['unknown', 'intl-post'].includes(declared) || directCarrier(declared));
      // A carrier's own rate limit is the carrier's state, not the parcel's: it turns away a share of every caller's reads
      // for a while (Royal Mail's API in its busy hours); one that names a wait can rest it (carrierRests.ts). The parcel
      // waits 15 minutes, or the carrier's Retry-After, however many failures it had, and its count does not grow with
      // it: a spell of 429s no longer leaves it unasked for hours once the spell is over.
      const carrierLimited = !universalSource && kind === 'rate_limited';
      // Waits for a first scan count the answers without history in a row: a lost connection before them answered nothing.
      const count = carrierLimited ? previous?.count ?? 1
        : firstScanAwaited && previous?.kind !== 'no_history' ? 1 : Math.min(20, (previous?.count ?? 0) + 1);
      // A provider's "not found" holds for a day. A carrier often doesn't know a
      // label before its first scan, so its own "not found" is asked again within hours.
      // A carrier a provider named for the number, while that provider tracks it, holds its own for a
      // day too: it lists the parcel only once the parcel reaches it, and the provider's next progress
      // asks it again at once.
      const daily = kind === 'not_found' && (universalSource || providerNamed(provider));
      // A carrier's own "not found" within the hour after it answered for the number (confirmed, with no failure
      // since, and its own answer in the last hour, not a provider's) is a passing miss, as a lost connection is: a
      // load balancer's empty reply between full ones (DHL eCommerce Iberia's). It waits 15 minutes rather than an
      // hour and says nothing about the number, its postcode or what the carrier plans. A second in a row is a "not
      // found" as usual.
      const notFoundPassing = !universalSource && kind === 'not_found' && !previous && recent()
        && typeof metadata.tracking_provider !== 'string'
        && state.confirmed_carrier === provider && state.confirmed_number === number;
      // So is the filed carrier refusing the very postcode it answered with for the number, the first time in a row,
      // however long ago it answered: having taken it, it shows no sign the postcode is wrong. It is asked again in 15
      // minutes and nothing is flagged to the owner. A second refusal in a row is one as usual, and so is the first
      // of a postcode it never answered with.
      const refusedOnce = !universalSource && provider === declared && Boolean(postcode)
        && (kind === 'input_required' || kind === 'invalid_input')
        && previous?.kind !== 'input_required' && previous?.kind !== 'invalid_input'
        && state.confirmed_carrier === provider && state.confirmed_number === number
        && typeof state.confirmed_postcode === 'string' && state.confirmed_postcode.trim() === postcode;
      const passing = notFoundPassing || refusedOnce;
      // A carrier asking for what no reader can give for the number (no field its catalog lists)
      // answers the same until it scans the parcel: 6 h, then daily.
      const unanswerable = !universalSource && kind === 'input_required' && AUTOMATIC_CARRIER_IDS.has(provider)
        && activeRequirements(provider, number).length === 0 && postcodeInputs(provider, number).length === 0;
      // So does one that holds the number but withholds its scans (ORLEN Paczka's error 1004): 6 h, then daily.
      const withheld = !universalSource && kind === 'no_history' && carrierErrorReason(error) === WITHHELD_REASON;
      // A carrier's bot check comes and goes, as a lost connection does: its own adapter is asked again
      // as soon, and the wait still doubles while every read meets one. A provider's refusal holds an hour.
      const hourly = ['verification', 'schema', 'invalid_input', 'not_found'].includes(kind) && !passing
        && !(kind === 'verification' && !universalSource && carrierErrorKind(error) === 'challenge');
      const base = daily ? DAY : unanswerable || withheld ? 6 * HOUR : hourly ? HOUR : 15 * 60_000;
      // A provider that refused the number itself again, sent no postcode, refuses it the same way until the number
      // changes: past three failures in a row (1 h, 2 h, 4 h for refusals), it waits a day.
      const refused = universalSource && kind === 'invalid_input' && previous?.kind === 'invalid_input' && !providerPostcode && count > 3;
      const userError = trackingFailureCode(error);
      const wait = unanswered ? UNANSWERED_PROVIDER_WAITS[Math.min(count, UNANSWERED_PROVIDER_WAITS.length) - 1]!
        : refused ? DAY : refusedOnce || carrierLimited ? 15 * 60_000
        : Math.min(daily || unanswerable || withheld ? DAY : 6 * HOUR, base * 2 ** (count - 1));
      const retryAt = now().getTime() + Math.max(retryAfterMs, wait);
      const refused_since = universalSource || this.options.failedAtPartner?.(error) ? undefined
        : refusedSince(provider, kind, error, previous, now().toISOString());
      const unseen = kind === 'no_history' || (kind === 'not_found' && !daily);
      // An ID of letters alone that no carrier's rule claims, filed under no carrier (`unrecognizedTrackingNumber`), is
      // most often an order's id that no provider knows. A provider that finds nothing for it on the parcel's first
      // day, nothing having answered with history, is asked again once that day is over, and as usual from then on.
      const addedAt = millis(parcel.created_at);
      const unrecognizedFirstDay = universalSource && (kind === 'no_history' || kind === 'not_found') && declared === 'unknown'
        && unrecognizedTrackingNumber(number) && !state.last_success_at && !state.last_event_at
        && typeof parcel.created_at === 'string' && now().getTime() < addedAt + DAY;
      const abstained = kind === 'verification' && ABSTAINED_REASONS.has(carrierErrorReason(error) ?? '');
      const wrongNumber = kind === 'invalid_input' && carrierErrorReason(error) === 'wrong_number';
      const holder = universalSource ? undefined
        : RECORD_HOLDERS[carrierErrorReason(error) ?? ''] ?? sisterHolder(provider, number, error);
      const listed = !universalSource && kind === 'no_history' && KNOWN_REASONS.has(carrierErrorReason(error) ?? '');
      if (listed) state.listed_at = now().toISOString();
      // A lost connection, a rate limit or a bot check since says nothing that changes it.
      const phoneAsked = !universalSource && (carrierErrorReason(error) === PHONE_REASON
        || (previous?.phone_asked === true && ['transport', 'rate_limited', 'verification', 'schema'].includes(kind)));
      const failure: Failure = { count, kind, ...(userError ? { user_error: userError } : {}), ...(abstained ? { abstained: true as const } : {}),
        ...(wrongNumber ? { wrong_number: true as const } : {}), ...(holder && holder !== provider ? { holder } : {}),
        ...(listed ? { listed: true as const } : {}), ...(withheld ? { withheld: true as const } : {}),
        ...(phoneAsked ? { phone_asked: true as const } : {}), ...(passing ? { passing: true as const } : {}),
        ...(refused_since ? { refused_since } : {}),
        retry_at: iso(unrecognizedFirstDay ? Math.max(retryAt, addedAt + DAY)
          : unseen ? Math.max(now().getTime() + retryAfterMs, beforeHourlyEnd(retryAt)) : retryAt) };
      if (provider === askedEarly && previous && kind !== 'input_required' && kind !== 'invalid_input') {
        nothingEarly = true;
        failure.count = previous.count;
        failure.retry_at = iso(Math.max(now().getTime() + retryAfterMs, millis(previous.retry_at)));
      }
      const paused = now().getTime() + (universalSource ? 0 : refusalPause(provider, error));
      if (paused > millis(failure.retry_at)) {
        failure.refresh_at = failure.retry_at;
        failure.retry_at = iso(paused);
      }
      // The earlier answer also stands as the carrier's last word on the number, so the next refresh asks it again. One
      // that refuses, or that names a wait, is left alone until its wait is over.
      state.failures[provider] = nothingEarly && provider === askedEarly && previous && kind === 'transport' && !retryAfterMs
        ? previous : failure;
      // A provider sent the parcel's own postcode that asks for one all the same asks its owner to check it, in the
      // carrier's field. One sent the postcode given it in a field of its own beside the parcel's asks nothing.
      if (universalSource && kind === 'input_required' && !servedInputRequest(askingCarrier(error), requestCountry())) {
        // The provider keeps its wait for a postcode, so scheduled checks ask it no more often than before.
        if (state.provider_input_needed?.provider === provider) delete state.provider_input_needed;
        recordProviderInput(provider, 'not_served');
      } else if (universalSource && kind === 'input_required' && !(postcode && providerInput)) {
        // Counted when a parcel starts asking; a supplied postcode that is refused counts as still_required.
        if (!state.provider_input_needed && !providerInput && !answeredInField) recordProviderInput(provider, 'asked');
        state.provider_input_needed = { provider, field: 'dpdPostcode', ...(postcode ? { refused_postcode: postcode } : {}) };
      }
      // What the carrier it was handed to answers says nothing of the postcode the filed one wants or was sent.
      const filedAnswered = !universalSource && provider === declared && !this.options.failedAtPartner?.(error);
      // The filed carrier asks for the delivery postcode it lists for the number (PostNL's for a 3S
      // parcel sent within the Netherlands): its owner is offered it while other sources track the parcel.
      if (filedAnswered && kind === 'input_required' && !parcel.dpd_postcode
        && postcodeInputs(provider, number).length > 0 && !needsUnaskedInput(provider, number)) {
        if (state.input_needed?.carrier !== provider) report('carrier_input_needed', provider);
        state.input_needed = { carrier: provider, field: 'dpdPostcode' };
      }
      // It refuses the postcode stored for it: it asks for it again, finds it invalid, or finds no parcel
      // with it while the parcel is moving (PostNL's domestic tracker answers a wrong postcode as an unknown
      // barcode). A carrier that finds the parcel by its number alone and only shows more with the postcode
      // (DPD) has lost the number, not refused the postcode. The owner is told, as DPD's own flag tells them.
      // Before the first scan it may only not know the parcel yet. A postcode Peek gave itself may be another
      // address's all the same, and nobody typed it for this parcel: its owner is told once it finds no parcel with it
      // again GIVEN_POSTCODE_MISS_MS after the first time. One it lists without scans, it does not say it is `unknown`.
      const postcodeAsked = filedAnswered && postcode ? postcodeInputs(provider, number) : [];
      if (postcodeAsked.length > 0 && !passing) {
        const given = state.given_postcode;
        const unknown = carrierErrorKind(error) === 'not_found' || carrierErrorReason(error) === 'portal_not_found';
        const missed = (kind === 'not_found' || kind === 'no_history')
          && !postcodeAsked.some((rule) => 'showsMore' in rule && rule.showsMore === true);
        if (kind === 'input_required' || kind === 'invalid_input'
          || missed && !['pending', 'registered'].includes(String(parcel.current_stage ?? 'pending'))) {
          state.postcode_refused = { carrier: provider };
          delete state.given_postcode;
        } else if (missed && given?.missed_at && !unknown) {
          delete given.missed_at;
          delete state.postcode_refused;
        } else if (missed && given && unknown) {
          given.missed_at ??= now().toISOString();
          if (now().getTime() - millis(given.missed_at) >= GIVEN_POSTCODE_MISS_MS) state.postcode_refused = { carrier: provider };
        }
      }
      // Or it says that the phone digits stored for it are not the parcel's (J&T China and Mexico), or finds nothing
      // with them (JD): its owner is told in the same way. One that only asks for digits refused none.
      if (filedAnswered && kind === 'input_required' && carrierErrorReason(error) === 'phone_digits_mismatch'
        && parcelPhoneDigits(parcel, provider)) state.phone_digits_refused = { carrier: provider };
      // Called before another provider is attempted, including recovered failures.
      report(kind === 'input_required' ? 'carrier_input_required' : 'provider_failed', provider, kind, error);
      return failure;
    };
    // The origin this check asks while the filed carrier, which issues the number, knows nothing of it yet (Cainiao
    // or 360Lion before J&T Mexico, SXW Express before Aramex New Zealand) or shows its label alone: its answer naming no other carrier for the last leg is the leg before the filed carrier.
    let originBeforeIssuer: string | undefined;
    // A carrier that hands the parcel to the filed one under this same number,
    // such as a customs agent before the local courier, is an earlier leg of
    // the parcel, not a correction. A handoff the lookup already made counts too,
    // and so does one naming no carrier when detection offers the filed one for the
    // number, as CACESA's customs leg of the SHEIN parcels Paack delivers.
    const earlierLeg = (carrier: string, value: RoutedResult) => {
      if (carrier === declared) return false;
      const partner = deliveryHandoff(carrier, number, value.result);
      return value.sourceCarrierId === declared || (partner?.carrier === declared && partner.number === number)
        // The post of the country a postal item goes to is proposed for any of them, not named: beside the filed carrier's
        // own label for the number, that carrier stays.
        || (carrier === originBeforeIssuer && value.sourceCarrierId === carrier && !value.result.delivery_carrier
          && (!partner || (partner.basis === 'destination' && partner.number === number && partialDirect?.label === true)))
        || (value.result.delivery_tracking_number === number && !value.result.delivery_carrier && !partner
          && (detectCarrierMatch(number).candidates as readonly string[]).includes(declared));
    };
    // The carrier's own label for this very number, nothing past it, handed to no one.
    const ownLabel = (carrier: string, value: RoutedResult) => value.sourceCarrierId === carrier && !value.earlierResult
      && resultStage(value.result) === 'registered' && !earlierLeg(carrier, value);
    // Whether an answer is another parcel's under the same number: it reached a delivery or return a day or more before
    // the parcel's label was made, with a carrier that detection does not expect for the number and that is not in the
    // reader's country (a Mondial Relay delivery in France, for a FedEx number booked two days later and looked up in the
    // US). The label is the filed carrier's, or for a parcel filed under none the one label this check found, and detection
    // expects its carrier for the number. A history that names the label's carrier too may be the legs before it: `told`
    // is the provider's that named the answer's carrier. The day covers a clock read in the wrong zone.
    const finishedBeforeLabel = (result: CarrierResult, named: unknown, told: CarrierResult = result): boolean => {
      const found = [...labelAnswers];
      const [carrier, label] = partialDirect?.label ? [partialDirect.carrier, partialDirect.value]
        : declared === 'unknown' && found.length === 1 ? [found[0][0], found[0][1].value] : [];
      if (!carrier || !label || !countryHint || !finished(result) || !detectionExpects(number, carrier, countryHint)) return false;
      const made = Math.min(...(label.result.events ?? [])
        .map((event) => Date.parse(eventTimestamp(event.time ?? event.local_time) ?? '')).filter((at) => at > 0));
      const ended = newestScan([result]);
      if (!Number.isFinite(made) || !ended || ended >= made - DAY) return false;
      const names = Array.isArray(told.reported_carriers)
        ? told.reported_carriers.filter((name): name is string => typeof name === 'string') : [];
      const ids = [named, ...names.map((name) => carrierIdFromName(name))].filter((id): id is string => typeof id === 'string');
      return ids.length > 0 && !names.some((name) => mayNameCarrier(name, carrier, number))
        && !ids.some((id) => id === carrier || !countriesOf(id).length || countriesOf(id).includes(countryHint)
          || detectionExpects(number, id, countryHint));
    };
    // The parcel's carrier refused its first ask, or failed (`first_refused`), and this check settled it: counted by what it gave,
    // or as `sooner` when someone asked for the check before the schedule's came.
    const settleFirstRefusal = (outcome: 'scans' | 'no_scans' | 'refused' | 'failed') => {
      if (!state.first_refused?.due) return;
      state.first_refused = { ...state.first_refused, due: false };
      recordFirstRefusal(state.first_refused.carrier, state.first_refused.rested ? 'rested' : state.first_refused.no_answer ? 'no_answer' : 'rate_limit',
        scheduled ? outcome : 'sooner');
    };
    const persistResult = (value: RoutedResult, provider: string, withoutProgress = false): RoutedResult => {
      settleFirstRefusal(hasRoutingProgress(value.result) ? 'scans' : 'no_scans');
      if (state.failures[provider]) report('provider_recovered', provider);
      delete state.failures[provider];
      // The carrier a handoff asked answered with its own scans in the same lookup, maybe under its own
      // number: an earlier ask's failure of its service is over, one of this number still stands.
      const leg = value.sourceCarrierId;
      if (leg !== provider && directCarrier(leg) && !sources.includes(provider as UniversalSource)
        && SERVICE_FAILURES.includes(String(state.failures[leg]?.kind))) {
        report('provider_recovered', leg);
        delete state.failures[leg];
      }
      // A carrier tracks the parcel directly: nothing is left to ask the user.
      if (directCarrier(provider)) delete state.input_needed;
      if (provider === declared) {
        delete state.postcode_refused;
        delete state.given_postcode;
        delete state.phone_digits_refused;
      }
      if (!withoutProgress) delete state.provider_input_needed;
      if (!withoutProgress) state.last_success_at = now().toISOString();
      delete state.unknown_since;
      delete state.paced_since;
      // A thin answer cannot reset a universal-only parcel's missed-check
      // streak. Count this check once even if a later rate limit deferred it.
      state.consecutive_failures = withoutProgress && !directCarrier(declared)
        ? Math.min(20, previousFailures + 1) : 0;
      delete state.early_recheck;
      // A future-dated scan must not make every later real update look older.
      const eventTime = Math.min(now().getTime(), Math.max(latest(value), value.earlierResult && !value.earlierFollowUp
        ? latestResultTime(value.earlierResult, value.earlierCarrierId ?? value.sourceCarrierId) : 0));
      state.last_event_at = eventTime && !withoutProgress && !value.preserveHistory && value.result.direct_local_fallback !== true ? iso(eventTime) : state.last_event_at;
      // An answer with scans says more than the carrier the number's format points to.
      if (state.last_event_at) delete state.likely_carrier;
      // Universal checks are deliberately less frequent than direct in-transit polls.
      state.next_check_at = sources.includes(provider as UniversalSource)
        ? iso(now().getTime() + UNIVERSAL_SPACING_MS) : undefined;
      // A correction changes the selected carrier, not merely its display source.
      // Delivery-leg handoffs remain separate from correcting an incorrect label.
      // A carrier that answered for this number and handed the parcel on in the
      // same lookup is the parcel's carrier, the delivery carrier its last leg.
      const answeredFirst = value.earlierCarrierId === provider && !value.earlierFollowUp;
      // A carrier only a provider named, not the number's shape, is no correction when
      // the scans it answered with carry the filed carrier's codes.
      const filedScans = provider === state.discovered_carrier && !detectionNames(number, provider)
        && filedCarrierCodes(declared, provider, value.result);
      const swap = provider !== declared && provider !== servedBy && directCarrier(provider) && (value.sourceCarrierId === provider || answeredFirst)
        && state.confirmed_number === number && !metadata.original_carrier && !earlierLeg(provider, value) && !filedScans
        && !issuersItem(declared, provider, number);
      // The post stays first: a confirmation would leave it unasked from the next check on.
      if (!metadata.original_carrier && state.confirmed_carrier === provider && issuersItem(declared, provider, number)) {
        delete state.confirmed_carrier; delete state.confirmed_number;
        delete state.confirmed_tracking_url; delete state.confirmed_postcode;
      }
      if (swap) {
        state.configured_carrier = provider;
        value.correction = { carrier: provider, trackingUrl: state.confirmed_tracking_url ?? null,
          postcode: state.confirmed_postcode ?? null };
      }
      const unnamed = declared === 'unknown' && !withoutProgress && !state.confirmed_carrier
        && !metadata.original_carrier && universalNumber === number && sources.includes(provider as UniversalSource);
      // A provider can name an unknown parcel without pretending the carrier answered,
      // but not a carrier whose adapter refuses the number.
      const identified = unnamed ? providerCarrier(value.result, number, homeNetwork) : undefined;
      const providerNamed = identified && state.discovered_carrier === identified
        && !refusedNumberCode(state.failures[identified]?.user_error) ? identified : undefined;
      // The carrier detection names, or else the one this provider names, answered
      // too, with local clocks only: a provider dating the progress files the
      // parcel under it, where a parcel added today would start, and links stay
      // with that carrier.
      const answered = unnamed && hasRoutingProgress(value.result)
        ? [...localAnswers.keys()].find((carrier) => detectionNames(number, carrier))
          ?? (providerNamed && localAnswers.has(providerNamed) ? providerNamed : undefined)
        : undefined;
      // Recognition alone found the carrier: its moving answer files the parcel once this
      // provider dates every scan of it, confirmed as a probe's dated answer would be. The
      // provider need name no carrier (Postal Ninja names none).
      const recognizedAnswer = unnamed && !answered && !providerNamed && recognized && hasRoutingProgress(value.result)
        ? localAnswers.get(recognized) : undefined;
      const dated = recognizedAnswer && hasRoutingProgress(recognizedAnswer.value.result)
        && datesEveryScan(recognized!, recognizedAnswer.value.result, value.result) ? recognized : undefined;
      const named = answered ?? providerNamed ?? dated;
      // Filed under the carrier that answered, the parcel keeps that carrier's history,
      // not one another candidate brought first.
      const taken = answered ?? dated;
      const history = taken ? localAnswers.get(taken)?.history : localHistory;
      if (named) {
        state.configured_carrier = named;
        // A provider naming several legs may settle on none (17FEIA, and a DPD the catalog
        // cannot place): the carrier that answered is the one routing settled on, which the
        // database's guard requires of a parcel a provider's history files.
        if (answered) state.discovered_carrier = answered;
        if (dated) {
          if (!confirmedBefore(dated)) report('candidate_probe_confirmed', dated);
          recognizedAnswer!.confirm();
        }
        if (taken) { clearSetAside(taken); unmarkLookups(taken); }
        value.correction = { carrier: named, trackingUrl: null, postcode: null };
      }
      // A carrier with an adapter of its own that this check did not ask (an Add preflight's
      // history skips confirming it) is asked at the next run, not after the provider's spacing.
      // So is the one a provider names for a parcel filed under none when its answer files nothing
      // yet (a label it relays), if that carrier needs no input the parcel lacks.
      const relayedName = !named && declared === 'unknown' && !state.confirmed_carrier && !metadata.original_carrier
        && universalNumber === number && sources.includes(provider as UniversalSource) && state.discovered_carrier
        && !requiredRequirements(state.discovered_carrier, number).length ? state.discovered_carrier : undefined;
      const unasked = named ?? relayedName;
      if (unasked && directCarrier(unasked) && !attemptedDirect.has(unasked) && millis(state.failures[unasked]?.retry_at) <= now().getTime()) {
        delete state.next_check_at;
        state.carrier_named_at = now().toISOString();
      }
      return { ...value, result: { ...value.result, routing: state,
        ...(history ? { direct_local_history: history } : {}),
        ...(answered ? { carrier_answered: true, discovered_carrier: answered } : {}),
        ...(directCarrier(provider) ? { active_tracking_carrier: value.sourceCarrierId } : {}),
        ...(swap ? { auto_changed_from: declared, auto_changed_to: provider, auto_changed_at: now().toISOString() } : {}),
        ...(dated ? { carrier_answered: true, auto_changed_from: declared, auto_changed_to: dated, auto_changed_at: now().toISOString() } : {}),
      } };
    };
    const attemptedDirect = new Set<string>();
    // The carriers this check left unasked for the parcel's wait after their rate limit (limitAwaited).
    const limitWaits = new Set<string>();
    // Carriers whose own lookup answered not found or without history for the number in this check.
    const emptyDirect = new Set<string>();
    // Candidates whose probe found the parcel held behind an input the catalog lists as optional,
    // and those whose probe failed on the way (a rate limit, a challenge): no answer about the number.
    const heldDirect = new Set<string>();
    const unsettledDirect = new Set<string>();
    // The carriers a probe found holding the number without a scan yet: listed, or its label or a pending row alone.
    const bookedDirect = new Set<string>();
    // Carriers our own pacing refused before any request (`self_paced`): asked, but nobody contacted.
    const pacedDirect = new Set<string>();
    // When a carrier the parcel is not filed under may next be asked about its number, as epoch milliseconds: once its
    // minimum interval since the last ask, the router's (`paced_asks`) or a handoff probe's, has passed, zero when it
    // sets none. The parcel's scheduled checks keep its carrier's interval (scheduledSyncDue in trackingSync.ts). An
    // interval over an hour is for them alone: a refresh by hand waits for none.
    const askableAt = (carrier: string): number => {
      const interval = minimumInterval(carrier, parcel.current_stage === 'out_for_delivery');
      // Its first ask failed in passing: its turn is its probe's, as the interval spaces the asks a carrier answers.
      const repeated = state.first_refused?.due && state.candidate_probes?.[carrier]?.unanswered;
      return carrier === declared || repeated || (this.options.refreshed && interval > HOUR) ? 0
        : Math.max(millis(state.paced_asks?.[carrier]), this.options.askedElsewhere?.(carrier, number) ?? 0) + interval;
    };
    // Those this check asked: the lookup that follows a carrier's recognition is part of the same ask.
    const askedNow = new Set<string>();
    const pacedOut = (carrier: string) => !askedNow.has(carrier) && askableAt(carrier) > now().getTime();
    const late = this.options.lateAsks;
    // Those whose lookup gave a parcel that began after this one's month: knowing the number, they know another parcel.
    const laterParcels = new Set<string>();
    // Those whose delivery waits for the lookup's reader: they gave their answer, so neither a miss nor a failure counts.
    const forReader = new Set<string>();
    const noteAsk = (carrier: string) => {
      if (late?.has(carrier)) state.late_asks = [...new Set([...state.late_asks ?? [], carrier])];
      if (carrier === declared || !minimumInterval(carrier)) return;
      state.paced_asks = { ...state.paced_asks, [carrier]: now().toISOString() };
      askedNow.add(carrier);
      this.options.onAsk?.(carrier);
    };
    // When the parcel's own carrier frees up, paced while the providers stood in for it (0: they did not).
    let pacedUntil = 0;
    // The clocks of rows a carrier holds back as written ahead of them: a provider relaying them shows them as scans.
    const writtenAhead: string[] = [];
    // Those a carrier named for the number in earlier checks too (`written_ahead`): one answering
    // without history, or without them, has not made them scans.
    const heldBackBy = (): Record<string, string[]> => {
      const kept = state.written_ahead;
      return isRecord(kept) && kept.number === number && isRecord(kept.carriers) ? Object.fromEntries(Object.entries(kept.carriers)
        .map(([carrier, clocks]) => [carrier, Array.isArray(clocks) ? clocks.filter((clock): clock is string => typeof clock === 'string') : []])) : {};
    };
    const heldBack = () => [...new Set([...writtenAhead, ...Object.values(heldBackBy()).flat()])];
    const holdBack = (carrier: string, named: readonly string[], answer?: CarrierResult) => {
      writtenAhead.push(...named);
      const shown = answer?.events ?? [];
      const carriers = heldBackBy();
      const clocks = [...new Set([...carriers[carrier] ?? [], ...named])].filter((clock) => !shown.some((event) => atWrittenClock(event, [clock]))).slice(-WRITTEN_AHEAD_KEPT);
      if (clocks.length) carriers[carrier] = clocks;
      else delete carriers[carrier];
      if (Object.keys(carriers).length) state.written_ahead = { number, carriers };
      else delete state.written_ahead;
    };
    // The steps a carrier lists before they happen, which only the timeline shows (plannedSteps.ts).
    const keepPlanned = (carrier: string, steps: readonly PlannedStep[]) => {
      const kept = state.planned;
      const carriers = isRecord(kept) && kept.number === number && isRecord(kept.carriers) ? { ...kept.carriers } : {};
      if (steps.length) carriers[carrier] = [...steps];
      else delete carriers[carrier];
      if (Object.keys(carriers).length) state.planned = { number, carriers };
      else delete state.planned;
    };
    let attempts = 0;
    // Those of them made to a provider as its rest ends (`restEnds`).
    let restAsks = 0;
    // Probes are this parcel's own guesses: they are no evidence of provider health.
    let probeContacts = 0;
    const attempted = () => attemptedDirect.size - pacedDirect.size - probeContacts + attempts;
    const defer = (stale = !recent(), awaitsCarrier = false): never => {
      const contacts = attempted();
      // A cooldown-only check supplies no new evidence of failure, nor does a carrier asked early that told nothing new,
      // nor the provider asked as its rest ends, whose turn belongs to the parcel's first check.
      const missed = contacts - (nothingEarly ? 1 : 0) - restAsks > 0;
      const first = missed && state.consecutive_failures === 0;
      if (missed) state.consecutive_failures = Math.min(20, state.consecutive_failures + 1);
      let shown = stale && state.consecutive_failures >= 2;
      // The first missed check of a parcel nothing has answered for over 3 h brings the next one forward, to when a
      // source is free, rather than leave it to the parcel's cadence (3 to 6 h on); the chip shows if that check
      // fails too. A source free only more than an hour on shows it at once.
      const since = millis(state.last_success_at);
      if (stale && first && since > 0 && now().getTime() - since > EARLY_RECHECK_AFTER_MS) {
        const free = Math.max(millis(state.next_check_at), millis(state.quiet_until));
        if (free - now().getTime() > HOUR) shown = true;
        else if (free > now().getTime()) state.early_recheck = true;
      }
      if (shown) delete state.early_recheck;
      throw new RoutingDeferred(state, shown, contacts, awaitsCarrier);
    };
    // A candidate whose newest scan is older than the parcel's newest is no
    // fresher source, unless the provider's copies of the candidate's own
    // scans set that watermark on a misread clock (4PX's and Evri's local
    // times read as UTC). `provider` is the answer of this check. An
    // answer without a date is neither older nor newer.
    const olderThanParcel = (value: RoutedResult, provider?: CarrierResult) => {
      const watermark = millis(state.last_event_at);
      const newest = latest(value);
      return newest > 0 && !asNewAs(newest, watermark) && !asNewAs(newest, this.options.withoutCopies?.(watermark, value, provider) ?? watermark);
    };
    // The status alone (`summary_only`, bound to the number) of the network this check's recognition settled on, for a
    // brand a provider named alone (GLS's overview of a Track ID, which lists no scans without the postcode), at a
    // milestone further on than the parcel's: the parcel at a ParcelShop while the provider still shows the round.
    const summaryAhead = (carrier: string, value: RoutedResult) => {
      if (value.result.summary_only !== true || value.sourceCarrierId !== carrier || carrier !== recognized) return false;
      const names: unknown[] = Array.isArray(state.reported_carriers_seen) ? state.reported_carriers_seen : [];
      if (!names.some((name) => typeof name === 'string' && !carrierIdFromName(name) && brandCarrierIds(name).includes(carrier))) return false;
      const stage = resultStage(value.result), saved = rereadStage(parcel);
      return Boolean(stage) && !['delivered', 'returned'].includes(saved)
        && EVENT_STAGE_ORDER.indexOf(String(stage)) > EVENT_STAGE_ORDER.indexOf(saved);
    };
    // A parcel filed under a carrier with no adapter of its own, which the delivery carrier a provider
    // named took over: the filed carrier's lookup asks that carrier, as after any handoff.
    const handedOver = metadata.original_carrier === declared && typeof metadata.active_tracking_carrier === 'string'
      && directCarrier(metadata.active_tracking_carrier);
    // The parcel's own wait after a carrier's rate limit leaves the carrier unasked: logged and counted once a check,
    // since nothing else shows a carrier a check did not ask.
    const limitAwaited = (carrier: string, until = millis(state.failures[carrier]?.retry_at)) => {
      const failure = state.failures[carrier];
      if (failure?.kind !== 'rate_limited' || millis(failure.retry_at) <= now().getTime() || until > millis(failure.retry_at)
        || limitWaits.has(carrier)) return;
      limitWaits.add(carrier);
      report('rate_limit_awaited', carrier, 'rate_limited');
      recordRateLimitAwaited(carrier, scheduled);
    };
    // `strangers`: what tells an answer of another parcel's, for a carrier only a history without a date named.
    const tryDirect = async (carrier: string, candidate = false, terminalStage?: string, probe = false, provider?: CarrierResult,
      strangers?: (result: CarrierResult) => boolean): Promise<RoutedResult | null> => {
      signal?.throwIfAborted();
      if (!(directCarrier(carrier) || (handedOver && carrier === declared)) || attemptedDirect.has(carrier)) return null;
      // Never borrow a postcode/capability from another carrier or guess missing
      // input. An optional input (DPD's postcode) only adds detail, so a
      // candidate that needs nothing else is looked up without it.
      const ownInputs = state.confirmed_carrier === carrier && state.confirmed_number === number;
      if (candidate && !ownInputs && requiredRequirements(carrier, number).length) {
        report('carrier_input_required', carrier); return null;
      }
      if (millis(state.failures[carrier]?.retry_at) > now().getTime() && carrier !== askedEarly) {
        limitAwaited(carrier);
        return null;
      }
      // A carrier resting from a spell of refusals (carrierRests.ts) is not asked. The check's first ask of the parcel's
      // own carrier defers the check to the rest's end with no provider asked meanwhile: its news waits for the carrier's
      // own reads, and it comes back at a turn of its own, as a check our own pacing deferred. A candidate stays
      // unanswered, and so does the parcel's own carrier asked as a probe or after a provider's answer, which then serves
      // the check: that carrier is asked again once the rest ends, not after the 6 h a provider's answer sets.
      const restEnd = this.options.restsUntil?.(carrier) ?? 0;
      if (restEnd > now().getTime()) {
        report('carrier_rested', carrier);
        const own = !candidate || ownInputs;
        if (!own || probe || provider) {
          if (own) state.direct_retry_at = iso(restEnd);
          return null;
        }
        const turn = this.options.pacedTurn?.(carrier, restEnd) ?? restEnd;
        state.next_check_at = iso(turn);
        state.slot_minute = new Date(turn).getUTCMinutes();
        state.paced_turn = true;
        recordRestDeferred(carrier);
        defer();
      }
      // A carrier the parcel is not filed under waits out its minimum interval since this number last asked it
      // (Poste Italiane's searches an hour): no failure, and it is asked once the interval has passed.
      if (pacedOut(carrier)) return null;
      attemptedDirect.add(carrier);
      const setAside = state.set_aside?.[carrier];
      clearSetAside(carrier);
      // Kept, so the review tells it from a carrier never asked, and a release's
      // check knows the same answer would be set aside again (redetection.ts).
      const setAsideAs = (reason: SetAsideReason, value: RoutedResult, newest?: string) => {
        const again = setAside && (setAside.reason ?? 'older') === reason && setAside.newest === newest;
        const added = this.options.newScans?.(value);
        // An answer that gave the carrier's status alone is counted as its own outcome.
        markLookup(carrier, value.result.summary_only === true ? SUMMARY_ONLY : `set_aside_${reason}`);
        state.set_aside = { ...state.set_aside, [carrier]: { reason, checked_at: now().toISOString(),
          ...(newest ? { newest, watermark: iso(millis(state.last_event_at)) } : {}),
          count: again ? Math.min(20, setAside.count + 1) : 1, ...(added !== undefined ? { new_scans: added } : {}) } };
      };
      try {
        const lookupParcel = candidate ? { ...parcel, carrier,
          tracking_url: ownInputs ? state.confirmed_tracking_url : null,
          dpd_postcode: ownInputs ? state.confirmed_postcode : null,
          // Phone digits are given for the parcel's own carrier, never to another.
          phone_digits: null,
          // The country of the owner's postcode goes with it.
          carrier_data: ownInputs && isRecord(parcel.carrier_data) && parcel.carrier_data.postcode_country
            ? { postcode_country: parcel.carrier_data.postcode_country } : {} } : parcel;
        // A carrier not confirmed for the number is asked whether it holds the parcel.
        const lookup = () => this.options.direct(lookupParcel, carrier);
        const value = await (candidate && !ownInputs ? confirmationLookup(lookup) : lookup());
        noteAsk(carrier);
        value.result = normalizeCarrierResult(value.result);
        if (!usable(value.result)) throw Object.assign(new Error('No confirmed shipment progress'), { status: 404 });
        // It answers for the number, on local clocks too: a refusal an older release recorded no longer holds.
        if (refusedNumberCode(state.failures[carrier]?.user_error)) delete state.failures[carrier];
        // The carrier's own copy of a reused number's earlier parcel answers without history for
        // this one: it neither confirms the carrier nor serves the parcel, on local clocks either.
        // So does its delivery of digits given out again within months, which never touched the reader's country.
        const notTheirs = candidate && !ownInputs && declared === 'unknown' && reusedDigits(number) && !value.earlierResult
          && deliveredElsewhere(value.result, parcel.created_at, number, countryHint, carrier);
        if (notTheirs || oldLabel(parcel.created_at, value.result, value.earlierResult)
          || (candidate && !ownInputs && finishedBeforeLabel(value.result, carrier, provider)) || strangers?.(value.result)) {
          report('foreign_history_rejected', carrier);
          markLookup(carrier, 'older_parcel');
          throw new NoHistoryError(carrier, `${carrier} returned an older parcel for this number`);
        }
        // So does a parcel first scanned once this one was past the month recognition asks in: the number was given again.
        if (late && beganLater(parcel.created_at, value.result, value.earlierResult)) {
          report('foreign_history_rejected', carrier, 'later_parcel');
          markLookup(carrier, 'set_aside_later_parcel');
          laterParcels.add(carrier);
          throw new NoHistoryError(carrier, `${carrier} returned a later parcel for this number`);
        }
        // An answer without a date does not say whose parcel it is, months later: Jadlog knows most nine-digit numbers.
        if (late && !newestScan([value.result, value.earlierResult])) {
          report('foreign_history_rejected', carrier, 'undated');
          markLookup(carrier, 'set_aside_undated');
          throw new NoHistoryError(carrier, `${carrier} returned no dated scan for this number`);
        }
        // Filed now, a lookup delivered so long ago would be forgotten before its reader saw it.
        if (late && this.options.unread && forgottenOnceFiled(value.result, now())) {
          markLookup(carrier, 'set_aside_for_reader');
          forReader.add(carrier);
          noteAsk(carrier);
          state.awaits_reader = { ...state.awaits_reader, [carrier]: iso(Math.max(now().getTime(), askableAt(carrier))) };
          return null;
        }
        // An answer names the rows it holds back as written ahead beside the scans it keeps, as a
        // failure does: a provider asked after it shows its copies of them as scans.
        const keepAnswer = (source: string, answer: CarrierResult) => {
          holdBack(source, answer.written_ahead ?? [], answer);
          keepPlanned(source, plannedStepsOf(answer, carrierTimezone(source) ?? 'UTC', now().getTime()));
        };
        if (value.earlierResult && value.earlierCarrierId && value.earlierCarrierId !== value.sourceCarrierId) {
          keepAnswer(value.earlierCarrierId, value.earlierResult);
        }
        keepAnswer(value.sourceCarrierId, value.result);
        // The parcel's own carrier refused the postcode and gave the status it shows anyone (GLS): its owner is told,
        // whichever source's scans this check keeps. Any other answer of its own ends a refusal.
        if (carrier === declared && value.sourceCarrierId === carrier) {
          delete state.postcode_refused;
          delete state.given_postcode;
          if (postcode && value.result.summary_only === true && value.result.dpd_postcode_verified === false) state.postcode_refused = { carrier };
        }
        // Estimate fields the adapter does not read yet that this answer fills: the review keeps
        // the number, so a capture of the reply can teach the adapter their shape, and each scalar
        // value, so a countdown filled only in the last minutes before delivery can be learnt.
        for (const field of unreadEstimates(value.result)) {
          reportRoutingEvent('unread_delivery_estimate', { carrier: declared, provider: `${carrier}: ${field}`, trackingNumber: number,
            ...unreadEstimateValue(value.result, field) });
        }
        // An empty summary archive binds the fallback to this parcel without
        // creating a scan; earlier real scans survive when it is merged.
        const capturedHistory = hasUnresolvedDirectHistory(value.sourceCarrierId, value.result)
          || (value.result.summary_only === true && hasUnresolvedDirectCurrent(value.sourceCarrierId, value.result, now()))
          ? captureDirectLocalHistory(value.sourceCarrierId, String(directHistoryNumber(lookupParcel, value.result)), value.result)
          : undefined;
        // A probe needs movement: a pre-advice ("Order created") proves the
        // label, not that this carrier has the parcel yet. So does a candidate
        // once the parcel or this check's provider shows progress: the next
        // carrier of a handoff lists its pre-advice after the first one's scans.
        const progressed = PROGRESS_STAGES.has(rereadStage(parcel)) || Boolean(provider && hasRoutingProgress(provider));
        const notYet = probe || (candidate && progressed) ? ['pending', 'unknown', 'registered'] : ['pending', 'unknown'];
        const moved = [value.result.status, value.result.current_stage, ...(value.result.events ?? []).map((event) => event.stage)]
          .some((stage) => stage && !notYet.includes(stage));
        if (probe && !moved && (value.result.events ?? []).every(({ stage }) => stage === 'pending' || stage === 'registered')) bookedDirect.add(carrier);
        const confirm = () => {
          // The carrier's own answer for this very number, the first time: count
          // the rules whose failed check digit kept it out of detection's
          // suggestions. The carrier and rule ids are recorded, never the number.
          if (value.sourceCarrierId === carrier && !metadata.original_carrier
            && (state.confirmed_carrier !== carrier || state.confirmed_number !== number) && !confirmedBefore(carrier)) {
            for (const rejection of checksumRejections(number)) {
              if (rejection.carrier === carrier) recordChecksumRejection(carrier, rejection.rule);
            }
          }
          state.confirmed_carrier = carrier;
          state.confirmed_number = number;
          delete state.cleared_confirmation;
          if (candidate && !ownInputs) {
            state.confirmed_tracking_url = null;
            state.confirmed_postcode = null;
          } else if (!candidate) {
            state.confirmed_tracking_url = typeof parcel.tracking_url === 'string' ? parcel.tracking_url : null;
            state.confirmed_postcode = typeof parcel.dpd_postcode === 'string' ? parcel.dpd_postcode : null;
          }
        };
        // The check takes the answer, now or once nobody else has progress: it serves the parcel, confirmed unless it is
        // an earlier leg's.
        const origin = originBeforeIssuer, { confirmed_tracking_url, confirmed_postcode } = state;
        const take = (): RoutedResult => {
          originBeforeIssuer = origin;
          if (capturedHistory) localHistory = capturedHistory;
          // It shows the parcel until the filed carrier has it, and is neither
          // confirmed in its place nor reported as a detection gap.
          if (earlierLeg(carrier, value)) return value;
          // A probe finding the carrier its number points to is the expected
          // outcome, not a detection gap: log it without raising an alert. The
          // same holds when detection already names the confirming carrier. Nor is the carrier the parcel
          // was handed to, asked again by name after the handoff's lookup of it gave no answer, nor the EMS
          // Cooperative, which answers for the post the parcel stays under.
          const delivers = metadata.original_carrier === declared && metadata.active_tracking_carrier === carrier;
          if (carrier !== declared && state.confirmed_carrier !== carrier && !confirmedBefore(carrier) && !delivers
            && !issuersItem(declared, carrier, number)) {
            report(probe ? 'candidate_probe_confirmed'
              : detectionExpects(number, carrier, countryHint) ? 'detected_carrier_confirmed' : 'carrier_mismatch_confirmed', carrier);
          }
          confirm();
          // What the reader gave for it, which the check may have dropped since for the carrier chosen by hand.
          if (candidate && ownInputs) Object.assign(state, { confirmed_tracking_url, confirmed_postcode });
          state.direct_retry_at = undefined;
          return value;
        };
        // The partner this check's probe handed the parcel to: providers are asked for the parcel under its filed
        // carrier, whose scans they hold, with no copy of the partner's to date. The handover stands, as one dated does.
        const handedOver = !candidate && !metadata.original_carrier && value.sourceCarrierId !== carrier;
        if (!handedOver && hasUnresolvedDirectCurrent(value.sourceCarrierId, value.result, now())) {
          // Preserve the direct evidence, but let timestamped or richer
          // providers supply the normal timeline and freshness watermark.
          // A discovered candidate with no instants cannot displace a source
          // whose dated progress already established the carrier.
          if (!candidate) {
            localDirectFallback = { value, carrier };
            localHistory = capturedHistory;
            // The filed carrier answered: a provider naming it later is no discovery
            // to confirm again, and it keeps its own retry time.
            confirm();
          } else if (!localHistory && !directLocalHistory(parcel, {})) {
            // An unconfirmed candidate may add evidence for an unknown parcel,
            // but cannot replace history from the parcel's own carrier.
            localHistory = capturedHistory;
          }
          // The carrier detection or a provider names, answering for this very
          // number, can still file an unknown parcel once a provider dates the
          // parcel's progress. Its newest scan has no instant to hold against the watermark.
          if (candidate && moved && value.sourceCarrierId === carrier && !earlierLeg(carrier, value)) {
            localAnswers.set(carrier, { value, history: capturedHistory, confirm });
          }
          // Set aside unless the check takes it in the end.
          if (candidate) setAsideAs(moved ? 'local_clock' : 'no_movement', value);
          if (candidate && !moved && ownLabel(carrier, value)) labelAnswers.set(carrier, { value, history: capturedHistory, confirm, local: true });
          return null;
        }
        if (candidate && !moved) {
          setAsideAs('no_movement', value);
          if (ownLabel(carrier, value)) labelAnswers.set(carrier, { value, history: capturedHistory, confirm, local: false });
          return null;
        }
        // An answer without a date is neither older nor newer than the parcel's dated progress,
        // so it cannot displace it either, unless it is the carrier's own status further on (summaryAhead): that
        // files the parcel and sets its stage, and the provider's rows stay its history.
        if (candidate && !latest(value) && millis(state.last_event_at) && !summaryAhead(carrier, value)) {
          setAsideAs('undated', value);
          // A parcel already with another delivery carrier stays with it.
          const elsewhere = metadata.original_carrier && metadata.active_tracking_carrier !== carrier;
          if (!elsewhere && this.options.daysPast?.(value, ownInputs)) dayAnswers.set(carrier, take);
          return null;
        }
        if (candidate && olderThanParcel(value, provider)) {
          setAsideAs('older', value, iso(latest(value)));
          return null;
        }
        // The provider's delivered or returned answer stands.
        if (terminalStage && ['delivered', 'returned'].includes(terminalStage)
          && resultStage(value.result) !== terminalStage) {
          setAsideAs('behind_final', value);
          return null;
        }
        return take();
      } catch (error) {
        signal?.throwIfAborted();
        // Admission paused this optional browser before any carrier contact: providers remain available.
        if (error instanceof RoyalBrowserPaused) return null;
        // Our own pacing refused the lookup before any request (Poste Italiane's searches an hour, a
        // DHL Express key's turn, USPS's pause while both its routes meet its outage page): no
        // failure and no contact. The parcel's own carrier defers the check to when its next search
        // frees up, with no provider asked meanwhile; a candidate stays unanswered. Parcels a busy
        // hour refuses so spread over the hour.
        if (selfPacedRefusal(error)) {
          pacedDirect.add(carrier);
          if (probe) unsettledDirect.add(carrier);
          if (candidate && !ownInputs) return null;
          const free = now().getTime() + Math.max(60_000, routingFailure(error).retryAfterMs);
          // Pauses can follow one another for hours (USPS's outage spells, Cainiao's slider): an account's parcel
          // nothing has answered for the freshness window asks the providers meanwhile, as after a carrier's
          // own 429, and a check they leave unanswered comes back when the carrier's search frees up. One followed
          // without an account does once the pauses themselves have lasted that long: checked every 6 h unless
          // someone looks at it, it would otherwise ask them at every first refusal. A check someone waits for, of a
          // parcel nothing has answered for yet, asks them at once: its page has nothing to show but "Checking for updates".
          const account = accountParcel(parcel);
          const awaited = !scheduled && !state.last_success_at;
          if (!account) state.paced_since ??= now().toISOString();
          if (!recent() && (account || awaited || now().getTime() - millis(state.paced_since) >= FRESHNESS_WINDOW_MS)) {
            pacedUntil = pacedUntil ? Math.min(pacedUntil, free) : free;
            // The carrier is asked again once its search frees up, not after the 6 h a provider's answer sets.
            state.direct_retry_at = iso(free);
            report('paced_fallback', carrier, 'rate_limited', error);
            return null;
          }
          // The check comes back at a turn of its own, a run apart from the others the carrier deferred, rather than
          // with them all when its next search frees up, and its later hours open at that minute: the parcels a busy
          // minute deferred no longer meet there each hour. Zurich's offsets are whole hours.
          const turn = this.options.pacedTurn?.(carrier, free) ?? free;
          state.next_check_at = iso(turn);
          state.slot_minute = new Date(turn).getUTCMinutes();
          state.paced_turn = true;
          report('paced_deferred', carrier, 'rate_limited', error);
          // Nobody answered, so the parcel's chip stays as the last answered checks left it.
          defer();
        }
        noteAsk(carrier);
        const failure = fail(carrier, error);
        const empty = (failure.kind === 'not_found' && !failure.passing) || failure.kind === 'no_history';
        if (empty) emptyDirect.add(carrier);
        if (empty) delete state.awaits_reader?.[carrier];
        holdBack(carrier, writtenAheadClocks(error));
        // A carrier finding no history for the number lists what it still plans, or nothing.
        const plan = plannedStepsOf(error, carrierTimezone(carrier) ?? 'UTC', now().getTime());
        if (empty || plan.length) keepPlanned(carrier, plan);
        // A probe asks only a carrier that knows the number: wanting an input, it holds the parcel behind it.
        if (probe && failure.kind === 'input_required') heldDirect.add(carrier);
        if (probe && SERVICE_FAILURES.includes(failure.kind)) unsettledDirect.add(carrier);
        if (probe && failure.listed) bookedDirect.add(carrier);
        // The carrier does not issue this number (a failed check digit): a
        // provider's name for it, saved by an older check, stops being asked.
        if (carrierErrorKind(error) === 'invalid_input' && state.discovered_carrier === carrier) delete state.discovered_carrier;
        // A provider-named carrier's day-long "not found" is its own wait: the filed carrier's turn is not put off with it.
        if (!(failure.kind === 'not_found' && providerNamed(carrier))) state.direct_retry_at = failure.retry_at;
        // What the parcel's own carrier just answered in part is served, whatever the next carrier says.
        if (failure.kind === 'rate_limited' && recent() && !localDirectFallback && !partialDirect) {
          state.next_check_at = iso(Math.min(millis(failure.retry_at), millis(state.last_success_at) + FRESHNESS_WINDOW_MS));
          report('fallback_deferred_fresh', carrier, failure.kind);
          defer(false);
        }
        return null;
      }
    };

    // Try a new manual selection first; revalidate earlier confirmed corrections.
    const old = isRecord(parcel.carrier_data) && isRecord(parcel.carrier_data.routing) ? parcel.carrier_data.routing : {};
    const changed = old.configured_carrier !== undefined && old.configured_carrier !== declared;
    if (changed) {
      delete state.failures[declared];
      // Ship24 and 17TRACK are told the carrier: what they did not find before the parcel had this one says nothing about it.
      for (const source of declared === 'unknown' ? [] : ['Ship24', '17TRACK'] as const) {
        if (['not_found', 'no_history'].includes(state.failures[source]?.kind ?? '')) delete state.failures[source];
      }
      report('manual_carrier_change', declared);
    }
    const primary = !changed && state.confirmed_number === number && state.confirmed_carrier
      ? state.confirmed_carrier : declared;
    // Nothing has answered for the parcel, and its own carrier has not failed for it yet.
    const firstAsk = !state.first_refused && !state.failures[primary] && !state.last_success_at && !state.last_event_at;
    // The repeats of a carrier's first ask made so far, this check's included, while it keeps failing in passing (`first_refused`).
    const repeats = !state.first_refused ? 0 : state.first_refused.due && state.first_refused.no_answer
      ? (state.first_refused.asks ?? 0) + 1 : FIRST_RETRIES_MS.length;
    // How long until a carrier that failed in passing is asked again for a new parcel: the next of FIRST_RETRIES_MS, or the
    // wait it named. None after the last, for a carrier that refuses as a rule or is resting, or a wait over an hour.
    const firstRetry = (carrier: string, named: number): number | undefined => repeats < FIRST_RETRIES_MS.length && named <= HOUR
      && !REFUSING_CARRIERS.has(carrier) && !this.options.resting?.(carrier) ? Math.max(FIRST_RETRIES_MS[repeats]!, named) : undefined;
    // The carriers recognition asked in this check, and how long until each that failed in passing for a new parcel is asked
    // again if nobody else has it.
    const askedProbes = new Map<string, number | undefined>();
    // The wait an older release's answer set while a provider serves the parcel ends: this
    // release's adapter may date the scans it gave on local clocks. A carrier whose lookup can
    // open a browser keeps it, and a failure's own retry time still holds.
    if (released && !opensBrowser(primary)) delete state.direct_retry_at;
    const unknownYet = state.failures[primary];
    // One that knows the parcel but withholds its scans keeps its wait.
    if (this.options.refreshed && (unknownYet?.kind === 'not_found' || unknownYet?.kind === 'no_history') && !unknownYet.withheld
      && millis(unknownYet.retry_at) > now().getTime()) askedEarly = primary;
    if (!state.preferred_provider || changed || servedBy || millis(state.direct_retry_at) <= now().getTime()) {
      const value = await tryDirect(primary, primary !== declared);
      const filed = value && primary === declared && universalNumber === number ? value : null;
      const sinceChecked = now().getTime() - millis(state.partial_checked_at);
      // The carrier's own label alone, no handoff's, LABEL_WAIT after it first listed the parcel.
      const since = filed ? listedSince(filed, parcel.created_at) : 0;
      // A carrier that writes its timeline ahead leaves the providers only its script to relay: they are not asked beside its label.
      const label = filed && filed.sourceCarrierId === declared && !filed.earlierResult && !hasRoutingProgress(filed.result)
        && since > 0 && now().getTime() - since >= LABEL_WAIT && !heldBackBy()[declared]?.length;
      // Providers are asked for the rest at their own cadence, and on the next check after one held it.
      const rounds = state.label_rounds;
      // The last round served the parcel a provider's history: it stands while the parcel shows it (or the carrier's
      // newer summary). Once the parcel shows another source's, the providers are asked at once.
      const served = rounds?.served !== undefined && sources.includes(rounds.served as UniversalSource)
        && (typeof metadata.tracking_provider !== 'string' || metadata.tracking_provider === rounds.served);
      const waited = rounds?.served !== undefined && !served ? Infinity : sinceChecked;
      // China Post's newest scans alone, beside stored rows that already hold the rest (TRUNCATED_ROUND).
      const heldWindow = Boolean(filed && scheduled && !changed && declared === 'china-post' && filed.sourceCarrierId === declared
        && !metadata.original_carrier && filed.result.history_truncated === true && filed.result.summary_only !== true
        && this.options.holdsTruncatedPart?.(filed) === true);
      if (filed && isPartialAnswer(filed.result)) {
        const spacing = heldWindow ? TRUNCATED_ROUND : partialNews(rounds, filed.result, parcel.current_stage)
          ? UNIVERSAL_SPACING_MS : partialSpacing(rounds, scanCount(filed.result));
        // A manual refresh asks for the rest at once beside a provider's history, as the holds below.
        if (waited >= spacing || (served && !scheduled)) partialDirect = { value: filed, carrier: primary };
      } else if (filed && label && (waited >= (served ? partialSpacing : labelSpacing)(rounds, scanCount(filed.result))
        || (served && !scheduled))) {
        partialDirect = { value: filed, carrier: primary, label: true };
      }
      // Until the providers' turn, a scheduled check keeps the history they served beside the carrier's same answer.
      // A held window's new scans are stored instead.
      const windowNews = heldWindow && !partialDirect && (this.options.newScans?.(filed!) ?? 0) > 0;
      if (value && !partialDirect && filed && served && scheduled && !changed && universalNumber === number
        && (isPartialAnswer(filed.result) || label) && !windowNews) {
        state.direct_retry_at = undefined;
        return persistResult({ ...filed, preserveHistory: true }, primary);
      }
      if (value && !partialDirect) return persistResult(value, primary);
    } else limitAwaited(primary, millis(state.direct_retry_at));
    // The carrier that answers for the parcel failed in passing: a scheduled check asks no provider in its
    // place and comes back at the carrier's retry time, an hour at most: a longer wait, such as a maintenance
    // page's Retry-After, leaves the next check to the providers. The providers are asked once the parcel would
    // show the failure, its last answer an hour old and a second check in a row failing, and at once while it
    // is out for delivery, when the news is the delivery.
    const ownFailure = state.failures[primary];
    if (scheduled && !changed && universalNumber === number && attemptedDirect.has(primary) && ownFailure
      && PASSING_FAILURES.includes(ownFailure.kind) && millis(ownFailure.retry_at) > now().getTime()
      && state.confirmed_carrier === primary && state.confirmed_number === number
      && typeof metadata.tracking_provider !== 'string' && !localDirectFallback
      && parcel.current_stage !== 'out_for_delivery' && (recent() || state.consecutive_failures === 0)) {
      state.next_check_at = iso(Math.min(millis(ownFailure.retry_at), now().getTime() + CARRIER_RETRY_AWAIT_MAX_MS,
        recent() ? millis(state.last_success_at) + FRESHNESS_WINDOW_MS : Infinity));
      report('carrier_retry_awaited', primary, ownFailure.kind);
      defer(!recent(), true);
    }
    // The filed carrier's answer, kept although its clocks are local: it
    // creates no scan instants, and a provider's history already shown stays.
    const keepLocal = ({ value, carrier }: { value: RoutedResult; carrier: string }) => {
      value.result = { ...value.result, direct_local_fallback: true };
      return persistResult(value, carrier);
    };
    // While no provider has progress for the parcel, a carrier's own answer that moved serves
    // it, on local clocks too: the filed carrier's, or for an unknown parcel the one detection
    // names, a provider named or that alone knows a waybill one letter slip away, which it is
    // then filed under and confirmed for, as a probe's answer with dated scans would be. A
    // registration alone is no movement. That carrier is asked first on the next check.
    const ownLocalAnswer = (): RoutedResult | undefined => {
      if (localDirectFallback) {
        if (!hasRoutingProgress(localDirectFallback.value.result)) return undefined;
        state.direct_retry_at = undefined;
        return keepLocal(localDirectFallback);
      }
      if (declared !== 'unknown' || state.confirmed_carrier || metadata.original_carrier || universalNumber !== number) return undefined;
      const carrier = [...localAnswers.keys()].find((answered) => detectionNames(number, answered) || guesses.includes(answered))
        ?? (state.discovered_carrier && localAnswers.has(state.discovered_carrier) ? state.discovered_carrier : undefined);
      const answer = carrier ? localAnswers.get(carrier) : undefined;
      if (!carrier || !answer || !hasRoutingProgress(answer.value.result)) return undefined;
      answer.confirm();
      clearSetAside(carrier);
      unmarkLookups(carrier);
      localHistory = answer.history;
      state.direct_retry_at = undefined;
      return keepLocal({ value: answer.value, carrier });
    };
    // While no provider has progress for the parcel either, an answer without an instant whose days go past the parcel's
    // rows serves it, as one dated later than the parcel's newest scan would (Israel Post gives its scans' days alone):
    // set aside at every check, it would leave the parcel standing still.
    const dayAnswer = (): RoutedResult | undefined => {
      const [answer] = dayAnswers;
      if (!answer) return undefined;
      const [carrier, take] = answer;
      clearSetAside(carrier);
      unmarkLookups(carrier);
      return persistResult(take(), carrier);
    };
    // A parcel filed under no carrier that nothing showed moving, in this check or before: the
    // one carrier that answered for the number with its own label alone, as recognition finds a
    // carrier the sender has just booked with, files it, confirmed, as the label of the carrier
    // detection names would. Labels of several carriers (SEUR's of a DPD number another DPD network
    // lists too), any other answer set aside, or a provider's answer naming another carrier file it
    // under none. A label beside any movement stays set aside (tryDirect).
    const labelAnswer = (provider?: CarrierResult): RoutedResult | undefined => {
      if (declared !== 'unknown' || state.confirmed_carrier || metadata.original_carrier || universalNumber !== number
        || PROGRESS_STAGES.has(rereadStage(parcel)) || labelAnswers.size !== 1) return undefined;
      const [[carrier, answer]] = [...labelAnswers];
      const asides = Object.keys(state.set_aside ?? {});
      if (asides.length !== 1 || asides[0] !== carrier) return undefined;
      if (provider && typeof provider.discovered_carrier === 'string' && provider.discovered_carrier !== carrier) return undefined;
      if (!confirmedBefore(carrier)) report('candidate_probe_confirmed', carrier);
      answer.confirm();
      clearSetAside(carrier);
      unmarkLookups(carrier);
      state.direct_retry_at = undefined;
      if (answer.history) localHistory = answer.history;
      return answer.local ? keepLocal({ value: answer.value, carrier }) : persistResult(answer.value, carrier);
    };
    // A freshly checked preview can keep the already saved fuller history for PARTIAL_HOLD.
    // Compare the whole answer: a new scan can replace one in a fixed-size window without
    // changing its count or stage. A manual refresh still asks for the rest immediately.
    // The parcel may show the provider's summary or the carrier's own newer one (no
    // `tracking_provider`), not another provider's.
    const partial = partialDirect ?? localDirectFallback;
    const held = state.partial_history;
    const historyAge = now().getTime() - millis(held?.checked_at);
    if (scheduled && !changed && universalNumber === number && partial && held
      && held.fingerprint === partialHistoryKey(partial.value) && historyAge >= 0 && historyAge < PARTIAL_HOLD
      && (typeof metadata.tracking_provider !== 'string' || metadata.tracking_provider === held.provider)
      && sources.includes(held.provider as UniversalSource)
      && resultStage(partial.value.result) === parcel.current_stage) {
      state.direct_retry_at = undefined;
      const kept = persistResult({ ...partial.value, preserveHistory: true }, partial.carrier);
      state.next_check_at = iso(now().getTime() + UNIVERSAL_SPACING_MS);
      return kept;
    }
    // QUIET_HOLD: the carrier's answer is the one a provider's history was served beside, and nothing has moved for a
    // day. Out for delivery, the news is the delivery, and a manual refresh asks the providers at once.
    const quiet = state.quiet_history;
    const quietAge = now().getTime() - millis(quiet?.checked_at);
    const newest = millis(state.last_event_at);
    if (scheduled && !changed && universalNumber === number && partial && quiet
      && quiet.fingerprint === answerKey(partial.value) && quietAge >= 0 && quietAge < QUIET_HOLD
      && newest > 0 && now().getTime() - newest >= QUIET_AFTER && parcel.current_stage !== 'out_for_delivery'
      && (typeof metadata.tracking_provider !== 'string' || metadata.tracking_provider === quiet.provider)
      && sources.includes(quiet.provider as UniversalSource)) {
      state.direct_retry_at = undefined;
      const kept = persistResult({ ...partial.value, preserveHistory: true }, partial.carrier);
      state.next_check_at = iso(now().getTime() + UNIVERSAL_SPACING_MS);
      return kept;
    }
    // A provider held exactly the scans and stage of that answer in the last 6 h.
    const copy = state.provider_copy;
    const local = localDirectFallback && localAnswer(localDirectFallback.value.result);
    const unchanged = Boolean(localDirectFallback && local && copy?.carrier === localDirectFallback.carrier && copy.number === number
      && copy.scans === local.scans && copy.stage === local.stage && now().getTime() - millis(copy.checked_at) < 6 * HOUR);
    // While the answer stays the same and the parcel shows that provider's
    // history, a scheduled check keeps it instead of asking the providers again,
    // at their cadence. The sync keeps a provider's summary over a local-clock
    // answer, unless the parcel is still pending. A copy that only guessed the
    // clock of the carrier's days left the carrier's answer in its place: that
    // answer serves the check, at the carrier's own cadence.
    if (scheduled && unchanged && localDirectFallback && universalNumber === number && copy?.kept
      && typeof metadata.tracking_provider !== 'string' && parcel.current_stage !== 'pending') {
      state.direct_retry_at = undefined;
      return persistResult(localDirectFallback.value, localDirectFallback.carrier);
    }
    if (scheduled && unchanged && localDirectFallback && universalNumber === number && metadata.tracking_provider === copy?.provider
      && parcel.current_stage !== 'pending') {
      const kept = keepLocal(localDirectFallback);
      state.next_check_at = iso(now().getTime() + UNIVERSAL_SPACING_MS);
      return kept;
    }

    // One evidence-based correction, not a fan-out to every matching number shape: the carrier
    // detection names, one confirmed or a provider named, or the one the filed carrier's failure
    // says holds the record.
    if (partial && partial.carrier === declared && partial.value.sourceCarrierId === declared && hasRoutingProgress(partial.value.result)) {
      this.options.goesOn?.(partial.value.result, declared);
    }
    const detected = detectCarrierMatch(number);
    const candidates = [...new Set([
      detected.confidence === 'high' ? detected.carrier : undefined,
      changed && state.confirmed_number === number ? state.confirmed_carrier : state.discovered_carrier,
      state.failures[primary]?.holder,
    ])].filter((candidate): candidate is string => Boolean(candidate) && candidate !== primary && (!late || late.has(candidate!)));
    for (const candidate of partialDirect ? [] : candidates) {
      const value = await tryDirect(candidate, true);
      if (value) return persistResult(value, candidate);
    }
    // Beside the filed carrier's partial answer or label alone, Cainiao, an aggregator, is asked for
    // the rest before the universals when detection lists it for the number, or names it as an origin
    // that follows the number beside the carrier it names (GoFo's GFUS numbers). Its movement, not a
    // label of its own, serves the check: the leg before the filed carrier when it names that carrier
    // as its delivery partner (GoFo), which stays filed, else filed under Cainiao.
    // It is asked too, as that origin only, while the filed carrier detection names for the number knows nothing of the
    // parcel yet and no provider's history serves it: J&T Mexico has no history of a JMX parcel still on Cainiao's leg,
    // or shows nothing without the phone digits the reader did not give, and UniUni does not find a UUSC parcel it has
    // not received. Its movement then serves as the leg before that carrier, which stays filed and is asked first on
    // every check, whatever Cainiao says of the destination. An answer it set aside (its label alone, an older
    // one) waits an hour, then 6 h, as the providers beside a partial answer that filled nothing do; its "not found"
    // waits as its failure says. Every other origin detection names is asked after it in the same way: 360Lion for the
    // J&T Colombia and J&T Mexico waybills its parcels carry, SXW Express for the Aramex New Zealand labels of its line
    // there, 4PX for the Singapore Post items it sends from China, Lingdong for the Australia Post articles it flies over.
    // They are asked beside the filed carrier's label alone too, which stays filed: Australia Post can show its label
    // for weeks while Lingdong follows the parcel to it.
    // A history the parcel still shows from a provider this check does not ask (one Peek no longer uses, or left out for
    // this carrier), or whose last ask failed, brings no more news: the origins are asked as if none served it.
    const issuerFailure = state.failures[declared];
    const shownFrom = metadata.tracking_provider;
    const providerServes = typeof shownFrom === 'string' && sources.includes(shownFrom as UniversalSource) && !state.failures[shownFrom];
    const issuerSilent = !partialDirect && primary === declared && universalNumber === number && !metadata.original_carrier
      && !providerServes && detected.confidence === 'high' && detected.carrier === declared
      && (issuerFailure?.kind === 'no_history'
        || issuerFailure?.kind === 'input_required' || (issuerFailure?.kind === 'not_found' && !issuerFailure.passing));
    for (const origin of new Set<string>(['aliexpress', ...(detected.origins ?? [])])) {
      const named = Boolean(detected.origins?.some((carrier) => carrier === origin));
      const aside = state.set_aside?.[origin];
      const due = !aside || now().getTime() - millis(aside.checked_at) >= (aside.count > 1 ? 6 * HOUR : HOUR);
      const beforeIssuer = issuerSilent && named && due;
      const besidePartial = Boolean(partialDirect) && origin === 'aliexpress' && (named || detected.candidates.includes('aliexpress'));
      const besideLabelAlone = Boolean(partialDirect?.label) && origin !== 'aliexpress' && named;
      if (primary === origin || !(beforeIssuer || besidePartial || besideLabelAlone)) continue;
      if (beforeIssuer || besideLabelAlone) originBeforeIssuer = origin;
      const value = await tryDirect(origin, true, undefined, true);
      if (value) return persistResult(value, origin);
      originBeforeIssuer = undefined;
    }
    // A carrier chosen by hand that has its own adapter comes first from now on:
    // the one confirmed before it is set aside unless it just tracked the number,
    // or the carrier chosen refuses the number.
    if (changed && !servedBy && directCarrier(declared) && state.confirmed_number === number && state.confirmed_carrier !== declared) {
      delete state.confirmed_carrier; delete state.confirmed_number;
      delete state.confirmed_tracking_url; delete state.confirmed_postcode;
    }

    // The filed carrier cannot track this number: it has no adapter of its own
    // (unknown, a universal-only carrier) or its adapter does not know the
    // number (a forwarder such as Asendia, a wrong label). A low-confidence
    // shape that excludes the filed carrier also permits verified recognition,
    // even when that carrier returned a transport error. A transient failure
    // for a matching shape is not that, nor is a not-found for a number the
    // carrier already confirmed. Before the universals, ask the carriers the number could
    // belong to whether they know it, never another network of the filed
    // carrier's own brand, for open parcels in their first month. A release's check of an older one asks those the
    // parcel never asked (`lateAsks`), once each; its other checks ask none.
    const open = !['delivered', 'returned'].includes(String(parcel.current_stage));
    const recognize = this.options.recognize;
    // Whether recognition asks for a parcel whose carrier first asked is `filed`.
    const recognizes = (filed: string, asks = young) => Boolean(recognize || this.options.recognizeBrowser) && open && asks
      && universalNumber === number && !metadata.original_carrier
      && !(state.confirmed_carrier === filed && state.confirmed_number === number) && (!directCarrier(filed)
        || state.failures[filed]?.kind === 'not_found'
        || (detected.confidence === 'low' && !detected.candidates.includes(filed as never)));
    // The carriers it never asks: that carrier, the parcel's own, and the other networks of their brand.
    const ownBrand = (filed: string) => {
      const brand = carrierBrand(filed) ?? carrierBrand(declared);
      return (candidate: string) => candidate === filed || candidate === declared || Boolean(brand && carrierBrand(candidate) === brand);
    };
    // The Add preflight's answer, which the first check shows without asking anyone: for an all-digit number whose
    // shape several carriers share, their own lookups are asked first all the same, the carrier the answer names
    // first. One that knows the number serves the parcel only when it agrees with that answer (probeAgrees).
    const preflightAnswer = prefetchedUniversal.values().next().value as CarrierResult | undefined;
    const probesFirst = Boolean(preflightAnswer) && /^\d+$/.test(number) && detected.confidence === 'low'
      && detected.candidates.length > 1;
    const preflightNamed = probesFirst && typeof preflightAnswer?.discovered_carrier === 'string'
      ? preflightAnswer.discovered_carrier : undefined;
    const recognitionOrder = (skip: (candidate: string) => boolean) => ({ hint: state.discovered_carrier ?? preflightNamed, countryHint,
      priorities: getRecognitionPriorities(number), skip });
    // Another of the `candidates` knew the number without the progress that files the parcel under it, or asks the owner
    // for an input: the last resorts are not asked.
    const heldInside = (candidates: readonly RecognitionCandidate[]) => Boolean(state.input_needed)
      || Object.entries(state.candidate_probes ?? {}).some(([carrier, probe]) => probe.known
        && !candidates.some((candidate) => candidate.carrier === carrier && lastResort(candidate)));
    // What recognition asks a carrier with: the number and what points to a carrier (the filed one, the one a provider
    // named, the lookup country). A carrier that said it does not know the number waits only while these stay the same.
    const askedAs = recognitionAsk(number, declared, state.discovered_carrier, countryHint);
    const probeTurn = (carrier: string) => {
      const probe = state.candidate_probes?.[carrier];
      return probe && (!probe.asked_as || probe.asked_as === askedAs) ? millis(probe.retry_at) : 0;
    };
    if ((!prefetchedUniversal.size || probesFirst) && recognizes(primary, young || Boolean(late?.size))) {
      const excluded = ownBrand(primary);
      const letterAsks = state.letter_asks?.number === number ? state.letter_asks : undefined;
      const skip = (candidate: string) => excluded(candidate) || attemptedDirect.has(candidate) || (late !== undefined && !late.has(candidate))
          || probeTurn(candidate) > now().getTime()
          || millis(state.failures[candidate]?.retry_at) > now().getTime() || pacedOut(candidate)
          || ((addition || !scheduled) && SLOW_RECOGNITION_MS.has(candidate));
      // The guesses are asked together or not yet: beside one that can't be asked now, the others' answers tell nothing.
      const ordering = { ...recognitionOrder(skip), repairs: !guesses.some(skip) && letterAsksDue(guesses, letterAsks, now().getTime()) };
      const eligible = recognize ? recognitionCandidates(number, ordering) : [];
      const inside = eligible.filter((candidate) => !lastResort(candidate));
      const due = inside.slice(0, MAX_RECOGNITIONS);
      const next = addition ? inside.slice(MAX_RECOGNITIONS, 2 * MAX_RECOGNITIONS) : [];
      // The last resorts come once every other candidate has had its turn, in this check or one before,
      // and missed the number: after the HTTP batches and the browser confirmations.
      const outsideTurn = inside.length <= due.length + next.length
        && !heldInside(recognize ? recognitionCandidates(number, recognitionOrder(excluded)) : []);
      const outside = outsideTurn ? eligible.filter(lastResort).slice(0, MAX_RECOGNITIONS) : [];
      const longer = Math.max(0, ...due.map(({ carrier }) => (SLOW_RECOGNITION_MS.get(carrier) ?? 0) - RECOGNITION_BUDGET_MS));
      const recognitionDeadline = performance.now() + RECOGNITION_BUDGET_MS + longer;
      const errors = new Map<string, unknown>();
      // Carriers whose last read our own pacing refused before any request: not asked, so their interval does not start.
      const refused = new Set<string>();
      const settled = (candidate: string, error?: unknown) => {
        if (error !== undefined) errors.set(candidate, error);
        if (error !== undefined && selfPacedRefusal(error)) refused.add(candidate);
        else refused.delete(candidate);
      };
      // What each guess says about its waybill, in this check or, remembered, in one before.
      const heard = new Map(guesses.flatMap((carrier) => {
        const answer = letterAsks?.carriers[carrier]?.answer;
        return answer ? [[carrier, answer] as const] : [];
      }));
      const recalled = new Set(heard.keys());
      const ask = async (candidate: string, context: TrackingContext) => {
        if (recalled.has(candidate)) return heard.get(candidate)!;
        try {
          const answer = await recognize!(candidate, number, context);
          settled(candidate);
          if (guesses.includes(candidate)) heard.set(candidate, answer);
          return answer;
        } catch (error) {
          settled(candidate, error);
          // "Not found" is an answer. One without history may be about a waybill it holds without a scan: it settles nothing.
          if (!guesses.includes(candidate) || serviceFailure(routingFailure(error))) throw error;
          heard.set(candidate, { known: false });
          return { known: false };
        }
      };
      const outcomes = due.length ? await recognizeAll(due, ask,
        (next.length || outside.length ? Math.floor(RECOGNITION_BUDGET_MS / 2) : RECOGNITION_BUDGET_MS) + longer, signal) : [];
      const missed = () => { const found = settledFor(parcel.created_at, outcomes, now()); return !found.carrier && !found.choices.length; };
      const remaining = Math.floor(recognitionDeadline - performance.now());
      if (next.length && missed() && remaining > 0) {
        outcomes.push(...await recognizeAll(next, ask, remaining, signal));
      }
      // The HTTP batches share the budget; the browser's time does not count against it.
      const httpLeft = Math.floor(recognitionDeadline - performance.now());
      // Browser confirmation of the candidates HTTP could not answer, the last resorts apart.
      const readInBrowser = async (outsideOnly: boolean) => {
        const browserDue = recognitionCandidates(number, { ...ordering, phase: 'browser',
          skip: (candidate) => skip(candidate) || outcomes.some((outcome) => outcome.carrier === candidate && outcome.status !== 'failed'),
        }).filter((candidate) => lastResort(candidate) === outsideOnly).slice(0, MAX_BROWSER_RECOGNITIONS);
        // A browser read turned away before it opened (every slot taken, or the browser paused) asked nothing:
        // it neither starts the carrier's interval nor counts as a probe.
        const turnedAway = new Set<string>();
        const browserBudget = browserDue.reduce((budget, candidate) => Math.max(budget, browserRecognitionWorkBudget(candidate.carrier)), BROWSER_RECOGNITION_BUDGET_MS);
        const read = await recognizeAll(browserDue, (candidate, context) => this.options.recognizeBrowser!(candidate, number, {
          ...context, budgetMs: Math.min(context.budgetMs ?? browserBudget, browserRecognitionWorkBudget(candidate)),
        }, errors.get(candidate))
          .then((answer) => { settled(candidate); return answer; }, (error: unknown) => {
            if (error instanceof BrowserRecognitionBusy || error instanceof RoyalBrowserPaused) turnedAway.add(candidate);
            else settled(candidate, error);
            throw error;
          }), browserBudget, signal);
        outcomes.push(...read.filter((outcome) => !(outcome.status === 'failed' && turnedAway.has(outcome.carrier))));
      };
      if (this.options.recognizeBrowser && missed()) await readInBrowser(false);
      if (outsideTurn && missed()) {
        if (outside.length && httpLeft > 0) outcomes.push(...await recognizeAll(outside, ask, httpLeft, signal));
        if (this.options.recognizeBrowser && missed()) await readInBrowser(true);
      }
      for (const { carrier } of outcomes) if (!refused.has(carrier) && !recalled.has(carrier)) noteAsk(carrier);
      signal?.throwIfAborted();
      recognized = settledFor(parcel.created_at, outcomes, now()).carrier;
      // A carrier that knows only an older shipment with the number answered without history for this parcel.
      // Each carrier asked shows in the check's trail by its best answer, from known down to failed.
      const verdicts = new Map<string, number>();
      for (const outcome of outcomes) {
        if (recalled.has(outcome.carrier)) continue;
        const older = outcome.status === 'known' && settledFor(parcel.created_at, [outcome], now()).carrier !== outcome.carrier;
        if (older) markLookup(outcome.carrier, 'older_answer');
        // A guess that knows its waybill beside one that gave no answer comes back failed (recognizeAll), but it answered.
        const waits = outcome.status === 'failed' && heard.has(outcome.carrier);
        const rank = RECOGNITION_VERDICTS.indexOf(older || waits ? 'no_history' : outcome.status);
        verdicts.set(outcome.carrier, Math.max(rank, verdicts.get(outcome.carrier) ?? -1));
      }
      for (const [carrier, rank] of verdicts) reportTrackingRecognition(carrier, RECOGNITION_VERDICTS[rank]!);
      if (ordering.repairs) {
        state.letter_asks = { number, asked_at: now().toISOString(),
          carriers: Object.fromEntries(outcomes.map(({ carrier }) => {
            const answer = heard.get(carrier);
            const asked = !recalled.has(carrier) && !refused.has(carrier);
            return [carrier, { asks: (letterAsks?.carriers[carrier]?.asks ?? 0) + Number(asked), ...(answer ? { answer } : {}) }];
          })) };
      }
      homeNetwork = recognized && !requiredRequirements(recognized, number).length
        && outcomes.some((outcome) => outcome.carrier === recognized && outcome.countryMatch === 'home') ? recognized : undefined;
      // A carrier that knows the number and needs no input gets a full
      // lookup, adopted only on real progress (a pre-advice is not enough), or on its label
      // alone at the end of a check nothing else answered with more (labelAnswer).
      // Those whose lookup found the scans withheld (WITHHELD_REASON) are probed as their failure would be asked.
      const withheldScans = new Set<string>();
      // Beside the Add preflight's answer, a carrier's own lookup serves the parcel only when that answer names no other
      // carrier and, where both say where the parcel goes, the same country: another carrier's parcel with the same
      // digits never shows. Otherwise the answer serves it, and the carrier is asked again at its turn.
      const elsewhere = (value: RoutedResult) => {
        const theirs = preflightAnswer?.destination_country, ours = value.result.destination_country;
        return probesFirst && typeof theirs === 'string' && typeof ours === 'string' && theirs.trim().toUpperCase() !== ours.trim().toUpperCase();
      };
      for (const outcome of outcomes) {
        if (outcome.needsInput || settledFor(parcel.created_at, [outcome], now()).carrier !== outcome.carrier) continue;
        if (preflightNamed && preflightNamed !== outcome.carrier) continue;
        const guess = guesses.includes(outcome.carrier) ? state.letter_asks : undefined;
        const failure = state.failures[outcome.carrier];
        const retry = state.direct_retry_at;
        const told = { written_ahead: state.written_ahead, planned: state.planned, listed_at: state.listed_at };
        const confirmation = (({ confirmed_carrier, confirmed_number, confirmed_tracking_url, confirmed_postcode, cleared_confirmation }) =>
          ({ confirmed_carrier, confirmed_number, confirmed_tracking_url, confirmed_postcode, cleared_confirmation }))(state);
        const value = await tryDirect(outcome.carrier, true, undefined, true).catch((error: unknown) => {
          if (!(error instanceof RoutingDeferred)) throw error;
          return null;
        });
        const contacted = attemptedDirect.has(outcome.carrier) && !pacedDirect.has(outcome.carrier);
        if (contacted) probeContacts++;
        if (value && !elsewhere(value)) {
          if (state.candidate_probes) delete state.candidate_probes[outcome.carrier];
          return persistResult(value, outcome.carrier);
        }
        // Set aside, it confirms nothing.
        if (value) {
          for (const [key, kept] of Object.entries(confirmation)) {
            if (kept === undefined) delete state[key]; else state[key] = kept;
          }
          markLookup(outcome.carrier, 'set_aside_elsewhere');
        }
        if (state.failures[outcome.carrier] !== failure && state.failures[outcome.carrier]?.withheld) withheldScans.add(outcome.carrier);
        // Not adopted: the parcel's own schedule, not the carrier's failure.
        if (failure) state.failures[outcome.carrier] = failure;
        else delete state.failures[outcome.carrier];
        state.direct_retry_at = retry;
        if (!guess) continue;
        // The steps it lists would name a guess to the reader: they wait for a check of the parcel filed under it.
        for (const [key, kept] of Object.entries(told)) {
          if (kept === undefined) delete state[key]; else state[key] = kept;
        }
        if (contacted && recalled.has(outcome.carrier)) guess.carriers[outcome.carrier]!.asks++;
        if (bookedDirect.has(outcome.carrier)) guess.booked = true;
        else if (contacted && !unsettledDirect.has(outcome.carrier)) guess.closed = true;
      }
      // A carrier that knows the number but needs the user's input (GLS's
      // postcode) is offered to the user instead, as is one whose lookup found
      // the parcel behind an input it reads without needing it (DHL's postcode, when
      // several shipments share the number, and GLS Austria's). Not one that wants phone digits (J&T Express
      // Mexico's and China's): the apps read a postcode or a link here, and its owner gives them with that carrier.
      // Nor one that also needs an input the apps don't ask yet (trans-o-flex's house number): part of an address finds nothing.
      const asking = outcomes.map((outcome) => ({ ...outcome, needsInput: outcome.needsInput
        ?? (heldDirect.has(outcome.carrier)
          ? (activeRequirements(outcome.carrier, number)[0] ?? postcodeInputs(outcome.carrier, number)[0])?.field ?? null : null) }))
        .filter((outcome) => outcome.needsInput && outcome.needsInput !== 'phoneDigits' && appAsksInput(outcome.needsInput)
          && !needsUnaskedInput(outcome.carrier, number));
      const needing = settledFor(parcel.created_at, asking, now()).carrier;
      const field = asking.find((outcome) => outcome.carrier === needing)?.needsInput;
      if (needing && field) {
        if (state.input_needed?.carrier !== needing) report('carrier_input_needed', needing);
        state.input_needed = { carrier: needing, field: appInputField(field) };
      } else if (outcomes.some((outcome) => outcome.carrier === state.input_needed?.carrier && outcome.status !== 'failed'
        && !(unsettledDirect.has(outcome.carrier) && settledFor(parcel.created_at, [outcome], now()).carrier === outcome.carrier))) {
        // Asked again, it no longer knows the number (or only an old parcel with it), or
        // tracks it without the input. A lookup that failed on the way leaves the request.
        delete state.input_needed;
      }
      // Nothing adopted: the carrier the number points to (its format's or a preferred rule's, or the only one
      // recognition asks) is asked again after 1, 2, 4, then 6 hours, as a parcel's own carrier is asked before its
      // first scan, since a parcel shows up once it is handed over; so is a carrier that knew the number or gave no
      // answer, daily after six misses, and by the last hourly check of a number nobody has seen; one that knew it but
      // withheld its scans after 6, 12, then 24 hours. Any other carrier
      // that said it does not know the number is asked again a day on, or once the number or what points to a carrier
      // changes: asked at every check, such carriers almost never knew the number later. From the third miss in a row,
      // each doubles that wait (MISS_DOUBLINGS): asked daily, they almost never knew it after the first few. Its first miss
      // on a parcel added less than a day ago waits two hours: such a parcel is often added before its carrier has its
      // data. These answers decide neither the parcel's status nor the filed carrier's retry.
      const guessed = guessedCarrier(number);
      const stillAsked = new Set([...(recognize ? recognitionCandidates(number, recognitionOrder(excluded)) : []),
        ...(this.options.recognizeBrowser ? recognitionCandidates(number, { ...recognitionOrder(excluded), phase: 'browser' }) : [])]
        .map(({ carrier }) => carrier));
      // The only one asked, about a number that points to another carrier (DHLink about a Juxi Express number, which
      // Juxi's own parcels share): it knows the number in the first days or not at all, so its waits double from then on.
      const pointsTo = (carrier: string, asks: number) => carrier === guessed
        || (stillAsked.size === 1 && stillAsked.has(carrier) && (!guessed || asks <= EARLY_ASKS));
      // As for the parcel's own carrier below: a lost connection, an outage or a bot check, no refusal that waits an hour.
      const probeRetry = (carrier: string, error: unknown) => {
        const { kind, retryAfterMs } = routingFailure(error);
        return !PASSING_FAILURES.includes(kind) || answeredWithoutHistory(error, true) || refusalPause(carrier, error)
          || (kind === 'verification' && carrierErrorKind(error) !== 'challenge') ? undefined : firstRetry(carrier, retryAfterMs);
      };
      const addedToday = typeof parcel.created_at === 'string' && now().getTime() - millis(parcel.created_at) < DAY;
      const counted = new Set<string>();
      for (const carrier of new Set(outcomes.map((outcome) => outcome.carrier))) {
        // Our own pacing refused the read before any request: the carrier was not asked, so no miss counts.
        // Nor does a guess's: it has asks of its own (`letter_asks`).
        if (refused.has(carrier) || forReader.has(carrier) || guesses.includes(carrier)) continue;
        counted.add(carrier);
        const previous = state.candidate_probes?.[carrier];
        const count = Math.min(20, (previous?.count ?? 0) + 1);
        const longest = count > EARLY_ASKS && carrier !== guessed ? DAY : 6 * HOUR;
        // Known only on a recent answer: an older parcel sharing the number (FAN Courier reuses its AWBs) is not this one.
        const known = !laterParcels.has(carrier) && outcomes.some((outcome) => outcome.carrier === carrier && settledFor(parcel.created_at, [outcome], now()).carrier === carrier);
        const answered = outcomes.some((outcome) => outcome.carrier === carrier && outcome.status !== 'failed');
        if (answered && !known) delete state.awaits_reader?.[carrier];
        askedProbes.set(carrier, !answered && (previous ? previous.unanswered && state.first_refused?.due : firstAsk)
          ? probeRetry(carrier, errors.get(carrier)) : undefined);
        const missed = answered && !known && !pointsTo(carrier, count);
        // The misses in a row it answered asked with the same, this one included.
        const misses = missed ? (previous?.asked_as === askedAs ? previous.misses ?? 1 : 0) + 1 : 0;
        const missWait = misses === 1 ? addedToday && !previous?.asked_as ? FIRST_MISS_WAIT : DAY
          : DAY * 2 ** Math.min(misses - 2, MISS_DOUBLINGS);
        state.candidate_probes = { ...state.candidate_probes, [carrier]: {
          count, retry_at: iso(missed ? now().getTime() + missWait : beforeHourlyEnd(now().getTime() + (withheldScans.has(carrier)
            ? Math.min(DAY, 6 * HOUR * 2 ** (count - 1)) : Math.min(longest, HOUR * 2 ** (count - 1))))),
          ...(known ? { known: true as const } : {}),
          ...(answered ? {} : { unanswered: true as const }),
          ...(missed ? { asked_as: askedAs } : {}),
          ...(misses > 1 ? { misses } : {}),
        } };
      }
      // A carrier that gave no answer when last asked, whose turn came without this check asking it (its own
      // interval, its last failure or the check's limit held it back), keeps a turn an hour on, or once it is free:
      // a lookup nobody has answered for stays on the schedule for it (unseenLookup.ts).
      for (const [carrier, probe] of Object.entries(state.candidate_probes ?? {})) {
        if (!probe.unanswered || counted.has(carrier) || !stillAsked.has(carrier) || millis(probe.retry_at) > now().getTime()) continue;
        state.candidate_probes![carrier] = { ...probe, retry_at: iso(Math.max(now().getTime() + HOUR, askableAt(carrier),
          millis(state.failures[carrier]?.retry_at))) };
      }
      const likely = likelyCarrier(parcel, state, now());
      if (likely) state.likely_carrier = likely;
      else delete state.likely_carrier;
    }

    const richerSources = sources.filter((source) => source !== 'UPU');
    const preferred = richerSources.includes(state.preferred_provider!) ? state.preferred_provider : undefined;
    // A cheaper fallback must not stay pinned after the richer route recovers. A
    // provider the carrier's plan left out stays out, even for a number it would lead.
    const priority = sources.find((source) => source === priorityUniversalSource(universalNumber));
    // Providers with fuller history for this carrier come before the one the parcel stays with.
    const fuller = preferred ? richerSources.filter((source) => plan.rank(source) < plan.rank(preferred)) : [];
    // The discovery cursor rotates which aggregator a check starts with, among those whose history for the carrier is
    // equally full: one that had less is not asked before one that had more. Postal Ninja, Track718 (last in Juxi's
    // plan: a browser read that rarely holds a parcel the others lack) and UPU keep their place after the others.
    const rotation: UniversalSource[] = richerSources.filter((source) => source !== 'Postal Ninja' && source !== 'Track718');
    // A parcel filed under no carrier asks Postal Ninja only once 17TRACK and Ship24 have both found nothing for the
    // number in the same check: it rarely knows a number they don't, and its lookups are slow. Its turn comes with theirs.
    // One of them the check can't ask while its service pauses (a cooldown or rate limit, or its hourly lookups spent)
    // holds it back no longer: Postal Ninja stands in for it. One that tracks the parcel is asked as usual.
    const ninjaAfter = declared === 'unknown' && preferred !== 'Postal Ninja'
      ? (['17TRACK', 'Ship24'] as const).filter((other) => sources.includes(other)) : [];
    // A number filed under no carrier that nothing has answered for, 3 days after the parcel was added: a check nobody
    // asked for asks one provider about it, as a recheck does (recheckSources), once every 3 days (NAMING_SPACING_MS).
    const nameless = declared === 'unknown' && universalNumber === number && !state.confirmed_carrier && !state.discovered_carrier
      && !state.preferred_provider && String(parcel.current_stage ?? 'pending') === 'pending';
    if (!nameless) delete state.naming_asked_at;
    const added = millis(parcel.created_at);
    const namingSpaced = nameless && added > 0 && now().getTime() - added >= NAMING_SLOW_AFTER_MS;
    const slowNaming = scheduled && namingSpaced;
    const namingTurn = () => namingSpaced ? millis(state.naming_asked_at) + NAMING_SPACING_MS : 0;
    const namingRests = slowNaming && namingTurn() > now().getTime();
    // Beside the filed carrier's label alone, a round makes two lookups (LABEL_ROUND): the provider the scraper puts
    // first for the number's shape and the one that tracks the parcel come first, then 17TRACK and Ship24. Another
    // provider stands in only for one of these the check could not ask: its wait for the number, its service's pause, a
    // postcode it waits for, or a setting or the carrier's plan that leaves it out.
    const besideLabel = Boolean(partialDirect?.label);
    const labelHeld = (source: UniversalSource) => besideLabel && !LABEL_ROUND.includes(source) && source !== priority
      && source !== preferred;
    const offset = state.discovery_cursor % Math.max(1, rotation.length);
    const turned = [...rotation.slice(offset), ...rotation.slice(0, offset)].sort((a, b) => plan.rank(a) - plan.rank(b));
    const listed = [...new Set<UniversalSource>([...(priority ? [priority] : []), ...fuller, ...(preferred ? [preferred] : []), ...turned, ...sources])];
    // The providers a round beside a label asks first come before those held back, so a check knows whether they could be
    // asked.
    const everyProvider = [...listed.filter((source) => !labelHeld(source)), ...listed.filter(labelHeld)];
    const labelSettled = besideLabel && LABEL_SETTLED.has(declared) && !preferred && state.label_rounds?.served === undefined
      && !PROGRESS_STAGES.has(rereadStage(parcel));
    const ordered = sparse || slowNaming ? recheckSources(universalNumber, everyProvider, this.options.enablePostalNinja) : everyProvider;
    // When a scheduled check starting from the state this check leaves could first ask anyone, as
    // epoch milliseconds: the carrier asked first, and those detection and discovery point to,
    // once their failure's wait is over (the one asked first, while a provider serves the parcel,
    // once its own wait is too); each carrier recognition may ask once its probe's wait and its
    // failure's are; each provider but one waiting for a postcode the parcel lacks once its
    // failure's wait is. A carrier the parcel is not filed under also waits out its minimum
    // interval (askableAt). Zero when nothing is listed.
    const nextTurn = (): number => {
      const filed = state.confirmed_number === number && state.confirmed_carrier ? state.confirmed_carrier : declared;
      // As tryDirect: a carrier with an adapter, given the input it needs.
      const asks = (carrier: string) => (directCarrier(carrier) || (handedOver && carrier === declared))
        && (carrier === declared || (state.confirmed_carrier === carrier && state.confirmed_number === number)
          || !requiredRequirements(carrier, number).length);
      const turns = everyProvider.filter((source) => !awaitsInput(source) && !(source === 'Postal Ninja' && ninjaAfter.length))
        .map((source) => Math.max(millis(state.failures[source]?.retry_at), namingTurn()));
      const own = asks(filed) ? Math.max(millis(state.failures[filed]?.retry_at), state.preferred_provider && !servedBy ? millis(state.direct_retry_at) : 0,
        askableAt(filed)) : null;
      if (own !== null) turns.push(own);
      for (const carrier of [detected.confidence === 'high' ? detected.carrier : undefined, state.discovered_carrier]) {
        if (carrier && carrier !== filed && asks(carrier)) turns.push(Math.max(millis(state.failures[carrier]?.retry_at), askableAt(carrier)));
      }
      if (recognizes(filed)) {
        const ordering = recognitionOrder(ownBrand(filed));
        const asked = recognize ? recognitionCandidates(number, ordering) : [];
        const held = heldInside(asked);
        for (const candidate of [...asked, ...(this.options.recognizeBrowser ? recognitionCandidates(number, { ...ordering, phase: 'browser' }) : [])]) {
          if (held && lastResort(candidate)) continue;
          const { carrier } = candidate;
          turns.push(Math.max(probeTurn(carrier), millis(state.failures[carrier]?.retry_at), askableAt(carrier)));
        }
      }
      const earliest = turns.length ? Math.min(...turns) : 0;
      // A turn that comes shortly before the filed carrier's waits for it: the check it brings would ask another source
      // alone, and the carrier only a turn later (Postal Ninja's wait ended 51 s before DHL's, after DHL's outage).
      return own !== null && own > earliest && own - earliest <= OWN_TURN_GRACE_MS ? own : earliest;
    };
    // Reserve each source’s lookup budget plus transport allowance (UPU needs only 8s).
    // Start after direct attempts so a slow carrier cannot starve discovery.
    // The time held for the next providers is also what a wait for one another check holds may take. A provider asked
    // alone gets as much again for it: with its own call's time only, the check left without asking anyone. The call
    // itself never runs longer than its budget.
    let universalDeadline = performance.now()
      + sources.reduce((sum, source) => sum + universalSourceBudget(source) + 5_000, 0) * (sources.length === 1 ? 2 : 1);
    // A label without a local clock (asendia, unknown) defers to the carrier a
    // direct lookup confirmed for this same number.
    const zone = carrierZone(universalCarrier)
      ?? (state.confirmed_carrier && state.confirmed_number === universalNumber ? carrierZone(state.confirmed_carrier) : null);
    // The carrier that confirmed this same number (DPD for a parcel filed under
    // Asendia, which hands it on), else the filed one. Never one a provider
    // named: a hint must not echo a provider's answer.
    const askedCarrier = (state.confirmed_carrier && state.confirmed_number === universalNumber ? state.confirmed_carrier : null)
      ?? (universalCarrier === 'unknown' ? null : universalCarrier);
    // A provider's answer without the rows a carrier holds back: those it wrote ahead, and those not due yet
    // (`plannedClocks`), for a parcel of a carrier that enters scans at their planned time.
    const dueOnly = (result: CarrierResult) => {
      const planned = [declared, universalCarrier, metadata.active_tracking_carrier, askedCarrier, state.discovered_carrier]
        .some((carrier) => typeof carrier === 'string' && carrier !== 'unknown' && this.options.plannedScans?.(carrier) === true);
      return withoutWrittenAhead(result, [...heldBack(), ...(planned ? plannedClocks(result, now()) : [])]);
    };
    // A provider's finished journey with a carrier that refuses the number as one it does not issue, which names neither
    // the carrier the parcel is filed under nor a country that carrier or the reader's lookup is in, is a stranger's
    // parcel under a number like this one (a DHL eCommerce delivery in the US for a Mondial Relay number). A journey
    // still under way may be the leg before the filed carrier's (DPD Germany's before SEUR's), and a parcel filed under
    // no carrier, or under one the catalog places in no country, gives nothing to hold it against.
    const strangersHistory = async (result: CarrierResult): Promise<boolean> => {
      const named = typeof result.discovered_carrier === 'string' ? result.discovered_carrier : undefined;
      const filedIn = countriesOf(universalCarrier);
      if (!named || named === universalCarrier || !filedIn.length || !finished(result) || !this.options.refuses) return false;
      const hinted = countryHint ? [...filedIn, countryHint] : filedIn;
      const names = Array.isArray(result.reported_carriers) ? result.reported_carriers : [];
      if (names.some((name) => typeof name === 'string' && mayNameCarrier(name, universalCarrier, universalNumber))) return false;
      const travelsIn = [...countriesOf(named),
        ...(typeof result.destination_country === 'string' ? [result.destination_country.toUpperCase()] : [])];
      if (!travelsIn.length || travelsIn.some((country) => hinted.includes(country))) return false;
      return this.options.refuses(named, universalNumber);
    };
    const anotherParcels = (result: CarrierResult) =>
      foreignHistory(result, universalCarrier, parcel.created_at, universalNumber, parcel[STORED_EVENT_IDENTITIES])
      || (universalCarrier === 'unknown' && deliveredElsewhere(result, parcel.created_at, universalNumber, countryHint))
      || (universalNumber === number && finishedBeforeLabel(result, result.discovered_carrier));
    const attemptedUniversal = new Set<UniversalSource>();
    // Providers another check still held, or that had been sent their lookups for the hour, when this one had to move
    // on, and when they free up: no rest of theirs.
    const heldUntil = new Map<UniversalSource, number>();
    // Providers that answered without history for this number in this check.
    const answeredEmpty: UniversalSource[] = [];
    // Providers this check asked, and those it could not, as they rested or other checks held them.
    const contactedUniversal = new Set<UniversalSource>();
    const unavailable = new Set<UniversalSource>();
    // Of those resting, the one free first among those not asked about this new parcel yet. Not Postal Ninja, whose turn comes
    // after the others' and which rarely knows a number they don't.
    let restedFirst: { source: UniversalSource; until: number } | undefined;
    // Providers this check couldn't ask while their service paused: their cooldown, or their hourly lookups spent.
    const paused = new Set<UniversalSource>();
    const pausing = (source: UniversalSource) => paused.has(source)
      || (state.failures[source]?.kind === 'rate_limited' && millis(state.failures[source]?.retry_at) > now().getTime());
    // The carrier each provider asked names beside a history it could not date.
    const undatedCarriers = new Map<UniversalSource, string>();
    // Postal Ninja's ask under way beside 17TRACK's, until its turn or the end of the check takes its answer.
    let ninjaBeside: Promise<RoutedResult | null> | undefined;
    let seventeenOver = false;
    let served = false;
    // Both are asked in the first check of a parcel filed under no carrier when neither knows the number, as most new ones:
    // their lookups run at once. 17TRACK failing to answer then leaves Postal Ninja's answer too.
    const askNinjaBeside = () => {
      if (!this.options.besideAnswer || scheduled || !ninjaAfter.includes('17TRACK') || ordered.indexOf('Postal Ninja') < ordered.indexOf('17TRACK')
        || ninjaAfter.some((other) => other !== '17TRACK' && !answeredEmpty.includes(other) && !pausing(other))) return;
      ninjaBeside = universal('Postal Ninja', false, true);
      // Read at its turn or by `besideAnswer`: a failure before then is no unhandled one.
      ninjaBeside.catch(() => undefined);
    };
    // `patient`: asked for as long as the provider's patience, because others are left to ask and it reads on after
    // the call. `beside`: Postal Ninja's ask beside 17TRACK's, which leaves its turn as it was when it can't be made (a
    // rest, its hourly lookups, another check's call until 17TRACK's turn is over).
    const universal = async (source: UniversalSource, patient = false, beside = false): Promise<RoutedResult | null> => {
      signal?.throwIfAborted();
      if (late) return null;
      // Node's AbortSignal.timeout requires integer milliseconds.
      const remaining = Math.floor(universalDeadline - performance.now());
      if (attemptedUniversal.has(source) || remaining <= 5_000 || millis(state.failures[source]?.retry_at) > now().getTime()
        || (scheduled && awaitsInput(source)) || ((sparse || slowNaming) && attempts > 0) || namingRests) return null;
      if (source === 'Postal Ninja' && !beside && ninjaAfter.some((other) => !answeredEmpty.includes(other) && !pausing(other))) return null;
      if (besideLabel && attempts >= LABEL_ROUND.length) return null;
      attemptedUniversal.add(source);
      const prefetched = prefetchedUniversal.get(source) ?? this.options.takePrefetchedUniversal?.(source, universalNumber, providerPostcode);
      if (prefetched) {
        const result = dueOnly(normalizeCarrierResult(prefetched));
        if (result && usable(result) && !anotherParcels(result)
          && !await strangersHistory(result)) {
          delete state.failures[source];
          return { result: { ...result, tracking_provider: source }, sourceCarrierId: 'unknown', swissPostReady: null, handoffFallbackErrorType: null };
        }
      }
      // What a provider told the Add sheet, just above, is read all the same: it costs no lookup.
      if (labelSettled) return null;
      const reused = this.options.reusedUniversal?.(source, universalNumber, providerPostcode, zone, askedCarrier);
      const tracked = state.preferred_provider === source && state.preferred_number === universalNumber;
      const acquire = async () => {
        // An ask beside 17TRACK's leaves the lookups kept for those that have nobody else to ask.
        try { return await this.options.health.acquireTrackingProvider(source, scheduled || beside); }
        catch {
          report('health_store_unavailable', source, 'transport');
          if (!beside) state.failures[source] = { count: 0, kind: 'transport', retry_at: iso(now().getTime() + 15 * 60_000) };
          return null;
        }
      };
      let token: string | null = null;
      if (!reused) {
        const pause = this.options.wait ?? ((ms, abort) => sleep(ms, undefined, { signal: abort }));
        const since = performance.now();
        let waited = 0;
        // A wait is taken only when the call still keeps its full lookup budget after it.
        const needed = universalSourceBudget(source);
        const keepsBudget = (ms: number) =>
          universalDeadline - Math.max(performance.now(), since + waited) - Math.max(0, ms) - 5_000 >= needed;
        let lease = await acquire();
        for (let round = 0; lease && !lease.token && !lease.limited && millis(lease.retry_at); ) {
          const wait = millis(lease.retry_at) - now().getTime();
          if (lease.held) {
            // Another check calls the provider, or spaces it after its call: this one waits its turn, asking again
            // every 2 s while the other's lease runs, rather than record a rest the provider never gave.
            const step = wait > PACING_WAIT_MS ? HELD_POLL_MS : Math.max(250, wait);
            if (!keepsBudget(step)) break;
            if (waited === 0) report('provider_paced', source);
            await pause(step, signal);
            waited += step;
          } else {
            // Spacing after another check frees the provider within seconds: wait
            // when the call keeps its full lookup budget. A cooldown is not waited for.
            if (round >= PACING_ROUNDS || wait > PACING_WAIT_MS || !keepsBudget(wait)) break;
            report('provider_paced', source);
            await pause(Math.max(250, wait), signal);
            waited += Math.max(250, wait);
            round++;
          }
          if (beside && seventeenOver) break;
          lease = await acquire();
        }
        if (beside && !lease?.token) { attemptedUniversal.delete(source); return null; }
        if (!lease) return null; // Fail closed: do not flood upstreams when coordination is down.
        if (!lease.token && (lease.held || lease.limited)) {
          // Still another check's when the wait would cut into its budget, or sent its lookups for the hour
          // (providerPolicy.ts): the check moves on to the next provider, and this one keeps no rest.
          heldUntil.set(source, millis(lease.retry_at));
          unavailable.add(source);
          if (lease.limited) { paused.add(source); recordProviderLimited(source); }
          report(lease.limited ? 'provider_limited' : 'provider_held', source); return null;
        }
        if (!lease.token) {
          unavailable.add(source);
          if (firstAsk && !state.failures[source] && source !== 'Postal Ninja' && !(restedFirst && restedFirst.until <= millis(lease.retry_at))) {
            restedFirst = { source, until: millis(lease.retry_at) };
          }
          state.failures[source] = { count: state.failures[source]?.count ?? 0, kind: 'rate_limited', retry_at: lease.retry_at };
          report('provider_cooldown', source); return null;
        }
        token = lease.token;
      }
      attempts++;
      contactedUniversal.add(source);
      if (restEnds && source === state.first_refused?.carrier) restAsks++;
      if (nameless && !reused) state.naming_asked_at = iso(now().getTime());
      if (source === '17TRACK' && !reused) askNinjaBeside();
      const before = performance.now();
      let kind: RoutingFailureKind | null = null;
      let retryAfterMs = 0;
      let answered = false;
      // The number is behind a block the provider is still found in: this parcel waits, the provider does not rest.
      let behindBlock = false;
      // Left while it reads the carriers for the number: neither an answer nor a failure.
      let left = false;
      // Still fetching the carrier's history for the number when the call ended (17TRACK's code 100, Track718's
      // unfinished Juxi read): the parcel waits as after a failure, the provider does not rest. Counted as its failure,
      // the pending lookups of three carriers whose own tracking was down rested 17TRACK an hour at a time, for every parcel.
      let pending = false;
      try {
        const answer = await (reused ?? this.options.universal(source, universalNumber,
          Math.max(1, Math.min(patient ? universalSourcePatience(source) : universalSourceBudget(source),
            Math.floor(universalDeadline - performance.now()) - 5_000)), providerPostcode, zone, askedCarrier));
        answered = true;
        const result = dueOnly(normalizeCarrierResult(answer));
        if (!result) throw new NoHistoryError(source, `${source} relays only rows the carrier holds back or not due yet`);
        if (!usable(result)) throw new TypeError('No usable universal progress');
        // An answer about another parcel is recorded as one without history: the provider does not know this one.
        if (anotherParcels(result)) {
          report('foreign_history_rejected', source);
          markLookup(source, 'older_parcel');
          throw new NoHistoryError(source, `${source} returned an older parcel for this number`);
        }
        if (await strangersHistory(result)) {
          report('foreign_history_rejected', source, 'refused_number');
          markLookup(source, 'set_aside_refused_number');
          throw new NoHistoryError(source, `${source} returned a parcel of a carrier that refuses this number`);
        }
        const previousFailure = state.failures[source];
        if (previousFailure) report('provider_recovered', source);
        delete state.failures[source];
        return { result: { ...result, tracking_provider: source }, sourceCarrierId: 'unknown', swissPostReady: null, handoffFallbackErrorType: null };
      } catch (caught) {
        // A provider that refuses this server is asked less for a while (providerPolicy.ts).
        if (token !== null) providerRefused(source, caught);
        pending = carrierErrorReason(caught) === 'lookup_pending';
        // The provider reads the carriers on after the call (Ordertracker) and has its answer for the next check: it
        // keeps no failure and no rest.
        const readsFor = stillReadingMs(caught);
        if (readsFor !== undefined) {
          left = true;
          report('provider_reading', source);
          heldUntil.set(source, now().getTime() + readsFor);
          return null;
        }
        // The provider this number was tracked through finds no history for it. With another number
        // it tracked soon after, it refuses this server whatever it is asked (providerRefusals.ts):
        // it rests as on a rate limit, and the answer is no lack of history for this parcel. Nor is it
        // for a number behind that block, which this parcel alone waits out. An answer with a reason
        // (a timeline written ahead, a shipment listed without a scan) or a "not found" is about the
        // number: it read what it holds for it.
        const refusal = token !== null && !answered && tracked
          && caught instanceof NoHistoryError && !carrierErrorReason(caught)
          ? this.options.refusals?.refused(source, universalNumber, now().getTime()) : undefined;
        if (refusal === 'blocked' || refusal === 'still_blocked') {
          report('provider_blocked', source, 'rate_limited', caught);
          recordProviderRefused(source, 'blocked');
          // Only a block still in place after its pause is raised. A first one finds a number the provider tracked, so
          // the parcel keeps that answer, and its next check, after the pause, raises the block if it lasts.
          if (refusal === 'still_blocked') raiseBlock(source, caught);
        }
        behindBlock = refusal === 'behind';
        const error = refusal
          ? new RateLimitedError(source, BLOCK_PAUSE_MS, refusal === 'behind' ? `${source} still finds no history for a number behind its block`
            : `${source} finds no history for numbers it tracked`, { reason: 'refuses_tracked_numbers', cause: caught })
          : !inputPlausible && carrierErrorKind(caught) === 'input_required'
            ? new NoHistoryError(source, `${source} asked for a postcode for a number that no carrier issues`, { cause: caught }) : caught;
        const { failures: { [source]: earlier }, provider_input_needed: askedFor } = state;
        const failure = fail(source, error, true);
        kind = failure.kind;
        // The check is over, served by another source: its answer carries the state, which this failure leaves as it was.
        if (beside && served) {
          if (earlier) state.failures[source] = earlier; else delete state.failures[source];
          if (askedFor) state.provider_input_needed = askedFor; else delete state.provider_input_needed;
        }
        const undated = undatedHistoryCarrier(caught);
        if (undated) undatedCarriers.set(source, undated);
        if (kind === 'not_found' || kind === 'no_history') answeredEmpty.push(source);
        // The provider rests as long as its own answer (or its block's pause) says, not as long as this parcel waits
        // for it: a parcel's wait doubles with its own failures, up to 6 h.
        retryAfterMs = routingFailure(error).retryAfterMs;
        if (kind === 'rate_limited' && recent() && !localDirectFallback && !partialDirect && !(beside && served)) {
          state.next_check_at = iso(Math.min(millis(failure.retry_at), millis(state.last_success_at) + FRESHNESS_WINDOW_MS));
          defer(false);
        }
        return null;
      } finally {
        // A reused answer was counted, and its lease released, by the check that asked.
        if (token) {
          if ((providerInput || answeredInField) && !left) {
            // Every provider receives the postcode; supported sources can submit it.
            const step = kind === null ? 'history' : kind === 'input_required' ? 'still_required'
              : kind === 'not_found' || kind === 'no_history' ? 'no_history' : 'failed';
            recordProviderInput(source, step);
            report('provider_input_lookup', source, step);
          }
          // An answer about this number, a refusal included, ends the provider's run of failures, like not-found. A number
          // behind its block, or one it is still reading or fetching, is no answer: it keeps that run as it is.
          const end = behindBlock || left || pending ? 'unanswered'
            : kind === 'no_history' || kind === 'input_required' || kind === 'invalid_input' ? 'not_found' : kind;
          try { await this.options.health.finishTrackingProvider(source, token, end, retryAfterMs, performance.now() - before); }
          catch { report('health_store_unavailable', source, 'transport'); }
        }
      }
    };

    // A provider that could not date a number's scans still says who carries it: that carrier is asked for a parcel
    // filed under none, as after an answer that names it, before the next providers are, whose time its lookup does not
    // take. Its name is kept only with an answer of its own (on local clocks, set aside): a number the carrier does not know
    // is still one nobody has answered for, and is asked of it again within hours, not after the day a carrier waits
    // whose provider tracks the parcel.
    const askUndated = async (source: UniversalSource): Promise<RoutedResult | null> => {
      const carrier = undatedCarriers.get(source);
      undatedCarriers.delete(source);
      if (!carrier || declared !== 'unknown' || universalNumber !== number || metadata.original_carrier || !directCarrier(carrier)
        || carrier === state.confirmed_carrier || attemptedDirect.has(carrier) || await this.options.refuses?.(carrier, number)) return null;
      const before = performance.now();
      report('direct_carrier_discovered', carrier);
      const direct = await tryDirect(carrier, true, undefined, false, undefined, anotherParcels).catch((error: unknown) => {
        if (!(error instanceof RoutingDeferred)) throw error;
        return null;
      });
      if (direct || state.set_aside?.[carrier]) state.discovered_carrier = carrier;
      if (direct) return persistResult(direct, carrier);
      universalDeadline += performance.now() - before;
      return null;
    };

    // A label-only answer must not stop discovery or displace a source that
    // supplied progress. Keep it only if no eligible provider has progress.
    const needsProgress = PROGRESS_STAGES.has(rereadStage(parcel));
    let thinAnswer: { value: RoutedResult; source: UniversalSource } | undefined;
    let selected: { value: RoutedResult; source: UniversalSource } | undefined;
    // The most scans a provider held beside the carrier's partial answer or label.
    let fullest = 0;
    for (const [index, source] of ordered.entries()) {
      // A check someone waits for leaves a provider that reads on after its call (Ordertracker) once its patience is
      // over, and asks the providers after it.
      const ask = () => universal(source, !scheduled && index < ordered.length - 1).finally(() => { seventeenOver ||= source === '17TRACK'; });
      const beside = source === 'Postal Ninja' ? ninjaBeside : undefined;
      if (beside) ninjaBeside = undefined;
      const value = await (beside ? beside.then((answer) => answer ?? ask()) : ask()).catch((error: unknown) => {
        // A later cooldown cannot erase an answer already available to preserve.
        if (thinAnswer && error instanceof RoutingDeferred) return null;
        throw error;
      });
      if (!value) {
        const own = await askUndated(source);
        if (own) { served = true; return own; }
        continue;
      }
      // A newly preferred fallback must not hide progress already held by another source.
      if (source === 'Track123' && latest(value) < millis(state.last_event_at)) continue;
      // The carrier's partial answer stands unless this history is fuller and not behind it.
      if (partialDirect) {
        const filled = fillPartialAnswer(declared, number, partialDirect.value.result, value.result);
        if (!filled) continue;
        value.result = filled;
        fullest = Math.max(fullest, scanCount(filled));
      }
      // Beside the carrier's label, only progress serves the parcel.
      if ((needsProgress || partialDirect?.label) && !hasRoutingProgress(value.result)) {
        if (!partialDirect) thinAnswer ??= { value, source };
        continue;
      }
      selected = { value, source };
      break;
    }
    // What Postal Ninja still finds comes after this check's answer, which waits for nothing.
    served = selected !== undefined;
    if (selected && ninjaBeside) this.options.besideAnswer?.(ninjaBeside);
    const withoutProgress = !selected && Boolean(thinAnswer);
    selected ??= thinAnswer;
    if (selected) {
      let { value } = selected;
      const { source } = selected;
      let chosen = source;
      // Scheduled-only shadow check. Keep affinity unless the alternative has
      // strictly newer progress; never merge contradictory provider summaries.
      if (!withoutProgress && scheduled && source !== priority && preferred === source && now().getTime() - millis(state.last_probe_at) >= DAY && attempts < 2) {
        // Only providers with at least as full a history for the carrier are worth the comparison.
        const alternatives = richerSources.filter((item) => item !== source && plan.rank(item) <= plan.rank(source));
        const alternative = alternatives[state.probe_cursor % alternatives.length];
        state.probe_cursor++;
        state.last_probe_at = now().toISOString();
        let probe = alternative ? await universal(alternative).catch((error: unknown) => {
          if (!(error instanceof RoutingDeferred)) throw error;
          return null;
        }) : null;
        if (probe && partialDirect) {
          const filled = fillPartialAnswer(declared, number, partialDirect.value.result, probe.result);
          probe = filled ? { ...probe, result: filled } : null;
        }
        if (probe && (!hasRoutingProgress(value.result) || hasRoutingProgress(probe.result)) && latest(probe) > latest(value) && latest(probe) >= millis(state.last_event_at)
          && !['delivered', 'returned'].includes(String(resultStage(value.result)))) {
          value = probe; chosen = alternative;
          report('fresher_provider_found', chosen);
        }
      }
      if (!withoutProgress && preferred !== chosen) report('provider_selected', chosen);
      // Evidence to refresh the coverage comparison: a provider it found empty for
      // the carrier has this parcel, or one it found with history does not.
      // UPU is ordered by its role, not by evidence.
      if (plan.carrier) {
        if (chosen !== 'UPU' && plan.tier(chosen) === 'empty') report('coverage_contradicted', chosen, 'history');
        for (const source of answeredEmpty) {
          if (source !== 'UPU' && ['full', 'partial'].includes(plan.tier(source))) report('coverage_contradicted', source, 'no_history');
        }
      }
      if (!withoutProgress && !directCarrier(declared) && declared !== 'unknown' && declared !== 'intl-post' && !preferred) opportunity(declared);
      state.preferred_provider = withoutProgress || chosen === 'UPU' ? preferred : chosen;
      state.preferred_number = state.preferred_provider ? universalNumber : undefined;
      // A provider naming only a brand (GLS) names the network of it the parcel's country
      // settled recognition on, which knows the number.
      if (homeNetwork && !withoutProgress && typeof value.result.discovered_carrier !== 'string'
        && namesBrandOf(value.result, homeNetwork)) value = { ...value, result: { ...value.result, discovered_carrier: homeNetwork } };
      // A carrier whose adapter refuses the number as one it does not issue is no
      // hint: asked, it would only refuse again. The check sends nothing. Nor is a guess.
      const refused = typeof value.result.discovered_carrier === 'string'
        && ((guesses.includes(value.result.discovered_carrier) && value.result.discovered_carrier !== declared)
          || await this.options.refuses?.(value.result.discovered_carrier, universalNumber));
      if (refused && state.discovered_carrier === value.result.discovered_carrier) delete state.discovered_carrier;
      if (typeof value.result.discovered_carrier === 'string' && !refused) {
        state.discovered_carrier = value.result.discovered_carrier;
        if (directCarrier(state.discovered_carrier) && state.discovered_carrier !== state.confirmed_carrier) {
          state.direct_retry_at = now().toISOString();
          report('direct_carrier_discovered', state.discovered_carrier);
        } else if (!withoutProgress && !directCarrier(state.discovered_carrier)) opportunity(state.discovered_carrier);
      }
      // Confirm a newly reported carrier immediately. Preserve universal data if
      // confirmation fails, needs credentials, or only returned older history.
      if (!prefetchedUniversal.has(chosen) && state.discovered_carrier && universalNumber === number && !metadata.original_carrier) {
        const watermark = state.last_event_at;
        // Progress the parcel hasn't had yet: a carrier that said "not found"
        // may know the parcel now, so it is asked without waiting its turn.
        const missed = state.failures[state.discovered_carrier];
        const overtaken = missed?.kind === 'not_found' && !attemptedDirect.has(state.discovered_carrier) && latest(value) > millis(watermark);
        if (overtaken) missed.retry_at = now().toISOString();
        // Otherwise the carrier already confirmed for the number keeps its own
        // retry time, as when the check starts.
        const later = !overtaken && state.discovered_carrier === state.confirmed_carrier && state.confirmed_number === number
          && millis(state.direct_retry_at) > now().getTime();
        state.last_event_at = withoutProgress ? watermark : iso(Math.max(millis(watermark), latest(value)));
        const direct = later ? null : await tryDirect(state.discovered_carrier, state.discovered_carrier !== declared,
          resultStage(value.result) ?? undefined, false, value.result).catch((error: unknown) => {
          if (!(error instanceof RoutingDeferred)) throw error;
          return null;
        });
        state.last_event_at = watermark;
        if (direct) return persistResult(direct, state.discovered_carrier);
        // The provider's copies of rows the carrier holds back are no scans.
        const scans = dueOnly(value.result);
        if (!scans) return defer();
        value = { ...value, result: scans };
      }
      if (Array.isArray(value.result.reported_carriers)) {
        const seen = Array.isArray(state.reported_carriers_seen) ? state.reported_carriers_seen : [];
        for (const name of value.result.reported_carriers) {
          // A catalog carrier is no discovery, even as one leg of a handoff or with a country.
          // Nor is the postal union's feed, which names no carrier, or a shipping platform.
          if (typeof name === 'string' && !value.result.discovered_carrier && !seen.includes(name)
            && !isKnownCarrierName(name) && !isCarrierFeedName(name) && !isShippingPlatformName(name)) {
            report('carrier_coverage_discovered', name);
          }
        }
        state.reported_carriers_seen = [...new Set([...seen, ...value.result.reported_carriers])].slice(-20);
      }
      const own = hasRoutingProgress(value.result) ? undefined : ownLocalAnswer() ?? dayAnswer() ?? labelAnswer(value.result);
      if (own) return own;
      // A provider holding just the carrier's scans, which only guesses the clock of those the
      // carrier dates by their day alone, adds nothing: a midnight it gives one can even put it
      // before the scan the carrier lists first. The carrier's answer serves the parcel, its scans
      // in the carrier's order, and the carrier stays first on every check.
      if (localDirectFallback && !withoutProgress && universalNumber === number
        && guessesDayClocks(localDirectFallback.carrier, localDirectFallback.value.result, value.result)) {
        state.provider_copy = { carrier: localDirectFallback.carrier, number, ...localAnswer(localDirectFallback.value.result),
          provider: chosen, checked_at: now().toISOString(), kept: true };
        state.direct_retry_at = undefined;
        delete state.partial_checked_at;
        delete state.label_rounds;
        state.last_probe_at ??= now().toISOString();
        state.discovery_cursor = 0;
        return persistResult(localDirectFallback.value, localDirectFallback.carrier);
      }
      // The carrier's own answer had no current instant, so this provider dates the
      // timeline. A provider holding just the carrier's scans and stage adds
      // nothing else: the carrier stays first on every check and shows when there
      // is something new to date. Otherwise ask the carrier again in 6 h. A retry
      // time left over from an earlier failure has expired and would otherwise
      // keep it due on every check.
      // A carrier that answered only in part stays first on every check.
      const answer = localDirectFallback && !withoutProgress && universalNumber === number
        ? localAnswer(localDirectFallback.value.result) : undefined;
      // A pending answer is left out: it would replace the provider's pending summary.
      const copied = Boolean(answer && answer.stage !== 'pending' && answer.scans === (value.result.events?.length ?? 0)
        && answer.stage === resultStage(value.result));
      // The same copy on a scheduled check: the parcel did not keep that
      // provider's history, so the carrier waits its 6 h as for any other answer.
      const again = copied && scheduled && unchanged;
      if (localDirectFallback && answer && copied && !again) {
        state.provider_copy = { carrier: localDirectFallback.carrier, number, ...answer, provider: chosen, checked_at: now().toISOString() };
      } else if (!copied) delete state.provider_copy;
      // Neither the carrier's answer nor this provider's shows the parcel moving: the carrier
      // stays first on every check, so its first scan serves the parcel without waiting 6 h
      // behind the provider's pending summary.
      const unmoved = localDirectFallback && !hasRoutingProgress(localDirectFallback.value.result) && !hasRoutingProgress(value.result);
      // A carrier whose lookup opens a browser gives its status alone, without scans, when the
      // browser step fails (DHL Poland's history page): it stays first on every check, as for a
      // partial answer, so the next check that gets its history serves it. One failure costs 6 h otherwise.
      const summary = localDirectFallback?.value.result.summary_only === true && opensBrowser(localDirectFallback.carrier);
      if (partialDirect || summary || (copied && !again) || unmoved) state.direct_retry_at = undefined;
      else if (localDirectFallback || !state.direct_retry_at) state.direct_retry_at = iso(now().getTime() + 6 * HOUR);
      // A history served beside the carrier's partial answer or label is a round too: one that brings nothing new, the
      // carrier's answer and the providers' history as they were, makes the next wait (partialSpacing), while the
      // parcel keeps that history.
      if (partialDirect && !withoutProgress && universalNumber === number) {
        state.partial_checked_at = now().toISOString();
        state.label_rounds = labelRound(state.label_rounds, scanCount(partialDirect.value.result), fullest,
          partialDirect.label ? undefined : partialMark(partialDirect.value.result), chosen);
      } else {
        delete state.partial_checked_at;
        delete state.label_rounds;
      }
      state.last_probe_at ??= now().toISOString();
      state.discovery_cursor = 0;
      // The carrier answered too: only its clock, a partial answer or its label alone sent the result elsewhere, so links stay with it.
      // Its label alone says so, as the provider's history keeps no row of it (the gaps view reads it). The recipient it
      // names stays too, and the partner that delivers.
      const beside = localDirectFallback ?? partialDirect;
      if (beside) {
        value.result = { ...value.result, ...(universalNumber === number
          ? { ...recipientTold(beside.value.result, value.result), ...partnerTold(beside.value.result, value.result) } : {}),
          carrier_answered: true, ...(partialDirect?.label && !localDirectFallback ? { carrier_label_alone: true } : {}) };
      }
      // A delivery only the provider shows, which the carrier's own answer disputes, goes (disputedDelivery.ts).
      const undisputed = localDirectFallback && universalNumber === number ? withoutDisputedDelivery(
        value.result, value.sourceCarrierId, localDirectFallback.carrier, localDirectFallback.value.result) : null;
      if (undisputed) {
        value = { ...value, result: undisputed };
        report('delivery_disputed', chosen);
      }
      delete state.partial_history;
      delete state.quiet_history;
      const partialAnswer = partialDirect ?? localDirectFallback;
      const fingerprint = partialAnswer && universalNumber === number ? partialHistoryKey(partialAnswer.value) : undefined;
      if (fingerprint && partialAnswer && !withoutProgress && !undisputed
        && resultStage(partialAnswer.value.result) === resultStage(value.result)
        && fillPartialAnswer(declared, number, partialAnswer.value.result, value.result)) {
        state.partial_history = { fingerprint, provider: chosen, checked_at: now().toISOString() };
        state.direct_retry_at = undefined;
      }
      // The provider names the carrier that delivers a parcel filed under one with no adapter of its
      // own (DPD Poland's number for a Z-Leading parcel), or the destination of a postal item, whose post
      // delivers it, whether the item is filed under no post (intl-post) or under a post with no adapter
      // (Georgian Post), as a carrier's own answer does: that carrier is asked, at the gaps of a carrier's
      // named partner, and answers for the parcel once its own scans confirm it. So is the partner of a parcel
      // filed under a carrier whose adapter does not know the number (a Super Parcel number Spee-Dee's shape
      // takes), while that carrier waits out its "not found": unless this check asked it with a partner already
      // on record, which its own lookup asked.
      const unknownToFiled = directCarrier(declared) && state.failures[declared]?.kind === 'not_found' && !state.failures[declared]?.passing
        && (!attemptedDirect.has(declared) || !deliveryHandoff(declared, number, metadata as CarrierResult, countryHint));
      const partner = this.options.handoff && (!directCarrier(declared) || unknownToFiled) && declared !== 'unknown'
        && !metadata.original_carrier && universalNumber === number && !withoutProgress
        ? deliveryHandoff(declared, number, value.result) : null;
      if (partner?.basis === 'partner' || partner?.basis === 'destination') {
        const handed = await this.options.handoff!(parcel, declared, { ...value.result }).catch((error: unknown) => {
          signal?.throwIfAborted();
          report('provider_failed', partner.carrier, routingFailure(error).kind, error);
          return null;
        });
        if (handed && handed.sourceCarrierId !== declared) {
          state.direct_retry_at = undefined;
          return persistResult(handed, declared);
        }
      }
      // Served beside the carrier's own answer once nothing has moved for a day: checks that ask the carrier first keep
      // this history while its answer stays the same (QUIET_HOLD). A carrier on local clocks keeps its 6 h wait.
      const newestScan = Math.min(now().getTime(), Math.max(millis(state.last_event_at), latest(value)));
      if (partialAnswer && !state.partial_history && universalNumber === number && !withoutProgress && !undisputed
        && newestScan > 0 && now().getTime() - newestScan >= QUIET_AFTER) {
        state.quiet_history = { fingerprint: answerKey(partialAnswer.value), provider: chosen, checked_at: now().toISOString() };
      }
      return persistResult(value, chosen, withoutProgress);
    }
    if (partialDirect) {
      // A round beside the label that the provider serving the parcel sat out (its cooldown, a failure on the way) says
      // nothing of its progress: it is not counted, and the providers are asked again once that provider is free.
      const missed = !preferred || !partialDirect.label ? 0 : Math.max(heldUntil.get(preferred) ?? 0,
        SERVICE_FAILURES.includes(String(state.failures[preferred]?.kind)) ? millis(state.failures[preferred]?.retry_at) : 0);
      if (missed > now().getTime()) {
        state.partial_checked_at = iso(Math.min(now().getTime(), missed - labelSpacing(state.label_rounds, scanCount(partialDirect.value.result))));
      } else {
        state.partial_checked_at = now().toISOString();
        state.label_rounds = labelRound(state.label_rounds, scanCount(partialDirect.value.result), fullest,
          partialDirect.label ? undefined : partialMark(partialDirect.value.result));
      }
      return persistResult(partialDirect.value, partialDirect.carrier);
    }
    if (localDirectFallback) return keepLocal(localDirectFallback);
    const own = ownLocalAnswer() ?? dayAnswer() ?? labelAnswer();
    if (own) return own;
    // The carrier confirmed for an unknown parcel's number answered not found or without history,
    // and no other source answered: the confirmation goes, as when the sync leaves the parcel
    // unknown, so the next check routes it afresh (recognition, a provider naming its carrier). A
    // passing failure of that carrier says nothing about the number and keeps it. So does a parcel
    // filed under the carrier, which is asked first anyway: there the confirmation keeps a brief
    // "not found" from sending the parcel to other carriers.
    if (declared === 'unknown' && state.confirmed_carrier && state.confirmed_number === number
      && emptyDirect.has(state.confirmed_carrier)) clearConfirmation(state);
    // A check that left the providers to the next third day keeps the cursor: the next provider asked is the next in turn.
    if (!namingRests) {
      state.discovery_cursor = (offset + Math.max(1, [...attemptedUniversal].filter((source) => rotation.includes(source)).length))
        % Math.max(1, rotation.length);
    }
    // Nobody had the parcel: a carrier recognition asked that failed in passing gets its turn as the parcel's own does below.
    const lost = [...askedProbes].flatMap(([carrier, wait]) => wait === undefined ? [] : [carrier]);
    for (const carrier of lost) {
      state.candidate_probes![carrier] = { ...state.candidate_probes![carrier]!, count: 1, retry_at: iso(now().getTime() + askedProbes.get(carrier)!) };
    }
    const deadlines = [...Object.entries(state.failures).filter(([provider]) => !awaitsInput(provider))
      .map(([, failure]) => millis(failure.retry_at)), ...heldUntil.values()].filter((time) => time > now().getTime());
    state.next_check_at = iso(Math.max(now().getTime() + 15 * 60_000, Math.min(...deadlines, now().getTime() + HOUR)));
    // The parcel's own carrier, paced while the providers were asked, is asked again once it frees up.
    if (pacedUntil) state.next_check_at = iso(Math.min(millis(state.next_check_at), pacedUntil));
    // Each source a scheduled check may ask still waits its turn at the next check: scheduled
    // checks wait for the earliest, a day at most, rather than ask nobody hourly until then.
    const turn = nextTurn();
    if (turn > millis(state.next_check_at)) state.quiet_until = iso(Math.min(turn, now().getTime() + DAY));
    // The parcel's own carrier refused its first ask with a 429: it is asked again once its wait is over, an hour at
    // most (`first_refused`). Asked again, it settles that whatever it says; a check made sooner, which its wait or its
    // pacing left without it, keeps the turn.
    const contacted = attemptedDirect.has(primary) && !pacedDirect.has(primary);
    const failed = state.failures[primary];
    const limited = failed?.kind === 'rate_limited';
    const named = namedWaits.get(primary) ?? 0;
    // Its first ask met its site unreachable or a bot check, which come and go, and nobody else had the parcel: it is
    // asked again after each of FIRST_RETRIES_MS, or the wait it named, while it keeps failing so, rather than at the
    // parcel's next check, hours later where its interval is long. These asks count as one for its failure's later waits.
    // A refusal that waits an hour (a 403) is none of these, nor is one of a carrier that refuses as a rule or is resting.
    const again = (firstAsk || state.first_refused?.no_answer) && contacted && failed !== undefined && PASSING_FAILURES.includes(failed.kind)
      && millis(failed.retry_at) - now().getTime() <= Math.max(15 * 60_000 * 2 ** (failed.count - 1), named) ? firstRetry(primary, named) : undefined;
    if (failed && again !== undefined) Object.assign(failed, { count: 1, retry_at: iso(now().getTime() + again) });
    // Of several carriers recognition asked that failed so, the one waited for since an earlier check comes first.
    const waited = state.first_refused?.due && !state.first_refused.rested ? state.first_refused.carrier : undefined;
    const missing = again !== undefined ? primary : lost.find((carrier) => carrier === waited) ?? lost[0];
    const turnOf = (carrier: string) => Math.max(millis(state.quiet_until),
      millis((carrier === primary ? failed : state.candidate_probes?.[carrier])?.retry_at));
    if (missing !== undefined) {
      state.first_refused = { carrier: missing, due: true, no_answer: true, ...(repeats ? { asks: repeats } : {}) };
      state.next_check_at = iso(turnOf(missing));
      if (firstAsk) recordFirstRefusal(missing, 'no_answer', 'due');
    } else if (waited !== undefined && (contacted || askedProbes.has(waited))) {
      settleFirstRefusal(limited ? 'refused' : state.candidate_probes?.[waited]?.unanswered
        || SERVICE_FAILURES.includes(String(failed?.kind)) ? 'failed' : 'no_scans');
    } else if (waited !== undefined || (limited && firstAsk && contacted)) {
      const free = Math.max(state.first_refused?.no_answer ? 0 : millis(state.next_check_at), turnOf(waited ?? primary));
      if (free > now().getTime() && free - now().getTime() <= HOUR) {
        state.next_check_at = iso(free);
        if (firstAsk) {
          state.first_refused = { carrier: primary, due: true };
          recordFirstRefusal(primary, 'rate_limit', 'due');
        }
      }
    }
    // A provider that rested through a new parcel's first check is asked as its rest ends, once: another parcel's failed
    // read rests 17TRACK for a minute or a few, and this one's next check comes an hour later, or six. Found resting
    // again, or held by other checks, it keeps the turn for FIRST_REST_CHECKS; a rest over an hour ends it. A source free
    // before it is not kept waiting, and a parcel whose own carrier was paced is checked again soon in any case.
    const rested = state.first_refused?.due && state.first_refused.rested ? state.first_refused.carrier as UniversalSource
      : state.first_refused || pacedUntil ? undefined : restedFirst?.source;
    if (rested) {
      const waits = Math.max(millis(state.failures[rested]?.retry_at), heldUntil.get(rested) ?? 0);
      const free = Math.max(waits, now().getTime() + FIRST_REST_MARGIN_MS);
      const asks = (state.first_refused?.asks ?? 0) + (restEnds ? 1 : 0);
      if (contactedUniversal.has(rested)) {
        settleFirstRefusal(['not_found', 'no_history'].includes(String(state.failures[rested]?.kind)) ? 'no_scans' : 'failed');
      } else if (asks >= FIRST_REST_CHECKS || free - now().getTime() > HOUR || !(waits > now().getTime() || unavailable.has(rested))) {
        settleFirstRefusal('failed');
      } else {
        if (!state.first_refused) recordFirstRefusal(rested, 'rested', 'due');
        state.first_refused = { carrier: rested, due: true, rested: true, ...(asks ? { asks } : {}) };
        state.next_check_at = iso(Math.min(free, millis(state.next_check_at)));
      }
    }
    report(namingRests ? 'naming_spaced' : 'all_providers_unavailable', preferred ?? 'none');
    return defer();
  }
}
