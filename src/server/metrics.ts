import 'server-only';

import { AsyncLocalStorage } from 'node:async_hooks';
import * as Sentry from '@sentry/node';
import { Counter, Gauge, Histogram, Registry, collectDefaultMetrics, type LabelValues } from '@prometheus-io/client';
import { CarrierError, NoHistoryError } from 'universal-parcel-scraper';
import { METRICS, type LookupRecord, type StepOutcome, type StepRecord, type StepRecorder } from 'universal-parcel-scraper/node';
import type { EarlyOutcome } from './earlyAnswer';
import type { EmailStage } from './email/types';
import { initObservability } from './observability';
import { HANDED_OFF_REASONS, PHONE_REASON, SUMMARY_ONLY, UNKNOWN_ITEM_REASONS, carrierErrorReason, selfPacedRefusal, summaryOnlyAnswer } from './trackingFailure';

/**
 * Prometheus sink for carrier telemetry. Labels are deliberately
 * low-cardinality: carrier ids, step ids, outcome kinds, error class names and
 * the scraper's fixed reason codes only. Nothing here can carry a tracking
 * number or provider wording.
 *
 * `carrier_lookup_total{final_step}` is the one series that answers whether a
 * fallback tier is worth keeping: a tier that never serves a result can go.
 * Its `attempts` label says how many step attempts that took, so an in-adapter
 * retry that never serves on its last attempt can go too.
 * `carrier_refresh_total{served_by}` answers the question one level up: how
 * often a parcel of a carrier with its own adapter ended up on a universal
 * provider instead.
 *
 * The parcel-link series count lookups and detections without an account,
 * link reads, kept parcels, forgotten ones, shares and alerts by outcome only:
 * never by number, link, client or push endpoint. The delivery emails are
 * counted by how they ended and why: never by account, address or parcel.
 * A checksum rejection is counted by carrier and detection rule id only, a
 * typo candidate by checksum, carrier, origin and first check only.
 * Routing signals, sync anomalies and health incidents, which the review
 * queues keep in Postgres, are counted by code and carrier or provider id only.
 * App Attest is counted by the request's kind, how it ended and a reason code,
 * and the proof each lookup without an account came with by its kind: never by
 * key, device or address.
 * The sync worker's queue and the scheduled run's backlog are counted by
 * whose check they are (account, lookup, scheduled run, release) only.
 */

/** Whose check waits for the sync worker: an account's, a lookup's, the scheduled run, or a scraper release's re-check. */
export type SyncQueueKind = 'account' | 'lookup' | 'scheduled' | 'release';
/** The checks waiting for the sync worker, by whose, with how long the oldest has waited. */
export type SyncQueue = Record<SyncQueueKind, { queued: number; oldestSeconds: number }>;

/** Bump when the series or their labels change, so a hot-reloaded copy does not reuse an older shape. */
const RUNTIME_VERSION = 34;

interface PrometheusRuntime {
  version: number;
  registry: Registry;
  stepDuration: Histogram<'carrier' | 'step' | 'outcome'>;
  stepTotal: Counter<'carrier' | 'step' | 'outcome' | 'error_type' | 'reason'>;
  lookupTotal: Counter<'carrier' | 'final_step' | 'outcome' | 'attempts' | 'reason' | 'purpose'>;
  fallbackTotal: Counter<'carrier' | 'from_step' | 'to_step' | 'reason'>;
  recoveryTotal: Counter<'carrier' | 'from_step' | 'to_step' | 'reason' | 'outcome'>;
  browserNetworkBytes: Counter<'carrier' | 'attempt' | 'route'>;
  trackingProxyBytes: Counter<'host'>;
  browserNetworkTotal: Counter<'carrier' | 'attempt' | 'route' | 'family' | 'outcome' | 'history' | 'partial' | 'window' | 'reason'>;
  browserNetworkDuration: Histogram<'carrier' | 'attempt' | 'route' | 'outcome'>;
  fedexNetworkTotal: Counter<'attempt' | 'route' | 'family' | 'outcome' | 'history'>;
  braspressCpfLookupTotal: Counter<'outcome'>;
  fedexNetworkDuration: Histogram<'attempt' | 'route' | 'outcome'>;
  statusMappingTotal: Counter<'carrier' | 'stage_source'>;
  detectionTotal: Counter<'result'>;
  refreshTotal: Counter<'carrier' | 'served_by' | 'outcome'>;
  publicLookupTotal: Counter<'outcome'>;
  publicDetectionTotal: Counter<'outcome'>;
  publicParcelReadTotal: Counter<'outcome'>;
  trackAddressTotal: Counter;
  peekAiServedTotal: Counter<'says'>;
  countryLineServedTotal: Counter<'end'>;
  pointAheadServedTotal: Counter<'carrier'>;
  deliveryTownServedTotal: Counter<'from'>;
  parcelMapServedTotal: Counter<'map' | 'carrier'>;
  scanPlaceServedTotal: Counter<'place' | 'carrier'>;
  placeCountryImplausibleTotal: Counter<'carrier'>;
  restDeferredTotal: Counter<'carrier'>;
  rateLimitAwaitedTotal: Counter<'carrier' | 'check'>;
  firstRefusalTotal: Counter<'carrier' | 'reason' | 'outcome'>;
  earlyAnswerTotal: Counter<'outcome' | 'shown'>;
  earlyAnswerLead: Histogram;
  handoverOriginFinalTotal: Counter<'carrier' | 'partner' | 'stage' | 'outcome'>;
  silentPartnerAskTotal: Counter<'carrier' | 'partner' | 'outcome'>;
  parcelClaimTotal: Counter<'outcome'>;
  parcelForgottenTotal: Counter<'kind' | 'reason'>;
  parcelShareTotal: Counter<'kind' | 'change'>;
  parcelAlertSetTotal: Counter<'outcome' | 'app'>;
  parcelAlertRemovedTotal: Counter<'reason'>;
  parcelAlertSentTotal: Counter<'outcome' | 'app'>;
  roundAlertSilencedTotal: Counter<'to' | 'app'>;
  accountPushSentTotal: Counter<'outcome' | 'app' | 'transport'>;
  parcelFeedbackTotal: Counter<'answer' | 'via' | 'app' | 'outcome'>;
  deliveryEmailTotal: Counter<'outcome' | 'reason'>;
  deliveryEmailShopTotal: Counter<'stage' | 'shop'>;
  inboundEmailTotal: Counter<'ending' | 'reason'>;
  inboundEmailNextLinkTotal: Counter<'outcome'>;
  inboundEmailRedirectLinkTotal: Counter<'outcome'>;
  inboundEmailAirmeeShortLinkTotal: Counter<'outcome'>;
  inboundEmailParcelDeliveryTotal: Counter<'use'>;
  shopLinkTotal: Counter<'platform' | 'via' | 'outcome'>;
  accountPostcodeGivenTotal: Counter<'source' | 'reason'>;
  inboundEmailShortCodeTotal: Counter<'row' | 'outcome' | 'reason'>;
  inboundEmailDeletedNumberTotal: Counter<'ending'>;
  parcelOrderTotal: Counter<'action' | 'source'>;
  shopImportSettingsTotal: Counter<'platform' | 'who'>;
  shopImportAddedTotal: Counter<'shop' | 'site' | 'follow' | 'platform' | 'who'>;
  shopImportReadingTotal: Counter<'shop' | 'site' | 'follow' | 'outcome' | 'who'>;
  shopImportReturnTotal: Counter<'shop' | 'site' | 'step' | 'who'>;
  shopImportReadTotal: Counter<'shop' | 'site' | 'outcome' | 'platform' | 'who'>;
  shopImportReadFailureTotal: Counter<'shop' | 'site' | 'reason' | 'platform' | 'who'>;
  shopImportSampleTotal: Counter<'shop' | 'site' | 'why' | 'platform' | 'outcome'>;
  emailDoubtfulParcelTotal: Counter<'event'>;
  providerInputTotal: Counter<'provider' | 'step'>;
  checksumRejectionTotal: Counter<'carrier' | 'rule'>;
  typoCandidateTotal: Counter<'checksum' | 'carrier' | 'origin' | 'first_check'>;
  dpdAppSessionTotal: Counter<'outcome' | 'trigger'>;
  routingSignalTotal: Counter<'signal' | 'carrier' | 'subject'>;
  providerLimitedTotal: Counter<'provider'>;
  providerRefusedTotal: Counter<'provider' | 'reason'>;
  syncAnomalyTotal: Counter<'carrier' | 'anomaly'>;
  healthIncidentTotal: Counter<'kind' | 'subject' | 'state'>;
  scheduledRunGaveWayTotal: Counter<'to'>;
  nativeVerificationTotal: Counter<'kind' | 'outcome' | 'reason' | 'platform'>;
  androidAttestationTotal: Counter<'key' | 'play' | 'mode'>;
  lookupProofTotal: Counter<'kind' | 'proof' | 'client'>;
  automatedBrowsersRefusedTotal: Counter<'rule'>;
  personalAgentDocumentTotal: Counter<'agent'>;
  personalAgentSignInsTotal: Counter<'agent' | 'step'>;
  assistantToolCallTotal: Counter<'assistant' | 'tool' | 'outcome'>;
  refreshHeldTotal: Counter<'via' | 'reason'>;
  publicLookupClients: Gauge;
  publicLookupsPerClient: Gauge<'stat'>;
  publicDetectionClients: Gauge;
  publicDetectionsPerClient: Gauge<'stat'>;
  syncJobsQueued: Gauge<'kind'>;
  syncJobsOldestWait: Gauge<'kind'>;
  scheduledSyncDue: Gauge<'kind'>;
  scheduledSyncOverdue: Gauge<'kind'>;
  scheduledSyncHeldOverdue: Gauge<'carrier'>;
  scheduledChecksStopped: Gauge<'kind'>;
  providerHourlyLimit: Gauge<'provider'>;
  /** When a scheduled run last read each kind's backlog, and its parcels it stopped checking (`stopped:<kind>`), in milliseconds. */
  backlogReadAt: Map<string, number>;
  /** Where the sync worker runs, how its queue is read at each scrape, and the read under way. */
  syncQueue: { read: (() => Promise<SyncQueue>) | null; reading: Promise<void> | null };
  /** Series a scrape has shown; they count at once. */
  scraped: Set<string>;
  /** Series created at 0 since the last scrape, with the updates they wait to apply. */
  held: Map<string, Array<() => void>>;
}

// Next compiles instrumentation, the route handlers and the scrape endpoint
// into separate bundles, and each bundle evaluates its own copy of this module.
// The scheduled sync records in one copy while Prometheus reads another, so the
// series live on globalThis: one registry per process, whichever copy loads first.
const globalMetrics = globalThis as typeof globalThis & {
  __deliveryPrometheus?: PrometheusRuntime;
};

