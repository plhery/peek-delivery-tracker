import 'server-only';
import { answeredWithoutNews, CARRIER_DROPS_AFTER_MS, carrierErrorReason, deferredTrackingFailure, NO_NEW_SCANS, PLACEHOLDER_NUMBER, selfPacedRefusal, trackingFailureCode, WITHHELD_REASON } from './trackingFailure';
import { NUMBER_UNKNOWN, REFUSED_NUMBER, stoppedWaiting, TRACKING_WITHHELD } from '../lib/messages';
import { CarrierError, carrierErrorKind, classifyStage, IndeterminateError, inferStage, stageSource, resultStage, resultHasUpdate, CARRIER_DEFINITIONS, type CarrierId } from 'universal-parcel-scraper';
export { classifyStage, inferStage, stageSource, resultStage, resultHasUpdate } from 'universal-parcel-scraper';
import { AMAZON_HISTORY_EXPIRED, requiresAmazonAccount } from '../lib/amazon';
import { normalizeTrackingNumber, postcodeInputs } from '../lib/carriers';
import { isLocale } from '../lib/locale';
import { carrierAdapter } from './carriers';
import { currentScan, laterAtOneInstant, MOVED_AFTER_DELIVERY_MS, stepRank, type InstantScan } from '../lib/stages';

import { createHash, randomUUID } from 'node:crypto';
import { DateTime } from 'luxon';
import { STAGES } from '../generated/apiContract';
import { normalizeCarrierResult, type CarrierResult } from 'universal-parcel-scraper';
import { deliveryHandoff, hasDirectHandoffAdapter, noHistoryHandoff, type DeliveryHandoff } from 'universal-parcel-scraper';
import { detectCarrierMatch } from 'universal-parcel-scraper';
import {
  activeRequirements,
  AUTOMATIC_CARRIER_IDS,
  parcelPhoneDigits,
  supportsSwissPostHandoff,
} from './carriers';
import type { AdapterRegistry, Recognition, TrackingContext } from 'universal-parcel-scraper/node';
import { trackCarrier } from 'universal-parcel-scraper/node';
import { airportTimeZone, carrierHomeZone, dateLocalClocks, locatePlace, placeTimeZone } from 'universal-parcel-scraper/places';
import type { StepRecord, StepRecorder } from 'universal-parcel-scraper/node';
import { createAdapterRegistry, hostAdapterEnvironment } from './adapterRegistry';
import { amazonAccountMessage } from './amazonGuide';
import { normalizedLookupCountry } from './lookupCountry';
import { preflightInputNeeded, takePreflightHistory, takePreflightMiss } from './trackingPreflight';
import { loadProviderCoverage, observedCoverage } from './providerCoverage';
import { providerRefusals } from './providerRefusals';
import { refusesNumber } from './numberRefusal';
import { recognizeBrowser, takeBrowserHistory } from './browserRecognition';
import { requireRoyalBrowser, royalBrowserAllowed, usesRoyalBrowser, withRoyalBrowserAdmission } from './royalBrowserAdmission';
import { carrierLimits } from './carrierLimits';
import { carrierUnavailable } from './carrierOutages';
import { parcelLink } from './carrierLink';
import { carrierRests } from './carrierRests';
import { pacedTurns } from './pacedTurns';
import { hostStepRecorder, watchingSteps, withHeldLookups } from './stepRecorder';
import { recordAccountPostcodeGiven, recordChecksStopped, recordEarlyAnswer, recordEmailDoubtfulParcel, recordHandoverOriginFinal, recordScheduledBacklog, recordScheduledHeldBack, recordScheduledRunGaveWay, recordSilentPartnerAsk, recordStatusMapping, withLookupPurpose } from './metrics';
import { SHOWS_EARLY_ANSWER, earlyOutcome, type EarlyAnswer } from './earlyAnswer';
import { firstAnswer } from './firstAnswer';
import { takePreflightRecognition } from './preflightRecognition';
import {
  captureOperationalError,
  errorType,
  logOperationalEvent,
  reportRoutingEvent,
  shouldReportRepeatedFailure,
} from './observability';
import type { DeliveryEmailService } from './email/deliveryEmails';
import { PushDispatchError, type CompositePushNotificationService, type PushChannel, type PushSummary } from './push';
import { LIST_REFRESH_PRIORITY, READER_SYNC_REASONS, REDETECTION_PAGE, SCHEDULED_SYNC_PRIORITY, STORED_EVENT_IDENTITIES, SupabaseError, SyncJobLeaseLost, type SupabaseServiceClient, type Waiting } from './supabase';
import { askedProviders, providerAllowed } from './providerPolicy';
import { personalIdNumber } from './cpfNumbers';
import { CheckHolds, type CheckHold } from './checkHolds';
import { clockDay, datedObservations, dayScanFirstRead, newestScanDay, filledPlaceholders, handedOverTwins, heldPastFirstStored, misdatedCopies, barePlacedRows, placelessScans, placesNewestScanOnly, providerEventId, requalifiedPlaces, restatedIdentities, restatedMinutes, retimedScans, rewordedScans, rezonedScans, sameDayScans, sameInstantIdentities, scanDay, sharedNetworkCopies, sharedScans, type SharedScans, storedTwins, strippedMarkup, relayedScans, supersededSnapshots, UNIVERSAL_PROVIDER, unnamedRowCarrier, UNWORDED_STEP, withHeldClocks, withIdentities, withoutCopyDrift, withStatedClocks } from './eventIdentity';
export { providerEventId } from './eventIdentity';
import {
  askedFor,
  askedForCheck,
  OvertakenTrackingSync,
  providerFailureSummary,
  scheduledCheck,
  SupersededTrackingSync,
  TrackingSyncAudit,
  WorkerShutdown,
  type SyncAnomalyCode,
  type SyncRunContext,
} from './trackingAudit';
import { isRecord, type JsonObject } from './types';
import { onlyBuyerSees } from './shopImport/served';
import { UniversalTracker } from 'universal-parcel-scraper/node';
import { UNIVERSAL_SOURCES, universalPlan, type UniversalSource } from 'universal-parcel-scraper';
import { catalogRules, clearConfirmation, detectionExpects, directCarrier, earlierParcelRows, FRESHNESS_WINDOW_MS, givenAgainRows, hasRoutingProgress, minimumInterval, oldLabel, ownRow, quietUntil, rereadStage, RoutingDeferred, routingFailure, routingGivenAgain, routingState, serviceFailure, storedRouting, TrackingRouter, usable, withoutEarlierParcel, type RoutedResult, type RoutingState } from './trackingRouting';
import { askedForReader, carrierOfNumber, carriersForReader, lateCarriers, lateUnfiled, newDeliveryPartner, REDETECTION_WINDOW_MS, rerouteAskable, unownedLookup } from './redetection';
import { upuHistory } from './upuHistory';
import { ALERTED_UNSEEN_MS, NUMBER_UNKNOWN_AFTER_MS, sparseLookupRecheck, unansweredProbeTurn, UNSEEN_HOURLY_MS, unseenFor, unseenIntervalHours, unseenRecheckDue } from './unseenLookup';
import { COLLECT_BY, lastDayKept } from './collectBy';
import { collectedPickupPoint } from './collectedPickupPoint';
import { afterSameDayScans, dayStep } from './dayScans';
import { withExpectedYear } from './expectedYear';
import { aheadOfCheck, datedAfterCheck, insteadOfAheadLine, scanKey, storedAheadOfCheck, withoutAheadWatermark, withoutFutureSummary } from './futureScans';
import { directHistoryNumber, directLocalHistory, directLocalSnapshotIsOlder, hasUnresolvedDirectCurrent, localClockCarrier } from './directLocalHistory';
import { carrierMovedAt, DELIVERY_FOLLOWED_MS, eventStage, keptNotices, RETURN_FOLLOWED_MS, scanStages, showsDelivery, UNCONFIRMED_DELIVERY_MS } from './disputedDelivery';
import { DIRECT_HISTORY, directHistory, heldRows, providerCopies } from './providerCopies';
import { currentCarrier, earlierCarrier } from './relayCopies';
import { partnerTold, recipientTold } from './recipientTold';
import { remembered } from './remembered';
import {
  type LastingDetail, lastingDetails, markedTexts, PRIVATE_PLACE, PRIVATE_WORDS, unmarkedPrivateScans, withPrivateMarks,
} from './privateDetails';
import { RETURN_STATE, returnState } from './returnState';
import { tellsArrival } from './sentBack';
import { inTurns, keptInTurns } from './turns';
import { carrierBrand, carrierIdFromName, eventTimestamp, latestResultTime, resultTimezone, statusMapAnswer, SWISS_POST_GLOBAL_STATUSES, trackingPlace } from 'universal-parcel-scraper/app';
import { trackingSupportEvidence } from './trackingSupport';
import { noteTypoCandidate } from './typoCandidate';
import { confirmationLookup } from './trackingHealth';
import { carrierMapAgrees, deployedVersion, heldPending, registrationEcho, sourceLeftToScanBefore, statusMapClosings, universalMapAgrees } from './reviewQueues';
import { isReviewDemoParcel } from './reviewDemo';
import { servedWrittenAhead, writtenDeliveryChecksStop } from './plannedSteps';
import { carrierLookupKey, recognitionKey, SharedLookups, universalLookupKey, type ParcelLookups } from './sharedLookups';
import { carrierLookupInput, withPostcodeCountry } from './postcodeCountry';
import {
  accountPostcodeFor, accountPostcodeWrite, ACCOUNT_POSTCODE, askedPostcodeCarrier, askedPostcodeWrite, devicePostcodes, HANDOFF_POSTCODE,
  parcelDestination, postcodeGiver, refusedPostcodeWrite, settingsPostcodeChosen, waitsAtUnnamedPlace, waitsForPickupPostcode,
  handoffPostcodeFound, handoffPostcodeMark, handoffPostcodeMissed, nextHandoffPostcodeMark, postcodeCleared, typedHandoffPostcode, wantsAccountPostcode, wantsHandoffPostcode,
  type FittingPostcode, type HandoffPostcodeMark,
} from './accountPostcode';
import { storedPostcodeCountry } from '../lib/postcodeCountry';

/**
 * What the database writes on a parcel that holds a second number of the same parcel, and on one whose scans match
 * another's (migration 20261202191000): a check keeps them.
 */
const SAME_PARCEL_KEYS = ['merged_package_id', 'merged_tracking_number', 'merged_tracking_url', 'merged_label', 'merged_at',
  'merged_reason', 'merged_dismissed_at', 'same_parcel_as'] as const;

const MAX_PACKAGES_PER_OWNER_PER_SYNC = 5;
/**
 * A scheduled run starts no check after this long. The parcels it leaves are still due, and the
 * next run, 2 minutes later, takes them; a run stays well inside the Sentry cron's 10 minutes,
 * and checks queued meanwhile, such as a link opened, go between runs.
 */
const SCHEDULED_RUN_BUDGET_MS = 4 * 60_000;
/**
 * A scheduled run checks this many parcels at once, no two sharing what checkKeys names. Each carrier and provider
 * still answers one check at a time; a third lane keeps a run well inside the 2 minutes between runs.
 */
const SCHEDULED_RUN_LANES = 3;
/**
 * Checks whose lookups are expected to open a browser that run at once, across the run's lanes and the readers'
 * (background.ts): two, all that ran at once before the readers had a lane.
 */
const BROWSER_CHECKS = 2;
/**
 * One-off parcels have no owner: a scheduled run checks this many of them, all together, the
 * longest due first. A run that checks them all and leaves more due is queued again at once.
 */
export const MAX_ONE_OFF_PACKAGES_PER_SYNC = 40;
/**
 * The due lookups past that share a scheduled run keeps at hand for a lane with nothing else to do: when each parcel it
 * has left waits for what a check under way holds (its carrier, its provider or a browser), the lane checks one of these,
 * the longest due first, while no account's parcel is left or the parcels left can't use every lane (`fitLanes`). None is
 * of a carrier that spaces its lookups out (`refreshLimit`), whose places in a run stay those of the share. The longest due
 * are often of the few slow carriers the run's own checks already hold: the list reaches past them.
 */
export const MAX_SPARE_LOOKUPS_PER_SYNC = 120;
/**
 * A scheduled run checks the parcels it takes the longest due first, an account's as if it had come
 * due this much earlier: when the worker falls behind by less than this, the accounts' parcels wait
 * for no lookup, and behind by more, every kind waits about as long past its cadence, the accounts'
 * parcels this much less.
 */
const ACCOUNT_HEAD_START_MS = 30 * 60_000;
/** Past its turn by this long, a followed parcel's check is late: the run names it for the review (`late_parcels`), up to MAX_LATE_NAMED. */
const LATE_CHECK_MS = 2 * 60 * 60_000;
const MAX_LATE_NAMED = 20;
/** How far into a scheduled run its checks may land: a carrier's refresh limit counts from that run. */
const RUN_SPREAD_MS = 5 * 60_000;
/** A scheduled run rechecks at most this many accounts' parcels whose number nobody has answered (unseenRecheckDue). */
const MAX_UNSEEN_RECHECKS_PER_SYNC = 3;
/** A one-off parcel stays on the schedule this long after one of its links was last opened. */
const ONE_OFF_FOLLOWED_MS = 24 * 60 * 60 * 1_000;
/** At most this many checks of parcels a catalog's rules point to another carrier wait in the queue at once. */
const MAX_REDETECTIONS = 50;
/** How many parcels of no carrier one look after a deploy files under the carrier their number names: a rule too wide shows before it files more. */
const MAX_FILED_BY_NUMBER = 100;
/** A release has at most this many parcels past recognition's month ask one carrier; the next releases take the others. */
const MAX_LATE_ASKS_PER_CARRIER = 50;
/** Their rank among the parcels a release checks (RerouteLead): after every other. */
const LATE_RANK = 3;
/**
 * The re-checks a scraper release queued (queueRedetections) that a scheduled run makes itself, within its share of
 * lookups: they wait behind every other job, and in a busy hour the runs leave them hardly a gap.
 */
export const MAX_RELEASE_CHECKS_PER_SYNC = 3;
/** The waiting re-checks a run reads to find those among: some are in the run already, or in their cooldown. */
const RELEASE_CHECKS_READ = 12;
/**
 * Someone waits for a parcel no notification can reach this long after its account's apps or one of its links were
 * last opened: it is checked hourly until then, and every UNWATCHED_HOURS after.
 */
const WATCHED_AFTER_OPEN_MS = 60 * 60 * 1_000;
/**
 * A parcel counts as on screen, checked up to every 10 minutes, this long after its account's apps or one of its links
 * were last read: an open page reads at least every 10 minutes, and the read is recorded at most every 5.
 */
const ON_SCREEN_MS = 15 * 60_000;
/**
 * An account's list on screen this long without a break or a refresh by hand was left open: from NIGHT_STARTS_HOUR to
 * NIGHT_ENDS_HOUR it counts as an alert, not as a reader who looks at it.
 */
const LEFT_OPEN_AFTER_MS = 3 * 60 * 60 * 1_000;
/**
 * How much later a check an opening of the account's apps brought forward counts as made: the 2 minutes between
 * scheduled runs, so it stands in for the next run's check and for no later one.
 */
const OPENING_CHECK_CREDIT_MS = 2 * 60_000;
/** How long the scheduled run remembers such a check: past a day, every cadence has come round since. */
const BROUGHT_FORWARD_KEPT_MS = 24 * 60 * 60 * 1_000;
const VALID_STAGES = new Set<string>(STAGES);
/**
 * A parcel out for delivery is checked this often while its carrier's
 * own adapter answers for it and the carrier sets no longer interval of its own.
 */
const LAST_MILE_MINUTES = 2;
/**
 * The same, while the parcel's lookups open a browser: each takes several seconds of the
 * browser service or a local Chromium, so it is not asked every 2 minutes.
 */
const BROWSER_LAST_MILE_MINUTES = 5;
/**
 * The last mile slows as its round goes quiet: from this long after Peek stored the parcel's newest
 * scan it is asked every QUIET_LAST_MILE_MINUTES, and from twice as long at the regular cadence.
 * Deliveries come mostly in a round's first hours, and one the carrier has not scanned for most of
 * a day often comes the next.
 */
const LAST_MILE_QUIET_MS = 4 * 60 * 60_000;
const QUIET_LAST_MILE_MINUTES = 5;
/**
 * After a check on the last mile fails, the next waits this long: a carrier that refused a
 * lookup with a bot check, was down or answered without the parcel's progress rarely answers
 * 2 minutes later, and asking that often draws more bot checks. Routing waits as long after
 * a carrier lookup it falls back from (the providers' 15 minutes).
 */
const LAST_MILE_BACKOFF_MS = 15 * 60_000;
/** How long a carrier a provider named and the check did not ask keeps the parcel due at every run. */
const NAMED_CARRIER_DUE_MS = 15 * 60_000;
/** A delivery its carrier reported without a time is checked hourly for its scan this long at most (`awaitsDeliveryTime`). */
const DELIVERY_TIME_AWAITED_MS = 3 * 60 * 60_000;
/**
 * A parcel out for delivery with a delivery window keeps the regular cadence
 * until this long before the window opens.
 */
const BEFORE_WINDOW_MS = 30 * 60 * 1_000;
/**
 * Rounds leave in the morning: before this hour on the carrier's clock, a parcel out for delivery
 * keeps the regular cadence. Carriers that sort the day's rounds overnight (Planzer, Quickpac,
 * Swiss Post) scan them out for delivery hours before they leave.
 */
const LAST_MILE_FROM_HOUR = 6;
/**
 * Before this hour on its delivery clock, a parcel expected today is not hurried for an alert alone: carriers sort all
 * night, but next to none delivers.
 */
const NIGHT_ENDS_HOUR = 6;
/** From this hour on its delivery clock, a list left open (LEFT_OPEN_AFTER_MS) no longer keeps a parcel on screen. */
const NIGHT_STARTS_HOUR = 22;
/** Scheduled checks fall back to hourly this long after a parcel's newest carrier event, or after it was added. */
const IDLE_AFTER_MS = 48 * 60 * 60 * 1_000;
/**
 * A parcel still registered or accepted falls back to hourly sooner: once
 * this long has passed since its newest carrier event, or since it was added.
 * By then a check rarely finds anything new, and the first scan can take days.
 */
const EARLY_IDLE_AFTER_MS = 12 * 60 * 60 * 1_000;
const NOT_YET_MOVING = new Set(['registered', 'accepted']);
/** The stages a delivery date is shown at: a parcel on its way, not one held, at a pickup point or done. */
const ON_THE_WAY: ReadonlySet<string> = new Set(['registered', 'accepted', 'in_transit', 'customs', 'out_for_delivery']);
const HELD_STAGES: ReadonlySet<string> = new Set(['failed_attempt', 'exception']);
/**
 * A parcel nobody waits for is checked this often until it is delivered: no notification or delivery email reaches
 * anyone for it, and nobody opened its account's apps or one of its links in the last hour. Opening them puts it back
 * on its cadence at the next run, and turning its notifications on at once.
 */
const UNWATCHED_HOURS = 6;
/**
 * A parcel a universal provider alone answers for is checked hourly, whoever waits for it, and every this many
 * hours once its newest scan is PROVIDED_QUIET_AFTER_MS old: a provider has quotas and publishes scans late, and
 * a parcel that has not moved for a day rarely moves within the hour.
 */
const PROVIDED_QUIET_HOURS = 3;
const PROVIDED_QUIET_AFTER_MS = 24 * 60 * 60 * 1_000;
/**
 * A lookup without an account filed under no carrier, or under one with no adapter of its
 * own, that nobody follows any more is checked this often while it is new (REDETECTION_WINDOW_MS),
 * once a carrier or provider has answered for its number: the next answer can name its carrier,
 * or the carrier that delivers it.
 */
const UNFILED_ONE_OFF_HOURS = 6;
/**
 * A lookup without an account filed under no carrier, or under one with no adapter of its own,
 * whose newest scan is older than this is checked daily instead, followed or not, while
 * nobody watches it: its scans have stopped.
 */
const QUIET_UNFILED_AFTER_MS = 14 * 24 * 60 * 60 * 1_000;
/** No carrier, or a carrier only universal providers track (z-leading): no adapter of its own answers for it. */
const PROVIDER_TRACKED_CARRIERS = [...AUTOMATIC_CARRIER_IDS].filter((carrier) => !directCarrier(carrier));
/**
 * An archived parcel is checked daily until this long after its newest carrier
 * event, or after it was added: one put away at a pickup point still shows its
 * collection.
 */
const ARCHIVED_FOLLOWED_MS = 30 * 24 * 60 * 60 * 1_000;
/**
 * A parcel whose own carrier waits for its delivery postcode is checked daily once no source has
 * answered for it for this long: the providers asked hourly can't answer without it either.
 */
const POSTCODE_UNANSWERED_MS = 24 * 60 * 60 * 1_000;
/**
 * A parcel still at its label, pending or registered, is checked every STALE_LABEL_HOURS once this long has passed
 * since its newest scan, or since it was added: a label a week old rarely moves within the hour, and some forwarders'
 * never do, their route written in advance their only rows.
 */
const STALE_LABEL_AFTER_MS = 7 * 24 * 60 * 60 * 1_000;
const STALE_LABEL_HOURS = 6;
/**
 * So is one once this many of its checks in a row asked and failed (`consecutive_failures`), whether a source answered
 * for it before or not: its carrier's inconclusive answer or failure each time, every provider's miss.
 */
const LABEL_FAILED_CHECKS = 12;
/**
 * A parcel on its way, from its collection to a delivery round, is checked every STILL_HOURS once this long has passed
 * since its newest scan, or since it was added: one that stood still for two weeks rarely moves within the hour. One
 * held, missed or at a pickup point keeps its cadence.
 */
const STILL_AFTER_MS = 14 * 24 * 60 * 60 * 1_000;
const STILL_HOURS = 6;
const STILL_STAGES: ReadonlySet<string> = new Set(['accepted', 'in_transit', 'customs', 'out_for_delivery']);

/** A parcel on its way back, whether returned lately (`followedReturn`) or held (`returnHeld`), is checked this often. */
const RETURN_HOURS = 6;

/**
 * An unsuccessful partner confirmation must not double every refresh's cost.
 * Recheck when origin history advances, the partner/reference changes, or the gap
 * passes: this one after the first miss.
 */
const DELIVERY_PROBE_INTERVAL_MS = 55 * 60 * 1_000;
/**
 * The gap while the partner's first scan is the next thing to happen, or someone
 * waits for the answer: the partner has announced the parcel, or the check was
 * asked for by hand.
 */
const DELIVERY_PROBE_SHORT_INTERVAL_MS = 5 * 60 * 1_000;
/**
 * Each probe the partner misses while the origin has no news doubles the gap before
 * the next, from DELIVERY_PROBE_INTERVAL_MS up to this. A Swiss postal number filed
 * under Swiss Post is followed on Cainiao the same way while Swiss Post does not know it.
 */
const DELIVERY_PROBE_MAX_INTERVAL_MS = 6 * 60 * 60 * 1_000;
/**
 * A partner read only through its own browser (Royal Mail, Parcelforce) holds one of the few browser slots for each
 * probe. While the origin has no news its gap goes on doubling up to this, and it doubles too, up to
 * DELIVERY_PROBE_MAX_INTERVAL_MS, while the origin is down.
 */
const DELIVERY_PROBE_BROWSER_MAX_INTERVAL_MS = 24 * 60 * 60 * 1_000;
/**
 * A partner asking for an input the probe cannot give it (anything but its brand's postcode: SwiftX's recipient
 * phone digits) answers the same until it scans the parcel, as does one that withholds its scans (WITHHELD_REASON).
 * It is asked again after this, doubling with each such answer up to a day, whatever news the origin has.
 */
const DELIVERY_PROBE_WITHHELD_INTERVAL_MS = 6 * 60 * 60 * 1_000;
const DELIVERY_PROBE_WITHHELD_MAX_INTERVAL_MS = 24 * 60 * 60 * 1_000;
/**
 * A carrier publishes some scans after it handed the parcel over. The earlier
 * carrier is asked again this long after the handoff, at most once per
 * DELIVERY_PROBE_INTERVAL_MS, alongside the delivery carrier.
 */
const EARLIER_FOLLOW_UP_MS = 24 * 60 * 60 * 1_000;
/**
 * After that day, while the delivery carrier has scanned nothing past the label since the handoff (JRT hands a
 * parcel to DHL at the shipper's pre-advice and flies it days later), the earlier carrier still carries the
 * parcel: it is asked after the delivery carrier's answer, every EARLIER_ANNOUNCED_INTERVAL_MS, this long at most.
 * Within that time it is also asked once more, no sooner than DELIVERY_PROBE_INTERVAL_MS after it was last asked, when
 * the delivery carrier first reads the parcel delivered or returned: an earlier carrier that tells the delivery
 * carrier's scans in its own words publishes some of them late, some that only it tells too (JS Express's arrival at J&T
 * Germany's delivery depot, which J&T's own rows leave out, came over an hour after it), so the parcel's last steps are
 * stored as it closes.
 */
const EARLIER_ANNOUNCED_FOLLOW_UP_MS = 14 * 24 * 60 * 60 * 1_000;
const EARLIER_ANNOUNCED_INTERVAL_MS = 3 * 60 * 60 * 1_000;
/**
 * A delivery carrier whose newest scan is this old may no longer be the one telling where the parcel is: a post that
 * sends it on abroad shows nothing more, while the post it came from still tells its delivery. The earlier carrier is
 * then asked after its answer, once every EARLIER_SILENT_INTERVAL_MS, for as long as the parcel is checked and until a
 * carrier reads it delivered or returned.
 */
const PARTNER_SILENT_MS = 5 * 24 * 60 * 60 * 1_000;
const EARLIER_SILENT_INTERVAL_MS = 24 * 60 * 60 * 1_000;

interface DeliveryProbe extends JsonObject {
  at: string;
  origin_update: string | null;
  /** The partner had the parcel on record, dated no earlier than the origin's news, without a scan of its own. */
  announced?: true;
  /** The partner had the parcel on record, however old the record, without a scan of its own: the card says so. */
  listed?: true;
  /**
   * The partner had the parcel, on record or scanned, dated no earlier than the origin's first scan or on a record
   * without a date (`tellsOfParcel`), and was not adopted (its scans older than the origin's newest): the card names it
   * when the origin names no partner.
   */
  held?: true;
  /** The import charges still to pay that a partner without a scan of its own lists: the card shows them. */
  import_charges?: CarrierResult['import_charges'];
  /** The partner did not know the number: its page for the parcel shows nothing yet, and its link says so. */
  unlisted?: true;
  /** The probes in a row that found nothing while the origin (Cainiao for Swiss Post) had no news. */
  misses?: number;
  /** The partner asked for an input no reader can give for the number, or withheld its scans (DELIVERY_PROBE_WITHHELD_INTERVAL_MS). */
  withheld?: true;
}

/**
 * How this check asks a handed-over parcel's earlier carrier again: alongside the delivery carrier within a day of
 * the handoff, at most hourly; after it, for up to 14 days, every 3 h once the delivery carrier's answer shows it
 * still only announces the parcel (`announcedOnly`), and at most hourly once that answer first reads the parcel
 * delivered or returned (`closesParcel`): `closing` allows only that. Never sooner than that carrier's own minimum
 * interval.
 */
function earlierFollowUp(metadata: JsonObject, now: Date): 'alongside' | 'announced' | 'closing' | null {
  const handedOver = Date.parse(String(metadata.handed_over_at ?? ''));
  const asked = Math.max(handedOver, Date.parse(String(metadata.earlier_checked_at ?? '')) || 0);
  const since = now.getTime() - handedOver;
  if (!(since >= 0)) return null;
  const minimum = minimumInterval(String(metadata.original_carrier ?? ''));
  if (since < EARLIER_FOLLOW_UP_MS) return now.getTime() - asked >= Math.max(DELIVERY_PROBE_INTERVAL_MS, minimum) ? 'alongside' : null;
  if (!(since < EARLIER_ANNOUNCED_FOLLOW_UP_MS)) return null;
  const waited = now.getTime() - asked;
  return waited >= Math.max(EARLIER_ANNOUNCED_INTERVAL_MS, minimum) ? 'announced'
    : waited >= Math.max(DELIVERY_PROBE_INTERVAL_MS, minimum) ? 'closing' : null;
}

/** Whether a day has passed since the handoff and since the earlier carrier was last asked, for a parcel still on its way. */
function silentAskDue(parcel: JsonObject, metadata: JsonObject, now: Date): boolean {
  const handedOver = Date.parse(String(metadata.handed_over_at ?? ''));
  const asked = Math.max(handedOver, Date.parse(String(metadata.earlier_checked_at ?? '')) || 0);
  return now.getTime() - handedOver >= EARLIER_FOLLOW_UP_MS
    && now.getTime() - asked >= Math.max(EARLIER_SILENT_INTERVAL_MS, minimumInterval(String(metadata.original_carrier ?? '')))
    && !['delivered', 'returned'].includes(String(parcel.current_stage)) && parcel.marked_delivered_at == null;
}

/**
 * Whether the delivery carrier has shown no scan for PARTNER_SILENT_MS, in its answer (none when its lookup failed) or
 * its stored rows, counted from the handoff when it never showed one. A scan told by its day alone counts to that
 * day's end. False once its answer reads the parcel delivered or returned.
 */
function partnerSilent(parcel: JsonObject, activeCarrier: string, metadata: JsonObject, now: Date, answer?: CarrierResult): boolean {
  if (answer && ['delivered', 'returned'].includes(partnerStage(answer, activeCarrier) ?? '')) return false;
  const zone = answer ? resultTimezone(activeCarrier, answer) : 'UTC';
  const day = answer ? newestScanDay(answer, DateTime.fromJSDate(now, { zone }).toISODate() ?? '') : '';
  const newest = Math.max(answer ? latestResultTime(answer, activeCarrier) : 0,
    day ? DateTime.fromISO(day, { zone }).endOf('day').toMillis() : 0,
    ...storedEventIdentities(parcel).filter((row) => String(row.provider_event_id).startsWith(`${activeCarrier}:`)
      && row.observed_without_provider_timestamp !== true).map((row) => Date.parse(String(row.occurred_at)) || 0));
  return now.getTime() - (newest || Date.parse(String(metadata.handed_over_at ?? ''))) >= PARTNER_SILENT_MS;
}

/** What the earlier carrier, asked for a silent delivery carrier, told past everything the parcel holds (`recordSilentPartnerAsk`). */
function silentAskOutcome(parcel: JsonObject, carrier: string, answer: CarrierResult | null, now: Date): Parameters<typeof recordSilentPartnerAsk>[2] {
  if (!answer) return 'failed';
  const held = Math.max(0, ...storedEventIdentities(parcel).filter((row) => !ownRow(row) && row.observed_without_provider_timestamp !== true)
    .map((row) => Date.parse(String(row.occurred_at)) || 0));
  const later = unstoredScans(parcel, buildEvents(parcel, answer, carrier)).filter((event) => event.stage !== 'pending'
    && Date.parse(String(event.occurred_at)) > held && !datedAfterCheck(event.occurred_at, 'UTC', now));
  return (['delivered', 'returned'] as const).find((stage) => later.some((event) => event.stage === stage))
    ?? (later.length ? 'news' : 'nothing');
}

/** Whether the delivery carrier's answer reads the parcel delivered or returned, and the parcel was not stored so. */
function closesParcel(answer: CarrierResult, activeCarrier: string, parcel: JsonObject): boolean {
  const stage = partnerStage(answer, activeCarrier);
  return (stage === 'delivered' || stage === 'returned') && parcel.current_stage !== stage;
}

/** What an earlier answer says of the parcel itself (where it is going, its weight and size) and the new one, as a carrier's that takes it over, does not. */
function toldBefore(earlier: JsonObject | CarrierResult, now: CarrierResult): Pick<CarrierResult, 'destination_country' | 'weight_kg' | 'dimensions_text'> {
  return {
    ...(now.destination_country == null && typeof earlier.destination_country === 'string' && earlier.destination_country
      ? { destination_country: earlier.destination_country } : {}),
    ...(now.weight_kg == null && typeof earlier.weight_kg === 'number' ? { weight_kg: earlier.weight_kg } : {}),
    ...(now.dimensions_text == null && typeof earlier.dimensions_text === 'string' && earlier.dimensions_text
      ? { dimensions_text: earlier.dimensions_text } : {}),
  };
}

/** What a handoff writes into carrier_data, which a parcel handed back to its earlier carrier leaves behind. */
const HANDOVER_KEYS = new Set(['original_carrier', 'original_tracking_number', 'original_tracking_url', 'original_canonical_tracking_number',
  'active_tracking_carrier', 'active_tracking_number', 'handed_over_at', 'earlier_checked_at']);

/** Stages a delivery carrier reports only once it holds the parcel. */
const HELD_BY_PARTNER = new Set(['out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'delivered', 'returned', 'exception']);

/**
 * Whether a delivery carrier's answer still only announces the parcel: no scan past the label dated since the
 * handoff, and nothing it reports only once it holds the parcel, such as a delivery round. A scan it places in a
 * country the earlier carrier delivers in, and it does not, tells the earlier carrier's step: USPS tells China Post's
 * export scans in China.
 */
function announcedOnly(answer: CarrierResult, activeCarrier: string, metadata: JsonObject): boolean {
  return announcedScans(resultStage(answer), (answer.events ?? []).filter(isRecord), activeCarrier, metadata);
}

/** `announcedOnly` read from the parcel's stage and its stored rows of the delivery carrier, which did not answer. */
function storedAnnouncedOnly(parcel: JsonObject, activeCarrier: string, metadata: JsonObject): boolean {
  return announcedScans(String(parcel.current_stage ?? 'pending'), storedEventIdentities(parcel)
    .filter((row) => String(row.provider_event_id).startsWith(`${activeCarrier}:`))
    .map((row) => ({ stage: row.stage, description: row.description, location: row.location, time: row.occurred_at })),
  activeCarrier, metadata);
}

function announcedScans(stage: string | null | undefined, events: readonly JsonObject[], activeCarrier: string, metadata: JsonObject): boolean {
  const handedOver = Date.parse(String(metadata.handed_over_at ?? ''));
  // A scan with only its wall clock is past the handoff when it is on every clock: read at UTC+14.
  const at = (event: JsonObject) => event.time != null ? Date.parse(String(event.time))
    : DateTime.fromISO(String(event.local_time ?? ''), { zone: 'UTC+14' }).toMillis();
  const homes = (carrier: unknown): readonly string[] => CARRIER_DEFINITIONS[String(carrier) as CarrierId]?.countries ?? [];
  const relayed = (event: JsonObject) => {
    const country = typeof event.location === 'string' && event.location.trim() ? trackingPlace(event.location).country : null;
    return country !== null && homes(metadata.original_carrier).includes(country) && !homes(activeCarrier).includes(country);
  };
  return !HELD_BY_PARTNER.has(stage ?? '') && !events.some((event) => HELD_BY_PARTNER.has(eventStage(event))
    || (!['pending', 'registered'].includes(eventStage(event)) && at(event) >= handedOver && !relayed(event)));
}

/** The earlier carrier's follow-up, made while the delivery carrier's lookup failed. */
interface EarlierInOutage {
  answer: CarrierResult | null;
  carrier: string;
  at: string;
}

/** What a carrier lookup hands its check beside its answer (fetchResult). */
interface HandoffKeep {
  probe?: (probe: JsonObject) => void;
  earlier?: (earlier: EarlierInOutage) => void;
  handoffPostcode?: (mark: HandoffPostcodeMark) => void;
  askedAt?: (carrier: string, number: string) => number;
  partnerFailed?: (error: unknown) => void;
  goesOn?: (origin: CarrierResult, carrier: string) => void;
}

/** Further than any clock read a zone away (UTC−12 to UTC+14) can put one scan from another. */
const EARLIER_LEAD_MS = 26 * 60 * 60 * 1_000;

/** Enough between two scans whose instants are both known (`knownInstant`): one scan, told by two carriers, is minutes apart. */
const KNOWN_LEAD_MS = 60 * 60 * 1_000;

/** Whether a scan's instant is no guess: its clock is read in the zone of the place it names, or at the offset its carrier stated. */
function knownInstant(event: JsonObject): boolean {
  return ['place', 'stated'].includes(String((isRecord(event.raw_data) ? event.raw_data.time_zone_basis : undefined) ?? event.time_zone_basis));
}

/**
 * The earlier carrier's scan that tells a handed-over parcel's summary when it is asked again: its newest dated scan
 * in a stage, when that is newer than everything the partner's answer shows by more than any zone can explain, or by
 * more than an hour when the instants of both are known (`partnerKnown`, `knownInstant`: Armenia's post tells of US
 * customs holding a parcel a day after USPS's last scan). The partner adopted is then not where the parcel is:
 * Chunghwa Post, asked from Taiwan while Ukrposhta was down, retold Ukrposhta's export and nothing more, while
 * Ukrposhta's later scans followed the parcel to Dutch customs. A partner's delivery or return stands, and so does a
 * partner whose answer shows no time. The earlier carrier's delivery or return leads as soon as it is newer, once the
 * partner has moved the parcel: it relays the end the partner's lookup does not show yet (JS Express and DHL eCommerce
 * relay USPS's round and delivery hours before USPS's own lookup does).
 */
export function earlierLead(
  earlier: readonly JsonObject[], partnerAt: number, partnerStage: string | null, now: Date, storedAhead: ReadonlySet<string>,
  partnerKnown = false,
): JsonObject | null {
  if (!Number.isFinite(partnerAt) || ['delivered', 'returned'].includes(partnerStage ?? '')) return null;
  const at = (event: JsonObject) => Date.parse(String(event.occurred_at ?? ''));
  const scans = earlier.filter((event) => event.stage !== 'pending' && Number.isFinite(at(event))
    && !(isRecord(event.raw_data) && event.raw_data.observed_without_provider_timestamp === true)
    && !datedAfterCheck(event.occurred_at, 'UTC', now)
    && !storedAhead.has(scanKey(event)));
  const [newest] = [...scans].sort((left, right) => at(right) - at(left) || laterAtOneInstant(instantScan(left), instantScan(right)));
  if (!newest) return null;
  const end = ['delivered', 'returned'].includes(String(newest.stage)) && !EARLY_STAGES.includes(partnerStage ?? 'pending');
  const margin = end ? 0 : partnerKnown && knownInstant(newest) ? KNOWN_LEAD_MS : EARLIER_LEAD_MS;
  return at(newest) - partnerAt > margin ? newest : null;
}

/** Who wrote a scan: the universal provider it names, else its carrier; null for Peek's own rows and unnamed copies. */
function scanSource(event: JsonObject): string | null {
  const named = event[UNIVERSAL_PROVIDER] ?? (isRecord(event.raw_data) ? event.raw_data[UNIVERSAL_PROVIDER] : undefined);
  if (typeof named === 'string' && named !== '') return named;
  const prefix = String(event.provider_event_id ?? '').split(':')[0] ?? '';
  return ['', 'app', 'unknown'].includes(prefix) ? null : prefix;
}

const REPLAYED_ANSWER = ['tracking_provider', 'discovered_carrier', 'original_carrier', 'status', 'current_stage',
  'current_stage_source', 'last_status_text', 'provider_code', 'last_update', 'delivered_at', 'timezone', 'summary_only',
  'history_truncated', 'written_ahead'] as const;
const REPLAYED_SCAN = ['time', 'local_time', 'time_zone', 'time_zone_basis', 'location', 'description',
  'original_description', 'stage', 'stage_source', 'provider_code', 'reporting_carrier', 'written_at', 'tie_order',
  'timed_position'] as const;

/** What a check needs of a carrier's answer to replay its clocks: its status and scans, without names or addresses. */
function replayedAnswer(carrier: string, result: CarrierResult): JsonObject {
  const pick = (source: object, keys: readonly string[]) => Object.fromEntries(keys
    .map((key) => [key, (source as JsonObject)[key]]).filter(([, value]) => value !== undefined));
  return { carrier, ...pick(result, REPLAYED_ANSWER), events: (result.events ?? []).map((event) => pick(event, REPLAYED_SCAN)) };
}

/**
 * FedEx's "Delivery option requested" (code RR): a choice the recipient made, which FedEx also writes after the
 * delivery, read in transit but no scan of the parcel moving.
 */
function fedexOptionRequest(row: JsonObject): boolean {
  return scanSource(row) === 'fedex' && row.provider_code === 'RR';
}

/**
 * Another source's scan that tells an answer's delivery was a hand-over. A parcel one network hands to another under
 * the same number (GLS delivering it to a locker network's hub, which sorts it on) reads delivered at the provider
 * that follows the first network, while another provider already shows the next network's scans. The newest stored
 * scan still on the way that a source the answer does not speak for wrote (not the earlier carrier's), dated on a
 * stated instant (not the provider's UTC label, not a stage seen without a time, not a day alone: DHL's own scans
 * of the delivery's day, which a provider's delivery at that day's midnight would otherwise precede), not ahead of
 * its check and after every delivery or return the parcel shows, then gives the stage. The delivery stays, as the
 * hand-over it was. FedEx's delivery option request is no such scan (`fedexOptionRequest`), nor is another source's
 * copy of a scan the answer lists itself: in the same stage within its minute, or whole hours off (`misdatedCopies`).
 */
function siblingLead(
  answer: readonly JsonObject[], stored: readonly JsonObject[], earlierId: string | null, now: Date, storedAhead: ReadonlySet<string>,
): JsonObject | null {
  const at = (event: JsonObject) => Date.parse(String(event.occurred_at ?? ''));
  if (!answer.some((event) => event.stage === 'delivered' && Number.isFinite(at(event)))) return null;
  const ends = [...answer, ...stored].filter((event) => ['delivered', 'returned'].includes(String(event.stage))).map(at);
  if (ends.some((end) => !Number.isFinite(end))) return null;
  const sources = new Set(answer.map(scanSource));
  const listed = new Set(answer.map((event) => String(event.provider_event_id)));
  const misdated = misdatedCopies(answer, stored, now.getTime());
  const timed = answer.filter((event) => !(isRecord(event.raw_data) && event.raw_data.observed_without_provider_timestamp === true));
  const copied = (row: JsonObject) => misdated.has(String(row.provider_event_id))
    || timed.some((event) => event.stage === row.stage && Math.abs(at(event) - at(row)) < 60_000);
  const candidates = stored.filter((row) => {
    const source = scanSource(row);
    return source !== null && !sources.has(source) && source !== earlierId && !listed.has(String(row.provider_event_id))
      && MOVING_STAGES.has(String(row.stage)) && !fedexOptionRequest(row)
      && row.observed_without_provider_timestamp !== true && row.time_zone_basis !== 'label'
      && scanDay(row) === null && Number.isFinite(at(row)) && !datedAfterCheck(row.occurred_at, 'UTC', now)
      && !storedAhead.has(scanKey(row)) && ends.every((end) => at(row) > end) && !copied(row);
  });
  return candidates.sort((left, right) => at(right) - at(left))[0] ?? null;
}

/** The time of a result's first dated scan, 0 without one. */
function earliestResultTime(result: CarrierResult, carrierId: string): number {
  const zone = resultTimezone(carrierId, result);
  const times = (result.events ?? []).map((event) => Date.parse(eventTimestamp(event.time, zone) ?? '')).filter((time) => time > 0);
  return times.length ? Math.min(...times) : 0;
}

function previousDeliveryProbe(parcel: JsonObject, carrier: string, number: string): DeliveryProbe | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const stored = data.delivery_probe;
  if (!isRecord(stored) || typeof stored.at !== 'string' || !Number.isFinite(Date.parse(stored.at))) return null;
  if ((stored.carrier != null && stored.carrier !== carrier) || (stored.number != null && stored.number !== number)) return null;
  return { at: stored.at, origin_update: typeof stored.origin_update === 'string' ? stored.origin_update : null,
    ...(stored.announced === true ? { announced: true as const } : {}),
    ...(stored.listed === true ? { listed: true as const } : {}),
    ...(stored.held === true ? { held: true as const } : {}),
    ...(isRecord(stored.import_charges) ? { import_charges: stored.import_charges as CarrierResult['import_charges'] } : {}),
    ...(stored.unlisted === true ? { unlisted: true as const } : {}),
    ...(stored.withheld === true ? { withheld: true as const } : {}),
    ...(Number.isSafeInteger(stored.misses) && Number(stored.misses) > 0 ? { misses: Number(stored.misses) } : {}) };
}

/**
 * Whether a partner's answer without a scan or a date tells something of the parcel, as Poste Italiane does before its
 * first movement: the service, the addressee, the import charges. A reused number's earlier parcel would show scans.
 */
function tellsOfParcel(result: CarrierResult): boolean {
  return !result.events?.length && [result.import_charges, result.service_name, result.sender_name, result.receiver_name,
    result.receiver_address, result.expected_delivery, result.weight_kg, result.dimensions_text].some(Boolean);
}

/**
 * The parcel's delivery postcode for the carrier it is handed to, when that carrier takes one and
 * is a unit of the filed carrier's brand: DPD Belgium and the Netherlands, which take none, hand a
 * Swiss delivery to DPD Switzerland, which unlocks its verified scans with it. Another brand's
 * carrier is never sent it. The parcel filed under the carrier it was handed to is that carrier's
 * own: it is sent the postcode its owner gave for it, as any filed carrier is (Relay's tracker opens
 * nothing without it, and its adapter then refuses the lookup before asking anything). A carrier that
 * takes the account's postcode (wantsHandoffPostcode) is sent the parcel's own that way instead.
 */
function handoffPostcode(parcel: JsonObject, carrier: string, partner: string, number: string): string | null {
  const postcode = typeof parcel.dpd_postcode === 'string' ? parcel.dpd_postcode.trim() : '';
  const brand = carrierBrand(carrier);
  return postcode && ((partner === carrier && !wantsHandoffPostcode(parcel, partner, number))
    || (brand && carrierBrand(partner) === brand))
    && (partner === carrier ? postcodeInputs(partner, number).length > 0
      : activeRequirements(partner, number).some(({ field }) => field === 'postcode')) ? postcode : null;
}

/**
 * The language a carrier that words its scans in several (Swiss Post, Poczta Polska) answers the
 * parcel in: its owner's app language, else the one a lookup without an account was made in, one
 * per parcel whoever views it, or every check would reword the stored scans back and forth.
 */
function ownerLanguage(parcel: JsonObject): string | null {
  if (typeof parcel.owner_locale === 'string' && parcel.owner_locale.trim()) return parcel.owner_locale.trim();
  const lookup = isRecord(parcel.carrier_data) ? parcel.carrier_data.lookup_language : null;
  return isLocale(lookup) ? lookup : null;
}

/**
 * A delivery partner's status alone that dates the delivery and nothing else (GLS without the recipient's postcode),
 * dated by it: the origin's scans are compared with that time, and the partner closes the parcel.
 */
function datedByDelivery(result: CarrierResult): CarrierResult {
  return result.summary_only === true && !result.last_update && !result.events?.length && resultStage(result) === 'delivered'
    && typeof result.delivered_at === 'string' ? { ...result, last_update: result.delivered_at } : result;
}

/**
 * The stage a delivery partner's answer shows: its summary's, else its newest dated scan's that
 * declares a stage or whose wording reads as one. A partner can leave its newest scans unstaged,
 * with no summary, while the scans before them show it holding the parcel; a scan no rule reads
 * says nothing either way, so a pre-advice stays a pre-advice.
 */
function partnerStage(result: CarrierResult, carrierId: string): string | null {
  const summary = resultStage(result);
  if (summary) return summary;
  const zone = resultTimezone(carrierId, result);
  let newest: { time: number; stage: string } | null = null;
  for (const event of result.events ?? []) {
    const declared = String(event.stage ?? '');
    const stage = VALID_STAGES.has(declared) ? declared : inferStage(String(event.description ?? ''), 'pending');
    const time = Date.parse(eventTimestamp(event.time, zone) ?? '');
    if (stage !== 'pending' && time > 0 && (!newest || time > newest.time)) newest = { time, stage };
  }
  return newest?.stage ?? null;
}

/**
 * How a parcel's own carrier did when another source served the check, and why its lookup failed when it did, so
 * repeated fallbacks of one carrier can be told apart. The reason never holds a number.
 */
function directLookup(audit: TrackingSyncAudit, carrier: string): JsonObject {
  const reason = audit.lookupReason(carrier);
  return { direct_outcome: audit.lookupOutcome(carrier), ...(reason ? { direct_reason: reason } : {}) };
}

/** How many answers a check took from another copy of its number in the same run, when any. */
function sharedAnswers(checks: ParcelLookups | undefined): JsonObject {
  return checks?.shared ? { shared_answers: checks.shared } : {};
}

/** Which tiers a deferred lookup gave up on, as provider ids and failure kinds only. */
function deferredFetchDetails(error: RoutingDeferred): JsonObject {
  return { providers_attempted: error.attempted, provider_failures: providerFailureSummary(error.routing.failures) ?? '',
    ...broughtForward(error.routing) };
}

/** Marks a missed check that brought the parcel's next one forward, to `next_check_at`. */
function broughtForward(routing: RoutingState): JsonObject {
  return routing.early_recheck || routing.first_refused?.due ? { early_recheck: true } : {};
}

export function isTrackingSyncDue(parcel: JsonObject, now: Date): boolean {
  return now.getTime() >= trackingSyncDueAt(parcel, now);
}

/** The least time between a parcel's last check and the next a refresh by hand makes (refreshDueAt). */
export const REFRESH_GAP_MS = 2 * 60_000;
/** The checks a parcel's refreshes by hand make in a day before they space out to REFRESH_SLOW_GAP_MS. */
export const REFRESH_DAILY_CHECKS = 30;
/** The least time between a parcel's last check and a refresh by hand once its refreshes used the day's checks. */
export const REFRESH_SLOW_GAP_MS = 60 * 60_000;
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** Why a refresh by hand leaves a parcel as it is: checked in the last 2 minutes, or, past the day's checks, the last hour. */
export type RefreshHoldReason = 'recent' | 'daily';

/** A refresh by hand that leaves the parcel as it is until `until` (epoch milliseconds), and why (refreshHold). */
export interface RefreshHold {
  until: number;
  reason: RefreshHoldReason;
}

/** Whether the parcel's refreshes by hand checked it REFRESH_DAILY_CHECKS times in the day before `now`. */
function usedDailyChecks(refreshes: readonly number[], now: Date): boolean {
  const since = now.getTime() - DAY_MS;
  return refreshes.filter((at) => at > since).length >= REFRESH_DAILY_CHECKS;
}

/**
 * When a refresh someone asked for checks the parcel, as epoch milliseconds: once its last check, whatever made it, is
 * REFRESH_GAP_MS old, or REFRESH_SLOW_GAP_MS once its refreshes checked it REFRESH_DAILY_CHECKS times in the last day
 * (`refreshes`, when each ran: refreshChecks). Its carrier's interval between checks, a failed check's longer wait and
 * a wait its routing set space out the checks nobody asked for, not this one: the reader who refreshes knows there is
 * news, and the carrier's own pacing still keeps its total. The day's checks keep an assistant or a script that asks
 * every few minutes from asking the carrier as often. Infinity when the parcel is never checked (trackingSyncDueAt).
 */
export function refreshDueAt(parcel: JsonObject, now = new Date(), refreshes: readonly number[] = []): number {
  if (trackingSyncDueAt(parcel, now) === Infinity) return Infinity;
  const checked = Date.parse(String(parcel.last_synced_at ?? ''));
  if (!Number.isFinite(checked)) return 0;
  return checked + (usedDailyChecks(refreshes, now) ? REFRESH_SLOW_GAP_MS : REFRESH_GAP_MS);
}

/** Whether a refresh someone asked for checks the parcel now (refreshDueAt). */
export function isRefreshDue(parcel: JsonObject, now: Date, refreshes: readonly number[] = []): boolean {
  return now.getTime() >= refreshDueAt(parcel, now, refreshes);
}

/** Until when a refresh by hand leaves the parcel as it is, and why; null when it checks it now (refreshDueAt). */
export function refreshHold(parcel: JsonObject, now: Date, refreshes: readonly number[] = []): RefreshHold | null {
  const until = refreshDueAt(parcel, now, refreshes);
  if (now.getTime() >= until) return null;
  return { until, reason: usedDailyChecks(refreshes, now) ? 'daily' : 'recent' };
}

/** Where a parcel stands whose last check's length isn't known: between a carrier's own answer and one that opens a browser. */
const UNKNOWN_CHECK_MS = 5_000;

/**
 * The order a refresh of the whole list queues its parcels in, which take turns as checks of one account: out for
 * delivery first, then the others on their way, delivered or returned ones last. Within each, those whose last check
 * was the shortest go first (`took`, in milliseconds by parcel id), so one slow carrier does not hold up all the others,
 * then the longest unchecked.
 */
export function refreshOrder<Parcel extends JsonObject>(parcels: Parcel[], took: ReadonlyMap<string, number> = new Map()): Parcel[] {
  const rank = (parcel: JsonObject) => parcel.current_stage === 'out_for_delivery' ? 0
    : parcel.current_stage === 'delivered' || parcel.current_stage === 'returned' ? 2 : 1;
  const length = (parcel: JsonObject) => took.get(String(parcel.id)) ?? UNKNOWN_CHECK_MS;
  const checked = (parcel: JsonObject) => Date.parse(String(parcel.last_synced_at ?? '')) || 0;
  return parcels.map((parcel, index) => ({ parcel, index }))
    .sort((a, b) => rank(a.parcel) - rank(b.parcel) || length(a.parcel) - length(b.parcel) || checked(a.parcel) - checked(b.parcel) || a.index - b.index)
    .map(({ parcel }) => parcel);
}

/**
 * The least interval between two checks of the carrier that paces the parcel (`pacedBy`), after a failed one, and
 * while the parcel is out for delivery.
 */
function refreshLimit(parcel: JsonObject): { minMinutes: number; afterFailureMinutes?: number; outForDeliveryMinutes?: number } | undefined {
  const carrier = pacedBy(parcel);
  return carrier ? CARRIER_DEFINITIONS[carrier as CarrierId].tracking.refresh : undefined;
}

/**
 * The least minutes between two checks of the parcel that its carrier allows (`refreshLimit`): the carrier's shorter
 * interval while the parcel is out for delivery today, when it sets one (Poste Italiane's 10 minutes beside its 30). A
 * check its carrier failed brought nothing to space out: a shorter wait after a failure (Purolator's hour beside its
 * three) holds then.
 */
function minimumMinutes(parcel: JsonObject, now: Date): number | undefined {
  const refresh = refreshLimit(parcel);
  if (!refresh) return undefined;
  const delivering = parcel.current_stage === 'out_for_delivery' && deliveringToday(parcel, now);
  const interval = (delivering ? refresh.outForDeliveryMinutes : undefined) ?? refresh.minMinutes;
  const failed = parcel.sync_status === 'error' || serviceFailure(storedRouting(parcel).failures[pacedBy(parcel)!]);
  return failed ? Math.min(interval, refresh.afterFailureMinutes ?? interval) : interval;
}

/**
 * The carrier whose catalog entry spaces the parcel's checks out, if any: the one a handoff moved it to, else the
 * stricter of the carrier it is filed under and an earlier leg that answered last (`active_tracking_carrier`), as a
 * check may ask both.
 */
function pacedBy(parcel: JsonObject): string | undefined {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const handed = handedTo(parcel);
  const limit = (carrier: string) => CARRIER_DEFINITIONS[carrier as CarrierId]?.tracking.refresh;
  const carriers = (handed ? [handed] : [String(parcel.carrier), data.active_tracking_carrier])
    .filter((carrier): carrier is string => typeof carrier === 'string' && limit(carrier) !== undefined);
  return carriers.sort((a, b) => limit(b)!.minMinutes - limit(a)!.minMinutes
    || (limit(b)!.afterFailureMinutes ?? 0) - (limit(a)!.afterFailureMinutes ?? 0))[0];
}

/**
 * The carrier whose limits a scheduled check of the parcel keeps (carrierLimits.ts): the one that paces it, unless that
 * carrier failed for the parcel and its wait isn't over, as the check then asks the providers alone.
 */
function limitedBy(parcel: JsonObject, now: Date): string | undefined {
  const carrier = pacedBy(parcel);
  if (carrier === undefined) return undefined;
  // As the router starts the check: a carrier picked by hand since is asked at once.
  const configured = isRecord(parcel.carrier_data) && isRecord(parcel.carrier_data.routing) ? parcel.carrier_data.routing.configured_carrier : undefined;
  if (configured !== undefined && configured !== parcel.carrier) return carrier;
  return Date.parse(String(storedRouting(parcel).failures[carrier]?.retry_at ?? '')) > now.getTime() ? undefined : carrier;
}

/**
 * The carrier now tracking the parcel: the one a handoff moved it to, else the one it is filed under,
 * not an earlier leg that gave the last direct answer (`active_tracking_carrier` names that one too).
 */
export function deliveringCarrier(parcel: JsonObject): string {
  return handedTo(parcel) ?? String(parcel.carrier);
}

/**
 * The carrier a handoff moved the parcel to, by the router's test: the parcel is still filed under the carrier it was
 * handed over from (`original_carrier`). Every other direct answer the router takes sets `active_tracking_carrier` too
 * (Cainiao's leg before GoFo, an earlier leg), without handing the parcel over.
 */
function handedTo(parcel: JsonObject): string | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const active = data.active_tracking_carrier;
  return data.original_carrier === parcel.carrier && typeof active === 'string' && active && active !== parcel.carrier
    ? active : null;
}

/** What a handoff says of the carrier the parcel came from. */
const HANDED_OVER_FROM = ['original_carrier', 'original_tracking_number', 'original_tracking_url', 'original_canonical_tracking_number', 'handed_over_at'];

/**
 * Whether a handoff names as the earlier carrier one that told no scan of the parcel, while the parcel already shows the
 * scans of the carrier that had handed it to the same partner: the post that issued a number, asked for a parcel filed
 * under its delivery post while AliExpress waits out its interval. The parcel still came from the carrier with the scans.
 */
function keepsEarlierCarrier(parcel: JsonObject, result: CarrierResult, earlierResult: CarrierResult | undefined): boolean {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const kept = data.original_carrier;
  return typeof kept === 'string' && typeof result.original_carrier === 'string' && result.original_carrier !== kept
    && !earlierResult?.events?.length
    && data.active_tracking_carrier === result.active_tracking_carrier && data.active_tracking_number === result.active_tracking_number
    && storedEventIdentities(parcel).some((row) => String(row.provider_event_id).startsWith(`${kept}:`));
}

/**
 * When the persisted cooldown lets the parcel be checked again, as epoch
 * milliseconds: a routing deferral or the carrier's refresh interval, which holds
 * for every check but a refresh by hand (refreshDueAt). Zero when nothing holds it
 * back, infinity when it is never checked.
 */
export function trackingSyncDueAt(parcel: JsonObject, now = new Date()): number {
  // A review demo parcel's scans are written in Peek: no carrier or provider is ever asked (reviewDemo.ts).
  if (isReviewDemoParcel(parcel)) return Infinity;
  if (parcel.sync_status === 'unsupported' && parcel.carrier === 'amazon-shipping' && parcel.sync_error === AMAZON_HISTORY_EXPIRED) return Infinity;
  if (parcel.sync_status === 'unsupported' && onlyBuyerSees(parcel)) return Infinity;
  const deferred = Date.parse(String(storedRouting(parcel).next_check_at ?? ''));
  const after = Number.isFinite(deferred) ? deferred : 0;
  if (awaitsPacedTurn(parcel) || awaitsRefusedCarrier(parcel)) return after;
  const refresh = refreshLimit(parcel);
  if (!refresh) return after;
  const lastChecked = Date.parse(String(parcel.last_synced_at ?? ''));
  if (!Number.isFinite(lastChecked)) return after;
  // A provider just filed the parcel under its carrier and the check did not ask that carrier (`carrier_named_at`,
  // which the next routed check clears): the interval spaces the carrier's own asks, and it has had none yet.
  if (parcel.sync_status !== 'error' && storedRouting(parcel).carrier_named_at !== undefined
    && pacedBy(parcel) === String(parcel.carrier)) return after;
  // Counted from the run that made the last check, which lands a little into it, as a scheduled
  // check counts a limit alone (scheduledSyncDue).
  const interval = (parcel.sync_status === 'error' ? refresh.afterFailureMinutes ?? refresh.minMinutes : minimumMinutes(parcel, now)!) * 60_000;
  return Math.max(after, lastChecked + interval - RUN_SPREAD_MS);
}

/**
 * Whether the parcel's last check was deferred by its own carrier's pacing, which asked nobody, and none has run since
 * its turn (`next_check_at`): it is due at that turn, whatever its cadence and its carrier's interval (pacedTurns.ts).
 */
function awaitsPacedTurn(parcel: JsonObject): boolean {
  const routing = storedRouting(parcel);
  return routing.paced_turn === true && Date.parse(String(parcel.last_synced_at ?? '')) < Date.parse(String(routing.next_check_at ?? ''));
}

/**
 * Whether the parcel's first missed check, over 3 h after its last answer, brought its next one forward to
 * `next_check_at` (`early_recheck`) and none has run since: a scheduled check is due then, whatever its cadence. Unlike
 * a paced turn, the check asked someone, so its carrier's interval still counts (trackingSyncDueAt).
 */
function awaitsEarlyRecheck(parcel: JsonObject): boolean {
  const routing = storedRouting(parcel);
  return routing.early_recheck === true && Date.parse(String(parcel.last_synced_at ?? '')) < Date.parse(String(routing.next_check_at ?? ''));
}

/**
 * Whether the parcel's own carrier refused its first ask with a rate limit of its own, or failed in passing
 * (`first_refused`), and no check has run since its wait ended (`next_check_at`): it is due then, whatever its cadence
 * and its carrier's interval, which spaces the asks a carrier answers.
 */
function awaitsRefusedCarrier(parcel: JsonObject): boolean {
  const routing = storedRouting(parcel);
  return routing.first_refused?.due === true
    && Date.parse(String(parcel.last_synced_at ?? '')) < Date.parse(String(routing.next_check_at ?? ''));
}

/** Whether the first carrier error in the chain is an inconclusive answer, such as a national post's miss. */
function inconclusiveAnswer(error: unknown): boolean {
  for (let current = error, i = 0; i < 8 && current instanceof Error; i++, current = current.cause) {
    if (current instanceof CarrierError) return current instanceof IndeterminateError;
  }
  return false;
}

/** The newest carrier event; null when none is known. */
function newestEvent(parcel: JsonObject): number | null {
  // Routing keeps the event watermark; parcels outside routing (Amazon Shipping) keep only the summary time.
  const summaryTime = isRecord(parcel.carrier_data) ? parcel.carrier_data.last_update : undefined;
  const times = [storedRouting(parcel).last_event_at, summaryTime]
    .map((value) => Date.parse(String(value ?? ''))).filter(Number.isFinite);
  return times.length ? Math.max(...times) : null;
}

/**
 * How long ago Peek stored the parcel's newest row (`created_at`), whatever the time the scan bears: a carrier that
 * publishes its scans hours late tells its round when Peek reads it. 0 for a parcel loaded without its rows.
 */
function quietFor(parcel: JsonObject, now: Date): number {
  const stored = storedEventIdentities(parcel).map((row) => Date.parse(String(row.created_at ?? ''))).filter(Number.isFinite);
  return stored.length ? Math.max(0, now.getTime() - Math.max(...stored)) : 0;
}

/** The newest carrier event or the parcel's creation, whichever is later; null when neither is known. */
function lastActivity(parcel: JsonObject): number | null {
  const times = [newestEvent(parcel) ?? Number.NaN, Date.parse(String(parcel.created_at ?? ''))].filter(Number.isFinite);
  return times.length ? Math.max(...times) : null;
}

/**
 * Whether the summary a parcel shows came from its carrier's own adapter, not
 * from a universal provider (17TRACK, Ship24 and the like): those mark
 * their answers with `tracking_provider`, and the next answer replaces it.
 */
function answeredByCarrier(parcel: JsonObject): boolean {
  return !isRecord(parcel.carrier_data) || typeof parcel.carrier_data.tracking_provider !== 'string';
}

/**
 * Whether a universal provider alone answers for the parcel: its summary is a provider's, and its carrier's own
 * adapter did not answer beside it. A carrier answering in part, with its label alone or on local clocks is
 * asked at every check, so its parcel keeps the carrier's cadence.
 */
function answeredByProviderAlone(parcel: JsonObject): boolean {
  return !answeredByCarrier(parcel) && !(isRecord(parcel.carrier_data) && parcel.carrier_data.carrier_answered === true);
}

/** Whether the parcel's last check that ran a lookup opened a browser (`browser_check` in its routing). */
function checkedInBrowser(parcel: JsonObject): boolean {
  return isRecord(parcel.carrier_data) && isRecord(parcel.carrier_data.routing) && parcel.carrier_data.routing.browser_check === true;
}

/**
 * When a parcel's delivery window opens: the start of one given as two timestamps with their
 * offsets (Royal Mail's and Parcelforce's, from `expected_delivery_from` to `expected_delivery`),
 * or the start of a slot ("2026-10-08 13:00–15:00"). A slot's times are the clock of the carrier
 * that answered: the zone its answer declares, else that carrier's zone in the catalog, else, when
 * that is UTC, which stands for none (USPS spans several), the carrier's clock its newest scan
 * gives, the delivering office's. Null without a window with both ends, or when no clock is known: the carrier's home may keep several.
 */
function deliveryWindowOpens(parcel: JsonObject): number | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const expected = String(parcel.expected_delivery ?? '').trim();
  const [start, end] = [instant(data.expected_delivery_from), instant(expected)];
  if (start !== null && end !== null) return start < end ? start : null;
  const slot = /^(\d{4}-\d{2}-\d{2})[ T]+(\d{2}:\d{2})[–-]\d{2}:\d{2}$/.exec(expected);
  if (!slot) return null;
  const zone = knownDeliveryClock(parcel);
  const opens = zone === null ? null : DateTime.fromISO(`${slot[1]}T${slot[2]}`, { zone });
  return opens?.isValid ? opens.toMillis() : null;
}

/** A timestamp that states its offset or a "Z" ("2026-10-08T13:00:00+01:00"), as epoch milliseconds; else null. */
function instant(value: unknown): number | null {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/.test(text)) return null;
  const time = DateTime.fromISO(text);
  return time.isValid ? time.toMillis() : null;
}

/**
 * A carrier's expected moment, on the delivery clock (`deliveryClock`) where the carrier wrote it in UTC ("…Z"): the day
 * a parcel is expected is read off the value's first ten characters, and an evening in Toronto is the next day in UTC.
 * The last second of a UTC day stands for that day, on any clock. Any other value stays as the carrier gave it.
 */
export function onDeliveryClock(value: unknown, parcel: JsonObject): unknown {
  const at = instant(value);
  const written = String(value).trim();
  if (at === null || !written.endsWith('Z')) return value;
  if (/T23:59:59(?:\.\d+)?Z$/.test(written)) return written.slice(0, 10);
  const local = DateTime.fromMillis(at, { zone: deliveryClock(parcel) }).startOf('second');
  return local.isValid && local.offset !== 0 ? local.toISO({ suppressMilliseconds: true }) : value;
}

/** Whether two expected moments are the same one, whichever clock each is written on (`onDeliveryClock`). */
function sameEstimate(one: unknown, other: unknown, parcel: JsonObject): boolean {
  const [first, second] = [one, other].map((value) => {
    const read = onDeliveryClock(value, parcel);
    const at = instant(read);
    return at === null ? read : Math.floor(at / 1000);
  });
  return first === second;
}

/**
 * The clock a carrier's expected day and slot are on: the zone its answer declares or the catalog names for the carrier
 * delivering the parcel (the one a handoff moved it to, else the one it is filed under, not an earlier leg that answered
 * last), else the carrier's clock (`carrierClock`). The newest scan's offset alone may be the origin's.
 */
export function deliveryClock(parcel: JsonObject): DateTime['zone'] | string {
  return knownDeliveryClock(parcel) ?? homeClock(parcel);
}

/** The clock an answer names, else its carrier's (`resultTimezone`): every parcel served asks for it several times. */
const clockOf = (carrier: string, { timezone }: JsonObject) => declaredClock(carrier, typeof timezone === 'string' ? timezone : null);
const declaredClock = remembered((carrier: string, timezone: string | null) => resultTimezone(carrier, { timezone } as CarrierResult));

/** `deliveryClock` where the answer, the catalog or a scan names it; else null. */
function knownDeliveryClock(parcel: JsonObject): DateTime['zone'] | string | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const carrier = deliveringCarrier(parcel);
  const earlier = typeof data.active_tracking_carrier === 'string' && data.active_tracking_carrier !== carrier;
  const declared = clockOf(carrier, earlier ? {} : data);
  return declared !== 'UTC' ? declared : knownCarrierClock(parcel);
}

/**
 * Whether the day a parcel is expected (`expected_delivery`: a day, or a moment on it) has not passed yet on the
 * delivery clock (`deliveryClock`).
 */
function expectedDayAhead(parcel: JsonObject, now: Date): boolean {
  const day = /^\d{4}-\d{2}-\d{2}/.exec(typeof parcel.expected_delivery === 'string' ? parcel.expected_delivery.trim() : '')?.[0];
  return day !== undefined && day >= deliveryToday(parcel, now);
}

/** Whether the parcel, still to be delivered, is expected today on the delivery clock (`deliveryClock`). */
function expectedToday(parcel: JsonObject, now: Date): boolean {
  return !['delivered', 'returned'].includes(String(parcel.current_stage))
    && /^\d{4}-\d{2}-\d{2}/.exec(typeof parcel.expected_delivery === 'string' ? parcel.expected_delivery.trim() : '')?.[0] === deliveryToday(parcel, now);
}

/** Whether the parcel is expected today and the night is over on its delivery clock (NIGHT_ENDS_HOUR). */
function expectedDayBegun(parcel: JsonObject, now: Date): boolean {
  return expectedToday(parcel, now) && DateTime.fromJSDate(now, { zone: deliveryClock(parcel) }).hour >= NIGHT_ENDS_HOUR;
}

/** Whether it is night on the parcel's delivery clock, from NIGHT_STARTS_HOUR to NIGHT_ENDS_HOUR. */
function atNight(parcel: JsonObject, now: Date): boolean {
  const { hour } = DateTime.fromJSDate(now, { zone: deliveryClock(parcel) });
  return hour >= NIGHT_STARTS_HOUR || hour < NIGHT_ENDS_HOUR;
}

/** The date `now` falls on on the delivery clock (`deliveryClock`), against which an expected day has passed or not. */
export function deliveryToday(parcel: JsonObject, now: Date): string {
  return DateTime.fromJSDate(now, { zone: deliveryClock(parcel) }).toISODate() ?? now.toISOString().slice(0, 10);
}

/** When the day `instant` falls on ends on the delivery clock (`deliveryClock`), as a moment with that clock's offset. */
export function deliveryDayEnd(parcel: JsonObject, instant: string): string | null {
  const at = DateTime.fromISO(instant, { zone: deliveryClock(parcel) });
  return at.isValid ? at.startOf('day').plus({ days: 1 }).toISO({ suppressMilliseconds: true }) : null;
}

/** Whether the carrier's page states every scan on a clock of its own, not the scan's, as Landmark Global's US Central time (the catalog's `pageClock`). */
function pageClock(carrier: string): boolean {
  return CARRIER_DEFINITIONS[carrier as CarrierId]?.tracking.pageClock === true;
}

/**
 * The carrier's clock: the offset its newest scan states ("…T07:00:00+10:00", or "+00:00" from
 * a Canary Islands office in winter), else the zone of the carrier now tracking the parcel
 * (`deliveringCarrier`) in the catalog, not an earlier leg's that answered last, else its home country's
 * (`homeClock`). A "Z" is a UTC instant, and "-00:00" an unknown offset, not the scan's own clock. A carrier that states its
 * page's clock (`pageClock`) is read on the clock of the place its newest stored scan names. After an earlier leg
 * answered (`active_tracking_carrier` names another carrier), the newest scan may be that leg's, on its clock: the
 * carrier's own newest stored scan gives its clock then, by the offset it states or else the place it names.
 */
function carrierClock(parcel: JsonObject): DateTime['zone'] | string {
  return knownCarrierClock(parcel) ?? homeClock(parcel);
}

/** `carrierClock` where a scan, the answer or the catalog names it; else null: UTC there stands for no known zone. */
function knownCarrierClock(parcel: JsonObject): DateTime['zone'] | string | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const carrier = deliveringCarrier(parcel);
  const named = (result: JsonObject) => {
    const zone = clockOf(carrier, result);
    return zone === 'UTC' ? null : zone;
  };
  const placed = pageClock(carrier) ? newestPlaceZone(parcel, carrier) : null;
  if (placed) return placed;
  if (typeof data.active_tracking_carrier === 'string' && data.active_tracking_carrier !== carrier) {
    return newestOffsetZone(parcel, carrier) ?? newestPlaceZone(parcel, carrier) ?? named({});
  }
  const stated = /T[\d:.]+(?:\+\d{2}:?\d{2}|-(?!00:?00$)\d{2}:?\d{2})$/.test(String(data.last_update ?? ''))
    ? DateTime.fromISO(String(data.last_update), { setZone: true }) : null;
  return stated?.isValid ? stated.zone : named(data);
}

/** The clock of the country the carrier tracking the parcel is at home in, its first one's (`carrierHomeZone`); UTC for a carrier of none. */
function homeClock(parcel: JsonObject): string {
  return carrierHomeZone(deliveringCarrier(parcel)) ?? 'UTC';
}

/** The offset the newest stored scan of `carrier` that states one states, as a zone; null when none does. */
function newestOffsetZone(parcel: JsonObject, carrier: string): DateTime['zone'] | null {
  const at = (row: JsonObject) => Date.parse(String(row.occurred_at ?? ''));
  const stated = (row: JsonObject) => /T[\d:.]+(?:\+\d{2}:?\d{2}|-(?!00:?00$)\d{2}:?\d{2})$/.test(String(row.time ?? ''));
  const newest = storedEventIdentities(parcel)
    .filter((row) => String(row.provider_event_id ?? '').startsWith(`${carrier}:`) && stated(row) && Number.isFinite(at(row)))
    .reduce<JsonObject | null>((latest, row) => !latest || at(row) > at(latest) ? row : latest, null);
  const zone = newest ? DateTime.fromISO(String(newest.time), { setZone: true }) : null;
  return zone?.isValid ? zone.zone : null;
}

/**
 * The zone of the place the newest stored scan of `carrier` that names one names: its town's or
 * country's, or its airport's. Null for a parcel loaded without its rows, or a place the gazetteer
 * does not find.
 */
function newestPlaceZone(parcel: JsonObject, carrier: string): string | null {
  const at = (row: JsonObject) => Date.parse(String(row.occurred_at ?? ''));
  const newest = storedEventIdentities(parcel)
    .filter((row) => String(row.provider_event_id ?? '').startsWith(`${carrier}:`) && typeof row.location === 'string'
      && row.location.trim() !== '' && Number.isFinite(at(row)))
    .reduce<JsonObject | null>((latest, row) => !latest || at(row) > at(latest) ? row : latest, null);
  if (!newest) return null;
  const location = String(newest.location);
  try {
    const place = locatePlace(location);
    return (place ? placeTimeZone(place) : null) ?? airportTimeZone(location);
  } catch {
    // A place the gazetteer cannot read gives no clock.
    return null;
  }
}

/**
 * Whether the carrier's newest scan is from today on its clock: an out-for-delivery scan from an
 * earlier day announced a round that is over, and the regular cadence catches the next one. A
 * parcel without a dated scan counts as today's.
 */
function deliveringToday(parcel: JsonObject, now: Date): boolean {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const zone = carrierClock(parcel);
  const days = [storedRouting(parcel).last_event_at, data.last_update]
    .map((value) => Date.parse(String(value ?? ''))).filter(Number.isFinite)
    .map((time) => DateTime.fromMillis(time, { zone }).toISODate()!);
  // A day-alone scan ("2026-10-21") has no instant, only the carrier's date.
  const localDay = /^\d{4}-\d{2}-\d{2}/.exec(String(data.last_update_local ?? ''))?.[0];
  if (localDay) days.push(localDay);
  return !days.length || days.sort().at(-1)! >= DateTime.fromJSDate(now, { zone }).toISODate()!;
}

/**
 * A run's parcels, each carrier that spaces its lookups out (`refreshLimit`) giving its places in
 * the run first to its parcels out for delivery today or expected today: such a carrier can refuse
 * a run's later lookups once its own budget is spent, as Poste Italiane past its searches of the
 * hour. Every other parcel keeps its place, and no carrier's places go to another.
 */
export function urgentFirst(parcels: JsonObject[], now: Date): JsonObject[] {
  const carrier = (parcel: JsonObject) => pacedBy(parcel)!;
  const urgent = (parcel: JsonObject) => urgentToday(parcel, now);
  const queues = new Map<string, JsonObject[]>();
  for (const parcel of parcels.filter((parcel) => refreshLimit(parcel) !== undefined)) {
    queues.set(carrier(parcel), [...queues.get(carrier(parcel)) ?? [], parcel]);
  }
  for (const [key, queue] of queues) queues.set(key, [...queue.filter(urgent), ...queue.filter((parcel) => !urgent(parcel))]);
  return parcels.map((parcel) => refreshLimit(parcel) !== undefined ? queues.get(carrier(parcel))!.shift()! : parcel);
}

/**
 * A run's parcels with `first` in the places of its parcels that `yields` holds for, which each move back into the next
 * of those places, the last ones to the end: every other parcel keeps its place.
 */
function inPlacesOf(parcels: JsonObject[], first: readonly JsonObject[], yields: (parcel: JsonObject) => boolean): JsonObject[] {
  const queue = [...first, ...parcels.filter(yields)];
  return [...parcels.map((parcel) => yields(parcel) ? queue.shift()! : parcel), ...queue];
}

/** Whether the parcel is out for delivery today (`deliveringToday`) or expected today: its news may come any minute. */
function urgentToday(parcel: JsonObject, now: Date): boolean {
  return (parcel.current_stage === 'out_for_delivery' && deliveringToday(parcel, now)) || expectedToday(parcel, now);
}

/** Whether an account whose apps last read its parcels at `openedAt` still has them on screen (ON_SCREEN_MS). */
export function accountOnScreen(openedAt: Date | null, now: Date): boolean {
  return openedAt !== null && now.getTime() - openedAt.getTime() < ON_SCREEN_MS;
}

/**
 * Whether the schedule checks an account's parcel now that its apps are open: due as one on screen, which the next run
 * would check. A check the opening queues (openingChecks.ts) brings that one forward, and never asks more often.
 */
export function isAccountOpenedSyncDue(parcel: JsonObject, now: Date): boolean {
  return parcel.archived_at == null && isScheduledTrackingSyncDue(parcel, now, { waiting: 'on_screen' });
}

/**
 * The account's parcels whose scheduled check an opening of its apps brings forward, at most `limit`: those out for
 * delivery today, then those expected today, each the longest unchecked first, that the schedule checks now that
 * they are on screen. A parcel at any other stage changes over hours, and the next run takes it.
 */
export function openingChecks(parcels: readonly JsonObject[], now: Date, limit = MAX_PACKAGES_PER_OWNER_PER_SYNC): JsonObject[] {
  const checked = (parcel: JsonObject) => Date.parse(String(parcel.last_synced_at ?? '')) || 0;
  const delivering = (parcel: JsonObject) => parcel.current_stage === 'out_for_delivery' && deliveringToday(parcel, now) ? 0 : 1;
  return parcels.filter((parcel) => urgentToday(parcel, now) && isAccountOpenedSyncDue(parcel, now))
    .sort((left, right) => delivering(left) - delivering(right) || checked(left) - checked(right))
    .slice(0, limit);
}

/** What a check holds of the number it asks about (checkKeys). */
function numberKey(parcel: JsonObject): string {
  return `number:${normalizeTrackingNumber(String(parcel.tracking_number ?? ''))}`;
}

/**
 * What two checks never share at once, the scheduled run's and the readers' alike (CheckHolds): the
 * account, whose merges run between its checks; the number, whose copies share their lookups; the
 * carrier's adapter, so each carrier keeps the pace and limits of one check at a time (carriers on one
 * adapter, as Parcelforce on Royal Mail's, share them); and the universal provider that tracks the
 * number, which takes one call at a time across servers (acquire_tracking_provider), so a second check
 * would find it busy.
 */
function checkKeys(parcel: JsonObject, background: boolean, asked = askedProviders()): string[] {
  const carrier = String(parcel.carrier ?? '');
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const routing = isRecord(data.routing) ? data.routing : {};
  const number = normalizeTrackingNumber(String(parcel.tracking_number ?? ''));
  // A parcel whose carrier has no adapter of its own asks the providers first: with none named yet,
  // it holds the one its plan puts first. Two checks would otherwise ask it at once, and the
  // second would spend its time waiting for the first's call. A person's id asks none (personalIdNumber).
  const personalId = personalIdNumber(number, normalizedLookupCountry(data.lookup_country_hint), [carrier]);
  const plan = directCarrier(carrier) || personalId ? undefined : universalPlan({
    carriers: [carrier], trackingNumber: number, background, observed: observedCoverage(carrier),
    enableTrack123: true, enablePostalNinja: process.env.TRACKING_ENABLE_POSTAL_NINJA === 'true',
  }).sources;
  const allowed = plan?.filter((source) => providerAllowed(source, asked));
  const provider = [routing.preferred_provider, data.tracking_provider].find((value) => typeof value === 'string' && value !== ''
    && providerAllowed(value, asked)) ?? allowed?.[0];
  // With an explicit allowlist the router can rotate among eligible sources. Hold them
  // across the whole provider-only check, including any fallback it may need.
  const reserved = process.env.TRACKING_UNIVERSAL_PROVIDERS?.trim() && allowed ? allowed
    : typeof provider === 'string' ? [provider] : [];
  // A parcel handed over to another carrier, or whose earlier leg answered last, asks that carrier too.
  const active = typeof data.active_tracking_carrier === 'string' && directCarrier(data.active_tracking_carrier)
    ? data.active_tracking_carrier : undefined;
  const carriers = new Set([carrier, ...(active ? [active] : [])]
    .map((id) => `carrier:${directCarrier(id) ? carrierAdapter(id) : id}`));
  return [...carriers,
    numberKey(parcel),
    ...(typeof parcel.user_id === 'string' ? [`account:${parcel.user_id}`] : []),
    ...reserved.map((source) => `provider:${source}`)];
}

/** What a check of a parcel needs, or one under way holds: its keys (checkKeys), and whether it takes a browser slot. */
interface CheckNeeds { readonly keys: readonly string[]; readonly browser: boolean }

/**
 * Whether these checks can never run in more than `lanes` lanes at once, however long each takes and whatever else frees
 * what they wait for: at most `browserSlots` of those that open a browser do, and one of those that share a key.
 */
function fitLanes(checks: readonly CheckNeeds[], lanes: number, browserSlots: number): boolean {
  const others = checks.filter((check) => !check.browser);
  const fit = (left: readonly CheckNeeds[], free: number): boolean => free >= 0 && (left.length === 0
    || (free > 0 && left[0].keys.some((key) => fit(left.filter((check) => !check.keys.includes(key)), free - 1))));
  return fit(checks, lanes) || fit(others, lanes - Math.min(browserSlots, checks.length - others.length));
}

/** The parcels the longest due first (`late`, by id), the others in their order. */
function latestFirst(parcels: Iterable<JsonObject>, late: ReadonlyMap<string, number>): JsonObject[] {
  const due = (parcel: JsonObject) => late.get(String(parcel.id)) ?? 0;
  return [...parcels].sort((left, right) => due(right) - due(left));
}

/**
 * What these reads answer, read at once, as Promise.all does; but a failure is thrown only
 * once every read is in, so none is still running when the caller gives up.
 */
export async function allRead<T extends readonly unknown[] | []>(reads: T): Promise<{ -readonly [K in keyof T]: Awaited<T[K]> }> {
  const settled = await Promise.allSettled(reads as readonly unknown[]);
  const values: unknown[] = [];
  for (const result of settled) {
    if (result.status === 'rejected') throw result.reason;
    values.push(result.value);
  }
  return values as { -readonly [K in keyof T]: Awaited<T[K]> };
}

/**
 * The start of the parcel's current window of `minutes`, an hour or a carrier's interval (`refreshLimit`), which opens
 * at a minute of its own: the parcels checked hourly or less often, and those of a carrier that spaces its lookups
 * out, are spread over the window rather than all due at its start, so no run takes them all or asks such a carrier
 * for all of its parcels at once. Copies of one number open at the same minute and still share their lookups. Once its
 * carrier's pacing deferred a check, the parcel opens at the minute of the turn it came back at (`slot_minute`).
 * In epoch milliseconds, counted in UTC: a run reads it thousands of times before its first check, and a time zone's
 * arithmetic would hold up the whole server meanwhile.
 */
function parcelWindowStart(parcel: JsonObject, now: Date, minutes = 60): number {
  const number = normalizeTrackingNumber(String(parcel.tracking_number ?? ''));
  const slot = storedRouting(parcel).slot_minute;
  const minute = (Number.isInteger(slot) && slot! >= 0 && slot! < 60 ? slot!
    : createHash('sha256').update(number).digest().readUInt32BE(0) % 60) % minutes;
  return windowStart(now.getTime() - minute * MINUTE_MS, minutes) + minute * MINUTE_MS;
}

/** The start of the window of `minutes` within its hour that `at` falls in, in epoch milliseconds. */
function windowStart(at: number, minutes: number): number {
  const minute = Math.floor(at / MINUTE_MS);
  return (minute - minute % 60 % minutes) * MINUTE_MS;
}

interface ScheduleContext {
  /**
   * Nobody is waiting for the parcel: no notification can reach anyone about it and nobody opened it in the last
   * hour. The run's list of those someone waits for leaves it out (`canBeWaitedFor`), so it is checked every UNWATCHED_HOURS, even out for delivery, once the
   * slower cadences that hold whoever waits for it have had their say.
   */
  unwatched?: boolean;
  /** A lookup without an account, which leaves the schedule when nobody has seen its number for hours. */
  oneOff?: boolean;
  /** A lookup without an account filed under no carrier, with no link opened for a day and no alert on. */
  unfollowed?: boolean;
  /** Someone the parcel was shared with gets its link's alerts, so archiving it keeps the regular cadence. */
  sharedAlerts?: boolean;
  /** One of the parcel's links was just opened: a number nobody has seen is checked daily rather than weekly. */
  opened?: boolean;
  /**
   * Why someone waits for the parcel, from the run's list (waitingPackages): its page or the account's apps on
   * screen, the apps left open for hours, an alert on, or a read in the last hour alone. One the list never names, such as an archived one, keeps the
   * cadence of one on screen, as every parcel does when the list cannot be read.
   */
  waiting?: Waiting;
}

function isScheduledTrackingSyncDue(parcel: JsonObject, now: Date, context: ScheduleContext = {}): boolean {
  return scheduledSyncDue(parcel, now, context) !== false;
}

/**
 * Whether the schedule checks the parcel now, and `last_mile` when that is the last mile's check
 * of a parcel out for delivery, every 2 or 5 minutes (below), which a scheduled run starts before it
 * gives way to a check queued ahead of it. Never once Peek stopped following a delivery its carrier wrote in advance
 * (`checksStopped`); opening one of its links, or a refresh, still checks it.
 */
function scheduledSyncDue(parcel: JsonObject, now: Date, context: ScheduleContext = {}): boolean | 'last_mile' {
  const due = cadenceDue(parcel, now, context);
  return due !== false && !context.opened && checksStopped(parcel, now) ? false : due;
}

/**
 * Whether Peek stopped checking the parcel on schedule: its carrier wrote its delivery in advance for a day over 30 days
 * ago and no real scan came since (`writtenDeliveryChecksStop`, plannedSteps.ts), from the rows a sync loader embedded,
 * else from its newest scan alone.
 */
export function checksStopped(parcel: JsonObject, now: Date): boolean {
  return servedWrittenAhead(parcel) !== null && writtenDeliveryChecksStop(parcel, storedEventIdentities(parcel), now.getTime()) !== null;
}

/**
 * Whether the schedule reads the stored rows of a parcel, which a run lists without them: a round's, for its news and
 * its clock (`quietFor`, `carrierClock`); an expected day's, where a scan names the clock it is on (`knownCarrierClock`);
 * and those of a delivery written in advance that would stop its checks (`checksStopped`), which a real scan among them
 * keeps going. A rule that comes to read them belongs here.
 */
function scheduleReadsRows(parcel: JsonObject, now: Date): boolean {
  if (parcel.current_stage === 'out_for_delivery' || checksStopped(parcel, now)) return true;
  if (typeof parcel.expected_delivery !== 'string' || !parcel.expected_delivery.trim()) return false;
  const active = isRecord(parcel.carrier_data) ? parcel.carrier_data.active_tracking_carrier : undefined;
  const carrier = deliveringCarrier(parcel);
  return pageClock(carrier) || (typeof active === 'string' && active !== carrier);
}

/**
 * Whether the list of the parcels someone waits for (`waiting_package_ids`) names the parcel when someone does: open, a
 * held return among them, and not archived. Whoever changes which parcels that function lists changes this too.
 */
function canBeWaitedFor(parcel: JsonObject): boolean {
  return parcel.archived_at == null && (!['delivered', 'returned'].includes(String(parcel.current_stage))
    || parcel.last_status_text === 'TO_BE_DELIVERED' || returnHeld(parcel));
}

/** Whether the parcel's cadence checks it now (scheduledSyncDue). */
function cadenceDue(
  parcel: JsonObject,
  now: Date,
  { unwatched = false, oneOff = false, unfollowed = false, sharedAlerts = false, opened = false, waiting }: ScheduleContext = {},
): boolean | 'last_mile' {
  if (!isTrackingSyncDue(parcel, now)) return false;
  // Every source a scheduled check may ask still waits its turn: it would ask nobody. Opening one of
  // the parcel's links still checks it as before.
  if (!opened && quietUntil(parcel) > now.getTime()) return false;
  if (awaitsPacedTurn(parcel) || awaitsRefusedCarrier(parcel) || awaitsEarlyRecheck(parcel)) return true;
  const unseen = unseenFor(parcel, now);
  if (oneOff && unseen !== null && (unfollowed || unseen >= UNSEEN_HOURLY_MS)) {
    // A carrier recognition asked gave no answer (its outage): a lookup someone follows is checked at that
    // carrier's next turn, which recognition spaces out, so the carrier is asked again soon after its outage ends.
    const turn = unfollowed ? null : unansweredProbeTurn(parcel, now);
    if (turn !== null && now.getTime() >= turn && !(Date.parse(String(parcel.last_synced_at ?? '')) >= turn)) return true;
    // Past its hourly checks, a lookup someone keeps an alert on, which is what watches a lookup
    // without an account besides a link opened in the last hour, is checked daily until 30 days
    // after it was added. One only opened gets its check from the opening.
    if (unfollowed || unwatched || unseen >= ALERTED_UNSEEN_MS) return false;
    return !(Date.parse(String(parcel.last_synced_at ?? '')) >= parcelWindowStart(parcel, now) - 23 * HOUR_MS);
  }
  // An account's parcel whose number nobody has answered for a day, with the rechecks on: once
  // 1, 3 and 7 days after it was added, archived or not, and no more from 14 days. Any
  // check since the latest of these stands in for it, so a run that finds it done skips it.
  const recheck = oneOff || opened ? undefined : unseenRecheckDue(parcel, now);
  if (recheck !== undefined) {
    return recheck !== null && !(Date.parse(String(parcel.last_synced_at ?? '')) >= recheck);
  }
  const archived = parcel.archived_at != null && !sharedAlerts;
  if (archived) {
    const activity = lastActivity(parcel);
    if (activity === null || now.getTime() - activity >= ARCHIVED_FOLLOWED_MS) return false;
  }
  const lastChecked = Date.parse(String(parcel.last_synced_at ?? ''));
  if (!Number.isFinite(lastChecked)) return true;
  const hourStart = parcelWindowStart(parcel, now);
  // A provider filed the parcel under a carrier with an adapter of its own that the check did
  // not ask: the next run asks that carrier, archived or delivered too. That check clears the
  // mark; failing that, it lapses.
  const sinceNamed = now.getTime() - Date.parse(String(storedRouting(parcel).carrier_named_at ?? ''));
  if (sinceNamed >= 0 && sinceNamed < NAMED_CARRIER_DUE_MS) return true;
  // A carrier's own limit counts from the last check, from the run that made it, whatever the cadence below: a check
  // late in one window is not followed by another as the next opens.
  const minimum = minimumMinutes(parcel, now);
  if (minimum && now.getTime() < lastChecked + minimum * 60_000 - RUN_SPREAD_MS) return false;
  // Its own carrier calls it delivered without saying when: hourly for a moment, as the scan with the time follows.
  if (!archived && awaitsDeliveryTime(parcel, now)) return lastChecked < hourStart;
  // Archived, daily around the clock, as is a delivery its carrier may yet dispute or scan the parcel again after.
  if (archived || unconfirmedDelivery(parcel, now) || followedDelivery(parcel, now)) {
    return lastChecked < hourStart - 23 * HOUR_MS;
  }
  // Returned lately: every 6 hours, whoever waits for it, until `return_followed_until`. Opening a link checks it hourly.
  if (followedReturn(parcel, now)) return lastChecked < hourStart - (opened ? 0 : RETURN_HOURS - 1) * HOUR_MS;
  // A carrier waits for the parcel's delivery postcode, which the parcel asks the owner for, or its
  // own refuses the one stored, and nothing has answered for the parcel for a day: the providers are
  // asked daily. Adding or changing the postcode checks it at once.
  if (waitsForPostcode(parcel, now)) return lastChecked < hourStart - 23 * HOUR_MS;
  // Its own carrier dropped the parcel a week or more after its newest scan, and nothing else answers for it: daily,
  // overnight too. Opening one of its links checks it as before.
  if (!opened && droppedByCarrier(parcel, now)) return lastChecked < hourStart - 23 * HOUR_MS;
  // A lookup without an account filed under no carrier, or under one with no adapter of its own, whose
  // newest scan is over 14 days old, followed or not, while nobody watches it: daily. It stays on
  // the schedule as long as before, and opening its link queues a check as before.
  const newest = newestEvent(parcel);
  if (oneOff && (unfollowed || unwatched) && !directCarrier(String(parcel.carrier))
    && newest !== null && now.getTime() - newest > QUIET_UNFILED_AFTER_MS) {
    return lastChecked < hourStart - 23 * HOUR_MS;
  }
  // A lookup without an account filed under no carrier, or under one with no adapter of its own, that
  // nobody follows any more: every 6 hours. A provider's next answer, or a carrier recognition
  // asks, can name its carrier, or the carrier that delivers it.
  if (oneOff && unfollowed) return lastChecked < hourStart - (UNFILED_ONE_OFF_HOURS - 1) * HOUR_MS;
  // A lookup without an account that nobody opened in the last hour and that has no alert on:
  // every 6 hours, when nobody reads it. A number no carrier is known for asks every provider in
  // turn. Opening its link still queues a check at once.
  if (oneOff && unwatched) return lastChecked < hourStart - (UNWATCHED_HOURS - 1) * HOUR_MS;
  if (unseen !== null) {
    // Hourly, then every 6 h, daily, then weekly, around the clock.
    return lastChecked < hourStart - (unseenIntervalHours(unseen, opened) - 1) * HOUR_MS;
  }
  // Still at its label a week after its newest scan or its addition, or after 12 failed checks in a row: every 6 hours,
  // whoever waits for it, unless it is expected today. Opening a link checks it hourly.
  if (!opened && stuckAtLabel(parcel, now) && !expectedToday(parcel, now)) {
    return lastChecked < hourStart - (STALE_LABEL_HOURS - 1) * HOUR_MS;
  }
  // On its way without a scan for two weeks: every 6 hours too, whoever waits for it, unless it is expected today.
  // Opening a link checks it at its own cadence.
  if (!opened && standsStill(parcel, now) && !expectedToday(parcel, now)) {
    return lastChecked < hourStart - (STILL_HOURS - 1) * HOUR_MS;
  }
  // Held on its way back: every 6 hours too, whoever waits for it. Opening a link checks it at its own cadence.
  if (!opened && returnHeld(parcel)) return lastChecked < hourStart - (RETURN_HOURS - 1) * HOUR_MS;
  // An account's parcel nobody waits for: no notification or delivery email reaches anyone for it, and neither the
  // account's apps nor one of its links were opened in the last hour: every 6 hours, out for delivery too. Opening
  // the apps puts it back on its cadence at the next run.
  if (unwatched) return lastChecked < hourStart - (UNWATCHED_HOURS - 1) * HOUR_MS;
  // Out for delivery, the news is the delivery. A carrier's own adapter is cheap and as fresh as
  // the carrier, so it is asked every 2 minutes, every 5 while its lookups open a browser, unless
  // the carrier sets a longer interval of its own. A universal provider has quotas and publishes
  // scans late, so it keeps the regular cadence. Until shortly before a delivery window opens, the
  // regular cadence still catches a changed slot, as it does a round from an earlier day, and
  // until 06:00 on the carrier's clock, a round sorted overnight.
  const delivering = parcel.current_stage === 'out_for_delivery' && deliveringToday(parcel, now);
  // A provider alone answers for it: hourly, every 3 hours once it has not moved for a day. Out for
  // delivery today it keeps the regular cadence, at the providers' own spacing.
  if (answeredByProviderAlone(parcel) && !delivering) {
    const quiet = newest !== null && now.getTime() - newest >= PROVIDED_QUIET_AFTER_MS;
    return lastChecked < hourStart - ((quiet ? PROVIDED_QUIET_HOURS : 1) - 1) * HOUR_MS;
  }
  // A round without a delivery window slows once Peek has stored nothing new of it for LAST_MILE_QUIET_MS, and
  // leaves the last mile after twice as long; one with a window is asked through it.
  const opens = delivering ? deliveryWindowOpens(parcel) : null;
  const quiet = opens === null ? quietFor(parcel, now) : 0;
  const lastMile = delivering && !minimum && answeredByCarrier(parcel)
    && (opens === null || now.getTime() >= opens - BEFORE_WINDOW_MS)
    && DateTime.fromJSDate(now, { zone: carrierClock(parcel) }).hour >= LAST_MILE_FROM_HOUR
    && quiet < 2 * LAST_MILE_QUIET_MS;
  const intervalMinutes = !lastMile ? Math.max(10, minimum ?? 0)
    : Math.max(checkedInBrowser(parcel) ? BROWSER_LAST_MILE_MINUTES : LAST_MILE_MINUTES, quiet >= LAST_MILE_QUIET_MS ? QUIET_LAST_MILE_MINUTES : 0);
  const activity = lastActivity(parcel);
  const idleAfter = NOT_YET_MOVING.has(String(parcel.current_stage)) ? EARLY_IDLE_AFTER_MS : IDLE_AFTER_MS;
  const idle = activity !== null && now.getTime() - activity >= idleAfter;
  // Up to every 10 minutes, and on the last mile every 2 or 5, only while someone has the parcel on screen, or has an
  // alert on and the parcel is out for delivery, or expected today once the night is over. Otherwise hourly, as an idle
  // parcel is.
  // A list left open since the evening is watched by day alone: at night it counts as an alert.
  const onScreen = waiting === undefined || waiting === 'on_screen' || (waiting === 'left_open' && !atNight(parcel, now));
  const hurried = opened || onScreen || (waiting !== 'opened' && (delivering || expectedDayBegun(parcel, now)));
  // A round from an earlier day is over, and the carrier's next scan starts another: until then, hourly, whoever waits
  // for the parcel, unless the carrier expects it today. Opening a link checks it as one on screen.
  const roundOver = parcel.current_stage === 'out_for_delivery' && !delivering && !opened && !expectedToday(parcel, now);
  const byTheMinute = hurried && !idle && !roundOver;
  // After a failed check, the last mile waits LAST_MILE_BACKOFF_MS. Routing already holds a parcel
  // that long when its carrier's lookup fails; the error the check saved holds the others, a lookup
  // outside routing (Amazon Shipping) or the carrier's answer without the parcel's progress. The
  // carrier's next answer clears the error, and the 2-minute checks resume.
  if (byTheMinute && lastMile && parcel.sync_status === 'error' && now.getTime() - lastChecked < LAST_MILE_BACKOFF_MS) return false;
  // Compare schedule windows so request duration does not skip the next tick. A carrier's own
  // interval opens at the parcel's minute, as its hour does.
  const window = !byTheMinute ? hourStart
    : minimum ? parcelWindowStart(parcel, now, intervalMinutes) : windowStart(now.getTime(), intervalMinutes);
  if (!(lastChecked < window)) return false;
  return byTheMinute && lastMile ? 'last_mile' : true;
}

/**
 * Whether the carrier tracking the parcel, which answered for its number, said at its last check that it holds no such
 * parcel, nothing else answering either, CARRIER_DROPS_AFTER_MS or more after its newest scan: it dropped the parcel's
 * history, which stays saved.
 */
export function droppedByCarrier(parcel: JsonObject, now: Date): boolean {
  const routing = storedRouting(parcel);
  const carrier = deliveringCarrier(parcel);
  const kind = routing.failures[carrier]?.kind;
  const newest = newestEvent(parcel);
  return parcel.sync_status === 'error' && (kind === 'not_found' || kind === 'no_history')
    && routing.confirmed_carrier === carrier && newest !== null && now.getTime() - newest >= CARRIER_DROPS_AFTER_MS;
}

/**
 * Whether the parcel stays at its label as far as the schedule goes: pending or registered with no new scan for
 * STALE_LABEL_AFTER_MS since its newest one or its addition, or after LABEL_FAILED_CHECKS failed checks in a row.
 */
function stuckAtLabel(parcel: JsonObject, now: Date): boolean {
  const stage = String(parcel.current_stage ?? 'pending');
  if (stage !== 'pending' && stage !== 'registered') return false;
  const activity = lastActivity(parcel);
  if (activity !== null && now.getTime() - activity >= STALE_LABEL_AFTER_MS) return true;
  return storedRouting(parcel).consecutive_failures >= LABEL_FAILED_CHECKS;
}

/**
 * Whether a parcel on its way (STILL_STAGES) has had no scan for STILL_AFTER_MS and was not added since. A scan whose
 * carrier gives its day or local clock alone is on no instant, so its day counts beside the others'.
 */
function standsStill(parcel: JsonObject, now: Date): boolean {
  if (!STILL_STAGES.has(String(parcel.current_stage))) return false;
  const activity = lastActivity(parcel);
  const local = isRecord(parcel.carrier_data) ? String(parcel.carrier_data.last_update_local ?? '').slice(0, 10) : '';
  return activity !== null && now.getTime() - Math.max(activity, Date.parse(local) || 0) >= STILL_AFTER_MS;
}

/**
 * A carrier asks for the delivery postcode (`routing.input_needed`): one that knows the number,
 * whether the parcel is filed under it yet or not, or the parcel's own while the parcel has none; or
 * the parcel's own refuses the one stored (`routing.postcode_refused`), unless it only finds no parcel yet with one
 * Peek gave it (`given_postcode.missed_at`), which can still be right; or a provider asks for it
 * (`routing.provider_input_needed`, which a check keeps only while the parcel holds no postcode or the one it refused).
 * It counts only once no source has answered for the parcel for POSTCODE_UNANSWERED_MS since it was added, as a
 * provider may track it without one.
 */
function waitsForPostcode(parcel: JsonObject, now: Date): boolean {
  const routing = storedRouting(parcel);
  const needed = routing.input_needed;
  const neededBy = isRecord(needed) && needed.field === 'dpdPostcode' && typeof needed.carrier === 'string' ? needed.carrier : null;
  const postcode = typeof parcel.dpd_postcode === 'string' && parcel.dpd_postcode.trim() !== '';
  const waits = (neededBy !== null && neededBy !== parcel.carrier)
    || (postcode ? routing.postcode_refused?.carrier === parcel.carrier && !routing.given_postcode?.missed_at : neededBy === parcel.carrier)
    || routing.provider_input_needed?.field === 'dpdPostcode';
  const answered = Math.max(Date.parse(String(routing.last_success_at ?? '')) || 0, Date.parse(String(parcel.created_at ?? '')) || 0);
  return waits && !(now.getTime() - answered < POSTCODE_UNANSWERED_MS);
}

/**
 * The carrier summaries a return holds over while the scans after it only carry the parcel back: in transit, at
 * customs, or a problem, which some carriers sum a return up as. A return the summary states ends the checks.
 */
const RETURN_HOLDING_SUMMARIES: ReadonlySet<string> = new Set(['in_transit', 'customs', 'exception']);

/** Scans newest first, those of one instant as `laterAtOneInstant` orders them. */
function newestScanFirst(left: JsonObject, right: JsonObject): number {
  return String(right.occurred_at).localeCompare(String(left.occurred_at)) || laterAtOneInstant(instantScan(left), instantScan(right));
}

/** A stored row as `laterAtOneInstant` orders it, its source's order kept with what was stored of it. */
function instantScan(event: JsonObject): InstantScan {
  return { stage: event.stage, tie: isRecord(event.raw_data) ? event.raw_data.tie_order : undefined };
}

/**
 * Whether the parcel is returned only because the scans after its return carry it back, over a summary in
 * transit, at customs or of a problem (`return_held`): it stays on the schedule, since a delivery round, a
 * problem or a new label after the return ends the hold.
 */
function returnHeld(parcel: JsonObject): boolean {
  return parcel.current_stage === 'returned' && isRecord(parcel.carrier_data) && parcel.carrier_data.return_held === true;
}

/**
 * A parcel returned lately, still checked until `return_followed_until` (RETURN_FOLLOWED_MS): the carrier's next
 * answer may call the return off, or a scraper fix read it as another stage.
 */
function followedReturn(parcel: JsonObject, now: Date): boolean {
  const until = isRecord(parcel.carrier_data) ? Date.parse(String(parcel.carrier_data.return_followed_until ?? '')) : Number.NaN;
  return parcel.current_stage === 'returned' && until > now.getTime();
}

/**
 * A delivery only a provider reported, which the parcel's carrier did not show: checked
 * daily until `unconfirmed_delivery_until`, in case the carrier disputes it.
 */
function unconfirmedDelivery(parcel: JsonObject, now: Date): boolean {
  const until = isRecord(parcel.carrier_data) ? Date.parse(String(parcel.carrier_data.unconfirmed_delivery_until ?? '')) : Number.NaN;
  return parcel.current_stage === 'delivered' && until > now.getTime();
}

/**
 * A delivery the parcel's own carrier reported lately: checked daily until `delivery_followed_until`
 * (DELIVERY_FOLLOWED_MS after the delivery's scan), as the carrier can scan a return or a problem after it.
 */
function followedDelivery(parcel: JsonObject, now: Date): boolean {
  const until = isRecord(parcel.carrier_data) ? Date.parse(String(parcel.carrier_data.delivery_followed_until ?? '')) : Number.NaN;
  return parcel.current_stage === 'delivered' && until > now.getTime();
}

/**
 * A delivery the parcel's own carrier just reported without its time (`delivery_untimed_at`, when the check read it),
 * so its row holds the check's time: GOFO's summary says delivered up to an hour before its scan does. It is checked
 * hourly until the scan is saved, DELIVERY_TIME_AWAITED_MS at most, then as any other delivery.
 */
function awaitsDeliveryTime(parcel: JsonObject, now: Date): boolean {
  const since = isRecord(parcel.carrier_data) ? now.getTime() - Date.parse(String(parcel.carrier_data.delivery_untimed_at ?? '')) : Number.NaN;
  return followedDelivery(parcel, now) && since >= 0 && since < DELIVERY_TIME_AWAITED_MS;
}

/** Whether the newest delivery among a parcel's rows has no time of its carrier's, only the check's. */
function untimedDelivery(rows: readonly JsonObject[]): boolean {
  const newest = rows.filter((row) => row.stage === 'delivered' && Number.isFinite(Date.parse(String(row.occurred_at ?? ''))))
    .sort((left, right) => Date.parse(String(right.occurred_at)) - Date.parse(String(left.occurred_at)))[0];
  return newest?.observed_without_provider_timestamp === true
    || (isRecord(newest?.raw_data) && newest.raw_data.observed_without_provider_timestamp === true);
}

/**
 * Until when a delivery the parcel's own carrier reported is followed (`followedDelivery`): DELIVERY_FOLLOWED_MS after
 * the newest delivery among its rows, when that is still ahead. A parcel added long after its delivery is not followed.
 */
function deliveryFollowedUntil(rows: readonly JsonObject[], now: Date): string | undefined {
  const delivered = Math.max(Number.NEGATIVE_INFINITY, ...rows.filter((row) => row.stage === 'delivered')
    .map((row) => Date.parse(String(row.occurred_at ?? ''))).filter(Number.isFinite));
  const until = delivered + DELIVERY_FOLLOWED_MS;
  return until > now.getTime() ? new Date(until).toISOString() : undefined;
}

/**
 * How long a due parcel has been due, from the minute it came due. A parcel stays due from the moment
 * its cadence comes round until its check, so a search between its last check, or its addition, and
 * now finds that minute; parcels that came due in the same minute have waited as long. 0 for one that
 * came due this minute. A wait its last check set (`quiet_until`) that has not run out but no longer
 * holds it ended early, at the scraper release this server brought or at the owner's input, which the
 * search cannot see: the parcel came due no sooner than `startedAt`, when the sync service started.
 */
function overdueMs(parcel: JsonObject, dueAt: (parcel: JsonObject, at: Date) => boolean, now: Date, startedAt: number): number {
  const minute = (at: number) => new Date(at * 60_000);
  const checked = Date.parse(String(parcel.last_synced_at ?? parcel.created_at ?? ''));
  const endedEarly = Date.parse(String(storedRouting(parcel).quiet_until ?? '')) > now.getTime();
  let low = Math.floor((endedEarly ? Math.max(checked, startedAt) : checked) / 60_000);
  let high = Math.floor(now.getTime() / 60_000);
  if (!(low < high) || !dueAt(parcel, minute(high))) return 0;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (dueAt(parcel, minute(middle))) high = middle;
    else low = middle;
  }
  return now.getTime() - high * 60_000;
}

/** When a scheduled run was, and the parcels of one kind it found due, by id, with the instant the measure counts each from. */
interface DueRecord {
  readonly at: number;
  readonly since: Map<string, number>;
}

/**
 * Sets in `late`, by id, how long each of these due parcels of one kind has been due, plus `headStart`, and
 * returns how long the longest-waiting of them has been due (overdueMs). One the kind's last run found not due
 * (`lastDue`) counts as due since that run at most: its cadence has quickened since, as a lookup's does when its link is
 * opened or an account's parcels' when its owner comes back, and the search reads the quicker cadence back to its last
 * check, over hours nobody waited for it. It counts from there in the runs after it too, until its check: `found` has
 * each one's instant for the next. `late` keeps those hours, so the run's order is the same. One its carrier's limits
 * held back since it came due (carrierLimits.ts) is measured apart, in `heldBack`, by carrier: hours of them would hide
 * a run's delay. Without `heldBack` it is measured with the others. `tooLate` has the others due for LATE_CHECK_MS or
 * more, by id, with how long.
 * The wait is `null`, and `tooLate` empty, at the kind's first run since the server's start: a cadence that quickened meanwhile would read as
 * hours late. One that run leaves unchecked still reads so at the next, as a parcel really late since before the start does.
 */
async function measureOverdue(
  parcels: Iterable<JsonObject>,
  dueAt: (parcel: JsonObject, at: Date) => boolean,
  now: Date,
  startedAt: number,
  late: Map<string, number>,
  lastDue: DueRecord | undefined,
  headStart = 0,
  heldBack?: Map<string, number>,
): Promise<{ longest: number | null; found: DueRecord; tooLate: Array<[id: string, waited: number]> }> {
  let longest = 0;
  const tooLate: Array<[id: string, waited: number]> = [];
  const found: DueRecord = { at: now.getTime(), since: new Map() };
  await inTurns(parcels, (parcel) => {
    const overdue = overdueMs(parcel, dueAt, now, startedAt);
    const id = String(parcel.id);
    late.set(id, overdue + headStart);
    const from = Math.min(now.getTime(), Math.max(now.getTime() - overdue, lastDue ? lastDue.since.get(id) ?? lastDue.at : -Infinity));
    found.since.set(id, from);
    const waited = now.getTime() - from;
    const carrier = heldBack ? limitedBy(parcel, now) : undefined;
    if (heldBack && carrier !== undefined && carrierLimits.heldBackSince(carrier, from)) {
      heldBack.set(carrier, Math.max(heldBack.get(carrier) ?? 0, waited));
      return;
    }
    longest = Math.max(longest, waited);
    if (waited >= LATE_CHECK_MS) tooLate.push([id, waited]);
  });
  return lastDue ? { longest, found, tooLate } : { longest: null, found, tooLate: [] };
}

/**
 * Whether opening a one-off parcel's link should queue a check: only when the
 * schedule's cadence for the parcel has come round, including for a lookup
 * that left the schedule because nobody has seen its number, which someone
 * looking gets daily rather than weekly. Reading a link never checks a carrier
 * more often than that, however often it is polled. A lookup whose delivery waited for
 * its reader is due at once (`carriersForReader`).
 */
export function isOpenedParcelSyncDue(parcel: JsonObject, now: Date): boolean {
  const open = !['delivered', 'returned'].includes(String(parcel.current_stage))
    || parcel.last_status_text === 'TO_BE_DELIVERED' || unconfirmedDelivery(parcel, now) || returnHeld(parcel)
    || followedReturn(parcel, now) || followedDelivery(parcel, now);
  return open && parcel.archived_at == null
    && (carriersForReader(parcel, now.getTime()).length > 0 || isScheduledTrackingSyncDue(parcel, now, { opened: true }));
}

export interface TrackingAdapter {
  fetchUniversal?(source: UniversalSource, trackingNumber: string, timeoutMs: number, dpdPostcode?: string | null, timezone?: string | null, carrier?: string | null): Promise<CarrierResult>;
  /** A carrier's cheap check of whether it knows a number (carrier.json `tracking.recognition`). */
  recognize?(carrierId: string, trackingNumber: string, context?: TrackingContext): Promise<Recognition>;
  recognizeBrowser?(carrierId: string, trackingNumber: string, context?: TrackingContext, previousError?: unknown): Promise<Recognition>;
  /** Whether the carrier is tracked only through its own browser, which fails every parcel alike when it is down. */
  browserOnly?(carrierId: string): boolean;
  /** Whether the carrier enters some scans at their planned time, which its own lookup holds back until due. */
  plannedScans?(carrierId: string): boolean;
  /** Whether the adapter left the carrier alone by its own choice (shopApi/pace.ts): that says nothing of the carrier to other checks. */
  turnedAway?(error: unknown): boolean;
  /**
   * `language`: the parcel owner's app language, in which a carrier that words its scans in several answers.
   * `postcodeCountry`: the country of a postcode from outside the carrier's home country.
   */
  fetch(
    carrierId: string,
    trackingNumber: string,
    trackingUrl: string | null,
    dpdPostcode?: string | null,
    language?: string | null,
    postcodeCountry?: string | null,
    phoneDigits?: string | null,
  ): Promise<CarrierResult>;
}

/**
 * The carrier lookups given more than their adapter's default budget, up to the minute an adapter takes at most.
 * Australia Post keeps 15 s of each browser read for the transport, so its 45 s left the browser service 30 s for
 * both reads; behind its bot check, the second read, through a residential proxy, needs longer.
 */
export const CARRIER_LOOKUP_BUDGET_MS: Readonly<Partial<Record<string, number>>> = { 'australia-post': 60_000 };

export class CarrierTrackingAdapter implements TrackingAdapter {
  constructor(
    readonly universal = new UniversalTracker({ environment: hostAdapterEnvironment(), providers: ['Track123', ...UNIVERSAL_SOURCES] }),
    readonly registry: AdapterRegistry = createAdapterRegistry(),
    readonly recorder: StepRecorder = hostStepRecorder(),
  ) {}

  async fetchUniversal(source: UniversalSource, trackingNumber: string, timeoutMs: number, dpdPostcode?: string | null, timezone?: string | null, carrier?: string | null): Promise<CarrierResult> {
    // No signal or country hint: the timeout bounds the call, and providers are sent no country.
    return this.universal.fetchSource(source, trackingNumber, timeoutMs, dpdPostcode ?? null, timezone ?? null, undefined, null, carrier ?? null);
  }

  async recognize(carrierId: string, trackingNumber: string, context?: TrackingContext): Promise<Recognition> {
    const registered = this.registry.for(carrierId);
    if (!registered?.recognize) throw new RangeError(`${carrierId} cannot recognize a number`);
    return await withLookupPurpose('recognition', () => registered.recognize!(trackingNumber, context));
  }

  recognizeBrowser = recognizeBrowser;

  browserOnly(carrierId: string): boolean {
    const steps = this.registry.for(carrierId)?.steps ?? [];
    // A retry after the browser asks it again in a fresh context, within the same deadline.
    return steps[0] === 'browser' && steps.every((step) => step === 'browser' || step === 'retry');
  }

  plannedScans(carrierId: string): boolean {
    return this.registry.has(carrierId) && this.registry.for(carrierId)?.plannedScans === true;
  }

  async fetch(
    carrierId: string,
    trackingNumber: string,
    trackingUrl: string | null,
    dpdPostcode?: string | null,
    language?: string | null,
    postcodeCountry?: string | null,
    phoneDigits?: string | null,
  ): Promise<CarrierResult> {
    const prefetched = !trackingUrl && !dpdPostcode && !phoneDigits ? takeBrowserHistory(carrierId, trackingNumber) : undefined;
    if (prefetched) return dateLocalClocks(carrierId, normalizeCarrierResult(prefetched));
    if (usesRoyalBrowser(carrierId)) await requireRoyalBrowser(carrierId, 'tracking');
    // A lookup that answered with an empty result is recorded as one without history (withHeldLookups).
    const budgetMs = CARRIER_LOOKUP_BUDGET_MS[carrierId];
    return withHeldLookups(carrierId, () => trackCarrier(carrierId, carrierLookupInput(trackingNumber, trackingUrl, dpdPostcode ?? null, postcodeCountry, language, phoneDigits), {
      registry: this.registry, universal: this.universal, recorder: this.recorder, ...(budgetMs ? { budgetMs } : {}),
    }), (result) => !usable(result));
  }
}

export interface SyncSummary extends JsonObject {
  checked: number;
  updated: number;
  unchanged: number;
  waiting: number;
  errors: number;
  unsupported: number;
  superseded: number;
  notifications_sent: number;
  notifications_sent_web: number;
  notifications_sent_native: number;
  notifications_sent_link_alert: number;
  notification_errors: number;
  subscriptions_expired: number;
  emails_sent: number;
  email_errors: number;
  /** A scheduled run stopped early for an account's or a lookup's check queued ahead of it, and is to be queued again. */
  gave_way?: true;
  /** A scheduled run checked every parcel it took and left lookups due beyond its share: it is queued again at once. */
  lookups_left?: true;
  /** The lookups beyond its share a scheduled run started while each lookup it had left waited for a check under way. */
  spare_lookups?: number;
  /** A scheduled run reached its 4 minutes with parcels it took left to check: it is queued again at once. */
  budget_left?: true;
  /** The re-checks a scraper release queued that a scheduled run made within its share of lookups. */
  release_checks?: number;
  /** The out-for-delivery checks a scheduled run started while a check queued ahead of it waited. */
  last_mile_first?: number;
  /** The parcels due a scheduled run left to a carrier's rest after a rate limit, past the one it takes of it, or for want
   * of room in the carrier's reads (carrierLimits.ts). */
  limit_left?: number;
  /**
   * The followed lookups a scheduled run found due when it started, and how long, in seconds, the longest-waiting of them
   * had been due (scheduled_sync_due and scheduled_sync_overdue_seconds of kind lookup), but for those a carrier's limits
   * held back (scheduled_sync_held_overdue_seconds); unset when it could not list them, the wait also at
   * the first run to list them since the server's start.
   */
  lookups_due?: number;
  lookup_overdue_s?: number;
  /**
   * The followed parcels a scheduled run found due for LATE_CHECK_MS or more by their own cadence when it started, by id,
   * accounts' and lookups', the longest waiting first, up to MAX_LATE_NAMED: the review lists those still unchecked. Not one
   * a carrier's limits held back, nor an account's number nobody has answered, whose rechecks wait for every other
   * parcel. Unset when there is none, and at the first run to list a kind since the server's start.
   */
  late_parcels?: string[];
}

/** Adds what a push dispatch did to the job's counts, each channel's sends beside the total. */
function addPushSummary(summary: SyncSummary, push: PushSummary): void {
  summary.notifications_sent += push.sent;
  summary.notification_errors += push.failed;
  summary.subscriptions_expired += push.expired;
  for (const [channel, sent] of Object.entries(push.sentByChannel ?? {}) as [PushChannel, number][]) {
    summary[`notifications_sent_${channel}`] += sent;
  }
}

export function emptySyncSummary(): SyncSummary {
  return {
    checked: 0,
    updated: 0,
    unchanged: 0,
    waiting: 0,
    errors: 0,
    unsupported: 0,
    superseded: 0,
    notifications_sent: 0,
    notifications_sent_web: 0,
    notifications_sent_native: 0,
    notifications_sent_link_alert: 0,
    notification_errors: 0,
    subscriptions_expired: 0,
    emails_sent: 0,
    email_errors: 0,
  };
}

const UNANNOUNCED_PHRASES = [
  'did not return the requested parcel',
  'no parcel found',
  'not announced',
  'not found yet',
  'not registered',
  'shipment not found',
  'tracking number not found',
  'unknown tracking number',
];

/**
 * Whether a failed lookup is the answer that the number is not known yet. An error of the scraper says so by its kind,
 * whatever its status: a carrier whose tracker has moved answers 404 too, and that says nothing of the parcel. Only an
 * error without a kind is read by its status and its words.
 */
export function isUnannouncedTrackingError(error: unknown): boolean {
  const kind = carrierErrorKind(error);
  if (kind) return kind === 'not_found';
  const seen = new Set<unknown>();
  let current = error;
  while (current && !seen.has(current)) {
    seen.add(current);
    if (typeof current === 'object' && current !== null) {
      const status = 'status' in current ? Number(current.status)
        : 'statusCode' in current ? Number(current.statusCode)
          : 0;
      if (status === 404) return true;
    }
    const message = String(current).toLocaleLowerCase('en-US').trim().split(/\s+/).join(' ');
    if (UNANNOUNCED_PHRASES.some((phrase) => message.includes(phrase))) return true;
    current = current instanceof Error ? current.cause : null;
  }
  return false;
}

/** The last leg's stages, and the stages a summary its carrier left behind a scan of that leg still reads. */
const LAST_LEG_STAGES = new Set(['out_for_delivery', 'ready_for_pickup', 'delivered']);
const BEFORE_LAST_LEG_STAGES = new Set(['pending', 'registered', 'accepted', 'in_transit', 'customs']);

/**
 * A summary whose words read a stage before the last leg, beside a scan that took the parcel on to it: Australia
 * Post's article still "In transit" beside its "Onboard for delivery" scan. A summary in words no rule reads keeps
 * them ("Your parcel will be delivered today").
 */
function summaryBehindScan(summary: string, event: JsonObject): boolean {
  if (summary === '' || !LAST_LEG_STAGES.has(String(event.stage))) return false;
  const read = classifyStage(summary, 'pending');
  return read.source !== 'none' && BEFORE_LAST_LEG_STAGES.has(read.stage);
}

/**
 * A summary in the words of a scan placed by its words that reads a delivery that did not happen or a problem, beside a
 * summary short of the end: the summary's stage is then the adapter's fallback, not that scan's (DHL eCommerce Spain's
 * shipment state, still out for delivery beside a later scan saying delivery was not possible). Only such a scan: after
 * the scraper's `resolveResult`, a scan the adapter left in no stage and one it staged by the same wording rules read
 * alike, and an adapter's delivered or out-for-delivery summary over a scan it worded otherwise is its own choice.
 */
function summaryNamesWordedSetback(summary: string, summaryStage: string | null, event: JsonObject | undefined): boolean {
  return event !== undefined && summary !== '' && summaryStage !== null && !['delivered', 'returned'].includes(summaryStage)
    && ['failed_attempt', 'exception'].includes(String(event.stage)) && String(event.description ?? '').trim() === summary
    && isRecord(event.raw_data) && String(event.raw_data.stage_source ?? '').startsWith('wording');
}

/**
 * Scans a delivery or return follows at once: the delivery round, or the end's own scan. A failed attempt or a parcel
 * waiting at a pickup point can wait days for its end.
 */
const END_EVE_STAGES = new Set(['out_for_delivery', 'delivered', 'returned']);

/**
 * When a carrier's first answer for a parcel states a delivery or return no scan shows, right after a scan of its eve
 * (`END_EVE_STAGES`) from before the parcel was added, the instant of that scan: the parcel reached its end with it,
 * not at the check (DHL's delivery back to the sender, ten days before the reader added the parcel). The end sorts
 * after a scan at the same instant. Otherwise null, and the change is dated when the check saw it: a universal
 * provider's copy may sit on a misread clock that the carrier's own scan later corrects, leaving the end behind.
 */
function endWithNewestScan(
  parcel: JsonObject, previousStage: string, current: string, rows: readonly JsonObject[], providerCopy: boolean,
): string | null {
  if (providerCopy || previousStage !== 'pending' || !['delivered', 'returned'].includes(current)) return null;
  const at = (row: JsonObject) => Date.parse(String(row.occurred_at ?? ''));
  const newest = rows.filter((row) => Number.isFinite(at(row))).reduce<JsonObject | null>(
    (latest, row) => (latest === null || at(row) > at(latest) ? row : latest), null);
  const added = Date.parse(String(parcel.created_at ?? ''));
  return newest && END_EVE_STAGES.has(String(newest.stage)) && Number.isFinite(added) && at(newest) < added
    ? new Date(at(newest)).toISOString() : null;
}

/**
 * The day an answer that is the carrier's status alone (`summary_only`) names for it, on the clock of `zone`: up to the
 * check's day there, null without one. Amazon's order page says "Delivered 5 December".
 */
function statusDay(result: CarrierResult, zone: string, checked: Date): string | null {
  if (result.summary_only !== true || (result.events ?? []).length) return null;
  const day = scanDay({ time: result.last_update, local_time: result.last_update_local });
  return day && day <= (DateTime.fromJSDate(checked, { zone }).toISODate() ?? '') ? day : null;
}

/**
 * What an answer's own scans and summary make of a parcel: its stage, the words of the scan that tells it over the
 * summary, when the answer is from, and a return or a delivery its later scans leave standing. The parcel's stored rows
 * and an earlier carrier's scans are weighed after it.
 */
function answerStage(result: CarrierResult, carrierId: string, normalizedEvents: readonly JsonObject[], storedAhead: ReadonlySet<string>, now: Date) {
  const normalizedReportedStage = resultStage(result);
  const newestEvents = normalizedEvents.filter((event) => !datedAfterCheck(event.occurred_at, 'UTC', now)
    && !storedAhead.has(scanKey(event))).sort(newestScanFirst);
  // A scan no rule reads yet is pending; it does not undo the progress
  // of the scans before it.
  const progressEvent = newestEvents.find((event) => event.stage !== 'pending');
  const latestEventStage = newestEvents[0] ? String(newestEvents[0].stage) : null;
  // A summary in the stage of one of the newest scans in a stage read that instant in the
  // carrier's order, which the apps follow only within a stage: the parcel reads it by delivery
  // progress, as the apps do.
  const summaryOfTie = progressEvent !== undefined && newestEvents.some((event) => event.occurred_at === progressEvent.occurred_at
    && event.stage === normalizedReportedStage);
  const summaryText = String(result.last_status_text ?? '').trim();
  // A summary naming the newest scan, placed by its words as a delivery that did not happen or a problem.
  const summaryOfWordedScan = progressEvent !== undefined
    && summaryNamesWordedSetback(summaryText, normalizedReportedStage, progressEvent);
  // A provider's explicit non-pending summary can be newer than its last
  // timestamped milestone. Timed progress remains authoritative only
  // while the provider's summary is still pending.
  const normalizedSelectedStage = normalizedReportedStage && result.status !== 'pending'
    ? summaryOfTie || summaryOfWordedScan ? String(progressEvent.stage) : normalizedReportedStage
    : (progressEvent ? String(progressEvent.stage) : null) ?? normalizedReportedStage ?? latestEventStage;
  // The scan that sets the stage over a pending summary tells it too: Royal Mail's "Pending"
  // summary beside its customs scans would say otherwise.
  // So does it over a summary naming another scan of its instant in another stage, which the apps
  // list after it (GLS Spain's "At delivery agency" written beside its "Out for delivery" of that minute).
  const tiedScanNamed = progressEvent !== undefined && summaryOfTie && normalizedSelectedStage === progressEvent.stage
    && newestEvents.some((event) => event.occurred_at === progressEvent.occurred_at && event.stage !== progressEvent.stage
      && String(event.description ?? '').trim() === summaryText);
  // So does it over a summary left behind it (`summaryBehindScan`).
  const scanText = progressEvent && normalizedSelectedStage === progressEvent.stage && (tiedScanNamed
    || (result.status === 'pending' && normalizedSelectedStage !== normalizedReportedStage)
    || summaryBehindScan(summaryText, progressEvent))
    ? String(progressEvent.description ?? '').trim() || null : null;
  const summaryAt = Date.parse(eventTimestamp(result.last_update, resultTimezone(carrierId, result)) ?? '');
  const answeredAt = Math.max(...[Date.parse(String(newestEvents[0]?.occurred_at ?? '')), summaryAt].filter(Number.isFinite));
  // A return holds while the scans after it only carry the parcel back, as the apps read it
  // (`currentScan`): a summary in transit, at customs or of a problem then brings no delivery.
  const current = RETURN_HOLDING_SUMMARIES.has(String(normalizedSelectedStage)) || MOVING_STAGES.has(String(normalizedSelectedStage))
    ? currentScan(newestEvents.filter((event) => event.stage !== 'pending')) : undefined;
  const returned = current?.stage === 'returned' && RETURN_HOLDING_SUMMARIES.has(String(normalizedSelectedStage)) ? current : undefined;
  // So does a delivery the carrier's own answer brings with the scan on the way it logs within the hour after it,
  // as a parcel already saved delivered stays (`movedAfterDelivery`). A provider's answer could never take the
  // delivery back, and a parcel ready for pickup within the hour still waits for its reader, unless the summary
  // is older than the delivery, the newest scan: the reader has collected it.
  const deliveredAt = current?.stage === 'delivered' ? Date.parse(String(current.occurred_at)) : NaN;
  const closed = typeof result.tracking_provider !== 'string' && answeredAt - deliveredAt < MOVED_AFTER_DELIVERY_MS
    && (normalizedSelectedStage !== 'ready_for_pickup' || (answeredAt === deliveredAt && summaryAt < deliveredAt)) ? current : undefined;
  return { reportedStage: normalizedReportedStage, selectedStage: normalizedSelectedStage, scanText, newestEvents, answeredAt, returned, closed };
}

/**
 * What a carrier's answer alone would make of a parcel nothing is stored for, as its check's end would, for the parcel's
 * page while that check still asks others (earlyAnswer.ts). Null when it shows no scan or stage yet, when it is a reused
 * number's earlier parcel, and with a delivery or a return, which the check's end alone tells.
 */
export function earlyAnswer(parcel: JsonObject, given: CarrierResult, carrierId: string, now: Date): EarlyAnswer | null {
  if (typeof given.tracking_provider === 'string' || oldLabel(parcel.created_at, given)) return null;
  const result = withoutFutureSummary(hasUnresolvedDirectCurrent(carrierId, given, now)
    ? { ...given, direct_local_fallback: true } : given, carrierId, now);
  const built = buildEvents(parcel, result, carrierId, now);
  const answer = answerStage(result, carrierId, built, new Set(), now);
  const selected = answer.returned ?? answer.closed;
  const selectedStage = selected ? String(selected.stage) : answer.selectedStage;
  const rows = built.filter((row) => !datedAfterCheck(row.occurred_at, 'UTC', now));
  if (!rows.length || !selectedStage || rows.some((row) => row.stage === 'delivered' || row.stage === 'returned')) return null;
  const summary = (selected ? String(selected.description ?? '').trim() : answer.scanText) || result.last_status_text || null;
  const stage = newestScanStage(stageShown(selectedStage, rows, now, []), parcel, { text: summary,
    lastUpdate: eventTimestamp(result.last_update, resultTimezone(carrierId, result)), earlier: undefined }, rows, now, []);
  if (['pending', 'delivered', 'returned'].includes(stage)) return null;
  const text = (stage !== selectedStage ? shownScanText(summary, stage, rows, now, []) : null) ?? summary;
  return { stage, text, events: rows.map(({ raw_data: data, ...row }) => {
    const raw = isRecord(data) ? data : {};
    // As a link reads a stored row (parcel_link_view), without the instant it was stored.
    return { id: randomUUID(), ...row, point: raw.point, time: raw.time, local_time: raw.local_time,
      observed: raw.observed_without_provider_timestamp, recipient_action: raw.recipient_action, return_state: raw.return_state,
      tie_order: raw.tie_order, stage_source: raw.stage_source, kept_stage: raw.kept_stage, retimed_from: raw.retimed_from,
      provider_code: raw.provider_code, written_at: raw.written_at };
  }) };
}

/**
 * Where a status known by its day alone stands: after every step of that day, so at the day's last second, or at the
 * check when the day isn't over. A stored row past that day which the check found the status after doesn't pass it.
 */
function endOfDay(day: string, zone: string, stored: readonly JsonObject[], checked: Date): Date {
  const last = DateTime.fromISO(day, { zone }).endOf('day').startOf('second').toMillis();
  const newest = Math.max(...stored.filter((row) => !String(row.provider_event_id ?? '').startsWith('app:'))
    .map((row) => Date.parse(String(row.occurred_at ?? ''))).filter(Number.isFinite));
  return new Date(Math.min(checked.getTime(), Math.max(last, newest + 1_000)));
}

export function buildEvents(
  parcel: JsonObject,
  result: CarrierResult,
  sourceCarrierId?: string,
  observedAt?: Date,
  beside: readonly JsonObject[] = [],
): JsonObject[] {
  const reportedCurrent = resultStage(result);
  const current = reportedCurrent ?? 'in_transit';
  const carrierId = sourceCarrierId ?? String(parcel.carrier ?? '');
  const timezone = resultTimezone(carrierId, result);
  const rows: JsonObject[] = [];
  // Carriers repeat a scan word for word (Chronopost logs one sort up to three
  // times in the same minute). A repeat has the same identity, and a batch that
  // holds an identity twice cannot be saved, so each scan is kept once.
  const identities = new Set<string>();
  // A universal provider's scans name it, so their rows follow its clock until a carrier writes them (eventIdentity.ts).
  // The stage change seen without a provider time names it too: no copy or clock rule reads that row.
  const providerCopy = carrierId === 'unknown' && typeof result.tracking_provider === 'string';
  const provider = providerCopy ? { [UNIVERSAL_PROVIDER]: result.tracking_provider } : {};
  // A scan the carrier dates by its day alone, with no clock (NACEX's calendar headings), is
  // dated in the carrier's order, newest first: a second after the scan listed after it when
  // that one is of the same day, else at the start of its day on the carrier's home clock, the
  // one the scraper dates its wall clocks on. A catalog zone of UTC would start a USPS day on
  // the evening before for a reader in the United States. A universal provider's copy of such a
  // scan starts the day on the clock of the carrier it names, not on the zone its answer reads
  // clocks in (17TRACK's UTC). Scans that join the day later leave
  // those dates as they are. So is a carrier's scan on a wall clock in no zone listed after a
  // dated one (YunExpress's), in an answer of its own lookup that is no fallback; its identity
  // keeps the clock, so two scans of a day stay two.
  const scans = result.events ?? [];
  const named = carrierId === 'unknown' && typeof result.discovered_carrier === 'string'
    ? carrierHomeZone(result.discovered_carrier) : null;
  const dayZone = named ?? carrierHomeZone(carrierId, result) ?? timezone;
  const stamped = scans.map((raw) => eventTimestamp(raw.time, timezone) !== null);
  const newestStamped = stamped.indexOf(true);
  const ownClocks = localClockCarrier(carrierId) && typeof result.tracking_provider !== 'string' && result.direct_local_fallback !== true;
  const clockDays = scans.map((raw, index) => ownClocks && !stamped[index] && newestStamped > -1 && newestStamped < index ? clockDay(raw) : null);
  const days = scans.map((raw, index) => stamped[index] ? null : scanDay(raw) ?? clockDays[index]);
  const instants = new Array<string | null>(scans.length).fill(null);
  let older: DateTime | null = null;
  for (let index = scans.length - 1; index >= 0; index -= 1) {
    const day = days[index];
    const timed = day ? null : eventTimestamp(scans[index].time, timezone);
    if (!day && !timed) continue;
    const start = day ? DateTime.fromISO(day, { zone: dayZone }) : null;
    const at: DateTime = start
      ? older && older >= start && older < start.plus({ days: 1 }) ? older.plus({ seconds: 1 }) : start
      : DateTime.fromISO(timed!, { zone: timezone });
    instants[index] = start ? at.toUTC().toISO({ suppressMilliseconds: true }) : timed;
    older = at;
  }
  // A notice its carrier's map says keeps the stage of the scan before it takes that stage (keptNotices).
  const read = keptNotices(carrierId, scans, instants);
  const stages = scanStages(read, instants);
  // Such a scan also follows the scans of its day before it from any source, stored or of the other leg of the check
  // (`beside`: BRT gives its relay of the partner's delivery round by its day); the stages stay as read.
  const stored = storedEventIdentities(parcel);
  const worded = read.map((raw) => ({ description: String(raw.description ?? UNWORDED_STEP).trim(), location: String(raw.location ?? '').trim() }));
  const identityOf = (index: number) => providerEventId(carrierId, clockDays[index] ? read[index].local_time : days[index] ?? read[index].time,
    worded[index].location, worded[index].description);
  const firstReads = days.map((day, index) => day && !clockDays[index]
    ? dayScanFirstRead({ ...worded[index], ...provider, provider_event_id: identityOf(index) }, day, stored) : null);
  const ordered = afterSameDayScans(read, days, dayZone, instants, stages, [...stored, ...beside.map(asStoredRow)], firstReads,
    new Set(days.flatMap((day, index) => day ? [dayStep(day, worded[index].description)] : [])), observedAt);
  const dated = scanStages(read, ordered).every((stage, index) => stage === stages[index]) ? ordered : instants;
  for (const [index, raw] of read.entries()) {
    const { description, location } = worded[index];
    const occurredAt = dated[index];
    if (!occurredAt) continue;
    const identity = identityOf(index);
    if (identities.has(identity)) continue;
    identities.add(identity);
    const declaredStage = String(raw.stage ?? '');
    rows.push({
      package_id: parcel.id,
      // Historical scans must not inherit the shipment's current/final stage.
      stage: stages[index],
      description,
      location: location || null,
      occurred_at: occurredAt,
      provider_event_id: identity,
      raw_data: { ...raw, stage_source: stageSource(declaredStage, description, raw.stage_source), ...provider },
    });
  }
  const deliveryTime = current === 'delivered' && typeof result.delivered_at === 'string'
    && /[T ]\d{2}:\d{2}/.test(result.delivered_at) ? eventTimestamp(result.delivered_at, timezone) : null;
  const explicitDelivery = deliveryTime && (!observedAt || !datedAfterCheck(deliveryTime, 'UTC', observedAt)) ? deliveryTime : null;
  // A summary behind the stored scans writes no row: dated at the instant of the scan it trails, it would win the tie.
  const summaryBehind = summaryBehindStored(parcel, result, carrierId);
  // Without a scan to say it, the answer itself says that a return starts or was called off.
  const said = scans.length ? null : returnState(result as unknown as JsonObject);
  const saidReturn = said ? { [RETURN_STATE]: said } : {};
  if (rows.length === 0 && current && result.last_status_text && !summaryBehind) {
    const description = String(result.last_status_text);
    const occurredAt = explicitDelivery ?? eventTimestamp(result.last_update, timezone);
    if (occurredAt) {
      rows.push({
        package_id: parcel.id,
        stage: current,
        description,
        location: null,
        occurred_at: occurredAt,
        provider_event_id: providerEventId(carrierId, explicitDelivery ? result.delivered_at : result.last_update, '', description),
        raw_data: {
          time: explicitDelivery ? result.delivered_at : result.last_update,
          stage_source: stageSource(String(result.current_stage ?? ''), description, result.current_stage_source),
          ...saidReturn, ...provider,
        },
      });
    }
  }
  const previousStage = String(parcel.current_stage ?? 'pending');
  const previousData = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const newUpuMilestone = result.tracking_provider === 'UPU'
    && previousData.tracking_provider === 'UPU'
    && typeof result.last_update_local === 'string'
    && result.last_update_local > String(previousData.last_update_local ?? '');
  const currentAlreadyTimed = rows.some((row) => row.stage === current);
  // The saved stage can be a scan's, past the summary (`newestScanStage`): the summary the last answer gave too is no change.
  const summaryRepeated = ON_ITS_WAY.has(previousStage) && resultStage(previousData as unknown as CarrierResult) === current;
  // The summary is that scan, whose stage the parcel takes (summaryNamesWordedSetback): a row dated at the check in the
  // summary's stage would be newer and give the parcel the summary's stage at every stage change, back and forth.
  const summary = String(result.last_status_text ?? '').trim();
  const summaryIsWordedSetback = rows.some((row) => summaryNamesWordedSetback(summary, reportedCurrent, row));
  // A summary of a problem holds the return the scans carry the parcel back from (`RETURN_HOLDING_SUMMARIES`): a row
  // dated at the check in its stage would be the newest scan, a problem after the return that ends the hold.
  const summaryHoldsReturn = current === 'exception'
    && currentScan(rows.filter((row) => row.stage !== 'pending').sort(newestScanFirst))?.stage === 'returned';
  if (
    observedAt
    && !Number.isNaN(observedAt.getTime())
    && reportedCurrent !== null
    && (result.status !== 'pending' || rows.length === 0)
    && current !== 'pending'
    && ((current !== previousStage && !summaryRepeated) || newUpuMilestone)
    && !currentAlreadyTimed
    && !summaryIsWordedSetback
    && !summaryHoldsReturn
    && !summaryBehind
  ) {
    const matchingEvent = scans.find((_, index) => stages[index] === current);
    const description = String(
      matchingEvent?.description ?? result.last_status_text ?? UNWORDED_STEP,
    ).trim() || UNWORDED_STEP;
    const location = String(matchingEvent?.location ?? '').trim();
    // The day a status without scans names is that status's (Amazon's "Delivered 5 December"), not the check's.
    const day = explicitDelivery ? null : statusDay(result, dayZone, observedAt);
    const occurredAt = explicitDelivery ?? endWithNewestScan(parcel, previousStage, current, rows, providerCopy)
      ?? (day ? endOfDay(day, dayZone, storedEventIdentities(parcel), observedAt) : observedAt).toISOString();
    const declaredCurrent = String(result.current_stage ?? '');
    rows.push({
      package_id: parcel.id,
      stage: current,
      description,
      location: location || null,
      occurred_at: occurredAt,
      provider_event_id: providerEventId(
        carrierId,
        explicitDelivery ? result.delivered_at : result.tracking_provider === 'UPU'
          ? `UPU:observed:${String(matchingEvent?.local_time ?? '')}:${String(matchingEvent?.provider_code ?? '')}`
          : `observed:${previousStage}->${current}`,
        location,
        description,
      ),
      raw_data: {
        ...(result.tracking_provider === 'UPU' || result.direct_local_fallback === true ? matchingEvent : {}),
        ...(explicitDelivery ? { time: result.delivered_at } : { ...(day ? { local_time: day } : {}), observed_without_provider_timestamp: true }),
        stage_source: stageSource(
          VALID_STAGES.has(declaredCurrent) ? declaredCurrent : String(matchingEvent?.stage ?? ''),
          description,
          result.current_stage_source ?? matchingEvent?.stage_source,
        ),
        ...saidReturn, ...provider,
      },
    });
  }
  // A zone the scraper deduced gives way to the offset the carrier stated for the scan elsewhere; the identity keeps the deduced time.
  return withStatedClocks(rows, storedEventIdentities(parcel));
}

// Local-clock scans can need review even though they cannot supply a timed
// timeline row. Their observation has no persisted sample event until a feed
// establishes an instant; its identity is only used by the observation lookup.
function localStatusObservationEvents(parcel: JsonObject, result: CarrierResult, carrierId: string): JsonObject[] {
  const timezone = resultTimezone(carrierId, result);
  return (result.events ?? []).flatMap((raw): JsonObject[] => {
    if (eventTimestamp(raw.time, timezone) || typeof raw.local_time !== 'string' || !raw.local_time
      || typeof raw.stage_source !== 'string') return [];
    const description = String(raw.description ?? '').trim();
    const stage = String(raw.stage ?? '');
    if (!description || !VALID_STAGES.has(stage)) return [];
    return [{
      package_id: parcel.id,
      stage,
      description,
      provider_event_id: providerEventId(carrierId, raw.local_time, String(raw.location ?? ''), description),
      raw_data: { ...raw, stage_source: stageSource(stage, description, raw.stage_source) },
    }];
  });
}

// One sync reports a bounded sample: repeated wording is already deduplicated
// by observation key, and the row's count grows on the next sync instead.
export const MAX_STATUS_OBSERVATIONS_PER_SYNC = 32;

export interface StatusObservation extends JsonObject {
  observation_key: string;
  carrier: string;
  provider_code: string | null;
  description_normalized: string;
  language_guess: string | null;
  stage_source: string;
  chosen_stage: string;
  package_id: string;
  provider_event_id: string;
}

export function normalizeObservedDescription(description: string): string {
  return description.toLocaleLowerCase('en-US').trim().split(/\s+/).join(' ').slice(0, 500);
}

/**
 * Wording that names a shop, a postcode or an order, kept as one template: every place or order
 * shares one row the review closes once, and none is stored. Its maps still read the wording itself.
 */
const PLACE_WORDINGS: readonly (readonly [RegExp, string])[] = [
  [/^received at .+ local express(?: [a-z]{1,2}\d[a-z\d]? ?\d[a-z]{2})?$/, 'received at <store> local express <postcode>'],
  [/^order\(s\) \S+ updated to status ('[^']*')$/, 'order(s) <order> updated to status $1'],
];

function observedTemplate(description: string): string {
  const template = PLACE_WORDINGS.find(([pattern]) => pattern.test(description));
  return template ? description.replace(template[0], template[1]) : description;
}

/** How a universal provider's copy of a direct carrier's scan is observed. */
export interface CarrierCopy {
  /** The carrier whose scan it copies, which its wording is filed under. */
  carrier: string;
  /** That carrier's code for the scan: the provider's own code says nothing about the carrier's wording. */
  providerCode: string | null;
  /** The stage the parcel shows for the scan. */
  stage: string;
}

/**
 * The universal provider's scans of a check that copy a direct carrier's scan, by identity,
 * each with how it is observed (`CarrierCopy`). A copy the sync matched to a row a carrier
 * holds (its prefix, or a universal row naming no provider, which one of the parcel's carriers
 * took over: the one whose map knows the row's code and wording, `unnamedRowCarrier`, else the
 * one tracking it) copies that carrier's scan: in the row's words, or in words that carrier's
 * map knows with the row's code, it is observed with the row's code and stage, unless that map
 * reads them as another stage: then they are the provider's own (Postal Ninja's relay of Royal
 * Mail's customs sentence, matched to USPS's row in transit). An unmatched
 * copy is the scan of one of the parcel's own carriers (the one tracking it, the one it is
 * filed under, the one that handed it over) whose map gives its words the stage it was seen
 * with. Any other scan, a third carrier's a provider relays or a provider's rewording, stays
 * the provider's (`unknown`). `matched` maps an identity of the check to the stored row it
 * takes over or repeats.
 */
export function carrierCopies(
  parcel: JsonObject,
  events: readonly JsonObject[],
  stored: readonly JsonObject[],
  matched: ReadonlyMap<string, string>,
): Map<string, CarrierCopy> {
  const copies = new Map<string, CarrierCopy>();
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const filed = String(parcel.carrier ?? '');
  const tracking = typeof data.active_tracking_carrier === 'string' && data.active_tracking_carrier ? data.active_tracking_carrier : filed;
  const own = [...new Set([tracking, filed, String(data.original_carrier ?? '')])].filter(directCarrier);
  const rows = new Map(stored.map((row) => [String(row.provider_event_id ?? ''), row]));
  const code = (value: unknown) => typeof value === 'string' && value ? value : null;
  for (const event of events) {
    const id = String(event.provider_event_id ?? '');
    const stage = String(event.stage ?? '');
    const description = normalizeObservedDescription(String(event.description ?? ''));
    if (!id.startsWith('unknown:') || !stage || !description) continue;
    const row = rows.get(matched.get(id) ?? '');
    const source = String(row?.provider_event_id ?? '').split(':')[0]!;
    const holder = !row || source === 'app' ? '' : source !== 'unknown' ? source : code(row.universal_provider) ? ''
      : unnamedRowCarrier(own, code(row.provider_code), String(row.description ?? '')) ?? tracking;
    if (row && directCarrier(holder)) {
      const copy = { carrier: holder, providerCode: code(row.provider_code), stage: String(row.stage ?? '') };
      const answer = normalizeObservedDescription(String(row.description ?? '')) === description ? null
        : statusMapAnswer({ carrier: holder, providerCode: copy.providerCode, description });
      // Other words the carrier's map reads as another stage are the provider's own, not the row's scan.
      if (answer?.kind === 'mapped' && copy.stage && answer.stage !== copy.stage) continue;
      if (copy.stage && answer?.kind !== 'unknown') {
        copies.set(id, copy);
        continue;
      }
    }
    const carrier = own.find((candidate) => {
      const answer = statusMapAnswer({ carrier: candidate, providerCode: null, description });
      return answer.kind === 'mapped' && answer.stage === stage;
    });
    if (carrier) copies.set(id, { carrier, providerCode: null, stage });
  }
  return copies;
}

/** The most characters of a provider code a review row stores. */
const STORED_PROVIDER_CODE_LENGTH = 100;

/**
 * A provider code as its review row stores it: whole when it fits, otherwise its start and
 * a short hash of the whole code, so two long codes that start alike stay apart. Counted in
 * characters, as the database counts them.
 */
function storedProviderCode(code: string): string {
  const characters = [...code];
  if (characters.length <= STORED_PROVIDER_CODE_LENGTH) return code;
  const hash = createHash('sha256').update(code).digest('hex').slice(0, 12);
  return `${characters.slice(0, STORED_PROVIDER_CODE_LENGTH - hash.length - 1).join('')}…${hash}`;
}

/**
 * How one event's wording is observed: its key, carrier, code, stage source
 * and whether a map gave its stage; null without wording or stage. A universal
 * provider's copy of a carrier's scan is observed as `copies` says. A wording
 * rule scoped to the carrier behind a universal provider's scan reads it as the
 * provider's reading does (`withScopedWording`): the carrier the scan names
 * (`reporting_carrier`), else the one the answer is about (`answerCarrier`).
 */
function observedWording(event: JsonObject, fallbackCarrierId: string, copies: ReadonlyMap<string, CarrierCopy>, answerCarrier: string | null) {
  const raw = isRecord(event.raw_data) ? event.raw_data : {};
  const source = typeof raw.stage_source === 'string' ? raw.stage_source : '';
  const description = normalizeObservedDescription(String(event.description ?? ''));
  const eventId = String(event.provider_event_id ?? '');
  const copy = copies.get(eventId);
  const chosenStage = copy?.stage ?? String(event.stage ?? '');
  if (!source || !description || !chosenStage) return null;
  // Every provider event id is prefixed with the carrier that served it, so a
  // timeline merged from two carriers keeps each wording with its own.
  const carrier = (copy?.carrier ?? (eventId.split(':')[0] || fallbackCarrierId)).slice(0, 100);
  if (!carrier) return null;
  const code = copy ? copy.providerCode : raw.provider_code;
  const wholeCode = typeof code === 'string' && code ? code : null;
  const wording = observedTemplate(description);
  // The maps read the whole code, and it keys the row: two codes that start alike never share one.
  const key = createHash('sha256')
    .update(JSON.stringify([carrier, wholeCode ?? '', wording]))
    .digest('hex');
  const observation = { carrier, provider_code: wholeCode, description_normalized: description, chosen_stage: chosenStage };
  const named = typeof raw.reporting_carrier === 'string' ? carrierIdFromName(raw.reporting_carrier) ?? null : answerCarrier;
  const provider = typeof raw[UNIVERSAL_PROVIDER] === 'string' ? raw[UNIVERSAL_PROVIDER] : null;
  const scope = copy ? {} : { carrier: named, provider };
  const mapped = source === 'carrier_map'
    || (copy ? carrierMapAgrees(observation) : universalMapAgrees(observation, scope))
    || (!copy && sourceLeftToScanBefore({ ...observation, stage_source: source }))
    || (!copy && heldPending({ ...observation, stage_source: source }))
    || registrationEcho({ ...observation, stage_source: source }, scope);
  const providerCode = wholeCode === null ? null : storedProviderCode(wholeCode);
  return { key, carrier, providerCode, description: wording, source, chosenStage, eventId, mapped };
}

/**
 * The carrier an answer is about, whose scoped wording rules read the scans that name none: its discovered carrier,
 * while the provider names no more than one, as with several the scans can be another leg's (`withScopedWording`).
 */
export function scopedCarrier(result: CarrierResult): string | null {
  const named = Array.isArray(result.reported_carriers) ? result.reported_carriers : [];
  return typeof result.discovered_carrier === 'string' && named.length <= 1 ? result.discovered_carrier : null;
}

/**
 * Collects the carrier wording no map gave its stage, so an operator can map
 * it later: the carrier's map, or the universal map for a universal
 * provider's scan (reviewQueues.ts). A universal provider's copy of a direct
 * carrier's scan (`carrierCopies`) is that carrier's wording, which its map
 * reads. The package and event identifiers travel
 * with the observation only to resolve one sample event row; they are not stored.
 */
export function collectStatusObservations(
  events: readonly JsonObject[],
  fallbackCarrierId: string,
  copies: ReadonlyMap<string, CarrierCopy> = new Map(),
  answerCarrier: string | null = null,
): StatusObservation[] {
  const observations = new Map<string, StatusObservation>();
  for (const event of events) {
    const observed = observedWording(event, fallbackCarrierId, copies, answerCarrier);
    if (!observed || observed.mapped || observations.has(observed.key)) continue;
    observations.set(observed.key, {
      observation_key: observed.key,
      carrier: observed.carrier,
      provider_code: observed.providerCode,
      description_normalized: observed.description,
      language_guess: null,
      stage_source: observed.source.slice(0, 100),
      chosen_stage: observed.chosenStage,
      package_id: String(event.package_id ?? ''),
      provider_event_id: observed.eventId,
    });
    if (observations.size >= MAX_STATUS_OBSERVATIONS_PER_SYNC) break;
  }
  return [...observations.values()];
}

/**
 * The observation keys of wording a map gave its stage in every scan that
 * carried it. An open observation with one of them is covered by the scraper
 * this server runs.
 */
export function collectMappedStatusKeys(
  events: readonly JsonObject[],
  fallbackCarrierId: string,
  copies: ReadonlyMap<string, CarrierCopy> = new Map(),
  answerCarrier: string | null = null,
): string[] {
  const observed = events.flatMap((event) => observedWording(event, fallbackCarrierId, copies, answerCarrier) ?? []);
  const unmapped = new Set(observed.filter(({ mapped }) => !mapped).map(({ key }) => key));
  const keys = new Set<string>();
  for (const { key, mapped } of observed) {
    if (!mapped || unmapped.has(key)) continue;
    keys.add(key);
    if (keys.size >= MAX_STATUS_OBSERVATIONS_PER_SYNC) break;
  }
  return [...keys];
}

/** Stages before the carrier moves the parcel, in order. */
const EARLY_STAGES = ['pending', 'registered', 'accepted'];
/** Stages a carrier reports once it moves the parcel, short of a final one. */
const MOVING_STAGES = new Set(['in_transit', 'customs', 'out_for_delivery', 'failed_attempt', 'ready_for_pickup']);
/** The stages of a parcel past its acceptance and short of its end: a problem holds it there. */
const ON_ITS_WAY: ReadonlySet<string> = new Set([...MOVING_STAGES, 'exception']);

/** How long after the scan that first moved the parcel a label still reads as one: the scraper's own minute. */
const LATE_LABEL_MS = 60_000;

/** How far a stage takes a parcel: the early stages in order, then any moving one; -1 for a final or unknown one. */
function stageRank(stage: string): number {
  return MOVING_STAGES.has(stage) ? EARLY_STAGES.length : EARLY_STAGES.indexOf(stage);
}

/**
 * The stage to save over the previous one. An earlier stage than the saved
 * one, up to accepted, is a notice or a reworded scan rather than a step back,
 * so the saved stage stays. Delivered and returned have their own rule, and
 * after an exception a new label can start over.
 */
export function stageToSave(previousStage: string, selectedStage: string): string {
  const selected = EARLY_STAGES.indexOf(selectedStage);
  const previous = MOVING_STAGES.has(previousStage) ? EARLY_STAGES.length : EARLY_STAGES.indexOf(previousStage);
  return selected >= 0 && previous > selected ? previousStage : selectedStage;
}

/**
 * Whether an answer's return takes the place of the saved delivery: the answer reads as returned
 * and its newest scan (`answeredAt`) came after every delivery the parcel's rows and the answer
 * show, as for a parcel left at a pickup point, never collected and sent back. A return at a
 * delivery's instant or before it, or with no dated delivery before it, changes nothing.
 */
export function returnAfterDelivery(previousStage: string, selectedStage: string | null,
  rows: readonly JsonObject[], answeredAt: number): boolean {
  if (previousStage !== 'delivered' || selectedStage !== 'returned') return false;
  const deliveries = rows.filter((row) => row.stage === 'delivered').map((row) => Date.parse(String(row.occurred_at ?? '')));
  return deliveries.length > 0 && deliveries.every((at) => at < answeredAt);
}

/**
 * Whether the carrier's own answer takes the parcel back on its way after a delivery it scanned itself: the answer
 * reads a moving stage and its newest scan (`answeredAt`) came over an hour after every delivery the parcel's rows and
 * the answer show, one of them the carrier's (`carrierRow`; null for a provider's answer), as a transit scan the evening
 * after the delivery. The parcel takes the answer's stage, and the checks of a parcel on its way, as the
 * apps already show its newest scan. A scan within the hour is the round's bookkeeping, and a provider's answer or
 * another carrier's leaves the delivery as it is. A parcel first ready for pickup after that delivery waits there from
 * then, within the hour too: the delivery was its drop-off (`deliveryKept`, src/lib/stages.ts).
 */
export function movedAfterDelivery(previousStage: string, selectedStage: string | null, rows: readonly JsonObject[],
  answeredAt: number, carrierRow: ((row: JsonObject) => boolean) | null): boolean {
  if (previousStage !== 'delivered' || carrierRow === null || !MOVING_STAGES.has(String(selectedStage))) return false;
  const at = (row: JsonObject) => Date.parse(String(row.occurred_at ?? ''));
  const deliveries = rows.filter((row) => row.stage === 'delivered');
  const delivered = Math.max(...deliveries.map(at));
  const droppedOff = selectedStage === 'ready_for_pickup' && answeredAt > delivered
    && !rows.some((row) => row.stage === 'ready_for_pickup' && at(row) <= delivered);
  return deliveries.some(carrierRow) && (droppedOff || delivered + MOVED_AFTER_DELIVERY_MS <= answeredAt);
}

/**
 * Whether the carrier's own answer delivers abroad a parcel it returned at the origin: the answer reads as delivered,
 * every return the parcel's rows and the answer show is placed in the country of the parcel's first scan past its label,
 * and the carrier scanned a delivery after them in another country (DHL Express's return at the origin, then its
 * delivery at the destination a day later). A delivery back to the sender is in the sender's country, so this one is
 * the recipient's and takes the return's place. A delivery in that country or with no place, a return placed abroad or
 * nowhere, and a provider's answer (`carrierRow` null) leave the return.
 */
export function deliveredAfterReturn(previousStage: string, selectedStage: string | null, rows: readonly JsonObject[],
  carrierRow: ((row: JsonObject) => boolean) | null): boolean {
  if (previousStage !== 'returned' || selectedStage !== 'delivered' || carrierRow === null) return false;
  const at = (row: JsonObject) => Date.parse(String(row.occurred_at ?? ''));
  const country = (row: JsonObject) => typeof row.location === 'string' && row.location.trim()
    ? trackingPlace(row.location).country ?? null : null;
  const first = rows.filter((row) => Number.isFinite(at(row)) && !['pending', 'registered'].includes(String(row.stage)))
    .reduce<JsonObject | null>((earliest, row) => (earliest === null || at(row) < at(earliest) ? row : earliest), null);
  const origin = first ? country(first) : null;
  const returns = rows.filter((row) => row.stage === 'returned');
  if (origin === null || !returns.length || returns.some((row) => country(row) !== origin)) return false;
  const returnedAt = Math.max(...returns.map(at));
  return rows.some((row) => row.stage === 'delivered' && carrierRow(row) && at(row) > returnedAt
    && country(row) !== null && country(row) !== origin);
}

/** The rows a carrier's own answer wrote: its scans, and the provider's copies they took over (`heldRows`). Null for a provider's answer. */
function carrierWrote(parcel: JsonObject, result: CarrierResult, sourceCarrierId: string): ((row: JsonObject) => boolean) | null {
  if (typeof result.tracking_provider === 'string') return null;
  const takenOver = heldRows(parcel);
  return (row) => String(row.provider_event_id ?? '').startsWith(`${sourceCarrierId}:`) || takenOver.has(String(row.provider_event_id ?? ''));
}

/**
 * Whether the stored rows past an answer of the parcel's own carrier are only a provider's
 * notices of a stage that answer shows: a label printed again at the origin (DPD China's
 * "Order Printed" for a parcel BRT shows accepted) moves the parcel no further, so the answer
 * is not older and serves the parcel. After an exception, a delivery or a return, a new
 * label starts over.
 */
function noticesOnlyPast(answer: CarrierResult, rows: readonly JsonObject[]): boolean {
  const stages = [answer.current_stage, ...(answer.events ?? []).filter(isRecord).map(eventStage)]
    .filter((stage): stage is string => typeof stage === 'string');
  if (!rows.length || !stages.length || stages.some((stage) => stageRank(stage) < 0)) return false;
  const reached = Math.max(...stages.map(stageRank));
  return rows.every((row) => typeof row.universal_provider === 'string' && EARLY_STAGES.includes(String(row.stage))
    && stageRank(String(row.stage)) <= reached);
}

/**
 * The saved stage `stageToSave` may hold: the saved one while a scan the
 * parcel keeps still shows it, else the furthest stage one shows. A scraper
 * fix can re-read the scan that moved the parcel as an earlier stage, and then
 * nothing holds the saved stage over the carrier's. A parcel loaded without
 * its rows proves nothing.
 */
export function heldStage(parcel: JsonObject, previousStage: string, rows: readonly JsonObject[]): string {
  const target = stageRank(previousStage);
  if (target < 0 || !Array.isArray(parcel[STORED_EVENT_IDENTITIES])) return previousStage;
  let furthest = 'pending';
  for (const row of rows) {
    const stage = String(row.stage ?? '');
    if (stageRank(stage) >= target) return previousStage;
    if (stageRank(stage) > stageRank(furthest)) furthest = stage;
  }
  return furthest;
}

/** The scan of these rows the apps read as current (`currentScan`), none dated ahead of its check (`aheadOfCheck`, with the parcel's `stored` rows). */
function shownScan(rows: readonly JsonObject[], now: Date, stored: readonly JsonObject[]): JsonObject | undefined {
  const ahead = aheadOfCheck(stored, now);
  return currentScan(rows.filter((row) => row.stage !== 'pending' && !ahead(row)).sort(newestScanFirst));
}

/**
 * The stage the parcel's rows show past an early stage to save, as the apps read them (`currentScan`):
 * an announcement or acceptance after the scans that moved the parcel, in one answer with them or a
 * partner's after the earlier carrier's scans, is a notice rather than a step back. After a problem, a
 * delivery or a return, a new label starts over. A row dated over an hour after its check (`aheadOfCheck`, with the
 * parcel's `stored` rows) shows no stage, then or once its time has passed.
 */
export function stageShown(stage: string, rows: readonly JsonObject[], now: Date, stored: readonly JsonObject[]): string {
  if (!EARLY_STAGES.includes(stage)) return stage;
  const shown = String(shownScan(rows, now, stored)?.stage ?? '');
  return MOVING_STAGES.has(shown) ? shown : stage;
}

/**
 * The rows the parcel's page reads once saved with `carrierData`: without a universal provider's copies of its carrier's
 * scans (`providerCopies`), whose stage the page never shows.
 */
function withoutProviderCopies(rows: readonly JsonObject[], carrierData: JsonObject): JsonObject[] {
  const copied = providerCopies({ carrier_data: carrierData, tracking_events: rows.map((row) => ({ ...row, id: row.provider_event_id })) });
  return rows.filter((row) => !copied.has(String(row.provider_event_id)));
}

/**
 * The stage a parcel on its way is saved in once its newest scan, as the apps read it (`currentScan`), has passed the
 * summary: a summary can trail its own scans (GLS's progress bar in transit beside the scan that holds the parcel), or
 * be one leg's beside the other's later scans (a delivery partner still at customs once the origin's scans left it).
 * `text` and `lastUpdate` are the summary's words and moment. It stands in words no scan has while no older than that
 * scan, which it may follow; at out for delivery over the very scan it names, the adapter's own reading of the round;
 * over a newest scan in no stage, which the page shows in the summary's (`withStoredStage`, eventPlaces.ts); and once
 * the delivery partner holds the parcel, over a late scan of the `earlier` carrier. A delivery or a return has rules of
 * its own. A parcel loaded without its rows proves nothing.
 */
export function newestScanStage(stage: string, parcel: JsonObject, summary: { text: unknown; lastUpdate: string | null; earlier: unknown },
  rows: readonly JsonObject[], now: Date, stored: readonly JsonObject[]): string {
  if (!ON_ITS_WAY.has(stage) || !Array.isArray(parcel[STORED_EVENT_IDENTITIES])) return stage;
  const ahead = aheadOfCheck(stored, now);
  const scans = rows.filter((row) => !ahead(row) && !String(row.provider_event_id ?? '').startsWith('app:')).sort(newestScanFirst);
  const current = scans[0]?.stage === 'pending' ? undefined : currentScan(scans.filter((row) => row.stage !== 'pending'));
  const shown = String(current?.stage ?? '');
  if (!current || shown === stage || !ON_ITS_WAY.has(shown)) return stage;
  const at = (row: JsonObject) => Date.parse(String(row.occurred_at ?? ''));
  const text = String(summary.text ?? '').trim();
  const named = scans.filter((row) => String(row.description ?? '').trim() === text);
  if (named.length === 0 && !(Date.parse(summary.lastUpdate ?? '') < at(current))) return stage;
  if (stage === 'out_for_delivery' && named.some((row) => at(row) >= at(current))) return stage;
  if (HELD_BY_PARTNER.has(stage) && typeof summary.earlier === 'string'
    && String(current.provider_event_id ?? '').startsWith(`${summary.earlier}:`)) return stage;
  return shown;
}

/**
 * The words the summary takes once the parcel keeps a stage other than its answer's, held or shown by its rows: those of
 * the scan the apps read as current (`currentScan`), in that stage, while the summary names only rows before it (Magyar
 * Posta's copy of Poczta Polska's posting scan, beside Poczta Polska's own later transit scan). A summary naming a row
 * at that scan's instant or after it (a notice after the parcel moved), or no row at all, keeps its words.
 */
export function shownScanText(summary: unknown, stage: string, rows: readonly JsonObject[], now: Date,
  stored: readonly JsonObject[]): string | null {
  const text = String(summary ?? '').trim();
  const current = shownScan(rows, now, stored);
  if (!text || current?.stage !== stage) return null;
  const at = Date.parse(String(current.occurred_at ?? ''));
  const named = rows.filter((row) => String(row.description ?? '').trim() === text);
  if (named.length === 0 || named.some((row) => !(Date.parse(String(row.occurred_at ?? '')) < at))) return null;
  return String(current.description ?? '').trim() || null;
}

/**
 * Whether a held stage is the earlier leg's while the delivery partner, now answering for a
 * handed-over parcel, starts its own: it announces or accepts the parcel the earlier carrier
 * already moved (Poczta Polska's posting scan in the minute 4PX hands the parcel over). So does
 * the parcel's own carrier after another carrier's scans held the stage (Swiss Post's posting
 * scan once AliExpress's leg left the transit country), a universal provider's rows of no named
 * carrier among them (Evri's acceptance after the earlier leg a provider told). That is no step back. One the
 * partner's own rows had passed before its newest announcement or acceptance is, as is one on a
 * parcel loaded without its rows. The partner's scans after it are its leg going on, as when its
 * first answer brings its acceptance and the next receipt (Royal Mail after JS Express).
 */
function partnerStartsLeg(parcel: JsonObject, carrierData: JsonObject, sourceCarrierId: string,
  selectedStage: string, keptStage: string, rows: readonly JsonObject[]): boolean {
  const source = (row: JsonObject) => String(row.provider_event_id).split(':')[0]!;
  const past = (row: JsonObject) => stageRank(String(row.stage ?? '')) >= stageRank(keptStage);
  const time = (row: JsonObject) => Date.parse(String(row.occurred_at ?? ''));
  const handedOver = typeof carrierData.handed_over_at === 'string' && carrierData.active_tracking_carrier === sourceCarrierId;
  const afterAnother = parcel.carrier === sourceCarrierId
    && rows.some((row) => past(row) && !['', 'app', sourceCarrierId].includes(source(row)));
  const own = rows.filter((row) => source(row) === sourceCarrierId);
  const starts = own.filter((row) => ['registered', 'accepted'].includes(String(row.stage))).map(time).filter(Number.isFinite);
  const startedAt = starts.length ? Math.max(...starts) : Infinity;
  return (handedOver || afterAnother)
    && ['registered', 'accepted'].includes(selectedStage) && Array.isArray(parcel[STORED_EVENT_IDENTITIES])
    && !own.some((row) => past(row) && !(time(row) > startedAt));
}

/**
 * The sources whose first answer without scans they had was signalled, with when (`scans_withdrawn`).
 * A parcel signalled before the signal was kept per source was signalled for its own carrier.
 */
function withdrawals(parcel: JsonObject): JsonObject {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  return { ...(typeof data.scans_withdrawn_at === 'string' ? { [String(parcel.carrier)]: data.scans_withdrawn_at } : {}),
    ...(isRecord(data.scans_withdrawn) ? data.scans_withdrawn : {}) };
}

/**
 * The sources whose stored rows show the parcel's label: a universal provider by its name, else the carrier
 * whose scan it is. Without such a row, the parcel's own carrier, which showed it in its summary.
 */
function labelSources(parcel: JsonObject): string[] {
  const sources = storedEventIdentities(parcel).filter((row) => row.stage === 'registered').map((row) =>
    typeof row[UNIVERSAL_PROVIDER] === 'string' && row[UNIVERSAL_PROVIDER] !== '' ? String(row[UNIVERSAL_PROVIDER])
      : String(row.provider_event_id ?? '').split(':')[0]).filter((source) => source !== '' && source !== 'app');
  return sources.length ? [...new Set(sources)] : [String(parcel.carrier ?? '')];
}

export function detectSyncAnomalies(
  parcel: JsonObject,
  result: CarrierResult,
  events: JsonObject[],
  sourceCarrierId: string,
  selectedStage: string | null,
  now: Date,
): SyncAnomalyCode[] {
  const anomalies = new Set<SyncAnomalyCode>();
  const timezone = resultTimezone(sourceCarrierId, result);
  if ((result.events ?? []).some((event) => (
    typeof event.time === 'string'
    && event.time.trim() !== ''
    && eventTimestamp(event.time, timezone) === null
  ))) {
    anomalies.add('invalid_event_timestamp');
  }
  // A scan dated more than an hour after the check has a clock read in the wrong
  // zone or labelled with the wrong offset. A lead under an hour does not alert.
  if (events.some((event) => datedAfterCheck(event.occurred_at, 'UTC', now))) {
    anomalies.add('future_event_timestamp');
  }
  // Cainiao never dates AliExpress's announcement, so the check that sees it is the only time it can have. An answer
  // that is the carrier's status alone (`summary_only`: GLS Hungary's overview, Amazon's order page) has no scan to date
  // a stage change by design: the adapter has nothing to fix there.
  if (result.summary_only !== true && events.some((event) => (
    isRecord(event.raw_data)
    && event.raw_data.observed_without_provider_timestamp === true
    && !(sourceCarrierId === 'aliexpress' && event.stage === 'registered')
  ))) {
    anomalies.add('observed_without_timestamp');
  }
  const previousStage = String(parcel.current_stage ?? 'pending');
  if (
    (previousStage === 'delivered' || previousStage === 'returned')
    && selectedStage !== null
    && selectedStage !== previousStage
    // A held return ends with a delivery round, a problem or a new label after it.
    && !returnHeld(parcel)
    // A carrier may report a problem after delivery (damage, wrong address,
    // refusal), or a return. That is new information, not a rewritten history.
    && selectedStage !== 'exception'
    && !returnAfterDelivery(previousStage, selectedStage, [...storedEventIdentities(parcel), ...events],
      Date.parse(eventTimestamp(result.last_update, timezone) ?? ''))
    && !movedAfterDelivery(previousStage, selectedStage, [...storedEventIdentities(parcel), ...events],
      Date.parse(eventTimestamp(result.last_update, timezone) ?? ''), carrierWrote(parcel, result, sourceCarrierId))
    && !deliveredAfterReturn(previousStage, selectedStage, [...storedEventIdentities(parcel), ...events],
      carrierWrote(parcel, result, sourceCarrierId))
  ) {
    anomalies.add('terminal_stage_regression');
  }
  if (result.status === 'delivered' && selectedStage !== 'delivered') {
    anomalies.add('delivered_status_conflict');
  }
  // Progress only an old reading of a provider's scan showed is none an answer can take back. Nor does
  // the carrier's own answer the sync reads past the label: a scan no rule reads yet is stored in transit
  // (`scanStages`), and the answer that showed that progress shows it again at the next check. So does one
  // read at the label whose rows show such a scan before a label update: the check saved the moving stage
  // they show (`stageShown`).
  const progressStage = rereadStage(parcel);
  const readPastLabel = typeof result.tracking_provider !== 'string'
    && (!['pending', 'registered'].includes(selectedStage ?? 'pending') || MOVING_STAGES.has(stageShown(selectedStage ?? 'pending', events, now, storedEventIdentities(parcel))));
  if (progressStage !== 'pending' && !readPastLabel
    && !(progressStage === 'registered' ? resultHasUpdate(result) : hasRoutingProgress(result))) {
    // A fallback provider that knows less than the source of the saved summary
    // contradicts nothing while the carrier's own adapter is asked again within
    // hours. That adapter, or the provider the summary came from, answering
    // without progress does. For a carrier without an adapter, routing has
    // exhausted the eligible providers before returning this thin answer.
    const savedProvider = isRecord(parcel.carrier_data) ? parcel.carrier_data.tracking_provider : undefined;
    anomalies.add(typeof result.tracking_provider === 'string' && result.tracking_provider !== savedProvider
      && directCarrier(String(parcel.carrier)) ? 'fallback_without_progress' : 'progress_disappeared');
  }
  return [...anomalies];
}

/**
 * An answer without the saved progress as an opaque id of its stage and rows: the next check
 * tells the same answer repeated from it (trackingAudit.ts).
 */
function thinAnswerId(result: CarrierResult, selectedStage: string | null, events: readonly JsonObject[]): string {
  const rows = events.map((event) => JSON.stringify([event.provider_event_id, event.stage])).sort();
  return createHash('sha256').update(JSON.stringify([result.status ?? null, selectedStage, rows])).digest('hex').slice(0, 16);
}

type SyncOutcome = 'updated' | 'unchanged' | 'waiting' | 'errors' | 'unsupported' | 'superseded';

/**
 * The copy code a failure is stored with. A number the parcel's own carrier refuses has its own:
 * one its adapter refuses before asking, such as one chosen by hand that issues no number of its
 * shape, or one the carrier's answer says is wrong (`wrongNumber`, `reason: 'wrong_number'`, such
 * as R+L's failed check digit). Any other refusal, such as of a postcode or a link, or an answer
 * that another carrier tracks the parcel, asks for the parcel's details.
 */
async function failureCopy(code: string | null, carrier: string, parcel: JsonObject, wrongNumber: boolean): Promise<string | null> {
  return code === 'carrier:invalid_input' && (wrongNumber || await refusesNumber(carrier, String(parcel.tracking_number ?? '')))
    ? REFUSED_NUMBER : code;
}

/**
 * The work, or its rejection as soon as shutdown aborts it: a carrier that does not
 * watch the signal cannot hold the job's handoff. A lost lease waits for the work.
 */
function untilShutdown<T>(work: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return work;
  return new Promise<T>((resolve, reject) => {
    const abort = () => { if (signal.reason instanceof WorkerShutdown) reject(signal.reason); };
    signal.addEventListener('abort', abort, { once: true });
    work.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
    if (signal.aborted) abort();
  });
}

/** The one-off parcels a scheduled run reads: the followed ones, the unfiled ones, and the lists that could not be read. */
type OneOffLists = { followed: JsonObject[]; unfiled: JsonObject[]; failed: Set<string> };

export class TrackingSyncService {
  #tail: Promise<void> = Promise.resolve();
  #reportedObservationFailure = false;
  /** Push dispatches in a row that had a delivery fail. */
  #pushFailureStreak = 0;
  /**
   * The catalog rules this process looked for redetections with, whether it has
   * listed them yet and the parcels still to check, the most likely to change first,
   * with when each one's cooldown ends.
   */
  #redetections: { rules: string; listed: boolean;
    waiting: Array<{ packageId: string; userId: string | null; dueAt: number; partner: string | null; late: boolean }> } | null = null;
  /**
   * The lookups of the scheduled run that last stopped for another check, and when its time is up
   * (performance.now()): the run queued again, when this process runs it, takes them over until then.
   */
  #gaveWay: { lookups: SharedLookups; until: number } | null = null;
  /** When the service started, on its clock: a parcel whose wait a release ended came due no sooner (overdueMs). */
  readonly #startedAt: number;
  /** The parcels of each kind the last scheduled run that could list them found due (measureOverdue). */
  readonly #lastDue: { account?: DueRecord; lookup?: DueRecord; unfollowed?: DueRecord } = {};
  /** What the checks under way hold, the scheduled run's and the single parcels' alike. */
  readonly holds: CheckHolds;
  /**
   * Account parcels a check has stored and not merged yet, whichever lane runs it: a dispatch meanwhile would send
   * their news before the merge. The check that merges the last of them sends what waited (#newsOwed).
   */
  readonly #unmerged = new Set<JsonObject>();
  /** Whether news waits for the checks of #unmerged: the one that ends last sends it, with news of its own or not. */
  #newsOwed = false;
  /** The dispatch under way: the next one waits for it, rather than finding the dispatch lease taken and sending nothing. */
  #dispatching: Promise<void> = Promise.resolve();
  /**
   * The scheduled checks an opening of the account's apps brought forward (`onSchedule`), by parcel id: when each began
   * and ended. Each stands in for the next run's check of the parcel (scheduledAs).
   */
  readonly #broughtForward = new Map<string, { from: number; to: number }>();
  /**
   * Whether readers' checks (READER_SYNC_REASONS) run beside the scheduled run, in a lane of their own (background.ts),
   * rather than between its runs: the run then gives way only to the other checks.
   */
  readonly readerLane: boolean;

  constructor(
    readonly client: SupabaseServiceClient,
    readonly adapter: TrackingAdapter = new CarrierTrackingAdapter(),
    readonly notifier: CompositePushNotificationService | null = null,
    readonly now: () => Date = () => new Date(),
    readonly emails: DeliveryEmailService | null = null,
    options: { readerLane?: boolean; holds?: CheckHolds } = {},
  ) {
    this.#startedAt = now().getTime();
    this.readerLane = options.readerLane === true;
    this.holds = options.holds ?? new CheckHolds(BROWSER_CHECKS);
  }

  async sync(context: SyncRunContext = { trigger: 'scheduled' }): Promise<SyncSummary> {
    return await this.exclusive(async () => {
      context.signal?.throwIfAborted();
      const earlier = this.#gaveWay;
      this.#gaveWay = null;
      const summary = emptySyncSummary();
      const now = this.now();
      const started = performance.now();
      // The lists the run starts from are read at once: none needs another's answer but the shared
      // alerts, which need the parcels, so the run waits for the slowest rather than for them all.
      const [waitedFor, { active, shared }, lookupLists, releaseJobs] = await allRead([
        this.waitingPackages(now, context.signal),
        this.client.listActivePackages().then(async (listed) => {
          const [active, shared] = await allRead([this.withScheduleRows(listed, now), this.sharedAlertPackages(listed, context.signal)]);
          return { active, shared };
        }),
        this.readOneOffPackages(now, context.signal),
        this.releaseChecks(now, context.signal),
      ]);
      for (const [id, check] of this.#broughtForward) if (now.getTime() - check.to > BROUGHT_FORWARD_KEPT_MS) this.#broughtForward.delete(id);
      const schedule = (oneOff: boolean, unfollowed = false) => (parcel: JsonObject, at: Date) => scheduledSyncDue(this.scheduledAs(parcel), at, {
        unwatched: waitedFor !== null && canBeWaitedFor(parcel) && !waitedFor.has(String(parcel.id)),
        oneOff, unfollowed, sharedAlerts: shared.has(String(parcel.id)), waiting: waitedFor?.get(String(parcel.id)),
      });
      const due = (oneOff: boolean, unfollowed = false) => (parcel: JsonObject, at: Date) => schedule(oneOff, unfollowed)(parcel, at) !== false;
      const owned = await keptInTurns(active, (parcel) => due(false)(parcel, now));
      // How long each parcel the run may take has been due, by id: the run checks the longest due
      // first, accounts' and lookups' alike, so a parcel a run that stopped for another check left
      // keeps its place, and none waits behind parcels that came due after it.
      const late = new Map<string, number>();
      const heldBack = new Map<string, number>();
      const accounts = await measureOverdue(owned, due(false), now, this.#startedAt, late, this.#lastDue.account, ACCOUNT_HEAD_START_MS, heldBack);
      this.#lastDue.account = accounts.found;
      recordScheduledBacklog('account', owned.length, accounts.longest);
      recordChecksStopped('account', (await keptInTurns(active, (parcel) => checksStopped(parcel, now))).length);
      // An account's parcel whose number nobody has answered for a day is rechecked after every
      // other parcel and lookup, within its account's share, a few a run.
      const rechecks = new Set(await keptInTurns(owned, (parcel) => unseenRecheckDue(parcel, now) !== undefined));
      // A carrier that refused a lookup as rate limited rests, then gives a run one of its parcels (carrierLimits.ts):
      // the parcels left stay due and take no lookup's place in the run. The one goes to the carrier's parcel the run
      // would check first (urgentFirst), accounts' and lookups' alike, in the run's order: the longest due first, an
      // account's as if it had come due thirty minutes earlier, and a recheck only when nothing else of the carrier is
      // due. A lookup waits behind no stream of the accounts' parcels. A parcel past its account's share, a lookup past
      // the run's share of lookups, or a recheck past its few, passes the one on to the next: the run does not check it.
      // The parcels left take no place in their account's share either.
      const listed = [...latestFirst(owned.filter((parcel) => !rechecks.has(parcel)), late), ...latestFirst(rechecks, late)];
      let shares: JsonObject[] = [];
      let limitLeft = 0;
      let admitted = false;
      // Called once the lookups due are known, for both lists at once, with how many lookups the run takes.
      const admit = (lookups: JsonObject[], limit: number) => {
        admitted = true;
        const order = urgentFirst([...latestFirst([...listed.filter((parcel) => !rechecks.has(parcel)), ...lookups], late),
          ...listed.filter((parcel) => rechecks.has(parcel))], now);
        const passed = new Set<JsonObject>();
        for (;;) {
          const admits = carrierLimits.forRun(now.getTime());
          const kept = new Set(order.filter((parcel) => !passed.has(parcel) && admits(limitedBy(parcel, now))));
          const keptLookups = lookups.filter((parcel) => kept.has(parcel));
          shares = fairSyncPackages(listed.filter((parcel) => kept.has(parcel)), MAX_PACKAGES_PER_OWNER_PER_SYNC);
          const inShare = new Set(shares);
          const past = [...keptLookups.slice(limit), ...listed.filter((parcel) => kept.has(parcel) && !inShare.has(parcel)),
            ...shares.filter((parcel) => rechecks.has(parcel)).slice(MAX_UNSEEN_RECHECKS_PER_SYNC)]
            .filter((parcel) => carrierLimits.oneARun(limitedBy(parcel, now), now.getTime()));
          if (past.length) {
            for (const parcel of past) passed.add(parcel);
            continue;
          }
          limitLeft = order.length - kept.size;
          return keptLookups;
        }
      };
      // The re-checks a scraper release queued that the run makes are part of its lookups' share. One of an account's
      // parcel that is due waits for the parcel's own check, which stands in for it.
      const dueIds = new Set(owned.map((parcel) => String(parcel.id)));
      const releases = [...releaseJobs.keys()].filter((parcel) => !dueIds.has(String(parcel.id))).slice(0, MAX_RELEASE_CHECKS_PER_SYNC);
      const lookupShare = MAX_ONE_OFF_PACKAGES_PER_SYNC - releases.length;
      const oneOff = await this.oneOffPackages(lookupLists, due(true), due(true, true), now, lookupShare,
        late, heldBack, admit);
      // Known once the lookups' own wait is: a run that measured them has measured the accounts' parcels.
      recordScheduledHeldBack(typeof oneOff.backlog?.overdueMs === 'number' ? heldBack : null);
      if (!admitted) admit([], lookupShare);
      if (limitLeft) summary.limit_left = limitLeft;
      if (oneOff.backlog) {
        summary.lookups_due = oneOff.backlog.due;
        if (oneOff.backlog.overdueMs !== null) summary.lookup_overdue_s = Math.round(oneOff.backlog.overdueMs / 1_000);
      }
      const recheckIds = new Set([...rechecks].map((parcel) => String(parcel.id)));
      const tooLate = [...accounts.tooLate.filter(([id]) => !recheckIds.has(id)), ...oneOff.tooLate]
        .sort(([, left], [, right]) => right - left).slice(0, MAX_LATE_NAMED);
      if (tooLate.length) summary.late_parcels = tooLate.map(([id]) => id);
      const followed = new Set(lookupLists.followed.map((parcel) => String(parcel.id)));
      const owners = [...shares.filter((parcel) => !rechecks.has(parcel)),
        ...shares.filter((parcel) => rechecks.has(parcel)).slice(0, MAX_UNSEEN_RECHECKS_PER_SYNC)];
      // The lists come without the stored rows: the parcels the run takes are read again with them. Without the
      // lookups' the accounts' are still checked, as without their lists.
      const [ownersRead, lookupsRead] = await allRead([
        this.withStoredRows(owners, (parcel) => due(false)(parcel, now)),
        this.readList('read_one_off_packages', () => this.withStoredRows([...oneOff.parcels, ...oneOff.spare],
          (parcel) => due(true, !followed.has(String(parcel.id)))(parcel, now)), lookupLists.failed, context.signal),
      ]);
      const readAgain = new Set([...ownersRead, ...lookupsRead]);
      const takenLookups = oneOff.parcels.filter((parcel) => readAgain.has(parcel));
      // The run's out-for-delivery checks, due on the last mile's 2 or 5 minutes: a check queued ahead of
      // the run waits for them. A lookup nobody follows any more is never on the last mile.
      const lastMile = new Set([...ownersRead.filter((parcel) => schedule(false)(parcel, now) === 'last_mile'),
        ...takenLookups.filter((parcel) => followed.has(String(parcel.id)) && schedule(true)(parcel, now) === 'last_mile')]);
      // A release's re-check of a lookup the run takes anyway is that lookup's own check. The others go first among the
      // lookups, but for those out for delivery: no account's parcel starts later for them.
      const taken = new Set(takenLookups.map((parcel) => String(parcel.id)));
      const released = new Set(releases.filter((parcel) => !taken.has(String(parcel.id))));
      const releasedIds = new Set([...released].map((parcel) => String(parcel.id)));
      const parcels = inPlacesOf(urgentFirst([...latestFirst([...ownersRead.filter((parcel) => !rechecks.has(parcel)), ...takenLookups], late),
        ...ownersRead.filter((parcel) => rechecks.has(parcel))], now),
      [...released], (parcel) => parcel.one_off === true && !lastMile.has(parcel));
      const spare = oneOff.spare.filter((parcel) => readAgain.has(parcel) && !releasedIds.has(String(parcel.id)));
      // Copies of one number, in several accounts or followed without one, share their lookups, with
      // those of the run that stopped for another check before this one, while its time lasts.
      const lookups = new SharedLookups([...parcels, ...spare], earlier && performance.now() < earlier.until ? earlier : undefined);
      // The accounts whose parcels a merge changed during the run.
      const merged = new Set<string>();
      // The parcels not started yet, in the run's order, with what each holds while it is checked;
      // what the checks under way hold, and those checks.
      const waiting = [...parcels];
      const keys = new Map([...parcels, ...spare].map((parcel) => [parcel, checkKeys(parcel, !askedForCheck(context.trigger))]));
      const browser = new Map([...parcels, ...spare].map((parcel) => [parcel, this.opensBrowser(parcel)]));
      // A carrier read only a few times in a minute takes a check only while its reads leave room: meanwhile the run
      // goes on with its other parcels, and those it ends without stay due for the next (carrierLimits.ts).
      const limits = new Map([...parcels, ...spare].map((parcel) => [parcel, limitedBy(parcel, now)]));
      const running = new Set<Promise<void>>();
      // What the run's checks under way hold, but for the lookups past its share.
      const holding = new Set<CheckNeeds>();
      // Whether the run starts no more checks, and why: shutdown, or a check that failed.
      let stopped = false;
      // Whether the run reached its 4 minutes with parcels left to start.
      let outOfTime = false;
      let shutdown = false;
      let failed: { error: unknown } | null = null;
      // The steps after a check, its merges and its news, one check's at a time.
      let after = Promise.resolve();
      // A dispatch while a check under way, the run's or a reader's, has stored an account parcel it has not merged yet
      // (#unmerged) is owed, and goes out once none is left.
      const unmerged = this.#unmerged;
      // A parcel's news goes out once it is stored, not after the slowest check of the run; the last check's
      // goes with the run's own dispatch, and at shutdown before the run stops.
      const notify = async () => {
        if (!(running.size > 1 || shutdown || (!stopped && waiting.length > 0))) return;
        await this.notifyOnceMerged(summary, context.signal);
      };
      const afterwards = async (step: () => Promise<void>) => {
        const steps = after.then(step);
        after = steps.catch(() => undefined);
        await steps;
      };
      const check = async (parcel: JsonObject, touched: boolean, hold: CheckHold): Promise<void> => {
        // A check since the run listed it, such as a release's re-check on another server, stands in for a recheck or
        // a release's own, and a reader's check of the parcel during the run, in the readers' lane, for the run's.
        const release = released.has(parcel);
        if ((rechecks.has(parcel) || release || touched) && !await this.uncheckedSinceListed(parcel, context.signal)) return;
        // A merge earlier in the run removed the parcel or gave it the other leg: the next run checks it.
        if (merged.has(String(parcel.user_id)) && !await this.unmergedSinceListed(parcel, context.signal)) return;
        summary.checked += 1;
        if (release) summary.release_checks = (summary.release_checks ?? 0) + 1;
        let outcome: SyncOutcome | undefined;
        try {
          outcome = await this.syncOne(parcel, release ? { ...context, trigger: 'release' } : context, lookups,
            () => { if (typeof parcel.user_id === 'string') unmerged.add(parcel); });
        } finally {
          if (outcome !== 'updated') unmerged.delete(parcel);
        }
        if (outcome === 'updated' || outcome === 'unchanged') {
          hold.completed = { generation: parcel.tracking_generation, carrier: parcel.carrier, postcode: parcel.dpd_postcode };
        }
        summary[outcome] += 1;
        if (release) await this.finishReleaseCheck(releaseJobs.get(parcel)!, outcome, context.signal);
        if (outcome !== 'updated') {
          if (this.#newsOwed && !unmerged.size) await afterwards(notify);
          return;
        }
        await afterwards(async () => {
          // The news can show the parcel is a leg of another of its account's parcels: they merge
          // before it goes out, so the merged parcel announces its newest scan once. No other
          // check of the account runs meanwhile.
          try {
            if (typeof parcel.user_id === 'string' && await this.linkConfirmedParcels(parcel.user_id) > 0) merged.add(parcel.user_id);
          } finally {
            unmerged.delete(parcel);
          }
          await notify();
        });
      };
      const start = (parcel: JsonObject, past = false) => {
        // Whether a check of the parcel outside the run was under way when the run listed it, or ran since.
        const touched = this.holds.touchedSince(String(parcel.id), started);
        const hold: CheckHold = { parcelId: String(parcel.id), keys: keys.get(parcel)!, browser: browser.get(parcel)!, lookups };
        const release = this.holds.take(hold);
        const task: Promise<void> = check(parcel, touched, hold)
          .catch((error: unknown) => { failed ??= { error }; stopped = true; })
          .finally(() => { release(); running.delete(task); holding.delete(hold); });
        running.add(task);
        if (!past) holding.add(hold);
      };
      for (;;) {
        // Whether the run could start none of the parcels it has left because checks outside it, a reader's, hold what they need.
        let blocked = false;
        while (!stopped && running.size < SCHEDULED_RUN_LANES && waiting.length > 0) {
          const at = this.now().getTime();
          const room = (parcel: JsonObject) => carrierLimits.hasRoom(limits.get(parcel), at);
          // At shutdown the run starts no more checks; once those under way end, its job goes back to
          // the queue, and the replacement checks the parcels still due.
          if (context.stopping?.aborted) {
            stopped = shutdown = true;
            break;
          }
          if (performance.now() - started >= SCHEDULED_RUN_BUDGET_MS) {
            logOperationalEvent('scheduled_sync_budget_reached', { checked: summary.checked, left: waiting.length });
            stopped = outOfTime = true;
            break;
          }
          // An account's or a lookup's check queued meanwhile, such as a refresh, a new lookup or a link opened,
          // goes ahead of the run: once the run has checked a parcel, it starts only its out-for-delivery
          // checks; once it has started those, it starts no more and, once the checks under way end, is
          // queued again behind it (background.ts), with this run's lookups.
          const ahead = summary.checked > 0 ? await this.jobQueuedAhead() : null;
          if (ahead !== null && !waiting.some((parcel) => lastMile.has(parcel) && room(parcel))) {
            const to = ahead < LIST_REFRESH_PRIORITY ? 'lookup' : 'account';
            logOperationalEvent('scheduled_sync_gave_way', { checked: summary.checked, left: waiting.length, to });
            recordScheduledRunGaveWay(to);
            summary.gave_way = true;
            this.#gaveWay = { lookups, until: started + SCHEDULED_RUN_BUDGET_MS };
            stopped = true;
            break;
          }
          // The first parcel in the run's order that holds nothing a check under way holds, nor a reader's check waits
          // for, with a browser slot free if its lookups open a browser; an out-for-delivery one while a check waits
          // ahead of the run; a recheck only once every other parcel has started.
          const others = waiting.some((parcel) => !rechecks.has(parcel) && room(parcel));
          const eligible = (parcel: JsonObject) => room(parcel) && (ahead === null || lastMile.has(parcel)) && !(others && rechecks.has(parcel));
          const free = (parcel: JsonObject) => this.holds.free(keys.get(parcel)!, browser.get(parcel)!, true);
          const next = waiting.findIndex((parcel) => eligible(parcel) && free(parcel));
          if (next < 0) {
            // The lookups past the share that need nothing the parcels left do, when these leave a lane over.
            const besides = () => {
              const left = waiting.map((parcel): CheckNeeds => ({ keys: keys.get(parcel)!, browser: browser.get(parcel)! }));
              const lanes = SCHEDULED_RUN_LANES - (running.size - holding.size) - 1;
              if (!fitLanes([...holding, ...left], lanes, this.holds.browserSlots)) return () => false;
              const needed = new Set(left.flatMap((parcel) => parcel.keys));
              const browserNeeded = left.some((parcel) => parcel.browser);
              return (parcel: JsonObject) => free(parcel) && !(browserNeeded && browser.get(parcel)) && !keys.get(parcel)!.some((key) => needed.has(key));
            };
            // The lane would idle until a check under way ends: a lookup past the run's share takes it, unless a check
            // waits ahead of the run. With an account's parcel left, only a lookup that holds none of the parcels left up.
            const fills = waiting.every((parcel) => parcel.one_off === true) ? free : besides();
            const filler = ahead !== null ? -1 : spare.findIndex((parcel) => room(parcel) && fills(parcel));
            if (filler >= 0) {
              summary.spare_lookups = (summary.spare_lookups ?? 0) + 1;
              start(spare.splice(filler, 1)[0], true);
              continue;
            }
            blocked = waiting.some(eligible);
            break;
          }
          if (ahead !== null) summary.last_mile_first = (summary.last_mile_first ?? 0) + 1;
          start(waiting.splice(next, 1)[0]);
        }
        if (running.size === 0 && (stopped || !blocked)) break;
        // A check of the run's ends, or one outside it frees what the run's parcels wait for. With none of its own
        // under way, shutdown or a lost lease ends the wait too; with some, their checks end on those.
        await Promise.race([...running, running.size === 0 ? this.holds.released(context.signal, context.stopping) : this.holds.released()]);
        if (running.size === 0) context.signal?.throwIfAborted();
      }
      if (failed) throw (failed as { error: unknown }).error;
      if (shutdown) throw context.stopping!.reason;
      if (!stopped && waiting.length) {
        for (const parcel of waiting) carrierLimits.noteLeft(limits.get(parcel)!, this.now().getTime());
        summary.limit_left = (summary.limit_left ?? 0) + waiting.length;
      }
      // The worker would otherwise wait for the next window with parcels due: the run that checked
      // every parcel it took and left lookups due, or ran out of its time with parcels it took left, is
      // queued again at once (background.ts). It checked one at least, so the next run finds that one
      // done and none goes round for ever.
      if (!stopped && oneOff.left > (summary.spare_lookups ?? 0) && summary.checked > 0) summary.lookups_left = true;
      if (outOfTime && summary.checked > 0) summary.budget_left = true;
      await this.linkConfirmedParcels();
      // A reader's check that stored an account parcel it has not merged yet sends the news once merged.
      await this.notifyOnceMerged(summary, context.signal);
      return summary;
    });
  }

  /** The priority of an account's or a lookup's check queued while the scheduled run runs; null when none is, or that cannot be read. */
  private async jobQueuedAhead(): Promise<number | null> {
    try {
      // The readers' checks have a lane of their own, when it is on: the run gives way to the others only.
      return await (this.readerLane ? this.client.syncJobQueuedAhead(SCHEDULED_SYNC_PRIORITY, false)
        : this.client.syncJobQueuedAhead(SCHEDULED_SYNC_PRIORITY));
    } catch {
      return null;
    }
  }

  /**
   * One parcel's check. A reader's (READER_SYNC_REASONS) runs beside the scheduled run when the readers' lane is on;
   * any other waits for the run to end. Either holds what checkKeys names, as each of the run's checks does.
   */
  async syncPackage(
    parcel: JsonObject,
    context: SyncRunContext = { trigger: 'package' },
  ): Promise<SyncSummary> {
    // A shop's parcel is its own lane's to check (syncShopPackage).
    if (parcel.api_customer_id) return emptySyncSummary();
    if (this.readerLane && READER_SYNC_REASONS.includes(context.trigger)) return await this.checkParcel(parcel, context);
    return await this.exclusive(() => this.checkParcel(parcel, context));
  }

  /**
   * One check of a shop's parcel (shopApi/lane.ts), by the service whose adapter asks carriers alone. It shares what the
   * readers' checks hold (`holds`) and goes after them: `held` when one runs or waits for the same number, carrier or
   * browser, and `refused` when `admit`, asked once the way is free, says no.
   */
  async syncShopPackage(parcel: JsonObject, context: Omit<SyncRunContext, 'shop'>, admit?: () => Promise<boolean>): Promise<SyncOutcome | 'held' | 'refused'> {
    if (!parcel.api_customer_id) throw new TypeError('Only a shop\'s parcel is checked in its lane');
    const keys = checkKeys(parcel, !askedFor(context), 'none');
    const browser = this.opensBrowser(parcel);
    if (!this.holds.free(keys, browser, true)) return 'held';
    const release = this.holds.take({ parcelId: String(parcel.id), keys, browser });
    try {
      if (admit && !await admit()) return 'refused';
      return await this.syncOne(parcel, { ...context, shop: true });
    } finally {
      release();
    }
  }

  private async checkParcel(parcel: JsonObject, context: SyncRunContext): Promise<SyncSummary> {
    context.signal?.throwIfAborted();
    const summary = emptySyncSummary();
    const id = String(parcel.id);
    // A link read queued this check because one was due, or the account's apps opened because the schedule checks
    // the parcel now that it is on screen: that check, brought forward, asks as the schedule would. A check of the
    // parcel under way meanwhile, such as the scheduled run's, may have checked it, which stands in for it.
    if (context.trigger === 'opened') {
      const current = await this.client.getPackage(id);
      const account = typeof current?.user_id === 'string' && current.one_off !== true;
      if (!current || !(account ? isAccountOpenedSyncDue(current, this.now()) : isOpenedParcelSyncDue(current, this.now()))) {
        return summary;
      }
      parcel = current;
      if (account) context = { ...context, onSchedule: true };
    }
    const userId = typeof parcel.user_id === 'string' ? parcel.user_id : null;
    // What the reader just changed, such as a postcode given to a provider, no check has asked with yet: the time of the
    // last one, which spaces its carrier's, does not hold this one back.
    const unasked = context.trigger === 'changed' && Date.parse(String(parcel.last_synced_at ?? '')) < Date.parse(context.requestedAt ?? '');
    // A refresh by hand waits for the last check to be 2 minutes old, every other check for the persisted cooldown.
    const due = context.trigger === 'refresh' ? isRefreshDue(parcel, this.now())
      : isTrackingSyncDue(unasked ? { ...parcel, last_synced_at: null } : parcel, this.now())
      || (context.trigger === 'opened' && carriersForReader(parcel, this.now().getTime()).length > 0);
    // A check of the same number under way, such as the scheduled run's: this one waits for it and takes its answers
    // rather than asking again. One of the same parcel stands in for this one, which only waits for it to end.
    const joined = due ? this.holds.holder(numberKey(parcel)) : undefined;
    const same = joined?.parcelId === id;
    // With the readers' lane on, a check of a parcel's lets another of the number wait for its answers in turn.
    const lookups = joined && !same && joined.lookups ? joined.lookups : this.readerLane ? new SharedLookups([parcel]) : undefined;
    // Without a check, the merge below still holds the account.
    const hold: CheckHold = {
      parcelId: id, keys: due ? checkKeys(parcel, !askedFor(context)) : userId ? [`account:${userId}`] : [],
      browser: due && this.opensBrowser(parcel), lookups,
    };
    const release = await this.holds.acquire(hold, context.signal);
    const checked = parcel;
    let late: Promise<RoutedResult | null> | undefined;
    try {
      const prior = same ? joined?.completed : undefined;
      if (due && !(prior && prior.generation === parcel.tracking_generation && prior.carrier === parcel.carrier && prior.postcode === parcel.dpd_postcode)) {
        summary.checked = 1;
        const from = this.now().getTime();
        // A check that fails has still asked, and stored when it did.
        const outcome = await this.syncOne(checked, context, lookups, () => { if (userId) this.#unmerged.add(checked); },
          (answer) => { late = answer; })
          .finally(() => { if (context.onSchedule) this.#broughtForward.set(id, { from, to: this.now().getTime() }); });
        if (outcome === 'updated' || outcome === 'unchanged') {
          hold.completed = { generation: parcel.tracking_generation, carrier: parcel.carrier, postcode: parcel.dpd_postcode };
        }
        summary[outcome] += 1;
      }
      if (userId) await this.linkConfirmedParcels(userId);
    } finally {
      this.#unmerged.delete(checked);
      release();
    }
    // Neither the check's reader nor the next job waits for it.
    if (late) void this.addLateAnswer(id, String(parcel.tracking_number), late);
    // An account parcel another check has stored and not merged yet: that check sends the news once merged. A check
    // that stored no news, as most readers' checks, has none to send but what another left it: what waits, such as a
    // notice held for quiet hours, goes with the next dispatch, as a scheduled run's check without news leaves it.
    if (summary.updated > 0 || this.#newsOwed) await this.notifyOnceMerged(summary, context.signal);
    return summary;
  }

  /**
   * Adds what Postal Ninja still tells of a parcel 17TRACK served first (`besideAnswer` in trackingRouting.ts), once it
   * answers: its scans that no stored one can be (`lateScans`) and, when the apps then read one of them as the current
   * one, its stage and words, never a step back. It asks nobody and is no check: when the parcel was checked and what
   * 17TRACK told of it stay. A parcel its reader changed meanwhile, or that a carrier Peek asks itself now has, is left as
   * it is. One 17TRACK has no more than a label for is Postal Ninja's from then on: a label is no answer for a parcel that
   * moves.
   */
  private async addLateAnswer(id: string, number: string, late: Promise<RoutedResult | null>): Promise<void> {
    try {
      const answer = await late;
      const listed = answer && await this.client.getPackage(id);
      if (!answer || !listed) return;
      // After a check of the parcel or a merge of its account's under way.
      const release = await this.holds.acquire({ parcelId: id, browser: false,
        keys: [numberKey(listed), ...(typeof listed.user_id === 'string' ? [`account:${listed.user_id}`] : [])] });
      try {
        const parcel = await this.client.getPackage(id);
        const data = parcel?.carrier_data;
        if (!parcel || !isRecord(data) || parcel.tracking_number !== number || parcel.sync_status !== 'ok'
          || data.tracking_provider !== '17TRACK' || directCarrier(String(parcel.carrier))) return;
        const now = this.now();
        const added = lateScans(parcel, buildEvents(parcel, answer.result, answer.sourceCarrierId, now), now);
        if (added.length === 0) return;
        const stored = storedEventIdentities(parcel);
        const routing = isRecord(data.routing) ? data.routing : {};
        const shown = shownScan([...stored, ...added], now, stored);
        const leads = shown !== undefined && added.includes(shown) && !['delivered', 'returned'].includes(String(parcel.current_stage))
          && stepRank(shown.stage) >= stepRank(parcel.current_stage);
        const last = new Date(Math.max(Date.parse(String(routing.last_event_at)) || 0, ...added.map((scan) => Date.parse(String(scan.occurred_at))))).toISOString();
        const moved = hasRoutingProgress({ current_stage: parcel.current_stage, events: stored } as unknown as CarrierResult);
        const details = [...markedTexts(stored).map((value) => ({ value })), ...lastingDetails(data), ...lastingDetails(answer.result)];
        const applied = await this.client.applyTrackingSync(parcel, leads ? {
          current_stage: shown.stage, last_status_text: shown.description,
          // A parcel on its way back to the sender has no delivery to expect.
          ...shown.stage === 'returned' ? { expected_delivery: null } : {},
          carrier_data: { ...data, last_status_text: shown.description, last_update: last,
            ...shown.stage === 'returned' ? { return_followed_until: new Date(now.getTime() + RETURN_FOLLOWED_MS).toISOString() } : {},
            // 17TRACK's next answer, which may lack that scan, is then older than the parcel.
            routing: { ...routing, last_event_at: last, ...moved ? {} : { preferred_provider: 'Postal Ninja' } } },
        } : {}, withPrivateMarks(added, details));
        if (!applied) return;
        logOperationalEvent('late_answer_added', { package_id: id, provider: 'Postal Ninja', scans: added.length, leads });
      } finally {
        release();
      }
      await this.notifyOnceMerged({ ...emptySyncSummary(), checked: 1, updated: 1 });
    } catch (error) {
      captureOperationalError(error, { component: 'tracking', operation: 'add_late_answer' });
    }
  }

  /** Sends the news stored so far, or leaves it to the check under way that merges its account's parcels last. */
  private async notifyOnceMerged(summary: SyncSummary, signal?: AbortSignal): Promise<void> {
    this.#newsOwed = this.#unmerged.size > 0;
    if (!this.#newsOwed) await this.dispatchNotifications(summary, signal);
  }

  /**
   * The parcel as the scheduled run reads its cadence: a check an opening of the account's apps brought forward, the
   * parcel's last, counts as made a run later (OPENING_CHECK_CREDIT_MS), when the next run would have made it. A check
   * the opening moved into the window before the run's would otherwise add the run's own in the next.
   */
  private scheduledAs(parcel: JsonObject): JsonObject {
    const early = this.#broughtForward.get(String(parcel.id));
    const checked = Date.parse(String(parcel.last_synced_at ?? ''));
    return early && checked >= early.from && checked <= early.to
      ? { ...parcel, last_synced_at: new Date(checked + OPENING_CHECK_CREDIT_MS).toISOString() } : parcel;
  }

  /** Whether the parcel's check is expected to open a browser: its last lookup did, or its carrier has nothing else. */
  private opensBrowser(parcel: JsonObject): boolean {
    return checkedInBrowser(parcel) || this.adapter.browserOnly?.(String(parcel.carrier ?? '')) === true;
  }

  /**
   * Once per scraper release: one check of each open parcel the catalog's rules point to a
   * carrier its routing never asked, such as a lookup added before a scraper release
   * brought the number's detection rule, the name a provider gives or the carrier's
   * adapter, whose link nobody opens any more, of each unfiled one the release
   * taught a carrier to recognize, and of each delivered or returned unfiled one for a
   * carrier a provider named that it never asked (redetection.ts). So is each open parcel whose last answer the
   * release hands over to a delivery partner it never asked, once per parcel and partner (newDeliveryPartner),
   * however long ago anyone waited for it, and each open one filed under no carrier for more than a month, for the
   * carriers it never asked that can now answer for its number, once each (lateCarriers). One nobody has answered for,
   * with no carrier left to ask, is filed under the carrier its number names where that carrier is then sent nothing,
   * without a check (carrierOfNumber). The checks
   * most likely to change the parcel's answer go first, 50 waiting at most: the next batch goes once a scheduled run
   * can make none of the last one's (releaseChecks). Those of a carrier that spaces its checks out stay with the queue
   * and keep their places of the 50. A parcel still in its cooldown is queued by the first run after it ends.
   * Returns how many checks were queued; they wait behind every other job, a lookup's
   * check too.
   */
  async queueRedetections(signal?: AbortSignal): Promise<number> {
    const rules = catalogRules();
    if (this.#redetections?.rules !== rules) this.#redetections = { rules, listed: false, waiting: [] };
    const redetections = this.#redetections;
    if (redetections.listed && !redetections.waiting.length) return 0;
    const now = this.now().getTime();
    let queued = 0;
    let handoffs = 0;
    let late = 0;
    let paced = 0;
    try {
      if (!redetections.listed) {
        const leads: Array<{ packageId: string; userId: string | null; dueAt: number; rank: number; partner: string | null }> = [];
        const lateAsks = new Map<string, number>();
        let filed = 0;
        const fileByNumber = async (parcel: JsonObject) => {
          const carrier = filed < MAX_FILED_BY_NUMBER ? await carrierOfNumber(parcel, now) : null;
          try {
            if (carrier && await this.client.fileByNumber(String(parcel.id), String(parcel.tracking_generation), carrier)) filed += 1;
          } catch (error) {
            // A carrier the database refuses leaves its own parcels as they are.
            if (!(error instanceof SupabaseError) || error.code !== '23514') throw error;
            captureOperationalError(error, { component: 'tracking', operation: 'file_by_number' });
          }
        };
        // Every page, however many parcels the catalog points elsewhere.
        for (let before: string | undefined, more = true; more;) {
          const candidates = await this.client.listRedetectionCandidates(new Date(now - REDETECTION_WINDOW_MS), rules, before);
          for (const parcel of candidates) {
            if (lateUnfiled(parcel, now)) {
              const carriers = await lateCarriers(parcel, now);
              if (!carriers.length) {
                await fileByNumber(parcel);
                continue;
              }
              const dueAt = trackingSyncDueAt(parcel);
              if (dueAt === Infinity
                || carriers.some((carrier) => (lateAsks.get(carrier) ?? 0) >= MAX_LATE_ASKS_PER_CARRIER)) continue;
              for (const carrier of carriers) lateAsks.set(carrier, (lateAsks.get(carrier) ?? 0) + 1);
              leads.push({ packageId: String(parcel.id), userId: typeof parcel.user_id === 'string' ? parcel.user_id : null, dueAt,
                rank: LATE_RANK, partner: null });
              continue;
            }
            const lead = await rerouteAskable(parcel, rules, now);
            // A parcel filed under no carrier is checked for a carrier it never asked, or one the
            // release taught its number's shape. Asking again the carriers it asked rarely finds
            // more: its schedule does that, and opening the link of a lookup that left it.
            const reroute = lead && !(lead.rank === 2 && ['unknown', 'intl-post'].includes(String(parcel.carrier))) ? lead : null;
            const partner = reroute ? null : newDeliveryPartner(parcel);
            if (!reroute && !partner) {
              await fileByNumber(parcel);
              continue;
            }
            const dueAt = trackingSyncDueAt(parcel);
            if (dueAt === Infinity) continue;
            leads.push({ packageId: String(parcel.id), userId: typeof parcel.user_id === 'string' ? parcel.user_id : null, dueAt,
              rank: reroute?.rank ?? 1, partner });
          }
          const last = candidates.at(-1)?.created_at;
          more = candidates.length === REDETECTION_PAGE && typeof last === 'string';
          before = String(last);
        }
        // Listed newest first; the sort keeps that order within a rank.
        redetections.waiting = leads.sort((a, b) => a.rank - b.rank)
          .map(({ packageId, userId, dueAt, rank, partner }) => ({ packageId, userId, dueAt, partner, late: rank === LATE_RANK }));
        redetections.listed = true;
        if (filed > 0) logOperationalEvent('tracking_filed_by_number', { filed });
      }
      // Read from the queue, so that those an earlier server or release left count too: such a check is the parcel's own.
      const jobs = await this.client.waitingReleaseChecks();
      const inQueue = new Set(jobs.map((job) => job.packageId));
      redetections.waiting = redetections.waiting.filter((parcel) => !inQueue.has(parcel.packageId));
      const held = jobs.filter((job) => !job.checkedSince);
      if (held.some((job) => refreshLimit(job.parcel) === undefined)) return 0;
      paced = held.length;
      for (const parcel of [...redetections.waiting]) {
        if (paced + queued >= MAX_REDETECTIONS) break;
        if (parcel.dueAt > now) continue;
        redetections.waiting.splice(redetections.waiting.indexOf(parcel), 1);
        try {
          // One check per parcel and delivery partner: a later release finds the same partner while the check could not ask it.
          if (parcel.partner && !await this.client.claimHandoffRecheck(parcel.packageId, parcel.partner)) continue;
          await this.client.enqueueSyncJob({ packageId: parcel.packageId, userId: parcel.userId, background: true });
        } catch (error) {
          // Deleted, or merged into its twin, since the list was made: nothing is left to check.
          if (error instanceof SupabaseError && error.code === '23503') continue;
          throw error;
        }
        queued += 1;
        if (parcel.partner) handoffs += 1;
        if (parcel.late) late += 1;
      }
    } catch (error) {
      signal?.throwIfAborted();
      captureOperationalError(error, { component: 'tracking', operation: 'queue_redetections' });
    }
    if (queued > 0) logOperationalEvent('tracking_redetections_queued', { queued, handoffs, late, waiting: redetections.waiting.length, paced });
    return queued;
  }

  /**
   * The parcels whose re-check a scraper release queued and the run may make now, with each one's job: those without a
   * scan first, whose readers see an empty page, then the newest added. One of a carrier that spaces its checks out
   * (`refreshLimit`) stays with the queue, and one checked since it was queued has its answer: its job is closed. When
   * they cannot be read, the run goes on without.
   */
  private async releaseChecks(now: Date, signal?: AbortSignal): Promise<Map<JsonObject, string>> {
    try {
      const waiting = await this.client.waitingReleaseChecks();
      await this.client.finishReleaseChecks(waiting.filter((job) => job.checkedSince).map((job) => job.jobId), emptySyncSummary());
      const next = waiting.filter((job) => !job.checkedSince && refreshLimit(job.parcel) === undefined)
        .sort((a, b) => Number(b.unseen) - Number(a.unseen) || b.addedAt - a.addedAt).slice(0, RELEASE_CHECKS_READ);
      if (!next.length) return new Map();
      const stored = new Map((await this.client.listSyncCandidates(next.map((job) => job.packageId))).map((parcel) => [String(parcel.id), parcel]));
      return new Map(next.flatMap((job): Array<[JsonObject, string]> => {
        const parcel = stored.get(job.packageId);
        return parcel && refreshLimit(parcel) === undefined && isTrackingSyncDue(parcel, now) ? [[parcel, job.jobId]] : [];
      }));
    } catch (error) {
      signal?.throwIfAborted();
      captureOperationalError(error, { component: 'tracking', operation: 'list_release_checks' });
      return new Map();
    }
  }

  /** Closes the job of a release's re-check the run made. One left open is closed by the next run, which finds the parcel checked. */
  private async finishReleaseCheck(jobId: string, outcome: SyncOutcome, signal?: AbortSignal): Promise<void> {
    try {
      await this.client.finishReleaseChecks([jobId], { ...emptySyncSummary(), checked: 1, [outcome]: 1 });
    } catch (error) {
      signal?.throwIfAborted();
      captureOperationalError(error, { component: 'tracking', operation: 'finish_release_check' });
    }
  }

  /**
   * Why someone waits for each open parcel anyone waits for (listWaitingPackages): nobody waits for another it could
   * name (`canBeWaitedFor`). Null when it cannot be read: every parcel then keeps the cadence of one on screen.
   */
  private async waitingPackages(now: Date, signal?: AbortSignal): Promise<Map<string, Waiting> | null> {
    try {
      return await this.client.listWaitingPackages(new Date(now.getTime() - WATCHED_AFTER_OPEN_MS),
        new Date(now.getTime() - ON_SCREEN_MS), new Date(now.getTime() - LEFT_OPEN_AFTER_MS));
    } catch (error) {
      signal?.throwIfAborted();
      captureOperationalError(error, { component: 'tracking', operation: 'list_waiting_packages' });
      return null;
    }
  }

  /**
   * The archived parcels among these that someone they were shared with gets
   * alerts for. When they cannot be read, every archived parcel is checked daily.
   */
  private async sharedAlertPackages(parcels: readonly JsonObject[], signal?: AbortSignal): Promise<Set<string>> {
    const archived = parcels.filter((parcel) => parcel.archived_at != null).map((parcel) => String(parcel.id));
    if (archived.length === 0) return new Set();
    try {
      return await this.client.sharedAlertPackageIds(archived);
    } catch (error) {
      signal?.throwIfAborted();
      captureOperationalError(error, { component: 'tracking', operation: 'list_shared_alert_packages' });
      return new Set();
    }
  }

  /**
   * One-off parcels stay on the schedule while a link was opened lately, and
   * those filed under no carrier, or under one with no adapter of its own, while
   * they are new, followed or not: a check can find their carrier, or the one
   * that delivers them. They count as one owner, `limit` a run, the longest due
   * first, so lookups cannot starve accounts. Nor can they stop them: when a list
   * cannot be read, the others are still checked. Sets in `late`, by id, how long
   * each due one has been due, and says whether more were due than the run takes, and
   * which followed ones are late by LATE_CHECK_MS (`tooLate`, measureOverdue).
   */
  private async oneOffPackages(
    { followed, unfiled, failed }: OneOffLists,
    followedDue: (parcel: JsonObject, at: Date) => boolean,
    unfollowedDue: (parcel: JsonObject, at: Date) => boolean,
    now: Date,
    limit: number,
    late: Map<string, number>,
    heldBack: Map<string, number>,
    admit: (parcels: JsonObject[], limit: number) => JsonObject[] = (parcels) => parcels,
  ): Promise<{ parcels: JsonObject[]; spare: JsonObject[]; left: number; tooLate: Array<[id: string, waited: number]>;
    backlog?: { due: number; overdueMs: number | null } }> {
    const listed = new Set(followed.map((parcel) => String(parcel.id)));
    const unfollowed = new Set(await keptInTurns(unfiled, (parcel) => !listed.has(String(parcel.id)) && unfollowedDue(parcel, now)));
    const followedNow = await keptInTurns(followed, (parcel) => followedDue(parcel, now));
    // Apart, since the unfollowed ones have a slower cadence of their own. A list that could not be
    // read leaves its kind unknown, not empty; the unfollowed ones are those the followed list
    // leaves out, so they need both.
    const followedRead = !failed.has('list_one_off_packages');
    const { longest: overdue, found, tooLate } = await measureOverdue(followedNow, followedDue, now, this.#startedAt, late, this.#lastDue.lookup, 0, heldBack);
    if (followedRead) this.#lastDue.lookup = found;
    recordScheduledBacklog('lookup', followedRead ? followedNow.length : null, overdue);
    recordChecksStopped('lookup', followedRead ? (await keptInTurns(followed, (parcel) => checksStopped(parcel, now))).length : null);
    const bothRead = followedRead && !failed.has('list_unfiled_one_off_packages');
    // Measured whole: a carrier's limits are told apart only where somebody follows the parcel.
    const others = await measureOverdue(unfollowed, unfollowedDue, now, this.#startedAt, late, this.#lastDue.unfollowed);
    if (bothRead) this.#lastDue.unfollowed = others.found;
    recordScheduledBacklog('unfollowed', bothRead ? unfollowed.size : null, others.longest);
    // The backlog's count has the parcels a carrier's rate limit leaves (carrierLimits.ts); the run's share does not.
    const due = admit(latestFirst([...followedNow, ...unfollowed], late), limit);
    const taken = due.slice(0, limit);
    const past = due.slice(limit).filter((parcel) => refreshLimit(parcel) === undefined).slice(0, MAX_SPARE_LOOKUPS_PER_SYNC);
    return { left: due.length - taken.length, parcels: taken, spare: past, tooLate,
      ...followedRead ? { backlog: { due: followedNow.length, overdueMs: overdue } } : {} };
  }

  /** The one-off parcels oneOffPackages takes from, both lists read at once, with the ones that could not be read. */
  private async readOneOffPackages(now: Date, signal?: AbortSignal): Promise<OneOffLists> {
    const failed = new Set<string>();
    const [followed, unfiled] = await Promise.all([
      this.readList('list_one_off_packages', async () => await this.withScheduleRows(
        await this.client.listFollowedOneOffPackages(new Date(now.getTime() - ONE_OFF_FOLLOWED_MS)), now), failed, signal),
      this.readList('list_unfiled_one_off_packages',
        () => this.client.listUnfiledOneOffPackages(new Date(now.getTime() - REDETECTION_WINDOW_MS), PROVIDER_TRACKED_CARRIERS), failed, signal),
    ]);
    return { followed, unfiled, failed };
  }

  /**
   * The listed parcels, those whose schedule reads their stored rows (`scheduleReadsRows`) as the database now holds them
   * with these: the lists come without, thousands of parcels of which it reads the rows of a few hundred.
   */
  private async withScheduleRows(listed: JsonObject[], now: Date): Promise<JsonObject[]> {
    const reading = await keptInTurns(listed, (parcel) => scheduleReadsRows(parcel, now));
    if (!reading.length) return listed;
    const stored = await this.storedParcels(reading);
    return listed.map((parcel) => stored.get(String(parcel.id)) ?? parcel);
  }

  /** The parcels as the database now holds them with their stored rows, by id: one deleted or merged into its twin is left out. */
  private async storedParcels(parcels: readonly JsonObject[]): Promise<Map<string, JsonObject>> {
    if (!parcels.length) return new Map();
    return new Map((await this.client.listSyncCandidates(parcels.map((parcel) => String(parcel.id)))).map((parcel) => [String(parcel.id), parcel]));
  }

  /**
   * Those of the parcels a run takes that are still due, each now as the database holds it with its stored rows: one
   * deleted, merged into its twin or checked since the run listed it is left out.
   */
  private async withStoredRows(parcels: readonly JsonObject[], stillDue: (parcel: JsonObject) => boolean): Promise<JsonObject[]> {
    const stored = await this.storedParcels(parcels);
    return parcels.filter((parcel) => {
      const current = stored.get(String(parcel.id));
      return current !== undefined && (current.last_synced_at ?? null) === (parcel.last_synced_at ?? null) && stillDue(Object.assign(parcel, current));
    });
  }

  /** A list of parcels the run reads, empty when it cannot be read, whose operation `failed` then names. */
  private async readList(operation: string, read: () => Promise<JsonObject[]>, failed: Set<string>, signal?: AbortSignal): Promise<JsonObject[]> {
    try { return await read(); }
    catch (error) {
      signal?.throwIfAborted();
      captureOperationalError(error, { component: 'tracking', operation });
      failed.add(operation);
      return [];
    }
  }

  /**
   * Whether no check has run on the parcel since the run listed it. One that cannot be
   * read is left for the next run.
   */
  private async uncheckedSinceListed(parcel: JsonObject, signal?: AbortSignal): Promise<boolean> {
    try {
      const current = await this.client.getPackage(String(parcel.id));
      return current !== null && current.id === parcel.id && (current.last_synced_at ?? null) === (parcel.last_synced_at ?? null);
    } catch (error) {
      signal?.throwIfAborted();
      captureOperationalError(error, { component: 'tracking', operation: 'reread_unseen_recheck' });
      return false;
    }
  }

  /**
   * Whether the parcel is still the one the run listed: no merge removed it or gave it
   * another leg. One that cannot be read is checked, which a merge at worst supersedes.
   */
  private async unmergedSinceListed(parcel: JsonObject, signal?: AbortSignal): Promise<boolean> {
    try {
      const current = await this.client.getPackage(String(parcel.id));
      const merged = (row: JsonObject) => isRecord(row.carrier_data)
        ? `${row.carrier_data.original_package_id ?? ''} ${row.carrier_data.merged_package_id ?? ''}` : ' ';
      return current !== null && current.id === parcel.id && merged(current) === merged(parcel);
    } catch (error) {
      signal?.throwIfAborted();
      captureOperationalError(error, { component: 'tracking', operation: 'reread_merged_parcel' });
      return true;
    }
  }

  /** Merges the legs a carrier confirms are one parcel, and says how many pairs it merged. */
  private async linkConfirmedParcels(userId?: string): Promise<number> {
    try { return await this.client.autoLinkPackages(userId); }
    catch (error) {
      // A transient linking failure must not erase a successful tracking update.
      // The next scheduled or manual refresh retries reconciliation.
      captureOperationalError(error, { component: 'tracking', operation: 'auto_link_packages' });
      return 0;
    }
  }

  private async exclusive<T>(operation: () => Promise<T>): Promise<T> {
    const prior = this.#tail;
    let release!: () => void;
    this.#tail = new Promise<void>((resolve) => { release = resolve; });
    await prior;
    try {
      return await operation();
    } finally {
      release();
    }
  }

  /**
   * Tells what the job found so far: notifications first, then the delivery emails, which
   * need no push channel. A run may dispatch several times, so the counts add up.
   */
  private async dispatchNotifications(summary: SyncSummary, signal?: AbortSignal): Promise<void> {
    const prior = this.#dispatching;
    let done!: () => void;
    this.#dispatching = new Promise<void>((resolve) => { done = resolve; });
    try {
      await prior;
      await this.dispatchPush(summary, signal);
      await this.dispatchEmails(summary, signal);
    } finally {
      done();
    }
  }

  private async dispatchEmails(summary: SyncSummary, signal?: AbortSignal): Promise<void> {
    signal?.throwIfAborted();
    if (!this.emails) return;
    try {
      const emails = await this.emails.dispatch(signal);
      summary.emails_sent += emails.sent;
      summary.email_errors += emails.failed;
    } catch (error) {
      signal?.throwIfAborted();
      // The job's tracking work is done: an email run that could not start is tried by the next job.
      summary.email_errors += 1;
      captureOperationalError(error, { component: 'delivery-email', operation: 'dispatch' });
    }
  }

  private async dispatchPush(summary: SyncSummary, signal?: AbortSignal): Promise<void> {
    signal?.throwIfAborted();
    if (!this.notifier) return;
    try {
      const push = await this.notifier.dispatch(signal);
      addPushSummary(summary, push);
      // A failed send stays pending and the next dispatch tries it again, which heals a push
      // service's blip: only deliveries that fail again are reported. A UnifiedPush distributor's own failure
      // (one phone's ntfy refusing it while the app is not connected, or taking nobody's) is that phone's, not this server's.
      this.#pushFailureStreak = push.failed - (push.distributorFailed ?? 0) > 0 ? this.#pushFailureStreak + 1 : 0;
      if (this.#pushFailureStreak > 1 && shouldReportRepeatedFailure(this.#pushFailureStreak - 1)) {
        captureOperationalError(new Error('Push dispatch returned failed deliveries'), {
          component: 'push',
          operation: 'dispatch',
          failureCount: this.#pushFailureStreak,
        });
      }
    } catch (error) {
      signal?.throwIfAborted();
      if (error instanceof PushDispatchError) addPushSummary(summary, error.summary);
      summary.notification_errors += 1;
      captureOperationalError(error, { component: 'push', operation: 'dispatch' });
    }
  }

  /**
   * Forgets the notification receipts of stored scans the check restaged into news, so
   * the next dispatch announces them by the usual rules. A failure leaves them announced
   * as they were, and never fails the check.
   */
  private async reopenAnnouncements(
    parcel: JsonObject,
    restaged: string[],
    context: SyncRunContext,
    audit: TrackingSyncAudit,
  ): Promise<JsonObject> {
    if (restaged.length === 0) return {};
    try {
      return { scans_reannounced: await this.client.reopenScanAnnouncements(String(parcel.id), restaged) };
    } catch (error) {
      if (context.signal?.aborted) throw error;
      audit.reportError(error, 'reopen_announcements');
      return { scans_reannounced: 0, reannouncement_failed: true };
    }
  }

  // Unmapped carrier wording is review material, never a reason to fail a
  // refresh: a failed write is logged each time and reported to Sentry once.
  // The events keep their computed identities, whose prefix names the carrier
  // that worded them, but a universal provider's copy of a direct carrier's
  // scan is that carrier's wording (`carrierCopies`); a reused identity only
  // locates the sample row. Wording
  // the scraper mapped is sent too, so its open observation closes, and
  // wording its carrier map leaves unmapped on purpose closes as recorded.
  // Each observation names the check that saw it (`attemptId`): wording no
  // stored row carries has no sample event to tell its parcel and provider.
  // A universal answer's scans are read with the wording rules scoped to the
  // carrier it is about (`answerCarrier`), as the provider's reading reads them.
  private async recordStatusObservations(
    events: JsonObject[],
    carrierId: string,
    context: SyncRunContext,
    parcel: JsonObject,
    attemptId: string,
    stored: readonly JsonObject[] = [],
    reusedIdentities: ReadonlyMap<string, string> = new Map(),
    localEvents: JsonObject[] = [],
    answerCarrier: string | null = null,
  ): Promise<void> {
    for (const event of events) {
      const raw = isRecord(event.raw_data) ? event.raw_data : {};
      if (typeof raw.stage_source === 'string') recordStatusMapping(carrierId, raw.stage_source);
    }
    if (context.shop) return;
    const all = [...events, ...localEvents];
    const copies = carrierCopies(parcel, all, stored, reusedIdentities);
    const observations = collectStatusObservations(all, carrierId, copies, answerCarrier).map((observation) => {
      const row = reusedIdentities.get(observation.provider_event_id);
      return { ...observation, ...(row ? { provider_event_id: row } : {}), attempt_id: attemptId };
    });
    const mapped = collectMappedStatusKeys(all, carrierId, copies, answerCarrier);
    if (observations.length === 0 && mapped.length === 0) return;
    const version = deployedVersion();
    try {
      await this.client.recordTrackingStatusObservations(observations, mapped, version);
      for (const closing of statusMapClosings(observations)) {
        await this.client.closeTrackingStatusObservations(version, closing);
      }
    } catch (error) {
      if (context.signal?.aborted) return;
      logOperationalEvent('tracking_status_observation_write_failed', {
        carrier: carrierId,
        trigger: context.trigger,
        job_id: context.jobId ?? null,
        observations: observations.length,
        error_type: errorType(error),
      }, 'error');
      if (this.#reportedObservationFailure) return;
      this.#reportedObservationFailure = true;
      captureOperationalError(error, {
        component: 'tracking-status-observations',
        operation: 'record',
        carrier: carrierId,
      });
    }
  }

  /** `stored`: told each time the check writes what it found. `late`: given Postal Ninja's answer to come (`addLateAnswer`). */
  private async syncOne(parcel: JsonObject, context: SyncRunContext, lookups?: SharedLookups, stored?: () => void,
    late?: (answer: Promise<RoutedResult | null>) => void): Promise<SyncOutcome> {
    context.signal?.throwIfAborted();
    const id = String(parcel.id ?? '');
    if (!id) throw new TypeError('A package id is required for synchronization');
    const now = this.now();
    const routing = routingState(parcel);
    const audit = new TrackingSyncAudit(
      this.client,
      id,
      String(parcel.tracking_number ?? ''),
      String(parcel.carrier ?? '') || 'unknown',
      String(parcel.current_stage ?? 'pending'),
      context,
      now,
      routing.confirmed_number === parcel.tracking_number ? routing.confirmed_carrier ?? null : null,
      typeof parcel.expected_delivery === 'string' ? parcel.expected_delivery : null,
      handedTo(parcel),
      typeof parcel.expected_delivery === 'string' && parcel.expected_delivery.trim() ? deliveryToday(parcel, now) : null,
      !routing.last_success_at && String(parcel.current_stage ?? 'pending') === 'pending',
      newestEvent(parcel),
    );
    await audit.start();
    // A parcel just added, or looked up, with no progress saved yet: its first answer.
    const firstAnswer = context.trigger === 'added' && String(parcel.current_stage ?? 'pending') === 'pending';
    // The carrier the check filed the parcel under, when it changed it, and whether it left a carrier asking the postcode.
    const filed: { carrier?: string; postcode?: boolean } = {};
    try {
      const outcome = await untilShutdown(withRoyalBrowserAdmission(String(parcel.carrier ?? ''), this.client,
        () => this.check(parcel, context, audit, now, lookups, filed, stored, late), context.signal), context.signal);
      // A number that reads as mistyped is counted for review, never suggested, and apart when
      // its first check found scans all the same.
      if (firstAnswer && outcome !== 'superseded' && !context.shop) {
        noteTypoCandidate(String(parcel.tracking_number ?? ''), typeof parcel.user_id === 'string' ? 'account' : 'lookup',
          outcome === 'updated' ? 'answered' : 'unanswered');
      }
      if (outcome !== 'superseded') await this.giveAccountPostcode(parcel, filed.carrier ?? String(parcel.carrier ?? ''), filed.postcode === true);
      return outcome;
    } catch (error) {
      // Shutdown ends the check now, whatever its carrier is still doing: the job goes back to the queue.
      if (context.signal?.reason instanceof WorkerShutdown) await audit.interrupt();
      // A deletion or carrier change that the lease renewal noticed before the check's next write
      // ends it as that write would have, so its attempt is not left running.
      else if (await this.withdrawn(context, String(parcel.id))) await audit.finish({ outcome: 'superseded' });
      throw error;
    }
  }

  /** Counts what the check's end, now saved, made of the answer the parcel's page showed meanwhile, and deletes that answer. */
  private async endEarlyAnswer(parcel: JsonObject, early: { answer: EarlyAnswer; at: number; kept: Promise<boolean> } | null,
    saved: JsonObject, rows: readonly JsonObject[]): Promise<void> {
    if (!early || !await early.kept) return;
    try {
      const shown = await this.client.endEarlyAnswer(parcel);
      if (shown !== null) recordEarlyAnswer(earlyOutcome(early.answer, saved.current_stage, rows), shown, (performance.now() - early.at) / 1_000);
    } catch (error) {
      captureOperationalError(error, { component: 'tracking', operation: 'end_early_answer' });
    }
  }

  /**
   * Gives an account's parcel its owner's postcode, or a guest's lookup the one their device keeps, once
   * its check filed it under a carrier that shows more with one, or left it with an ask for one: a carrier's,
   * or that of the place where it waits (`asked`, accountPostcode.ts). It queues the check that asks the
   * carrier with it. A job of the parcel's that still runs leaves that check to the schedule, which finds it
   * unchecked. One the carrier refused to name that place with is taken back.
   */
  private async giveAccountPostcode(parcel: JsonObject, carrier: string, asked: boolean): Promise<void> {
    const giver = postcodeGiver(parcel);
    if (!giver || !wantsAccountPostcode(parcel, carrier) && !asked) return;
    try {
      const current = await this.client.getPackage(String(parcel.id));
      if (!current || postcodeGiver(current) !== giver) return;
      const refused = refusedPostcodeWrite(current);
      if (refused) {
        if (await this.client.updatePackageAtGeneration(String(current.id), String(current.tracking_generation), refused)) {
          logOperationalEvent('account_postcode_taken_back', { package_id: String(current.id), carrier: String(current.carrier) });
        }
        return;
      }
      const asking = askedPostcodeCarrier(current);
      if (!wantsAccountPostcode(current, String(current.carrier)) && !asking) return;
      const id = String(current.id);
      const given = giver === 'account' ? await this.client.accountPostcodes(String(current.user_id))
        : devicePostcodes(await this.client.linkDeliveryPostcode(id));
      const write = accountPostcodeWrite(current, given) ?? askedPostcodeWrite(current, given);
      if (!write) return;
      const givenCarrier = String(write.carrier ?? current.carrier);
      const generation = String(current.tracking_generation);
      // A guest's is given while the link that keeps it is the parcel's only one (give_link_delivery_postcode).
      if (!await (giver === 'account' ? this.client.giveAccountPostcode(id, generation, write)
        : this.client.giveLinkDeliveryPostcode(id, generation, { ...write, carrier: givenCarrier }))) return;
      const source = giver === 'device' ? 'device'
        : settingsPostcodeChosen(givenCarrier, String(current.tracking_number ?? ''), given) ? 'settings' : 'parcels';
      logOperationalEvent('account_postcode_given', { package_id: id, carrier: givenCarrier, source,
        ...asking ? { asked: true } : {} });
      recordAccountPostcodeGiven(source, asking ? 'asked' : waitsForPickupPostcode(current, givenCarrier) ? 'pickup' : 'shows_more');
      await this.client.enqueueSyncJob({ ...giver === 'account' ? { userId: String(current.user_id) } : {}, packageId: id,
        reason: 'changed' });
    } catch (error) {
      captureOperationalError(error, { component: 'tracking', operation: 'give_account_postcode', carrier });
    }
  }

  /** Whether the check stopped because a deletion, a carrier change or a link to another parcel took its job. */
  private async withdrawn(context: SyncRunContext, packageId: string): Promise<boolean> {
    if (!(context.signal?.reason instanceof SyncJobLeaseLost) || !context.lease) return false;
    return await this.client.syncJobWithdrawn(context.lease.jobId, packageId).catch(() => false);
  }

  /** One parcel's check, from choosing its carrier to the end of its audit. */
  private async check(
    parcel: JsonObject,
    context: SyncRunContext,
    audit: TrackingSyncAudit,
    now: Date,
    lookups: SharedLookups | undefined,
    filed: { carrier?: string; postcode?: boolean },
    stored?: () => void,
    late?: (answer: Promise<RoutedResult | null>) => void,
  ): Promise<SyncOutcome> {
    const carrierId = String(parcel.carrier ?? '');
    const accountRequired = onlyBuyerSees(parcel);
    const unsupported = accountRequired || (!AUTOMATIC_CARRIER_IDS.has(carrierId) && !this.adapter.fetchUniversal);
    // Rows an older release stored of a reused number's earlier parcel, which today's rules
    // refuse: the check deletes them first and routes the parcel as if it never had them.
    const earlier = unsupported ? null : earlierParcelRows(parcel);
    if (earlier) Object.assign(parcel, withoutEarlierParcel(parcel), { sync_status: 'syncing', sync_error: null });
    // What waited for the lookup's reader is asked now that they are here, or have the parcel in their account. Its next
    // turn is saved before the asking, so a check that fails or is cut short does not have their open page queue another
    // each time it looks.
    const read = context.trigger === 'opened' || context.trigger === 'refresh' || !unownedLookup(parcel);
    const owed = !unsupported && read ? carriersForReader(parcel, now.getTime()) : [];
    if (owed.length) parcel.carrier_data = askedForReader(parcel, owed, now.getTime());
    let previousStage = String(parcel.current_stage ?? 'pending');
    const addition = isRecord(parcel.carrier_data) && parcel.carrier_data.add_recognition_pending === true;
    let consumeAddition = addition;
    // The delivery probe the check's lookups last made or kept: whatever the check saves carries it, though the
    // origin failed or routing set its answer aside, so its gap counts it.
    let lookupProbe: JsonObject | null = null;
    // What a handoff's carrier made of the postcode the check's lookups asked it with (accountPostcode.ts).
    let lookupHandoffPostcode: HandoffPostcodeMark | null = null;
    // The earlier carrier's follow-up the check made while the delivery carrier failed: its new scans, and when it
    // was asked, are saved whether the check fails or another source answers.
    const outage: { earlier?: EarlierInOutage } = {};
    // The people's details the check's answers gave, those of an answer or a carrier the parcel doesn't keep among them.
    const detailsGiven: LastingDetail[] = [];
    // The carrier's answer the parcel's page shows while the check asks others (`goesOn`).
    let early: { answer: EarlyAnswer; at: number; kept: Promise<boolean> } | null = null;

    const persist = async (
      values: JsonObject,
      newEvents: JsonObject[] = [],
      deleteDescriptions: string[] = [],
      deleteEventIds: string[] = [],
    ) => {
      context.signal?.throwIfAborted();
      if (lookupProbe) {
        values.carrier_data = { ...(isRecord(values.carrier_data) ? values.carrier_data : isRecord(parcel.carrier_data) ? parcel.carrier_data : {}),
          delivery_probe: lookupProbe };
      }
      if (lookupHandoffPostcode) {
        values.carrier_data = { ...(isRecord(values.carrier_data) ? values.carrier_data : isRecord(parcel.carrier_data) ? parcel.carrier_data : {}),
          [HANDOFF_POSTCODE]: { ...lookupHandoffPostcode } };
      }
      if (consumeAddition) {
        const data = { ...(isRecord(values.carrier_data) ? values.carrier_data : isRecord(parcel.carrier_data) ? parcel.carrier_data : {}) };
        delete data.add_recognition_pending;
        values.carrier_data = data;
      }
      // A scan that names one of these details is marked while they are known: a later answer can leave a detail out, and
      // those the parcel is shared with read none of the words that still name it (privateDetails.ts).
      const rows = storedEventIdentities(parcel);
      const details = [...markedTexts(rows).map((value) => ({ value })), ...detailsGiven,
        ...[parcel.carrier_data, values.carrier_data, outage.earlier?.answer].flatMap(lastingDetails)];
      const mark = async (stored: JsonObject[]) => {
        const { words, places } = unmarkedPrivateScans(stored, details);
        if (words.length === 0 && places.length === 0) return;
        await this.client.markPrivateScans(String(parcel.id), words, places);
        for (const row of rows) {
          if (words.includes(String(row.provider_event_id))) row[PRIVATE_WORDS] = true;
          if (places.includes(String(row.provider_event_id))) row[PRIVATE_PLACE] = true;
        }
      };
      newEvents = withPrivateMarks(newEvents, details);
      const rewritten = new Set([...deleteEventIds, ...newEvents.map((event) => String(event.provider_event_id))]);
      await mark(rows.filter((row) => !rewritten.has(String(row.provider_event_id))));
      const applied = context.lease
        ? await this.client.applyTrackingSync(parcel, values, newEvents, deleteDescriptions, deleteEventIds, context.lease)
        : await this.client.applyTrackingSync(parcel, values, newEvents, deleteDescriptions, deleteEventIds);
      // Nothing was written: the scans it read, and those of its answer another check has stored since, are marked where
      // they are, for what this check alone knows.
      if (!applied) await mark([...rows, ...newEvents]);
      if (applied === null) throw new OvertakenTrackingSync('Another check wrote the parcel during the check');
      if (!applied) {
        throw new SupersededTrackingSync('Tracking configuration changed during the check');
      }
      // Its opening "syncing" mark stores nothing a dispatch could send.
      if (values.sync_status !== 'syncing') {
        stored?.();
        await this.endEarlyAnswer(parcel, early, { ...parcel, ...values }, newEvents);
      }
      if (typeof values.carrier === 'string') filed.carrier = values.carrier;
      const saved = { ...parcel, ...values };
      const routing = routingState(saved);
      filed.postcode = routing.input_needed?.field === 'dpdPostcode' || waitsAtUnnamedPlace(saved, String(saved.carrier ?? ''));
      audit.filed(String(saved.carrier ?? '') || 'unknown',
        routing.confirmed_number === saved.tracking_number ? routing.confirmed_carrier ?? null : null);
      if (consumeAddition) {
        parcel.carrier_data = values.carrier_data;
        consumeAddition = false;
      }
    };
    // The first check of a lookup without an account goes on to others once its carrier has answered: its page shows that
    // answer meanwhile. What the check stores and sends stays the same, and a failure here changes nothing of it.
    const showsEarly = SHOWS_EARLY_ANSWER && unownedLookup(parcel) && parcel.last_synced_at == null
      && previousStage === 'pending' && storedEventIdentities(parcel).every(ownRow);
    const goesOn = (origin: CarrierResult, carrier: string) => {
      if (!showsEarly || early || carrier !== carrierId) return;
      try {
        const answer = earlyAnswer(parcel, origin, carrier, this.now());
        if (answer) early = { answer, at: performance.now(), kept: this.client.keepEarlyAnswer(parcel, answer).catch((error: unknown) => {
          captureOperationalError(error, { component: 'tracking', operation: 'keep_early_answer', carrier });
          return false;
        }) };
      } catch (error) {
        captureOperationalError(error, { component: 'tracking', operation: 'read_early_answer', carrier });
      }
    };
    const superseded = async (error: SupersededTrackingSync): Promise<SyncOutcome> => {
      await audit.finish({ outcome: 'superseded', ...(error instanceof OvertakenTrackingSync ? { errorType: 'NewerParcelWrite' } : {}) });
      return 'superseded';
    };
    // A check whose sources all failed saves the earlier carrier's follow-up (`outage`) with its own values: the
    // scans new to the parcel, the copies they absorb, and when that carrier was asked. Stage and summary stay, but
    // for the delivery or return it brings (`endInOutage`), which they take as at an answered check.
    const besideFailure = (values: JsonObject): { values: JsonObject; added: JsonObject[]; absorbed: string[] } => {
      const earlier = outage.earlier;
      if (!earlier) return { values, added: [], absorbed: [] };
      const { events: added, absorbed } = earlierScansInOutage(parcel, earlier);
      const data = isRecord(values.carrier_data) ? values.carrier_data : isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
      const end = endInOutage(parcel, added, now);
      return { values: { ...values, carrier_data: { ...data, earlier_checked_at: earlier.at }, ...end ? {
        current_stage: end.stage,
        last_status_text: String(end.description ?? '').trim() || parcel.last_status_text || null,
        // A parcel on its way back to the sender has no delivery to expect.
        ...end.stage === 'returned' ? { expected_delivery: null } : {},
      } : {} }, added, absorbed };
    };

    if (unsupported) {
      audit.record('selected', 'succeeded', 0, { automatic: false });
      audit.skip('fetch', 'unsupported_carrier');
      audit.skip('normalize', 'unsupported_carrier');
      audit.skip('persist_events', 'unsupported_carrier');
      try {
        await audit.step('persist_package', async () => {
          await persist({
            sync_status: 'unsupported',
            // A parcel an app added from the shop is followed by that app's readings (shopImport): no error to show.
            sync_error: accountRequired && typeof parcel.shop_site === 'string' && parcel.shop_site ? null
              : accountRequired ? amazonAccountMessage() : 'Automatic updates are unavailable for this carrier. Change the carrier or check the tracking link.',
            last_synced_at: null,
          });
        });
        await audit.finish({ outcome: 'unsupported' });
        return 'unsupported';
      } catch (error) {
        context.signal?.throwIfAborted();
        if (error instanceof SupersededTrackingSync) return superseded(error);
        audit.reportError(error, 'persist_package');
        await audit.finish({ outcome: 'error', error });
        throw error;
      }
    }

    let operation: 'selected' | 'fetch' | 'normalize' | 'persist_events' | 'persist_package'
      = 'selected';
    let result: CarrierResult | null = null;
    let sourceCarrierId: string | null = null;
    let reportedStage: string | null = null;
    let selectedStage: string | null = null;
    // The words of the scan that gives the parcel a stage its carrier's pending summary does not.
    let stageText: string | null = null;
    let events: JsonObject[] = [];
    let anomalies: SyncAnomalyCode[] = [];
    try {
      await audit.step('selected', async () => {
        await persist({ sync_status: 'syncing', sync_error: null, ...(earlier ? {
          current_stage: parcel.current_stage, last_status_text: null, expected_delivery: null, carrier_data: parcel.carrier_data,
        } : owed.length ? { carrier_data: parcel.carrier_data } : {}) }, [], [], earlier ?? []);
      }, () => ({ automatic: true, ...(earlier ? { earlier_parcel_rows: earlier.length } : {}) }));

      operation = 'fetch';
      let fetched: RoutedResult;
      const fetchStartedAt = performance.now();
      // The check sees the routing its number shares with the other copies in the run.
      const checks = lookups?.for(parcel);
      // Another copy's routing for the number may still hold what the earlier parcel taught.
      const subject = checks ? earlier ? withoutEarlierParcel(checks.parcel) : checks.parcel : parcel;
      const once = <T>(key: readonly unknown[], lookup: () => Promise<T>) => checks ? checks.once(key, lookup) : lookup();
      // Where the parcel was looked up from stays the parcel's, even for a carrier asked without its data.
      const lookupCountry = normalizedLookupCountry(isRecord(subject.carrier_data) ? subject.carrier_data.lookup_country_hint : undefined);
      // So does its delivery probe's marker, so the probe's gap holds for that carrier too.
      const savedProbe = isRecord(subject.carrier_data) ? subject.carrier_data.delivery_probe : undefined;
      const withSavedProbe = (candidate: JsonObject) => isRecord(savedProbe) && isRecord(candidate.carrier_data)
        && candidate.carrier_data.delivery_probe === undefined
        ? { ...candidate, carrier_data: { ...candidate.carrier_data, delivery_probe: savedProbe } } : candidate;
      // A partner's minimum interval runs from the last ask of the number by either path: the router's
      // (`paced_asks`, and this check's) and a handoff probe's (`delivery_probe`, this check's or the saved one).
      const subjectNumber = normalizeTrackingNumber(String(subject.tracking_number ?? ''));
      const pacedAsks = routingState(subject).paced_asks;
      const routerAsks = new Map<string, number>();
      const routerAsked = (carrier: string, asked: string) => normalizeTrackingNumber(asked) !== subjectNumber ? 0
        : Math.max(Date.parse(String(pacedAsks?.[carrier] ?? '')) || 0, routerAsks.get(carrier) ?? 0);
      const probeAsked = (carrier: string, asked: string) => {
        const probe = lookupProbe ?? savedProbe;
        return isRecord(probe) && probe.carrier === carrier && typeof probe.number === 'string'
          && normalizeTrackingNumber(probe.number) === normalizeTrackingNumber(asked) ? Date.parse(String(probe.at)) || 0 : 0;
      };
      const partnerErrors = new Set<unknown>();
      const keep: HandoffKeep = { probe: (probe: JsonObject) => { lookupProbe = probe; },
        earlier: (earlier: EarlierInOutage) => { outage.earlier = earlier; },
        handoffPostcode: (mark: HandoffPostcodeMark) => { lookupHandoffPostcode = mark; },
        askedAt: (carrier: string, asked: string) => Math.max(routerAsked(carrier, asked), probeAsked(carrier, asked)),
        partnerFailed: (error: unknown) => { partnerErrors.add(error); }, goesOn };
      // A check nobody asked for of a number nobody has answered, an account's for a day or a lookup's
      // that left the schedule, contacts one provider at most.
      const sparse = !askedFor(context)
        && (unseenRecheckDue(subject, now) !== undefined || sparseLookupRecheck(subject, now));
      const unseen = unseenFor(subject, now);
      // A release's check of a parcel past recognition's month asks the carriers it never asked, and nobody else.
      // So does a check of the carriers whose delivery waited for the reader.
      const release = context.trigger === 'release';
      const lateAsks = release && lateUnfiled(subject, now.getTime())
        ? new Set([...owed, ...await lateCarriers(subject, now.getTime())]) : owed.length ? new Set(owed) : undefined;
      // What the providers had for each carrier's parcels orders them: read hourly, and no check waits for the read.
      void loadProviderCoverage(this.client, now.getTime());
      // Only a check someone asked for, or a lookup's, skips the scheduled cadence: a release's re-check keeps it.
      try {
        fetched = await audit.observeFetch(async () => this.adapter.fetchUniversal && carrierId !== 'amazon-shipping'
          ? await new TrackingRouter({
            direct: (candidate, carrier) => this.fetchResult(withSavedProbe(candidate), carrier, checks, askedFor(context), lookupCountry, keep),
            handoff: (candidate, carrier, origin) => this.fetchResult(withSavedProbe(candidate), carrier, checks, askedFor(context),
              lookupCountry, keep, origin),
            failedAtPartner: (error) => partnerErrors.has(error),
            goesOn,
            universal: (source, number, timeout, postcode, timezone, carrier) => once(universalLookupKey(source, number, postcode, timezone, carrier),
              () => this.adapter.fetchUniversal!(source, number, timeout, postcode, timezone, carrier)),
            reusedUniversal: (source, number, postcode, timezone, carrier) => {
              const shared = checks?.reuse<CarrierResult>(universalLookupKey(source, number, postcode, timezone, carrier));
              if (shared || context.trigger !== 'added') return shared;
              // What a provider told the Add sheet a moment ago, that it has nothing for the number, stands for asking it again.
              const miss = takePreflightMiss(source, number, postcode, timezone, carrier);
              return miss === undefined ? undefined : Promise.reject(miss);
            },
            health: this.client, now: this.now, refusals: providerRefusals, observed: observedCoverage,
            askedElsewhere: probeAsked, onAsk: (carrier: string) => { routerAsks.set(carrier, this.now().getTime()); },
            // Only a scheduled check leaves a carrier resting from a spell of refusals: a release's re-check reads it.
            ...(scheduledCheck(context) ? { restsUntil: (carrier: string) => {
              const end = carrierRests.until(carrier, this.now().getTime());
              if (end) audit.noteRested(carrier);
              return end;
            } } : {}),
            resting: (carrier: string) => carrierRests.rests(carrier, this.now().getTime()),
            ...(lateAsks ? { lateAsks, unread: release && unownedLookup(subject) } : {}),
            // The checks a carrier's own pacing deferred come back a run apart (pacedTurns.ts).
            pacedTurn: (carrier: string, free: number) => pacedTurns.take(carrier, subjectNumber, free, this.now().getTime()),
            ...(unseen !== null ? { hourlyUntil: now.getTime() - unseen + UNSEEN_HOURLY_MS } : {}),
            ...(context.shop ? {} : { takePrefetchedUniversal: takePreflightHistory }), preflightInputNeeded, refuses: refusesNumber,
            ...(this.adapter.plannedScans ? { plannedScans: (carrier: string) => this.adapter.plannedScans!(carrier) } : {}),
            withoutCopies: (watermark: number, value: RoutedResult, provider?: CarrierResult) => watermarkWithoutCopies(parcel, watermark, value, provider, now.getTime()),
            newScans: (value: RoutedResult) => scansMissing(parcel, value),
            daysPast: (value: RoutedResult, confirmed: boolean) => daysPast(parcel, value, now, confirmed),
            holdsTruncatedPart: (value: RoutedResult) => holdsTruncatedPart(parcel, value),
            // What the carrier answered the Add sheet a moment ago stands for asking it again.
            ...(this.adapter.recognize ? { recognize: (carrier: string, number: string, context?: TrackingContext) =>
              once(recognitionKey('http', carrier, number), async () => takePreflightRecognition(carrier, number)
                ?? await this.adapter.recognize!(carrier, number, context)) } : {}),
            ...(this.adapter.recognizeBrowser ? { recognizeBrowser: (carrier: string, number: string, context?: TrackingContext, previousError?: unknown) =>
              once(recognitionKey('browser', carrier, number), () => this.adapter.recognizeBrowser!(carrier, number, context, previousError)) } : {}),
            enablePostalNinja: process.env.TRACKING_ENABLE_POSTAL_NINJA === 'true',
            // Someone who just added the parcel waits for this answer: with no carrier to ask, Postal Ninja goes beside 17TRACK.
            ...(late && context.trigger === 'added' && parcel.last_synced_at == null ? { besideAnswer: late } : {}),
            enableTrack123: true,
            providers: context.shop ? 'none' : askedProviders(),
            refreshed: context.trigger === 'refresh',
          }).fetch(subject, !askedFor(context), context.signal, addition, sparse)
          : await this.fetchResult(subject, carrierId, checks, askedFor(context), lookupCountry, keep));
      } catch (error) {
        if (carrierId === 'amazon-shipping' && error instanceof CarrierError && error.reason === 'history_expired') {
          audit.skip('normalize', 'history_expired');
          audit.skip('persist_events', 'history_expired');
          await persist({ sync_status: 'unsupported', sync_error: AMAZON_HISTORY_EXPIRED, last_synced_at: this.now().toISOString() });
          await audit.finish({ outcome: 'unsupported' });
          return 'unsupported';
        }
        // A label created is no progress either (routing's PROGRESS_STAGES): a parcel that only
        // ever showed one, such as a reused number's earlier label that has since dropped out,
        // waits like a pending one while every source answers without data. So does one whose progress only rows read
        // apart since showed (`rereadStage`), such as a script's first steps its carrier now holds back as written ahead.
        const hasProgress = !['pending', 'registered'].includes(rereadStage(parcel, error instanceof RoutingDeferred ? error.routing : undefined));
        // The parcel's own carrier does not know it yet: fallback providers failing on the
        // same unannounced number is not an outage, and the routing state keeps their cooldowns.
        // Without a carrier to ask, every provider answering without history means the same.
        // A provider resting on a rate limit was not asked, and a universal provider that failed
        // (transport, challenge, unreadable answer) did not answer: neither says anything about
        // the number. A carrier's own adapter failing does. So does the parcel's own carrier asking
        // for an input: only the owner can supply it, so the missed checks show that request. A
        // refused number shows at the first check (below).
        const failures = error instanceof RoutingDeferred
          ? Object.entries(error.routing.failures).filter(([source, failure]) => failure.kind !== 'rate_limited'
            && (directCarrier(source) || ['not_found', 'no_history', 'input_required'].includes(failure.kind)))
            .map(([, failure]) => failure)
          : [];
        const routingUnannounced = error instanceof RoutingDeferred
          && error.routing.failures[carrierId]?.kind !== 'input_required'
          && deferredTrackingFailure(error.routing.failures, carrierId) !== PLACEHOLDER_NUMBER
          && (Boolean(error.routing.provider_input_needed) || error.routing.failures[carrierId]?.kind === 'not_found'
            || (failures.length > 0 && failures.every((failure) => ['not_found', 'no_history', 'input_required'].includes(failure.kind))));
        if (!hasProgress && (isUnannouncedTrackingError(error) || routingUnannounced)) {
          // A carrier saying the label has no scans is an answer, not a missed check.
          if (error instanceof RoutingDeferred) {
            error.routing.consecutive_failures = 0;
            delete error.routing.early_recheck;
          }
          // A parcel with nothing yet whose own carrier, asked directly, still does not know the number two days after it
          // first said so asks its owner to check the number or the carrier; a check that could not ask the carrier keeps
          // that. Any answer clears it.
          const routing = error instanceof RoutingDeferred && previousStage === 'pending'
            && !error.routing.input_needed && !error.routing.provider_input_needed ? error.routing : null;
          // One that lists the shipment without a scan yet (booked or labelled) knows the number: that is an answer.
          const answer = routing?.failures[carrierId];
          if (routing && answer?.listed) delete routing.unknown_since;
          const unknown = routing !== null && ['not_found', 'no_history'].includes(answer?.kind ?? '') && !answer?.listed;
          if (unknown) {
            routing.unknown_since = { carrier: carrierId,
              since: routing.unknown_since?.carrier === carrierId ? routing.unknown_since.since : now.toISOString() };
          }
          const gaveUp = routing?.unknown_since?.carrier === carrierId && (unknown
            ? now.getTime() - Date.parse(routing.unknown_since.since) >= NUMBER_UNKNOWN_AFTER_MS : stoppedWaiting(parcel.sync_error));
          // One that holds the number but shows no tracking for it (`tracking_withheld`) says so in words of its own.
          const gaveUpCopy = !unknown ? parcel.sync_error : answer?.withheld ? TRACKING_WITHHELD : NUMBER_UNKNOWN;
          // A parcel that showed its label first answering without it is a review signal, as when
          // its carrier lists fewer of its scans (`scans_withdrawn`, below): once a source that showed
          // the label answered without it this round. One the round did not ask has withdrawn nothing. It is
          // signalled under that source (a provider's flicker is not the carrier's), once per source.
          const gone = previousStage === 'registered' ? labelSources(parcel)
            .filter((source) => withdrawals(parcel)[source] == null && audit.answeredWithoutHistory(source)) : [];
          const withdrawn = gone.length > 0;
          audit.record('fetch', 'succeeded', performance.now() - fetchStartedAt, {
            disposition: 'unannounced', ...(error instanceof RoutingDeferred ? broughtForward(error.routing) : {}), ...sharedAnswers(checks), ...(withdrawn ? { scans_withdrawn_by: gone.join(',') } : {}),
          });
          audit.skip('normalize', 'unannounced');
          audit.skip('persist_events', 'unannounced');
          operation = 'persist_package';
          const waiting = besideFailure({
            last_synced_at: this.now().toISOString(),
            sync_status: gaveUp ? 'error' : 'waiting',
            sync_error: gaveUp ? gaveUpCopy : null,
            ...(error instanceof RoutingDeferred || withdrawn ? { carrier_data: {
              ...(error instanceof RoutingDeferred ? keptUnanswered(parcel) : isRecord(parcel.carrier_data) ? parcel.carrier_data : {}),
              ...(error instanceof RoutingDeferred ? { routing: error.routing } : {}),
              ...(withdrawn ? { scans_withdrawn: { ...withdrawals(parcel), ...Object.fromEntries(gone.map((source) => [source, now.toISOString()])) } } : {}),
            } } : {}),
          });
          await audit.step('persist_package', async () => {
            await persist(waiting.values, waiting.added, [], waiting.absorbed);
          });
          const completion = {
            outcome: 'waiting',
            sourceCarrier: carrierId,
            eventsReceived: 0,
            eventsNormalized: 0,
            ...(waiting.added.length ? { eventsNew: waiting.added.length } : {}),
            ...(withdrawn ? { anomalyCodes: ['scans_withdrawn' as const] } : {}),
          } as const;
          await audit.finish(completion);
          if (withdrawn) audit.reportAnomalies(['scans_withdrawn'], completion);
          return 'waiting';
        }
        // A check whose sources all still wait out a failure or an input asked nobody: its fetch is skipped, not
        // failed, so a parcel in that wait logs no error each time the schedule comes round.
        const asked = !(error instanceof RoutingDeferred) || error.attempted > 0;
        audit.record('fetch', asked ? 'failed' : 'skipped', performance.now() - fetchStartedAt,
          { ...(error instanceof RoutingDeferred ? deferredFetchDetails(error) : {}), ...sharedAnswers(checks) }, error);
        throw error;
      }

      // Another source answered after the delivery carrier failed: the earlier carrier's follow-up joins its answer as
      // it joins the delivery carrier's, unless the check filed the parcel elsewhere or answered with that carrier itself.
      // The answer then holds it, and a check that fails after this saves none of it (`besideFailure`).
      const earlierInOutage = outage.earlier;
      delete outage.earlier;
      if (earlierInOutage && !fetched.earlierResult && !fetched.correction) {
        fetched = { ...fetched, result: { ...fetched.result, earlier_checked_at: earlierInOutage.at },
          ...(earlierInOutage.answer && fetched.sourceCarrierId !== earlierInOutage.carrier
            ? { earlierResult: earlierInOutage.answer, earlierCarrierId: earlierInOutage.carrier, earlierFollowUp: true } : {}) };
      }
      if (keepsEarlierCarrier(parcel, fetched.result, fetched.earlierResult)) {
        fetched = { ...fetched, earlierResult: undefined, earlierCarrierId: undefined,
          result: Object.fromEntries(Object.entries(fetched.result).filter(([key]) => !HANDED_OVER_FROM.includes(key))) as CarrierResult };
      }
      ({ result, sourceCarrierId } = fetched);
      detailsGiven.push(...lastingDetails(result), ...lastingDetails(fetched.earlierResult));
      // A universal provider keeps a scan it can't place on its wall clock alone (`local_time`), as Ship24
      // does most of a history for a number filed under no carrier: such a scan is dated on the zone the scraper deduces,
      // as a carrier's own answer is and as the stored-scan replay dates the provider's rows, or the check kept only the
      // scans the provider dated and saw the newest stage without a time. UPU's local clocks are its milestones.
      if (typeof result!.tracking_provider === 'string' && result!.tracking_provider !== 'UPU') {
        result = dateLocalClocks('unknown', result!, now.getTime());
      }
      // A scan dated hours after the check is stored and flagged, but sets neither status line nor stage.
      result = withoutFutureSummary(result!, sourceCarrierId!, now, storedEventIdentities(parcel));
      // A day the adapter read into the next year is stored, compared and shown in the right one.
      const yearAsGiven = result;
      result = withExpectedYear(result, now);
      const expectedYearCorrected = result !== yearAsGiven;
      const { swissPostReady, handoffFallbackErrorType } = fetched;
      audit.record('fetch', 'succeeded', performance.now() - fetchStartedAt, {
        source_carrier: sourceCarrierId,
        // The universal provider that served it, which `source_carrier` names `unknown`: several may have answered.
        ...(typeof result.tracking_provider === 'string' ? { tracking_provider: result.tracking_provider } : {}),
        // The carrier answered too, when a provider serves its answer on local clocks or in part.
        carrier_answered: result.carrier_answered === true,
        // Whether the answer named the day the parcel is expected, so a source's dropped estimates can be counted.
        expected_delivery_given: typeof result.expected_delivery === 'string' && result.expected_delivery.trim() !== '',
        // Why another source served the parcel: how its own carrier's lookup went.
        ...(sourceCarrierId !== carrierId && carrierId !== 'unknown' ? directLookup(audit, carrierId) : {}),
        swiss_post_ready: swissPostReady,
        handoff_fallback_error_type: handoffFallbackErrorType,
        ...sharedAnswers(checks),
      });

      // The carrier has given the number again: its answer lists the new parcel alone, and the stored rows are those of the
      // one that ended long before this one was added. They go, and the answer is saved as a first one.
      const givenAgain = sourceCarrierId === carrierId && typeof result.tracking_provider !== 'string' && !fetched.earlierResult
        && !fetched.correction ? givenAgainRows(parcel, result) : null;
      if (givenAgain) {
        if (isRecord(result.routing)) result = { ...result, routing: routingGivenAgain(parcel, result.routing) };
        Object.assign(parcel, withoutEarlierParcel(parcel));
        previousStage = String(parcel.current_stage);
      }

      operation = 'normalize';
      const normalized = await audit.step('normalize', () => {
        // A scan the delivery carrier dates by its day alone follows the scans the earlier carrier gives that day in this
        // same check too, not only the stored ones: Colis Privé's delivery stood before JS Express's morning at its depot.
        const earlierBeside = fetched.earlierResult && fetched.earlierCarrierId
          && result!.events?.some((event) => scanDay(event as JsonObject) !== null)
          ? buildEvents(parcel, fetched.earlierResult, fetched.earlierCarrierId) : [];
        const normalizedEvents = buildEvents(parcel, result!, sourceCarrierId!, now, earlierBeside);
        // A scan dated hours after the check that returned it sets no stage, then or later (`storedAhead`).
        const storedAhead = storedAheadOfCheck(storedEventIdentities(parcel));
        const { reportedStage: normalizedReportedStage, selectedStage: normalizedSelectedStage, scanText, newestEvents, answeredAt: partnerAt,
          returned, closed } = answerStage(result!, sourceCarrierId!, normalizedEvents, storedAhead, now);
        // The delivery carrier answers for the parcel's stage: the earlier
        // carrier's stage, seen without a time of its own, dates no row. Its
        // copies of the scans the delivery carrier lists too are left out
        // (`sharedNetworkCopies`): Royal Mail and Parcelforce store one row a scan.
        // So are those a stored row of the delivery carrier tells to the letter
        // (`storedTwins`), as when its lookup failed and a universal provider answered.
        const earlierBuilt = fetched.earlierResult && fetched.earlierCarrierId
          ? buildEvents(parcel, fetched.earlierResult, fetched.earlierCarrierId, undefined, normalizedEvents) : [];
        const copies = fetched.earlierCarrierId
          ? new Set([...sharedNetworkCopies(earlierBuilt, normalizedEvents, sourceCarrierId!, fetched.earlierCarrierId),
            ...storedTwins(earlierBuilt, storedEventIdentities(parcel), currentCarrier(parcel))]) : new Set<string>();
        const earlierEvents = earlierBuilt.filter((event) => !copies.has(String(event.provider_event_id)));
        // Unless the earlier carrier, asked again, has followed the parcel far past everything the partner shows.
        // Between its follow-ups, the earlier carrier's stored scans past the watermark lead too: those a follow-up made
        // while the partner's lookup failed gave, which that failed check stored without moving the stage (`besideFailure`).
        const watermark = Date.parse(String(routingState(parcel).last_event_at ?? ''));
        const earlierId = earlierCarrier(parcel);
        const storedEarlier = fetched.earlierFollowUp || !earlierId ? [] : storedEventIdentities(parcel)
          .filter((row) => String(row.provider_event_id ?? '').startsWith(`${earlierId}:`) && Date.parse(String(row.occurred_at ?? '')) > watermark)
          .map((row) => ({ ...row, raw_data: { time: row.time, time_zone_basis: row.time_zone_basis,
            observed_without_provider_timestamp: row.observed_without_provider_timestamp } }));
        const partnerNewest = newestEvents[0];
        const partnerKnown = !!partnerNewest && knownInstant(partnerNewest) && Date.parse(String(partnerNewest.occurred_at ?? '')) === partnerAt;
        const lead = earlierLead(fetched.earlierFollowUp ? earlierEvents : storedEarlier, partnerAt, normalizedSelectedStage, now, storedAhead, partnerKnown);
        // An answer's delivery that another source's later scan on the way tells was a hand-over (`siblingLead`).
        const sibling = lead || (normalizedSelectedStage !== 'delivered' && !closed) ? null
          : siblingLead(normalizedEvents, storedEventIdentities(parcel), earlierId, now, storedAhead);
        const selected = lead ?? sibling ?? returned ?? closed;
        return {
          events: [...earlierEvents, ...normalizedEvents],
          relays: relayedScans(earlierEvents, normalizedEvents),
          reportedStage: normalizedReportedStage,
          handedOn: sibling !== null,
          returnHeld: !lead && returned !== undefined,
          selectedStage: selected ? String(selected.stage) : normalizedSelectedStage,
          scanText: selected ? String(selected.description ?? '').trim() || null : scanText,
          leadAt: lead ? Date.parse(String(lead.occurred_at)) : Number.NaN,
        };
      }, (value) => ({
        events_received: result?.events?.length ?? 0,
        events_normalized: value.events.length,
        provider_status: result?.status ?? 'unknown',
        reported_stage: value.reportedStage,
        selected_stage: value.selectedStage,
      }));
      events = normalized.events;
      reportedStage = normalized.reportedStage;
      selectedStage = normalized.selectedStage;
      stageText = normalized.scanText;
      const previousRouting = routingState(parcel);
      anomalies = detectSyncAnomalies(
        parcel,
        result,
        events,
        sourceCarrierId,
        selectedStage,
        now,
      );
      if (expectedYearCorrected) anomalies = [...anomalies, 'expected_day_wrong_year'];
      const universalProgressMissing = anomalies.includes('progress_disappeared')
        && typeof result.tracking_provider === 'string' && !directCarrier(String(parcel.carrier));
      const missedChecks = isRecord(result.routing) ? Number(result.routing.consecutive_failures) : previousRouting.consecutive_failures + 1;
      const lastSuccess = Date.parse(previousRouting.last_success_at ?? '');
      const recentProgress = Number.isFinite(lastSuccess) && now.getTime() - lastSuccess < FRESHNESS_WINDOW_MS;
      // Thin answers use the same failure threshold as exhausted lookups.
      // They do not count as successful checks or reset the failure streak.
      if (universalProgressMissing && (missedChecks < 2 || recentProgress)) {
        anomalies = anomalies.map((code) => code === 'progress_disappeared' ? 'fallback_without_progress' : code);
      }

      const deleteDescriptions = sourceCarrierId === 'swiss-post' && (result.events?.length ?? 0) > 0
        ? [...SWISS_POST_GLOBAL_STATUSES] : [];
      const hasUpdate = Boolean(
        (selectedStage && selectedStage !== 'pending')
        || events.some((event) => event.stage !== 'pending'),
      );
      const handoff = supportsSwissPostHandoff(String(parcel.tracking_number ?? ''));
      const knownUpdate = hasUpdate || Boolean(handoff && swissPostReady);
      // A scan meets the stored rows as `storedRowMatches` says; a provider's answer moves no carrier's row later.
      const stored = storedEventIdentities(parcel);
      const policyCarriers = fetched.earlierResult && fetched.earlierCarrierId && fetched.earlierCarrierId !== sourceCarrierId
        ? [sourceCarrierId, fetched.earlierCarrierId] : [sourceCarrierId];
      // The earlier carrier's relay of a delivery scan stays its own row, at the same second or to the minute.
      const relaying = fetched.earlierCarrierId ?? earlierCarrier(parcel);
      const { reworded, held, shared, retimed, matches } = storedRowMatches(events, stored, policyCarriers, relaying,
        normalized.relays, typeof result.tracking_provider === 'string' ? null : sourceCarrierId);
      // A scan that takes a row over keeps the row's time when its own is past when the row was
      // first stored, unless the carrier re-dated it (`retimed`).
      events = withHeldClocks(events, stored, matches.reused, heldPastFirstStored(events, stored, new Map([...reworded, ...shared.reused]), held));
      // The parcel's own carrier listing fewer of its own scans already stored (JRT dropping a parcel's
      // later scans and keeping the label's, sometimes with a label scan the rows lack) takes nothing
      // back while each stored scan keeps its stage and no scan is newer than its stored progress: the
      // stored progress stays and the check answered. A newer scan in an earlier stage still makes
      // progress disappear, and so does a stored scan read in one unless the answer lists every stored
      // scan of its own (`stages_reread`, below).
      const storedIds = new Set(stored.map((event) => String(event.provider_event_id)));
      const storedStages = new Map(stored.map((row) => [String(row.provider_event_id), row.stage]));
      const shown = new Set([...events.map((event) => String(event.provider_event_id)), ...matches.reused.values(), ...matches.skipped.values()]);
      const past = (rows: readonly JsonObject[]) => rows.filter((row) => stageRank(String(row.stage ?? '')) > stageRank(selectedStage ?? 'pending'));
      const latest = (rows: readonly JsonObject[]) => Math.max(...rows.map((row) => Date.parse(String(row.occurred_at ?? ''))).filter(Number.isFinite));
      // The stored row an answered scan is, if any.
      const rowOf = (event: JsonObject) => {
        const id = String(event.provider_event_id);
        return matches.reused.get(id) ?? matches.skipped.get(id) ?? (storedIds.has(id) ? id : undefined);
      };
      // A stored label the answer reads as one only because it leaves out the scan that moved the parcel before it: the
      // scraper reads a label dated after such a scan as in transit, the stage it is stored in, when one answer holds
      // both (iMile's order without Cainiao's leg in front, PostNL's notices without Spring's own scans).
      const movedAt = Math.min(...stored.filter((row) => (row.stage === 'accepted' || stageRank(String(row.stage ?? '')) === EARLY_STAGES.length)
        && row.observed_without_provider_timestamp !== true && !shown.has(String(row.provider_event_id)))
        .map((row) => Date.parse(String(row.occurred_at ?? ''))).filter(Number.isFinite));
      const lateLabel = (event: JsonObject) => {
        const row = event.stage === 'registered' ? rowOf(event) : undefined;
        return row !== undefined && storedStages.get(row) === 'in_transit'
          && Date.parse(String(event.occurred_at ?? '')) - movedAt > LATE_LABEL_MS;
      };
      const listsFewer = (answered: readonly JsonObject[], progressAt: number, newerLabels = false) => answered.length > 0 && answered.every((event) => {
        if (newerLabels && event.stage === 'registered') return true;
        const row = rowOf(event);
        return row === undefined ? Date.parse(String(event.occurred_at ?? '')) < progressAt : storedStages.get(row) === event.stage || lateLabel(event);
      });
      const progressAt = latest(past(stored));
      // The answering source's own rows past the selected stage, and whether its answer leaves one out.
      const ownRows = past(stored.filter((row) => String(row.provider_event_id).startsWith(`${sourceCarrierId}:`)));
      const leftOut = ownRows.some((row) => !shown.has(String(row.provider_event_id)));
      // The stage each stored row an answered scan is reads in this answer.
      const answeredAs = new Map(events.flatMap((event) => {
        const row = rowOf(event);
        return row === undefined ? [] : [[row, String(event.stage ?? '')] as const];
      }));
      const carrierAnswer = sourceCarrierId === carrierId && typeof result.tracking_provider !== 'string';
      const listsEveryOwn = stored.every((row) => !String(row.provider_event_id).startsWith(`${sourceCarrierId}:`)
        || shown.has(String(row.provider_event_id)));
      // Its answer past the label shows no progress either when it reads a stored scan of its own past the answer's stage
      // in an earlier stage, leaves out others of its own and brings nothing newer than the stored progress (DPD's web
      // page, asked while its app failed, listing only the scan in transit read as the pickup): the stored progress
      // stays, and the check fails. A newer scan goes by the stage rules below (`early_stage_regression`).
      if (carrierAnswer && !fetched.correction && !listsEveryOwn && stageRank(selectedStage ?? 'pending') >= 0 && ownRows.some((row) => {
        const stage = answeredAs.get(String(row.provider_event_id));
        return stage !== undefined && stageRank(stage) <= stageRank(selectedStage ?? 'pending');
      }) && events.every((event) => rowOf(event) !== undefined || Date.parse(String(event.occurred_at ?? '')) < progressAt)
        && !anomalies.includes('progress_disappeared')) anomalies = [...anomalies, 'progress_disappeared'];
      const carrierWithoutProgress = anomalies.includes('progress_disappeared') && carrierAnswer;
      const fewerStoredScans = carrierWithoutProgress && leftOut && listsFewer(events, latest(ownRows));
      // Progress that only other sources' rows show (a provider's copies of an origin leg GOFO never
      // lists) is none the carrier takes back: the stored progress stays and the check answered, with
      // no signal. So does a label of its own however new (Swiss Post's pre-advice of a parcel AliExpress's
      // scans show in transit), even one stored as another source's copy read further on (a provider's
      // copies of Spring's pre-advice, read in transit after the origin leg): it announces the parcel and
      // moves nothing back. A newer scan in no stage, or a stored scan read in an earlier stage other than
      // the label, still makes progress disappear.
      const othersProgress = carrierWithoutProgress && ownRows.length === 0 && past(stored).length > 0
        && listsFewer(events, progressAt, true);
      // An answer of the carrier's or a delivery partner's that shows no progress only because the leg before its
      // label is missing from it (`lateLabel`), with nothing newer than its own stored progress, takes nothing back
      // either: the stored progress stays and the check answered, with a `scans_withdrawn` signal once when it leaves
      // out a scan of its own.
      const legMissing = anomalies.includes('progress_disappeared') && typeof result.tracking_provider !== 'string'
        && events.some(lateLabel) && listsFewer(events, latest(ownRows));
      // Nor does its answer that lists every stored scan of its own, and nothing newer than the stored progress,
      // but reads one past the answer's stage in an earlier stage: a scraper release read the rows again (Shouwu's
      // received scan read as the label), and the carrier withdrew nothing. The stored progress stays and the check
      // answered, with a `stages_reread` signal, until the release's replay of the stored scans puts the rows and
      // the parcel right (scripts/replay-stored-scans.mjs).
      const reread = carrierWithoutProgress && !legMissing && ownRows.length > 0 && listsEveryOwn
        && ownRows.some((row) => answeredAs.has(String(row.provider_event_id))
          && stageRank(answeredAs.get(String(row.provider_event_id))!) <= stageRank(selectedStage ?? 'pending'))
        && events.every((event) => rowOf(event) !== undefined || Date.parse(String(event.occurred_at ?? '')) < progressAt);
      if (fewerStoredScans || othersProgress || legMissing || reread) anomalies = anomalies.filter((code) => code !== 'progress_disappeared');
      if (reread) anomalies = [...anomalies, 'stages_reread'];
      // A delivery partner that falls behind scans of its own and no longer lists them withdraws scans the
      // same way (Posti back at its posting scan without its own scan in transit). The parcel holds its stage
      // anyway: this only signals it. The row of a stage the partner's summary showed is Peek's own
      // (`observed_without_provider_timestamp`), no scan the partner lists or withdraws. Every row is past a delivery,
      // a return or a problem (`stageRank`), so an answer in one of them withdraws only a scan later than all it lists:
      // an earlier one made way for the next (Evri's and Poczta Polska's second round).
      const partnerScans = ownRows.filter((row) => row.observed_without_provider_timestamp !== true);
      const partnerEvents = events.filter((event) => String(event.provider_event_id).startsWith(`${sourceCarrierId}:`));
      const partnerWithdrew = sourceCarrierId !== carrierId && typeof result.tracking_provider !== 'string'
        && partnerScans.some((row) => !shown.has(String(row.provider_event_id))
          && (stageRank(selectedStage ?? 'pending') >= 0 || Date.parse(String(row.occurred_at ?? '')) > latest(partnerEvents)))
        && listsFewer(partnerEvents, latest(partnerScans));
      const progressDisappeared = anomalies.includes('progress_disappeared');
      // A fallback that knows less is no error: what is saved stays, as with an older snapshot.
      const fallbackWithoutProgress = anomalies.includes('fallback_without_progress');
      const keepSaved = progressDisappeared || fallbackWithoutProgress || fewerStoredScans || othersProgress || legMissing || reread
        || fetched.preserveHistory === true || summaryBehindStored(parcel, result, sourceCarrierId!);
      // Copies a universal provider read in the wrong zone must not make a result
      // look fresher, or the carrier's own reply older, than it is: neither those
      // the sync matched nor those it could not tell from the carrier's scans.
      const misdated = misdatedCopies(events, stored, now.getTime());
      const previousData = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
      // Nor may a scan dated hours after its check, which the router capped at the check.
      const previousEventTime = withoutAheadWatermark(withoutCopyDrift(
        Date.parse(previousRouting.last_event_at ?? ''), events, stored, matches, { ...providerWatermark(previousData, stored), misdated },
      ), events, stored, now);
      // Read as routing wrote the watermark: a naive local clock in its source's zone.
      const answerTime = withoutCopyDrift(
        Date.parse(eventTimestamp(result.last_update, resultTimezone(sourceCarrierId, result)) ?? ''), events, stored, matches, { misdated },
      );
      // The earlier carrier's scan that tells the summary (`earlierLead`) dates the answer, and the watermark, too: the
      // partner's next answer without it is older and leaves that summary.
      const leadAt = normalized.leadAt;
      const returnedEventTime = Number.isFinite(leadAt) && !(answerTime >= leadAt) ? leadAt : answerTime;
      // Rows past the answer's newest scan that only its own provider wrote, and that its answer
      // no longer shows, are no scans: a notice the provider dated at the lookup, which a scraper
      // fix now leaves out. Over a summary without movement, an answer that moved is then not
      // older. A reused number's older history is: a row past it is another source's, or shown.
      const ahead = stored.filter((row) => !String(row.provider_event_id).startsWith('app:')
        && row.observed_without_provider_timestamp !== true && Date.parse(String(row.occurred_at)) > returnedEventTime);
      const answeredBy = result.tracking_provider;
      const retracted = previousStage === 'pending' && hasRoutingProgress(result) && typeof answeredBy === 'string'
        && ahead.length > 0 && Math.max(...ahead.map((row) => Date.parse(String(row.occurred_at)))) >= previousEventTime
        && ahead.every((row) => row.universal_provider === answeredBy && !shown.has(String(row.provider_event_id)));
      // The parcel's own carrier answered in this check: its own answer, or the scans it gave on local clocks beside a provider's.
      const filed = String(parcel.carrier);
      const capture = isRecord(result.direct_local_history) ? result.direct_local_history : {};
      const answered = result;
      const answerOf = (carrier: string): CarrierResult | null => !directCarrier(carrier) || answered.original_carrier || previousData.original_carrier ? null
        : typeof answered.tracking_provider !== 'string' ? (sourceCarrierId === carrier ? answered : null)
          : answered.carrier_answered === true && capture.carrier === carrier && capture.number === directHistoryNumber(parcel, answered)
            && Array.isArray(capture.events) ? { events: capture.events.filter(isRecord) } : null;
      const ownAnswer = answerOf(filed);
      const carrierMoved = ownAnswer ? carrierMovedAt(filed, ownAnswer) : Number.NaN;
      // A saved delivery only a provider reported gives way to that answer when it disputes it, as
      // routing's does in a single check (disputedDelivery.ts): the provider's delivery rows go.
      const savedDeliveries = stored.filter((row) => row.stage === 'delivered');
      const disputedRows = previousStage === 'delivered' && selectedStage !== null && selectedStage !== 'delivered'
        && typeof previousData.tracking_provider === 'string' && savedDeliveries.length > 0
        && savedDeliveries.every((row) => String(row.provider_event_id).startsWith('unknown:')
          && Date.parse(String(row.occurred_at)) <= carrierMoved)
        ? savedDeliveries.map((row) => String(row.provider_event_id)) : [];
      // Nor is a saved delivery or return whose every row this answer lists again in another stage, and no scan in
      // it: a scraper release re-read the scan that set it (Ekart's undelivered attempt, once read as delivered, or
      // SPX Brazil's announced return, once read as the return), and the parcel takes the answer's stage. A later
      // scan of another stage leaves it. Only the source that wrote a row reads it again: another source's copy of
      // the scan is no re-read (a provider's copy of 17TRACK's DHL delivery, in words no rule reads). A provider's row
      // the carrier's answer took over (`heldRows`) is the carrier's scan.
      const takenOver = heldRows(parcel);
      const wroteRow = (row: JsonObject) => typeof answeredBy === 'string'
        ? String(row.provider_event_id).startsWith('unknown:') && row.universal_provider === answeredBy
        : String(row.provider_event_id).startsWith(`${sourceCarrierId}:`) || takenOver.has(String(row.provider_event_id));
      const savedEnds = ['delivered', 'returned'].includes(previousStage) ? stored.filter((row) => row.stage === previousStage) : [];
      const endReread = savedEnds.length > 0 && selectedStage !== null && selectedStage !== previousStage
        && !events.some((event) => event.stage === previousStage)
        && savedEnds.every((row) => {
          const stage = answeredAs.get(String(row.provider_event_id));
          return wroteRow(row) && stage !== undefined && stage !== previousStage;
        });
      // An answer of the parcel's own carrier that disputes the saved delivery is not older either:
      // the watermark came from the provider whose delivery it disputes. Nor is one past which the
      // stored rows are only a provider's notices of a stage it shows (noticesOnlyPast): the saved
      // watermark stays, so the provider repeating them in an outage takes the summary back no more.
      const noticesPast = ownAnswer === answered && returnedEventTime < previousEventTime && noticesOnlyPast(answered, ahead);
      // Nor is an answer that still lists every stored row past its newest scan: rows it reads later
      // than the scan it puts first set the watermark (JCEX's copies of a partner's scans, read hours
      // late, past its delivery). A reused number's older history lists none of the newer rows.
      const listsAhead = ahead.length > 0 && ahead.every((row) => shown.has(String(row.provider_event_id)));
      const olderSnapshot = Number.isFinite(previousEventTime) && Number.isFinite(returnedEventTime)
        && returnedEventTime < previousEventTime && !retracted && !disputedRows.length && !noticesPast && !listsAhead;
      // UPU wall time cannot prove freshness against another source. It may
      // establish initial progress, or update its own saved local-time summary.
      const unprovenUpuSummary = result.tracking_provider === 'UPU' && (
        (previousStage !== 'pending' && previousData.tracking_provider !== 'UPU')
        || (previousData.tracking_provider === 'UPU' && typeof previousData.last_update_local === 'string'
          && String(result.last_update_local ?? '') < previousData.last_update_local)
      );
      const localOnlyFallback = result.direct_local_fallback === true && hasUnresolvedDirectCurrent(sourceCarrierId, result, now);
      const previousLocalHistory = isRecord(previousData.direct_local_history) ? previousData.direct_local_history : {};
      const sameLocalSource = previousData.direct_local_fallback === true
        && previousLocalHistory.carrier === sourceCarrierId && previousLocalHistory.number === directHistoryNumber(parcel, result);
      const unprovenLocalSummary = localOnlyFallback && (
        (previousStage !== 'pending' && !sameLocalSource)
        || (sameLocalSource && result.summary_only === true && Array.isArray(previousLocalHistory.events) && previousLocalHistory.events.length > 0)
        || (sameLocalSource && directLocalSnapshotIsOlder(previousLocalHistory, result))
      );
      // A provider answering while the parcel's own carrier is down (UPS's 500s) copies the carrier's
      // scans, often in another stage. Over the carrier's summary, only a scan the carrier has not shown counts.
      // Nor one the parcel's carriers have shown later scans than: an earlier carrier's scans, stored from its
      // follow-ups after the handover, leave the watermark at the delivery partner's own newest, and a provider's
      // copy of China Post's customs scan before its departures would hold the parcel at customs.
      const carrierRows = stored.filter((row) => !['unknown', 'app'].includes(String(row.provider_event_id).split(':')[0]!)
        && row.observed_without_provider_timestamp !== true && Date.parse(String(row.occurred_at)) <= now.getTime());
      const carriersNewest = Math.max(Number.NEGATIVE_INFINITY, ...carrierRows.map((row) => Date.parse(String(row.occurred_at))));
      // A carrier's scans dated by their day alone, stored in their order from that day's start, state no instant past
      // it: a provider's delivery or return dated from that start is no older than them (17TRACK's DHL delivery at the
      // midnight of DHL's scans of that day).
      const dayStart = (row: JsonObject) => Math.min(...carrierRows.filter((other) => scanDay(other) === scanDay(row)
        && scanSource(other) === scanSource(row)).map((other) => Date.parse(String(other.occurred_at))));
      const dayAloneEnd = ['delivered', 'returned'].includes(selectedStage ?? '') && carrierRows.some((row) => scanDay(row) !== null)
        && carrierRows.every((row) => Date.parse(String(row.occurred_at)) < returnedEventTime
          || (scanDay(row) !== null && dayStart(row) <= returnedEventTime));
      // But the earlier carrier's delivery or return, stored past the watermark while the partner was down, proves the
      // provider's that tells it: it leads as soon as it is newer (`earlierLead`), whoever answers next (DHL eCommerce's
      // relayed delivery, then a provider's copy of it while USPS's lookup still fails).
      const earlierId = earlierCarrier(parcel);
      const earlierEnd = earlierId !== null && ['delivered', 'returned'].includes(selectedStage ?? '')
        && !EARLY_STAGES.includes(previousStage) && stored.some((row) => row.stage === selectedStage
          && String(row.provider_event_id).startsWith(`${earlierId}:`) && Date.parse(String(row.occurred_at)) > previousEventTime);
      // A provider whose newest scan is on a wall clock in no zone gives its summary no time (a delivery, listed
      // on JS Express's clock and again on CTT Express's): its newest dated scan proves the summary, as it sets the watermark.
      const provenAt = Number.isFinite(returnedEventTime) ? returnedEventTime : withoutCopyDrift(
        latestResultTime(result, sourceCarrierId), events, stored, matches, { misdated });
      const unprovenProviderSummary = typeof result.tracking_provider === 'string' && !fetched.correction
        && directCarrier(String(parcel.carrier)) && answeredByCarrier(parcel) && previousStage !== 'pending'
        && Number.isFinite(previousEventTime) && !(provenAt > Math.max(previousEventTime, carriersNewest)) && !earlierEnd
        && !dayAloneEnd;
      // A delivered or returned parcel keeps its summary, unless the answer disputes a provider's
      // delivery, reads the delivery's or return's own scans again, brings the return that came after the delivery,
      // is the carrier's own taking the parcel on its way again well after its delivery (`movedAfterDelivery`),
      // is the carrier's own delivery abroad after a return at the origin (`deliveredAfterReturn`),
      // or tells its delivery a hand-over that another source has followed past (`siblingLead`).
      const preserveSummary = keepSaved || olderSnapshot || unprovenUpuSummary || unprovenLocalSummary || unprovenProviderSummary
        || (['delivered', 'returned'].includes(previousStage) && selectedStage !== previousStage && !disputedRows.length && !returnHeld(parcel)
          && !endReread && !(previousStage === 'delivered' && normalized.handedOn)
          && !returnAfterDelivery(previousStage, selectedStage, [...stored, ...events], returnedEventTime)
          && !movedAfterDelivery(previousStage, selectedStage, [...stored, ...events], returnedEventTime,
            carrierWrote(parcel, result, String(sourceCarrierId)))
          && !deliveredAfterReturn(previousStage, selectedStage, [...stored, ...events],
            carrierWrote(parcel, result, String(sourceCarrierId))));
      // The steps a carrier plans are routing's to keep (`routing.planned`), never the parcel's data,
      // and the estimate fields an adapter does not read, and their values, are the review's (`unread_delivery_estimate`).
      const carrierData: JsonObject = Object.fromEntries(
        Object.entries(result).filter(([key, value]) => !['events', 'planned_events', 'unread_estimates', 'unread_estimate_values'].includes(key)
          && value != null),
      );
      // The saved watermark takes the same correction, so later replies are compared with the carrier's clock.
      const routing = isRecord(result.routing) ? { ...result.routing } : null;
      if (routing) {
        // A fallback's scan that is kept out must not make the carrier's next reply look older.
        const keepWatermark = olderSnapshot || keepSaved || unprovenProviderSummary || noticesPast;
        const answerMark = keepWatermark ? previousEventTime : withoutAheadWatermark(withoutCopyDrift(
          Date.parse(String(routing.last_event_at ?? '')), events, stored, matches, { also: [returnedEventTime,
            fetched.earlierResult && !fetched.earlierFollowUp
              ? latestResultTime(fetched.earlierResult, fetched.earlierCarrierId ?? sourceCarrierId) : Number.NaN], misdated },
        ), events, stored, now);
        const watermark = !keepWatermark && Number.isFinite(leadAt) && !(answerMark >= leadAt) ? leadAt : answerMark;
        const saved = keepWatermark ? previousRouting.last_event_at : routing.last_event_at;
        if (Number.isFinite(watermark) && Date.parse(String(saved ?? '')) !== watermark) routing.last_event_at = new Date(watermark).toISOString();
        else if (saved !== undefined || keepWatermark) routing.last_event_at = saved;
        // A provider's round the parcel does not keep (set aside beside the history of another provider it shows) leaves
        // its marks to the provider the parcel shows: routing asks the providers again at every check while the parcel
        // shows another provider's history than the one its round and holds name.
        const kept = previousData.tracking_provider;
        const served = result.tracking_provider;
        if (preserveSummary && typeof kept === 'string' && typeof served === 'string' && kept !== served) {
          if (isRecord(routing.label_rounds) && routing.label_rounds.served === served) routing.label_rounds = { ...routing.label_rounds, served: kept };
          for (const key of ['partial_history', 'quiet_history']) {
            const hold = routing[key];
            if (isRecord(hold) && hold.provider === served) routing[key] = { ...hold, provider: kept };
          }
        }
        // A parcel whose lookups open a browser is checked less often on its last mile (see the schedule).
        if (audit.browserLookup) routing.browser_check = true;
        else if (audit.browserLookup === false) delete routing.browser_check;
        carrierData.routing = routing;
      }
      const postalHistory = upuHistory(parcel, result, now);
      if (postalHistory) carrierData.upu_history = postalHistory;
      const localHistory = directLocalHistory(parcel, result);
      if (localHistory) carrierData.direct_local_history = localHistory;
      // Linked journey identity, the postcode the owner gave a provider, and the delivery partner's probe belong to the
      // parcel, not an individual carrier response: a provider answering while the origin is down keeps the probe's gap.
      // A parcel handed back to its earlier carrier leaves the handover behind.
      if (isRecord(parcel.carrier_data)) {
        for (const key of ['lookup_country_hint', 'lookup_language', 'postcode_country', ACCOUNT_POSTCODE, HANDOFF_POSTCODE, 'universal_input', 'original_carrier', 'original_tracking_number', 'original_tracking_url', 'original_package_id', 'active_tracking_carrier', 'active_tracking_number', 'original_canonical_tracking_number', 'auto_changed_from', 'auto_changed_to', 'auto_changed_at', 'handed_over_at', 'earlier_checked_at', 'delivery_probe', 'scans_withdrawn', 'scans_withdrawn_at', 'clock_offsets', DIRECT_HISTORY, ...SAME_PARCEL_KEYS]) {
          if (fetched.handedBack && HANDOVER_KEYS.has(key)) continue;
          if (parcel.carrier_data[key] != null && carrierData[key] == null) carrierData[key] = parcel.carrier_data[key];
        }
      }
      // Some carrier endpoints omit sender details on subsequent updates.
      const previousSender = isRecord(parcel.carrier_data) ? parcel.carrier_data.sender_name : undefined;
      if (result.sender_name === undefined && typeof previousSender === 'string') {
        carrierData.sender_name = previousSender;
      }
      // A carrier the router swapped to tracks another shipment, so it inherits nothing of this one. An earlier carrier
      // asked again after the handoff may tell its weight only then. A provider answering in the carrier's place keeps
      // the recipient the carrier named and the partner that delivers, which the carrier answering beside it (the router
      // keeps what it says) or a carrier chosen since does not take over.
      if (!fetched.correction) {
        const filedCarrier = String(parcel.carrier);
        const lastFiled = isRecord(previousData.routing) ? previousData.routing.configured_carrier : undefined;
        Object.assign(carrierData, fetched.earlierResult && toldBefore(fetched.earlierResult, result), toldBefore(previousData, result),
          recipientTold(previousData, result), directCarrier(filedCarrier) && result.carrier_answered !== true
            && (lastFiled === undefined || lastFiled === filedCarrier) && partnerTold(previousData, result));
      }
      if (handoff) {
        carrierData.active_tracking_carrier = sourceCarrierId;
        carrierData.swiss_post_ready = swissPostReady;
      }
      const values: JsonObject = {
        last_synced_at: this.now().toISOString(),
        sync_status: progressDisappeared ? 'error' : knownUpdate || fallbackWithoutProgress ? 'ok' : 'waiting',
        sync_error: progressDisappeared
          ? 'The carrier temporarily returned no tracking progress. Previous tracking details have been kept.'
          : null,
      };
      if (routing) {
        values.carrier_data = { ...(isRecord(parcel.carrier_data) ? parcel.carrier_data : {}), routing };
      }
      // A verified partner can confirm the same completed milestone with a
      // different timestamp. Keep the saved summary/watermark, but retain the
      // newly verified route and both event histories.
      if (preserveSummary && fetched.earlierCarrierId && result.original_carrier) {
        const data = isRecord(values.carrier_data) ? values.carrier_data : isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
        const preservedData = { ...data };
        for (const key of ['lookup_country_hint', 'original_carrier', 'original_tracking_number', 'original_tracking_url',
          'original_canonical_tracking_number', 'active_tracking_carrier', 'active_tracking_number', 'handed_over_at']) {
          if (carrierData[key] != null) preservedData[key] = carrierData[key];
        }
        values.carrier_data = preservedData;
      }
      if (preserveSummary && isRecord(result.delivery_probe)) {
        values.carrier_data = {
          ...(isRecord(values.carrier_data) ? values.carrier_data : isRecord(parcel.carrier_data) ? parcel.carrier_data : {}),
          delivery_probe: result.delivery_probe,
        };
      }
      if (preserveSummary && typeof result.earlier_checked_at === 'string') {
        values.carrier_data = {
          ...(isRecord(values.carrier_data) ? values.carrier_data : isRecord(parcel.carrier_data) ? parcel.carrier_data : {}),
          earlier_checked_at: result.earlier_checked_at,
        };
      }
      // Nor does an answer set aside as older keep the words of a scan dated hours after its check: the
      // saved summary gives way to the newest other stored scan.
      const lineInstead = olderSnapshot && !keepSaved ? insteadOfAheadLine(parcel.last_status_text, stored, now) : null;
      if (lineInstead) {
        values.last_status_text = String(lineInstead.description ?? '').trim() || null;
        values.carrier_data = {
          ...(isRecord(values.carrier_data) ? values.carrier_data : isRecord(parcel.carrier_data) ? parcel.carrier_data : {}),
          last_status_text: values.last_status_text,
          last_update: new Date(Date.parse(String(lineInstead.occurred_at))).toISOString(),
        };
      }
      // Beside a provider's history kept between its rounds, the carrier's same answer writes only the places it now
      // gives scans of its own that were stored without one.
      const setAside = keepSaved || (preserveSummary && (result.tracking_provider === 'UPU' || localOnlyFallback));
      const eventsToPersist = !setAside ? events
        : fetched.preserveHistory === true && carrierAnswer ? events.filter((event) => givesPlace(event, stored, matches.reused, takenOver)) : [];
      const persistedIds = new Set(eventsToPersist.map((event) => String(event.provider_event_id)));
      // The copies the carrier's scans absorbed go with the batch that holds those scans. So does a
      // stage change this carrier was seen to make without a time, once it dates that scan by its day.
      const daysDated = new Set(eventsToPersist.filter((event) => isRecord(event.raw_data)
        && event.raw_data.observed_without_provider_timestamp !== true && (scanDay(event.raw_data) || clockDay(event.raw_data))
        && !event.raw_data.time)
        .map((event) => JSON.stringify([event.stage, event.description])));
      const undated = stored.filter((row) => row.observed_without_provider_timestamp === true
        && String(row.provider_event_id).startsWith(`${sourceCarrierId}:`) && daysDated.has(JSON.stringify([row.stage, row.description])))
        .map((row) => String(row.provider_event_id));
      // A stage change seen without a time goes too once a dated scan holds it, or the scan
      // takes its row over. So does a provider's copy dated by its day alone of a carrier's timed scan.
      const relayed = (event: JsonObject) => normalized.relays.has(String(event.provider_event_id));
      const dated = datedObservations(eventsToPersist.filter((event) => !relayed(event)),
        stored, { ...matches, absorbed: shared.absorbed, relays: eventsToPersist.filter(relayed) });
      const absorbed = !setAside && eventsToPersist.length > 0 ? [...new Set([...shared.absorbed, ...undated, ...dated.absorbed])] : [];
      const removed = [...givenAgain ?? [], ...absorbed, ...preserveSummary ? [] : disputedRows];
      const keptEvents = eventsToPersist.filter((event) => !matches.skipped.has(String(event.provider_event_id))
        && !dated.skipped.has(String(event.provider_event_id)));
      const persistedEvents = withIdentities(keptEvents, new Map([...matches.reused, ...dated.reused]), stored, retimed);
      // The universal rows the carriers' scans hold, so the timeline tells a provider's copies from them (providerCopies.ts).
      const history = directHistory(keptEvents, persistedEvents, previousData[DIRECT_HISTORY], stored);
      if (history) carrierData[DIRECT_HISTORY] = history;
      // The parcel's rows once this check is saved.
      const rowsOnceSaved = () => {
        const written = new Set([...persistedEvents.map((event) => String(event.provider_event_id)), ...removed]);
        return [...stored.filter((row) => !written.has(String(row.provider_event_id))
          && !deleteDescriptions.includes(String(row.description))), ...persistedEvents];
      };
      // Whether the answer withdrew a day the parcel had, ahead or passed: the check's audit says so, for the review.
      let droppedWithdrawn = false;
      if (!preserveSummary) {
        // A short answer may omit the return. Read the rows that will survive this write,
        // including any restaging of the return or a later delivery attempt.
        let heldReturn = normalized.returnHeld;
        if (returnHeld(parcel) && !fetched.correction && RETURN_HOLDING_SUMMARIES.has(String(selectedStage))) {
          const current = currentScan(rowsOnceSaved().filter((row) => row.stage !== 'pending'
            && !datedAfterCheck(row.occurred_at, 'UTC', now)).sort(newestScanFirst));
          if (current?.stage === 'returned') {
            heldReturn = true;
            selectedStage = 'returned';
            stageText = String(current.description ?? '').trim() || stageText;
          }
        }
        values.last_status_text = stageText || result.last_status_text || null;
        // A parcel on its way back to the sender has no delivery to expect.
        // One written in UTC is kept on the delivery clock, whose day it is (`onDeliveryClock`). A moment the parcel
        // already has keeps its words: rewritten, it would count as a new estimate, and an alert would say it changed.
        const expectedOn = { ...parcel, ...fetched.correction ? { carrier: fetched.correction.carrier } : {}, carrier_data: carrierData };
        if (carrierData.expected_delivery_from != null) {
          carrierData.expected_delivery_from = onDeliveryClock(carrierData.expected_delivery_from, expectedOn);
        }
        values.expected_delivery = !result.expected_delivery || selectedStage === 'returned' ? null
          : parcel.expected_delivery && sameEstimate(result.expected_delivery, parcel.expected_delivery, expectedOn)
            ? parcel.expected_delivery : String(onDeliveryClock(result.expected_delivery, expectedOn));
        values.carrier_data = carrierData;
        if (selectedStage && (hasUpdate || !swissPostReady)) {
          const rows = rowsOnceSaved();
          // A carrier the router swapped to may rightly know less than a mistaken one did, but not
          // when its own answer shows a scan in the saved stage or as far (any moving stage for one at
          // customs or out for delivery): then the parcel is the one the saved stage was read from (a
          // provider's copies of its scans, for a parcel filed under none). Either way the stored scans
          // show what they show, as at every later check: its acceptance after the earlier carrier's
          // scans in transit (Post Haste's pick-up once 4PX handed the parcel over) is a notice.
          const swappedBehind = fetched.correction && !events.some((event) => event.stage === previousStage
            || (stageRank(previousStage) >= 0 && stageRank(String(event.stage)) >= stageRank(previousStage)));
          const kept = swappedBehind ? selectedStage : stageToSave(heldStage(parcel, previousStage, rows), selectedStage);
          const shown = withoutProviderCopies(rows, carrierData);
          values.current_stage = newestScanStage(stageShown(kept, shown, now, stored), parcel, { text: values.last_status_text,
            lastUpdate: eventTimestamp(result.last_update, resultTimezone(sourceCarrierId, result)), earlier: carrierData.original_carrier }, shown, now, stored);
          const shownText = values.current_stage !== selectedStage
            ? shownScanText(values.last_status_text, String(values.current_stage), shown, now, stored) : null;
          if (shownText) values.last_status_text = shownText;
          // Only the check that brings such a scan, dated after the stored progress, flags it: not the
          // later checks that repeat it, nor an answer that only lacks the later scans.
          const cameAfter = persistedEvents.some((event) => !storedIds.has(String(event.provider_event_id))
            && ['registered', 'accepted'].includes(String(event.stage)) && Date.parse(String(event.occurred_at ?? '')) > progressAt);
          if (kept !== selectedStage && cameAfter
            && !partnerStartsLeg(parcel, carrierData, sourceCarrierId, selectedStage, kept, rows)) {
            anomalies = [...anomalies, 'early_stage_regression'];
          }
        }
        // An answer without a date says nothing of the day an earlier one gave: a carrier may name it once, or only on
        // some of its pages, and a provider relaying its scans names none. The day stays while the parcel is on its way
        // and the day has not passed. It goes once the parcel is delivered or waiting to be collected, once a new scan
        // tells of a failed attempt or a hold, once the carrier withdraws it, and with a carrier the router swapped to, as
        // another shipment's, unless its answer repeats the filed carrier's scans. A held parcel keeps a day its carrier
        // named after every scan of a failed attempt or hold it has: the day of the hold, which a carrier may name on only
        // some of its answers. A handover keeps it: the parcel is the same, and the delivery carrier's day stays while it
        // or a provider relaying it answers without one.
        // The day dates from the check that first gave it: an answer repeating it is no newer estimate, so a failed
        // attempt published hours late, after a check that still gave the day, drops it.
        // An answer that withdraws the day (`expected_delivery_withdrawn`: the carrier states it no longer holds and names
        // none, as DPD Germany's changed date without a new one) keeps neither it nor, once it has passed, its passed day.
        const withdrawn = result.expected_delivery_withdrawn === true && !result.expected_delivery;
        droppedWithdrawn = withdrawn && ((typeof parcel.expected_delivery === 'string' && parcel.expected_delivery.trim() !== '')
          || typeof previousData.last_expected_delivery === 'string');
        const supplied = Date.parse(String(previousData.expected_delivery_supplied_at));
        if (result.expected_delivery) {
          carrierData.expected_delivery_supplied_at = Number.isFinite(supplied) && values.expected_delivery != null
            && String(values.expected_delivery) === String(parcel.expected_delivery ?? '')
            ? previousData.expected_delivery_supplied_at : now.toISOString();
        }
        const held = persistedEvents.some((event) => !storedIds.has(String(event.provider_event_id))
          && HELD_STAGES.has(String(event.stage)) && !(Date.parse(String(event.occurred_at)) < supplied));
        const stageNow = String(values.current_stage ?? previousStage);
        const holds = HELD_STAGES.has(stageNow) ? rowsOnceSaved().filter((row) => HELD_STAGES.has(String(row.stage))) : [];
        const namedInHold = holds.length > 0 && holds.every((row) => Date.parse(String(row.occurred_at)) < supplied);
        // A carrier the router swapped to answers for the same parcel when its answer repeats one of the filed carrier's
        // stored scans, at its instant and in its stage: the delivery partner the parcel went on to, as Austrian Post
        // listing DHL's own scans of a parcel DHL stopped answering for. Its answer without a day keeps the day, as a
        // handover's does.
        const anotherShipment = Boolean(fetched.correction) && !persistedEvents.some((event) => event.stage !== 'pending'
          && stored.some((row) => String(row.provider_event_id).startsWith(`${filed}:`) && row.stage === event.stage
            && Date.parse(String(row.occurred_at)) === Date.parse(String(event.occurred_at))));
        if (!result.expected_delivery && !withdrawn && !held && !anotherShipment && expectedDayAhead(parcel, now)
          && (ON_THE_WAY.has(stageNow) || namedInHold)) {
          values.expected_delivery = parcel.expected_delivery;
          if (Number.isFinite(supplied)) carrierData.expected_delivery_supplied_at = previousData.expected_delivery_supplied_at;
          if (typeof previousData.expected_delivery_from === 'string' && carrierData.expected_delivery_from == null) {
            carrierData.expected_delivery_from = previousData.expected_delivery_from;
          }
        }
        // A day that passed goes with an answer that names none, but the parcel's page still says when it was expected
        // (`expected_delivery_passed`, passedEstimate.ts): the day is kept apart until the carrier names a day again or
        // withdraws it, the parcel arrives or goes back, or the router swaps to a carrier whose answer is another shipment's.
        const lapsed = typeof parcel.expected_delivery === 'string' && parcel.expected_delivery.trim()
          ? expectedDayAhead(parcel, now) ? null : parcel.expected_delivery
          : previousData.last_expected_delivery;
        if (typeof lapsed === 'string' && !result.expected_delivery && !withdrawn && !anotherShipment && values.expected_delivery == null
          && !['delivered', 'returned'].includes(String(values.current_stage ?? previousStage))) {
          carrierData.last_expected_delivery = lapsed;
        }
        // A delivery only a provider reported, which the parcel's own carrier did not show, is
        // checked again daily for a while: the carrier may yet dispute it (activePackages). The
        // carrier is the one the parcel is filed under once this check is saved: one a provider
        // just named, which an Add preflight's history leaves unasked, is asked at the next run.
        const followed = previousStage === 'delivered' ? previousData.unconfirmed_delivery_until
          : new Date(now.getTime() + UNCONFIRMED_DELIVERY_MS).toISOString();
        const owner = fetched.correction?.carrier ?? filed;
        if (values.current_stage === 'delivered' && typeof result.tracking_provider === 'string' && typeof followed === 'string'
          && directCarrier(owner) && !result.original_carrier && !showsDelivery(answerOf(owner))) carrierData.unconfirmed_delivery_until = followed;
        // A return the scans after it only carry back keeps the parcel checked (`returnHeld`).
        if (heldReturn && (values.current_stage ?? previousStage) === 'returned') carrierData.return_held = true;
        // Any return keeps it checked for a while, counted from the check that first read it (`followedReturn`).
        const returnFollowed = previousStage === 'returned' ? previousData.return_followed_until
          : new Date(now.getTime() + RETURN_FOLLOWED_MS).toISOString();
        if ((values.current_stage ?? previousStage) === 'returned' && typeof returnFollowed === 'string') {
          carrierData.return_followed_until = returnFollowed;
        }
        // A delivery the parcel's own carrier reported keeps it checked daily for a while after the delivery's scan
        // (`followedDelivery`): the carrier can scan a return or a problem after it. A provider's has its own follow-up.
        // The carrier confirming a delivery a provider told first starts it.
        const confirmed = previousStage === 'delivered' && previousData.delivery_followed_until === undefined
          && typeof previousData.unconfirmed_delivery_until === 'string' && showsDelivery(result);
        const deliveryFollowed = previousStage === 'delivered' && !confirmed ? previousData.delivery_followed_until
          : typeof result.tracking_provider === 'string' ? undefined : deliveryFollowedUntil(rowsOnceSaved(), now);
        if ((values.current_stage ?? previousStage) === 'delivered' && typeof deliveryFollowed === 'string'
          && Date.parse(deliveryFollowed) > now.getTime()) {
          carrierData.delivery_followed_until = deliveryFollowed;
          // Read without its time: the next checks come within the hour (`awaitsDeliveryTime`) until one has it, then
          // daily. An answer that is the carrier's status alone never has one.
          const untimedSince = previousStage === 'delivered' ? previousData.delivery_untimed_at
            : result.summary_only === true ? undefined : now.toISOString();
          if (typeof untimedSince === 'string' && untimedDelivery(rowsOnceSaved())) carrierData.delivery_untimed_at = untimedSince;
        }
        // A parcel collected from its pickup point keeps the point once the carrier stops naming it.
        const collectedAt = collectedPickupPoint(parcel, carrierData, String(values.current_stage ?? previousStage),
          fetched.correction?.carrier ?? carrierId, stored, events);
        if (collectedAt) carrierData.pickup_point = collectedAt;
        // The last day to collect it, which the apps show and Peek reminds its reader of (collectBy.ts).
        const lastDay = lastDayKept(parcel, carrierData, String(values.current_stage ?? previousStage),
          fetched.correction?.carrier ?? carrierId, deliveryClock({ ...parcel, carrier_data: carrierData }));
        if (lastDay) carrierData[COLLECT_BY] = lastDay;
      } else if (selectedStage && (olderSnapshot || unprovenProviderSummary) && !keepSaved && !unprovenUpuSummary
        && !unprovenLocalSummary && !['delivered', 'returned'].includes(previousStage)) {
        // An answer set aside only as older, such as one a partner's copy of its scan seconds later
        // makes look so, leaves the saved summary, but the saved stage still needs a row that shows
        // it. Once none does (its row deleted, or a scraper fix re-reading the scan that moved the
        // parcel), the parcel steps back to the stage its rows show. Its summary moves it no further,
        // but an announced or accepted parcel takes the stage its rows show once its scans are stored,
        // as the apps read them (`stageShown`): the carrier's notices after them, Spring GDS's
        // pre-advice to its delivery partner after a provider's departure scans, are no step back.
        const rows = rowsOnceSaved();
        const kept = olderSnapshot && !unprovenProviderSummary ? heldStage(parcel, previousStage, rows) : previousStage;
        const shown = stageShown(kept, rows, now, stored);
        if (shown !== previousStage && (stageRank(shown) < stageRank(previousStage) || MOVING_STAGES.has(shown))) {
          values.current_stage = shown;
          const shownText = shownScanText(values.last_status_text ?? parcel.last_status_text, shown, rows, now, stored);
          if (shownText) values.last_status_text = shownText;
        }
      }
      if (preserveSummary && postalHistory) {
        values.carrier_data = {
          ...(isRecord(values.carrier_data) ? values.carrier_data : previousData), upu_history: postalHistory,
        };
      }
      if (preserveSummary && localHistory) {
        values.carrier_data = {
          ...(isRecord(values.carrier_data) ? values.carrier_data : previousData), direct_local_history: localHistory,
        };
      }
      if (preserveSummary && history) {
        values.carrier_data = { ...(isRecord(values.carrier_data) ? values.carrier_data : previousData), [DIRECT_HISTORY]: history };
      }
      // An older reply still says where the parcel is going, when the newer summary kept does not.
      if (preserveSummary && !keepSaved && !fetched.correction && typeof result.destination_country === 'string') {
        const kept = isRecord(values.carrier_data) ? values.carrier_data : previousData;
        if (kept.destination_country == null) values.carrier_data = { ...kept, destination_country: result.destination_country };
      }
      // The first answer of each source with fewer of its stored scans, the parcel's own carrier or a
      // delivery partner, is a review signal (`scans_withdrawn`), not an error: a scraper that drops
      // scans across many parcels still shows.
      const withdrawn = withdrawals(parcel);
      if ((fewerStoredScans || partnerWithdrew) && withdrawn[sourceCarrierId] == null) {
        anomalies = [...anomalies, 'scans_withdrawn'];
        values.carrier_data = { ...(isRecord(values.carrier_data) ? values.carrier_data : previousData),
          scans_withdrawn: { ...withdrawn, [sourceCarrierId]: now.toISOString() } };
      }
      // A provider naming an unknown parcel's carrier identifies the number, however old its
      // copy of the history looks: the parcel is filed under it and keeps the newer summary.
      const identifiedOnOlderCopy = preserveSummary && olderSnapshot && !keepSaved && !unprovenUpuSummary
        && !unprovenLocalSummary && providerIdentification(parcel, result, fetched.correction, routing, persistedEvents, stored, this.now());
      // Nor does one whose only movement is a stored scan the provider misdates (Ship24's copy hours off the
      // stored one, kept out as a copy): a correction confirmed for none of the number's answers files the
      // parcel only as the database's guard accepts a provider's identification, and the parcel stays unfiled.
      const refusedIdentification = fetched.correction && !preserveSummary
        && !(routing?.confirmed_carrier === fetched.correction.carrier && routing.confirmed_number === parcel.tracking_number)
        && !providerIdentification(parcel, result, fetched.correction, routing, persistedEvents, stored, this.now(),
          isRecord(values.carrier_data) ? values.carrier_data : undefined);
      if (fetched.correction && !refusedIdentification && (!preserveSummary || identifiedOnOlderCopy)) {
        values.carrier = fetched.correction.carrier;
        values.tracking_url = fetched.correction.trackingUrl;
        values.dpd_postcode = fetched.correction.postcode;
        // The carrier it leaves keeps no failure: it is no source of the parcel any more, and its
        // wait or refusal would still count among the parcel's sources (the reader's first pick).
        const data = isRecord(values.carrier_data) ? values.carrier_data : null;
        const saved = data && isRecord(data.routing) ? data.routing : null;
        if (data && saved && isRecord(saved.failures) && carrierId in saved.failures && carrierId !== fetched.correction.carrier) {
          const failures = Object.fromEntries(Object.entries(saved.failures).filter(([source]) => source !== carrierId));
          values.carrier_data = { ...data, routing: { ...saved, failures } };
        }
        if (identifiedOnOlderCopy && isRecord(values.carrier_data)) {
          values.carrier_data = { ...values.carrier_data,
            discovered_carrier: result.discovered_carrier, reported_carriers: result.reported_carriers };
        }
      } else if (fetched.correction && isRecord(values.carrier_data) && isRecord(values.carrier_data.routing)) {
        // A rejected/older summary must not advertise a swap that was not saved.
        values.carrier_data.routing.configured_carrier = carrierId;
      }
      // A parcel left under unknown keeps no carrier confirmed for it, such as one whose
      // local-clock answer could not replace the saved summary: routing would stop filing it
      // any other way, and the database files a parcel a provider names only while none is.
      // What was confirmed stays apart (`cleared_confirmation`): confirming it again is no news.
      if (!values.carrier && carrierId === 'unknown' && routing) clearConfirmation(routing);
      // A scan already stored is rewritten in place, which is no news.
      const eventsNew = persistedEvents.filter((event) => !storedIds.has(String(event.provider_event_id))).length;
      // Unless it turns into the delivery or pickup readiness the parcel had not shown yet.
      const restaged = restagedNews(stored, persistedEvents, previousStage, this.now());
      const news = eventsNew > 0 || restaged.length > 0
        || (values.current_stage !== undefined && values.current_stage !== previousStage);
      const outcome = progressDisappeared ? 'error'
        : !knownUpdate || fallbackWithoutProgress ? 'waiting' : news ? 'updated' : 'unchanged';
      // One scan from two sources on clocks a zone apart: a provider's clock the scraper should fix. So is
      // a provider's scan stored whole hours after the carrier's copy of it, or dated past the check.
      // Each stored row shows it once, at the check that first meets it, not at every check after
      // that repeats the copy. The log line names the row: the one a copy repeats, or the copy's own.
      // USPS's "Shipping Label Created" is a mailer's label on UTC, which the scraper reads it on by
      // design; a provider or an older row on the facility's clock is hours off, and none to fix. So
      // is a provider's copy of it, "Shipping Label Created, USPS Awaiting Item" with the place after it.
      const uspsParcel = carrierId === 'usps' || sourceCarrierId === 'usps';
      const mailerLabel = (id: string) => (uspsParcel || id.startsWith('usps:'))
        && [...persistedEvents, ...stored].some((row) => String(row.provider_event_id) === id
          && /^shipping label created(?:$|, usps awaiting item\b)/i.test(String(row.description ?? '').trim()));
      const offsetRows = [...new Set([...[...shared.shifted].filter((id) => persistedIds.has(id)),
        ...eventsToPersist.filter((event) => {
          const at = misdated.get(String(event.provider_event_id));
          return at !== undefined && !(Date.parse(String(event.occurred_at)) - at < 60 * 60 * 1_000);
        }).map((event) => String(event.provider_event_id))]
        .map((id) => matches.reused.get(id) ?? matches.skipped.get(id) ?? dated.reused.get(id) ?? id))]
        .filter((row) => !mailerLabel(row));
      const offsetsShown = Array.isArray(previousData.clock_offsets) ? previousData.clock_offsets.map(String) : [];
      const offsetScan = offsetRows.find((row) => !offsetsShown.includes(row));
      if (offsetScan !== undefined) {
        values.carrier_data = { ...(isRecord(values.carrier_data) ? values.carrier_data : previousData),
          clock_offsets: [...offsetsShown, ...offsetRows.filter((row) => !offsetsShown.includes(row))] };
      }
      // A parcel an email added from a doubtful code (toVerify.ts): its first answer with scans confirms it, and the
      // write clears its mark, or shows another shipment, which goes before any of it is stored or announced.
      const verified = firstAnswer(parcel, result, persistedEvents);
      if (verified?.verdict === 'contradicted'
        && await this.client.deleteContradictedParcel(String(parcel.id), String(parcel.tracking_generation))) {
        recordEmailDoubtfulParcel('contradicted');
        logOperationalEvent('email_doubtful_parcel_contradicted', { package_id: String(parcel.id), carrier: sourceCarrierId,
          reason: verified.reason });
        await audit.finish({ outcome: 'superseded' });
        return 'superseded';
      }
      if (verified?.verdict === 'confirmed' && verified.otherSender) {
        logOperationalEvent('email_doubtful_parcel_other_sender', { package_id: String(parcel.id), carrier: sourceCarrierId });
      }
      if (verified) values.verify_until = null;
      // The log line names the stage the parcel keeps, and why it is not the selected one: the answer
      // was set aside (an older or unproven summary, a delivery it does not dispute), it reads as an
      // earlier stage than the saved one or the stored scans show, or a scan newer than it shows another.
      const savedStage = String(values.current_stage ?? previousStage);
      operation = 'persist_package';
      await audit.step('persist_package', async () => {
        await persist(values, persistedEvents, keepSaved ? [] : deleteDescriptions, removed);
      }, () => ({
        outcome,
        selected_stage: selectedStage,
        saved_stage: savedStage,
        ...(givenAgain ? { earlier_parcel_rows: givenAgain.length } : {}),
        ...(selectedStage !== null && savedStage !== selectedStage
          ? { stage_held: preserveSummary ? 'answer_set_aside' : EARLY_STAGES.includes(selectedStage) ? 'earlier_stage' : 'newer_scan' } : {}),
        // The review's "Expected days dropped" leaves out a day the carrier withdrew (ops/review/signals.sql).
        ...(droppedWithdrawn ? { expected_delivery_withdrawn: true } : {}),
      }));
      if (verified?.verdict === 'confirmed') recordEmailDoubtfulParcel('confirmed');
      // A correction to the carrier detection names or asks first is expected: it is logged and is no signal.
      if (values.carrier) audit.reportRouting('carrier_auto_swapped', {
        carrier: carrierId, provider: String(values.carrier), trackingNumber: String(parcel.tracking_number ?? ''),
        ...(detectionExpects(String(parcel.tracking_number ?? ''), String(values.carrier),
          normalizedLookupCountry(previousData.lookup_country_hint)) ? { category: 'detected' } : {}),
      });
      const reannounced = await this.reopenAnnouncements(parcel, restaged, context, audit);
      audit.record('persist_events', 'succeeded', 0, {
        events_persisted: persistedEvents.length,
        events_new: eventsNew,
        identities_reused: [...matches.reused.keys()].filter((id) => persistedIds.has(id)).length,
        copies_skipped: [...matches.skipped.keys()].filter((id) => persistedIds.has(id)).length,
        copies_absorbed: !setAside && eventsToPersist.length > 0 ? shared.absorbed.size : 0,
        atomic_with_package: true,
        ...reannounced,
      });
      const anomalyScans: Partial<Record<SyncAnomalyCode, string>> = {};
      const anomalyAnswers: Partial<Record<SyncAnomalyCode, JsonObject>> = {};
      if (offsetScan !== undefined) {
        anomalies = [...anomalies, 'provider_clock_offset'];
        anomalyScans.provider_clock_offset = offsetScan;
        // The answers the clocks came on, to replay the case with: the stored rows are dated already.
        anomalyAnswers.provider_clock_offset = { ...replayedAnswer(sourceCarrierId, result),
          ...(fetched.earlierResult && fetched.earlierCarrierId
            ? { earlier: replayedAnswer(fetched.earlierCarrierId, fetched.earlierResult) } : {}) };
      }
      // The carrier then comes off the scraper's list of those that never say so, and its returns read by their stage.
      const arrivalScan = persistedEvents.find((event) => !storedIds.has(String(event.provider_event_id))
        && tellsArrival(event, String(values.carrier ?? carrierId)));
      if (arrivalScan) {
        anomalies = [...anomalies, 'return_arrival_told'];
        anomalyScans.return_arrival_told = String(arrivalScan.provider_event_id);
      }
      await this.recordStatusObservations(eventsToPersist, sourceCarrierId, context, parcel, audit.attemptId, stored, new Map([...matches.reused, ...matches.skipped]), [
        ...(fetched.earlierResult && fetched.earlierCarrierId
          ? localStatusObservationEvents(parcel, fetched.earlierResult, fetched.earlierCarrierId) : []),
        ...localStatusObservationEvents(parcel, result, sourceCarrierId),
      ], scopedCarrier(result));
      const completion = {
        outcome,
        sourceCarrier: sourceCarrierId,
        providerStatus: result.status ?? 'unknown',
        reportedStage,
        selectedStage,
        statusText: result.last_status_text,
        eventsReceived: result.events?.length ?? 0,
        eventsNormalized: events.length,
        eventsNew,
        anomalyCodes: anomalies,
        ...(progressDisappeared ? { errorType: 'ProgressDisappeared' } : {}),
        // The parcel's own carrier, not a provider, answered without the progress.
        ...(progressDisappeared && sourceCarrierId === carrierId && typeof result.tracking_provider !== 'string'
          ? { thinAnswer: thinAnswerId(result, selectedStage, events) } : {}),
        providerFailures: routing?.failures,
        supportEvidence: trackingSupportEvidence(parcel, result, sourceCarrierId, outcome, preserveSummary, this.now()),
      } as const;
      await audit.finish(completion);
      audit.reportAnomalies(anomalies, completion, anomalyScans, anomalyAnswers);
      return outcome === 'error' ? 'errors' : outcome;
    } catch (error) {
      context.signal?.throwIfAborted();
      if (error instanceof SupersededTrackingSync) return superseded(error);
      if (error instanceof RoutingDeferred) {
        // A parcel with no scans whose own carrier refuses the number, such as one chosen by hand
        // that issues no number of its shape, shows why at the first check: only its details can change that.
        // So does a placeholder number at any stage: no source looks it up, and what was stored from it is
        // other people's shipments (eventPlaces.ts leaves it out).
        const code = deferredTrackingFailure(error.routing.failures, carrierId);
        const refused = (previousStage === 'pending' && error.routing.failures[carrierId]?.user_error === 'carrier:invalid_input')
          || code === PLACEHOLDER_NUMBER;
        // Every source answered, without a scan: a parcel with scans has no news, not an outage, and keeps them. Once
        // a carrier it was handed to lists it, the card names that carrier, and nothing has failed at all.
        const noNews = !refused && previousStage !== 'pending' && answeredWithoutNews(error.routing.failures, carrierId);
        const probe = lookupProbe ?? (isRecord(parcel.carrier_data) ? parcel.carrier_data.delivery_probe : undefined);
        const listed = noNews && isRecord(probe) && probe.listed === true;
        // A carrier that says nothing about the number without phone digits nobody gave has not failed: the parcel waits,
        // and its page asks for them where the carrier takes them (suggestedInputs.ts).
        const phoneAsked = previousStage === 'pending' && !parcelPhoneDigits(parcel, carrierId)
          && Object.values(error.routing.failures).some((failure) => failure?.phone_asked);
        const failing = (error.stale && !listed && !phoneAsked) || refused;
        // A carrier that did not know or show the number for two days and could not be asked this time still does not.
        const gaveUp = !refused && previousStage === 'pending' && stoppedWaiting(parcel.sync_error)
          && error.routing.unknown_since?.carrier === carrierId;
        const syncError = gaveUp ? String(parcel.sync_error) : !failing ? null : noNews ? NO_NEW_SCANS : await failureCopy(code, carrierId, parcel,
          error.routing.failures[carrierId]?.wrong_number === true) ?? error.message;
        const deferred = besideFailure({ last_synced_at: this.now().toISOString(),
          sync_status: failing || gaveUp ? 'error' : previousStage === 'pending' ? 'waiting' : 'ok',
          sync_error: syncError,
          carrier_data: { ...keptUnanswered(parcel), routing: error.routing },
        });
        try {
          await persist(deferred.values, deferred.added, [], deferred.absorbed);
        } catch (persistenceError) {
          if (persistenceError instanceof SupersededTrackingSync) return superseded(persistenceError);
          audit.reportError(persistenceError, 'persist_routing_state');
          throw persistenceError;
        }
        // A check that contacted nobody says nothing about the carrier's or a provider's health: it is
        // skipped, which neither health samples nor failure counts read, whatever the parcel shows.
        // Keep the failure evidence even while the parcel's error chip is suppressed.
        await audit.finish({ outcome: error.attempted > 0 ? failing ? 'error' : 'waiting' : 'skipped', sourceCarrier: carrierId,
          error, providerFailures: error.routing.failures, ...(deferred.added.length ? { eventsNew: deferred.added.length } : {}),
          ...(error.awaitsCarrier ? { awaitsCarrier: true } : {}), ...(syncError === NO_NEW_SCANS ? { answeredWithoutNews: true } : {}) });
        return failing ? 'errors' : 'waiting';
      }
      let message = error instanceof Error ? error.message.trim() || error.name : String(error);
      if (error instanceof SyntaxError) {
        message = 'The carrier returned a maintenance page instead of tracking data.';
      }
      let failedNew = 0;
      try {
        await audit.step('persist_package', async () => {
          const failed = besideFailure({
            last_synced_at: this.now().toISOString(),
            sync_status: 'error',
            sync_error: await failureCopy(trackingFailureCode(error), carrierId, parcel,
              carrierErrorReason(error) === 'wrong_number') ?? message.slice(0, 500),
          });
          await persist(failed.values, failed.added, [], failed.absorbed);
          failedNew = failed.added.length;
        }, () => ({ purpose: 'record_error' }));
      } catch (persistenceError) {
        if (persistenceError instanceof SupersededTrackingSync) return superseded(persistenceError);
        audit.reportError(error, operation);
        audit.reportError(persistenceError, 'persist_error_state');
        await audit.finish({
          outcome: 'error',
          sourceCarrier: sourceCarrierId,
          providerStatus: result?.status ?? null,
          reportedStage,
          selectedStage,
          statusText: result?.last_status_text,
          eventsReceived: result?.events?.length ?? 0,
          eventsNormalized: events.length,
          anomalyCodes: anomalies,
          error,
        });
        throw persistenceError;
      }
      audit.reportError(error, operation);
      await audit.finish({
        outcome: 'error',
        sourceCarrier: sourceCarrierId,
        providerStatus: result?.status ?? null,
        reportedStage,
        selectedStage,
        statusText: result?.last_status_text,
        eventsReceived: result?.events?.length ?? 0,
        eventsNormalized: events.length,
        ...(failedNew ? { eventsNew: failedNew } : {}),
        anomalyCodes: anomalies,
        error,
      });
      return 'errors';
    }
  }

  /**
   * A carrier lookup, asked once per run for the same carrier, number, inputs and language. The
   * parcel's `carrier_data` gives the country of its postcode, which goes wherever that postcode goes.
   * Phone digits go only to the parcel's own carrier (parcelPhoneDigits).
   */
  private fetchCarrier(checks: ParcelLookups | undefined, carrierId: string, trackingNumber: string,
    trackingUrl: string | null, dpdPostcode: string | null, language: string | null, data?: unknown, phoneDigits: string | null = null): Promise<CarrierResult> {
    const postcodeCountry = storedPostcodeCountry(data, dpdPostcode) ?? null;
    // Each lookup's end counts toward a spell of the carrier's refusals or ends it (carrierRests.ts), and a rate limit
    // rests a carrier that reads only so many lookups in a while (carrierLimits.ts).
    const lookup = () => (phoneDigits
      ? this.adapter.fetch(carrierId, trackingNumber, trackingUrl, dpdPostcode, language, postcodeCountry, phoneDigits)
      : this.adapter.fetch(carrierId, trackingNumber, trackingUrl, dpdPostcode, language, ...(postcodeCountry ? [postcodeCountry] : []))).then(
      (result) => {
        carrierRests.noteLookup(carrierId, undefined, this.now().getTime());
        carrierLimits.noteLookup(carrierId, undefined, this.now().getTime());
        return result;
      },
      (error: unknown) => {
        if (this.adapter.turnedAway?.(error)) throw error;
        carrierRests.noteLookup(carrierId, error, this.now().getTime());
        carrierLimits.noteLookup(carrierId, error, this.now().getTime());
        throw error;
      });
    if (!checks) return lookup();
    const key = carrierLookupKey(carrierId, trackingNumber, trackingUrl, dpdPostcode, language, postcodeCountry, phoneDigits);
    if (!this.adapter.browserOnly?.(carrierId)) return checks.once(key, lookup);
    // A run asks a carrier tracked only through its own browser once while that browser fails:
    // each failed lookup can take the browser's whole timeout.
    const outage = checks.outage(carrierId);
    if (outage) return Promise.reject(outage);
    return checks.once(key, lookup).catch((error: unknown) => {
      if (['transport', 'budget', 'maintenance'].includes(carrierErrorKind(error) ?? '')) checks.down(carrierId, error);
      throw error;
    });
  }

  /**
   * Whether a carrier takes an ask beside its own parcels' checks: not while it rests after refusals or keeps to one
   * parcel a run (carrierRests.ts, carrierLimits.ts), nor while its site is down or refuses every check (carrierOutages.ts).
   */
  private async takesExtraAsk(carrier: string): Promise<boolean> {
    const now = this.now().getTime();
    return !carrierRests.rests(carrier, now) && !carrierLimits.rests(carrier, now) && !carrierLimits.oneARun(carrier, now)
      && await royalBrowserAllowed(carrier, 'handoff') && !await carrierUnavailable(this.client, carrier);
  }

  /**
   * The lookup of the carrier a parcel is handed to: with the parcel's postcode when that carrier is the filed
   * one or a unit of the filed carrier's brand (handoffPostcode), else, for an account's parcel at PostNL, with the one its
   * owner typed for it or the account's, and for a guest's, the one they typed or their device's (accountPostcode.ts). Whether that postcode found the parcel goes to
   * `keep`, and a refused one is not the owner's to fix: nothing asks them.
   */
  private fetchHandoff(checks: ParcelLookups | undefined, parcel: JsonObject, carrierId: string, partner: string,
    number: string, language: string | null, metadata: JsonObject, keep: HandoffKeep): Promise<CarrierResult> {
    const brand = handoffPostcode(parcel, carrierId, partner, number);
    // Asked at once, as before, when no postcode of the account's is wanted: the earlier carrier's follow-up goes after it.
    return brand || !wantsHandoffPostcode(parcel, partner, number)
      ? this.fetchCarrier(checks, partner, number, null, brand, language, metadata)
      : this.fetchWithHandoffPostcode(checks, parcel, partner, number, language, metadata, keep);
  }

  private async fetchWithHandoffPostcode(checks: ParcelLookups | undefined, parcel: JsonObject, partner: string,
    number: string, language: string | null, metadata: JsonObject, keep: HandoffKeep): Promise<CarrierResult> {
    const given = await this.handoffAccountPostcode(parcel, partner, number);
    if (!given) return this.fetchCarrier(checks, partner, number, null, null, language, metadata);
    const steps: StepRecord[] = [];
    let answered = false;
    try {
      const answer = await watchingSteps(steps, () => this.fetchCarrier(checks, partner, number, null, given.postcode, language,
        withPostcodeCountry(metadata, given.postcode, given.country)));
      answered = true;
      return answer;
    } finally {
      const found = handoffPostcodeFound(partner, steps, answered);
      if (found !== null) {
        keep.handoffPostcode?.(nextHandoffPostcodeMark(handoffPostcodeMark(parcel, partner, number),
          { carrier: partner, number, postcode: given.postcode, country: given.country, found,
            ...given.device ? { device: true } : {} }, this.now()));
      }
    }
  }

  /**
   * The postcode an account's parcel is asked with at the carrier it is handed to (accountPostcode.ts): the one
   * its owner typed for it, whatever it missed, else the one that found it there, else the account's. The account's
   * one that missed is sent once more some hours later (handoffPostcodeMissed), and not again for that number after
   * a second miss. A guest's lookup: the one they typed for it, else their device's, as the account's.
   */
  private async handoffAccountPostcode(parcel: JsonObject, partner: string, number: string): Promise<FittingPostcode | null> {
    // The owner gave it for this parcel: a miss may only mean PostNL did not know the barcode yet.
    const typed = typedHandoffPostcode(parcel, partner, number);
    if (typed) return typed;
    const mark = handoffPostcodeMark(parcel, partner, number);
    if (postcodeGiver(parcel) === 'device') {
      try {
        const chosen = accountPostcodeFor(partner, number, devicePostcodes(await this.client.linkDeliveryPostcode(String(parcel.id))));
        if (!chosen || handoffPostcodeMissed(mark, chosen.postcode, this.now())) return null;
        // Marked before the carrier is asked: another lookup of the number made meanwhile would read what this postcode opens.
        return mark?.device || await this.client.holdLinkDeliveryPostcode(String(parcel.id), String(parcel.tracking_generation))
          ? { postcode: chosen.postcode, country: chosen.country, device: true } : null;
      } catch (error) {
        captureOperationalError(error, { component: 'tracking', operation: 'handoff_postcode', carrier: partner });
        return null;
      }
    }
    // A postcode the owner cleared leaves the parcel with what they typed alone.
    const cleared = postcodeCleared(parcel);
    let chosen = mark?.found && !cleared ? { postcode: mark.postcode, country: mark.country } : null;
    if (!chosen && !cleared) {
      try {
        chosen = accountPostcodeFor(partner, number, await this.client.accountPostcodes(String(parcel.user_id)), parcelDestination(parcel));
      } catch (error) {
        captureOperationalError(error, { component: 'tracking', operation: 'handoff_postcode', carrier: partner });
        return null;
      }
    }
    return chosen && !handoffPostcodeMissed(mark, chosen.postcode, this.now()) ? chosen : null;
  }

  private async fetchResult(
    parcel: JsonObject,
    carrierId: string,
    checks?: ParcelLookups,
    byHand = false,
    lookupCountry: string | null = null,
    // What the lookup hands the check beside its answer: the delivery probe it made, the earlier carrier's
    // follow-up made while the delivery carrier failed, and what the delivery carrier made of the postcode it
    // was asked with (accountPostcode.ts). askedAt: when the router or a probe last asked a carrier about a
    // number, as epoch milliseconds, zero when neither did. partnerFailed: told of the error thrown when the carrier
    // that failed is the one the parcel was handed to.
    keep: HandoffKeep = {},
    // A provider's answer for a parcel filed under a carrier with no adapter of its own, which
    // stands in for the origin's: only the delivery carrier it names is asked.
    providerOrigin?: CarrierResult,
  ): Promise<{
    result: CarrierResult;
    sourceCarrierId: string;
    swissPostReady: boolean | null;
    handoffFallbackErrorType: string | null;
    earlierResult?: CarrierResult;
    earlierCarrierId?: string;
    earlierFollowUp?: boolean;
    handedBack?: true;
  }> {
    const trackingNumber = String(parcel.tracking_number ?? '');
    const language = ownerLanguage(parcel);
    const metadata = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
    const legacySwissReady = metadata.swiss_post_ready === true && supportsSwissPostHandoff(trackingNumber)
      && ['swiss-post', 'aliexpress', 'intl-post'].includes(carrierId);
    const activeCarrier = typeof metadata.active_tracking_carrier === 'string' ? metadata.active_tracking_carrier
      : legacySwissReady ? 'swiss-post' : '';
    const activeNumber = typeof metadata.active_tracking_number === 'string' ? metadata.active_tracking_number : trackingNumber;
    if ((metadata.original_carrier || legacySwissReady) && hasDirectHandoffAdapter(activeCarrier, activeNumber)
      && await royalBrowserAllowed(activeCarrier, 'handoff')) {
      // The earlier carrier still publishes late scans: ask it too, as at the handoff, for a while.
      // One with no adapter of its own has none to ask.
      const hasEarlier = metadata.original_carrier === carrierId && carrierId !== activeCarrier && directCarrier(carrierId)
        && metadata.original_tracking_number === trackingNumber;
      const followUp = hasEarlier ? earlierFollowUp(metadata, this.now()) : null;
      const silentDue = hasEarlier && silentAskDue(parcel, metadata, this.now());
      const askEarlier = () => this.fetchCarrier(checks, carrierId, trackingNumber,
        parcelLink(parcel, carrierId),
        typeof parcel.dpd_postcode === 'string' ? parcel.dpd_postcode : null, language, metadata, parcelPhoneDigits(parcel, carrierId),
      ).then(normalizeCarrierResult).catch((error: unknown) => {
        // The delivery carrier answers for the parcel: a miss here, or our own pacing's refusal, only waits for the
        // next follow-up.
        if (!isUnannouncedTrackingError(error) && !selfPacedRefusal(error)) reportRoutingEvent('provider_failed', {
          carrier: carrierId, provider: carrierId, trackingNumber, category: routingFailure(error).kind,
          errorClass: errorType(error), error,
        });
        return null;
      });
      // The delivery carrier silent for days: the earlier one is asked too, unless it rests, refuses checks or is down.
      const asksForSilent = async (answered?: CarrierResult) => silentDue
        && partnerSilent(parcel, activeCarrier, metadata, this.now(), answered) && await this.takesExtraAsk(carrierId);
      const askForSilent = async () => {
        const told = await askEarlier();
        const outcome = silentAskOutcome(parcel, carrierId, told, this.now());
        recordSilentPartnerAsk(carrierId, activeCarrier, outcome);
        logOperationalEvent('silent_partner_ask', { carrier: carrierId, partner: activeCarrier, outcome });
        return told;
      };
      const alongside = followUp === 'alongside' && await royalBrowserAllowed(carrierId, 'handoff');
      const delivery = this.fetchHandoff(checks, parcel, carrierId, activeCarrier, activeNumber, language, metadata, keep);
      const alongsideAnswer = alongside ? askEarlier() : null;
      let answer: CarrierResult;
      try {
        answer = await delivery;
      } catch (error) {
        if (activeCarrier !== carrierId) keep.partnerFailed?.(error);
        // The delivery carrier failing stops no follow-up: the earlier carrier is asked as it would have been, its
        // stored scans judging whether the delivery carrier still only announces the parcel, and the check saves
        // that carrier's new scans beside the failure.
        const announced = followUp === 'announced' && storedAnnouncedOnly(parcel, activeCarrier, metadata)
          && await royalBrowserAllowed(carrierId, 'handoff');
        const forSilent = !alongsideAnswer && !announced && await asksForSilent();
        if (alongsideAnswer || announced || forSilent) {
          keep.earlier?.({ answer: await (alongsideAnswer ?? (forSilent ? askForSilent() : askEarlier())), carrier: carrierId, at: this.now().toISOString() });
        }
        throw error;
      }
      const result = normalizeCarrierResult(answer);
      const afterAnnouncement = (followUp === 'announced' && announcedOnly(result, activeCarrier, metadata)
        || (followUp === 'announced' || followUp === 'closing') && closesParcel(result, activeCarrier, parcel))
        && await royalBrowserAllowed(carrierId, 'handoff');
      // Scans on the partner's wall clock alone can't be weighed against the earlier carrier's: it isn't asked for them.
      const forSilent = !alongside && !afterAnnouncement && !hasUnresolvedDirectCurrent(activeCarrier, result, this.now())
        && await asksForSilent(result);
      const earlier = afterAnnouncement ? await askEarlier() : forSilent ? await askForSilent() : await alongsideAnswer;
      // The earlier carrier asked again reads the parcel delivered or returned, and the delivery carrier does not: DHL's
      // return of a parcel it had handed to bpost before bpost scanned it. A delivery carrier with no row of the parcel,
      // stored or in this answer, never held it: the earlier carrier answers for it again, and a later probe may hand it
      // over once more, when the partner reads the same stage. One with rows keeps the handover, counted.
      const final = earlier ? ['delivered', 'returned'].find((stage) => stage === resultStage(earlier)) : undefined;
      if (earlier && final && partnerStage(result, activeCarrier) !== final) {
        const held = !Array.isArray(parcel[STORED_EVENT_IDENTITIES]) || (result.events ?? []).length > 0
          || storedEventIdentities(parcel).some((row) => String(row.provider_event_id).startsWith(`${activeCarrier}:`));
        const outcome = held ? 'kept' : 'handed_back';
        recordHandoverOriginFinal(carrierId, activeCarrier, final, outcome);
        logOperationalEvent('handover_origin_final', { carrier: carrierId, partner: activeCarrier, stage: final, outcome });
        if (!held) return { result: earlier, sourceCarrierId: carrierId, swissPostReady: null, handoffFallbackErrorType: null, handedBack: true };
      }
      // Another source may serve the check in the partner's place (its answer is a part of its history, or holds no scan):
      // the earlier carrier's answer, and when it was asked, then join that source's, as they do when the partner fails.
      if (alongside || afterAnnouncement || forSilent) {
        keep.earlier?.({ answer: earlier, carrier: carrierId, at: this.now().toISOString() });
      }
      return {
        result: { ...result, ...(alongside || afterAnnouncement || forSilent ? { earlier_checked_at: this.now().toISOString() } : {}) },
        sourceCarrierId: activeCarrier, swissPostReady: activeCarrier === 'swiss-post' ? true : null, handoffFallbackErrorType: null,
        ...(earlier ? { earlierResult: earlier, earlierCarrierId: carrierId, earlierFollowUp: true } : {}),
      };
    }
    // Cainiao remains a fallback for an explicitly selected Swiss postal route.
    // An issuer suffix must not choose the delivery partner for other carriers.
    if (!supportsSwissPostHandoff(trackingNumber) || carrierId !== 'swiss-post') {
      let origin: CarrierResult;
      let originError: unknown;
      let savedPartner: DeliveryHandoff | null = null;
      try {
        origin = providerOrigin ?? normalizeCarrierResult(await this.fetchCarrier(checks,
          carrierId, trackingNumber,
          parcelLink(parcel, carrierId),
          typeof parcel.dpd_postcode === 'string' ? parcel.dpd_postcode : null, language, metadata, parcelPhoneDigits(parcel, carrierId),
        ));
      } catch (error) {
        // An international operator outage must not hide a confirmed local delivery, nor
        // the post of the country a postal item is looked up from when nothing names one; nor the partner an answer
        // without history names, a carrier that set its scans aside once it handed the parcel over (JRT to DHL).
        savedPartner = partnerHandoff(carrierId, trackingNumber, withShopNumber(metadata, parcel, carrierId), lookupCountry)
          ?? noHistoryHandoff(carrierId, trackingNumber, error, lookupCountry);
        if (!savedPartner) throw error;
        originError = error;
        origin = { delivery_carrier: savedPartner.carrier, delivery_tracking_number: savedPartner.number };
      }
      origin = withShopNumber(origin, parcel, carrierId);
      let fallbackError: string | null = null;
      // The country the parcel was looked up from proposes a postal item's destination post only when nothing names one.
      const proposed = savedPartner ?? partnerHandoff(carrierId, trackingNumber, origin, lookupCountry);
      const candidate = proposed && await royalBrowserAllowed(proposed.carrier, 'handoff') ? proposed : null;
      const previousProbe = candidate ? previousDeliveryProbe(parcel, candidate.carrier, candidate.number) : null;
      const originUpdate = typeof origin.last_update === 'string' ? origin.last_update : previousProbe?.origin_update ?? null;
      const sinceProbe = previousProbe ? this.now().getTime() - Date.parse(previousProbe.at) : Number.NaN;
      const misses = previousProbe?.misses ?? 1;
      // A partner that withheld the parcel, behind an input nobody can give or by showing no scan, is not asked again on the
      // origin's news.
      const withheld = previousProbe?.withheld === true;
      // While the origin is down, the saved partner alone can show the delivery: its gap does not grow, unless each
      // probe takes a browser.
      const inBrowser = candidate !== null && this.adapter.browserOnly?.(candidate.carrier) === true;
      const gap = byHand || previousProbe?.announced ? DELIVERY_PROBE_SHORT_INTERVAL_MS
        : withheld ? Math.min(DELIVERY_PROBE_WITHHELD_MAX_INTERVAL_MS, DELIVERY_PROBE_WITHHELD_INTERVAL_MS * 2 ** (misses - 1))
          : Math.min(inBrowser && !originError ? DELIVERY_PROBE_BROWSER_MAX_INTERVAL_MS : DELIVERY_PROBE_MAX_INTERVAL_MS,
            DELIVERY_PROBE_INTERVAL_MS * 2 ** (originError && !inBrowser ? 0 : misses - 1));
      // The partner's minimum interval between two lookups of a number (Poste Italiane's searches an hour) holds
      // whatever would ask it sooner: the origin's news, its announcement, a refresh by hand. The probe waits, with
      // no miss counted, and the origin's news it waited through asks once the interval has passed.
      // The interval runs from the router's asks too (recognition, a candidate's lookup), and from another probe of
      // the same check: one ask of the number by either path starts it.
      const minimum = candidate ? minimumInterval(candidate.carrier) : 0;
      const sinceAsked = candidate && minimum ? this.now().getTime() - (keep.askedAt?.(candidate.carrier, candidate.number) || Number.NaN) : Number.NaN;
      const askedRecently = (previousProbe !== null && sinceProbe >= 0
        && (sinceProbe < minimum || ((withheld || originUpdate === previousProbe.origin_update) && sinceProbe < gap)))
        || (sinceAsked >= 0 && sinceAsked < minimum);
      if (candidate && askedRecently) {
        // carrier_data is rebuilt from the result on every refresh: carry the marker forward.
        if (previousProbe) origin.delivery_probe = { ...previousProbe, carrier: candidate.carrier, number: candidate.number };
        else delete origin.delivery_probe;
      } else if (candidate) {
        const probe: DeliveryProbe = { at: this.now().toISOString(), origin_update: originUpdate, carrier: candidate.carrier, number: candidate.number,
          misses: previousProbe && (withheld || originUpdate === previousProbe.origin_update) ? misses + 1 : 1 };
        origin.delivery_probe = probe;
        if (!originError && !providerOrigin) keep.goesOn?.(origin, carrierId);
        try {
          const delivery = datedByDelivery(normalizeCarrierResult(await confirmationLookup(() => this.fetchHandoff(checks, parcel, carrierId,
            candidate.carrier, candidate.number, language, metadata, keep))));
          const originTime = latestResultTime(origin, carrierId);
          const watermark = Math.max(originTime, latestResultTime(metadata, carrierId),
            Date.parse(routingState(parcel).last_event_at || '') || 0);
          const terminal = ['delivered', 'returned'].find((stage) => stage === resultStage(origin) || stage === parcel.current_stage);
          const deliveryTime = latestResultTime(delivery, candidate.carrier);
          // A partner that keeps only the day of its scans (Česká pošta) is compared by day, on its own clock: no
          // instant is made up from a day.
          const zone = resultTimezone(candidate.carrier, delivery);
          const dayOf = (time: number) => time > 0 ? DateTime.fromMillis(time, { zone }).toISODate() ?? '' : '';
          const deliveryDay = newestScanDay(delivery, dayOf(this.now().getTime()));
          const dated = deliveryTime > 0 || deliveryDay !== '';
          const deliveryStage = partnerStage(delivery, candidate.carrier);
          // Origin feeds sometimes re-stamp the partner's local completion
          // time with another offset. Explicit, same-day terminal agreement
          // confirms the route without rewriting either provider's timestamps.
          const sameCompletion = terminal && resultStage(origin) === terminal
            && deliveryStage === terminal && originTime > 0
            && ((deliveryTime > 0
              && new Date(deliveryTime).toISOString().slice(0, 10) === new Date(originTime).toISOString().slice(0, 10)
              && new Date(watermark).toISOString().slice(0, 10) === new Date(originTime).toISOString().slice(0, 10))
              || (deliveryDay !== '' && deliveryDay === dayOf(originTime) && dayOf(watermark) === dayOf(originTime)));
          const scanned = delivery.status !== 'pending' && !['pending', 'registered'].includes(deliveryStage ?? 'pending');
          // A partner relaying the origin's scans may keep only their minute (CTT's copy of Royal
          // Mail's departure): a time on a whole minute is compared to the minute, and a day to the day.
          const fresh = deliveryTime >= (deliveryTime % 60_000 === 0 ? watermark - watermark % 60_000 : watermark)
            || (deliveryDay !== '' && deliveryDay >= dayOf(watermark));
          if (scanned && (candidate.basis !== 'destination' || dated)
            && resultHasUpdate(delivery) && (fresh || sameCompletion)
            && (!terminal || deliveryStage === terminal)) {
            // The local delivery hides the origin failure from the router, which reports every other one.
            if (originError && !isUnannouncedTrackingError(originError)) reportRoutingEvent('provider_failed', {
              carrier: carrierId, provider: carrierId, trackingNumber, category: routingFailure(originError).kind,
              errorClass: errorType(originError), error: originError,
            });
            return {
              result: {
                ...delivery, active_tracking_carrier: candidate.carrier,
                active_tracking_number: delivery.canonical_tracking_number || candidate.number,
                ...(origin.canonical_tracking_number ? { original_canonical_tracking_number: origin.canonical_tracking_number } : {}),
                original_carrier: carrierId, original_tracking_number: trackingNumber,
                original_tracking_url: typeof parcel.tracking_url === 'string' ? parcel.tracking_url : null,
                handed_over_at: this.now().toISOString(),
                ...(delivery.sender_name === undefined && origin.sender_name ? { sender_name: origin.sender_name } : {}),
                ...toldBefore(origin, delivery),
              },
              sourceCarrierId: candidate.carrier, swissPostReady: candidate.carrier === 'swiss-post' ? true : null, handoffFallbackErrorType: null,
              // A provider's answer is no earlier carrier's: the rows it wrote stay as they are.
              ...(providerOrigin ? {} : { earlierResult: origin, earlierCarrierId: carrierId }),
            };
          }
          // It has the parcel on record and no scan yet: the record the earlier carrier sent ahead. With news of
          // its own, its first scan comes next.
          const undated = !scanned && !dated && tellsOfParcel(delivery);
          if ((!scanned && dated) || undated) {
            Object.assign(probe, { listed: true }, fresh && dated ? { announced: true, misses: 1 } : {});
            if (delivery.import_charges && delivery.import_charges.paid !== true) probe.import_charges = delivery.import_charges;
          }
          // Either way it has the parcel, unless its answer predates the origin's first scan (a reused number's
          // earlier parcel); an origin with no dated scan can't tell. India Post's EMS items in Germany: DHL scans
          // them, and India Post relays a later German scan, so the origin stays followed and the card names DHL.
          const originFirst = earliestResultTime(origin, carrierId);
          if (undated || (originFirst > 0 && ((deliveryTime > 0 && deliveryTime >= originFirst)
            || (deliveryDay !== '' && deliveryDay >= dayOf(originFirst))))) probe.held = true;
        } catch (error) {
          fallbackError = errorType(error);
          // The probe gives a partner no input but a postcode (fetchHandoff): a partner asking for
          // another (none its lookup reads, or SwiftX's recipient phone digits, which a parcel keeps for its
          // own carrier alone) answers the same until it scans the parcel, as does one that withholds its scans.
          if ((carrierErrorKind(error) === 'input_required'
            && !postcodeInputs(candidate.carrier, candidate.number).length)
            || carrierErrorReason(error) === WITHHELD_REASON) {
            probe.withheld = true;
          } else if (isUnannouncedTrackingError(error)) {
            probe.unlisted = true;
          }
          if (selfPacedRefusal(error)) {
            // Our own pacing refused the probe before any request (Poste Italiane's searches an hour): the partner
            // was not asked, so it counts no miss, and the next check asks it.
            if (previousProbe) origin.delivery_probe = { ...previousProbe, carrier: candidate.carrier, number: candidate.number };
            else delete origin.delivery_probe;
          } else if (!isUnannouncedTrackingError(error) && !inconclusiveAnswer(error)) {
            // The partner's service failed: what it last said of the parcel stands. One that does not know the item yet,
            // or answers inconclusively (a national post's miss), is waited for, not reported as failing.
            for (const key of ['listed', 'held', 'import_charges'] as const) {
              if (previousProbe?.[key]) Object.assign(probe, { [key]: previousProbe[key] });
            }
            reportRoutingEvent('provider_failed', {
              carrier: carrierId, provider: candidate.carrier, trackingNumber, category: routingFailure(error).kind,
              errorClass: fallbackError, error,
            });
          }
        }
      }
      // The check saves the probe's marker although the origin's error carries no result, or routing sets the result aside.
      if (isRecord(origin.delivery_probe)) keep.probe?.(origin.delivery_probe);
      if (originError) throw originError;
      return {
        result: origin, sourceCarrierId: carrierId,
        swissPostReady: null, handoffFallbackErrorType: fallbackError,
      };
    }
    const wasReady = isRecord(parcel.carrier_data) && parcel.carrier_data.swiss_post_ready === true;
    if (wasReady) {
      const result = await this.fetchCarrier(checks, 'swiss-post', trackingNumber, null, null, language);
      return {
        result: normalizeCarrierResult(result),
        sourceCarrierId: 'swiss-post',
        swissPostReady: true,
        handoffFallbackErrorType: null,
      };
    }
    const fetchCainiao = async () => normalizeCarrierResult(await this.fetchCarrier(checks, 'aliexpress', trackingNumber, null, null, language));
    const previousProbe = previousDeliveryProbe(parcel, 'swiss-post', trackingNumber);
    const misses = previousProbe?.misses ?? 1;
    const gap = byHand ? DELIVERY_PROBE_SHORT_INTERVAL_MS
      : Math.min(DELIVERY_PROBE_MAX_INTERVAL_MS, DELIVERY_PROBE_INTERVAL_MS * 2 ** (misses - 1));
    const sinceProbe = previousProbe ? this.now().getTime() - Date.parse(previousProbe.at) : Number.NaN;
    // Within the gap after Swiss Post missed the item, Cainiao answers first. Its news,
    // the usual sign of the handover, asks Swiss Post again at once.
    let cainiao = sinceProbe >= 0 && sinceProbe < gap ? await fetchCainiao() : null;
    if (cainiao && (typeof cainiao.last_update !== 'string' || cainiao.last_update === previousProbe!.origin_update)) {
      return {
        // carrier_data is rebuilt from the result on every refresh: carry the marker forward.
        result: { ...cainiao, delivery_probe: { ...previousProbe!, carrier: 'swiss-post', number: trackingNumber } },
        sourceCarrierId: 'aliexpress',
        swissPostReady: false,
        handoffFallbackErrorType: null,
      };
    }
    const askedAt = this.now().toISOString();
    let handoffFallbackErrorType: string | null = null;
    try {
      const swiss = normalizeCarrierResult(
        await confirmationLookup(() => this.fetchCarrier(checks, 'swiss-post', trackingNumber, null, null, language)),
      );
      if (resultHasUpdate(swiss)) {
        return {
          result: swiss,
          sourceCarrierId: 'swiss-post',
          swissPostReady: true,
          handoffFallbackErrorType: null,
        };
      }
    } catch (error) {
      handoffFallbackErrorType = errorType(error);
      if (!isUnannouncedTrackingError(error)) reportRoutingEvent('provider_failed', {
        carrier: carrierId, provider: 'swiss-post', trackingNumber, category: routingFailure(error).kind,
      });
      // Cainiao still covers the international leg if Swiss Post is not ready.
    }
    // Swiss Post was asked: Cainiao failing saves that ask, without a miss while Cainiao cannot say whether it moved.
    cainiao ??= await fetchCainiao().catch((error: unknown) => {
      keep.probe?.({ at: askedAt, origin_update: previousProbe?.origin_update ?? null, carrier: 'swiss-post', number: trackingNumber, misses });
      throw error;
    });
    const originUpdate = typeof cainiao.last_update === 'string' ? cainiao.last_update : previousProbe?.origin_update ?? null;
    const probe: DeliveryProbe = { at: askedAt, origin_update: originUpdate, carrier: 'swiss-post', number: trackingNumber,
      misses: previousProbe && originUpdate === previousProbe.origin_update ? misses + 1 : 1 };
    return {
      result: { ...cainiao, delivery_probe: probe },
      sourceCarrierId: 'aliexpress',
      swissPostReady: false,
      handoffFallbackErrorType,
    };
  }
}

const RESTAGED_NEWS = new Set(['delivered', 'ready_for_pickup']);
const RESTAGED_NEWS_MS = 24 * 60 * 60 * 1_000;

/**
 * The stored scans a check restages into a delivery or a pickup readiness that the parcel
 * has not shown, neither as its stage nor in another scan, from the last day: news worth
 * announcing once. Any other scan rewritten in place stays announced as it was.
 */
export function restagedNews(
  stored: readonly JsonObject[],
  persisted: readonly JsonObject[],
  previousStage: string,
  now: Date,
): string[] {
  const storedStages = new Map(stored.map((event) => [String(event.provider_event_id), String(event.stage)]));
  const shown = new Set([previousStage, ...storedStages.values()]);
  const since = now.getTime() - RESTAGED_NEWS_MS;
  return persisted.flatMap((event) => {
    const id = String(event.provider_event_id);
    const stage = String(event.stage);
    const before = storedStages.get(id);
    return before !== undefined && before !== stage && RESTAGED_NEWS.has(stage) && !shown.has(stage)
      && Date.parse(String(event.occurred_at)) >= since ? [id] : [];
  });
}

/** The providers whose answer may file an unknown parcel under a carrier, each in the list of `apply_tracking_sync`, which refuses another's. */
export const IDENTIFYING_PROVIDERS = new Set(['Ship24', '17TRACK', 'Postal Ninja']);

/**
 * Whether a correction files an unknown parcel under the carrier a provider names, as the
 * database's guard accepts it beside a saved summary: the saved summary is a provider's, and
 * this check brings movement, or the movement it keeps is a stored scan. With the summary this
 * check saves (`sent`), its provider and the carriers it names are the ones the guard reads.
 */
function providerIdentification(
  parcel: JsonObject, result: CarrierResult, correction: RoutedResult['correction'], routing: JsonObject | null,
  events: readonly JsonObject[], stored: readonly JsonObject[], now: Date, sent?: JsonObject,
): boolean {
  const saved = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const names = sent ? sent.reported_carriers : result.reported_carriers;
  if (!correction || !routing || parcel.carrier !== 'unknown' || correction.trackingUrl !== null || correction.postcode !== null
    || (sent ? sent.discovered_carrier : result.discovered_carrier) !== correction.carrier || routing.discovered_carrier !== correction.carrier
    || routing.preferred_number !== parcel.tracking_number || routing.confirmed_carrier != null
    || (isRecord(saved.routing) && saved.routing.confirmed_carrier != null) || saved.original_carrier != null
    || (sent?.original_carrier ?? null) !== null
    || !IDENTIFYING_PROVIDERS.has(String((sent ?? saved).tracking_provider))
    || !Array.isArray(names) || names.length < 1 || names.length > 4 || names.some((name) => typeof name !== 'string')) return false;
  const progress = (event: JsonObject) => !['pending', 'registered'].includes(String(event.stage)) && typeof event.occurred_at === 'string';
  const watermark = Date.parse(String(routing.last_event_at ?? ''));
  return events.some((event) => progress(event) && Date.parse(String(event.occurred_at)) <= now.getTime() + 3_600_000)
    || stored.some((event) => progress(event) && Date.parse(String(event.occurred_at)) === watermark);
}

/**
 * `result` with the number the phone read on the shop's page for a parcel followed from Amazon's share link
 * (`shop_number`, shopImport/readings.ts). The shared page names the outside carrier that delivers it but never its
 * number, so the number makes that carrier the parcel's delivery partner, asked as any other and following it once it
 * scans. Where the page names none, the number's shape names its carrier (Amazon Logistics for a package Amazon
 * delivers itself), and the parcel lists it beside the link. A number only Amazon's account follows is never given to
 * the outside carrier a page names.
 */
function withShopNumber<T extends CarrierResult | JsonObject>(result: T, parcel: JsonObject, carrierId: string): T {
  const number = parcel.shop_number;
  if (carrierId !== 'amazon-order' || typeof number !== 'string' || !number || result.delivery_tracking_number) return result;
  const match = detectCarrierMatch(number);
  const shaped = match.confidence === 'high' && match.carrier !== 'unknown' ? match.carrier : null;
  const named = typeof result.delivery_carrier === 'string' && result.delivery_carrier ? result.delivery_carrier : null;
  if (!named) return { ...result, delivery_tracking_number: number, ...shaped ? { delivery_carrier: shaped } : {} };
  if (shaped && shaped !== named && requiresAmazonAccount(shaped, number)) return result;
  return { ...result, delivery_tracking_number: number };
}

/**
 * The delivery partner a check asks (`deliveryHandoff`), but none for a parcel followed from Amazon's share link without
 * the number the phone read (`withShopNumber`): the parcel's own number is the link's token, which no carrier knows.
 */
function partnerHandoff(carrierId: string, trackingNumber: string, result: CarrierResult | JsonObject, country: string | null): DeliveryHandoff | null {
  if (carrierId === 'amazon-order' && !result.delivery_tracking_number) return null;
  return deliveryHandoff(carrierId, trackingNumber, result as CarrierResult, country);
}

/**
 * Whether an answer is the carrier's summary alone (`summary_only`: its scans call was too slow), dated at or before a
 * stored scan that shows its stage or a further one: it says nothing new, and what is saved stays. Swiss Post's
 * "ON_GOING_DELIVERY" reads in transit, and dated at the round's own scan it would take the parcel back.
 */
function summaryBehindStored(parcel: JsonObject, result: CarrierResult, carrierId: string): boolean {
  return result.summary_only === true && !(result.events ?? []).length && storedScanReaches(
    parcel, resultStage(result) ?? 'in_transit', eventTimestamp(result.last_update, resultTimezone(carrierId, result)));
}

/**
 * Whether a stored scan dated at `at` or later shows `stage` or a further one: the same stage, or a stage `stageRank`
 * ranks as far or further (any moving stage after another). A final stage is reached by its own scan alone.
 */
function storedScanReaches(parcel: JsonObject, stage: string, at: string | null): boolean {
  const since = Date.parse(String(at ?? ''));
  if (!Number.isFinite(since)) return false;
  const rank = stageRank(stage);
  return storedEventIdentities(parcel).some((row) => Date.parse(String(row.occurred_at ?? '')) >= since
    && (row.stage === stage || (rank >= 0 && stageRank(String(row.stage ?? '')) >= rank)));
}

/** The stored event identities a sync loader embedded; none when the parcel came from elsewhere. */
function storedEventIdentities(parcel: JsonObject): JsonObject[] {
  const stored = parcel[STORED_EVENT_IDENTITIES];
  return Array.isArray(stored) ? stored.filter(isRecord) : [];
}

/** A row `buildEvents` wrote, read as its stored row reads (SYNC_EVENT_IDENTITIES in supabase.ts): its clocks out of its raw data. */
function asStoredRow(row: JsonObject): JsonObject {
  const raw = isRecord(row.raw_data) ? row.raw_data : {};
  return { provider_event_id: row.provider_event_id, occurred_at: row.occurred_at, stage: row.stage, time: raw.time,
    local_time: raw.local_time, observed_without_provider_timestamp: raw.observed_without_provider_timestamp };
}

/**
 * How a check's scans meet the parcel's stored rows: the rows they take over (`matches.reused`), the rows they repeat
 * (`matches.skipped`) and the copies they absorb (`shared.absorbed`). A reworded scan (DPD with and without the
 * postcode) updates its stored row in place, and a scan both a carrier and a universal provider reported is stored
 * once. A handoff's batch also carries the earlier carrier's scans, under that carrier's policy. A scan meets the row
 * an earlier take-over left under an old identity before any policy, then, when it is dated by its day alone, the row
 * of that day in its words and place (`sameDayScans`), then the row whose template placeholder an
 * adapter left unfilled, the row whose place it names with a part more or less, and the row of its words with an
 * adapter's HTML left in, whatever the carrier, then a universal provider's row to the minute of a scan it now gives
 * to the second. `relays` are the earlier carrier's relays of a delivery scan, which stay its own rows; `retimeFor`
 * is the carrier whose own answer this is, whose scans moved a little later take over the rows it no longer lists.
 * After the policies, a handed-over parcel's delivery carrier's scan takes over the earlier carrier's row that tells it
 * to the letter (`handedOverTwins`).
 */
function storedRowMatches(events: readonly JsonObject[], stored: readonly JsonObject[], policyCarriers: readonly string[],
  relaying: string | null, relays: ReadonlySet<string>, retimeFor: string | null) {
  const reworded = restatedIdentities(events, stored);
  const adopt = (matches: ReadonlyMap<string, string>) => {
    const taken = new Set(reworded.values());
    for (const [id, saved] of matches) if (!reworded.has(id) && !taken.has(saved)) reworded.set(id, saved);
  };
  const held = new Map<string, string>();
  // A scan its carrier told with its place in one answer and without it in another: the row with the place stays.
  const placeless = new Map<string, string>();
  const keepPlaces = (carriers: readonly string[]) => {
    for (const policyCarrier of carriers) {
      const { reused, skipped } = placelessScans(events, stored, policyCarrier, new Map([...reworded, ...placeless]));
      adopt(reused);
      for (const [id, saved] of skipped) placeless.set(id, saved);
    }
  };
  // Before every rule that takes a scan without its place for a new reading of its row, at a carrier that places its
  // newest scan alone: its older scans are bare in each answer. At any other, after them all.
  const newestOnly = policyCarriers.filter(placesNewestScanOnly);
  keepPlaces(newestOnly);
  for (const id of newestOnly.length ? barePlacedRows(events, stored, newestOnly) : []) placeless.set(id, id);
  const kept = new Set(placeless.values());
  const scans = kept.size ? events.filter((event) => !placeless.has(String(event.provider_event_id))) : events;
  const rows = kept.size ? stored.filter((row) => !kept.has(String(row.provider_event_id))) : stored;
  adopt(sameDayScans(scans, rows, held));
  adopt(filledPlaceholders(scans, rows));
  adopt(requalifiedPlaces(scans, rows));
  adopt(strippedMarkup(scans, rows));
  adopt(restatedMinutes(scans, rows));
  for (const policyCarrier of policyCarriers) adopt(sameInstantIdentities(scans, rows, policyCarrier, held));
  // Whatever the policy, the delivery carrier's scan takes over the earlier carrier's row that tells it to the letter.
  adopt(handedOverTwins(scans, rows, policyCarriers[0]!, relaying));
  // Whatever the policy, a carrier's scan a release reads on another clock takes over the row of its old offset.
  for (const policyCarrier of policyCarriers) adopt(rezonedScans(scans, rows, policyCarrier, reworded, held));
  // Last, a scan its source reworded takes over the row of its old words once the source no longer lists them.
  adopt(rewordedScans(scans, rows, reworded));
  keepPlaces(policyCarriers.filter((carrier) => !placesNewestScanOnly(carrier)));
  const shared = sharedScans(events.filter((event) => !relays.has(String(event.provider_event_id))
    && !placeless.has(String(event.provider_event_id))), stored, reworded, relaying, held);
  for (const [id, saved] of placeless) shared.skipped.set(id, saved);
  meetNinjaRows(events, stored, shared, reworded);
  const matched = new Map([...reworded, ...shared.reused, ...shared.skipped]);
  const retimed = retimeFor === null ? new Map<string, string>() : retimedScans(events, stored, retimeFor, matched);
  // So does its status snapshot restated later in the same words, however much later.
  if (retimeFor !== null) {
    for (const [id, saved] of supersededSnapshots(events, stored, retimeFor, new Map([...matched, ...retimed]))) retimed.set(id, saved);
  }
  return { reworded, held, shared, retimed, matches: { reused: new Map([...reworded, ...shared.reused, ...retimed]), skipped: shared.skipped } };
}

/**
 * Whether a carrier's scan gives the stored row it takes over, its own (or one its answer holds, `taken`), a place the
 * row lacks, in the row's stage: China Post's delivery, stored before the scraper read its postcode.
 */
function givesPlace(event: JsonObject, stored: readonly JsonObject[], reused: ReadonlyMap<string, string>, taken: ReadonlySet<string>): boolean {
  const id = reused.get(String(event.provider_event_id));
  const row = id === undefined ? undefined : stored.find((other) => other.provider_event_id === id);
  return row !== undefined && (taken.has(id!) || id!.split(':')[0] === String(event.provider_event_id).split(':')[0])
    && row.stage === event.stage && !String(row.location ?? '').trim() && String(event.location ?? '').trim() !== '';
}

/**
 * The scans of the earlier carrier's follow-up, made while the delivery carrier's lookup failed, that the failed
 * check stores: those new to the parcel, which no stored row holds, repeats or gives its row to, and the copies they
 * absorb. A scan that takes a row over waits for an answered check. Nothing for a parcel loaded without its rows.
 */
function earlierScansInOutage(parcel: JsonObject, earlier: EarlierInOutage): { events: JsonObject[]; absorbed: string[] } {
  if (!earlier.answer || !Array.isArray(parcel[STORED_EVENT_IDENTITIES])) return { events: [], absorbed: [] };
  const events = buildEvents(parcel, earlier.answer, earlier.carrier);
  const stored = storedEventIdentities(parcel);
  const known = new Set(stored.map((row) => String(row.provider_event_id)));
  const { shared, matches } = storedRowMatches(events, stored, [earlier.carrier], earlier.carrier, new Set(), earlier.carrier);
  const dated = datedObservations(events, stored, { ...matches, absorbed: shared.absorbed });
  // Nor one a row of the carrier tracking the parcel now tells to the letter.
  const twins = storedTwins(events, stored, currentCarrier(parcel));
  const added = events.filter((event) => {
    const id = String(event.provider_event_id);
    return !known.has(id) && !matches.reused.has(id) && !matches.skipped.has(id) && !dated.reused.has(id) && !dated.skipped.has(id)
      && !twins.has(id);
  });
  return { events: added, absorbed: added.length ? [...new Set([...shared.absorbed, ...dated.absorbed])] : [] };
}

/**
 * The earlier carrier's delivery or return among the scans a check whose sources all failed stores, which takes the
 * parcel's stage and summary as it does at an answered check (`earlierLead`): newer than the partner's newest scan
 * (the watermark, which the earlier carrier's later scans leave there), once the partner has moved the parcel. The
 * apps headline it from the rows at once, and its notification then reads the stage it brings. The earlier carrier's
 * other scans lead at the next answered check.
 */
function endInOutage(parcel: JsonObject, added: readonly JsonObject[], now: Date): JsonObject | null {
  const lead = earlierLead(added, Date.parse(String(routingState(parcel).last_event_at ?? '')), String(parcel.current_stage ?? 'pending'),
    now, storedAheadOfCheck(storedEventIdentities(parcel)));
  return lead && ['delivered', 'returned'].includes(String(lead.stage)) ? lead : null;
}

/**
 * How many of an answer's scans the parcel's stored rows lack, matched as the sync matches
 * them: a scan a row holds, or a copy of one, adds nothing. Undefined for a parcel loaded
 * without its rows.
 */
export function scansMissing(parcel: JsonObject, value: RoutedResult): number | undefined {
  if (!Array.isArray(parcel[STORED_EVENT_IDENTITIES])) return undefined;
  return unstoredScans(parcel, buildEvents(parcel, value.result, value.sourceCarrierId)).length;
}

function unstoredScans(parcel: JsonObject, events: JsonObject[]): JsonObject[] {
  const stored = storedEventIdentities(parcel);
  const known = new Set(stored.map((row) => row.provider_event_id));
  const shared = sharedScans(events, stored, new Map(), earlierCarrier(parcel));
  meetNinjaRows(events, stored, shared);
  // A provider's copy dated by its day alone of a scan a row holds adds nothing either, nor a scan taking over such a copy.
  const dated = datedObservations(events, stored, shared);
  return events.filter(({ provider_event_id: id }) => typeof id === 'string' && !known.has(id) && !shared.reused.has(id)
    && !shared.skipped.has(id) && !dated.reused.has(id) && !dated.skipped.has(id));
}

/** Two copies of one scan on one clock are closer than this, one of them to the minute; on two clocks, that close to a zone's offset. */
const SAME_SCAN_MS = 2 * MINUTE_MS;

/**
 * Has another universal provider's scans that `shared` leaves new take over the rows of Postal Ninja's that tell them, whatever the
 * words and the stage of each: a late answer (`addLateAnswer`) leaves the scans of both in one history. Those less than a
 * minute apart go together, one of them told to the minute, of one stage first, then the nearest: a parcel's next step can
 * come a minute or two later. A row further along than the scan stays, and the scan is left out.
 */
function meetNinjaRows(events: readonly JsonObject[], stored: readonly JsonObject[], shared: SharedScans, reused: ReadonlyMap<string, string> = new Map()): void {
  const id = (scan: JsonObject) => String(scan.provider_event_id);
  const at = (scan: JsonObject) => Date.parse(String(scan.occurred_at));
  const taken = new Set([...events.map(id), ...reused.values(), ...shared.reused.values(), ...shared.skipped.values()]);
  const rows = stored.filter((row) => row[UNIVERSAL_PROVIDER] === 'Postal Ninja' && typeof row.time === 'string'
    && !scanDay(row) && !taken.has(id(row)));
  const met = new Set([...stored.map(id), ...reused.keys(), ...shared.reused.keys(), ...shared.skipped.keys()]);
  const pairs = events.filter(({ raw_data: raw, provider_event_id: scan }) => isRecord(raw) && typeof raw.time === 'string'
    && typeof raw[UNIVERSAL_PROVIDER] === 'string' && raw[UNIVERSAL_PROVIDER] !== 'Postal Ninja' && !met.has(String(scan)))
    .flatMap((scan) => rows.map((row) => ({ scan: id(scan), row: id(row), gap: Math.abs(at(scan) - at(row)), restaged: scan.stage !== row.stage,
      ahead: stepRank(row.stage) > stepRank(scan.stage) })))
    .filter(({ gap }) => gap < MINUTE_MS).sort((left, right) => Number(left.restaged) - Number(right.restaged) || left.gap - right.gap);
  for (const { scan, row, ahead } of pairs) {
    if (met.has(scan) || taken.has(row)) continue;
    (ahead ? shared.skipped : shared.reused).set(scan, row);
    met.add(scan);
    taken.add(row);
  }
}

/**
 * The scans of Postal Ninja's late answer that no stored one can be, on another clock or in other words. The answer tells a
 * stored scan at its time, or it may be about another parcel or on another clock as a whole. Each of these has a time that is
 * no guess, two days or more from every stored scan without one or that the answer doesn't tell. Nor is it one the answer does
 * tell, or another of these, a zone away (whole hours, or quarter hours in one stage): Postal Ninja lists a scan once for
 * each service that reports it. Those up to a delivery or a return that stored scans came after are an earlier parcel's.
 */
function lateScans(parcel: JsonObject, events: readonly JsonObject[], now: Date): JsonObject[] {
  if (!Array.isArray(parcel[STORED_EVENT_IDENTITIES])) return [];
  const at = (scan: JsonObject) => Date.parse(String(scan.occurred_at));
  const same = (left: JsonObject, right: JsonObject) => Math.abs(at(left) - at(right)) <= SAME_SCAN_MS;
  const rows = storedEventIdentities(parcel).filter((row) => !ownRow(row));
  const timed = events.filter(({ raw_data: raw, occurred_at: time }) => isRecord(raw) && typeof raw.time === 'string'
    && raw.time_zone_basis !== 'neighbour' && !scanDay(raw) && !datedAfterCheck(time, 'UTC', now));
  const told = new Set(rows.filter((row) => !scanDay(row) && timed.some((scan) => same(scan, row))));
  if (told.size === 0) return [];
  const newest = Math.max(...rows.map(at));
  const ended = Math.max(...timed.filter((scan) => ['delivered', 'returned'].includes(String(scan.stage)) && at(scan) < newest
    && !rows.some((row) => same(scan, row))).map(at));
  const added: JsonObject[] = [];
  const apart = (scan: JsonObject, other: JsonObject) => {
    const gap = Math.abs(at(scan) - at(other));
    if (rows.includes(other) && !told.has(other)) return gap >= 2 * DAY_MS;
    const step = scan.stage === other.stage ? 15 * MINUTE_MS : HOUR_MS;
    return gap > EARLIER_LEAD_MS || Math.min(gap % step, step - gap % step) > SAME_SCAN_MS;
  };
  for (const scan of timed) {
    if (!(at(scan) <= ended) && [...rows, ...added].every((other) => apart(scan, other))) added.push(scan);
  }
  return added;
}

/**
 * Whether an answer that gives its scans' days alone (Israel Post's), on the clock their rows start on, goes past what
 * the rows of a parcel still on its way show: its newest day is later than theirs, or is theirs and it ends the journey.
 * Another scan of that day could come before theirs, and an answer at an earlier stage than the parcel's, or one with a
 * day still to come, waits. A carrier `confirmed` for the number before, whose own scans the rows may be, goes on serving
 * on their newest day at the parcel's stage. False for a parcel loaded without its rows.
 */
export function daysPast(parcel: JsonObject, value: RoutedResult, now: Date, confirmed = false): boolean {
  if (!Array.isArray(parcel[STORED_EVENT_IDENTITIES])) return false;
  const ended = (stage: unknown) => ['delivered', 'returned'].includes(String(stage));
  const { result, sourceCarrierId } = value;
  const stage = resultStage(result), saved = rereadStage(parcel);
  if ((ended(saved) && !confirmed) || stepRank(stage) < stepRank(saved)) return false;
  const zone = carrierHomeZone(sourceCarrierId, result) ?? resultTimezone(sourceCarrierId, result);
  const dayOf = (time: number) => Number.isFinite(time) ? DateTime.fromMillis(time, { zone }).toISODate() ?? '' : '';
  const newest = newestScanDay(result, dayOf(now.getTime()));
  if (!newest || newestScanDay(result, '9999') !== newest) return false;
  const shown = storedEventIdentities(parcel)
    .filter((row) => !String(row.provider_event_id ?? '').startsWith('app:') && row.observed_without_provider_timestamp !== true)
    // A row's day on its own clock counts too: the carrier may date a scan abroad by the day there. A time in UTC is an
    // instant, but its midnight can stand for a day.
    .flatMap((row) => {
      const written = String(row.provider_time_iso ?? row.time ?? '');
      const day = /(?:Z|[+-]00:?00)$/i.test(written) && !/[T ]00:00(?::00(?:\.0+)?)?(?:Z|[+-]00:?00)$/i.test(written) ? '' : /^\d{4}-\d{2}-\d{2}/.exec(written)?.[0] ?? '';
      return scanDay(row) ?? clockDay(row) ?? [dayOf(Date.parse(String(row.occurred_at ?? ''))), day];
    })
    .reduce((latest, day) => day > latest ? day : latest, '');
  return newest > shown || (newest === shown && (ended(stage) || (confirmed && stepRank(stage) === stepRank(saved))));
}

/** How far a universal provider's copy read in the wrong zone can fall from its scan: the widest gap between two zones. */
const ZONE_GAP_MS = 26 * 3_600_000;

/**
 * Whether the parcel's stored rows already hold the part of its history that an answer listing a carrier's newest
 * scans alone leaves out (China Post's guest window): the answer's oldest scan is stored, and so is a scan of that
 * carrier or of a universal provider from before it, further back than any copy of a scan in the answer read in the
 * wrong zone. Undefined for a parcel loaded without its rows.
 */
export function holdsTruncatedPart(parcel: JsonObject, value: RoutedResult): boolean | undefined {
  if (!Array.isArray(parcel[STORED_EVENT_IDENTITIES])) return undefined;
  const scanned = (row: JsonObject) => row.observed_without_provider_timestamp !== true
    && !(isRecord(row.raw_data) && row.raw_data.observed_without_provider_timestamp === true);
  const events = buildEvents(parcel, value.result, value.sourceCarrierId).filter(scanned);
  const at = (row: JsonObject) => Date.parse(String(row.occurred_at ?? ''));
  const oldest = Math.min(...events.map(at).filter(Number.isFinite));
  if (!Number.isFinite(oldest)) return false;
  const unstored = new Set(unstoredScans(parcel, events).map((event) => event.provider_event_id));
  if (events.some((event) => at(event) === oldest && unstored.has(event.provider_event_id))) return false;
  return storedEventIdentities(parcel).some((row) => scanned(row) && at(row) < oldest - ZONE_GAP_MS
    && (String(row.provider_event_id).startsWith(`${value.sourceCarrierId}:`) || typeof row.universal_provider === 'string'));
}

/**
 * A routing watermark without what a universal provider's copies of a
 * carrier's own scans, read in the wrong zone, add to it, matched as the sync
 * matches them: in the stored rows and in `provider`'s answer of the same check
 * made at `checkedAt`.
 */
function watermarkWithoutCopies(parcel: JsonObject, watermark: number, value: RoutedResult, provider: CarrierResult | undefined, checkedAt: number): number {
  const events = buildEvents(parcel, value.result, value.sourceCarrierId);
  const stored = storedEventIdentities(parcel);
  const known = new Set(stored.map((row) => row.provider_event_id));
  const rows = [...stored, ...(provider ? buildEvents(parcel, provider, 'unknown') : []).filter((row) => !known.has(row.provider_event_id))];
  return withoutCopyDrift(watermark, events, rows, sharedScans(events, rows, new Map(), earlierCarrier(parcel)),
    { ...providerWatermark(isRecord(parcel.carrier_data) ? parcel.carrier_data : {}, stored), misdated: misdatedCopies(events, rows, checkedAt) });
}

/**
 * How a saved watermark meets the stored rows. One a universal provider's summary set is
 * that provider's newest scan, which the sync stored: past every stored scan, it was set
 * by copies since moved or taken over at their real instant, and comes back to the newest.
 * A UPU summary is on a wall clock, and a parcel loaded without its rows proves nothing.
 */
function providerWatermark(saved: JsonObject, stored: readonly JsonObject[]): { withStored: true; explained?: number[] } {
  const watermark = Date.parse(String(isRecord(saved.routing) ? saved.routing.last_event_at ?? '' : ''));
  return typeof saved.tracking_provider === 'string' && saved.tracking_provider !== 'UPU' && stored.length
    ? { withStored: true, explained: [watermark] } : { withStored: true };
}

export function fairSyncPackages(
  packages: JsonObject[],
  perOwnerLimit = MAX_PACKAGES_PER_OWNER_PER_SYNC,
): JsonObject[] {
  if (!Number.isInteger(perOwnerLimit) || perOwnerLimit < 1) {
    throw new TypeError('Per-owner synchronization limits must be positive');
  }
  const grouped = new Map<string, JsonObject[]>();
  for (const parcel of packages) {
    const owner = String(parcel.user_id ?? `legacy:${parcel.id}`);
    grouped.set(owner, [...(grouped.get(owner) ?? []), parcel]);
  }
  const served = new Map<string, number>();
  const active = [...grouped.keys()];
  const ordered: JsonObject[] = [];
  while (active.length > 0) {
    const owner = active.shift()!;
    const rows = grouped.get(owner)!;
    const count = served.get(owner) ?? 0;
    if (rows.length === 0 || count >= perOwnerLimit) continue;
    ordered.push(rows.shift()!);
    served.set(owner, count + 1);
    if (rows.length > 0 && count + 1 < perOwnerLimit) active.push(owner);
  }
  return ordered;
}

/**
 * The saved answer kept by a check that found nobody. Its routing is saved under the parcel's carrier, so the partner named
 * under the carrier the owner replaced goes: the next check would take it for the new one's.
 */
function keptUnanswered(parcel: JsonObject): JsonObject {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const lastFiled = isRecord(data.routing) ? data.routing.configured_carrier : undefined;
  if (lastFiled === undefined || lastFiled === parcel.carrier) return data;
  const kept = { ...data };
  for (const key of ['delivery_carrier', 'delivery_tracking_number', 'delivery_carrier_source']) delete kept[key];
  return kept;
}