function createRuntime(): PrometheusRuntime {
  const registry = new Registry();
  collectDefaultMetrics({ register: registry });
  return {
    version: RUNTIME_VERSION,
    registry,
    stepDuration: new Histogram({
      name: METRICS.stepDuration,
      help: 'Duration of one adapter step attempt in seconds.',
      labelNames: ['carrier', 'step', 'outcome'] as const,
      buckets: [0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 30, 60, 120],
      registers: [registry],
    }),
    stepTotal: new Counter({
      name: METRICS.stepTotal,
      help: 'Adapter step attempts by outcome, error class and reason.',
      labelNames: ['carrier', 'step', 'outcome', 'error_type', 'reason'] as const,
      registers: [registry],
    }),
    lookupTotal: new Counter({
      name: METRICS.lookupTotal,
      help: 'Carrier lookups by the step that produced the result, the step attempts it took and why the carrier was asked.',
      labelNames: ['carrier', 'final_step', 'outcome', 'attempts', 'reason', 'purpose'] as const,
      registers: [registry],
    }),
    fallbackTotal: new Counter({
      name: METRICS.fallbackTotal,
      help: 'Recovery steps run after an earlier step failed.',
      labelNames: ['carrier', 'from_step', 'to_step', 'reason'] as const,
      registers: [registry],
    }),
    recoveryTotal: new Counter({
      name: 'carrier_recovery_total',
      help: 'Completed recovery steps by their triggering failure and resulting outcome.',
      labelNames: ['carrier', 'from_step', 'to_step', 'reason', 'outcome'] as const,
      registers: [registry],
    }),
    browserNetworkBytes: new Counter({
      name: 'browser_network_bytes_total',
      help: 'Observed encrypted proxy payload bytes during browser attempts; excludes missing transport replies and is not billing usage.',
      labelNames: ['carrier', 'attempt', 'route'], registers: [registry],
    }),
    trackingProxyBytes: new Counter({
      name: 'tracking_proxy_bytes_total',
      help: 'Bytes the tracking proxy routes carried to and from each routed host, counted on every tunnel to the proxy when it closes.',
      labelNames: ['host'] as const, registers: [registry],
    }),
    browserNetworkTotal: new Counter({
      name: 'browser_network_attempt_total',
      help: 'Opt-in browser route trial outcomes by carrier and observed connection family, with the browser window a trial compares and the failure reason.',
      labelNames: ['carrier', 'attempt', 'route', 'family', 'outcome', 'history', 'partial', 'window', 'reason'] as const, registers: [registry],
    }),
    browserNetworkDuration: new Histogram({
      name: 'browser_network_attempt_duration_seconds',
      help: 'Opt-in browser route attempt time by carrier and selected route.',
      labelNames: ['carrier', 'attempt', 'route', 'outcome'] as const,
      buckets: [1, 3, 5, 10, 20, 30, 45, 60], registers: [registry],
    }),
    fedexNetworkTotal: new Counter({
      name: 'fedex_network_attempt_total',
      help: 'FedEx browser outcomes by selected network route and verified connection family.',
      labelNames: ['attempt', 'route', 'family', 'outcome', 'history'] as const, registers: [registry],
    }),
    braspressCpfLookupTotal: new Counter({
      name: 'braspress_cpf_lookup_total',
      help: 'Braspress lookups, each by the CPF typed as the number: found (a shipment), not_found, refused (not a CPF, or one Braspress refused) or failed.',
      labelNames: ['outcome'] as const, registers: [registry],
    }),
    fedexNetworkDuration: new Histogram({
      name: 'fedex_network_attempt_duration_seconds',
      help: 'FedEx browser attempt time by selected network route.',
      labelNames: ['attempt', 'route', 'outcome'] as const,
      buckets: [1, 3, 5, 10, 20, 30, 45, 60], registers: [registry],
    }),
    statusMappingTotal: new Counter({
      name: METRICS.statusMappingTotal,
      help: 'Persisted events by how their stage was decided (carrier_map, wording, none).',
      labelNames: ['carrier', 'stage_source'] as const,
      registers: [registry],
    }),
    detectionTotal: new Counter({
      name: METRICS.detectionTotal,
      help: 'Tracking-number detections served to clients, by confidence.',
      labelNames: ['result'] as const,
      registers: [registry],
    }),
    refreshTotal: new Counter({
      name: METRICS.refreshTotal,
      help: 'Parcel refreshes by configured carrier, who served them (adapter, other_adapter, provider, none) and outcome.',
      labelNames: ['carrier', 'served_by', 'outcome'] as const,
      registers: [registry],
    }),
    publicLookupTotal: new Counter({
      name: 'public_lookup_total',
      help: 'Lookups without an account by outcome (created, reused, limited_burst, limited_daily, limited_network, limited_global).',
      labelNames: ['outcome'] as const,
      registers: [registry],
    }),
    publicDetectionTotal: new Counter({
      name: 'public_detection_total',
      help: 'Detections without an account that asked carriers about a number (asked) or were refused first (limited_burst, limited_daily, limited_global).',
      labelNames: ['outcome'] as const,
      registers: [registry],
    }),
    publicParcelReadTotal: new Counter({
      name: 'public_parcel_read_total',
      help: 'Reads of a parcel link by outcome (ok, not_found, stopped).',
      labelNames: ['outcome'] as const,
      registers: [registry],
    }),
    trackAddressTotal: new Counter({
      name: 'track_address_total',
      help: 'Visits to /track/<number>, by people, assistants and robots alike.',
      registers: [registry],
    }),
    peekAiServedTotal: new Counter({
      name: 'peek_ai_served_total',
      help: 'Parcels served with a Peek AI estimate, by what it says.',
      labelNames: ['says'] as const,
      registers: [registry],
    }),
    countryLineServedTotal: new Counter({
      name: 'country_line_served_total',
      help: 'Parcels served with an end of their journey on the map that no scan names, by the end Peek added, once a day each.',
      labelNames: ['end'] as const,
      registers: [registry],
    }),
    pointAheadServedTotal: new Counter({
      name: 'pickup_point_ahead_served_total',
      help: 'Parcels served with the pickup point they are still on their way to, by carrier, once a day each.',
      labelNames: ['carrier'] as const,
      registers: [registry],
    }),
    deliveryTownServedTotal: new Counter({
      name: 'delivery_town_served_total',
      help: 'Parcels served with a delivery no scan places in the town of their last round or address, once a day each.',
      labelNames: ['from'] as const,
      registers: [registry],
    }),
    parcelMapServedTotal: new Counter({
      name: 'parcel_map_served_total',
      help: 'Parcels served that moved in the last week by what their map has to draw (town, country for countries alone, none for no map) and carrier, once a day each.',
      labelNames: ['map', 'carrier'] as const,
      registers: [registry],
    }),
    scanPlaceServedTotal: new Counter({
      name: 'scan_place_served_total',
      help: 'Scans of the last week served by where the map draws them (town, country, unread for a place it does not find, none for a scan that names none) and the carrier whose words they are, once each.',
      labelNames: ['place', 'carrier'] as const,
      registers: [registry],
    }),
    placeCountryImplausibleTotal: new Counter({
      name: 'place_country_implausible_total',
      help: 'Scans served whose words name a country the parcel could not have reached between its neighbours, by carrier.',
      labelNames: ['carrier'] as const,
      registers: [registry],
    }),
    restDeferredTotal: new Counter({
      name: 'rest_deferred_checks_total',
      help: 'Scheduled checks of a parcel whose own carrier was resting from a spell of refusals, deferred to the rest\'s end without asking the universal providers, by carrier.',
      labelNames: ['carrier'] as const,
      registers: [registry],
    }),
    rateLimitAwaitedTotal: new Counter({
      name: 'carrier_rate_limit_waits_total',
      help: 'Checks that left a parcel\'s carrier unasked for the parcel\'s own wait after that carrier\'s rate limit, by carrier and check (scheduled or asked: opened, added, refreshed).',
      labelNames: ['carrier', 'check'] as const,
      registers: [registry],
    }),
    firstRefusalTotal: new Counter({
      name: 'first_check_refusals_total',
      help: 'Parcels whose own carrier refused their first check for its rate limit (rate_limit), or whose carrier or one recognition asked failed it in passing (no_answer), or that a resting provider was not asked about (rested, the provider as carrier), and are asked about again soon after (due), and what the check that settled each gave (scans, no_scans, refused, failed, or sooner when someone asked for it first), by carrier.',
      labelNames: ['carrier', 'reason', 'outcome'] as const,
      registers: [registry],
    }),
    earlyAnswerTotal: new Counter({
      name: 'early_answers_total',
      help: 'First checks of lookups without an account that kept their carrier\'s answer for the page while they asked others, by whether a page showed it (yes, no) and what the check\'s end made of it (same, more scans, newer status, changed status, lost).',
      labelNames: ['outcome', 'shown'] as const,
      registers: [registry],
    }),
    earlyAnswerLead: new Histogram({
      name: 'early_answer_lead_seconds',
      help: 'How long before the check\'s end a page could show the carrier\'s answer, for the answers a page showed.',
      buckets: [1, 2, 5, 10, 20, 30, 45, 60, 90],
      registers: [registry],
    }),
    handoverOriginFinalTotal: new Counter({
      name: 'handover_origin_final_total',
      help: 'Checks of a handed-over parcel whose earlier carrier read it delivered or returned and its delivery carrier did not, by carrier, partner, stage and outcome (handed_back, kept).',
      labelNames: ['carrier', 'partner', 'stage', 'outcome'] as const,
      registers: [registry],
    }),
    silentPartnerAskTotal: new Counter({
      name: 'silent_partner_asks_total',
      help: 'Asks of a handed-over parcel\'s earlier carrier because its delivery carrier has shown no scan for five days, by carrier, partner and what came of them (delivered, returned, news, nothing, failed).',
      labelNames: ['carrier', 'partner', 'outcome'] as const,
      registers: [registry],
    }),
    parcelClaimTotal: new Counter({
      name: 'parcel_claim_total',
      help: 'Parcel links kept in an account by outcome (kept, already, quota, unavailable).',
      labelNames: ['outcome'] as const,
      registers: [registry],
    }),
    parcelForgottenTotal: new Counter({
      name: 'parcel_forgotten_total',
      help: 'Forgotten parcel links and one-off parcels (kind) by reason (asked, expired, stopped).',
      labelNames: ['kind', 'reason'] as const,
      registers: [registry],
    }),
    parcelShareTotal: new Counter({
      name: 'parcel_share_total',
      help: 'Changes to the sharing of a parcel (started, changed, stopped) by kind of link (lookup, account).',
      labelNames: ['kind', 'change'] as const,
      registers: [registry],
    }),
    parcelAlertSetTotal: new Counter({
      name: 'parcel_alert_set_total',
      help: 'Requests to turn on an alert for a parcel link by outcome (added, updated, full, finished, stopped, unavailable) and app (web, ios, android).',
      labelNames: ['outcome', 'app'] as const,
      registers: [registry],
    }),
    parcelAlertRemovedTotal: new Counter({
      name: 'parcel_alert_removed_total',
      help: 'Alerts of parcel links removed by reason (asked, delivered, expired, failed).',
      labelNames: ['reason'] as const,
      registers: [registry],
    }),
    parcelAlertSentTotal: new Counter({
      name: 'parcel_alert_sent_total',
      help: 'Batches of new scans handled for a parcel link alert by outcome (sent, skipped, failed, expired) and app (web, ios, android).',
      labelNames: ['outcome', 'app'] as const,
      registers: [registry],
    }),
    roundAlertSilencedTotal: new Counter({
      name: 'round_alert_silenced_total',
      help: 'Alerts not sent because their reader was told of the same delivery round, by reader (account, link) and app (web, ios, android).',
      labelNames: ['to', 'app'] as const,
      registers: [registry],
    }),
    accountPushSentTotal: new Counter({
      name: 'account_push_sent_total',
      help: 'Batches of new scans of an account\'s parcel handled for one of its browsers or phones by outcome (sent, skipped, failed, expired), app (web, ios, android) and transport (webpush, apns, fcm, unifiedpush, inbox).',
      labelNames: ['outcome', 'app', 'transport'] as const,
      registers: [registry],
    }),
    parcelFeedbackTotal: new Counter({
      name: 'parcel_feedback_total',
      help: 'What readers said of a parcel by answer (right, wrong, found_elsewhere, not_received), way in (account, link), app (web, ios, android) and outcome (stored, replaced, full, closed).',
      labelNames: ['answer', 'via', 'app', 'outcome'] as const,
      registers: [registry],
    }),
    deliveryEmailTotal: new Counter({
      name: 'delivery_email_total',
      help: 'Delivery emails by outcome (sent, failed, skipped) and reason (none when sent).',
      labelNames: ['outcome', 'reason'] as const,
      registers: [registry],
    }),
    deliveryEmailShopTotal: new Counter({
      name: 'delivery_email_shop_total',
      help: 'Delivery emails sent by stage (delivered, ready_for_pickup, last_day) and how they name the parcel\'s shop: under its name (line), in the subject and title of a parcel without one (title), not at all as the name says it (in_name), or no shop (none).',
      labelNames: ['stage', 'shop'] as const,
      registers: [registry],
    }),
    inboundEmailTotal: new Counter({
      name: 'inbound_email_total',
      help: 'Emails received at accounts\' forwarding addresses, by how each ended (ending, as inbound_email logs its outcome) and why (reason, none when the outcome says it all).',
      labelNames: ['ending', 'reason'] as const,
      registers: [registry],
    }),
    inboundEmailNextLinkTotal: new Counter({
      name: 'inbound_email_next_link_total',
      help: 'Emails whose mailing-tool links were followed on after one named a parcel, one more click each at the shop\'s mailing tool, by outcome: added (a parcel only a later link named was added) or none.',
      labelNames: ['outcome'] as const,
      registers: [registry],
    }),
    inboundEmailRedirectLinkTotal: new Counter({
      name: 'inbound_email_redirect_link_total',
      help: 'Shipping emails\' mailing-tool links worded like tracking or like viewing the order, when the email names no parcel with a sure carrier, followed one click each at the shop\'s mailing tool, by outcome: followed, or followed_order_confirmation in an email that confirms an order, whose links lead to the order\'s page.',
      labelNames: ['outcome'] as const,
      registers: [registry],
    }),
    inboundEmailAirmeeShortLinkTotal: new Counter({
      name: 'inbound_email_airmee_short_link_total',
      help: 'Airmee short links (airm.ee/<code>) in emails received at forwarding addresses, by outcome: read when the scraper\'s carriedLink reads the parcel page one opens, unread when it reads none, as Airmee changing its links\' format would make them.',
      labelNames: ['outcome'] as const,
      registers: [registry],
    }),
    inboundEmailParcelDeliveryTotal: new Counter({
      name: 'inbound_email_parcel_delivery_total',
      help: 'Emails received at forwarding addresses and read whose HTML holds schema.org ParcelDelivery data, by use: present for each, carrier when it named the carrier of a number the email left unknown, shop when it named the shop the parcels took as their name, none being written, order when it gave the order number of the email\'s note, none being written, expected_day when it gave the note the day the parcel is expected.',
      labelNames: ['use'] as const,
      registers: [registry],
    }),
    shopLinkTotal: new Counter({
      name: 'shop_link_total',
      help: 'Shop tracking-page links read (shopLinks.ts), by the platform that runs the page (parcellab, shopify, narvar, aftership, sendcloud, parcelpanel, manhattan, shipup, karla, track123, shipstation, sevensenders; redirect for a mailing tool\'s click that led to none), what brought it (via: email, assistant, hand, link, scan, lookup or shop for a text added so; web, apple or android for a link pasted in that app\'s Add; wait for a wait\'s check) and outcome: resolved, or why it named no parcel (not_found, no_tracking_yet, refused, rate_limited, unavailable, unsupported).',
      labelNames: ['platform', 'via', 'outcome'] as const,
      registers: [registry],
    }),
    accountPostcodeGivenTotal: new Counter({
      name: 'account_postcode_given_total',
      help: 'Postcodes Peek gave parcels saved without one (accountPostcode.ts), by where it came from (source: settings, the delivery postcode an account saved in Settings; parcels, one its earlier parcels were given; device, the one a guest\'s device keeps, given their lookup) and why (reason: shows_more, a carrier that shows more with it; asked, a carrier that asked for it).',
      labelNames: ['source', 'reason'] as const,
      registers: [registry],
    }),
    inboundEmailShortCodeTotal: new Counter({
      name: 'inbound_email_short_code_total',
      help: 'Emails read whose one tracking or parcel label stands before a code today\'s reading leaves unread, by the doubt ladder\'s row (0 a veto, 1 a carrier\'s own link carries it, 2 a carrier that gives such codes only beside its name anchors it, 3 a tracking label in a shipping email, 4 a shipment\'s label and one such carrier in the text, 5 nothing anchors it), outcome (added, would_check, refused) and reason (the veto, or what decided the row).',
      labelNames: ['row', 'outcome', 'reason'] as const,
      registers: [registry],
    }),
    inboundEmailDeletedNumberTotal: new Counter({
      name: 'inbound_email_deleted_number_total',
      help: 'Numbers emails named whose parcel the account\'s owner had deleted for good, not added again, by how the email ended (ending: deleted when that was all it did).',
      labelNames: ['ending'] as const,
      registers: [registry],
    }),
    shopImportSettingsTotal: new Counter({
      name: 'shop_import_settings_total',
      help: 'Import from shops: its settings served to an account or a guest it is open to (GET /api/account/shop-import, GET /api/public/shop-import), by platform (apple, android, web) and who (account, guest).',
      labelNames: ['platform', 'who'] as const,
      registers: [registry],
    }),
    shopImportAddedTotal: new Counter({
      name: 'shop_import_parcels_added_total',
      help: 'Import from shops: parcels an app added from a shop, by shop, site, who follows them (server from a link, carrier from its number, phone for one only the phone can read), platform and who added them (account, guest: a parcel link).',
      labelNames: ['shop', 'site', 'follow', 'platform', 'who'] as const,
      registers: [registry],
    }),
    shopImportReadingTotal: new Counter({
      name: 'shop_import_readings_total',
      help: 'Import from shops: what the phone read for one of its parcels (POST /api/packages/:id/shop-reading, POST /api/public/parcels/:linkId/shop-reading), by shop, site, who follows the parcel, outcome (stored, paused, carrier: refused for a parcel its carrier follows, malformed, not_found) and who (account, guest).',
      labelNames: ['shop', 'site', 'follow', 'outcome', 'who'] as const,
      registers: [registry],
    }),
    shopImportReturnTotal: new Counter({
      name: 'shop_import_returns_total',
      help: 'Import from shops: returns the shop\'s orders page told of for parcels an app added, each step once, by shop, site, step (started, back, called_off) and who (account, guest).',
      labelNames: ['shop', 'site', 'step', 'who'] as const,
      registers: [registry],
    }),
    shopImportReadTotal: new Counter({
      name: 'shop_import_reads_total',
      help: 'Import from shops: how each read of a shop\'s site ended on the phone (POST /api/account/shop-import/reads, POST /api/public/shop-import/reads), by shop, site, outcome, platform and who (account, guest).',
      labelNames: ['shop', 'site', 'outcome', 'platform', 'who'] as const,
      registers: [registry],
    }),
    shopImportReadFailureTotal: new Counter({
      name: 'shop_import_read_failures_total',
      help: 'Import from shops: why a page of a read that failed or was not understood did not come on the phone, by shop, site, reason (slow, http, network, off_site, crashed, no_page), platform and who (account, guest).',
      labelNames: ['shop', 'site', 'reason', 'platform', 'who'] as const,
      registers: [registry],
    }),
    shopImportSampleTotal: new Counter({
      name: 'shop_import_samples_total',
      help: 'Import from shops: the masked pages readers sent (POST /api/account/shop-import/samples), by shop, site, why (failed, not_understood, missing), platform and outcome (stored, full).',
      labelNames: ['shop', 'site', 'why', 'platform', 'outcome'] as const,
      registers: [registry],
    }),
    parcelOrderTotal: new Counter({
      name: 'parcel_order_total',
      help: 'Orders kept without a tracking number (kept), numbers given to them later (numbered), orders a guest kept on its device brought into the account on signing in (moved) and keeps the shop\'s number for the order answered with one kept already (matched), by where it came from: web, app, api (a script or integration with a Peek token), assistant (a tool call) or email.',
      labelNames: ['action', 'source'] as const,
      registers: [registry],
    }),
    emailDoubtfulParcelTotal: new Counter({
      name: 'email_doubtful_parcel_total',
      help: 'Parcels an email added from a doubtful code, marked to verify, by event: added (marked), confirmed (the carrier\'s first answer with scans agreed with the email), contradicted (it did not, and the parcel was deleted unshown), put_away (archived once a week passed with no scan) or reader_deleted (its owner deleted it while marked).',
      labelNames: ['event'] as const,
      registers: [registry],
    }),
    providerInputTotal: new Counter({
      name: 'provider_input_total',
      help: 'Postcodes a universal provider asks owners for: asked, or not_served (never shown: the carrier it names does not serve the owner\'s country), supplied, then each lookup made with one (history, still_required, no_history, failed).',
      labelNames: ['provider', 'step'] as const,
      registers: [registry],
    }),
    checksumRejectionTotal: new Counter({
      name: 'carrier_checksum_rejection_total',
      help: 'Parcels confirmed by a carrier that detection had left out because a detection rule\'s check digit failed, by carrier and rule id.',
      labelNames: ['carrier', 'rule'] as const,
      registers: [registry],
    }),
    typoCandidateTotal: new Counter({
      name: 'typo_candidate_total',
      help: 'Numbers that a high-confidence rule\'s check digit accepts with one digit of a doubled pair left out, by that checksum, the carrier it points to, origin (account, lookup) and first check (unanswered: it failed or found nothing; answered: it found scans all the same).',
      labelNames: ['checksum', 'carrier', 'origin', 'first_check'] as const,
      registers: [registry],
    }),
    dpdAppSessionTotal: new Counter({
      name: 'dpd_app_session_total',
      help: 'DPD app sessions taken up at start, and openings that ended opened or failed, by what began them (start, retry, refused, lookup).',
      labelNames: ['outcome', 'trigger'] as const,
      registers: [registry],
    }),
    routingSignalTotal: new Counter({
      name: 'tracking_routing_signal_total',
      help: 'Routing signals for the review queues, by signal, the parcel\'s carrier and the carrier the signal is about (uncatalogued for a name a provider gave).',
      labelNames: ['signal', 'carrier', 'subject'] as const,
      registers: [registry],
    }),
    providerLimitedTotal: new Counter({
      name: 'tracking_provider_limited_total',
      help: 'Lookups a universal provider\'s hourly allowance turned away (provider_limited), by provider: the check or the Add asked the next provider.',
      labelNames: ['provider'] as const,
      registers: [registry],
    }),
    providerRefusedTotal: new Counter({
      name: 'tracking_provider_refused_total',
      help: 'Universal providers\' answers that refused the server, by provider and reason: challenge or rate_limited (17TRACK), each slowing the provider down for six hours; blocked, a provider found refusing whatever it is asked.',
      labelNames: ['provider', 'reason'] as const,
      registers: [registry],
    }),
    syncAnomalyTotal: new Counter({
      name: 'tracking_sync_anomaly_total',
      help: 'Suspicious decisions of tracking checks, by carrier and anomaly code.',
      labelNames: ['carrier', 'anomaly'] as const,
      registers: [registry],
    }),
    healthIncidentTotal: new Counter({
      name: 'tracking_health_incident_total',
      help: 'Health incidents of refreshes, providers and direct tracking that opened (or still fail six hours on), recovered or closed unobserved, by kind and subject.',
      labelNames: ['kind', 'subject', 'state'] as const,
      registers: [registry],
    }),
    scheduledRunGaveWayTotal: new Counter({
      name: 'scheduled_sync_gave_way_total',
      help: 'Scheduled runs that stopped for a check queued ahead of them and were queued again, by whose check: account or lookup.',
      labelNames: ['to'] as const,
      registers: [registry],
    }),
    nativeVerificationTotal: new Counter({
      name: 'native_verification_total',
      help: 'App Attest and Android attestations and assertions by kind (attestation, lookup, detection, account_lookup, account_detection, account_refresh), outcome, reason code and platform (apple, android, unknown).',
      labelNames: ['kind', 'outcome', 'reason', 'platform'] as const,
      registers: [registry],
    }),
    androidAttestationTotal: new Counter({
      name: 'android_attestation_total',
      help: 'Android key registrations by what the key attestation gave (strong, basic or its failure) and what the Play Integrity token gave (strong, basic, its failure, absent or unconfigured), and the mode (log, enforce).',
      labelNames: ['key', 'play', 'mode'] as const,
      registers: [registry],
    }),
    lookupProofTotal: new Counter({
      name: 'lookup_proof_total',
      help: 'Lookups and detections without an account by the proof that let them through (app_attest, key_attestation, play_integrity, turnstile, none) or refused, and the client (agent, muse, linux_chrome, other).',
      labelNames: ['kind', 'proof', 'client'] as const,
      registers: [registry],
    }),
    automatedBrowsersRefusedTotal: new Counter({
      name: 'automated_browsers_refused_total',
      help: 'Automated browsers turned away beside the browser check, by the rule that named them (declared, webdriver, linux_screen, second_try).',
      labelNames: ['rule'] as const,
      registers: [registry],
    }),
    personalAgentDocumentTotal: new Counter({
      name: 'personal_agent_document_total',
      help: 'Reads of /.well-known/poppy.json, which leads personal agents to the MCP server, by who asks (muse, other).',
      labelNames: ['agent'] as const,
      registers: [registry],
    }),
    personalAgentSignInsTotal: new Counter({
      name: 'personal_agent_sign_ins_total',
      help: 'Steps of the sign-ins personal agents start (clients that sign their requests), by agent (muse, other): opened (the page that asks, each time it opens), allowed or declined there, connected (tokens given), refused (its signature) and unreadable (its document or keys).',
      labelNames: ['agent', 'step'] as const,
      registers: [registry],
    }),
    assistantToolCallTotal: new Counter({
      name: 'assistant_tool_calls_total',
      help: 'Assistant tool calls by assistant kind (claude, chatgpt, …), tool (an MCP tool, or api_parcels) and outcome (ok, empty, refused, invalid, scope, failed).',
      labelNames: ['assistant', 'tool', 'outcome'] as const,
      registers: [registry],
    }),
    refreshHeldTotal: new Counter({
      name: 'refresh_held_total',
      help: 'Parcels a refresh by hand left as they were, by who asked (account, link, assistant) and why (recent: checked in the last 2 minutes; daily: past the day\'s 30 checks by hand, in the last hour).',
      labelNames: ['via', 'reason'] as const,
      registers: [registry],
    }),
    publicLookupClients: new Gauge({
      name: 'public_lookup_clients',
      help: 'Clients (hashed addresses) that made a lookup without an account yesterday (UTC).',
      registers: [registry],
    }),
    publicLookupsPerClient: new Gauge({
      name: 'public_lookups_per_client',
      help: 'Lookups without an account per client yesterday (UTC): median, 90th percentile and maximum.',
      labelNames: ['stat'] as const,
      registers: [registry],
    }),
    publicDetectionClients: new Gauge({
      name: 'public_detection_clients',
      help: 'Clients (hashed addresses) without an account that had carriers asked about a number yesterday (UTC).',
      registers: [registry],
    }),
    publicDetectionsPerClient: new Gauge({
      name: 'public_detections_per_client',
      help: 'Numbers carriers were asked about per client without an account yesterday (UTC): median, 90th percentile and maximum.',
      labelNames: ['stat'] as const,
      registers: [registry],
    }),
    syncJobsQueued: new Gauge({
      name: 'sync_jobs_queued',
      help: 'Checks waiting for the sync worker, by whose: account, lookup, scheduled (the scheduled run) or release (a scraper release re-check). Read from the queue at each scrape, where the worker runs.',
      labelNames: ['kind'] as const,
      registers: [registry],
      collect: () => readSyncQueue(),
    }),
    syncJobsOldestWait: new Gauge({
      name: 'sync_jobs_oldest_wait_seconds',
      help: 'How long the oldest check waiting for the sync worker has waited since it was queued, by whose; 0 when none waits.',
      labelNames: ['kind'] as const,
      registers: [registry],
      collect: () => readSyncQueue(),
    }),
    scheduledSyncDue: new Gauge({
      name: 'scheduled_sync_due',
      help: 'Parcels the latest scheduled run found due when it started, by whose: account, lookup, or unfollowed lookup.',
      labelNames: ['kind'] as const,
      registers: [registry],
      collect: () => dropStaleBacklog(),
    }),
    scheduledSyncOverdue: new Gauge({
      name: 'scheduled_sync_overdue_seconds',
      help: 'How long the longest-waiting parcel the latest scheduled run found due had been due, to the minute, by whose: account, lookup, or unfollowed lookup; 0 when none was, no value at the first run since a server\'s start that could list them. Those a carrier\'s limits held back count in scheduled_sync_held_overdue_seconds.',
      labelNames: ['kind'] as const,
      registers: [registry],
      collect: () => dropStaleBacklog(),
    }),
    scheduledSyncHeldOverdue: new Gauge({
      name: 'scheduled_sync_held_overdue_seconds',
      help: 'How long the longest-waiting due parcel, an account\'s or a followed lookup, that its carrier\'s limits held back had been due at the latest scheduled run, to the minute, by carrier; no value when none was.',
      labelNames: ['carrier'] as const,
      registers: [registry],
      collect: () => dropStaleBacklog(),
    }),
    providerHourlyLimit: new Gauge({
      name: 'tracking_provider_hourly_limit',
      help: 'The hourly limit the latest lease of each universal provider stated, its slowdown after a refusal included (providerPolicy.ts), by provider.',
      labelNames: ['provider'] as const,
      registers: [registry],
    }),
    scheduledChecksStopped: new Gauge({
      name: 'scheduled_checks_stopped',
      help: 'Parcels the latest scheduled run listed and no longer checks, by whose: account or lookup. Their carrier wrote their delivery in advance for a day over 30 days ago and no real scan came since.',
      labelNames: ['kind'] as const,
      registers: [registry],
      collect: () => dropStaleBacklog(),
    }),
    backlogReadAt: new Map(),
    syncQueue: { read: null, reading: null },
    scraped: new Set(),
    held: new Map(),
  };
}

const runtime = globalMetrics.__deliveryPrometheus?.version === RUNTIME_VERSION
  ? globalMetrics.__deliveryPrometheus
  : globalMetrics.__deliveryPrometheus = createRuntime();

export const registry = runtime.registry;

/**
 * Every deploy restarts the counters, and a series whose first scrape already
 * shows 1 gives `increase()` nothing to count from, so an error seen once per
 * container never reached a dashboard. A new series is created at 0 and its
 * updates wait until a scrape has shown it; later updates apply at once.
 */
function afterFirstScrape(key: string, create: () => void, update: () => void): void {
  const held = runtime.held.get(key);
  if (held) held.push(update);
  else if (runtime.scraped.has(key)) update();
  else {
    create();
    runtime.held.set(key, [update]);
  }
}

function count<L extends string>(counter: Counter<L>, name: string, labels: LabelValues<L>, value = 1): void {
  afterFirstScrape(name + JSON.stringify(labels), () => counter.inc(labels, 0), () => counter.inc(labels, value));
}

/**
 * A step's outcome as the telemetry names it: the scraper's error kind, except
 * that a provider with no history for a number yet, or a carrier's tracking
 * that does not know the item, has answered (`no_history`), and so has one that
 * places the parcel with its group's unit abroad (`handed_off`), so they are
 * told apart from the indeterminate failures their kind files them under, as
 * routing and health do. So has a carrier whose answer gave its status alone,
 * which the check set aside (`summary_only`), and one that wants the phone's last
 * digits before it says anything (`input_required`).
 */
export function stepOutcome(outcome: StepOutcome, error: unknown): string {
  if (outcome !== 'indeterminate') return outcome;
  let current = error;
  for (let depth = 0; current instanceof Error && depth < 8; depth++, current = current.cause) {
    if (current instanceof CarrierError) {
      if (summaryOnlyAnswer(current)) return SUMMARY_ONLY;
      if (current instanceof NoHistoryError || UNKNOWN_ITEM_REASONS.has(current.reason ?? '')) return 'no_history';
      if (current.reason === PHONE_REASON) return 'input_required';
      return HANDED_OFF_REASONS.has(current.reason ?? '') ? 'handed_off' : outcome;
    }
  }
  return outcome;
}

/**
 * A step's outcome on the carrier counters: `paced` for a lookup our own pacing refused before any request (Correios's
 * seven reads in ten minutes), which asked the carrier nothing, so the panels of what carriers refused leave it out and
 * `rate_limited` is the carrier's own refusal; otherwise as `stepOutcome` names it.
 */
function counterOutcome(outcome: StepOutcome, error: unknown): string {
  return outcome === 'rate_limited' && selfPacedRefusal(error) ? 'paced' : stepOutcome(outcome, error);
}

/** The selected route, never relabelled: an unknown value is counted as `other`, not as another route. */
function networkRoute(route: StepRecord['networkRoute'] | string): 'default' | 'datacenter' | 'residential' | 'other' {
  return route === 'default' || route === 'datacenter' || route === 'residential' ? route : 'other';
}

/** A Braspress lookup's outcome, which its adapter only makes by a CPF: found, not_found, refused (its own check), or failed. */
function braspressOutcome(outcome: StepOutcome): 'found' | 'not_found' | 'refused' | 'failed' {
  return outcome === 'ok' ? 'found' : outcome === 'not_found' ? 'not_found' : outcome === 'invalid_input' ? 'refused' : 'failed';
}

export const prometheusStepRecorder: StepRecorder = {
  step(record: StepRecord & { networkBytes?: number; browserWindow?: 'headed' | 'headless' }) {
    const timing = { carrier: record.carrier, step: record.step, outcome: counterOutcome(record.outcome, record.error) };
    afterFirstScrape(METRICS.stepDuration + JSON.stringify(timing), () => runtime.stepDuration.zero(timing),
      () => runtime.stepDuration.observe(timing, record.durationMs / 1000));
    count(runtime.stepTotal, METRICS.stepTotal, { ...timing, error_type: record.errorType ?? 'none',
      reason: carrierErrorReason(record.error) ?? 'none' });
    if (record.networkRoute && (record.networkAttempt === 'initial' || record.networkAttempt === 'retry')) {
      const labels = { carrier: record.carrier, attempt: record.networkAttempt,
        route: networkRoute(record.networkRoute),
        outcome: timing.outcome };
      if (typeof record.networkBytes === 'number' && Number.isSafeInteger(record.networkBytes) && record.networkBytes >= 0) {
        count(runtime.browserNetworkBytes, 'browser_network_bytes_total', { carrier: record.carrier, attempt: record.networkAttempt, route: labels.route }, record.networkBytes);
      }
      const family = record.networkFamily === 'IPv6' ? 'ipv6' : record.networkFamily === 'IPv4' ? 'ipv4' : 'unknown';
      count(runtime.browserNetworkTotal, 'browser_network_attempt_total', { ...labels, family, partial: timing.outcome === 'ok' && record.historyPartial === true ? 'yes' : 'no',
        history: timing.outcome === 'ok' && record.historyAvailable === true ? 'yes' : 'no',
        window: record.browserWindow === 'headed' || record.browserWindow === 'headless' ? record.browserWindow : 'none',
        reason: carrierErrorReason(record.error) ?? 'none' });
      afterFirstScrape('browser_network_attempt_duration_seconds' + JSON.stringify(labels),
        () => runtime.browserNetworkDuration.zero(labels), () => runtime.browserNetworkDuration.observe(labels, record.durationMs / 1000));
    }
    if (record.carrier === 'fedex' && record.step === 'trawl' && record.networkRoute) {
      const labels = {
        attempt: record.fallbackFrom === 'trawl' ? 'retry' : 'initial',
        route: networkRoute(record.networkRoute),
        outcome: timing.outcome,
      };
      const family = record.networkFamily === 'IPv6' ? 'ipv6' : record.networkFamily === 'IPv4' ? 'ipv4' : 'unknown';
      count(runtime.fedexNetworkTotal, 'fedex_network_attempt_total', { ...labels, family,
        history: timing.outcome === 'ok' && record.historyAvailable === true ? 'yes' : 'no' });
      afterFirstScrape('fedex_network_attempt_duration_seconds' + JSON.stringify(labels),
        () => runtime.fedexNetworkDuration.zero(labels), () => runtime.fedexNetworkDuration.observe(labels, record.durationMs / 1000));
    }
    if (record.fallbackFrom) {
      const recovery = {
        carrier: record.carrier, from_step: record.fallbackFrom, to_step: record.step,
        reason: record.fallbackReason ? counterOutcome(record.fallbackReason, record.fallbackError) : 'error',
      };
      count(runtime.fallbackTotal, METRICS.fallbackTotal, recovery);
      count(runtime.recoveryTotal, 'carrier_recovery_total', { ...recovery, outcome: timing.outcome });
    }
  },
  lookup(record: LookupRecord) {
    if (record.carrier === 'braspress') count(runtime.braspressCpfLookupTotal, 'braspress_cpf_lookup_total', { outcome: braspressOutcome(record.outcome) });
    count(runtime.lookupTotal, METRICS.lookupTotal, {
      carrier: record.carrier, final_step: record.finalStep ?? 'none', outcome: counterOutcome(record.outcome, record.error),
      attempts: String(Math.min(Math.max(Math.trunc(record.attempts) || 0, 0), 9)),
      reason: carrierErrorReason(record.error) ?? 'none',
      purpose: (record as PurposedLookup).purpose ?? lookupPurposes.getStore() ?? 'tracking',
    });
  },
};

/**
 * Why a carrier was asked: `recognition` when the question was whether it knows a number filed under another carrier
 * or none (the Add sheet's and a check's recognition, by HTTP or in a browser, and the universal providers its
 * preflight asks before a carrier is filed), `tracking` for every other lookup. A carrier's `not_found` then counts the
 * parcels filed under it apart from the numbers it was only asked about.
 */
export type LookupPurpose = 'tracking' | 'recognition';
/** A lookup that a check delivers after the call that asked it has ended carries its purpose on the record. */
export type PurposedLookup = LookupRecord & { purpose?: LookupPurpose };
// One store per process: Next compiles the API and instrumentation worker into different module instances.
const purposeKey = Symbol.for('peek.lookupPurpose');
const purposeScope = globalThis as typeof globalThis & { [purposeKey]?: AsyncLocalStorage<LookupPurpose> };
const lookupPurposes = purposeScope[purposeKey] ??= new AsyncLocalStorage<LookupPurpose>();

/** Runs the operation with its carrier lookups counted under `purpose`. */
export function withLookupPurpose<T>(purpose: LookupPurpose, operation: () => T): T {
  return lookupPurposes.run(purpose, operation);
}

/** Why the lookup running here was asked, when something said so. */
export function currentLookupPurpose(): LookupPurpose | undefined {
  return lookupPurposes.getStore();
}

export type RefreshSource = 'adapter' | 'other_adapter' | 'provider' | 'none';

/** Who produced a refresh: the router reports every universal provider as the source `unknown`. */
export function refreshSource(carrier: string, source: string | null | undefined): RefreshSource {
  if (!source) return 'none';
  if (source === 'unknown') return 'provider';
  return source === carrier ? 'adapter' : 'other_adapter';
}

/** Called once per finished sync attempt; carrier ids and outcome names only. */
export function recordRefresh(carrier: string, source: string | null | undefined, outcome: string): void {
  count(runtime.refreshTotal, METRICS.refreshTotal, { carrier, served_by: refreshSource(carrier, source), outcome });
}

/** Called by the sync for every persisted event; the source family keeps cardinality small. */
export function recordStatusMapping(carrier: string, stageSource: string): void {
  const family = stageSource === 'carrier_map' || stageSource === 'none' ? stageSource
    : stageSource.startsWith('wording:') ? 'wording' : 'other';
  count(runtime.statusMappingTotal, METRICS.statusMappingTotal, { carrier, stage_source: family });
}

export function recordDetection(result: 'high' | 'low' | 'none'): void {
  count(runtime.detectionTotal, METRICS.detectionTotal, { result });
}

export type PublicLookupOutcome = 'created' | 'reused' | 'limited_burst' | 'limited_daily' | 'limited_network' | 'limited_global';

export function recordPublicLookup(outcome: PublicLookupOutcome): void {
  count(runtime.publicLookupTotal, 'public_lookup_total', { outcome });
}

/** A detection without an account that had carriers asked about its number, or was refused before they were. */
export function recordPublicDetection(outcome: 'asked' | 'limited_burst' | 'limited_daily' | 'limited_global'): void {
  count(runtime.publicDetectionTotal, 'public_detection_total', { outcome });
}

export type NativeVerificationKind = 'attestation' | 'lookup' | 'detection' | 'account_lookup' | 'account_detection' | 'account_refresh';

/**
 * An App Attest or Android attestation check: an attestation `verified` or
 * `rejected`, an assertion of a lookup without an account `verified`,
 * `rejected`, `limited` by the device's allowance or `ignored` (an Android key
 * while Android attestation only logs), and one of a signed-in request
 * `verified`, `invalid` or `missing`. `reason` is a short code, `none` when
 * there is nothing to explain, and an Android key's verdict (`strong`, `basic`)
 * when it is verified, limited or ignored; `platform` is the key's, or the
 * user-agent's before a key is read.
 */
export function recordNativeVerification(
  kind: NativeVerificationKind,
  outcome: 'verified' | 'rejected' | 'limited' | 'ignored' | 'invalid' | 'missing',
  reason: string,
  platform: 'apple' | 'android' | 'unknown',
): void {
  count(runtime.nativeVerificationTotal, 'native_verification_total', { kind, outcome, reason, platform });
}

/** An Android key's registration: each check's verdict or failure, and the mode it was registered in. */
export function recordAndroidAttestation(key: string, play: string, mode: 'log' | 'enforce'): void {
  count(runtime.androidAttestationTotal, 'android_attestation_total', { key, play, mode });
}

export type LookupProof = 'app_attest' | 'key_attestation' | 'play_integrity' | 'turnstile' | 'none' | 'refused';

/** Who a lookup without an account came from, as far as counts go (`lookupClient`). */
export type LookupClient = 'agent' | 'muse' | 'linux_chrome' | 'other';

/** What let a lookup or detection without an account through, or that it was refused, and who it came from. */
export function recordLookupProof(kind: 'lookup' | 'detection', proof: LookupProof, client: LookupClient = 'other'): void {
  count(runtime.lookupProofTotal, 'lookup_proof_total', { kind, proof, client });
}

/** An automated browser turned away, a proof refused or a lookup, by the rule that named it (`automatedBrowsers`). */
export function recordAutomatedRefusal(rule: string): void {
  count(runtime.automatedBrowsersRefusedTotal, 'automated_browsers_refused_total', { rule });
}

/** A read of the document personal agents look for: by Meta's Muse, or by anyone else. */
export function recordPersonalAgentDocument(agent: 'muse' | 'other'): void {
  count(runtime.personalAgentDocumentTotal, 'personal_agent_document_total', { agent });
}

export type PersonalAgentStep = 'opened' | 'allowed' | 'declined' | 'connected' | 'refused' | 'unreadable';

/** A step of a sign-in a personal agent started (`countPersonalAgent`): never whose. */
export function recordPersonalAgentSignIn(agent: 'muse' | 'other', step: PersonalAgentStep): void {
  count(runtime.personalAgentSignInsTotal, 'personal_agent_sign_ins_total', { agent, step });
}

export function recordPublicParcelRead(outcome: 'ok' | 'not_found' | 'stopped'): void {
  count(runtime.publicParcelReadTotal, 'public_parcel_read_total', { outcome });
}

/** A visit to `/track/<number>`, whoever makes it: never its number. */
export function recordTrackAddress(): void {
  count<string>(runtime.trackAddressTotal, 'track_address_total', {});
}

/** A parcel served with Peek AI's estimate. */
export function recordPeekAiServed(says: string): void {
  count(runtime.peekAiServedTotal, 'peek_ai_served_total', { says });
}

/** A parcel served with an end of its journey no scan names (countryLine.ts): its `start` in China, its `end` at the destination, or `both`. */
export function recordCountryLineServed(end: 'start' | 'end' | 'both'): void {
  count(runtime.countryLineServedTotal, 'country_line_served_total', { end });
}

/** A parcel served with the pickup point it is still on its way to (pointAhead.ts). */
export function recordPointAheadServed(carrier: string): void {
  count(runtime.pointAheadServedTotal, 'pickup_point_ahead_served_total', { carrier });
}

/** A parcel served with a delivery no scan places in a town (deliveryTown.ts), by where the town is from: its last `round`, or its `address`. */
export function recordDeliveryTownServed(from: 'round' | 'address'): void {
  count(runtime.deliveryTownServedTotal, 'delivery_town_served_total', { from });
}

/** A parcel that moved in the last week, served with a map that has a town, only countries, or nothing to draw (placesServed.ts). */
export function recordParcelMapServed(map: 'town' | 'country' | 'none', carrier: string): void {
  count(runtime.parcelMapServedTotal, 'parcel_map_served_total', { map, carrier });
}

/** A scan of the last week as it is served: placed, naming a place that isn't found (`unread`), or naming none (placesServed.ts). */
export function recordScanPlaceServed(place: 'town' | 'country' | 'unread' | 'none', carrier: string): void {
  count(runtime.scanPlaceServedTotal, 'scan_place_served_total', { place, carrier });
}

/** A served scan whose words name a country the parcel could not have reached (`trackingLocationCountries`' implausible). */
export function recordPlaceCountryImplausible(carrier: string): void {
  count(runtime.placeCountryImplausibleTotal, 'place_country_implausible_total', { carrier });
}

/** A scheduled check deferred to the end of its carrier's rest, with no universal provider asked (carrierRests.ts). */
export function recordRestDeferred(carrier: string): void {
  count(runtime.restDeferredTotal, 'rest_deferred_checks_total', { carrier });
}

/**
 * A check that left a carrier unasked for the parcel's own wait after the carrier's rate limit (`rate_limit_awaited`):
 * `scheduled`, or `asked` for one someone asked for (opened, added, refreshed).
 */
export function recordRateLimitAwaited(carrier: string, scheduled: boolean): void {
  count(runtime.rateLimitAwaitedTotal, 'carrier_rate_limit_waits_total', { carrier, check: scheduled ? 'scheduled' : 'asked' });
}

/**
 * A parcel's own carrier refused its first check for its rate limit (`rate_limit`) or failed in passing (`no_answer`), as
 * one recognition asked did, or a provider, given as the carrier, was resting then (`rested`), nothing else having the
 * parcel (`first_refused` in trackingRouting.ts): `due` when the first check that asks it again is set, then what the
 * check that settled it gave: `scans`, `no_scans`, `refused` for a rate limit, `failed` for another failure or
 * a provider that still could not be asked, or `sooner` for one someone asked for before the schedule's.
 */
export function recordFirstRefusal(carrier: string, reason: 'rate_limit' | 'no_answer' | 'rested',
  outcome: 'due' | 'scans' | 'no_scans' | 'refused' | 'failed' | 'sooner'): void {
  count(runtime.firstRefusalTotal, 'first_check_refusals_total', { carrier, reason, outcome });
}

/**
 * A lookup's first check ended after its carrier's answer was kept for the page (earlyAnswer.ts): what the end made of
 * it, whether a page in sight showed it, and how long before the end.
 */
export function recordEarlyAnswer(outcome: EarlyOutcome, shown: boolean, seconds: number): void {
  count(runtime.earlyAnswerTotal, 'early_answers_total', { outcome, shown: shown ? 'yes' : 'no' });
  if (shown) runtime.earlyAnswerLead.observe(seconds);
}

/**
 * A handed-over parcel's earlier carrier read it delivered or returned and its delivery carrier did not: `handed_back`
 * when the delivery carrier holds no row of the parcel and the earlier carrier answers for it again, `kept` when it
 * holds rows and the handover stays.
 */
export function recordHandoverOriginFinal(carrier: string, partner: string, stage: string, outcome: 'handed_back' | 'kept'): void {
  count(runtime.handoverOriginFinalTotal, 'handover_origin_final_total', { carrier, partner, stage, outcome });
}

/**
 * A handed-over parcel's earlier carrier asked because its delivery carrier has shown no scan for five days
 * (trackingSync.ts): it told a delivery, a return or another scan later than all the parcel holds (`news`), nothing
 * later, or did not answer.
 */
export function recordSilentPartnerAsk(carrier: string, partner: string, outcome: 'delivered' | 'returned' | 'news' | 'nothing' | 'failed'): void {
  count(runtime.silentPartnerAskTotal, 'silent_partner_asks_total', { carrier, partner, outcome });
}

/**
 * One assistant tool call: an MCP tool, or `GET /api/parcels` (`api_parcels`), by the kind of assistant (family.ts).
 * `empty` is a list or a search that found nothing, `refused` the tool's own refusal (no such parcel, an unknown
 * carrier…), `invalid` arguments the tool's schema doesn't take, `scope` a call outside the token's scopes, `failed` an
 * error.
 */
export function recordAssistantToolCall(assistant: string, tool: string, outcome: 'ok' | 'empty' | 'refused' | 'invalid' | 'scope' | 'failed'): void {
  count(runtime.assistantToolCallTotal, 'assistant_tool_calls_total', { assistant, tool, outcome });
}

/**
 * A parcel a refresh by hand left as it was (refreshHold): from the account's apps, a lookup's link or an assistant's
 * check_parcel, because it was checked in the last 2 minutes (`recent`) or, past the day's checks by hand, the last hour
 * (`daily`).
 */
export function recordRefreshHeld(via: 'account' | 'link' | 'assistant', reason: 'recent' | 'daily'): void {
  count(runtime.refreshHeldTotal, 'refresh_held_total', { via, reason });
}

export function recordParcelClaim(outcome: 'kept' | 'already' | 'quota' | 'unavailable'): void {
  count(runtime.parcelClaimTotal, 'parcel_claim_total', { outcome });
}

/**
 * Links and one-off parcels forgotten on request (`asked`) or past their
 * forget date (`expired`), and links from accounts purged 30 days after their
 * sharing was stopped (`stopped`).
 */
export function recordParcelsForgotten(reason: 'asked' | 'expired' | 'stopped', forgotten: { links: number; packages: number }): void {
  for (const [kind, total] of [['link', forgotten.links], ['package', forgotten.packages]] as const) {
    if (total > 0) afterFirstScrape(`parcel_forgotten_total${JSON.stringify({ kind, reason })}`,
      () => runtime.parcelForgottenTotal.inc({ kind, reason }, 0),
      () => runtime.parcelForgottenTotal.inc({ kind, reason }, total));
  }
}

/** A parcel's sharing started, changed what it shows, or stopped, through a lookup's link or an account's. */
export function recordParcelShare(kind: 'lookup' | 'account', change: 'started' | 'changed' | 'stopped'): void {
  count(runtime.parcelShareTotal, 'parcel_share_total', { kind, change });
}

export type ParcelAlertOutcome = 'added' | 'updated' | 'full' | 'finished' | 'stopped' | 'unavailable';

/** Which app an alert for a parcel link notifies in: the browser's, the iPhone app or the Android app. */
export type ParcelAlertApp = 'web' | 'ios' | 'android';

export function recordParcelAlertSet(outcome: ParcelAlertOutcome, app: ParcelAlertApp): void {
  count(runtime.parcelAlertSetTotal, 'parcel_alert_set_total', { outcome, app });
}

/** A reader's answer about a parcel, or an assistant's report (app `assistant`): kept, kept in place of its first words, or refused. */
export function recordParcelFeedback(
  answer: 'right' | 'wrong' | 'found_elsewhere' | 'not_received',
  via: 'account' | 'link',
  app: 'web' | 'ios' | 'android' | 'assistant',
  outcome: 'stored' | 'replaced' | 'full' | 'closed',
): void {
  count(runtime.parcelFeedbackTotal, 'parcel_feedback_total', { answer, via, app, outcome });
}

/**
 * Alerts removed because their browser asked, the journey ended (`delivered`),
 * the push service said the subscription is gone (`expired`) or sends kept
 * failing.
 */
export function recordParcelAlertRemoved(reason: 'asked' | 'delivered' | 'expired' | 'failed', total = 1): void {
  if (total > 0) afterFirstScrape(`parcel_alert_removed_total${JSON.stringify({ reason })}`,
    () => runtime.parcelAlertRemovedTotal.inc({ reason }, 0),
    () => runtime.parcelAlertRemovedTotal.inc({ reason }, total));
}

/** One batch of new scans for one alert: announced, passed over, failed, or sent to a subscription that is gone. */
export function recordParcelAlertSent(outcome: 'sent' | 'skipped' | 'failed' | 'expired', app: ParcelAlertApp): void {
  count(runtime.parcelAlertSentTotal, 'parcel_alert_sent_total', { outcome, app });
}

/** An alert only the round its reader was told of keeps silent (`roundTold` in push.ts), skipped like any other batch. */
export function recordRoundAlertSilenced(to: 'account' | 'link', app: ParcelAlertApp): void {
  count(runtime.roundAlertSilencedTotal, 'round_alert_silenced_total', { to, app });
}

/** How a batch reaches a browser or phone: Web Push, or a native transport (Android's inbox is read by the app itself). */
export type AccountPushTransport = 'webpush' | 'apns' | 'fcm' | 'unifiedpush' | 'inbox';

/** One batch of an account's new scans for one of its browsers or phones, as for a link's alert, by the transport it went by. */
export function recordAccountPushSent(outcome: 'sent' | 'skipped' | 'failed' | 'expired', transport: AccountPushTransport): void {
  const app: ParcelAlertApp = transport === 'webpush' ? 'web' : transport === 'apns' ? 'ios' : 'android';
  count(runtime.accountPushSentTotal, 'account_push_sent_total', { outcome, app, transport });
}

/**
 * Why a delivery email was not sent. Skipped, for good: the account has no
 * confirmed address (`no_address`) or one of Apple's relay addresses the sender
 * is not registered for (`relay_address`), the parcel left the account
 * (`parcel_gone`) or no longer waits until the day a reminder is about
 * (`no_last_day`), or the account's or everyone's daily allowance was used up
 * (`account_cap`, `service_cap`). Failed, and tried again: the Auth server or
 * the database did not answer (`account`, `parcel`), the email could not be
 * written (`content`), the mail server did not take it (`smtp`), or the run was
 * stopped first (`interrupted`).
 */
export type DeliveryEmailReason =
  | 'no_address' | 'relay_address' | 'parcel_gone' | 'no_last_day' | 'account_cap' | 'service_cap'
  | 'account' | 'parcel' | 'content' | 'smtp' | 'interrupted';

/** A delivery email sent, by its stage and how it names the parcel's shop (email/types.ts DeliveryEmailShop). */
export function recordDeliveryEmailShop(stage: EmailStage, shop: 'line' | 'title' | 'in_name' | 'none'): void {
  count(runtime.deliveryEmailShopTotal, 'delivery_email_shop_total', { stage, shop });
}

/** Delivery emails by how they ended; `none` is the reason of a sent one. */
export function recordDeliveryEmail(
  outcome: 'sent' | 'failed' | 'skipped',
  reason: DeliveryEmailReason | 'none',
  total = 1,
): void {
  if (total > 0) afterFirstScrape(`delivery_email_total${JSON.stringify({ outcome, reason })}`,
    () => runtime.deliveryEmailTotal.inc({ outcome, reason }, 0),
    () => runtime.deliveryEmailTotal.inc({ outcome, reason }, total));
}

/**
 * An email received at an account's forwarding address, by how it ended (inboundEmail/receive.ts): a parcel added
 * (`added`), the parcel limit or an allowance (`full`, `limited`), a followed parcel named or already followed
 * (`named`, `known`), the shop still to ship (`waiting`), a delivery told of (`delivered`), nothing read (`none`),
 * left unread (`ignored`), a mail service's request to confirm forwarding (`confirmation`: `gmail`, `icloud`, or
 * `icloud_unread` when no code was found in it), its notice that it now forwards (`forwarding`), or no account to take
 * it (`dropped`), with the reason the log line gives, `none` without one. Never the address, the sender or the account.
 */
export function recordInboundEmail(ending: string, reason = 'none'): void {
  afterFirstScrape(`inbound_email_total${JSON.stringify({ ending, reason })}`,
    () => runtime.inboundEmailTotal.inc({ ending, reason }, 0),
    () => runtime.inboundEmailTotal.inc({ ending, reason }));
}

/**
 * An email whose mailing-tool redirects were followed on after one named a parcel (shopLinks.ts), as an email with two
 * parcels links each: `added` when a parcel only a later link named was added, `none` when the later links added none.
 */
export function recordInboundEmailNextLink(outcome: 'added' | 'none'): void {
  count(runtime.inboundEmailNextLinkTotal, 'inbound_email_next_link_total', { outcome });
}

/**
 * An email's mailing-tool links worded like tracking or like viewing the order, when it names no parcel with a sure
 * carrier (parcelsFromText.ts), followed one click each at the shop's mailing tool: `followed_order_confirmation` in
 * an email that confirms an order.
 */
export function recordInboundEmailRedirectLinks(outcome: 'followed' | 'followed_order_confirmation', links: number): void {
  count(runtime.inboundEmailRedirectLinkTotal, 'inbound_email_redirect_link_total', { outcome }, links);
}

/** What an email's ParcelDelivery data (parcelDelivery.ts) was used for: `present` for each email read that holds it. */
export type InboundEmailParcelDeliveryUse = 'present' | 'carrier' | 'shop' | 'order' | 'expected_day';

/** An email received and read whose hidden ParcelDelivery data was there, or filled something its words left empty. */
export function recordInboundEmailParcelDelivery(use: InboundEmailParcelDeliveryUse): void {
  count(runtime.inboundEmailParcelDeliveryTotal, 'inbound_email_parcel_delivery_total', { use });
}

/**
 * An Airmee short link in an email received (mail.ts): `read` when the scraper reads the parcel page it opens, `unread`
 * when it reads none. Never labelled with the link: its last characters open the delivery without the phone number.
 */
export function recordInboundEmailAirmeeShortLink(outcome: 'read' | 'unread'): void {
  count(runtime.inboundEmailAirmeeShortLinkTotal, 'inbound_email_airmee_short_link_total', { outcome });
}

/**
 * A shop tracking-page link read (shopLinks.ts), by the platform that runs the page, what brought it (`via`) and how
 * it ended: `resolved`, or why it named no parcel.
 */
export function recordShopLink(platform: string, via: string, outcome: string): void {
  count(runtime.shopLinkTotal, 'shop_link_total', { platform, via, outcome });
}

/**
 * A postcode given to a parcel saved without one: an account's from Settings or its earlier parcels, a guest's lookup the
 * one their device keeps (`device`), and why.
 */
export function recordAccountPostcodeGiven(source: 'settings' | 'parcels' | 'device', reason: 'shows_more' | 'asked' | 'pickup'): void {
  count(runtime.accountPostcodeGivenTotal, 'account_postcode_given_total', { source, reason });
}

/** An email's doubtful code, by the doubt ladder (inboundEmail/shortCodes.ts): one count for each email that holds one. */
export function recordInboundEmailShortCode({ row, outcome, reason }: { row: string; outcome: string; reason: string }): void {
  count(runtime.inboundEmailShortCodeTotal, 'inbound_email_short_code_total', { row, outcome, reason });
}

/** Numbers an email named whose parcel its reader had deleted for good, which it did not add again, by how it ended. */
export function recordInboundEmailDeletedNumbers(ending: string, numbers: number): void {
  if (Number.isSafeInteger(numbers) && numbers > 0) count(runtime.inboundEmailDeletedNumberTotal, 'inbound_email_deleted_number_total', { ending }, numbers);
}

/** Where an order without a number, or the number it is given later, came from (parcelOrders.ts). */
export type ParcelOrderSource = 'web' | 'app' | 'api' | 'assistant' | 'email' | 'shop_link';

/**
 * An order kept without a tracking number, one given its number later, one whose number the account followed already
 * (`joined`), one a guest kept on its device brought into the account on signing in (`moved`), or a keep the shop's
 * number for the order answered with one the account kept already (`matched`), by where it came from. A guest's own keeps
 * and numbers never reach the server: its analytics events count them.
 */
export function recordParcelOrder(action: 'kept' | 'numbered' | 'joined' | 'moved' | 'matched', source: ParcelOrderSource): void {
  count(runtime.parcelOrderTotal, 'parcel_order_total', { action, source });
}

/** Import from shops (shopImport): its settings served to an account or a guest it is open to. */
export function recordShopImportSettings(platform: string, who: 'account' | 'guest'): void {
  count(runtime.shopImportSettingsTotal, 'shop_import_settings_total', { platform, who });
}

/** Import from shops: a parcel an app added from one of a shop's sites (one the rules list), and who follows it. */
export function recordShopImportAdded(shop: string, site: string, follow: string, platform: string, who: 'account' | 'guest'): void {
  count(runtime.shopImportAddedTotal, 'shop_import_parcels_added_total', { shop, site, follow, platform, who });
}

/** Import from shops: a reading the phone posted for one of its parcels, and what became of it. */
export function recordShopImportReading(shop: string, site: string, follow: string, outcome: 'stored' | 'paused' | 'carrier' | 'malformed' | 'not_found',
  who: 'account' | 'guest'): void {
  count(runtime.shopImportReadingTotal, 'shop_import_readings_total', { shop, site, follow, outcome, who });
}

/** Import from shops: a step of a parcel's return to its shop, read on the shop's orders page. */
export function recordShopImportReturn(shop: string, site: string, step: 'started' | 'back' | 'called_off', who: 'account' | 'guest'): void {
  count(runtime.shopImportReturnTotal, 'shop_import_returns_total', { shop, site, step, who });
}

/** Import from shops: how a read of a shop's site ended on the phone. */
export function recordShopImportRead(shop: string, site: string, outcome: string, platform: string, who: 'account' | 'guest'): void {
  count(runtime.shopImportReadTotal, 'shop_import_reads_total', { shop, site, outcome, platform, who });
}

/** Import from shops: why a page of a read didn't come on the phone. */
export function recordShopImportReadFailure(shop: string, site: string, reason: string, platform: string, who: 'account' | 'guest'): void {
  count(runtime.shopImportReadFailureTotal, 'shop_import_read_failures_total', { shop, site, reason, platform, who });
}

/** Import from shops: a masked page a reader sent, kept or refused with the day's samples in. */
export function recordShopPageSample(shop: string, site: string, why: string, platform: string, outcome: 'stored' | 'full'): void {
  count(runtime.shopImportSampleTotal, 'shop_import_samples_total', { shop, site, why, platform, outcome });
}

/** What became of a parcel an email added from a doubtful code (toVerify.ts). */
export type EmailDoubtfulParcelEvent = 'added' | 'confirmed' | 'contradicted' | 'put_away' | 'reader_deleted';

/** A parcel an email added from a doubtful code: marked, confirmed, contradicted, put away or deleted by its owner. */
export function recordEmailDoubtfulParcel(event: EmailDoubtfulParcelEvent, parcels = 1): void {
  if (Number.isSafeInteger(parcels) && parcels > 0) count(runtime.emailDoubtfulParcelTotal, 'email_doubtful_parcel_total', { event }, parcels);
}

export type ProviderInputStep = 'asked' | 'not_served' | 'supplied' | 'history' | 'still_required' | 'no_history' | 'failed';

/**
 * What a tunnel through a tracking proxy route carried (trackingProxy.ts), by the routed host: the proxies bill by
 * the byte, and the "Peek proxy traffic high" alert reads the day's total.
 */
export function recordTrackingProxyBytes(host: string, bytes: number): void {
  if (Number.isSafeInteger(bytes) && bytes > 0) count(runtime.trackingProxyBytes, 'tracking_proxy_bytes_total', { host }, bytes);
}

/**
 * Whether relaying a provider's postcode request pays off: how often a parcel
 * starts asking its owner, how often it stays quiet instead because the carrier the
 * provider names does not serve the owner's country, how often the owner answers, and what each lookup
 * made with that postcode returned. Also a Sentry metric, so the few monthly
 * cases stay countable across deploys.
 */
export function recordProviderInput(provider: string, step: ProviderInputStep): void {
  count(runtime.providerInputTotal, 'provider_input_total', { provider, step });
  try {
    if (initObservability()) Sentry.metrics.count('tracking.provider_input', 1, { attributes: { provider, step } });
  } catch { /* Telemetry must never change a tracking result. */ }
}

/**
 * A carrier confirmed a parcel whose number one of its detection rules fits
 * but whose check digit that rule rejected, so detection did not suggest the
 * carrier. A rule that keeps counting has a check that real numbers fail.
 * Also a Sentry metric, so the rare cases stay countable across deploys, in a
 * trace of its own so it links to no parcel's events.
 */
export function recordChecksumRejection(carrier: string, rule: string): void {
  count(runtime.checksumRejectionTotal, 'carrier_checksum_rejection_total', { carrier, rule });
  try {
    if (initObservability()) {
      Sentry.startNewTrace(() => Sentry.metrics.count('tracking.checksum_rejection', 1, { attributes: { carrier, rule } }));
    }
  } catch { /* Telemetry must never change a tracking result. */ }
}

/**
 * A number of a parcel just added reads as a typed digit doubled (typoCandidate.ts), whether its
 * first check answered or not. Also a Sentry metric, so the rare cases stay countable across
 * deploys, in a trace of its own so it links to no parcel's events.
 */
export function recordTypoCandidate(checksum: string, carrier: string, origin: 'account' | 'lookup', firstCheck: 'answered' | 'unanswered'): void {
  count(runtime.typoCandidateTotal, 'typo_candidate_total', { checksum, carrier, origin, first_check: firstCheck });
  try {
    if (initObservability()) {
      Sentry.startNewTrace(() => Sentry.metrics.count('tracking.typo_candidate', 1, { attributes: { checksum, carrier, origin, first_check: firstCheck } }));
    }
  } catch { /* Telemetry must never change a tracking result. */ }
}

/** A DPD app session taken up at start, or an opening that ended, by what began it. */
export function recordDpdAppSession(outcome: string, trigger: string): void {
  count(runtime.dpdAppSessionTotal, 'dpd_app_session_total', { outcome, trigger });
}

/** A routing signal. A carrier name a provider gave is no catalog id, so it is not a label. */
export function recordRoutingSignal(signal: string, carrier: string, subject: string): void {
  count(runtime.routingSignalTotal, 'tracking_routing_signal_total', {
    signal, carrier, subject: signal === 'carrier_coverage_discovered' ? 'uncatalogued' : subject,
  });
}

/** A lookup a universal provider's hourly allowance turned away (`provider_limited`). */
export function recordProviderLimited(provider: string): void {
  count(runtime.providerLimitedTotal, 'tracking_provider_limited_total', { provider });
}

/** A universal provider's answer that refused the server (providerPolicy.ts `providerRefused`), or a block found (`blocked`). */
export function recordProviderRefused(provider: string, reason: string): void {
  count(runtime.providerRefusedTotal, 'tracking_provider_refused_total', { provider, reason });
}

/** The hourly limit a universal provider's lease stated (providerPolicy.ts `providerLimit`). */
export function recordProviderHourlyLimit(provider: string, limit: number): void {
  runtime.providerHourlyLimit.set({ provider }, limit);
}

export function recordSyncAnomaly(carrier: string, anomaly: string): void {
  count(runtime.syncAnomalyTotal, 'tracking_sync_anomaly_total', { carrier, anomaly });
}

/** A health incident's notification: `open` (opened, or failing six hours on), `recovered` or `closed` (no sample left). */
export function recordHealthIncident(kind: string, subject: string, state: string): void {
  count(runtime.healthIncidentTotal, 'tracking_health_incident_total', { kind, subject, state });
}

/** A scheduled run stopped for an account's or a lookup's check queued ahead of it. */
export function recordScheduledRunGaveWay(to: 'account' | 'lookup'): void {
  count(runtime.scheduledRunGaveWayTotal, 'scheduled_sync_gave_way_total', { to });
}
// Both series show from the start, so an hour in which no run gave way reads 0 rather than no data.
for (const to of ['account', 'lookup'] as const) runtime.scheduledRunGaveWayTotal.inc({ to }, 0);

/** Where the sync worker runs, its queue is read at each scrape. */
export function readSyncQueueWith(read: (() => Promise<SyncQueue>) | null): void {
  runtime.syncQueue.read = read;
}

/** Both queue series come from one read per scrape. A read that fails shows neither, rather than stale values. */
function readSyncQueue(): Promise<void> {
  const { read } = runtime.syncQueue;
  if (!read) return Promise.resolve();
  runtime.syncQueue.reading ??= read().then((queue) => {
    for (const [kind, { queued, oldestSeconds }] of Object.entries(queue)) {
      runtime.syncJobsQueued.set({ kind }, queued);
      runtime.syncJobsOldestWait.set({ kind }, oldestSeconds);
    }
  }, () => {
    runtime.syncJobsQueued.reset();
    runtime.syncJobsOldestWait.reset();
  }).finally(() => { runtime.syncQueue.reading = null; });
  return runtime.syncQueue.reading;
}

/** A run starts every 2 minutes: a backlog none has read for this long is no longer known. */
const BACKLOG_STALE_MS = 15 * 60_000;

function forgetBacklog(key: string): void {
  if (key.startsWith(STOPPED)) runtime.scheduledChecksStopped.remove({ kind: key.slice(STOPPED.length) });
  else if (key === HELD_BACK) runtime.scheduledSyncHeldOverdue.reset();
  else {
    runtime.scheduledSyncDue.remove({ kind: key });
    runtime.scheduledSyncOverdue.remove({ kind: key });
  }
  runtime.backlogReadAt.delete(key);
}

const STOPPED = 'stopped:';
const HELD_BACK = 'held';

/** At each scrape, a kind no scheduled run has read for 15 minutes shows no value rather than the last one. */
function dropStaleBacklog(now = Date.now()): void {
  for (const [kind, readAt] of runtime.backlogReadAt) {
    if (now - readAt >= BACKLOG_STALE_MS) forgetBacklog(kind);
  }
}

/**
 * At its start, the scheduled run's due parcels of one kind, and how long the longest-waiting of them has been due.
 * `null` when the run could not list them: the kind shows no value rather than an empty backlog. A wait of `null` is
 * unknown (measureOverdue): the kind shows none.
 */
export function recordScheduledBacklog(kind: 'account' | 'lookup' | 'unfollowed', due: number | null, overdueMs: number | null = 0): void {
  if (due === null) {
    forgetBacklog(kind);
    return;
  }
  runtime.scheduledSyncDue.set({ kind }, due);
  if (overdueMs === null) runtime.scheduledSyncOverdue.remove({ kind });
  else runtime.scheduledSyncOverdue.set({ kind }, Math.round(overdueMs / 1_000));
  runtime.backlogReadAt.set(kind, Date.now());
}

/**
 * At its start, by carrier, how long the longest-waiting of the scheduled run's due parcels that the carrier's limits
 * held back has been due (carrierLimits.ts). `null` when the run could not list the followed lookups, or was the
 * first to since the server's start: no carrier shows a value.
 */
export function recordScheduledHeldBack(overdueMs: ReadonlyMap<string, number> | null): void {
  forgetBacklog(HELD_BACK);
  if (!overdueMs?.size) return;
  for (const [carrier, ms] of overdueMs) runtime.scheduledSyncHeldOverdue.set({ carrier }, Math.round(ms / 1_000));
  runtime.backlogReadAt.set(HELD_BACK, Date.now());
}

/**
 * At its start, how many of the parcels of one kind the scheduled run listed it no longer checks, as their carrier's
 * delivery written in advance passed long ago with no real scan since (checksStopped in trackingSync.ts). `null` when the
 * run could not list them: the kind shows no value.
 */
export function recordChecksStopped(kind: 'account' | 'lookup', stopped: number | null): void {
  if (stopped === null) {
    forgetBacklog(`${STOPPED}${kind}`);
    return;
  }
  runtime.scheduledChecksStopped.set({ kind }, stopped);
  runtime.backlogReadAt.set(`${STOPPED}${kind}`, Date.now());
}

interface UsageStats { buckets: number; p50: number; p90: number; max: number }

/**
 * Yesterday's lookups per client, and the numbers per client that carriers
 * were asked about, set by the maintenance pass; a p90 at its daily allowance
 * tells that the allowance pinches.
 */
export function recordPublicLookupUsage(summary: UsageStats & { detection: UsageStats }): void {
  for (const [clients, perClient, stats] of [
    [runtime.publicLookupClients, runtime.publicLookupsPerClient, summary],
    [runtime.publicDetectionClients, runtime.publicDetectionsPerClient, summary.detection],
  ] as const) {
    clients.set(stats.buckets);
    perClient.set({ stat: 'p50' }, stats.p50);
    perClient.set({ stat: 'p90' }, stats.p90);
    perClient.set({ stat: 'max' }, stats.max);
  }
}

/** Renders the registry for Prometheus, then releases what the series it showed at 0 held back. */
export async function metricsText(): Promise<string> {
  // A series created while this reply renders may be missing from it: it waits for the next.
  const shown = [...runtime.held.keys()];
  const text = await registry.metrics();
  for (const key of shown) {
    for (const update of runtime.held.get(key) ?? []) update();
    runtime.held.delete(key);
    runtime.scraped.add(key);
  }
  return text;
}

export const metricsContentType = registry.contentType;

/** Whether the metrics endpoint is exposed; the token protects it because it names carriers and error classes. */
export function metricsToken(env: Record<string, string | undefined> = process.env): string | null {
  const token = env.METRICS_TOKEN?.trim();
  return token && token.length >= 16 ? token : null;
}
