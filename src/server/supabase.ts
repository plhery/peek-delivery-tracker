import 'server-only';

import { CARRIER_DEFINITIONS, type ObservedCoverage } from 'universal-parcel-scraper';
import type { AdapterHold, DpdSession } from 'universal-parcel-scraper/node';
import type { ApiGiftWords, ApiNativePushTransport, ApiTwinNumbers } from '../generated/apiContract';
import { ALL_NOTIFICATION_STAGES } from '../lib/notificationPresets';
import { ADVANCED_SWITCH_NAMES } from '../lib/advancedSwitchList';
import type { TrackingEvent } from '../types';
import { SCAN_EMAIL_STAGES, type DeliveredTime, type EmailStage } from './email/types';
import type { StoredAppNotice } from './appNotices';
import type { AssistantClient } from './assistants/clients';
import { assistantFamily, type AssistantFamily } from './assistants/family';
import { COLLECT_BY } from './collectBy';
import { recordProviderHourlyLimit, type SyncQueue } from './metrics';
import type { OpeningTimes } from './openingTimes';
import { captureOperationalError } from './observability';
import { SCOPES, type Scope } from './assistants/settings';
import { scanAction } from './scanAction';
import { scanSource } from './scanRepeats';
import { saysToPoint } from './roundToPoint';
import { servedTemplate } from './scanTemplates';
import type { PeekAiCallRecord, PeekAiCase, PeekAiEstimate } from './peekAi';
import { DIRECT_HISTORY, heldRows } from './providerCopies';
import { providerLimit } from './providerPolicy';
import { fitsInUrl } from './pushAddress';
import { withReviewDemo } from './reviewDemo';
import { isReturnState, type ReturnState } from './returnState';
import { keptStage } from './stageNotices';
import { ASSISTANT_NOTE_EMBED, NOTE_EMBED, withOwnerNote } from './parcelNotes';
import type { SyncReason } from './trackingAudit';
import { isRecord, type JsonObject } from './types';

const REQUEST_TIMEOUT_MS = 20_000;
/** Keeps a closing's filter list well inside a request line. */
const STATUS_OBSERVATION_KEYS_PER_REQUEST = 100;
const PACKAGE_COLUMNS = [
  'id',
  'tracking_number',
  'label',
  'carrier',
  'created_at',
  'expected_delivery',
  'last_status_text',
  'last_synced_at',
  'sync_status',
  'sync_error',
  'tracking_url',
  'dpd_postcode',
  'phone_digits',
  'carrier_data',
  'archived_at',
  // When its owner marked it as delivered, which no scan says (eventPlaces.ts serves it while no scan overtook it).
  'marked_delivered_at',
  'notifications_muted',
  'email_muted',
  'seen_at',
  // The shop it was bought from, served as `from_shop`, and for a parcel an app imported from a shop
  // (shopImport/readings.ts) its site and reading, served as `shop`.
  'shop_name',
  'shop_site',
  'shop_read_at',
  'shop_paused',
  'shop_updates',
  'shop_return',
  // The shop's order link it came from (shopWaits.ts), served as `shop_page`, and the stage the shop gives it.
  'shop_wait_id',
  'shop_stage',
  'shop_stage_at',
].join(',');
/**
 * The package shape the API returns once eventPlaces.ts has served it. A
 * scan's `point`, the carrier's own coordinates, gives its place, and its
 * provider_event_id tells Peek's own rows from the carrier's: the response
 * carries neither, nor when a scan was stored (`stored_at`), which dates the parcel's news (`news_at`), nor the time a
 * carrier re-dated it from (`retimed_from`) or the instant its provider gave it (`provider_time_iso`), which tell a row
 * stored ahead (`shownEvents`).
 * The scraper's `recipient_action`, `tie_order` and `timed_position` are served as they were stored. Peek AI reads a scan's status code
 * (`provider_code`) and when the carrier's system wrote it (`written_at`), and what a scan says of a return
 * (`return_state`) tells where one started (returnInProgress.ts): the response leaves them out too. So it does the marks
 * of a scan whose words or place only the parcel's owner reads (`private_words`, `private_place`, privateDetails.ts).
 */
const PACKAGE_EVENTS = 'tracking_events(id,package_id,stage,description,location,occurred_at,stored_at:created_at,provider_event_id,point:raw_data->point,time:raw_data->>time,local_time:raw_data->>local_time,observed:raw_data->observed_without_provider_timestamp,universal_provider:raw_data->>universal_provider,recipient_action:raw_data->>recipient_action,return_state:raw_data->>return_state,tie_order:raw_data->tie_order,timed_position:raw_data->timed_position,stage_source:raw_data->>stage_source,kept_stage:raw_data->kept_stage,retimed_from:raw_data->>retimed_from,provider_time_iso:raw_data->>provider_time_iso,provider_code:raw_data->>provider_code,written_at:raw_data->>written_at,private_words:raw_data->private_words,private_place:raw_data->private_place)';
/**
 * The stage the server keeps the parcel in, under a name of its own: it only tells the scans dated after the parcel's end
 * from its story (`withoutLateStages` in eventPlaces.ts), and the response leaves it out, as the apps read the stage from the scans.
 */
const SAVED_STAGE = 'saved_stage:current_stage';
const PACKAGE_SELECT = `${PACKAGE_COLUMNS},${SAVED_STAGE},${PACKAGE_EVENTS}`;
/**
 * What a shared Passport is worked out from (`withSharedPassports` in friends.ts): the parcel's account, its scans
 * as `PACKAGE_SELECT` reads them and the columns serving them reads (eventPlaces.ts: the number, carrier and carrier
 * data, which tell the scans shown, their places and the rows shown under others), and its owner's mark of delivery,
 * which their own Passport counts. Its name, status, postcode, archive date and the rest of what only the owner's apps
 * show are left out: a shared Passport counts none of them.
 */
const PASSPORT_PACKAGE_SELECT = `id,user_id,tracking_number,carrier,carrier_data,marked_delivered_at,${SAVED_STAGE},${PACKAGE_EVENTS}`;
/**
 * The columns the schedule reads, `one_off` among them: a lookup without an account leaves the
 * schedule once nobody has answered for its number (unseenLookup.ts).
 */
const ACTIVE_PACKAGE_SELECT = 'id,user_id,one_off,tracking_number,label,carrier,current_stage,last_status_text,tracking_url,dpd_postcode,phone_digits,created_at,last_synced_at,sync_status,sync_error,expected_delivery,carrier_data,tracking_generation,sync_revision,archived_at,shop_site';
/**
 * Where the sync loaders put each stored event's identity, instant, stage and
 * wording, so a reworded scan can update its row in place and another source's
 * copy of a stored scan is not stored again (see eventIdentity.ts). Only the
 * service client's sync loaders embed it, under this alias: no API response or
 * mapper reads it.
 */
export const STORED_EVENT_IDENTITIES = 'stored_event_identities';
const SYNC_EVENT_IDENTITIES = `${STORED_EVENT_IDENTITIES}:tracking_events(provider_event_id,occurred_at,stage,description,location,time:raw_data->>time,provider_code:raw_data->>provider_code,observed_without_provider_timestamp:raw_data->observed_without_provider_timestamp,universal_provider:raw_data->>universal_provider,local_time:raw_data->>local_time,time_zone:raw_data->>time_zone,time_zone_basis:raw_data->>time_zone_basis,time_provenance:raw_data->>time_provenance,provider_time_iso:raw_data->>provider_time_iso,retimed_from:raw_data->>retimed_from,stage_source:raw_data->>stage_source,summary_snapshot:raw_data->summary_snapshot,provider_leg:raw_data->>provider_leg,private_words:raw_data->private_words,private_place:raw_data->private_place,created_at)`;
/**
 * What the sync loaders read besides the parcel's columns: the owner's app language (a computed
 * field, migration 20261025180000), in which a carrier that words its scans in several languages
 * answers, the mark of a parcel to verify, which its first answer is checked against (firstAnswer.ts),
 * the carrier's number the phone read on a shop's page for a parcel followed from its share link, which
 * its delivery carrier is asked with (shopImport/readings.ts), and the stored event identities.
 */
const SYNC_EXTRAS = `owner_locale,verify_until,verify_context,shop_number,${SYNC_EVENT_IDENTITIES}`;

/** Where each channel records that a scan was announced, or handled without an alert. */
const SCAN_RECEIPT_TABLES = ['push_deliveries', 'native_push_deliveries', 'parcel_link_alert_deliveries'] as const;

/** The queues of parcel notifications, each with the column that names the browser, phone or link alert a row is for. */
const PUSH_QUEUES = {
  pending_push_notifications: 'subscription_id',
  pending_native_push_notifications: 'device_id',
  pending_parcel_link_alerts: 'alert_id',
} as const;

/**
 * A parcel merged into another still answers to its old id and number: the kept parcel names them as the earlier leg
 * of a linked journey (`original_*`) or as a second number of the same parcel (`merged_*`).
 */
function mergedInto(field: 'package_id' | 'tracking_number', value: string): string {
  return `(carrier_data->>original_${field}.eq.${quoted(value)},carrier_data->>merged_${field}.eq.${quoted(value)})`;
}

/** A value as a filter's list of conditions takes it. */
function quoted(value: string): string {
  return `"${value.replace(/["\\]/g, '\\$&')}"`;
}

export type SameParcelAnswer = 'merge' | 'keep_both' | 'undo' | 'dismiss';
const SAME_PARCEL_FUNCTIONS: Record<SameParcelAnswer, string> = {
  merge: 'merge_suggested_parcel', keep_both: 'keep_parcels_apart', undo: 'undo_parcel_merge', dismiss: 'dismiss_parcel_merge',
};

export class SupabaseError extends Error {
  /**
   * By name: the build's bundles each hold their own copy of this class, and
   * the routes share the process's database client, which instrumentation's
   * bundle usually builds. The errors it throws are that copy's.
   */
  static [Symbol.hasInstance](value: unknown): value is SupabaseError {
    return value instanceof Error && value.name === 'SupabaseError';
  }

  /** The call that failed, as `databaseCall` names it. */
  readonly operation?: string;

  constructor(
    message: string,
    readonly status?: number,
    readonly code?: string,
    options?: ErrorOptions & { operation?: string },
  ) {
    super(message, options);
    this.name = 'SupabaseError';
    if (options?.operation) this.operation = options.operation;
  }
}

/**
 * A database call as error reports name it: the method and the path, without its query and with
 * a segment of six characters or more holding a digit, such as a user id, read as `:id`.
 */
export function databaseCall(method: string, path: string): string {
  return `${method} ${path.split(/[?#]/, 1)[0]!.split('/')
    .map((segment) => (segment.length >= 6 && /\d/.test(segment) ? ':id' : segment)).join('/')}`;
}

/**
 * A worker no longer holds the job it works on: its lease expired, another
 * worker took it, or the job went with its parcel. The name stays "Error",
 * which error reports are grouped by.
 */
export class SyncJobLeaseLost extends Error {
  constructor() {
    super('Synchronization job lease was lost');
  }
}

/** What `claim_sync_job` writes on a job it fails because its worker stopped three times. */
export const LOST_SYNC_JOB_ERROR = 'The sync worker stopped before completing this job.';

export interface LostScheduledRun {
  id: string;
  attempts: number;
  checkIn: { checkInId: string; monitorSlug: string; startedAt: number };
}

/** Why a reader waits for a parcel's check: the apps or a link opened (`opened`), or someone refreshed (`refresh`). */
export type CheckReason = 'opened' | 'refresh';

/** A check a reader waits for, as the parcel's checking_since and checking_reason say. */
export interface UnderWay {
  since: string;
  reason: CheckReason;
  /** The check still waits its turn in the queue: no source has been asked yet. */
  queued?: true;
}

/** A check a reader waits for, of one of the account's parcels, with its sync job. */
export interface ReaderCheck extends UnderWay {
  packageId: string;
  jobId: string;
}

/** A re-check a scraper release queued that still waits (waitingReleaseChecks), with what a scheduled run chooses among them by. */
export interface WaitingReleaseCheck {
  jobId: string;
  packageId: string;
  /** Its parcel, with what says which carrier spaces its checks out. */
  parcel: JsonObject;
  /** Whether no scan of the parcel was ever read. */
  unseen: boolean;
  /** When the parcel was added, as epoch milliseconds. */
  addedAt: number;
  /** Whether a check has run on the parcel since the re-check was queued. */
  checkedSince: boolean;
}

/** The sync jobs readerCheck may read as a check a reader waits for. */
const UNDER_WAY = { state: 'in.(queued,running)', or: '(reason.eq.opened,and(reason.eq.refresh,state.eq.running))' };

/** What a parcel's row says of the check a reader waits for (contracts/openapi.json). */
export function checkingFields({ since, reason, queued }: UnderWay): JsonObject {
  return { checking_since: since, checking_reason: reason, ...queued ? { checking_queued: true } : {} };
}

/**
 * The check a reader waits for that a sync job is, or null: one an opening queued while it is queued or running, since
 * it was queued, and one a refresh queued while it runs, since it started. A refresh queues each parcel of the list,
 * which take turns, so only the one under way shows.
 */
export function readerCheck(row: JsonObject): UnderWay | null {
  if (row.reason === 'opened' && (row.state === 'queued' || row.state === 'running') && typeof row.requested_at === 'string') {
    return { since: row.requested_at, reason: 'opened', ...row.state === 'queued' ? { queued: true as const } : {} };
  }
  if (row.reason === 'refresh' && row.state === 'running' && typeof row.started_at === 'string') {
    return { since: row.started_at, reason: 'refresh' };
  }
  return null;
}

function query(
  entries: ReadonlyArray<readonly [string, string]> | Record<string, string>,
): string {
  if (Array.isArray(entries)) {
    return new URLSearchParams(
      entries.map(([key, value]) => [key, value]),
    ).toString();
  }
  return new URLSearchParams(entries as Record<string, string>).toString();
}

/**
 * What replay reads of a support case and closes it on: every check of its number counts and stamps it, and may
 * change the rest.
 */
export const SUPPORT_CASE_REVISION = ['configured_carrier', 'direct_verified_carrier', 'last_outcome', 'reasons', 'last_seen', 'seen_count'] as const;

/** A PostgREST `in` list of text values, each quoted with its quotes and backslashes escaped: a comma stays within it. */
function quotedList(values: readonly string[]): string {
  return `in.(${values.map((value) => `"${value.replace(/["\\]/g, '\\$&')}"`).join(',')})`;
}

/** The apps' languages, as they name them, in the order a notice's texts are served. */
const APP_NOTICE_LANGUAGES = ['en', 'fr', 'de', 'es', 'it', 'pl', 'pt', 'pt-br', 'ru', 'zh', 'uk'];

/** A row of `app_notices()`, or null when it is not one the apps can show. */
function storedAppNotice(row: JsonObject): StoredAppNotice | null {
  const set = isRecord(row.texts) ? row.texts : {};
  if (typeof row.id !== 'string' || Object.entries(set).some(([language, text]) => !APP_NOTICE_LANGUAGES.includes(language)
    || typeof text !== 'string' || text.trim() === '')) return null;
  const texts = APP_NOTICE_LANGUAGES.flatMap((language) => {
    const text = set[language];
    return typeof text === 'string' ? [{ language, text }] : [];
  });
  if (texts[0]?.language !== 'en') return null;
  const startsAt = Date.parse(String(row.starts_at));
  const endsAt = Date.parse(String(row.ends_at));
  const strings = (value: unknown) => Array.isArray(value) && value.every((item) => typeof item === 'string') ? value as string[] : null;
  const build = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) ? value : null;
  const platforms = strings(row.platforms);
  const versions = row.versions == null ? null : strings(row.versions);
  // Never a wider aim than the one set.
  if (!platforms || versions?.length === 0 || (row.versions != null && !versions)) return null;
  if ((row.min_build != null && build(row.min_build) === null) || (row.max_build != null && build(row.max_build) === null)) return null;
  if (!Number.isFinite(startsAt) || !Number.isFinite(endsAt)) return null;
  return {
    id: row.id,
    texts,
    button: row.button === 'update' || row.button === 'website' ? row.button : null,
    websitePath: typeof row.website_path === 'string' ? row.website_path : null,
    platforms,
    versions,
    minBuild: build(row.min_build),
    maxBuild: build(row.max_build),
    startsAt,
    endsAt,
  };
}

/** A web push row's `last_error` once the push service answered that its endpoint is gone. */
export const EXPIRED_PUSH_ENDPOINT = 'Push endpoint expired';

/** Where a link alert keeps a phone's token. */
const ALERT_TOKENS = { apns: 'apns_token', fcm: 'fcm_token', unifiedpush: 'app_token', inbox: 'app_token' } as const satisfies Record<NativePushTransport, string>;

function rows(value: unknown): JsonObject[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

/** An email's own bytes, which may be a view into a larger buffer. */
function base64(raw: Uint8Array): string {
  return Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength).toString('base64');
}

const INBOUND_MAIL_RESULTS = new Set(['added', 'known', 'named', 'delivered', 'none', 'limited', 'full', 'confirmation', 'ignored', 'waiting', 'deleted', 'forwarding']);

function inboundMailbox(value: unknown): InboundMailbox | null {
  const row = Array.isArray(value) ? value[0] : value;
  if (!isRecord(row) || typeof row.token !== 'string' || typeof row.created_at !== 'string') return null;
  const text = (field: unknown) => (typeof field === 'string' ? field : null);
  const confirmedAt = text(row.confirmation_at);
  return {
    token: row.token,
    createdAt: row.created_at,
    usedToday: Number(row.used_today ?? 0),
    lastMailAt: text(row.last_mail_at),
    lastResult: INBOUND_MAIL_RESULTS.has(String(row.last_result)) ? row.last_result as InboundMailResult : null,
    lastAdded: typeof row.last_added === 'number' ? row.last_added : null,
    recent: rows(row.recent).flatMap((entry) => (typeof entry.at === 'string' && INBOUND_MAIL_RESULTS.has(String(entry.result))
      ? [{ at: entry.at, sender: text(entry.sender) ?? '', result: entry.result as InboundMailResult, added: Number(entry.added) || 0 }]
      : [])),
    confirmation: confirmedAt
      ? {
        service: row.confirmation_service === 'icloud' ? 'icloud' : 'gmail',
        code: text(row.confirmation_code), link: text(row.confirmation_link), text: text(row.confirmation_text), receivedAt: confirmedAt,
      }
      : null,
    notify: row.notify_added !== false,
    emailNotes: row.email_notes !== false,
  };
}

function forgotten(value: unknown): { links: number; packages: number } {
  const counts = isRecord(value) ? value : {};
  return { links: Number(counts.links ?? 0), packages: Number(counts.packages ?? 0) };
}

/** A link and its whole package row, as the database returns them to the server. */
export interface StoredParcelLink { link: JsonObject; package: JsonObject }
/** One of an account's parcels, by the number and carrier it is followed under (accountParcelNumbers). */
export interface AccountParcelNumber { id: string; carrier: string; trackingNumber: string }
/**
 * Why someone waits for an open parcel (listWaitingPackages): it is on screen, or on screen only in an account's list
 * left open for hours, an alert is on, or its link or account's apps were only read lately.
 */
export type Waiting = 'on_screen' | 'left_open' | 'alert' | 'opened';

/** One use to count: against the client, its network when it has one, and everyone together. */
export interface PublicAllowanceClaim {
  bucket: string;
  limit: number;
  overall: { bucket: 'global' | 'detection'; limit: number };
  network?: { bucket: string; limit: number } | null;
}

export interface PublicAllowance {
  allowed: boolean;
  scope: 'bucket' | 'network' | 'global' | null;
  overallUsed: number;
  /** The lookups the claim's IPv6 /48 made today, this one included if it counted, where it has one. */
  networkUsed?: number;
}

/** A claim by an account: `overall` is every account's this hour, `account` the account's today. */
export interface AccountAllowance {
  allowed: boolean;
  scope: 'overall' | 'account' | null;
  overallUsed: number;
}

export interface PublicUsageStats { buckets: number; p50: number; p90: number; max: number }

function usageStats(value: unknown): PublicUsageStats {
  const stats = isRecord(value) ? value : {};
  return {
    buckets: Number(stats.buckets ?? 0),
    p50: Number(stats.p50 ?? 0),
    p90: Number(stats.p90 ?? 0),
    max: Number(stats.max ?? 0),
  };
}

/** The live link an account shares a parcel through. */
export interface ParcelShare { id: string; showNumber: boolean; gift: boolean; createdAt: string; giftWords?: ApiGiftWords }

function parcelShare(value: unknown): ParcelShare {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.created_at !== 'string') {
    throw new SupabaseError('Supabase did not return the shared link');
  }
  const words = value.gift_words;
  return {
    id: value.id, showNumber: value.show_number === true, gift: value.gift === true, createdAt: value.created_at,
    ...(isRecord(words) ? { giftWords: {
      name: typeof words.name === 'string' ? words.name : null,
      note: typeof words.note === 'string' ? words.note : null,
      from: typeof words.from === 'string' ? words.from : null,
      ...(typeof words.shop === 'string' ? { shop: words.shop } : {}),
      ...(words.early === true ? { early: true } : {}),
    } } : {}),
  };
}

/** A scan claimed for an email, delivered or ready to collect: what must be sent now. */
/** The emails a line on the day's sends counts: both kinds, or the one whose mail service has the allowance. */
export type CountedEmails = 'all' | 'delivery_emails' | 'sign_in_codes';

/** The emails sent since midnight UTC (`SupabaseServiceClient.outgoingEmailsToday`). */
export interface OutgoingEmailsToday {
  deliverySent: number;
  signInCodes: number;
  /** When the send past the line asked about went out, or null while there were no more. */
  passedAt: Date | null;
}

export interface DeliveryEmailClaim {
  /** The claim, to end it with. */
  id: string;
  packageId: string;
  userId: string;
  /** What the email tells: a scan, or the last day to collect the parcel. */
  stage: EmailStage;
  /** The account's time zone, which the scan's time is told in. */
  timezone: string;
  /** How the account's app shows a time and a distance; null until an app has sent them. */
  clock: '24' | '12' | null;
  distance: 'km' | 'mi' | null;
  /** What the scan knows of its time, as the notification queues read it. */
  deliveredTime: DeliveredTime;
}

/** The emails a claim hands out to send, and how many it passed over because an allowance was used up. */
export interface ClaimedDeliveryEmails { send: DeliveryEmailClaim[]; accountCap: number; serviceCap: number }

function claimedEmails(result: unknown): ClaimedDeliveryEmails {
  if (!isRecord(result) || !Array.isArray(result.send)) throw new SupabaseError('Supabase did not return the delivery emails');
  return {
    send: result.send.filter(isRecord).map((claim) => ({
      id: String(claim.id),
      packageId: String(claim.package_id),
      userId: String(claim.user_id),
      stage: claim.stage === 'ready_for_pickup' || claim.stage === 'last_day' ? claim.stage : 'delivered',
      timezone: typeof claim.timezone === 'string' ? claim.timezone : 'Europe/Zurich',
      clock: claim.clock === '24' || claim.clock === '12' ? claim.clock : null,
      distance: claim.distance === 'km' || claim.distance === 'mi' ? claim.distance : null,
      deliveredTime: claim.delivered_time === 'timed' || claim.delivered_time === 'date' ? claim.delivered_time : 'none',
    })),
    accountCap: Number(result.account_cap ?? 0),
    serviceCap: Number(result.service_cap ?? 0),
  };
}

/** Someone to remind of a parcel's last day to collect: its account, or a parcel link's alert (`alertId`). Times in ms. */
export interface PickupReminderReader {
  packageId: string;
  userId: string | null;
  alertId: string | null;
  /** The last day to collect, as `2026-12-28`. */
  lastDay: string;
  /** The time zone the reader's app or browser sent, or null for one that sent none. */
  timezone: string | null;
  /** When it began to follow the parcel. */
  joinedAt: number | null;
  /** When the parcel reached its pickup point. */
  readyAt: number | null;
  /** When a source was last asked, in the last day, and when an answer that counts last said that the parcel waits (`pickup_reminder_readers`). */
  askedAt: number | null;
  answeredAt: number | null;
}

/** How a claimed delivery email ended. A failed one is claimed again while it is fresh and attempts are left. */
/** The service that reaches a phone: APNs, FCM, UnifiedPush or the inbox. */
type NativePushTransport = ApiNativePushTransport;

/** Where UnifiedPush sends a phone's notices: its distributor's endpoint and the Web Push keys the app made for it. */
/** A UnifiedPush device's refusals in a row, until when its next send waits (ms), and when it last registered. */
export interface NativePushRetry { failures: number; at: number; since?: string }

/** What the server knows of a notification token's app (`app_device_builds`): its last build and the notices it got. */
export interface AppDeviceBuild {
  token: string;
  environment: string;
  locale: string;
  build: string;
  device: string | null;
  device_id: string | null;
  bug_notice_at: string | null;
  fixed_notice_at: string | null;
}

const APP_DEVICE_BUILD_FIELDS = 'token,environment,locale,build,device,device_id,bug_notice_at,fixed_notice_at';

function appDeviceBuild(row: JsonObject): AppDeviceBuild | null {
  if (typeof row.token !== 'string' || typeof row.build !== 'string') return null;
  const text = (value: unknown) => typeof value === 'string' ? value : null;
  return {
    token: row.token,
    environment: text(row.environment) ?? 'production',
    locale: text(row.locale) ?? 'en',
    build: row.build,
    device: text(row.device),
    device_id: text(row.device_id),
    bug_notice_at: text(row.bug_notice_at),
    fixed_notice_at: text(row.fixed_notice_at),
  };
}

const appDeviceBuilds = (value: unknown) => rows(value).flatMap((row) => appDeviceBuild(row) ?? []);

export interface WebPushKeys {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export type DeliveryEmailOutcome = 'sent' | 'failed' | 'skipped';

/** One of a package's newest scans, with its words and its source (`scanSource`). */
/** A stored scan as push reads it; `held`: a universal row its carrier's answer took over (`heldRows`), that carrier's scan; `parcelCarrier`: the parcel's own; `end`: the end the server keeps the parcel at, but a return held on the schedule; `toPoint`: it says its round goes to a shop or a locker (`saysToPoint`). */
export type RecentScan = Pick<TrackingEvent, 'id' | 'stage' | 'location' | 'occurredAt' | 'description' | 'tieOrder' | 'timedPosition' | 'recipientAction'>
  & { source: string; stageSource?: string; kept?: boolean; storedAt?: string; held?: boolean; returnState?: ReturnState; parcelCarrier?: string; end?: 'delivered' | 'returned'; template?: string; toPoint?: boolean };

/** A connected assistant or personal token of an account, as its owner sees it in Settings. */
export interface AssistantGrant {
  id: string;
  kind: 'oauth' | 'personal';
  name: string;
  /** Where the assistant's sign-in returned: the site that holds its tokens. */
  redirectHost: string | null;
  scopes: Scope[];
  createdAt: string;
  lastUsedAt: string | null;
}

/** What a redeemed code or refresh token issued, and for whom. */
export interface AssistantIssue {
  userId: string;
  grantId: string;
  scopes: Scope[];
}

/** Whose an access or personal token is, and what it may do. */
export interface AssistantTokenOwner extends AssistantIssue {
  kind: 'access' | 'personal';
  /** The OAuth client, or null for a personal token. */
  clientId: string | null;
  /** Seconds since the epoch; null for a personal token, which lasts until revoked. */
  expiresAt: number | null;
  /** The kind of assistant, from where the grant's sign-in returned to: what metrics and added parcels name. */
  assistant: AssistantFamily;
}

function grantedScopes(value: unknown): Scope[] {
  return Array.isArray(value) ? SCOPES.filter((scope) => value.includes(scope)) : [];
}

function isoTime(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const time = new Date(value);
  return Number.isFinite(time.getTime()) ? time.toISOString() : null;
}

function assistantGrant(value: unknown): AssistantGrant | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string') return null;
  if (value.kind !== 'oauth' && value.kind !== 'personal') return null;
  return {
    id: value.id,
    kind: value.kind,
    name: value.name,
    redirectHost: typeof value.redirect_host === 'string' ? value.redirect_host : null,
    scopes: grantedScopes(value.scopes),
    createdAt: isoTime(value.created_at) ?? new Date(0).toISOString(),
    lastUsedAt: isoTime(value.last_used_at),
  };
}

function assistantIssue(value: unknown): AssistantIssue | null {
  if (!isRecord(value) || typeof value.user_id !== 'string' || typeof value.grant_id !== 'string') return null;
  return { userId: value.user_id, grantId: value.grant_id, scopes: grantedScopes(value.scopes) };
}

/** An account's forwarding address for adding parcels by email, and what its last email did. */
export interface InboundMailbox {
  token: string;
  createdAt: string;
  /** Emails read today (UTC), counted against the daily allowance. */
  usedToday: number;
  lastMailAt: string | null;
  lastResult: InboundMailResult | null;
  lastAdded: number | null;
  /** What the last emails did, newest first, twenty at most. */
  recent: InboundMailEntry[];
  /** What a mail service sent to confirm forwarding, for the owner to finish its setup. */
  confirmation: InboundConfirmation & { receivedAt: string } | null;
  /** Whether each parcel an email adds is notified to the account's browsers and phones. */
  notify: boolean;
  /** Whether what an email says about its parcel (items, a pickup code, a return) goes on the parcel's page. */
  emailNotes: boolean;
}

/** What a mail service sent to the address to confirm that it may forward there. */
export interface InboundConfirmation {
  /** Who sent it: Gmail a code and a link, iCloud a code alone. */
  service: 'gmail' | 'icloud';
  code: string | null;
  link: string | null;
  /** iCloud's: what the email says, as text. */
  text: string | null;
}

/** Why an email was ignored, as `inbound_email` logs it: `links` for one read for its links alone. */
export type IgnoredMailReason = 'subject' | 'sender' | 'reply' | 'links';

/**
 * `waiting`: the email's shop link named no parcel yet, and the account waits for the shop (shop_waits). `deleted`: it
 * named only numbers whose parcel the account had deleted for good, and added none again (accountDeletedNumbers).
 * `forwarding`: a mail service's notice that a rule now forwards the reader's emails.
 */
export type InboundMailResult =
  'added' | 'known' | 'named' | 'delivered' | 'none' | 'limited' | 'full' | 'confirmation' | 'ignored' | 'waiting' | 'deleted' | 'forwarding';

/** One email to a forwarding address: when it came, who sent it and what it did. */
export interface InboundMailEntry {
  at: string;
  /** The shop or sender's name; empty when the email was not read. */
  sender: string;
  result: InboundMailResult;
  added: number;
}

/** Whom an email's address names, and whether its allowances let it through. */
export interface InboundMailClaim {
  allowed: boolean;
  scope: 'overall' | 'account' | null;
}

/** What the Auth server knows of an account that an email to it needs. */
export interface AuthAccount {
  email: string | null;
  emailConfirmed: boolean;
  /** The language the account last used, as its clients store it. */
  locale: string | null;
}

/** A parcel that is not the caller's answers like one that does not exist. */
function ownedPackageError(error: unknown): never {
  if (error instanceof SupabaseError && error.code === 'P0002') throw new SupabaseError('Package not found', 404, error.code, { cause: error });
  throw error;
}

export class SupabaseClient {
  readonly url: string;

  constructor(
    url: string,
    readonly apiKey: string,
    readonly accessToken = apiKey,
    readonly timeoutMs = REQUEST_TIMEOUT_MS,
  ) {
    this.url = url.replace(/\/+$/, '');
  }

  async request<T = unknown>(
    path: string,
    options: {
      method?: string;
      body?: unknown;
      prefer?: string;
      timeoutMs?: number;
      signal?: AbortSignal;
    } = {},
  ): Promise<T | null> {
    const method = options.method ?? 'GET';
    const headers = new Headers({
      Accept: 'application/json',
      apikey: this.apiKey,
      Authorization: `Bearer ${this.accessToken}`,
    });
    let body: string | undefined;
    if (options.body !== undefined) {
      body = JSON.stringify(options.body);
      headers.set('Content-Type', 'application/json');
    }
    if (options.prefer) headers.set('Prefer', options.prefer);

    let response: Response;
    let text: string;
    try {
      response = await fetch(`${this.url}${path}`, {
        method,
        headers,
        body,
        cache: 'no-store',
        redirect: 'error',
        signal: options.signal
          ? AbortSignal.any([options.signal, AbortSignal.timeout(options.timeoutMs ?? this.timeoutMs)])
          : AbortSignal.timeout(options.timeoutMs ?? this.timeoutMs),
      });
      text = await response.text();
    } catch (error) {
      // No answer, or one cut off before its end. The code tells it from a refusal.
      throw new SupabaseError('The delivery database is unreachable', undefined, 'unreachable', {
        cause: error, operation: databaseCall(method, path),
      });
    }

    let payload: unknown = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch (error) {
        if (response.ok) {
          throw new SupabaseError('The delivery database returned invalid JSON', response.status, undefined, {
            cause: error, operation: databaseCall(method, path),
          });
        }
      }
    }

    if (!response.ok) {
      const code = isRecord(payload) && typeof payload.code === 'string' ? payload.code : undefined;
      throw new SupabaseError(
        `Supabase ${method} request failed (${response.status})`,
        response.status,
        code,
        { operation: databaseCall(method, path) },
      );
    }
    return payload as T | null;
  }

  /** What a read of whole parcels selects: the API's package shape. The owner's own client adds its note. */
  protected packageSelect(): string {
    return PACKAGE_SELECT;
  }

  async listPackages(includeArchived = false): Promise<JsonObject[]> {
    const params: Array<[string, string]> = [
      ['select', this.packageSelect()],
      ['order', 'created_at.desc'],
    ];
    if (!includeArchived) params.push(['archived_at', 'is.null']);
    return rows(await this.request(`/rest/v1/packages?${query(params)}`));
  }

  async getPackage(packageId: string): Promise<JsonObject | null> {
    const params: Array<[string, string]> = [
      ['select', this.packageSelect()],
      ['id', `eq.${packageId}`],
      ['limit', '1'],
    ];
    const parcel = rows(await this.request(`/rest/v1/packages?${query(params)}`))[0];
    if (parcel) return parcel;
    return rows(await this.request(`/rest/v1/packages?${query({
      select: this.packageSelect(), or: mergedInto('package_id', packageId), limit: '1',
    })}`))[0] ?? null;
  }

  /**
   * What a parcel deleted soon after its add is logged with (`parcel_deleted_soon`), read on its own before it goes: its
   * stored stage and how it came into its account (`added_by`, with the assistant's kind), which the API's package shape
   * does not carry. Null where the row says nothing: parcels added before `added_by` was kept say nothing of it.
   */
  async deletedParcelFacts(packageId: string): Promise<{ stage: string | null; addedBy: string | null; addedByAssistant: string | null }> {
    const row = rows(await this.request(`/rest/v1/packages?${query({
      select: 'current_stage,added_by,added_by_assistant', id: `eq.${packageId}`, limit: '1',
    })}`))[0];
    const text = (value: unknown) => typeof value === 'string' ? value : null;
    return { stage: text(row?.current_stage), addedBy: text(row?.added_by), addedByAssistant: text(row?.added_by_assistant) };
  }

  async getPackageByTrackingNumber(trackingNumber: string): Promise<JsonObject | null> {
    const params: Array<[string, string]> = [
      ['select', this.packageSelect()],
      ['tracking_number', `eq.${trackingNumber}`],
      ['limit', '1'],
    ];
    const parcel = rows(await this.request(`/rest/v1/packages?${query(params)}`))[0];
    if (parcel) return parcel;
    return rows(await this.request(`/rest/v1/packages?${query({
      select: this.packageSelect(), or: mergedInto('tracking_number', trackingNumber), limit: '1',
    })}`))[0] ?? null;
  }

  async archivePackage(packageId: string): Promise<void> {
    await this.updatePackage(packageId, { archived_at: new Date().toISOString() });
  }

  async restorePackage(packageId: string): Promise<void> {
    await this.updatePackage(packageId, { archived_at: null });
  }

  /** Marks the parcel as delivered by its owner's word, or takes the mark back; the owner's own function keeps the first moment. */
  async setPackageDelivered(packageId: string, delivered: boolean): Promise<void> {
    await this.updatePackage(packageId, { marked_delivered_at: delivered ? new Date().toISOString() : null });
  }

  async deletePackage(packageId: string): Promise<boolean> {
    const deleted = rows(await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}` })}`, {
      method: 'DELETE',
      prefer: 'return=representation',
    }));
    return deleted.length === 1;
  }

  async archiveDeliveredBefore(cutoff: Date): Promise<number> {
    if (!Number.isFinite(cutoff.getTime())) throw new TypeError('Archive cutoff must be valid');
    const before = cutoff.toISOString();
    const params = query([
      ['archived_at', 'is.null'],
      // A parcel its owner marked as delivered goes as long after the mark.
      ['or', `(and(current_stage.eq.delivered,last_synced_at.lt.${before}),marked_delivered_at.lt.${before})`],
      // One going back to its shop goes as long after its return's last step (shopImport/readings.ts).
      ['or', `(shop_return.is.null,shop_return->>back_at.lt.${before},and(shop_return->>back_at.is.null,shop_return->>started_at.lt.${before}))`],
      // A one-off parcel has no list to leave: it is forgotten with its links.
      ['one_off', 'is.false'],
      // A shop's has none either: it is deleted a month after its end.
      ['api_customer_id', 'is.null'],
    ]);
    const archived = rows(await this.request(`/rest/v1/packages?${params}`, {
      method: 'PATCH',
      body: { archived_at: new Date().toISOString() },
      prefer: 'return=representation',
    }));
    return archived.length;
  }

  /** The open parcels on the list, archived ones left out: what refreshing every parcel checks. */
  async listActivePackages(): Promise<JsonObject[]> {
    return await this.activePackages(ACTIVE_PACKAGE_SELECT, [['archived_at', 'is.null']]);
  }

  /**
   * The parcels a check can still change: not delivered or returned, unless the delivery is
   * only announced, or only a provider reported it and the carrier may yet dispute it, or came lately, or the
   * return is held while the carrier's later scans carry the parcel back, or was read lately (trackingSync.ts).
   * A parcel its owner marked as delivered is left out: only a check of that parcel alone reads it again.
   */
  protected async activePackages(
    select: string,
    filters: ReadonlyArray<readonly [string, string]> = [],
  ): Promise<JsonObject[]> {
    const now = new Date().toISOString();
    return await this.everyCandidate('/rest/v1/packages', [
      ['select', select],
      ['or', `(current_stage.not.in.(delivered,returned),last_status_text.eq.TO_BE_DELIVERED,carrier_data->>unconfirmed_delivery_until.gt."${now}",carrier_data->>return_held.eq.true,`
        + `and(current_stage.eq.delivered,carrier_data->>delivery_followed_until.gt."${now}"),`
        + `and(current_stage.eq.returned,carrier_data->>return_followed_until.gt."${now}"))`],
      ['marked_delivered_at', 'is.null'],
      ...filters,
    ]);
  }

  /**
   * Every row a read of parcels answers, the least recently checked first. They come in pages
   * by id until one adds none: the database's API ends every answer at its row limit without
   * saying so, and a parcel left past it would never be checked. A function read (`body`) is
   * also given the page, `p_after` and `p_limit`, so that it answers only that page: the API
   * would otherwise run it whole for each one.
   */
  protected async everyCandidate(
    path: string,
    params: ReadonlyArray<readonly [string, string]>,
    options: { method?: string; body?: JsonObject } = {},
  ): Promise<JsonObject[]> {
    const found = new Map<string, JsonObject>();
    for (let after: string | undefined; ;) {
      const page = rows(await this.request(`${path}?${query([...params, ['order', 'id.asc'], ['limit', String(CANDIDATE_PAGE)],
        ...(after === undefined ? [] : [['id', `gt.${after}`] as const])])}`,
      options.body ? { ...options, body: { ...options.body, p_after: after ?? null, p_limit: CANDIDATE_PAGE } } : options))
        .filter((row) => typeof row.id === 'string' && !found.has(row.id));
      if (page.length === 0) return leastRecentlyChecked([...found.values()]);
      for (const row of page) found.set(String(row.id), row);
      after = String(page.at(-1)!.id);
    }
  }

  async updatePackage(packageId: string, values: JsonObject): Promise<void> {
    await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}` })}`, {
      method: 'PATCH',
      body: values,
      prefer: 'return=minimal',
    });
  }

  async acquireTrackingProvider(provider: string, background = false): Promise<{ token: string | null; retry_at: string; held?: boolean; limited?: true }> {
    const limit = providerLimit(provider, background);
    if (limit) recordProviderHourlyLimit(provider, limit.limit);
    const result = await this.request('/rest/v1/rpc/acquire_tracking_provider', {
      method: 'POST', body: { p_provider: provider, ...(limit ? { p_hourly_limit: limit.limit, p_reserve: limit.reserve } : {}) },
    });
    if (!isRecord(result) || !(typeof result.token === 'string' || result.token === null)
      || typeof result.retry_at !== 'string') throw new TypeError('Invalid provider health response');
    return { token: result.token, retry_at: result.retry_at, ...(result.held === true ? { held: true } : {}),
      ...(result.limited === true ? { limited: true } : {}) };
  }

  /**
   * What each universal provider had for each carrier's parcels over the last two weeks (`provider_coverage`): by
   * carrier and provider, the parcels it returned history for and those it had none for while another provider did.
   */
  async providerCoverage(): Promise<Map<string, Record<string, ObservedCoverage>>> {
    const result = await this.request('/rest/v1/rpc/provider_coverage', { method: 'POST', body: { p_days: 14 } });
    if (!isRecord(result)) throw new TypeError('Invalid provider coverage response');
    const count = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0;
    return new Map(Object.entries(result).flatMap(([carrier, providers]) => isRecord(providers)
      ? [[carrier, Object.fromEntries(Object.entries(providers).flatMap(([provider, counted]) => isRecord(counted)
        ? [[provider, { history: count(counted.history), missed: count(counted.missed) }]] : []))] as const] : []));
  }

  async finishTrackingProvider(provider: string, token: string, kind: string | null, retryAfterMs: number, durationMs: number): Promise<void> {
    await this.request('/rest/v1/rpc/finish_tracking_provider', { method: 'POST', body: {
      p_provider: provider, p_token: token, p_kind: kind,
      p_retry_ms: Math.ceil(Math.max(0, retryAfterMs)), p_duration_ms: Math.round(durationMs),
    } });
  }

  async upsertPushSubscription(
    userId: string,
    endpoint: string,
    p256dh: string,
    auth: string,
    userAgent?: string | null,
    locale?: string,
  ): Promise<JsonObject> {
    const now = new Date().toISOString();
    const result = rows(await this.request(`/rest/v1/push_subscriptions?${query({
      on_conflict: 'endpoint',
    })}`, {
      method: 'POST',
      body: {
        user_id: userId,
        endpoint,
        p256dh,
        auth,
        user_agent: userAgent ?? null,
        ...(locale ? { locale } : {}),
        subscribed_at: now,
        disabled_at: null,
        last_error: null,
        updated_at: now,
      },
      prefer: 'resolution=merge-duplicates,return=representation',
    }));
    if (!result[0]) throw new SupabaseError('Supabase did not return the push subscription');
    return result[0];
  }

  /**
   * Whether the account's alerts reach this browser subscription: its row is on and its last send went through. It
   * `expired` when the push service dropped it while it carried them, since turning them off or signing out deletes
   * the row instead.
   */
  async pushSubscriptionStatus(userId: string, endpoint: string): Promise<{ active: boolean; expired: boolean }> {
    const params = query({
      select: 'disabled_at,last_error', user_id: `eq.${userId}`, endpoint: `eq.${endpoint}`, limit: '1',
    });
    const [row] = rows(await this.request(`/rest/v1/push_subscriptions?${params}`));
    if (!row) return { active: false, expired: false };
    return {
      active: row.disabled_at == null && row.last_error == null,
      expired: row.disabled_at != null && row.last_error === EXPIRED_PUSH_ENDPOINT,
    };
  }

  async deletePushSubscription(userId: string, endpoint: string): Promise<void> {
    await this.endKeptParcelAlerts('endpoint', endpoint, userId);
    const params = query({ user_id: `eq.${userId}`, endpoint: `eq.${endpoint}` });
    await this.request(`/rest/v1/push_subscriptions?${params}`, {
      method: 'DELETE',
      prefer: 'return=minimal',
    });
  }

  /**
   * Takes a browser off the notifications of an account that is no longer signed in there, and answers whether it had
   * them. The row stays, off as one the push service dropped: nobody turned the alerts off, and the browser registers
   * again once the account is back.
   *
   * The alerts the browser had on parcels the account kept since end with the account's notifications, which told of
   * those parcels, or once it is `replaced` by another account there. An account that had no notifications there keeps
   * them while nobody else signs in: they are all its reader asked of this browser, and nothing would bring them back.
   */
  async leavePushSubscription(userId: string, endpoint: string, replaced: boolean): Promise<boolean> {
    const registration = { user_id: `eq.${userId}`, endpoint: `eq.${endpoint}` };
    const had = rows(await this.request(`/rest/v1/push_subscriptions?${query({ ...registration, select: 'id' })}`)).length > 0;
    if (had || replaced) await this.endKeptParcelAlerts('endpoint', endpoint, userId);
    const now = new Date().toISOString();
    if (had) await this.request(`/rest/v1/push_subscriptions?${query(registration)}`, {
      method: 'PATCH', body: { disabled_at: now, last_error: EXPIRED_PUSH_ENDPOINT, updated_at: now }, prefer: 'return=minimal',
    });
    return had;
  }

  /**
   * Ends the alerts a browser or a phone had turned on for parcels it followed without an account, and which are in
   * `userId`'s account since. While the account's notifications go there, they stand in for those alerts
   * (`pending_parcel_link_alerts`); once they no longer do, the device must not go on hearing of the account's parcels.
   * Its alerts on parcels in no account stay, as do those on a link somebody shared with it.
   */
  private async endKeptParcelAlerts(channel: 'endpoint' | 'apns_token' | 'fcm_token' | 'app_token', address: string, userId: string): Promise<void> {
    const alerts = rows(await this.request(`/rest/v1/parcel_link_alerts?${query({
      select: 'id,parcel_links!inner(packages!inner(user_id))',
      [channel]: `eq.${address}`,
      owner: 'is.true',
      'parcel_links.packages.user_id': `eq.${userId}`,
    })}`)).flatMap(({ id }) => typeof id === 'string' ? [id] : []);
    for (let start = 0; start < alerts.length; start += 100) {
      await this.request(`/rest/v1/parcel_link_alerts?${query({ id: `in.(${alerts.slice(start, start + 100).join(',')})` })}`, {
        method: 'DELETE', prefer: 'return=minimal',
      });
    }
  }

  async updatePushSubscriptionLocale(userId: string, endpoint: string, locale: string): Promise<void> {
    const params = query({ user_id: `eq.${userId}`, endpoint: `eq.${endpoint}`, disabled_at: 'is.null' });
    await this.request(`/rest/v1/push_subscriptions?${params}`, {
      method: 'PATCH', body: { locale }, prefer: 'return=minimal',
    });
  }

  /**
   * Stores a phone for the account's notifications. A UnifiedPush device brings its endpoint and Web Push keys
   * (`webPush`); a UnifiedPush or inbox device that switches to the other transport keeps its row, and loses them.
   */
  async upsertNativePushDevice(
    userId: string,
    token: string,
    environment: string,
    locale: string,
    installationId?: string | null,
    deviceName?: string | null,
    transport: NativePushTransport = 'apns',
    webPush: WebPushKeys | null = null,
  ): Promise<JsonObject> {
    const now = new Date().toISOString();
    const result = rows(await this.request(`/rest/v1/native_push_devices?${query({
      on_conflict: 'environment,token',
    })}`, {
      method: 'POST',
      body: {
        user_id: userId,
        token,
        environment,
        transport,
        ...transport === 'unifiedpush' || transport === 'inbox'
          ? { endpoint: webPush?.endpoint ?? null, p256dh: webPush?.p256dh ?? null, auth: webPush?.auth ?? null }
          : {},
        locale,
        installation_id: installationId ?? null,
        device_name: deviceName ?? null,
        subscribed_at: now,
        disabled_at: null,
        last_error: null,
        retry_failures: 0,
        retry_at: null,
        updated_at: now,
      },
      prefer: 'resolution=merge-duplicates,return=representation',
    }));
    if (!result[0]) throw new SupabaseError('Supabase did not return the native push device');
    return result[0];
  }

  async deleteNativePushDevice(userId: string, token: string, transport: NativePushTransport = 'apns'): Promise<void> {
    await this.endKeptParcelAlerts(ALERT_TOKENS[transport], token, userId);
    const params = query({ user_id: `eq.${userId}`, token: `eq.${token}`, transport: `eq.${transport}` });
    await this.request(`/rest/v1/native_push_devices?${params}`, {
      method: 'DELETE',
      prefer: 'return=minimal',
    });
  }

  /** Removes a phone's registration by its token alone, from whichever account has it. */
  async forgetNativePushDevice(token: string, transport: NativePushTransport): Promise<void> {
    const registration = { token: `eq.${token}`, transport: `eq.${transport}` };
    const accounts = rows(await this.request(`/rest/v1/native_push_devices?${query({ ...registration, select: 'user_id' })}`))
      .flatMap(({ user_id }) => typeof user_id === 'string' ? [user_id] : []);
    for (const userId of new Set(accounts)) await this.endKeptParcelAlerts(ALERT_TOKENS[transport], token, userId);
    await this.request(`/rest/v1/native_push_devices?${query(registration)}`, {
      method: 'DELETE',
      prefer: 'return=minimal',
    });
  }

  /**
   * Each package's newest scans, enough to tell a generated track by (`generatedScans`), a carrier's
   * repeats of a scan (`repeatedScans`), its notices in the stage of the scan before them (`stageNotices`),
   * its scans stored after a newer one (`storedLate`), where a return starts and ends (`returnStep`) and what a scan asks its
   * recipient to do (`scanAction`).
   */
  async recentScans(packageIds: string[]): Promise<Map<string, RecentScan[]>> {
    const ids = [...new Set(packageIds)];
    const [held, found] = await Promise.all([this.heldScans(ids), Promise.all(ids.map(async (packageId) => [packageId, rows(await this.request(
      `/rest/v1/tracking_events?${query([
        ['package_id', `eq.${packageId}`],
        ['select', 'id,stage,location,occurred_at,created_at,description,provider_event_id,universal_provider:raw_data->>universal_provider,stage_source:raw_data->>stage_source,kept_stage:raw_data->kept_stage,return_state:raw_data->>return_state,tie_order:raw_data->tie_order,timed_position:raw_data->timed_position,provider_code:raw_data->>provider_code,recipient_action:raw_data->>recipient_action,parcel:packages(carrier,current_stage,return_held:carrier_data->return_held,pickup_point:carrier_data->>pickup_point)'],
        ['order', 'occurred_at.desc'],
        ['limit', '60'],
      ])}`))] as const))]);
    return new Map(found.map(([packageId, events]) => [packageId, events.flatMap(({ id, stage, location, occurred_at, created_at, description, provider_event_id, universal_provider, stage_source, kept_stage, return_state, tie_order, timed_position, provider_code, recipient_action, parcel }) => {
      const action = scanAction({ recipient_action, description });
      // By its words alone, as the page tells repeats by (`repeatScan`).
      const template = servedTemplate({ provider_event_id, universal_provider, provider_code, description }, isRecord(parcel) ? parcel.carrier : undefined);
      return typeof id === 'string' && typeof occurred_at === 'string' ? [{
        id, stage: stage as TrackingEvent['stage'], occurredAt: occurred_at, ...(typeof location === 'string' ? { location } : {}),
        ...(typeof created_at === 'string' ? { storedAt: created_at } : {}),
        description: typeof description === 'string' ? description.trim() : '', source: scanSource(provider_event_id, universal_provider),
        ...(typeof stage_source === 'string' ? { stageSource: stage_source } : {}),
        ...(keptStage(kept_stage) ? { kept: true } : {}),
        ...(isReturnState(return_state) ? { returnState: return_state } : {}), ...(typeof tie_order === 'number' ? { tieOrder: tie_order } : {}),
        ...(timed_position === true ? { timedPosition: true } : {}),
        ...(isRecord(parcel) && typeof parcel.carrier === 'string' ? { parcelCarrier: parcel.carrier } : {}),
        ...(isRecord(parcel) && parcel.return_held !== true && (parcel.current_stage === 'delivered' || parcel.current_stage === 'returned')
          ? { end: parcel.current_stage } : {}),
        ...(typeof provider_event_id === 'string' && held.get(packageId)?.has(provider_event_id) ? { held: true } : {}),
        ...(template ? { template: template.id } : {}),
        ...(isRecord(parcel) && saysToPoint({ provider_event_id, universal_provider, provider_code, description, stage }, parcel.carrier, parcel.pickup_point) ? { toPoint: true } : {}),
        ...(action ? { recipientAction: action } : {}),
      }] : [];
    })]));
  }

  /** The universal rows each package's carrier answer holds (`heldRows`), for the packages that hold any. */
  private async heldScans(packageIds: string[]): Promise<Map<string, Set<string>>> {
    const pages = Array.from({ length: Math.ceil(packageIds.length / 100) }, (_, page) => packageIds.slice(page * 100, page * 100 + 100));
    const found = await Promise.all(pages.map(async (page) => rows(await this.request(`/rest/v1/packages?${query([
      ['id', `in.(${page.join(',')})`],
      ['carrier_data->direct_history->>held', 'not.is.null'],
      ['select', 'id,direct_history:carrier_data->direct_history'],
    ])}`))));
    return new Map(found.flat().flatMap(({ id, direct_history }) => typeof id === 'string'
      ? [[id, heldRows({ carrier_data: { [DIRECT_HISTORY]: direct_history ?? null } })] as const] : []));
  }

  /**
   * Each package's newest scan instant up to now, ignoring the app's own
   * placeholder rows, future-dated scans (forecasts, clocks read ahead) and
   * scans in no stage, which no alert announces.
   */
  async latestScanTimes(packageIds: string[]): Promise<Map<string, string>> {
    const latest = new Map<string, string>();
    const now = new Date().toISOString();
    await Promise.all([...new Set(packageIds)].map(async (packageId) => {
      const events = rows(await this.request(`/rest/v1/tracking_events?${query([
        ['package_id', `eq.${packageId}`],
        ['or', '(provider_event_id.is.null,provider_event_id.not.like.app:*)'],
        ['occurred_at', `lte.${now}`],
        ['stage', 'neq.pending'],
        ['select', 'occurred_at'],
        ['order', 'occurred_at.desc'],
        ['limit', '1'],
      ])}`));
      if (typeof events[0]?.occurred_at === 'string') latest.set(packageId, events[0].occurred_at);
    }));
    return latest;
  }

  /** When each package joined its account: added to it, or kept from a lookup; its creation for older rows. */
  async packageJoinTimes(packageIds: string[]): Promise<Map<string, string>> {
    const joined = new Map<string, string>();
    const ids = [...new Set(packageIds)];
    const pages = Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    await Promise.all(pages.map(async (page) => {
      for (const row of rows(await this.request(`/rest/v1/packages?${query([
        ['id', `in.(${page.join(',')})`],
        ['select', 'id,created_at,owned_since'],
      ])}`))) {
        const at = row.owned_since ?? row.created_at;
        if (typeof row.id === 'string' && typeof at === 'string') joined.set(row.id, at);
      }
    }));
    return joined;
  }

  /** The last day each of these packages can be collected, as saved with its last check (`COLLECT_BY`). */
  async lastDaysToCollect(packageIds: string[]): Promise<Map<string, string>> {
    const ids = [...new Set(packageIds)];
    const pages = Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    const found = await Promise.all(pages.map(async (page) => rows(await this.request(`/rest/v1/packages?${query([
      ['id', `in.(${page.join(',')})`],
      [`carrier_data->>${COLLECT_BY}`, 'not.is.null'],
      ['select', `id,last_day:carrier_data->>${COLLECT_BY}`],
    ])}`))));
    return new Map(found.flat().flatMap((row) => typeof row.id === 'string' && typeof row.last_day === 'string' ? [[row.id, row.last_day]] : []));
  }

  /** When the estimate of each of these packages last changed, for those that had one before or since. */
  async estimateTimes(packageIds: string[]): Promise<Map<string, string>> {
    const ids = [...new Set(packageIds)];
    const pages = Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    const found = await Promise.all(pages.map(async (page) => rows(await this.request(`/rest/v1/packages?${query([
      ['id', `in.(${page.join(',')})`],
      ['expected_delivery_changed_at', 'not.is.null'],
      ['select', 'id,expected_delivery_changed_at'],
    ])}`))));
    return new Map(found.flat().flatMap((row) => typeof row.id === 'string' && typeof row.expected_delivery_changed_at === 'string'
      ? [[row.id, row.expected_delivery_changed_at]] : []));
  }

  /** The packages among these that their account archived or, with `orMuted`, whose notifications it turned off. */
  async archivedPackageIds(packageIds: string[], orMuted = false): Promise<Set<string>> {
    const ids = [...new Set(packageIds)];
    const pages = Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    const found = await Promise.all(pages.map(async (page) => rows(await this.request(`/rest/v1/packages?${query([
      ['id', `in.(${page.join(',')})`],
      orMuted ? ['or', '(archived_at.not.is.null,notifications_muted.is.true)'] : ['archived_at', 'not.is.null'],
      ['select', 'id'],
    ])}`))));
    return new Set(found.flat().flatMap((row) => typeof row.id === 'string' ? [row.id] : []));
  }

  /**
   * The packages among these with a link shared with someone who turned its
   * alerts on: alerts a lookup's owner turned on are left out.
   */
  async sharedAlertPackageIds(packageIds: string[]): Promise<Set<string>> {
    const ids = [...new Set(packageIds)];
    const pages = Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    const found = await Promise.all(pages.map(async (page) => rows(await this.request(`/rest/v1/parcel_links?${query([
      ['package_id', `in.(${page.join(',')})`],
      ['shared', 'is.true'],
      ['parcel_link_alerts.owner', 'is.false'],
      ['select', 'package_id,parcel_link_alerts!inner(id)'],
    ])}`))));
    return new Set(found.flat().flatMap((row) => typeof row.package_id === 'string' ? [row.package_id] : []));
  }

  /**
   * The packages, each with its carriers and its stored scans, saying when each was stored, so a relay copy can be
   * told from news (relayCopies.ts), with the words some pairs need: a handed-over parcel's, and the rows a parcel of
   * one carrier holds from another, such as the carrier it was filed under before a correction.
   */
  async relayScans(packageIds: string[]): Promise<JsonObject[]> {
    const ids = [...new Set(packageIds)];
    const pages = Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    const found = await Promise.all(pages.map(async (page) => rows(await this.request(`/rest/v1/packages?${query([
      ['id', `in.(${page.join(',')})`],
      ['select', 'id,carrier,original_carrier:carrier_data->>original_carrier,active_tracking_carrier:carrier_data->>active_tracking_carrier,'
        + 'destination_country:carrier_data->>destination_country,'
        + 'tracking_events(id,stage,description,location,occurred_at,created_at,provider_event_id,time:raw_data->>time,local_time:raw_data->>local_time,'
        + 'stage_source:raw_data->>stage_source)'],
    ])}`))));
    return found.flat().map(({ original_carrier, active_tracking_carrier, destination_country, ...row }) => ({
      ...row, carrier_data: { original_carrier, active_tracking_carrier, ...(destination_country == null ? {} : { destination_country }) },
    }));
  }

  /**
   * The packages among these that hold a universal provider's row, among those with a confirmed
   * carrier, with what providerCopies.ts reads: the confirmed carrier, the copy record and the
   * parcel's rows. No other parcel's rows are loaded.
   */
  async providerCopyScans(packageIds: string[]): Promise<JsonObject[]> {
    const pages = (ids: string[]) => Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    const universal = await Promise.all(pages([...new Set(packageIds)]).map(async (page) => rows(await this.request(`/rest/v1/tracking_events?${query([
      ['package_id', `in.(${page.join(',')})`],
      ['provider_event_id', 'like.unknown:*'],
      ['select', 'package_id'],
    ])}`))));
    const holding = [...new Set(universal.flat().flatMap((row) => typeof row.package_id === 'string' ? [row.package_id] : []))];
    const found = await Promise.all(pages(holding).map(async (page) => rows(await this.request(`/rest/v1/packages?${query([
      ['id', `in.(${page.join(',')})`],
      ['carrier_data->routing->>confirmed_carrier', 'not.is.null'],
      ['select', 'id,confirmed_carrier:carrier_data->routing->>confirmed_carrier,direct_history:carrier_data->direct_history,'
        + 'tracking_events(id,stage,description,location,occurred_at,provider_event_id,time:raw_data->>time,local_time:raw_data->>local_time,'
        + 'observed:raw_data->observed_without_provider_timestamp,universal_provider:raw_data->>universal_provider,'
        + 'retimed_from:raw_data->>retimed_from)'],
    ])}`))));
    return found.flat().map(({ confirmed_carrier, direct_history, ...row }) => ({
      ...row, carrier_data: { routing: { confirmed_carrier }, ...(direct_history == null ? {} : { direct_history }) },
    }));
  }

  async listPendingPushNotifications(): Promise<JsonObject[]> {
    const params = query({ select: '*', order: 'event_created_at.asc', limit: '1000' });
    return rows(await this.request(`/rest/v1/pending_push_notifications?${params}`));
  }

  /**
   * `native` claims the iPhones' notices, `fcm`, `unifiedpush` and `inbox` the Android phones' of each transport;
   * each row says its `transport`, and a UnifiedPush one carries its endpoint and keys.
   */
  async claimFriendshipPush(web: boolean, native: boolean, fcm = false, unifiedpush = false, inbox = false): Promise<JsonObject[]> {
    return rows(await this.request('/rest/v1/rpc/claim_friendship_push', {
      method: 'POST', body: { p_web: web, p_native: native, p_limit: 10, p_fcm: fcm, p_unifiedpush: unifiedpush, p_inbox: inbox },
    }));
  }

  async finishFriendshipPush(id: string, lease: string, success: boolean): Promise<void> {
    await this.request('/rest/v1/rpc/finish_friendship_push', {
      method: 'POST', body: { p_id: id, p_lease: lease, p_success: success },
    });
  }

  /** The account notifications waiting for the devices of one transport. */
  async listPendingNativePushNotifications(transport: NativePushTransport = 'apns'): Promise<JsonObject[]> {
    const params = query({ select: '*', transport: `eq.${transport}`, order: 'event_created_at.asc', limit: '1000' });
    return rows(await this.request(`/rest/v1/pending_native_push_notifications?${params}`));
  }

  /**
   * Whether a scan read from its queue still waits for the same browser, phone or link alert, at the address it had. A
   * dispatch sends one after another what it read at once: since then someone may have signed out or in there, turned
   * the alert off or muted the parcel, or the phone may have given another address.
   */
  async stillPending(queue: keyof typeof PUSH_QUEUES, row: JsonObject): Promise<boolean> {
    const receiver = PUSH_QUEUES[queue];
    const address = ['endpoint', 'app_endpoint'].filter((column) => typeof row[column] === 'string');
    const params = query([
      [receiver, `eq.${String(row[receiver])}`],
      ['event_id', `eq.${String(row.event_id)}`],
      ['select', ['event_id', ...address].join(',')],
      ['limit', '1'],
    ]);
    return rows(await this.request(`/rest/v1/${queue}?${params}`)).some((found) => address.every((column) => found[column] === row[column]));
  }

  async recordPushDeliveries(subscriptionId: string, eventIds: string[]): Promise<void> {
    await this.recordScanReceipts('push_deliveries', 'subscription_id', subscriptionId, eventIds);
  }

  /**
   * Records the scans a browser, device or link alert was told of, or that were put away for it. A receiver or scan
   * deleted since the queue was read (its reader signed out, its parcel forgotten or moved to another by a postcode,
   * its scan merged into a twin) has nothing left to hold back: each scan is then recorded on its own, and the ones
   * gone are skipped.
   */
  protected async recordScanReceipts(
    table: (typeof SCAN_RECEIPT_TABLES)[number],
    receiver: 'subscription_id' | 'device_id' | 'alert_id',
    receiverId: string,
    eventIds: string[],
  ): Promise<void> {
    const record = (ids: string[]) => this.request(
      `/rest/v1/${table}?${query({ on_conflict: `${receiver},event_id` })}`, {
        method: 'POST',
        body: ids.map((eventId) => ({ [receiver]: receiverId, event_id: eventId })),
        prefer: 'resolution=ignore-duplicates,return=minimal',
      });
    const gone = (error: unknown) => error instanceof SupabaseError && error.code === '23503';
    if (eventIds.length === 0) return;
    try {
      await record(eventIds);
    } catch (error) {
      if (!gone(error)) throw error;
      if (eventIds.length === 1) return;
      for (const eventId of eventIds) {
        try {
          await record([eventId]);
        } catch (each) {
          if (!gone(each)) throw each;
        }
      }
    }
  }

  /**
   * Lets the notifications announce these stored scans of a package once more:
   * forgets every push and link alert receipt for them. Returns how many scans it
   * found.
   */
  async reopenScanAnnouncements(packageId: string, providerEventIds: string[]): Promise<number> {
    if (providerEventIds.length === 0) return 0;
    const identities = [...new Set(providerEventIds)].map((id) => `"${id.replace(/["\\]/g, '\\$&')}"`);
    const events = rows(await this.request(`/rest/v1/tracking_events?${query([
      ['package_id', `eq.${packageId}`],
      ['provider_event_id', `in.(${identities.join(',')})`],
      ['select', 'id'],
    ])}`)).flatMap((event) => typeof event.id === 'string' ? [event.id] : []);
    if (events.length === 0) return 0;
    await Promise.all(SCAN_RECEIPT_TABLES.map(async (table) => {
      await this.request(`/rest/v1/${table}?${query({ event_id: `in.(${events.join(',')})` })}`, {
        method: 'DELETE',
        prefer: 'return=minimal',
      });
    }));
    return events.length;
  }

  async recordNativePushDeliveries(deviceId: string, eventIds: string[]): Promise<void> {
    await this.recordScanReceipts('native_push_deliveries', 'device_id', deviceId, eventIds);
  }

  async updatePushSubscription(subscriptionId: string, values: JsonObject): Promise<void> {
    await this.request(`/rest/v1/push_subscriptions?${query({ id: `eq.${subscriptionId}` })}`, {
      method: 'PATCH',
      body: { ...values, updated_at: new Date().toISOString() },
      prefer: 'return=minimal',
    });
  }

  /** The refusals in a row of each device, until when its next send waits, and when it last registered (`since`). */
  async nativePushRetries(deviceIds: string[]): Promise<Map<string, NativePushRetry>> {
    const ids = [...new Set(deviceIds)];
    const pages = Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    const found = (await Promise.all(pages.map(async (page) => rows(await this.request(`/rest/v1/native_push_devices?${query([
      ['id', `in.(${page.join(',')})`],
      ['select', 'id,retry_failures,retry_at,subscribed_at'],
    ])}`))))).flat();
    return new Map(found.flatMap(({ id, retry_failures, retry_at, subscribed_at }) => typeof id === 'string' && Number.isInteger(retry_failures)
      ? [[id, {
        failures: retry_failures as number,
        at: typeof retry_at === 'string' ? Date.parse(retry_at) || 0 : 0,
        ...typeof subscribed_at === 'string' ? { since: subscribed_at } : {},
      }] as const] : []));
  }

  /** Keeps the build a call came from for the token it names: the row as it now is. */
  async recordAppDeviceBuild(values: JsonObject): Promise<AppDeviceBuild> {
    const [row] = appDeviceBuilds(await this.request(`/rest/v1/app_device_builds?${query({
      on_conflict: 'token', select: APP_DEVICE_BUILD_FIELDS,
    })}`, { method: 'POST', body: values, prefer: 'resolution=merge-duplicates,return=representation' }));
    if (!row) throw new SupabaseError('Supabase did not return the app build');
    return row;
  }

  /** The tokens among `tokens` whose last build is one of `builds`. */
  async appDeviceBuilds(tokens: readonly string[], builds: readonly string[]): Promise<AppDeviceBuild[]> {
    const unique = [...new Set(tokens)];
    const pages = Array.from({ length: Math.ceil(unique.length / 50) }, (_, page) => unique.slice(page * 50, page * 50 + 50));
    return (await Promise.all(pages.map(async (page) => appDeviceBuilds(await this.request(`/rest/v1/app_device_builds?${query([
      ['token', `in.(${page.join(',')})`],
      ['build', `in.(${builds.join(',')})`],
      ['select', APP_DEVICE_BUILD_FIELDS],
    ])}`))))).flat();
  }

  /** Records a notice as sent to a token unless it already was, or again for one last sent by `before`: whether this call did. */
  async claimAppNotice(token: string, notice: 'bug' | 'fixed', path: string | null, before?: string): Promise<boolean> {
    const column = notice === 'bug' ? 'bug_notice_at' : 'fixed_notice_at';
    return rows(await this.request(`/rest/v1/app_device_builds?${query([
      ['token', `eq.${token}`], before ? ['or', `(${column}.is.null,${column}.lte."${before}")`] : [column, 'is.null'], ['select', 'token'],
    ])}`, {
      method: 'PATCH',
      body: { [column]: new Date().toISOString(), ...path ? { bug_notice_path: path } : {} },
      prefer: 'return=representation',
    })).length > 0;
  }

  /**
   * The iPhones and iPads a notice is still due to, those seen first first: for `bug`, those on one of `builds` that
   * were not told; for `fixed`, those told of the bug or still on one of `builds` that were not told of the fix.
   */
  async pendingAppNotices(notice: 'bug' | 'fixed', builds: readonly string[], limit = 100): Promise<AppDeviceBuild[]> {
    const list = `(${builds.join(',')})`;
    return appDeviceBuilds(await this.request(`/rest/v1/app_device_builds?${query([
      ['device', 'in.(iphone,ipad)'],
      ['transport', 'eq.apns'],
      ...notice === 'bug'
        ? [['build', `in.${list}`], ['bug_notice_at', 'is.null']] as const
        : [['fixed_notice_at', 'is.null'], ['or', `(bug_notice_at.not.is.null,build.in.${list})`]] as const,
      ['order', 'seen_at.asc'],
      ['limit', String(limit)],
      ['select', APP_DEVICE_BUILD_FIELDS],
    ])}`));
  }

  /** Forgets the builds of tokens unseen since `before`. */
  async forgetAppDeviceBuilds(before: string): Promise<void> {
    await this.request(`/rest/v1/app_device_builds?${query({ seen_at: `lt.${before}` })}`, {
      method: 'DELETE', prefer: 'return=minimal',
    });
  }

  /** The app notices switched on (`app_notice_switches`). */
  async appNoticeSwitches(): Promise<string[]> {
    return rows(await this.request(`/rest/v1/app_notice_switches?${query({ enabled: 'is.true', select: 'notice' })}`))
      .flatMap(({ notice }) => typeof notice === 'string' ? [notice] : []);
  }

  /** Changes a phone's registration, or, with `endpoint`, only while it still has that UnifiedPush address (one kept too long for a filter goes by the phone alone). */
  async updateNativePushDevice(deviceId: string, values: JsonObject, endpoint?: string): Promise<void> {
    const params = query({ id: `eq.${deviceId}`, ...endpoint && fitsInUrl(endpoint) ? { endpoint: `eq.${endpoint}` } : {} });
    await this.request(`/rest/v1/native_push_devices?${params}`, {
      method: 'PATCH',
      body: { ...values, updated_at: new Date().toISOString() },
      prefer: 'return=minimal',
    });
  }

  async deleteAuthUser(userId: string): Promise<void> {
    await this.request(`/auth/v1/admin/users/${encodeURIComponent(userId)}`, { method: 'DELETE' });
  }

  /** An account as the Auth server holds it, read with the service key. Null when it is gone. */
  async getAuthAccount(userId: string): Promise<AuthAccount | null> {
    let user: unknown;
    try {
      user = await this.request(`/auth/v1/admin/users/${encodeURIComponent(userId)}`);
    } catch (error) {
      if (error instanceof SupabaseError && error.status === 404) return null;
      throw error;
    }
    if (!isRecord(user) || typeof user.id !== 'string') return null;
    const metadata = isRecord(user.user_metadata) ? user.user_metadata : {};
    return {
      email: typeof user.email === 'string' && user.email ? user.email : null,
      emailConfirmed: typeof user.email_confirmed_at === 'string' && user.email_confirmed_at !== '',
      locale: typeof metadata.locale === 'string' ? metadata.locale : null,
    };
  }

  /** The Apple user IDs an account signs in with, read with the service key. */
  async appleSubjects(userId: string): Promise<string[]> {
    const user = await this.request(`/auth/v1/admin/users/${encodeURIComponent(userId)}`);
    if (!isRecord(user) || !Array.isArray(user.identities)) return [];
    return user.identities.flatMap((identity) => {
      if (!isRecord(identity) || identity.provider !== 'apple') return [];
      const data = isRecord(identity.identity_data) ? identity.identity_data : {};
      const subject = typeof data.sub === 'string' ? data.sub : identity.id;
      return typeof subject === 'string' && subject ? [subject] : [];
    });
  }
}

/** How many parcels a page of redetection candidates holds. */
export const REDETECTION_PAGE = 500;
/** How many parcels a page of scheduled sync candidates holds: the API's row limit. */
const CANDIDATE_PAGE = 1000;
/** How many parcels a page of a Friends circle's Passports holds: the API's row limit. */
const PASSPORT_PAGE = 1000;
/** How many parcels listSyncCandidates reads by id at once, which keeps their ids well inside a request line. */
const SYNC_CANDIDATES_PER_READ = 100;

/**
 * The parcels the least recently checked first, the order the schedule keeps among those due as
 * long: never checked first, then the first added, then by id, so that parcels checked at the
 * same time keep one order from run to run.
 */
function leastRecentlyChecked(parcels: JsonObject[]): JsonObject[] {
  const time = (value: unknown) => {
    const parsed = typeof value === 'string' ? Date.parse(value) : Number.NaN;
    return Number.isFinite(parsed) ? parsed : -Infinity;
  };
  const compare = <T extends number | string>(left: T, right: T) => left === right ? 0 : left < right ? -1 : 1;
  return parcels.sort((a, b) => compare(time(a.last_synced_at), time(b.last_synced_at))
    || compare(time(a.created_at), time(b.created_at)) || compare(String(a.id), String(b.id)));
}

/** The priority of a re-check nobody asked for, such as a scraper release's: it waits behind every other job. */
export const BACKGROUND_SYNC_PRIORITY = -30;
/** The scheduled run's priority: an account's check and a lookup's go ahead of it. */
export const SCHEDULED_SYNC_PRIORITY = -10;
/**
 * A lookup's check, such as a new lookup's first check or a link opened: behind every account's
 * check, ahead of the scheduled run, which stops for it between checks.
 */
export const LOOKUP_SYNC_PRIORITY = -5;
/** An account's check, such as a parcel's refresh or a new parcel: ahead of every other job. */
export const ACCOUNT_SYNC_PRIORITY = 10;
/**
 * A check of an account's refreshed list: behind the account's other checks, such as the refresh of the one parcel on
 * screen, which moves the parcel's check up when the list's still waits.
 */
export const LIST_REFRESH_PRIORITY = 9;
/**
 * How far a parcel's first check goes ahead of the other checks of its kind, an opening's or a refresh's: its page has
 * nothing to show yet, theirs have. An account's checks still go ahead of every lookup's.
 */
export const FIRST_CHECK_LEAD = 1;
/** The checks a reader waits for, which the readers' lane takes (claim_reader_sync_job): a first check, a link opened, a refresh. */
export const READER_SYNC_REASONS: readonly string[] = ['added', 'opened', 'refresh'];

/** A Friends profile that shares its Passport: the account behind it, and whether it shares the countries too. */
export interface PassportSharer { owner: string; countries: boolean }

/**
 * The carriers read through another's tracking adapter, by that adapter's carrier (Quickpac's box numbers through
 * Planzer's API): their answers tie two parcels to one box across the two carriers (`merge_same_parcels`). A carrier
 * read through the universal providers has no adapter of its own, and ties none.
 */
export const TRACKING_FAMILIES: Readonly<Record<string, string>> = Object.freeze(Object.fromEntries(
  Object.entries(CARRIER_DEFINITIONS).flatMap(([id, carrier]) => {
    const adapter = carrier.tracking.adapter;
    const own = adapter && Object.hasOwn(CARRIER_DEFINITIONS, adapter)
      ? CARRIER_DEFINITIONS[adapter as keyof typeof CARRIER_DEFINITIONS].tracking.adapter : null;
    return adapter && adapter !== id && own === adapter ? [[id, adapter]] : [];
  }),
));

/** A lookup filed under a postcode (file_parcel_link_postcode), as publicParcel answers it, with whether its parcel is new. */
function filedParcelLink(result: unknown): StoredParcelLink & { created: boolean } | 'not_asked' | null {
  if (result === null) return null;
  if (isRecord(result) && result.asked === false) return 'not_asked';
  if (!isRecord(result) || !isRecord(result.link) || !isRecord(result.package)) {
    throw new SupabaseError('Supabase did not return the filed parcel link');
  }
  return { link: result.link, package: result.package, created: result.created === true };
}

export class SupabaseServiceClient extends SupabaseClient {
  /**
   * Adds a parcel to an account, with the checks create_owned_package makes
   * for a signed-in user. Only the server can, after charging the account's
   * daily allowance. Returns the new parcel's id.
   */
  async createAccountPackage(
    userId: string,
    trackingNumber: string,
    label: string,
    carrier: string,
    trackingUrl?: string | null,
    dpdPostcode?: string | null,
    phoneDigits: string | null = null,
  ): Promise<string> {
    let result = await this.request('/rest/v1/rpc/create_account_package_with_digits', {
      method: 'POST',
      body: {
        p_user_id: userId,
        p_tracking_number: trackingNumber,
        p_label: label,
        p_carrier: carrier,
        p_tracking_url: trackingUrl ?? null,
        p_dpd_postcode: dpdPostcode ?? null,
        p_phone_digits: phoneDigits,
      },
    });
    if (Array.isArray(result) && result.length === 1) [result] = result;
    if (!isRecord(result) || typeof result.id !== 'string') {
      throw new SupabaseError('Supabase did not return the new package');
    }
    return result.id;
  }

  /**
   * Gives one of the account's orders without a number its number, as createAccountPackage adds a parcel: the order
   * goes and the parcel takes its place, its title (unless `label` names one) and its note. A refused number keeps the
   * order, but for one the account follows already (joinAccountOrder). Returns the new parcel's id; the account having no
   * such order raises P0002.
   */
  async addAccountOrderNumber(
    userId: string,
    orderId: string,
    trackingNumber: string,
    label: string,
    carrier: string,
    trackingUrl?: string | null,
    dpdPostcode?: string | null,
    phoneDigits: string | null = null,
  ): Promise<string> {
    let result = await this.request('/rest/v1/rpc/add_account_order_number', {
      method: 'POST',
      body: {
        p_user_id: userId,
        p_order_id: orderId,
        p_tracking_number: trackingNumber,
        p_label: label,
        p_carrier: carrier,
        p_tracking_url: trackingUrl ?? null,
        p_dpd_postcode: dpdPostcode ?? null,
        p_phone_digits: phoneDigits,
      },
    });
    if (Array.isArray(result) && result.length === 1) [result] = result;
    if (!isRecord(result) || typeof result.id !== 'string') {
      throw new SupabaseError('Supabase did not return the new package');
    }
    return result.id;
  }

  /**
   * Gives one of the account's orders without a number to the parcel that already follows its number: its note goes below
   * the parcel's own, its name (`label`, else its title), shop and shop's link where the parcel has none, and the order
   * goes. False, with nothing changed, when the account has no such order or parcel, or the notes don't fit in one.
   */
  async joinAccountOrder(userId: string, orderId: string, packageId: string, label = ''): Promise<boolean> {
    return await this.request('/rest/v1/rpc/join_account_order', {
      method: 'POST', body: { p_user_id: userId, p_order_id: orderId, p_package_id: packageId, p_label: label },
    }) === true;
  }

  /** Notes the sign-in an account's parcel was added from with Add. */
  async markAddedSession(userId: string, packageId: string, sessionId: string): Promise<void> {
    await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}`, user_id: `eq.${userId}` })}`, {
      method: 'PATCH',
      body: { added_session: sessionId },
      prefer: 'return=minimal',
    });
  }

  /** Says how a parcel the account has just added came in (addedBy.ts); one that says it already keeps its own. */
  async markAddedBy(
    userId: string,
    packageId: string,
    columns: { added_by: string; added_by_assistant: string | null; carrier_named_by?: string; unrecognized_number?: string },
  ): Promise<void> {
    await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}`, user_id: `eq.${userId}`, added_by: 'is.null' })}`, {
      method: 'PATCH',
      body: columns,
      prefer: 'return=minimal',
    });
  }

  /**
   * Files a parcel the account has just added from a shop under the shop's site, which its readings must name
   * (shopImport), and the shop's name.
   */
  async markShopParcel(userId: string, packageId: string, site: string, shopName: string | null): Promise<void> {
    await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}`, user_id: `eq.${userId}` })}`, {
      method: 'PATCH',
      body: { shop_site: site, ...shopName ? { shop_name: shopName } : {} },
      prefer: 'return=minimal',
    });
  }

  /** Names the shop the account's parcels were bought from (lib/shops.ts), each that names none yet. */
  async markParcelShop(userId: string, packageIds: readonly string[], shopName: string): Promise<void> {
    if (!packageIds.length) return;
    await this.request(`/rest/v1/packages?${query({ id: `in.(${packageIds.join(',')})`, user_id: `eq.${userId}`, shop_name: 'is.null' })}`, {
      method: 'PATCH',
      body: { shop_name: shopName },
      prefer: 'return=minimal',
    });
  }

  /**
   * Stores what the phone read for one of the account's parcels from `site` (apply_shop_reading): rows and summary for a
   * parcel only the phone follows, updates kept apart for one the server follows. False when the account has no such
   * parcel from that site.
   */
  async applyShopReading(userId: string, packageId: string, site: string, reading: {
    readAt: string; values: JsonObject; events: JsonObject[]; updates: JsonObject[] | null;
  }): Promise<boolean> {
    return await this.request('/rest/v1/rpc/apply_shop_reading', {
      method: 'POST',
      body: {
        p_user_id: userId, p_package_id: packageId, p_site: site, p_read_at: reading.readAt,
        p_values: reading.values, p_events: reading.events, p_updates: reading.updates,
      },
    }) === true;
  }

  /**
   * Stores what the phone read for a guest's parcel from `site`, through its link, for the holder of its owner key
   * (apply_link_shop_reading), as applyShopReading does for an account's. False for an unknown link, a wrong key, or a
   * parcel not imported from that site or shared with another link.
   */
  async applyLinkShopReading(linkId: string, ownerKeyHash: string, site: string, reading: {
    readAt: string; values: JsonObject; events: JsonObject[]; updates: JsonObject[] | null;
  }): Promise<boolean> {
    return await this.request('/rest/v1/rpc/apply_link_shop_reading', {
      method: 'POST',
      body: {
        p_link_id: linkId, p_owner_key_hash: ownerKeyHash, p_site: site, p_read_at: reading.readAt,
        p_values: reading.values, p_events: reading.events, p_updates: reading.updates,
      },
    }) === true;
  }

  /** Says why the phone stopped reading the account's `site` on its parcels still out (null: it reads again); how many changed. */
  async pauseShopSite(userId: string, site: string, paused: 'signed_out' | 'check' | 'disconnected' | null): Promise<number> {
    return Number(await this.request('/rest/v1/rpc/pause_shop_site', {
      method: 'POST', body: { p_user_id: userId, p_site: site, p_paused: paused },
    }) ?? 0);
  }

  /** Counts a read that ended on a shop's page the reader didn't understand, with the page's newest census. */
  async recordShopPageCensus(census: JsonObject): Promise<void> {
    await this.request('/rest/v1/rpc/record_shop_page_census', { method: 'POST', body: { p_census: census } });
  }

  /** Keeps a masked page a reader sent; `full` when 200 came in the last day, and nothing is kept. */
  async recordShopPageSample(sample: JsonObject): Promise<'stored' | 'full'> {
    const result = await this.request('/rest/v1/rpc/record_shop_page_sample', { method: 'POST', body: { p_sample: sample } });
    if (result !== 'stored' && result !== 'full') throw new SupabaseError('Supabase did not record the shop page');
    return result;
  }

  /** Deletes shop page census rows older than 90 days and samples older than 30. Answers how many of each. */
  async forgetOldShopPages(): Promise<{ census: number; samples: number }> {
    const result = await this.request('/rest/v1/rpc/forget_old_shop_pages', { method: 'POST', body: {} });
    const value = result && typeof result === 'object' ? result as Record<string, unknown> : {};
    return { census: Number(value.census ?? 0), samples: Number(value.samples ?? 0) };
  }

  /** Marks a parcel the account has just added to verify until `until`, with what its first answer is checked against (toVerify.ts). */
  async markToVerify(userId: string, packageId: string, until: string, context: JsonObject): Promise<void> {
    await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}`, user_id: `eq.${userId}` })}`, {
      method: 'PATCH',
      body: { verify_until: until, verify_context: context },
      prefer: 'return=minimal',
    });
  }

  /** Clears the mark to verify of the account's parcel, which its owner kept (toVerify.ts). False when it had none. */
  async clearToVerify(userId: string, packageId: string): Promise<boolean> {
    return rows(await this.request(`/rest/v1/packages?${query({
      id: `eq.${packageId}`, user_id: `eq.${userId}`, verify_until: 'not.is.null', select: 'id',
    })}`, { method: 'PATCH', body: { verify_until: null }, prefer: 'return=representation' })).length > 0;
  }

  /**
   * Deletes a parcel to verify whose carrier's first answer contradicts its email (firstAnswer.ts), unless its owner
   * kept it or its carrier, number or inputs changed since the check read it, and remembers its numbers
   * (accountContradictedNumbers). False when it did not.
   */
  async deleteContradictedParcel(packageId: string, trackingGeneration: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/delete_contradicted_parcel', {
      method: 'POST', body: { p_package_id: packageId, p_tracking_generation: trackingGeneration },
    }) === true;
  }

  /**
   * Archives the parcels to verify whose week passed with no scan and no confirmed carrier, which their owners never
   * kept, and clears every mark past its end. Returns how many it archived.
   */
  async putAwayUnconfirmedParcels(): Promise<number> {
    return Number(await this.request('/rest/v1/rpc/put_away_unconfirmed_parcels', { method: 'POST', body: {} }) ?? 0);
  }

  /** Says who named a new lookup's carrier, on a lookup that says nothing yet (carrierNamedBy.ts). */
  async markLookupCarrierNamedBy(packageId: string, namedBy: string): Promise<void> {
    await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}`, one_off: 'eq.true', carrier_named_by: 'is.null' })}`, {
      method: 'PATCH',
      body: { carrier_named_by: namedBy },
      prefer: 'return=minimal',
    });
  }

  /** The account's open parcels added from this sign-in since `since`, with their scans' stages and whether they hold a note. */
  async listAddedFromSession(userId: string, sessionId: string, since: Date): Promise<JsonObject[]> {
    return rows(await this.request(`/rest/v1/packages?${query({
      select: 'id,tracking_number,label,archived_at,current_stage,created_at,tracking_events(stage),package_notes(package_id),package_files(id)',
      user_id: `eq.${userId}`,
      added_session: `eq.${sessionId}`,
      archived_at: 'is.null',
      created_at: `gte.${since.toISOString()}`,
    })}`));
  }

  /**
   * Deletes a parcel this sign-in added since `since` while it is still open, unnamed and without a scan. False when
   * it no longer is.
   */
  async deleteHalfTypedPackage(userId: string, sessionId: string, packageId: string, since: Date): Promise<boolean> {
    const deleted = rows(await this.request(`/rest/v1/packages?${query({
      select: 'id',
      id: `eq.${packageId}`,
      user_id: `eq.${userId}`,
      added_session: `eq.${sessionId}`,
      archived_at: 'is.null',
      label: 'eq.',
      current_stage: 'eq.pending',
      created_at: `gte.${since.toISOString()}`,
    })}`, { method: 'DELETE', prefer: 'return=representation' }));
    return deleted.length === 1;
  }

  /**
   * The sync worker's snapshot of one package. It embeds the stored event
   * identities instead of the public event list, which the worker never reads.
   */
  override async getPackage(packageId: string): Promise<JsonObject | null> {
    const select = `${PACKAGE_COLUMNS},current_stage,tracking_generation,user_id,one_off,api_customer_id,sync_revision,${SYNC_EXTRAS}`;
    const params = query({
      select,
      id: `eq.${packageId}`,
      limit: '1',
    });
    const parcel = rows(await this.request(`/rest/v1/packages?${params}`))[0];
    if (parcel) return parcel;
    return rows(await this.request(`/rest/v1/packages?${query({
      select, or: mergedInto('package_id', packageId), limit: '1',
    })}`))[0] ?? null;
  }

  /** A parcel as the apps read one, whoever it belongs to: what a shop's answer is made from (shopApi/parcel.ts). */
  async readPackage(packageId: string): Promise<JsonObject | null> {
    return await super.getPackage(packageId);
  }

  /**
   * Scheduled sync candidates: every account's open parcels, archived ones included. One-off parcels come from
   * listFollowedOneOffPackages and listUnfiledOneOffPackages. All three lists come without what the sync loaders
   * read besides the columns (SYNC_EXTRAS): every run reads thousands of parcels to check a few dozen. listSyncCandidates
   * reads with them the ones the run takes, and those whose cadence reads their stored rows.
   */
  override async listActivePackages(): Promise<JsonObject[]> {
    return await this.activePackages(ACTIVE_PACKAGE_SELECT, [['one_off', 'is.false'], ['api_customer_id', 'is.null']]);
  }

  /**
   * The account's open parcels, unarchived, in the shape of listActivePackages: those an opening of its apps may
   * bring a check forward for (openingChecks.ts), whose check reads the parcel again whole.
   */
  async listOpenAccountPackages(userId: string): Promise<JsonObject[]> {
    return await this.activePackages(ACTIVE_PACKAGE_SELECT,
      [['user_id', `eq.${userId}`], ['one_off', 'is.false'], ['archived_at', 'is.null']]);
  }

  /**
   * The account's checks a reader waits for (readerCheck), queued after `since`: those an opening queued
   * (openingChecks.ts) and those a refresh queued that are running.
   */
  async readerChecksUnderWay(userId: string, since: Date): Promise<ReaderCheck[]> {
    return rows(await this.request(`/rest/v1/sync_jobs?${query({
      select: 'id,package_id,reason,state,requested_at,started_at', user_id: `eq.${userId}`, ...UNDER_WAY,
      requested_at: `gt.${since.toISOString()}`, order: 'requested_at.desc', limit: '20',
    })}`)).flatMap((row) => {
      const check = readerCheck(row);
      return check && typeof row.id === 'string' && typeof row.package_id === 'string'
        ? [{ packageId: row.package_id, jobId: row.id, ...check }] : [];
    });
  }

  /** The parcel's check a reader waits for (readerCheck), queued after `since`, or null when there is none. */
  async readerCheckUnderWay(packageId: string, since: Date): Promise<UnderWay | null> {
    const row = rows(await this.request(`/rest/v1/sync_jobs?${query({
      select: 'reason,state,requested_at,started_at', dedupe_key: `eq.package:${packageId}`, ...UNDER_WAY,
      requested_at: `gt.${since.toISOString()}`, limit: '1',
    })}`))[0];
    return row ? readerCheck(row) : null;
  }

  /** When the account's apps last read its parcels (record_account_opened), or null if they never did. */
  async accountOpenedAt(userId: string): Promise<Date | null> {
    const row = rows(await this.request(`/rest/v1/account_activity?${query({
      select: 'last_opened_at', user_id: `eq.${userId}`, limit: '1',
    })}`))[0];
    const at = Date.parse(String(row?.last_opened_at ?? ''));
    return Number.isFinite(at) ? new Date(at) : null;
  }

  /**
   * The open one-off parcels with a link opened since `openedSince` or with
   * an alert on, the least recently checked first, in the shape of
   * listActivePackages.
   */
  async listFollowedOneOffPackages(openedSince: Date): Promise<JsonObject[]> {
    return await this.everyCandidate('/rest/v1/rpc/followed_one_off_packages', [['select', ACTIVE_PACKAGE_SELECT]], {
      method: 'POST', body: { p_opened_since: openedSince.toISOString() },
    });
  }

  /**
   * The open, unarchived one-off parcels filed under one of `carriers` (no
   * carrier, or one with no adapter of its own) and added since `addedSince`,
   * followed or not, the least recently checked first, in the shape of
   * listActivePackages. The carriers go in the body: hundreds of them in
   * the URL pass the gateway's limit on its length.
   */
  async listUnfiledOneOffPackages(addedSince: Date, carriers: readonly string[]): Promise<JsonObject[]> {
    return await this.everyCandidate('/rest/v1/rpc/unfiled_one_off_packages', [['select', ACTIVE_PACKAGE_SELECT]], {
      method: 'POST', body: { p_added_since: addedSince.toISOString(), p_carriers: [...carriers] },
    });
  }

  /**
   * These parcels by id, in the shape of listActivePackages with what the sync loaders read besides the columns
   * (SYNC_EXTRAS), their stored event identities among it: the ones a scheduled run takes from its lists, and those
   * whose cadence reads their stored rows. One deleted since is left out.
   */
  async listSyncCandidates(ids: readonly string[]): Promise<JsonObject[]> {
    const found: JsonObject[] = [];
    for (let start = 0; start < ids.length; start += SYNC_CANDIDATES_PER_READ) {
      found.push(...rows(await this.request(`/rest/v1/packages?${query({
        select: `${ACTIVE_PACKAGE_SELECT},${SYNC_EXTRAS}`, id: `in.(${ids.slice(start, start + SYNC_CANDIDATES_PER_READ).join(',')})`,
      })}`)));
    }
    return found;
  }

  /**
   * The open, unarchived parcels added since `addedSince`, with or without an
   * account, that were last routed with other catalog rules than `rules`, the
   * delivered or returned ones filed under no carrier, and the open ones filed under
   * no carrier however long ago they were added, the newest first: what
   * redetection.ts reads, without their events. A page holds
   * {@link REDETECTION_PAGE} of them; the next one starts `before` the last one's `created_at`.
   */
  async listRedetectionCandidates(addedSince: Date, rules: string, before?: string): Promise<JsonObject[]> {
    const params = query([
      ['select', 'id,user_id,tracking_number,carrier,current_stage,last_synced_at,sync_status,sync_error,carrier_data,created_at,'
        + 'tracking_generation,shop_site,marked_delivered_at'],
      ['archived_at', 'is.null'],
      ['api_customer_id', 'is.null'],
      ['or', `(created_at.gte.${addedSince.toISOString()},and(carrier.in.(unknown,intl-post),current_stage.not.in.(delivered,returned)))`],
      ...(before ? [['created_at', `lt.${before}`] as [string, string]] : []),
      ['and', '(or(current_stage.not.in.(delivered,returned),carrier.in.(unknown,intl-post)),'
        + `or(carrier_data->routing->>rules.is.null,carrier_data->routing->>rules.neq.${rules}))`],
      ['order', 'created_at.desc'],
      ['limit', String(REDETECTION_PAGE)],
    ]);
    return rows(await this.request(`/rest/v1/packages?${params}`));
  }

  /**
   * Files a parcel of no carrier under the one its number names (carrierOfNumber). False when its tracking changed since
   * it was read, as by its reader, or when its reader gave it a postcode, phone digits or a link.
   */
  async fileByNumber(packageId: string, generation: string, carrier: string): Promise<boolean> {
    return rows(await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}`, tracking_generation: `eq.${generation}`,
      carrier: 'eq.unknown', current_stage: 'eq.pending', tracking_url: 'is.null', dpd_postcode: 'is.null', phone_digits: 'is.null',
      select: 'id' })}`, { method: 'PATCH', body: { carrier }, prefer: 'return=representation' })).length > 0;
  }

  /**
   * Notes that a release checks the parcel for `carrier`, a delivery partner its last answer now hands it over to:
   * true the first time, false once noted (newDeliveryPartner).
   */
  async claimHandoffRecheck(packageId: string, carrier: string): Promise<boolean> {
    return rows(await this.request('/rest/v1/handoff_rechecks?select=package_id', {
      method: 'POST',
      body: { package_id: packageId, carrier },
      prefer: 'resolution=ignore-duplicates,return=representation',
    })).length > 0;
  }

  /**
   * The open parcels someone is waiting for, by id, and why: `on_screen` when one of their links or their account's
   * apps were read since `onScreenSince`, or `left_open` when only the apps were and have been reading without a break
   * or a refresh by hand since before `leftOpenSince`; otherwise `alert` when a notification can reach someone about them, otherwise
   * `opened`, read since `openedSince` only. They come as one value, which the API's row limit cannot cut: a parcel left
   * out would be checked as one nobody waits for.
   */
  async listWaitingPackages(openedSince: Date, onScreenSince: Date, leftOpenSince: Date): Promise<Map<string, Waiting>> {
    const waiting = await this.request('/rest/v1/rpc/waiting_packages', {
      method: 'POST', body: { p_opened_since: openedSince.toISOString(), p_on_screen_since: onScreenSince.toISOString(),
        p_left_open_since: leftOpenSince.toISOString() },
    });
    if (!isRecord(waiting)) throw new TypeError('Invalid waiting parcels response');
    return new Map(Object.entries(waiting) as [string, Waiting][]);
  }

  /** When the account's apps last read its parcels, as its export shows it; null when no read was recorded. */
  async accountLastOpened(userId: string): Promise<string | null> {
    const params = query({ select: 'last_opened_at', user_id: `eq.${userId}`, limit: '1' });
    const [activity] = rows(await this.request(`/rest/v1/account_activity?${params}`));
    return typeof activity?.last_opened_at === 'string' ? activity.last_opened_at : null;
  }

  /**
   * Which of these numbers an account already follows, with the parcel's id: by the number each was saved under, the
   * one a merged leg kept, one its carrier names as its next leg's, or an email's twin of its number
   * (`account_tracking_numbers`).
   */
  async accountTrackingNumbers(userId: string, numbers: string[]): Promise<Map<string, string>> {
    const known = new Map<string, string>();
    if (!numbers.length) return known;
    const found = await this.request('/rest/v1/rpc/account_tracking_numbers', {
      method: 'POST',
      body: { p_user_id: userId, p_numbers: numbers },
    });
    for (const row of rows(found)) {
      if (typeof row.tracking_number === 'string' && typeof row.package_id === 'string') known.set(row.tracking_number, row.package_id);
    }
    return known;
  }

  /** Which of these parcels of the account are in its archive. */
  async archivedAccountPackages(userId: string, ids: string[]): Promise<Set<string>> {
    if (!ids.length) return new Set();
    const params = query({ select: 'id', user_id: `eq.${userId}`, id: `in.(${ids.join(',')})`, archived_at: 'not.is.null' });
    return new Set(rows(await this.request(`/rest/v1/packages?${params}`)).map((row) => String(row.id)));
  }

  /**
   * The numbers among `numbers` whose parcel the account deleted for good in the last 90 days (delete_owned_package
   * keeps a hash of each), which an email a rule forwarded does not add again.
   */
  async accountDeletedNumbers(userId: string, numbers: string[]): Promise<Set<string>> {
    if (!numbers.length) return new Set();
    const found = await this.request('/rest/v1/rpc/account_deleted_numbers', {
      method: 'POST',
      body: { p_user_id: userId, p_numbers: numbers },
    });
    return new Set(rows(found).flatMap((row) => (typeof row.tracking_number === 'string' ? [row.tracking_number] : [])));
  }

  /**
   * The numbers among `numbers` whose parcel an email of the account's added in doubt and its carrier's first answer
   * contradicted in the last 90 days (delete_contradicted_parcel), which no email adds in doubt again.
   */
  async accountContradictedNumbers(userId: string, numbers: string[]): Promise<Set<string>> {
    if (!numbers.length) return new Set();
    const found = await this.request('/rest/v1/rpc/account_contradicted_numbers', {
      method: 'POST',
      body: { p_user_id: userId, p_numbers: numbers },
    });
    return new Set(rows(found).flatMap((row) => (typeof row.tracking_number === 'string' ? [row.tracking_number] : [])));
  }

  /**
   * The number and carrier of each of the account's parcels: open ones newest first, then archived ones, the latest
   * archived first. All of them: an account holds at most 500 parcels.
   */
  async accountParcelNumbers(userId: string): Promise<AccountParcelNumber[]> {
    return rows(await this.request(`/rest/v1/packages?${query({
      select: 'id,carrier,tracking_number', user_id: `eq.${userId}`,
      order: 'archived_at.desc.nullsfirst,created_at.desc,id.desc', limit: '500',
    })}`)).flatMap((row) => typeof row.id === 'string' && typeof row.carrier === 'string' && typeof row.tracking_number === 'string'
      ? [{ id: row.id, carrier: row.carrier, trackingNumber: row.tracking_number }]
      : []);
  }

  /**
   * Keeps an email's two numbers for one package, the marketplace's logistics number and the last-mile carrier's, for
   * the account's parcel that holds one of them (`package_twin_numbers`). False when that parcel is gone.
   */
  async recordTwinNumbers(userId: string, packageId: string, earlier: string, later: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/record_twin_numbers', {
      method: 'POST',
      body: { p_user_id: userId, p_package_id: packageId, p_earlier: earlier, p_later: later },
    }) === true;
  }

  /** The pairs of numbers the account's emails named for one package, oldest first, as its export shows them. */
  async twinNumbers(userId: string): Promise<ApiTwinNumbers[]> {
    const params = query({ select: 'package_id,earlier,later,created_at', user_id: `eq.${userId}`, order: 'created_at.asc,package_id.asc' });
    return rows(await this.request(`/rest/v1/package_twin_numbers?${params}`)).flatMap((row) =>
      typeof row.package_id === 'string' && typeof row.earlier === 'string' && typeof row.later === 'string' && typeof row.created_at === 'string'
        ? [{ packageId: row.package_id, earlier: row.earlier, later: row.later, createdAt: row.created_at }]
        : []);
  }

  /** The account's forwarding address, or null when it has none. */
  async inboundMailbox(userId: string): Promise<InboundMailbox | null> {
    return inboundMailbox(await this.request('/rest/v1/rpc/inbound_mailbox', { method: 'POST', body: { p_user_id: userId } }));
  }

  /** Gives the account a forwarding address with this token, in place of the one it had. */
  async openInboundMailbox(userId: string, token: string, renew: boolean): Promise<InboundMailbox> {
    const mailbox = inboundMailbox(await this.request('/rest/v1/rpc/open_inbound_mailbox', {
      method: 'POST',
      body: { p_user_id: userId, p_token: token, p_renew: renew },
    }));
    if (!mailbox) throw new SupabaseError('Supabase did not return the forwarding address');
    return mailbox;
  }

  /** Takes the account's forwarding address away: emails to it are dropped from then on. */
  async closeInboundMailbox(userId: string): Promise<void> {
    await this.request('/rest/v1/rpc/close_inbound_mailbox', { method: 'POST', body: { p_user_id: userId } });
  }

  /** Switches the notification of each parcel an email adds on or off. Null for an account without an address. */
  async setInboundMailboxNotify(userId: string, notify: boolean): Promise<InboundMailbox | null> {
    return inboundMailbox(await this.request('/rest/v1/rpc/set_inbound_mailbox_notify', {
      method: 'POST', body: { p_user_id: userId, p_notify: notify },
    }));
  }

  /** Switches the notes from emails on or off. Null for an account without an address. */
  async setInboundMailboxEmailNotes(userId: string, on: boolean): Promise<InboundMailbox | null> {
    return inboundMailbox(await this.request('/rest/v1/rpc/set_inbound_mailbox_email_notes', {
      method: 'POST', body: { p_user_id: userId, p_on: on },
    }));
  }

  /** What earlier emails said about the account's parcel, or null when none did; `removed` once the owner removed it. */
  async packageEmailNote(userId: string, packageId: string): Promise<{ note: JsonObject; removed: boolean } | null> {
    const found = rows(await this.request(
      `/rest/v1/package_email_notes?package_id=eq.${encodeURIComponent(packageId)}&user_id=eq.${encodeURIComponent(userId)}&select=note,removed`,
    ))[0];
    return found && isRecord(found.note) ? { note: found.note, removed: found.removed === true } : null;
  }

  /**
   * Writes what the emails said about the account's parcel. False when the parcel isn't the account's, the account
   * turned notes from emails off, or the owner removed this parcel's.
   */
  async setPackageEmailNote(userId: string, packageId: string, note: JsonObject): Promise<boolean> {
    return await this.request('/rest/v1/rpc/set_package_email_note', {
      method: 'POST', body: { p_user_id: userId, p_package_id: packageId, p_note: note },
    }) === true;
  }

  /**
   * The parcels an email just added to the account: each starts unseen and, unless the account switched it off, is
   * queued to be notified to each of its browsers and phones. Returns how many notifications were queued.
   */
  async parcelsAddedByEmail(userId: string, packageIds: readonly string[]): Promise<number> {
    const queued = await this.request('/rest/v1/rpc/parcels_added_by_email', {
      method: 'POST', body: { p_user_id: userId, p_package_ids: packageIds },
    });
    return typeof queued === 'number' ? queued : 0;
  }

  async claimEmailAddedPush(web: boolean, native: boolean, fcm = false, unifiedpush = false, inbox = false): Promise<JsonObject[]> {
    return rows(await this.request('/rest/v1/rpc/claim_email_added_push', {
      method: 'POST', body: { p_web: web, p_native: native, p_limit: 10, p_fcm: fcm, p_unifiedpush: unifiedpush, p_inbox: inbox },
    }));
  }

  async finishEmailAddedPush(id: string, lease: string, success: boolean): Promise<void> {
    await this.request('/rest/v1/rpc/finish_email_added_push', {
      method: 'POST', body: { p_id: id, p_lease: lease, p_success: success },
    });
  }

  /** Whether each parcel an assistant adds is notified to the account's browsers and phones: on until switched off. */
  async assistantAddedNotify(userId: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/assistant_added_notify', { method: 'POST', body: { p_user_id: userId } }) !== false;
  }

  /** Switches the notification of each parcel an assistant adds on or off, and answers the choice saved. */
  async setAssistantAddedNotify(userId: string, notify: boolean): Promise<boolean> {
    return await this.request('/rest/v1/rpc/set_assistant_added_notify', {
      method: 'POST', body: { p_user_id: userId, p_notify: notify },
    }) === true;
  }

  /**
   * The parcels an assistant just added to the account through one of its grants: each starts unseen and, unless the
   * account switched it off, is queued to be notified to each of its browsers and phones. Returns how many
   * notifications were queued.
   */
  async parcelsAddedByAssistant(userId: string, grantId: string, packageIds: readonly string[]): Promise<number> {
    const queued = await this.request('/rest/v1/rpc/parcels_added_by_assistant', {
      method: 'POST', body: { p_user_id: userId, p_grant_id: grantId, p_package_ids: packageIds },
    });
    return typeof queued === 'number' ? queued : 0;
  }

  async claimAssistantAddedPush(web: boolean, native: boolean, fcm = false, unifiedpush = false, inbox = false): Promise<JsonObject[]> {
    return rows(await this.request('/rest/v1/rpc/claim_assistant_added_push', {
      method: 'POST', body: { p_web: web, p_native: native, p_limit: 10, p_fcm: fcm, p_unifiedpush: unifiedpush, p_inbox: inbox },
    }));
  }

  async finishAssistantAddedPush(id: string, lease: string, success: boolean): Promise<void> {
    await this.request('/rest/v1/rpc/finish_assistant_added_push', {
      method: 'POST', body: { p_id: id, p_lease: lease, p_success: success },
    });
  }

  /**
   * The readers of parcels waiting at a pickup point whose last day to collect is near, not reminded of it yet. `email`
   * says whether this server sends the reminder by email, to an account that gets no notification of its pickups.
   */
  async pickupReminderReaders(email: boolean): Promise<PickupReminderReader[]> {
    const text = (value: unknown) => typeof value === 'string' && value ? value : null;
    const time = (value: unknown) => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? Date.parse(value) : null;
    return rows(await this.request('/rest/v1/rpc/pickup_reminder_readers', { method: 'POST', body: { p_email: email } }))
      .map((row) => ({
        packageId: String(row.package_id), userId: text(row.user_id), alertId: text(row.alert_id), lastDay: String(row.last_day),
        timezone: text(row.timezone), joinedAt: time(row.joined_at), readyAt: time(row.ready_at),
        askedAt: time(row.asked_at), answeredAt: time(row.answered_at),
      }));
  }

  /**
   * Reminds a reader once of a parcel's last day, until `expiresAt`, while it still waits until then: queues the
   * notifications or the email, and says which, or null when nobody is to be reminded.
   */
  async queuePickupReminder(reader: PickupReminderReader, expiresAt: Date, email: boolean): Promise<'push' | 'email' | null> {
    const channel = await this.request('/rest/v1/rpc/queue_pickup_reminder', {
      method: 'POST',
      body: {
        p_package_id: reader.packageId, p_alert_id: reader.alertId, p_last_day: reader.lastDay,
        p_expires_at: expiresAt.toISOString(), p_email: email,
      },
    });
    return channel === 'push' || channel === 'email' ? channel : null;
  }

  async claimPickupReminderPush(web: boolean, native: boolean, fcm = false, unifiedpush = false, inbox = false): Promise<JsonObject[]> {
    return rows(await this.request('/rest/v1/rpc/claim_pickup_reminder_push', {
      method: 'POST', body: { p_web: web, p_native: native, p_limit: 20, p_fcm: fcm, p_unifiedpush: unifiedpush, p_inbox: inbox },
    }));
  }

  async finishPickupReminderPush(id: string, lease: string, success: boolean): Promise<void> {
    await this.request('/rest/v1/rpc/finish_pickup_reminder_push', {
      method: 'POST', body: { p_id: id, p_lease: lease, p_success: success },
    });
  }

  /** The account a forwarding address's token names, or null. Counts nothing. */
  async inboundMailboxOwner(token: string): Promise<string | null> {
    const result = await this.request('/rest/v1/rpc/inbound_mailbox_owner', { method: 'POST', body: { p_token: token } });
    if (result === null || result === undefined) return null;
    if (typeof result !== 'string') throw new SupabaseError('Supabase did not return the forwarding address\'s account');
    return result;
  }

  /**
   * Counts one email to the account against its allowance of emails received today (UTC), read or not, unless it is
   * used up.
   */
  async claimReceivedInboundMail(userId: string, limit: number): Promise<boolean> {
    const result = await this.request('/rest/v1/rpc/claim_received_inbound_mail', {
      method: 'POST',
      body: { p_user_id: userId, p_limit: limit },
    });
    if (typeof result !== 'boolean') throw new SupabaseError('Supabase did not return the email allowance');
    return result;
  }

  /**
   * Counts one email the server reads for the account against the hour's allowance for every address and the
   * account's own for today (UTC), unless one is used up.
   */
  async claimInboundMail(userId: string, limits: { perAccount: number; overall: number }): Promise<InboundMailClaim> {
    const result = await this.request('/rest/v1/rpc/claim_inbound_mail', {
      method: 'POST',
      body: { p_user_id: userId, p_limit: limits.perAccount, p_overall_limit: limits.overall },
    });
    if (!isRecord(result) || typeof result.allowed !== 'boolean') throw new SupabaseError('Supabase did not return the email allowance');
    return {
      allowed: result.allowed,
      scope: result.scope === 'overall' || result.scope === 'account' ? result.scope : null,
    };
  }

  /**
   * Notes what an email to the account's address did and who sent it, and what a mail service sent to confirm
   * forwarding when it was that.
   */
  async recordInboundMail(
    userId: string,
    result: InboundMailResult,
    added: number,
    confirmation: InboundConfirmation | null = null,
    sender = '',
  ): Promise<void> {
    await this.request('/rest/v1/rpc/record_inbound_mail', {
      method: 'POST',
      body: {
        p_user_id: userId,
        p_result: result,
        p_added: added,
        p_confirmation_code: confirmation?.code ?? null,
        p_confirmation_link: confirmation?.link ?? null,
        p_sender: sender,
        p_confirmation_service: confirmation?.service ?? null,
        p_confirmation_text: confirmation?.text ?? null,
      },
    });
  }

  /**
   * Keeps an email the account's address received, as received, for 30 days (forgetOldInboundMail). False when the
   * account has no address any more.
   */
  async keepInboundMail(userId: string, raw: Uint8Array): Promise<boolean> {
    return await this.request('/rest/v1/rpc/keep_inbound_mail', {
      method: 'POST',
      body: { p_user_id: userId, p_raw: base64(raw) },
    }) === true;
  }

  /**
   * Keeps an email the server ignored, or read for its links alone, as received and apart from those it read, for 30
   * days (forgetOldInboundMail). False when the account has no address any more.
   */
  async keepIgnoredInboundMail(userId: string, raw: Uint8Array, reason: IgnoredMailReason): Promise<boolean> {
    return await this.request('/rest/v1/rpc/keep_ignored_inbound_mail', {
      method: 'POST',
      body: { p_user_id: userId, p_raw: base64(raw), p_reason: reason },
    }) === true;
  }

  /** A kept email by its id, read or ignored, as it came, with its account and when it came: null when none has that id. */
  async keptInboundMail(id: number): Promise<{ userId: string; receivedAt: string; raw: Uint8Array } | null> {
    const kept = await this.request('/rest/v1/rpc/kept_inbound_mail', { method: 'POST', body: { p_id: id } });
    if (!isRecord(kept) || typeof kept.user_id !== 'string' || typeof kept.received_at !== 'string' || typeof kept.raw !== 'string') return null;
    return { userId: kept.user_id, receivedAt: kept.received_at, raw: new Uint8Array(Buffer.from(kept.raw, 'base64')) };
  }

  /** Deletes the emails kept over 30 days ago, read or ignored; returns how many. */
  async forgetOldInboundMail(): Promise<number> {
    return Number(await this.request('/rest/v1/rpc/forget_old_inbound_mail', { method: 'POST', body: {} }) ?? 0);
  }

  /** Names the account's parcel, unless it has a name: false when it had one, or is not the account's. */
  async nameUnnamedPackage(userId: string, packageId: string, label: string): Promise<boolean> {
    return rows(await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}`, user_id: `eq.${userId}`, label: 'eq.', select: 'id' })}`, {
      method: 'PATCH',
      body: { label },
      prefer: 'return=representation',
    })).length > 0;
  }

  /** Renames, mutes or names the shop of the account's parcel (null forgets it): false when it is not the account's. */
  async updateAccountPackage(
    userId: string,
    packageId: string,
    values: { label?: string; notifications_muted?: boolean; email_muted?: boolean; shop_name?: string | null },
  ): Promise<boolean> {
    return rows(await this.request(`/rest/v1/packages?${query({ id: `eq.${packageId}`, user_id: `eq.${userId}`, select: 'id' })}`, {
      method: 'PATCH',
      body: values,
      prefer: 'return=representation',
    })).length > 0;
  }

  /**
   * Changes the account's parcel's carrier with the owner's own function (change_owned_package_carrier): false when it
   * is not the account's; an input the carrier refuses throws 22023.
   */
  async changeAccountPackageCarrier(
    userId: string,
    packageId: string,
    carrier: string,
    trackingUrl: string | null,
    dpdPostcode: string | null,
    phoneDigits: string | null = null,
  ): Promise<boolean> {
    return await this.request('/rest/v1/rpc/change_account_package_carrier_with_digits', {
      method: 'POST',
      body: { p_user_id: userId, p_package_id: packageId, p_carrier: carrier, p_tracking_url: trackingUrl, p_dpd_postcode: dpdPostcode, p_phone_digits: phoneDigits },
    }) === true;
  }

  /**
   * Gives the delivery postcode a tracking service asked for to the account's parcel with the owner's own function
   * (set_owned_package_provider_postcode), where the app's "Add postcode" saves it: false when it is not the account's;
   * a postcode of no postcode's shape throws 22023.
   */
  async setAccountProviderPostcode(userId: string, packageId: string, postcode: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/set_account_package_provider_postcode', {
      method: 'POST',
      body: { p_user_id: userId, p_package_id: packageId, p_postcode: postcode },
    }) === true;
  }

  /**
   * Archives or restores the account's parcel with the owner's own function (set_owned_package_archived): false when it
   * is not the account's; a restore past the account's parcel limit throws P0001.
   */
  async setAccountPackageArchived(userId: string, packageId: string, archived: boolean): Promise<boolean> {
    return await this.request('/rest/v1/rpc/set_account_package_archived', {
      method: 'POST',
      body: { p_user_id: userId, p_package_id: packageId, p_archived: archived },
    }) === true;
  }

  /**
   * Writes the private note on the account's parcel with the owner's own function (set_package_note); null or blank
   * deletes it. False when the parcel is not the account's; a note past 1,000 characters throws 22023.
   */
  async setAccountPackageNote(userId: string, packageId: string, note: string | null): Promise<boolean> {
    return await this.request('/rest/v1/rpc/set_account_package_note', {
      method: 'POST',
      body: { p_user_id: userId, p_package_id: packageId, p_body: note },
    }) === true;
  }

  /**
   * Removes what the emails said on the account's parcel with the owner's own function (remove_package_email_note): the
   * text goes, and later emails add none. False when the parcel is not the account's.
   */
  async removeAccountPackageEmailNote(userId: string, packageId: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/remove_account_package_email_note', {
      method: 'POST',
      body: { p_user_id: userId, p_package_id: packageId },
    }) === true;
  }

  /**
   * Deletes the account's parcel for good with the owner's own function (delete_owned_package), as Delete does in the
   * app: its scans, note, files and links go, and its numbers' hashes stay 90 days, so a forwarded email doesn't add it
   * back. False when the parcel is not the account's.
   */
  async deleteAccountPackage(userId: string, packageId: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/delete_account_package', {
      method: 'POST', body: { p_user_id: userId, p_package_id: packageId },
    }) === true;
  }

  /**
   * The account's answer about one parcel under two numbers, with the owner's own functions (answerSameParcel): the
   * kept parcel's id after a merge, the id of the parcel put back after an undo, true after keep_both or dismiss; null
   * when nothing is suggested or merged any more. Undo is refused with 23505 while the other number was added again.
   */
  async answerAccountSameParcel(userId: string, packageId: string, answer: SameParcelAnswer): Promise<string | true | null> {
    const result = await this.request('/rest/v1/rpc/answer_account_same_parcel', {
      method: 'POST', body: { p_user_id: userId, p_package_id: packageId, p_answer: answer },
    });
    if (typeof result !== 'string' || !result) return null;
    return result === 'true' ? true : result;
  }

  /** Whether the account shares its parcel through a live link (share_parcel, or Share… in the app). */
  async accountPackageShared(userId: string, packageId: string): Promise<boolean> {
    const params = query({ select: 'id', package_id: `eq.${packageId}`, created_by: `eq.${userId}`, shared: 'is.true', limit: '1' });
    return rows(await this.request(`/rest/v1/parcel_links?${params}`)).length > 0;
  }

  /**
   * Shares the account's parcel with the owner's own function (share_owned_package): makes its link when none is live,
   * else changes what the live one shows. Throws P0002 when the parcel is not the account's.
   */
  async shareAccountPackage(
    userId: string,
    packageId: string,
    shown: { showNumber?: boolean; gift?: boolean; giftWords?: ParcelShare['giftWords'] },
  ): Promise<ParcelShare & { created: boolean }> {
    const result = await this.request('/rest/v1/rpc/share_account_package', {
      method: 'POST',
      body: {
        p_user_id: userId, p_package_id: packageId,
        p_show_number: shown.showNumber ?? null, p_gift: shown.gift ?? null, p_gift_words: shown.giftWords ?? null,
      },
    });
    return { ...parcelShare(result), created: isRecord(result) && result.created === true };
  }

  /** Stops sharing the account's parcel (stop_owned_package_share); false when it was not shared. Throws P0002 as above. */
  async stopAccountPackageShare(userId: string, packageId: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/stop_account_package_share', {
      method: 'POST', body: { p_user_id: userId, p_package_id: packageId },
    }) === true;
  }

  /**
   * Adds a photo or PDF to the note on the account's parcel with the owner's own function (add_package_file), which
   * keeps its limits: PF001 to PF004 as for the owner, P0002 when the parcel is not the account's.
   */
  async addAccountPackageFile(userId: string, packageId: string, file: NewPackageFile): Promise<JsonObject> {
    const added = await this.request('/rest/v1/rpc/add_account_package_file', {
      method: 'POST',
      body: {
        p_user_id: userId,
        p_package_id: packageId,
        p_name: file.name,
        p_content_type: file.type,
        p_content: Buffer.from(file.content).toString('base64'),
        p_thumbnail: file.thumbnail ? Buffer.from(file.thumbnail).toString('base64') : null,
        p_width: file.width,
        p_height: file.height,
      },
      timeoutMs: 60_000,
    });
    if (!isRecord(added) || typeof added.id !== 'string') throw new SupabaseError('Supabase did not return the added file');
    return added;
  }

  /** Deletes a file from the note on the account's parcel, its bytes with it; false when the parcel holds no such file. */
  async deleteAccountPackageFile(userId: string, packageId: string, fileId: string): Promise<boolean> {
    const params = query({ id: `eq.${fileId}`, package_id: `eq.${packageId}`, user_id: `eq.${userId}`, select: 'id' });
    const deleted = await this.request(`/rest/v1/package_files?${params}`, { method: 'DELETE', prefer: 'return=representation' });
    return Array.isArray(deleted) && deleted.length > 0;
  }

  /** Stores a client that registered itself. */
  async registerAssistantClient(client: AssistantClient): Promise<void> {
    await this.request('/rest/v1/rpc/register_assistant_client', {
      method: 'POST',
      body: { p_id: client.id, p_name: client.name, p_uri: client.uri, p_redirect_uris: client.redirectUris },
    });
  }

  /** A client that registered itself, or null. */
  async assistantClient(id: string): Promise<AssistantClient | null> {
    const row = await this.request('/rest/v1/rpc/assistant_client', { method: 'POST', body: { p_id: id } });
    if (!isRecord(row) || typeof row.id !== 'string' || typeof row.name !== 'string' || !Array.isArray(row.redirect_uris)) return null;
    return {
      id: row.id,
      name: row.name,
      uri: typeof row.uri === 'string' ? row.uri : null,
      redirectUris: row.redirect_uris.filter((uri): uri is string => typeof uri === 'string'),
    };
  }

  /** The owner allowed a client: a grant, and the code (as its digest) the client redeems within ten minutes. */
  async openAssistantCode(input: {
    userId: string; clientId: string; name: string; redirectHost: string; rotate: boolean; scopes: Scope[];
    codeDigest: string; redirectUri: string; challenge: string;
    /** The client signs its token requests: this grant gives nothing to one whose signature isn't checked. */
    signedClient: boolean;
  }): Promise<void> {
    await this.request('/rest/v1/rpc/open_assistant_code', {
      method: 'POST',
      body: {
        p_user_id: input.userId, p_client_id: input.clientId, p_name: input.name, p_redirect_host: input.redirectHost,
        p_rotate: input.rotate, p_scopes: input.scopes, p_hash: input.codeDigest, p_redirect_uri: input.redirectUri,
        p_challenge: input.challenge, p_signed_client: input.signedClient,
      },
    });
  }

  /**
   * Redeems a code for the tokens whose digests are given; null when the code, client, address or challenge is wrong,
   * and `invalid_client`, the code still good, when the client signs its requests and this one's isn't checked.
   */
  async redeemAssistantCode(input: {
    codeDigest: string; clientId: string; redirectUri: string; challenge: string; signatureChecked: boolean;
    accessDigest: string; accessExpires: Date; refreshDigest: string; refreshExpires: Date;
  }): Promise<AssistantIssue | 'invalid_client' | null> {
    const result = await this.request('/rest/v1/rpc/redeem_assistant_code', {
      method: 'POST',
      body: {
        p_hash: input.codeDigest, p_client_id: input.clientId, p_redirect_uri: input.redirectUri, p_challenge: input.challenge,
        p_access: input.accessDigest, p_access_expires: input.accessExpires.toISOString(),
        p_refresh: input.refreshDigest, p_refresh_expires: input.refreshExpires.toISOString(),
        p_signature_checked: input.signatureChecked,
      },
    });
    return isRecord(result) && result.error === 'invalid_client' ? 'invalid_client' : assistantIssue(result);
  }

  /**
   * Trades a refresh token for a new access token, and a new refresh token unless the grant keeps its own. As with a
   * code, `invalid_client` leaves the token as it was.
   */
  async refreshAssistantTokens(input: {
    scopes?: string[]; refreshDigest: string; clientId: string; accessDigest: string; accessExpires: Date; newRefreshDigest: string; refreshExpires: Date;
    signatureChecked: boolean;
  }): Promise<(AssistantIssue & { rotated: boolean }) | 'invalid_client' | 'invalid_scope' | null> {
    const result = await this.request('/rest/v1/rpc/refresh_assistant_tokens', {
      method: 'POST',
      body: {
        ...(input.scopes ? { p_scopes: input.scopes } : {}),
        p_refresh: input.refreshDigest, p_client_id: input.clientId, p_access: input.accessDigest,
        p_access_expires: input.accessExpires.toISOString(), p_new_refresh: input.newRefreshDigest,
        p_refresh_expires: input.refreshExpires.toISOString(), p_signature_checked: input.signatureChecked,
      },
    });
    if (isRecord(result) && (result.error === 'invalid_client' || result.error === 'invalid_scope')) return result.error;
    const issue = assistantIssue(result);
    return issue && isRecord(result) ? { ...issue, rotated: result.rotated === true } : null;
  }

  /** Whose an access or personal token is; null when it is unknown, expired or revoked. */
  async assistantToken(digest: string): Promise<AssistantTokenOwner | null> {
    const result = await this.request('/rest/v1/rpc/assistant_token', { method: 'POST', body: { p_hash: digest } });
    const issue = assistantIssue(result);
    if (!issue || !isRecord(result) || (result.kind !== 'access' && result.kind !== 'personal')) return null;
    const expires = isoTime(result.expires_at);
    return {
      ...issue,
      kind: result.kind,
      clientId: typeof result.client_id === 'string' ? result.client_id : null,
      expiresAt: expires ? Math.floor(Date.parse(expires) / 1_000) : null,
      assistant: assistantFamily(result.kind, typeof result.redirect_host === 'string' ? result.redirect_host : null),
    };
  }

  /** An account's connected assistants and personal tokens, newest first. */
  async assistantGrants(userId: string): Promise<AssistantGrant[]> {
    const result = await this.request('/rest/v1/rpc/assistant_grants', { method: 'POST', body: { p_user_id: userId } });
    return Array.isArray(result) ? result.map(assistantGrant).filter((grant): grant is AssistantGrant => grant !== null) : [];
  }

  /** Ends one of the account's grants and its tokens at once; false when it has no such grant. */
  async revokeAssistantGrant(userId: string, grantId: string): Promise<boolean> {
    const result = await this.request('/rest/v1/rpc/revoke_assistant_grant', {
      method: 'POST',
      body: { p_user_id: userId, p_grant_id: grantId },
    });
    return result === true;
  }

  /** Makes a personal token, given as its digest. Throws P0001 past ten. */
  async createPersonalToken(userId: string, name: string, scopes: Scope[], digest: string): Promise<AssistantGrant> {
    const grant = assistantGrant(await this.request('/rest/v1/rpc/create_personal_token', {
      method: 'POST',
      body: { p_user_id: userId, p_name: name, p_scopes: scopes, p_hash: digest },
    }));
    if (!grant) throw new SupabaseError('Supabase did not return the personal token');
    return grant;
  }

  /** A client giving a token back: an access token ends alone, a refresh token with its grant. */
  async revokeAssistantToken(digest: string, clientId: string | null): Promise<void> {
    await this.request('/rest/v1/rpc/revoke_assistant_token', { method: 'POST', body: { p_hash: digest, p_client_id: clientId } });
  }

  /**
   * One parcel of an account in the shape the API gives its owner, events
   * included. Null when the parcel is gone or belongs to someone else.
   */
  /**
   * One parcel of the account as its apps read it. `note`: with its private note's text and files' names, which only an
   * assistant the owner connected reads (`ASSISTANT_NOTE_EMBED`); an e-mail never does.
   */
  async getOwnedPackage(packageId: string, userId: string, { note = false }: { note?: boolean } = {}): Promise<JsonObject | null> {
    const select = note ? `${PACKAGE_SELECT},${ASSISTANT_NOTE_EMBED}` : PACKAGE_SELECT;
    const params = query({ select, id: `eq.${packageId}`, user_id: `eq.${userId}`, limit: '1' });
    const parcel = rows(await this.request(`/rest/v1/packages?${params}`))[0];
    return parcel ? withReviewDemo(parcel, userId) : null;
  }

  /** The lookup country (`lookup_country_hint`) of the account's latest parcel that has one. */
  async latestLookupCountry(userId: string): Promise<string | null> {
    const params = query({
      select: 'country:carrier_data->>lookup_country_hint',
      user_id: `eq.${userId}`,
      'carrier_data->>lookup_country_hint': 'not.is.null',
      order: 'created_at.desc',
      limit: '1',
    });
    const country = rows(await this.request(`/rest/v1/packages?${params}`))[0]?.country;
    return typeof country === 'string' ? country : null;
  }

  /**
   * How an account reads its parcels: the timezone it chose for its notifications, null when it chose none, and whether
   * it shows Peek AI's estimates, on until switched off.
   */
  async accountReader(userId: string): Promise<{ timeZone: string | null; showPeekAi: boolean }> {
    const params = query({ select: 'timezone,timezone_chosen,show_peek_ai', user_id: `eq.${userId}`, limit: '1' });
    const saved = rows(await this.request(`/rest/v1/notification_preferences?${params}`))[0];
    return {
      timeZone: saved?.timezone_chosen !== false && typeof saved?.timezone === 'string' && saved.timezone ? saved.timezone : null,
      showPeekAi: saved?.show_peek_ai !== false,
    };
  }

  /** An account's parcels as its apps read them, archived ones included; `note` as `getOwnedPackage` reads it. */
  async listAccountPackages(userId: string, { note = false }: { note?: boolean } = {}): Promise<JsonObject[]> {
    const select = note ? `${PACKAGE_SELECT},${ASSISTANT_NOTE_EMBED}` : PACKAGE_SELECT;
    const params = query({ select, user_id: `eq.${userId}`, order: 'created_at.desc' });
    return rows(await this.request(`/rest/v1/packages?${params}`)).map((parcel) => withReviewDemo(parcel, userId));
  }

  /**
   * The postcodes an account gave its parcels' carriers, newest parcel first, with what the carrier
   * made of each and the country its parcel goes to (accountPostcode.ts). All of them, as the Add sheet reads them: an account holds at
   * most 500 parcels, and the one given the same carrier can be the oldest. The delivery postcode
   * saved in Settings comes before them, marked `settings`.
   */
  async accountPostcodes(userId: string): Promise<JsonObject[]> {
    const [saved, given] = await Promise.all([
      this.request(`/rest/v1/notification_preferences?${query({
        select: 'delivery_postcode,delivery_postcode_country', user_id: `eq.${userId}`, delivery_postcode: 'not.is.null', limit: '1',
      })}`),
      this.request(`/rest/v1/packages?${query({
        select: 'carrier,dpd_postcode,postcode_country:carrier_data->postcode_country,destination_country:carrier_data->destination_country,'
          + 'dpd_postcode_verified:carrier_data->dpd_postcode_verified,postcode_refused:carrier_data->routing->postcode_refused',
        user_id: `eq.${userId}`, dpd_postcode: 'not.is.null', order: 'created_at.desc,id.desc', limit: '500',
      })}`),
    ]);
    const settings = rows(saved).map((row) => ({
      settings: true, dpd_postcode: row.delivery_postcode, postcode_country: row.delivery_postcode_country,
    }));
    return [...settings, ...rows(given)];
  }

  /** Writes a parcel's values unless its tracking changed since it was read: a carrier or postcode saved since renews it. */
  async updatePackageAtGeneration(packageId: string, generation: string, values: JsonObject): Promise<boolean> {
    return rows(await this.request(`/rest/v1/packages?${query({
      id: `eq.${packageId}`, tracking_generation: `eq.${generation}`, select: 'id',
    })}`, { method: 'PATCH', body: values, prefer: 'return=representation' })).length > 0;
  }

  /** Gives a parcel its owner's postcode, unless its tracking changed or it got a postcode since it was read. */
  async giveAccountPostcode(packageId: string, generation: string, values: JsonObject): Promise<boolean> {
    return rows(await this.request(`/rest/v1/packages?${query({
      id: `eq.${packageId}`, tracking_generation: `eq.${generation}`, dpd_postcode: 'is.null', select: 'id',
    })}`, { method: 'PATCH', body: values, prefer: 'return=representation' })).length > 0;
  }

  /**
   * The accounts behind those Friends profiles that share their Passport, by profile id, and whether they share its
   * countries too. Given the account that reads them (`viewer`), only its own profile and those of the friends it is
   * still connected with.
   */
  async passportSharers(profileIds: string[], viewer?: string): Promise<Map<string, PassportSharer>> {
    if (!profileIds.length) return new Map();
    const params = query({ select: 'id,user_id,share_countries', id: `in.(${[...new Set(profileIds)].join(',')})`, share_stats: 'is.true' });
    const sharers = new Map(rows(await this.request(`/rest/v1/friend_profiles?${params}`))
      .flatMap((row) => typeof row.id === 'string' && typeof row.user_id === 'string'
        ? [[row.id, { owner: row.user_id, countries: row.share_countries === true }] as const] : []));
    if (viewer === undefined) return sharers;
    // The viewer's own profile needs no connection: its connections are read only when a friend's profile shares.
    const friends = new Set<unknown>();
    if ([...sharers.values()].some(({ owner }) => owner !== viewer)) {
      const params = query({ select: 'user_low,user_high', or: `(user_low.eq.${viewer},user_high.eq.${viewer})` });
      for (const { user_low: low, user_high: high } of rows(await this.request(`/rest/v1/friend_connections?${params}`))) {
        if (low === viewer) friends.add(high);
        else if (high === viewer) friends.add(low);
      }
    }
    return new Map([...sharers].filter(([, { owner }]) => owner === viewer || friends.has(owner)));
  }

  /**
   * The parcels of those accounts, archived ones included, by account: what their shared Passports are worked out
   * from, as their apps read them (`withReviewDemo`) with only the columns that takes (`PASSPORT_PACKAGE_SELECT`).
   * One read for a whole Friends circle, in pages by id: the database's API ends every answer at its row limit, and
   * an answer short of it is the last.
   */
  async passportParcels(userIds: string[]): Promise<Map<string, JsonObject[]>> {
    const owners = [...new Set(userIds)];
    const parcels = new Map(owners.map((owner) => [owner, [] as JsonObject[]]));
    if (!owners.length) return parcels;
    for (let after: string | undefined; ;) {
      const page = rows(await this.request(`/rest/v1/packages?${query([
        ['select', PASSPORT_PACKAGE_SELECT], ['user_id', `in.(${owners.join(',')})`], ['order', 'id.asc'], ['limit', String(PASSPORT_PAGE)],
        ...(after === undefined ? [] : [['id', `gt.${after}`] as const]),
      ])}`));
      for (const parcel of page) {
        const owner = String(parcel.user_id);
        parcels.get(owner)?.push(withReviewDemo(parcel, owner));
      }
      if (page.length < PASSPORT_PAGE) return parcels;
      after = String(page.at(-1)!.id);
    }
  }

  /**
   * Claims the scans to email now, delivered or ready to collect, at most
   * `limit` of them: a claimed parcel is never handed out again, to this
   * server or another. `perAccount` and `perDay` are the emails an account,
   * and everyone, may get in 24 hours; what is beyond one is recorded as
   * skipped and counted here.
   */
  async claimDeliveryEmails(
    limit: number,
    perAccount: number,
    perDay: number,
  ): Promise<ClaimedDeliveryEmails> {
    return claimedEmails(await this.request('/rest/v1/rpc/claim_delivery_emails', {
      method: 'POST', body: { p_limit: limit, p_per_account: perAccount, p_per_day: perDay, p_stages: SCAN_EMAIL_STAGES },
    }));
  }

  /** Claims the next reminder of a last day to collect to email, with `claimDeliveryEmails`' allowances and answer. */
  async claimLastDayEmail(perAccount: number, perDay: number): Promise<ClaimedDeliveryEmails> {
    return claimedEmails(await this.request('/rest/v1/rpc/claim_last_day_email', {
      method: 'POST', body: { p_per_account: perAccount, p_per_day: perDay },
    }));
  }

  /**
   * The emails sent since midnight UTC, delivery emails and sign-in codes, and when the send after the first `after`
   * of the kind `counted` went out, or null while there were no more (`outgoing_emails_today`).
   */
  async outgoingEmailsToday(after: number, counted: CountedEmails = 'all'): Promise<OutgoingEmailsToday> {
    const result = await this.request('/rest/v1/rpc/outgoing_emails_today', {
      method: 'POST', body: { p_after: after, p_counted: counted },
    });
    const row = Array.isArray(result) ? result[0] : result;
    if (!isRecord(row) || typeof row.delivery_sent !== 'number' || typeof row.sign_in_codes !== 'number') {
      throw new SupabaseError('Supabase did not return the outgoing emails of the day');
    }
    const passedAt = typeof row.passed_at === 'string' ? new Date(row.passed_at) : null;
    return {
      deliverySent: row.delivery_sent,
      signInCodes: row.sign_in_codes,
      passedAt: passedAt && Number.isFinite(passedAt.getTime()) ? passedAt : null,
    };
  }

  /** Ends a claimed delivery email, with a short reason code when it was not sent. False when the claim is not open. */
  async finishDeliveryEmail(id: string, outcome: DeliveryEmailOutcome, reason: string | null = null): Promise<boolean> {
    return await this.request('/rest/v1/rpc/finish_delivery_email', {
      method: 'POST', body: { p_id: id, p_status: outcome, p_reason: reason },
    }) === true;
  }

  /**
   * Switches an account's delivery email, for the link its emails carry. The
   * account id travels in the body. Answers the stored choice, or null when
   * there is no such account.
   */
  async setDeliveryEmail(userId: string, enabled: boolean): Promise<boolean | null> {
    const stored = await this.request('/rest/v1/rpc/set_delivery_email', {
      method: 'POST', body: { p_user_id: userId, p_enabled: enabled },
    });
    return typeof stored === 'boolean' ? stored : null;
  }

  /**
   * Merges the legs a carrier confirms are one parcel, then, for one account, the parcels its carrier ties to one box,
   * under one carrier or two read through one adapter (`TRACKING_FAMILIES`), and refreshes the account's suggestions of
   * parcels whose scans match (migrations 20261202191000, 20261204131500). Says how many pairs merged.
   */
  async autoLinkPackages(userId?: string): Promise<number> {
    const legs = Number(await this.request('/rest/v1/rpc/auto_link_package_tracking', {
      method: 'POST', body: { p_user_id: userId ?? null },
    }));
    if (!userId) return legs;
    try {
      return legs + Number(await this.request('/rest/v1/rpc/merge_same_parcels', {
        method: 'POST', body: { p_user_id: userId, p_families: TRACKING_FAMILIES },
      }));
    } catch (error) {
      // The legs merged all the same; the account's next check merges these parcels.
      captureOperationalError(error, { component: 'tracking', operation: 'merge_same_parcels' });
      return legs;
    }
  }

  /**
   * Writes a check's result over the parcel it read. True when it applied: the parcel's
   * `sync_revision` then follows the write, so the check's own writes never fence its next one.
   * False when the parcel was deleted or its carrier, number or inputs changed. Null when another
   * check wrote the parcel since this one read it: only the scans new to the parcel it read were
   * stored, and the newer write keeps the rest (migration 20261108140000).
   */
  async applyTrackingSync(
    parcel: JsonObject,
    values: JsonObject,
    events: JsonObject[] = [],
    deleteDescriptions: string[] = [],
    deleteEventIds: string[] = [],
    lease?: { jobId: string; workerId: string },
  ): Promise<boolean | null> {
    if (typeof parcel.tracking_generation !== 'string') {
      // Fail closed if a caller did not load the configuration snapshot.
      throw new TypeError('A tracking generation is required for synchronization');
    }
    const revision = parcel.sync_revision;
    if (typeof revision !== 'number' || !Number.isSafeInteger(revision)) {
      throw new TypeError('A sync revision is required for synchronization');
    }
    // A loader without the stored identities knows of no scan as new: an overtaken write keeps none.
    const stored = Array.isArray(parcel[STORED_EVENT_IDENTITIES])
      ? new Set(parcel[STORED_EVENT_IDENTITIES].flatMap((row) => isRecord(row) && typeof row.provider_event_id === 'string' ? [row.provider_event_id] : []))
      : null;
    const newEventIds = stored ? events.flatMap((event) => typeof event.provider_event_id === 'string'
      && !stored.has(event.provider_event_id) ? [event.provider_event_id] : []) : [];
    const applied = await this.request(`/rest/v1/rpc/${lease ? 'apply_leased_tracking_sync' : 'apply_tracking_sync'}`, {
      method: 'POST',
      body: {
        ...(lease ? { p_job_id: lease.jobId, p_worker_id: lease.workerId } : {}),
        p_package_id: parcel.id,
        p_tracking_generation: parcel.tracking_generation,
        p_values: values,
        p_events: events,
        p_delete_descriptions: deleteDescriptions,
        p_delete_event_ids: deleteEventIds,
        p_sync_revision: revision,
        p_new_event_ids: newEventIds,
      },
    });
    if (applied === true) {
      parcel.sync_revision = revision + 1;
      return true;
    }
    return applied === null ? null : false;
  }

  /** Marks stored scans whose words or place only the parcel's owner reads (privateDetails.ts), by their identities; nothing else of them or of the parcel changes. */
  async markPrivateScans(packageId: string, words: readonly string[], places: readonly string[]): Promise<void> {
    await this.request('/rest/v1/rpc/mark_private_scans', {
      method: 'POST', body: { p_package_id: packageId, p_words: words, p_places: places },
    });
  }

  async startSyncAttempt(attemptId: string, values: JsonObject, lease?: { jobId: string; workerId: string }): Promise<void> {
    if (lease) {
      const started = await this.request('/rest/v1/rpc/start_leased_sync_attempt', {
        method: 'POST', body: { p_attempt_id: attemptId, p_job_id: lease.jobId, p_worker_id: lease.workerId, p_values: values },
      });
      if (started !== true) throw new SyncJobLeaseLost();
      return;
    }
    await this.request('/rest/v1/tracking_sync_attempts', {
      method: 'POST',
      body: { id: attemptId, ...values },
      prefer: 'return=minimal',
    });
  }

  async completeSyncAttempt(
    attemptId: string,
    values: JsonObject,
    steps: JsonObject[],
    options: { timeoutMs?: number } = {},
  ): Promise<boolean> {
    return await this.request('/rest/v1/rpc/complete_tracking_sync_attempt', {
      method: 'POST',
      timeoutMs: options.timeoutMs,
      body: {
        p_attempt_id: attemptId,
        p_values: values,
        p_steps: steps,
      },
    }) === true;
  }

  async recordTrackingHealth(attemptId: string, packageId: string, samples: JsonObject[]): Promise<JsonObject[]> {
    return rows(await this.request('/rest/v1/rpc/record_tracking_health', {
      method: 'POST', timeoutMs: 3_000,
      body: { p_attempt_id: attemptId, p_package_id: packageId, p_samples: samples },
    }));
  }

  async trackingProviderIncidentOpen(provider: string, options: { signal?: AbortSignal; timeoutMs?: number } = {}): Promise<boolean> {
    const params = query({ select: 'active', kind: 'eq.provider', subject: `eq.${provider}`, limit: '1' });
    const answer = await this.request(`/rest/v1/tracking_health_incidents?${params}`, { timeoutMs: 1_000, ...options });
    if (!Array.isArray(answer) || answer.length > 1 || (answer.length && typeof answer[0]?.active !== 'boolean')) {
      throw new TypeError('Unreadable tracking provider incident state');
    }
    return answer[0]?.active === true;
  }

  /**
   * The thin answer the parcel's latest scheduled refresh under `carrier` in the last 24 hours kept in its
   * health sample (trackingAudit.ts), if any. Samples are kept a week; the health rules read a day.
   */
  async previousThinAnswer(packageId: string, carrier: string): Promise<string | null> {
    const params = query({
      select: 'details', kind: 'eq.refresh', subject: `eq.${carrier}`, package_id: `eq.${packageId}`,
      observed_at: `gte.${new Date(Date.now() - 24 * 60 * 60_000).toISOString()}`,
      order: 'observed_at.desc,attempt_id.asc', limit: '1',
    });
    const details = rows(await this.request(`/rest/v1/tracking_health_samples?${params}`, { timeoutMs: 3_000 }))[0]?.details;
    return isRecord(details) && typeof details.thin_answer === 'string' ? details.thin_answer : null;
  }

  async recordTrackingSupportObservation(
    trackingNumber: string,
    context: JsonObject,
    evidence: JsonObject,
    observedAt: Date,
    observationKey: string,
  ): Promise<void> {
    await this.request('/rest/v1/rpc/record_tracking_support_observation', {
      method: 'POST', timeoutMs: 3_000,
      body: {
        p_tracking_number: trackingNumber, p_context: context, p_evidence: evidence,
        p_observed_at: observedAt.toISOString(), p_observation_key: observationKey,
      },
    });
  }

  /** A check's routing signals (observability.ts), kept for the review queues, an unread estimate's value with its signal. */
  async recordTrackingRoutingSignals(
    attemptId: string, packageId: string, trackingNumber: string,
    signals: ReadonlyArray<{ signal: string; carrier: string; subject: string; value?: string | number | boolean }>,
  ): Promise<void> {
    await this.request('/rest/v1/rpc/record_tracking_routing_signals', {
      method: 'POST', timeoutMs: 3_000,
      body: { p_attempt_id: attemptId, p_package_id: packageId, p_tracking_number: trackingNumber, p_signals: signals },
    });
  }

  async ackTrackingHealth(ids: string[]): Promise<void> {
    await this.request('/rest/v1/rpc/ack_tracking_health', {
      method: 'POST', timeoutMs: 3_000, body: { p_ids: ids },
    });
  }

  // Carrier wording whose stage the sync had to classify or fall back to. The
  // package and provider event ids resolve one sample event inside the
  // function; the stored row keeps only that opaque event id. The mapped keys
  // name wording the server's scraper mapped, which closes its open row.
  async recordTrackingStatusObservations(
    observations: JsonObject[],
    mappedKeys: string[] = [],
    version: string | null = null,
  ): Promise<void> {
    if (observations.length === 0 && mappedKeys.length === 0) return;
    await this.request('/rest/v1/rpc/record_tracking_status_observations', {
      method: 'POST',
      body: { p_observations: observations, p_mapped_keys: mappedKeys, p_version: version },
    });
  }

  /** The open status observations, the most recently seen first. */
  async listOpenTrackingStatusObservations(limit: number): Promise<JsonObject[]> {
    const params = query({
      select: 'observation_key,carrier,provider_code,description_normalized,chosen_stage,last_seen_version',
      reviewed_at: 'is.null',
      order: 'last_seen.desc',
      limit: String(limit),
    });
    return rows(await this.request(`/rest/v1/tracking_status_observations?${params}`));
  }

  /**
   * Closes the open observations among the keys with one resolution and note,
   * as this server version; answers how many it closed. A row reviewed or
   * closed meanwhile is left alone.
   */
  async closeTrackingStatusObservations(
    version: string,
    closing: { resolution: 'mapped' | 'ignored'; note: string; keys: readonly string[] },
  ): Promise<number> {
    // Observation keys are SHA-256 digests, which a filter list carries as they are.
    const keys = closing.keys.filter((key) => /^[0-9a-f]{64}$/.test(key));
    let closed = 0;
    for (let start = 0; start < keys.length; start += STATUS_OBSERVATION_KEYS_PER_REQUEST) {
      const params = query([
        ['observation_key', `in.(${keys.slice(start, start + STATUS_OBSERVATION_KEYS_PER_REQUEST).join(',')})`],
        ['reviewed_at', 'is.null'],
        ['select', 'observation_key'],
      ]);
      closed += rows(await this.request(`/rest/v1/tracking_status_observations?${params}`, {
        method: 'PATCH',
        body: {
          reviewed_at: new Date().toISOString(), resolution: closing.resolution,
          reviewed_version: version.slice(0, 100) || null, review_note: closing.note.slice(0, 500),
        },
        prefer: 'return=representation',
      })).length;
    }
    return closed;
  }

  /**
   * Expires the open observations of a wording that no sighting refreshed since `before`, as this
   * server version; answers how many.
   */
  async expireTrackingStatusObservations(version: string, before: Date): Promise<number> {
    const params = query([
      ['reviewed_at', 'is.null'],
      ['last_seen', `lt.${before.toISOString()}`],
      ['select', 'observation_key'],
    ]);
    return rows(await this.request(`/rest/v1/tracking_status_observations?${params}`, {
      method: 'PATCH',
      body: {
        reviewed_at: new Date().toISOString(), resolution: 'expired', reviewed_version: version.slice(0, 100) || null,
        review_note: 'No check showed this wording for 8 days.',
      },
      prefer: 'return=representation',
    })).length;
  }

  /** Whether this server is to replay the review queues for its version, another one is, or one did. */
  async claimTrackingReviewRun(version: string, leaseSeconds: number): Promise<'claimed' | 'running' | 'done'> {
    const state = await this.request('/rest/v1/rpc/claim_tracking_review_run', {
      method: 'POST', body: { p_version: version, p_lease_seconds: leaseSeconds },
    });
    if (state === 'claimed' || state === 'running' || state === 'done') return state;
    throw new SupabaseError('Supabase did not return the review run state');
  }

  async finishTrackingReviewRun(version: string, result: JsonObject): Promise<void> {
    await this.request('/rest/v1/rpc/finish_tracking_review_run', {
      method: 'POST', body: { p_version: version, p_result: result },
    });
  }

  /** The open support cases by id, at most `limit` of them, past the id `after`. */
  async listOpenTrackingSupportCases(limit: number, after: string | null = null): Promise<JsonObject[]> {
    const params = query({
      select: 'id,tracking_number,configured_carrier,direct_verified_carrier,reasons,last_outcome,last_seen,seen_count',
      fix_status: 'eq.open',
      order: 'id.asc',
      limit: String(limit),
      ...(after === null ? {} : { id: `gt.${after}` }),
    });
    return rows(await this.request(`/rest/v1/tracking_support_cases?${params}`));
  }

  /** The stages of the saved parcels with these numbers, by number: a number can be saved more than once. */
  async trackingNumberStages(numbers: string[]): Promise<Map<string, string[]>> {
    const stages = new Map<string, string[]>();
    for (let start = 0; start < numbers.length; start += 100) {
      const page = numbers.slice(start, start + 100).map((number) => `"${number.replace(/["\\]/g, '')}"`);
      const params = query({ select: 'tracking_number,current_stage', tracking_number: `in.(${page.join(',')})` });
      for (const row of rows(await this.request(`/rest/v1/packages?${params}`))) {
        const number = String(row.tracking_number);
        stages.set(number, [...stages.get(number) ?? [], String(row.current_stage)]);
      }
    }
    return stages;
  }

  /** Whether the account saved a longer number that starts with this one: the user is still typing it. */
  async savedLongerTrackingNumber(userId: string, trackingNumber: string): Promise<boolean> {
    const params = query([
      ['select', 'id'],
      ['user_id', `eq.${userId}`],
      ['tracking_number', `like.${trackingNumber}*`],
      ['tracking_number', `neq.${trackingNumber}`],
      ['limit', '1'],
    ]);
    return rows(await this.request(`/rest/v1/packages?${params}`, { timeoutMs: 2_000 })).length > 0;
  }

  /** The saved parcels with these numbers, by number, as far as unseenLookup.ts reads them. */
  async trackingNumberParcels(numbers: string[]): Promise<Map<string, JsonObject[]>> {
    const parcels = new Map<string, JsonObject[]>();
    for (let start = 0; start < numbers.length; start += 100) {
      const page = numbers.slice(start, start + 100).map((number) => `"${number.replace(/["\\]/g, '')}"`);
      const params = query({
        select: 'tracking_number,one_off,carrier,current_stage,created_at,carrier_data,parcel_links(shared,parcel_link_alerts(owner))',
        tracking_number: `in.(${page.join(',')})`,
      });
      for (const row of rows(await this.request(`/rest/v1/packages?${params}`))) {
        const number = String(row.tracking_number);
        parcels.set(number, [...parcels.get(number) ?? [], row]);
      }
    }
    return parcels;
  }

  /**
   * Marks the replayed cases that need no change ignored, with their notes, while each still holds what replay read
   * of it (`revision`): a check that changed it since leaves it open for the next replay. Answers how many.
   */
  async ignoreReplayedTrackingSupportCases(
    version: string,
    cases: Array<{ id: string; note: string; revision: JsonObject }>,
  ): Promise<number> {
    let ignored = 0;
    for (const { id, note, revision } of cases) {
      const params = query([['id', `eq.${id}`], ['fix_status', 'eq.open'], ...SUPPORT_CASE_REVISION.map((field) => {
        const value = revision[field];
        if (value === null || value === undefined) return [field, 'is.null'] as const;
        if (Array.isArray(value)) return [field, `eq.{${value.map((item) => `"${String(item).replace(/["\\]/g, '\\$&')}"`).join(',')}}`] as const;
        return [field, `eq.${String(value)}`] as const;
      })]);
      ignored += rows(await this.request(`/rest/v1/tracking_support_cases?${params}`, {
        method: 'PATCH', prefer: 'return=representation',
        body: { fix_status: 'ignored', fix_reference: version.slice(0, 500), notes: note.slice(0, 4000) },
      })).length;
    }
    return ignored;
  }

  /**
   * Marks ignored the open cases on the start of this number that only detection saw, since
   * `since`: that number being typed before it was saved. Answers how many.
   */
  async ignoreTypedTrackingSupportCases(trackingNumber: string, since: Date, version: string, note: string): Promise<number> {
    const starts = Array.from({ length: Math.max(0, trackingNumber.length - 4) }, (_, index) => trackingNumber.slice(0, index + 4));
    if (!starts.length) return 0;
    const params = query([
      ['tracking_number', quotedList(starts)],
      ['fix_status', 'eq.open'],
      ['last_outcome', 'in.(detection_unknown,detection_choice)'],
      ['last_seen', `gte.${since.toISOString()}`],
    ]);
    return rows(await this.request(`/rest/v1/tracking_support_cases?${params}`, {
      method: 'PATCH', prefer: 'return=representation', timeoutMs: 2_000,
      body: { fix_status: 'ignored', fix_reference: version.slice(0, 500), notes: note.slice(0, 4000) },
    })).length;
  }

  /** Marks fixed the replayed cases still open with the same configured carrier; answers how many. */
  async fixReplayedTrackingSupportCases(
    version: string,
    cases: Array<{ id: string; configured_carrier: string | null; note: string }>,
  ): Promise<number> {
    return Number(await this.request('/rest/v1/rpc/fix_replayed_tracking_support_cases', {
      method: 'POST', body: { p_version: version, p_cases: cases },
    }) ?? 0);
  }

  async maintainSyncAudit(): Promise<{ abandoned: number; purged: number }> {
    const result = rows(await this.request('/rest/v1/rpc/maintain_tracking_sync_audit', {
      method: 'POST',
      body: {},
    }))[0];
    return {
      abandoned: Number(result?.abandoned ?? 0),
      purged: Number(result?.purged ?? 0),
    };
  }

  async enqueueSyncJob(options: {
    userId?: string | null;
    packageId?: string | null;
    scheduled?: boolean;
    /** A re-check nobody asked for, such as a scraper release's: it waits behind every other job. */
    background?: boolean;
    /** Why a reader's check is queued, which the check log records as its trigger. */
    reason?: Exclude<SyncReason, 'release'>;
    /** One of the checks a refresh of the account's whole list queues (LIST_REFRESH_PRIORITY). */
    list?: boolean;
  }): Promise<{ row: JsonObject; queued: boolean }> {
    const scheduled = options.scheduled ?? false;
    let kind: string;
    let dedupeKey: string;
    let priority: number;
    let reason: SyncReason | null = null;
    if (scheduled) {
      if (options.userId != null || options.packageId != null) {
        throw new TypeError('Scheduled sync jobs cannot target an account');
      }
      kind = 'scheduled';
      dedupeKey = 'scheduled';
      priority = SCHEDULED_SYNC_PRIORITY;
    } else {
      if (!options.packageId) throw new TypeError('Package sync jobs require a package');
      kind = 'package';
      dedupeKey = `package:${options.packageId}`;
      // A one-off parcel has no owner. Its check waits behind every account's own check and goes
      // ahead of the scheduled run, accounts' parcels' scheduled checks included.
      priority = options.background ? BACKGROUND_SYNC_PRIORITY : options.list ? LIST_REFRESH_PRIORITY
        : (options.userId ? ACCOUNT_SYNC_PRIORITY : LOOKUP_SYNC_PRIORITY) + (options.reason === 'added' ? FIRST_CHECK_LEAD : 0);
      reason = options.background ? 'release' : options.reason ?? null;
    }

    const params = query({
      // The reason too: a reader's check takes over one a link or a release queued (below).
      select: 'id,user_id,package_id,kind,state,priority,requested_at,started_at,reason',
      dedupe_key: `eq.${dedupeKey}`,
      limit: '1',
    });
    let existing: JsonObject[] = [];
    // The job in the way may finish between the two requests, which frees its key: queue again.
    for (let attempt = 0; attempt < 2 && !existing[0]; attempt += 1) {
      const created = rows(await this.request('/rest/v1/sync_jobs?on_conflict=dedupe_key', {
        method: 'POST',
        body: {
          user_id: options.userId ?? null,
          package_id: options.packageId ?? null,
          kind,
          dedupe_key: dedupeKey,
          priority,
          ...(kind === 'package' ? { reason } : {}),
        },
        prefer: 'resolution=ignore-duplicates,return=representation',
      }));
      if (created[0]) return { row: created[0], queued: true };
      existing = rows(await this.request(`/rest/v1/sync_jobs?${params}`));
    }
    if (!existing[0]) throw new SupabaseError('The durable sync job could not be queued');
    // Asking for a check already queued behind others, such as a release's re-check, moves it up.
    // A check someone asks for takes over one a link or a release queued: the link's is dropped once the parcel is not
    // due, and a release's asks no carrier before its interval and shows no "checking" mark. It is asked for now: a check
    // made since the other was queued does not answer it.
    const yielding = ['opened', 'release'];
    const claims = reason !== null && !yielding.includes(reason) && yielding.includes(String(existing[0].reason));
    if (existing[0].state === 'queued' && (Number(existing[0].priority) < priority || claims)) {
      const raised = rows(await this.request(`/rest/v1/sync_jobs?${query({ id: `eq.${existing[0].id}`, state: 'eq.queued' })}`, {
        method: 'PATCH', body: { priority: Math.max(priority, Number(existing[0].priority)), ...(claims ? { reason, requested_at: new Date().toISOString() } : {}) },
        prefer: 'return=representation',
      }));
      if (raised[0]) return { row: raised[0], queued: false };
    }
    return { row: existing[0], queued: false };
  }

  /**
   * The re-checks scraper releases queued (enqueueSyncJob's `background`) that wait behind every other job. One whose
   * parcel a reader asked for since was moved up, and is left out.
   */
  async waitingReleaseChecks(): Promise<WaitingReleaseCheck[]> {
    const instant = (value: unknown) => Date.parse(String(value ?? '')) || 0;
    return rows(await this.request(`/rest/v1/sync_jobs?${query({
      select: 'id,requested_at,packages!sync_jobs_package_id_fkey!inner(id,carrier,current_stage,created_at,last_synced_at,carrier_data)', kind: 'eq.package',
      state: 'eq.queued', priority: `eq.${BACKGROUND_SYNC_PRIORITY}`, order: 'requested_at.desc', limit: '1000',
    })}`)).flatMap(({ id, requested_at: requestedAt, packages: parcel }) => isRecord(parcel) ? [{
      jobId: String(id), packageId: String(parcel.id), parcel, unseen: parcel.current_stage === 'pending',
      addedAt: instant(parcel.created_at), checkedSince: instant(parcel.last_synced_at) > instant(requestedAt),
    }] : []);
  }

  /** Closes release re-checks a scheduled run made or found made. One a reader asked for or a worker claimed meanwhile stays. */
  async finishReleaseChecks(jobIds: readonly string[], result: JsonObject): Promise<void> {
    const now = new Date().toISOString();
    for (let start = 0; start < jobIds.length; start += SYNC_CANDIDATES_PER_READ) {
      await this.request(`/rest/v1/sync_jobs?${query({
        id: `in.(${jobIds.slice(start, start + SYNC_CANDIDATES_PER_READ).join(',')})`, state: 'eq.queued',
        priority: `eq.${BACKGROUND_SYNC_PRIORITY}`,
      })}`, {
        method: 'PATCH', prefer: 'return=minimal',
        body: { state: 'succeeded', dedupe_key: null, started_at: now, completed_at: now, result },
      });
    }
  }

  async claimSyncJob(workerId: string, leaseSeconds = 90): Promise<JsonObject | null> {
    const result = rows(await this.request('/rest/v1/rpc/claim_sync_job', {
      method: 'POST', timeoutMs: 3_000,
      body: { p_worker_id: workerId, p_lease_seconds: leaseSeconds },
    }));
    return result[0] ?? null;
  }

  /** Claims the next job of the readers' lane (READER_SYNC_REASONS), or one whose worker stopped. */
  async claimReaderSyncJob(workerId: string, leaseSeconds = 90): Promise<JsonObject | null> {
    const result = rows(await this.request('/rest/v1/rpc/claim_reader_sync_job', {
      method: 'POST', timeoutMs: 3_000,
      body: { p_worker_id: workerId, p_lease_seconds: leaseSeconds },
    }));
    return result[0] ?? null;
  }

  async renewSyncJobLease(jobId: string, workerId: string, leaseSeconds = 90): Promise<boolean> {
    return await this.request('/rest/v1/rpc/renew_sync_job_lease', {
      method: 'POST', body: { p_job_id: jobId, p_worker_id: workerId, p_lease_seconds: leaseSeconds },
    }) === true;
  }

  async releaseSyncJob(jobId: string, workerId: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/release_sync_job', {
      method: 'POST', timeoutMs: 3_000, body: { p_job_id: jobId, p_worker_id: workerId },
    }) === true;
  }

  /** Takes a lease on work one server does at a time, or extends it for its owner: false while another owner holds it. */
  async claimWorkerLease(name: string, owner: string, seconds: number): Promise<boolean> {
    return await this.request('/rest/v1/rpc/claim_worker_lease', {
      method: 'POST', timeoutMs: 3_000, body: { p_name: name, p_owner: owner, p_seconds: seconds },
    }) === true;
  }

  /** Extends a lease its owner still holds: false once it ran out or another owner took it. */
  async renewWorkerLease(name: string, owner: string, seconds: number): Promise<boolean> {
    return await this.request('/rest/v1/rpc/renew_worker_lease', {
      method: 'POST', timeoutMs: 3_000, body: { p_name: name, p_owner: owner, p_seconds: seconds },
    }) === true;
  }

  /** Gives a lease up, when this owner holds it. */
  async releaseWorkerLease(name: string, owner: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/release_worker_lease', {
      method: 'POST', timeoutMs: 3_000, body: { p_name: name, p_owner: owner },
    }) === true;
  }

  async setSyncJobCheckIn(jobId: string, workerId: string, checkIn: { checkInId: string; monitorSlug: string; startedAt: number }): Promise<void> {
    const saved = await this.request('/rest/v1/rpc/set_sync_job_check_in', {
      method: 'POST', body: { p_job_id: jobId, p_worker_id: workerId, p_check_in: checkIn },
    });
    if (saved !== true) throw new SyncJobLeaseLost();
  }

  async finishSyncJob(
    jobId: string,
    workerId: string,
    options: { result?: JsonObject | null; error?: string | null },
  ): Promise<void> {
    const finished = await this.request('/rest/v1/rpc/finish_sync_job', {
      method: 'POST', body: { p_job_id: jobId, p_worker_id: workerId,
        p_result: options.result ?? null, p_error: options.error?.slice(0, 500) ?? null },
    });
    if (finished !== true) throw new SyncJobLeaseLost();
  }

  /**
   * The highest priority of the jobs that go ahead of `priority` and wait to be claimed, such as an
   * account's refresh or a lookup's check during a scheduled run; null when none waits. Without
   * `readers`, the jobs the readers' lane takes are left out.
   */
  async syncJobQueuedAhead(priority: number, readers = true): Promise<number | null> {
    const params = query([
      ['select', 'priority'],
      ['state', 'eq.queued'],
      ['priority', `gt.${priority}`],
      ['run_after', `lte.${new Date().toISOString()}`],
      ...readers ? [] : [['or', `(reason.is.null,reason.not.in.(${READER_SYNC_REASONS.join(',')}))`] as [string, string]],
      ['order', 'priority.desc'],
      ['limit', '1'],
    ]);
    const ahead = rows(await this.request(`/rest/v1/sync_jobs?${params}`, { timeoutMs: 3_000 }))[0];
    return ahead ? Number(ahead.priority) : null;
  }

  /**
   * The checks waiting for a worker, by whose, with how long the oldest has waited since it was
   * queued. The database counts every queued job before returning the four groups.
   */
  async syncQueue(now = new Date()): Promise<SyncQueue> {
    const queue: SyncQueue = {
      account: { queued: 0, oldestSeconds: 0 },
      lookup: { queued: 0, oldestSeconds: 0 },
      scheduled: { queued: 0, oldestSeconds: 0 },
      release: { queued: 0, oldestSeconds: 0 },
    };
    for (const group of rows(await this.request('/rest/v1/rpc/sync_queue_counts', { method: 'POST', timeoutMs: 3_000 }))) {
      const kind = group.kind;
      if (kind !== 'account' && kind !== 'lookup' && kind !== 'scheduled' && kind !== 'release') continue;
      queue[kind] = { queued: Number(group.queued), oldestSeconds: Math.max(0, Math.round((now.getTime() - Date.parse(String(group.oldest))) / 1000)) };
    }
    return queue;
  }

  /** When the last scheduled run finished, however it ended; null when none has. */
  async lastScheduledRunFinishedAt(): Promise<Date | null> {
    const params = query([
      ['select', 'completed_at'],
      ['kind', 'eq.scheduled'],
      ['completed_at', 'not.is.null'],
      ['order', 'completed_at.desc'],
      ['limit', '1'],
    ]);
    const finished = Date.parse(String(rows(await this.request(`/rest/v1/sync_jobs?${params}`, { timeoutMs: 3_000 }))[0]?.completed_at ?? ''));
    return Number.isFinite(finished) ? new Date(finished) : null;
  }

  /**
   * The scheduled runs failed since `since` because their worker stopped three times,
   * with the Sentry check-in each left open. Taking one clears its check-in, so each is
   * handed out once, whichever worker asks.
   */
  async takeLostScheduledRuns(since: Date): Promise<LostScheduledRun[]> {
    const params = query([
      ['kind', 'eq.scheduled'],
      ['state', 'eq.failed'],
      ['last_error', `eq.${LOST_SYNC_JOB_ERROR}`],
      ['completed_at', `gte.${since.toISOString()}`],
      ['check_in', 'not.is.null'],
      ['select', 'id,attempts,check_in'],
    ]);
    const taken = rows(await this.request(`/rest/v1/sync_jobs?${params}`, {
      method: 'PATCH', body: { check_in: null }, prefer: 'return=representation', timeoutMs: 3_000,
    }));
    return taken.flatMap((job) => {
      const checkIn = isRecord(job.check_in) ? job.check_in : {};
      return typeof job.id === 'string' && typeof checkIn.checkInId === 'string'
        && typeof checkIn.monitorSlug === 'string' && typeof checkIn.startedAt === 'number'
        ? [{ id: job.id, attempts: Number(job.attempts ?? 0),
          checkIn: { checkInId: checkIn.checkInId, monitorSlug: checkIn.monitorSlug, startedAt: checkIn.startedAt } }]
        : [];
    });
  }

  /**
   * Whether a job was taken from its worker on purpose: its row went with its
   * parcel or account, a carrier change ended it as superseded, or linking the
   * parcel (`packageId`) as a delivery's earlier leg moved it to that delivery.
   * A lease that expired, or that another worker took, is not withdrawn.
   */
  async syncJobWithdrawn(jobId: string, packageId?: string): Promise<boolean> {
    const params = query({ select: 'state,last_error,package_id', id: `eq.${jobId}`, limit: '1' });
    const job = rows(await this.request(`/rest/v1/sync_jobs?${params}`, { timeoutMs: 3_000 }))[0];
    if (!job) return true;
    if (packageId !== undefined && typeof job.package_id === 'string' && job.package_id !== packageId) return true;
    return job.state === 'failed' && typeof job.last_error === 'string' && job.last_error.startsWith('Superseded');
  }

  async probeReadiness(): Promise<boolean> {
    const result = await this.request('/rest/v1/sync_jobs?select=id,check_in&limit=0', { timeoutMs: 2_500 });
    return Array.isArray(result);
  }

  /** Which of the named migrations the database has not recorded in `public.applied_migrations`. */
  async missingMigrations(names: string[]): Promise<string[]> {
    const result = await this.request('/rest/v1/rpc/missing_migrations', {
      method: 'POST', body: { p_names: names }, timeoutMs: 10_000,
    });
    if (!Array.isArray(result) || result.some((name) => typeof name !== 'string')) {
      throw new TypeError('Invalid missing migrations response');
    }
    return result as string[];
  }

  async getSyncJob(jobId: string, userId: string): Promise<JsonObject | null> {
    const params = query({
      select: 'id,user_id,package_id,state,requested_at,started_at,completed_at,result,last_error',
      id: `eq.${jobId}`,
      user_id: `eq.${userId}`,
      limit: '1',
    });
    return rows(await this.request(`/rest/v1/sync_jobs?${params}`))[0] ?? null;
  }

  /**
   * When refreshes by hand checked each parcel in the day before `now`, as epoch milliseconds, newest first: the jobs a
   * refresh queued that asked about it (`checked`), not those that found it checked a moment before (refreshDueAt).
   */
  async refreshChecks(packageIds: string[], now = new Date()): Promise<Map<string, number[]>> {
    const checks = new Map<string, number[]>();
    if (packageIds.length === 0) return checks;
    const params = query({
      select: 'package_id,completed_at',
      package_id: `in.(${packageIds.join(',')})`,
      reason: 'eq.refresh',
      state: 'eq.succeeded',
      'result->>checked': 'neq.0',
      completed_at: `gte.${new Date(now.getTime() - 86_400_000).toISOString()}`,
      order: 'completed_at.desc',
      limit: '2000',
    });
    for (const row of rows(await this.request(`/rest/v1/sync_jobs?${params}`))) {
      const at = Date.parse(String(row.completed_at ?? ''));
      if (typeof row.package_id !== 'string' || !Number.isFinite(at)) continue;
      checks.set(row.package_id, [...checks.get(row.package_id) ?? [], at]);
    }
    return checks;
  }

  /** How long each parcel's last check of the day before `now` took, in milliseconds; a parcel without one is left out. */
  async lastCheckDurations(packageIds: string[], now = new Date()): Promise<Map<string, number>> {
    const durations = new Map<string, number>();
    if (packageIds.length === 0) return durations;
    const params = query({
      select: 'package_id,duration_ms',
      package_id: `in.(${packageIds.join(',')})`,
      duration_ms: 'not.is.null',
      started_at: `gte.${new Date(now.getTime() - 86_400_000).toISOString()}`,
      order: 'started_at.desc',
      limit: '1000',
    });
    for (const row of rows(await this.request(`/rest/v1/tracking_sync_attempts?${params}`))) {
      const id = String(row.package_id);
      if (!durations.has(id)) durations.set(id, Number(row.duration_ms));
    }
    return durations;
  }

  async getSyncJobs(jobIds: string[], userId: string): Promise<JsonObject[]> {
    const params = query({
      select: 'id,package_id,state,requested_at,started_at,completed_at,result,last_error',
      id: `in.(${jobIds.join(',')})`,
      user_id: `eq.${userId}`,
      limit: '20',
    });
    return rows(await this.request(`/rest/v1/sync_jobs?${params}`));
  }

  /**
   * Counts one use without an account against today's allowances: the
   * client's, its network's when it has one, and everyone's together. Every
   * bucket but the overall one is a keyed hash. `scope` says which allowance
   * ran out, and `overallUsed` how much of the overall one is used.
   */
  async claimPublicAllowance(claim: PublicAllowanceClaim): Promise<PublicAllowance> {
    const result = await this.request('/rest/v1/rpc/claim_public_lookup', {
      method: 'POST',
      body: {
        p_bucket: claim.bucket,
        p_limit: claim.limit,
        p_global_bucket: claim.overall.bucket,
        p_global_limit: claim.overall.limit,
        ...(claim.network ? { p_network_bucket: claim.network.bucket, p_network_limit: claim.network.limit } : {}),
      },
    });
    if (!isRecord(result) || typeof result.allowed !== 'boolean') throw new SupabaseError('Supabase did not return the lookup allowance');
    return {
      allowed: result.allowed,
      scope: result.scope === 'bucket' || result.scope === 'network' || result.scope === 'global' ? result.scope : null,
      overallUsed: Number(result.overall ?? 0),
      ...(typeof result.network === 'number' ? { networkUsed: result.network } : {}),
    };
  }

  /**
   * Whether this server is the first to report an overall allowance's state for its UTC day
   * (`2026-11-05`) or hour (`2026-11-05T10`); `report` is `holder:kind:state`.
   */
  async claimAllowanceReport(report: string, period: string): Promise<boolean> {
    const result = await this.request('/rest/v1/rpc/claim_allowance_report', {
      method: 'POST',
      body: { p_report: report, p_period: period },
    });
    if (typeof result !== 'boolean') throw new SupabaseError('Supabase did not say whether to report the allowance');
    return result;
  }

  /**
   * Counts one use by an account against this hour's allowance for every
   * account and the account's own for today (UTC). `scope` says which ran out,
   * and `overallUsed` how much of the hour's is used.
   */
  async claimAccountTracking(
    userId: string,
    kind: 'lookup' | 'detection',
    limits: { perAccount: number; overall: number },
  ): Promise<AccountAllowance> {
    const result = await this.request('/rest/v1/rpc/claim_account_tracking', {
      method: 'POST',
      body: { p_user_id: userId, p_kind: kind, p_limit: limits.perAccount, p_overall_limit: limits.overall },
    });
    if (!isRecord(result) || typeof result.allowed !== 'boolean') throw new SupabaseError('Supabase did not return the tracking allowance');
    return {
      allowed: result.allowed,
      scope: result.scope === 'overall' || result.scope === 'account' ? result.scope : null,
      overallUsed: Number(result.overall ?? 0),
    };
  }

  /**
   * Stores a lookup: a new link to a new or already stored one-off parcel.
   * Answers like publicParcel, plus whether the parcel is new. A parcel an
   * app imported from a shop (`shop`) is always a new one, filed under its
   * site and shop, which no other lookup shares.
   */
  async createOneOffParcel(
    values: { trackingNumber: string; carrier: string; trackingUrl: string | null; dpdPostcode: string | null; phoneDigits?: string | null;
      dpdPostcodeCountry?: string | null },
    ownerKeyHash: string,
    shop: { site: string; name: string | null } | null = null,
  ): Promise<{ link: JsonObject; package: JsonObject; created: boolean }> {
    const result = await this.request('/rest/v1/rpc/create_one_off_parcel', {
      method: 'POST',
      body: {
        p_tracking_number: values.trackingNumber,
        p_carrier: values.carrier,
        p_tracking_url: values.trackingUrl,
        p_dpd_postcode: values.dpdPostcode,
        p_owner_key_hash: ownerKeyHash,
        ...(values.phoneDigits ? { p_phone_digits: values.phoneDigits } : {}),
        // A parcel is shared only with lookups whose postcode is from the same country, and stored with it.
        ...(values.dpdPostcode && values.dpdPostcodeCountry ? { p_postcode_country: values.dpdPostcodeCountry } : {}),
        ...(shop ? { p_shop_site: shop.site, p_shop_name: shop.name } : {}),
      },
    });
    if (!isRecord(result) || !isRecord(result.link) || !isRecord(result.package)) {
      throw new SupabaseError('Supabase did not return the new parcel link');
    }
    return { link: result.link, package: result.package, created: result.created === true };
  }

  /**
   * A parcel link, the role its caller has and the package's columns the server
   * reads (parcel_link_view names them, never the whole row) with its events, each
   * with the fields an account's events carry (`PACKAGE_SELECT`). Null when the link is unknown or past its forget date, and
   * `stopped` when its sharing was stopped and the caller does not hold the
   * owner key. The link id and key hash travel in the body, never in a logged
   * URL. `touch` records that the link was opened.
   */
  async publicParcel(linkId: string, ownerKeyHash: string | null, touch: boolean): Promise<StoredParcelLink | 'stopped' | null> {
    const result = await this.request('/rest/v1/rpc/parcel_link_view', {
      method: 'POST', body: { p_link_id: linkId, p_owner_key_hash: ownerKeyHash, p_touch: touch },
    });
    if (result === null) return null;
    if (isRecord(result) && result.stopped === true) return 'stopped';
    if (!isRecord(result) || !isRecord(result.link) || !isRecord(result.package)) {
      throw new SupabaseError('Supabase did not return the parcel link');
    }
    return { link: result.link, package: result.package };
  }

  /**
   * Keeps what a lookup's own carrier answered while its first check asks others (earlyAnswer.ts), for its page. False
   * when the parcel is no longer in that check, or holds something of its own to show.
   */
  async keepEarlyAnswer(parcel: JsonObject, answer: JsonObject): Promise<boolean> {
    return await this.request('/rest/v1/rpc/keep_early_answer', { method: 'POST', body: {
      p_package_id: parcel.id, p_tracking_generation: parcel.tracking_generation, p_answer: answer,
    } }) === true;
  }

  /** The early answer of a parcel still in its first check, or null. `shown`: its page is in sight, which counts it. */
  async earlyAnswer(packageId: string, shown: boolean): Promise<JsonObject | null> {
    const answer = await this.request('/rest/v1/rpc/read_early_answer', { method: 'POST', body: { p_package_id: packageId, p_shown: shown } });
    return isRecord(answer) ? answer : null;
  }

  /** Deletes a parcel's early answer once its check has ended, and says whether its page showed it; null when none was kept. */
  async endEarlyAnswer(parcel: JsonObject): Promise<boolean | null> {
    const query = new URLSearchParams({ package_id: `eq.${String(parcel.id)}`, tracking_generation: `eq.${String(parcel.tracking_generation)}`, select: 'shown_at' });
    const [ended] = rows(await this.request(`/rest/v1/package_early_answers?${query}`, { method: 'DELETE', prefer: 'return=representation' }));
    return ended ? ended.shown_at != null : null;
  }

  /**
   * Changes what a lookup's link shows, or stops and resumes its sharing, for
   * the holder of its owner key. Null for an unknown link and for a wrong key
   * alike. `transition` says whether the sharing stopped or resumed.
   */
  async updateParcelLink(
    linkId: string,
    ownerKeyHash: string,
    changes: { showNumber?: boolean; gift?: boolean; shared?: boolean; giftWords?: ParcelShare['giftWords'] },
  ): Promise<StoredParcelLink & { transition: 'stopped' | 'started' | null } | null> {
    const result = await this.request('/rest/v1/rpc/update_parcel_link', {
      method: 'POST',
      body: {
        p_link_id: linkId,
        p_owner_key_hash: ownerKeyHash,
        p_show_number: changes.showNumber ?? null,
        p_gift: changes.gift ?? null,
        p_shared: changes.shared ?? null,
        p_gift_words: changes.giftWords ?? null,
      },
    });
    if (result === null) return null;
    if (!isRecord(result) || !isRecord(result.link) || !isRecord(result.package)) {
      throw new SupabaseError('Supabase did not return the parcel link');
    }
    return {
      link: result.link,
      package: result.package,
      transition: result.transition === 'stopped' || result.transition === 'started' ? result.transition : null,
    };
  }

  /**
   * Counts a delivery postcode about to be sent to the carrier a lookup waits
   * for, for the holder of its owner key. A link has `limit` tries a day.
   * Answers the try, the number to send it with and whether a tracking service
   * asked for it (`providerAsked`, under the lookup's own carrier) and which, when the next try is
   * allowed, `not_asked` when the lookup waits for no postcode from that
   * carrier, or null for an unknown link and a wrong key alike.
   */
  async claimParcelLinkPostcode(
    linkId: string,
    ownerKeyHash: string,
    carrier: string,
    limit: number,
  ): Promise<{ attempt: string; trackingNumber: string; providerAsked: boolean; provider?: string } | { retryAt: string } | 'not_asked' | null> {
    const result = await this.request('/rest/v1/rpc/claim_parcel_link_postcode', {
      method: 'POST', body: { p_link_id: linkId, p_owner_key_hash: ownerKeyHash, p_carrier: carrier, p_limit: limit },
    });
    if (result === null) return null;
    if (isRecord(result) && result.asked === false) return 'not_asked';
    if (isRecord(result) && typeof result.attempt === 'string' && typeof result.tracking_number === 'string') {
      return { attempt: result.attempt, trackingNumber: result.tracking_number, providerAsked: result.provider_asked === true,
        ...(typeof result.provider === 'string' ? { provider: result.provider } : {}) };
    }
    if (isRecord(result) && typeof result.retry_at === 'string') return { retryAt: result.retry_at };
    throw new SupabaseError('Supabase did not return the postcode try');
  }

  /** Gives back a postcode try the carrier did not refuse. */
  async releaseParcelLinkPostcode(attempt: string): Promise<void> {
    await this.request('/rest/v1/rpc/release_parcel_link_postcode', { method: 'POST', body: { p_attempt_id: attempt } });
  }

  /**
   * Files a lookup under the carrier that accepted its delivery postcode: the
   * link moves to the one-off parcel with that carrier and postcode, found or
   * new. Answers like publicParcel, plus whether that parcel is new; null for
   * an unknown link and a wrong key, `not_asked` as claimParcelLinkPostcode.
   * `counted` keeps the link's tries, the one just claimed included: no carrier
   * was asked about this postcode first.
   */
  async fileParcelLinkPostcode(
    linkId: string,
    ownerKeyHash: string,
    carrier: string,
    dpdPostcode: string,
    postcodeCountry?: string | null,
    counted = false,
  ): Promise<StoredParcelLink & { created: boolean } | 'not_asked' | null> {
    const result = await this.request('/rest/v1/rpc/file_parcel_link_postcode', {
      method: 'POST',
      body: { p_link_id: linkId, p_owner_key_hash: ownerKeyHash, p_carrier: carrier, p_dpd_postcode: dpdPostcode,
        ...(postcodeCountry ? { p_postcode_country: postcodeCountry } : {}), ...(counted ? { p_counted: true } : {}) },
    });
    return filedParcelLink(result);
  }

  /**
   * Keeps with a lookup the postcode its carrier could not be asked about, filed under that carrier for its checks to ask
   * with: in place on a parcel only this link follows, whose scans stay, else as fileParcelLinkPostcode files it. The try
   * claimed stays counted. Answers as fileParcelLinkPostcode.
   */
  async keepParcelLinkPostcode(linkId: string, ownerKeyHash: string, carrier: string, dpdPostcode: string, postcodeCountry?: string | null)
    : Promise<StoredParcelLink & { created: boolean } | 'not_asked' | null> {
    return filedParcelLink(await this.request('/rest/v1/rpc/keep_parcel_link_postcode', {
      method: 'POST',
      body: { p_link_id: linkId, p_owner_key_hash: ownerKeyHash, p_carrier: carrier, p_dpd_postcode: dpdPostcode,
        ...(postcodeCountry ? { p_postcode_country: postcodeCountry } : {}) },
    }));
  }

  /**
   * Gives the tracking services the postcode one of them asks a lookup's parcel for, for the holder of its owner key, when
   * its carrier takes none: in place on a parcel only this link follows, else on a parcel of the link's own. Answers as
   * fileParcelLinkPostcode.
   */
  async giveParcelLinkProviderPostcode(linkId: string, ownerKeyHash: string, postcode: string)
    : Promise<StoredParcelLink & { created: boolean } | 'not_asked' | null> {
    return filedParcelLink(await this.request('/rest/v1/rpc/give_parcel_link_provider_postcode', {
      method: 'POST', body: { p_link_id: linkId, p_owner_key_hash: ownerKeyHash, p_postcode: postcode },
    }));
  }

  /**
   * Keeps on a lookup's link the delivery postcode its owner's device keeps in Settings, or clears it with null, for the
   * holder of its owner key (devicePostcode.ts). True when it changed.
   */
  async setParcelLinkDeliveryPostcode(linkId: string, ownerKeyHash: string,
    value: { postcode: string; country: string } | null): Promise<boolean> {
    return await this.request('/rest/v1/rpc/set_parcel_link_delivery_postcode', {
      method: 'POST',
      body: { p_link_id: linkId, p_owner_key_hash: ownerKeyHash, p_postcode: value?.postcode ?? null, p_country: value?.country ?? null },
    }) === true;
  }

  /** Says on a lookup's link where it was made, once (`parcel_links.looked_up_on`). */
  async markLookupApp(linkId: string, app: 'web' | 'apple' | 'android'): Promise<void> {
    await this.request('/rest/v1/rpc/note_lookup_app', { method: 'POST', body: { p_link_id: linkId, p_app: app } });
  }

  /**
   * The delivery postcode the device of a one-off parcel's owner keeps, when the parcel has a single link and that link
   * holds one; null otherwise. Only a sync reads it: no answer shows it.
   */
  async linkDeliveryPostcode(packageId: string): Promise<{ postcode: string; country: string } | null> {
    const links = rows(await this.request(`/rest/v1/parcel_links?${query({
      select: 'delivery_postcode,delivery_postcode_country', package_id: `eq.${packageId}`, limit: '2',
    })}`));
    const [link] = links;
    return links.length === 1 && typeof link.delivery_postcode === 'string' && typeof link.delivery_postcode_country === 'string'
      ? { postcode: link.delivery_postcode, country: link.delivery_postcode_country } : null;
  }

  /**
   * Keeps a one-off parcel to its only link before a carrier is asked with the delivery postcode of that link's device: no
   * other lookup joins it from here on. False when it isn't that link's alone, or its tracking changed since it was read.
   */
  async holdLinkDeliveryPostcode(packageId: string, generation: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/hold_link_delivery_postcode', {
      method: 'POST',
      body: { p_package_id: packageId, p_tracking_generation: generation },
    }) === true;
  }

  /**
   * Gives a one-off parcel the delivery postcode its owner's device keeps, filed under `carrier` with `carrierData`, while
   * the parcel has that one link, unless its tracking changed or it got a postcode since it was read.
   */
  async giveLinkDeliveryPostcode(packageId: string, generation: string, values: JsonObject): Promise<boolean> {
    return await this.request('/rest/v1/rpc/give_link_delivery_postcode', {
      method: 'POST',
      body: { p_package_id: packageId, p_tracking_generation: generation, p_carrier: values.carrier,
        p_postcode: values.dpd_postcode, p_carrier_data: values.carrier_data },
    }) === true;
  }

  /**
   * Changes a lookup's carrier, or the inputs that carrier takes, on the same
   * link, for the holder of its owner key: the link moves to the one-off parcel
   * of its number with those details, found or new, and the parcel it leaves
   * goes once no link reaches it. Answers like publicParcel, plus whether that
   * parcel is new and whether the link moved; null for an unknown link and a
   * wrong key alike.
   */
  async changeParcelLinkCarrier(
    linkId: string,
    ownerKeyHash: string,
    values: { carrier: string; trackingUrl: string | null; dpdPostcode: string | null; phoneDigits: string | null;
      dpdPostcodeCountry: string | null },
  ): Promise<StoredParcelLink & { created: boolean; changed: boolean } | null> {
    const result = await this.request('/rest/v1/rpc/change_parcel_link_carrier', {
      method: 'POST',
      body: {
        p_link_id: linkId,
        p_owner_key_hash: ownerKeyHash,
        p_carrier: values.carrier,
        p_tracking_url: values.trackingUrl,
        p_dpd_postcode: values.dpdPostcode,
        p_phone_digits: values.phoneDigits,
        p_postcode_country: values.dpdPostcode ? values.dpdPostcodeCountry : null,
      },
    });
    if (result === null) return null;
    if (!isRecord(result) || !isRecord(result.link) || !isRecord(result.package)) {
      throw new SupabaseError('Supabase did not return the changed parcel link');
    }
    return { link: result.link, package: result.package, created: result.created === true, changed: result.changed === true };
  }

  /**
   * Turns on an alert for a link, or updates the one its browser has. `full`
   * when the link has ten already, `finished` when the journey is over and
   * nothing was stored, `stopped` like publicParcel, null for an unknown link.
   */
  async addParcelLinkAlert(
    linkId: string,
    ownerKeyHash: string | null,
    alert: { endpoint: string; p256dh: string; auth: string; locale: string; preset: string; timezone?: string | null },
  ): Promise<'added' | 'updated' | 'full' | 'finished' | 'stopped' | null> {
    const result = await this.request('/rest/v1/rpc/add_parcel_link_alert', {
      method: 'POST',
      body: {
        p_link_id: linkId,
        p_owner_key_hash: ownerKeyHash,
        p_endpoint: alert.endpoint,
        p_p256dh: alert.p256dh,
        p_auth: alert.auth,
        p_locale: alert.locale,
        p_preset: alert.preset,
        p_timezone: alert.timezone ?? null,
      },
    });
    if (result === null) return null;
    if (result === 'added' || result === 'updated' || result === 'full' || result === 'finished' || result === 'stopped') return result;
    throw new SupabaseError('Supabase did not return the alert');
  }

  /**
   * Turns on an alert in the iPhone or Android app for a link, or updates the one its phone has.
   * Answers as addParcelLinkAlert.
   */
  async addParcelLinkAppAlert(
    linkId: string,
    ownerKeyHash: string | null,
    alert: {
      token: string; environment: string; locale: string; preset: string; transport?: NativePushTransport; webPush?: WebPushKeys;
      timezone?: string | null;
    },
  ): Promise<'added' | 'updated' | 'full' | 'finished' | 'stopped' | null> {
    const result = await this.request('/rest/v1/rpc/add_parcel_link_app_alert', {
      method: 'POST',
      body: {
        p_link_id: linkId,
        p_owner_key_hash: ownerKeyHash,
        p_token: alert.token,
        p_environment: alert.environment,
        p_locale: alert.locale,
        p_preset: alert.preset,
        p_transport: alert.transport ?? 'apns',
        ...alert.webPush ? { p_endpoint: alert.webPush.endpoint, p_p256dh: alert.webPush.p256dh, p_auth: alert.webPush.auth } : {},
        p_timezone: alert.timezone ?? null,
      },
    });
    if (result === null) return null;
    if (result === 'added' || result === 'updated' || result === 'full' || result === 'finished' || result === 'stopped') return result;
    throw new SupabaseError('Supabase did not return the alert');
  }

  /** Turns a phone's alert for a link off, whichever service its token is for; false when there was none. */
  async removeParcelLinkAppAlert(linkId: string, token: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/remove_parcel_link_app_alert', {
      method: 'POST', body: { p_link_id: linkId, p_token: token },
    }) === true;
  }

  /** Puts a notice in a phone's inbox for `keptSeconds`, a day at most, in place of the one waiting with the same collapse key. */
  async putPushInbox(token: string, collapseKey: string, data: Record<string, string>, deviceId: string | null, keptSeconds: number): Promise<void> {
    await this.request('/rest/v1/rpc/put_push_inbox', {
      method: 'POST',
      body: { p_token: token, p_collapse_key: collapseKey, p_data: data, p_device_id: deviceId, p_kept_seconds: keptSeconds },
    });
  }

  /** The notices waiting in a phone's inbox, oldest first, removed as they are read. */
  async takePushInbox(token: string): Promise<Record<string, string>[]> {
    const result = await this.request('/rest/v1/rpc/take_push_inbox', { method: 'POST', body: { p_token: token } });
    if (!Array.isArray(result)) throw new SupabaseError('Supabase did not return the inbox');
    return result.filter(isRecord).map((message) => Object.fromEntries(
      Object.entries(message).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
    ));
  }

  /** Forgets the inbox notices no phone came for within their day; answers how many. */
  async forgetExpiredPushInbox(): Promise<number> {
    return Number(await this.request('/rest/v1/rpc/forget_expired_push_inbox', { method: 'POST', body: {} }) ?? 0);
  }

  /** Turns a browser's alert for a link off; false when there was none. */
  async removeParcelLinkAlert(linkId: string, endpoint: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/remove_parcel_link_alert', {
      method: 'POST', body: { p_link_id: linkId, p_endpoint: endpoint },
    }) === true;
  }

  /** Whether a browser's alert on the link is still kept: the server ends one with its journey, or once its push service refused it. */
  async parcelLinkAlertActive(linkId: string, endpoint: string): Promise<boolean> {
    const params = query({ select: 'id', link_id: `eq.${linkId}`, endpoint: `eq.${endpoint}`, limit: '1' });
    return rows(await this.request(`/rest/v1/parcel_link_alerts?${params}`)).length > 0;
  }

  /**
   * The scans no link alert has handled yet, one row per alert and scan, with the alert's push credentials:
   * a browser's (`endpoint`), an iPhone's (`apns_token`) or an Android phone's (`fcm_token`, or `app_token` with
   * `app_transport` and a UnifiedPush endpoint and keys), only those of the channels named.
   */
  async listPendingParcelLinkAlerts(
    channels: Record<'web' | 'apns' | 'fcm' | 'unifiedpush' | 'inbox', boolean> = {
      web: true, apns: true, fcm: true, unifiedpush: true, inbox: true,
    },
  ): Promise<JsonObject[]> {
    const named = ([
      ['web', 'endpoint.not.is.null'], ['apns', 'apns_token.not.is.null'], ['fcm', 'fcm_token.not.is.null'],
      ['unifiedpush', 'app_transport.eq.unifiedpush'], ['inbox', 'app_transport.eq.inbox'],
    ] as const).filter(([channel]) => channels[channel]).map(([, filter]) => filter);
    if (named.length === 0) return [];
    const only: Record<string, string> = named.length === 5 ? {} : { or: `(${named.join(',')})` };
    const params = query({ select: '*', ...only, order: 'event_created_at.asc', limit: '1000' });
    return rows(await this.request(`/rest/v1/pending_parcel_link_alerts?${params}`));
  }

  /**
   * The parcels of these links that hide the number from their viewers, by link: each with its number and its carrier
   * data, where the numbers its alerts must not tell are (hiddenNumbers.ts). A link that shows its number is left out.
   */
  async numberHidingParcels(linkIds: string[]): Promise<Map<string, JsonObject>> {
    const ids = [...new Set(linkIds)];
    const pages = Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    const found = await Promise.all(pages.map(async (page) => rows(await this.request(`/rest/v1/parcel_links?${query([
      ['id', `in.(${page.join(',')})`],
      ['show_number', 'is.false'],
      // The carrier and stage find the planned steps the page masks numbers from.
      ['select', 'id,package:packages(tracking_number,carrier,current_stage,carrier_data,last_status_text,tracking_events(description,location))'],
    ])}`))));
    return new Map(found.flat().flatMap((row) => typeof row.id === 'string' && isRecord(row.package) ? [[row.id, row.package]] : []));
  }

  /**
   * What a viewer's alert names in no scan's place, by link: these fields of the parcel's carrier data, which hold the
   * recipient's details, and its scans with the marks of those that held one (privateDetails.ts).
   */
  async linkRecipientDetails(linkIds: string[], keys: readonly string[]): Promise<Map<string, JsonObject>> {
    const ids = [...new Set(linkIds)];
    const pages = Array.from({ length: Math.ceil(ids.length / 100) }, (_, page) => ids.slice(page * 100, page * 100 + 100));
    const fields = keys.map((key) => `${key}:carrier_data->${key}`).join(',');
    const found = await Promise.all(pages.map(async (page) => rows(await this.request(`/rest/v1/parcel_links?${query([
      ['id', `in.(${page.join(',')})`],
      ['select', `id,package:packages(${fields},tracking_events(stage,description,location,private_words:raw_data->private_words,private_place:raw_data->private_place))`],
    ])}`))));
    return new Map(found.flat().flatMap((row) => typeof row.id === 'string' && isRecord(row.package) ? [[row.id, row.package]] : []));
  }

  async recordParcelLinkAlertDeliveries(alertId: string, eventIds: string[]): Promise<void> {
    await this.recordScanReceipts('parcel_link_alert_deliveries', 'alert_id', alertId, eventIds);
  }

  async setParcelLinkAlertFailures(alertId: string, failures: number): Promise<void> {
    await this.request(`/rest/v1/parcel_link_alerts?${query({ id: `eq.${alertId}` })}`, {
      method: 'PATCH', body: { failures }, prefer: 'return=minimal',
    });
  }

  /** Ends a link's alert, or, with `endpoint`, only while its phone still has that UnifiedPush address, as `updateNativePushDevice`. */
  async deleteParcelLinkAlert(alertId: string, endpoint?: string): Promise<void> {
    const params = query({ id: `eq.${alertId}`, ...endpoint && fitsInUrl(endpoint) ? { app_endpoint: `eq.${endpoint}` } : {} });
    await this.request(`/rest/v1/parcel_link_alerts?${params}`, {
      method: 'DELETE', prefer: 'return=minimal',
    });
  }

  /** Forgets a lookup when the key hash matches; a one-off parcel goes with its last link. */
  async forgetParcelLink(linkId: string, ownerKeyHash: string): Promise<{ links: number; packages: number }> {
    return forgotten(await this.request('/rest/v1/rpc/forget_parcel_link', {
      method: 'POST', body: { p_link_id: linkId, p_owner_key_hash: ownerKeyHash },
    }));
  }

  /**
   * Keeps what a reader said of a parcel, or replaces the words of an answer
   * given under the same id within the hour. `full` when the parcel had its
   * day's answers, `closed` when the id belongs to another parcel or answer.
   */
  async recordParcelFeedback(feedback: JsonObject): Promise<'stored' | 'replaced' | 'full' | 'closed'> {
    const result = await this.request('/rest/v1/rpc/record_parcel_feedback', {
      method: 'POST', body: { p_feedback: feedback },
    });
    if (result !== 'stored' && result !== 'replaced' && result !== 'full' && result !== 'closed') {
      throw new SupabaseError('Supabase did not record the parcel feedback');
    }
    return result;
  }

  /** Deletes the answers readers gave more than 90 days ago. Returns how many. */
  async forgetOldParcelFeedback(): Promise<number> {
    return Number(await this.request('/rest/v1/rpc/forget_old_parcel_feedback', { method: 'POST', body: {} }) ?? 0);
  }

  /**
   * Deletes the support cases and routing signals of numbers no parcel has followed for 10
   * days, last checked 10 days ago. Returns how many of each.
   */
  async forgetUnfollowedTrackingReview(): Promise<{ cases: number; signals: number }> {
    const result = await this.request('/rest/v1/rpc/forget_unfollowed_tracking_review', { method: 'POST', body: {} });
    const counts = isRecord(result) ? result : {};
    return { cases: Number(counts.cases ?? 0), signals: Number(counts.signals ?? 0) };
  }

  /**
   * Rewrites today's counts for the usage dashboard, and the additions of the day before. Once an hour, and for the
   * day before at the first call of a day, it also rewrites the provider, carrier health and goal counts, which take
   * seconds and more than the usual 20 s on a busy evening: the database finishes them either way.
   */
  async recordUsageMetrics(): Promise<void> {
    await this.request('/rest/v1/rpc/record_usage_metrics', { method: 'POST', body: {}, timeoutMs: 60_000 });
  }

  /**
   * Counts yesterday's measures of every carrier once it is over (`metrics.carrier_quality_days`), and how soon the
   * parcels of the day before it showed news (`metrics.first_news_days`); later calls find them counted. Rejects when a
   * day of the last week could not be, once the others are.
   */
  async recordCarrierQuality(): Promise<void> {
    const missed = await this.request('/rest/v1/rpc/record_carrier_quality', { method: 'POST', body: {}, timeoutMs: 60_000 });
    if (typeof missed === 'string' && missed) throw new Error(`Daily measures not counted: ${missed}`);
  }

  /** Counts an install as seen today, by the keyed hash of its counting id. */
  /** Counts the parts of a carrier's page read once each, today (`metrics.carrier_page_reads`). */
  async recordCarrierPageReads(page: string, language: string, sections: readonly number[]): Promise<void> {
    await this.request('/rest/v1/rpc/record_carrier_page_reads', {
      method: 'POST',
      body: { p_page: page, p_language: language, p_sections: sections },
    });
  }

  /** Counts one opening of a page in each of its three ranges of time, today (`metrics.opening_times`). */
  async recordOpeningTimes({ page, device, visit, answered, shown, works }: OpeningTimes): Promise<void> {
    await this.request('/rest/v1/rpc/record_opening_times', {
      method: 'POST',
      body: { p_page: page, p_device: device, p_visit: visit, p_answered: answered, p_shown: shown, p_works: works },
    });
  }

  /** Counts one link followed from an email about a parcel; `lastDay` when it reminded of the last day to collect it. */
  async recordEmailFollow(lastDay = false): Promise<void> {
    await this.request('/rest/v1/rpc/record_email_follow', { method: 'POST', body: lastDay ? { p_last_day: true } : {} });
  }

  async recordInstallSeen(install: string, platform: string, signedIn: boolean, parcels: number): Promise<void> {
    await this.request('/rest/v1/rpc/record_install_seen', {
      method: 'POST',
      body: { p_install: install, p_platform: platform, p_signed_in: signedIn, p_parcels: parcels },
    });
  }

  /**
   * The DPD app sessions DPD has not refused, newest first: the scraper takes up
   * the newest, whatever its age, and checks the others for a week after they opened.
   */
  async dpdAppSessions(): Promise<DpdSession[]> {
    return rows(await this.request(`/rest/v1/dpd_app_sessions?${query([
      ['select', 'token,opened_at,checked_at'],
      ['refused_at', 'is.null'],
      ['order', 'opened_at.desc'],
      ['limit', '50'],
    ])}`)).flatMap((row) => {
      const openedAt = Date.parse(String(row.opened_at));
      const checkedAt = typeof row.checked_at === 'string' ? Date.parse(row.checked_at) : Number.NaN;
      if (typeof row.token !== 'string' || !Number.isFinite(openedAt)) return [];
      return [{ token: row.token, openedAt, ...(Number.isFinite(checkedAt) ? { checkedAt } : {}) }];
    });
  }

  /** Saves a DPD app session, replacing what was saved under its token. */
  async saveDpdAppSession(session: DpdSession): Promise<void> {
    const time = (ms: number | undefined) => ms === undefined ? null : new Date(ms).toISOString();
    await this.request(`/rest/v1/dpd_app_sessions?${query({ on_conflict: 'token' })}`, {
      method: 'POST',
      body: [{ token: session.token, opened_at: time(session.openedAt), checked_at: time(session.checkedAt), refused_at: time(session.refusedAt) }],
      prefer: 'resolution=merge-duplicates,return=minimal',
    });
  }

  /** The notices showing now or within the hour, the newest first (app_notices, appNotices.ts). A malformed one is left out. */
  async appNotices(): Promise<StoredAppNotice[]> {
    return rows(await this.request('/rest/v1/rpc/app_notices', { method: 'POST', body: {} })).flatMap((row) => {
      const notice = storedAppNotice(row);
      return notice ? [notice] : [];
    });
  }

  /** The carriers whose own site is down now, each with the time it went down (carrier_outages, carrierOutages.ts). */
  carrierOutages(): Promise<Map<string, string>> { return this.carriersSince('carrier_outages'); }

  /** The carriers that refuse every check now, each with the time of the first refusal (carrier_refusals, carrierOutages.ts). */
  carrierRefusals(): Promise<Map<string, string>> { return this.carriersSince('carrier_refusals'); }

  private async carriersSince(list: 'carrier_outages' | 'carrier_refusals'): Promise<Map<string, string>> {
    const result = await this.request(`/rest/v1/rpc/${list}`, { method: 'POST', body: {} });
    return new Map(rows(result).flatMap((row) => {
      const since = Date.parse(String(row.since));
      return typeof row.carrier === 'string' && Number.isFinite(since) ? [[row.carrier, new Date(since).toISOString()]] : [];
    }));
  }

  /** The scraper adapters' holds still running. */
  async adapterHolds(): Promise<AdapterHold[]> {
    return rows(await this.request(`/rest/v1/scraper_holds?${query([
      ['select', 'key,until,value'],
      ['until', `gt.${new Date().toISOString()}`],
      ['limit', '10000'],
    ])}`)).flatMap((row) => {
      const until = Date.parse(String(row.until));
      if (typeof row.key !== 'string' || !Number.isFinite(until)) return [];
      return [{ key: row.key, until, ...(row.value !== null && row.value !== undefined ? { value: row.value } : {}) }];
    });
  }

  /** Whether the adapters' hold saved under `key` still runs. */
  async adapterHoldRuns(key: string): Promise<boolean> {
    return rows(await this.request(`/rest/v1/scraper_holds?${query([
      ['select', 'key'],
      ['key', `eq.${key}`],
      ['until', `gt.${new Date().toISOString()}`],
      ['limit', '1'],
    ])}`)).length > 0;
  }

  /** Saves an adapter's hold, replacing what was saved under its key. */
  async saveAdapterHold(hold: AdapterHold): Promise<void> {
    await this.request(`/rest/v1/scraper_holds?${query({ on_conflict: 'key' })}`, {
      method: 'POST',
      body: [{ key: hold.key, until: new Date(hold.until).toISOString(), value: hold.value ?? null }],
      prefer: 'resolution=merge-duplicates,return=minimal',
    });
  }

  /** Deletes the adapters' holds that ended. */
  async dropEndedAdapterHolds(): Promise<void> {
    await this.request(`/rest/v1/scraper_holds?${query({ until: `lte.${new Date().toISOString()}` })}`, {
      method: 'DELETE',
      prefer: 'return=minimal',
    });
  }

  /** The version of the newest stored Peek AI model, or null when none is stored. */
  async latestPeekAiModelVersion(): Promise<string | null> {
    const [row] = rows(await this.request(`/rest/v1/peek_ai_models?${query([
      ['select', 'version'], ['order', 'created_at.desc'], ['limit', '1'],
    ])}`));
    return row && typeof row.version === 'string' ? row.version : null;
  }

  /** A stored Peek AI model's document, or null when its version is gone. */
  async peekAiModel(version: string): Promise<unknown> {
    const [row] = rows(await this.request(`/rest/v1/peek_ai_models?${query([
      ['select', 'model'], ['version', `eq.${version}`], ['limit', '1'],
    ])}`));
    return row?.model ?? null;
  }

  /** Stores a case of a Peek AI call the server proves on its own, keeping the first noted for the parcel and day. */
  async notePeekAiCase(found: PeekAiCase): Promise<void> {
    await this.request(`/rest/v1/peek_ai_call_cases?${query({ on_conflict: 'package_id,why,carrier_day' })}`, {
      method: 'POST',
      body: found,
      prefer: 'resolution=ignore-duplicates,return=minimal',
    });
  }

  /** How a Peek AI call turned out on the server's `latest` known cases whose time ended in the last `days` days. */
  async peekAiCallRecord(why: PeekAiCase['why'], latest: number, days: number): Promise<PeekAiCallRecord> {
    const result = await this.request('/rest/v1/rpc/peek_ai_call_record', { method: 'POST',
      body: { p_why: why, p_cases: latest, p_days: days } });
    const cases = isRecord(result) ? result.cases : null;
    const right = isRecord(result) ? result.right : null;
    if (!Number.isInteger(cases) || !Number.isInteger(right)) throw new Error('Peek AI call record is malformed');
    return { cases: cases as number, right: right as number };
  }

  /** Stores Peek AI estimates served, keeping the first of each for the parcel's day; a parcel gone since is skipped. */
  async notePeekAiEstimates(estimates: PeekAiEstimate[]): Promise<number> {
    const noted = await this.request('/rest/v1/rpc/note_peek_ai_estimates', { method: 'POST', body: { p_estimates: estimates } });
    return typeof noted === 'number' ? noted : 0;
  }

  /** Adds the parcels' arrivals and latest checks to the Peek AI estimates still waiting for them: how many changed. */
  async settlePeekAiEstimates(): Promise<number> {
    const settled = await this.request('/rest/v1/rpc/settle_peek_ai_estimates', { method: 'POST', body: {} });
    return typeof settled === 'number' ? settled : 0;
  }

  /**
   * Forgets the lookups past their forget date and the one-off parcels left
   * without a link, the links from accounts stopped 30 days ago (`stopped`),
   * and the alerts of journeys that are over (`alerts`).
   */
  async forgetExpiredParcelLinks(): Promise<{ links: number; packages: number; stopped: number; alerts: number }> {
    const result = await this.request('/rest/v1/rpc/forget_expired_parcel_links', { method: 'POST', body: {} });
    const counts = isRecord(result) ? result : {};
    return { ...forgotten(result), stopped: Number(counts.stopped ?? 0), alerts: Number(counts.alerts ?? 0) };
  }

  /**
   * Yesterday's lookups per client: how many clients, and their median, 90th
   * percentile and maximum. `detection` says the same of the numbers each
   * client had carriers asked about.
   */
  async publicLookupUsageSummary(): Promise<PublicUsageStats & { detection: PublicUsageStats }> {
    const result = await this.request('/rest/v1/rpc/public_lookup_usage_summary', { method: 'POST', body: {} });
    const summary = isRecord(result) ? result : {};
    return { ...usageStats(summary), detection: usageStats(summary.detection) };
  }

  async pendingSyncJobCount(userId?: string | null): Promise<number> {
    const params: Record<string, string> = {
      select: 'id',
      state: 'in.(queued,running)',
      limit: '1000',
    };
    if (userId) params.user_id = `eq.${userId}`;
    return rows(await this.request(`/rest/v1/sync_jobs?${query(params)}`)).length;
  }

  /** A file of a parcel's note: whose it is, its name, type and size; never its bytes. */
  async packageFile(fileId: string): Promise<PackageFileRow | null> {
    const file = rows(await this.request(`/rest/v1/package_files?${query({
      select: 'id,user_id,name,content_type,size', id: `eq.${fileId}`, limit: '1',
    })}`))[0];
    return file && typeof file.user_id === 'string' && typeof file.name === 'string' && typeof file.content_type === 'string'
      ? { id: String(file.id), userId: file.user_id, name: file.name, contentType: file.content_type, size: Number(file.size) || 0 }
      : null;
  }

  /** The bytes of a file of `userId`, or of its thumbnail; null when there are none. */
  async packageFileContent(fileId: string, userId: string, thumbnail: boolean): Promise<Buffer | null> {
    const content = await this.request('/rest/v1/rpc/package_file_content', {
      method: 'POST', body: { p_file_id: fileId, p_user_id: userId, p_thumbnail: thumbnail },
    });
    return typeof content === 'string' && content ? Buffer.from(content, 'base64') : null;
  }
}

/** A file of a parcel's note as the server reads it before serving its bytes. */
export interface PackageFileRow { id: string; userId: string; name: string; contentType: string; size: number }

/** A file to add to a parcel's note, as it is stored (parcelFiles.ts). */
export interface NewPackageFile {
  name: string;
  type: string;
  content: Uint8Array;
  thumbnail: Uint8Array | null;
  width: number | null;
  height: number | null;
}

/** The owner's parcel row with `to_verify: true` in place of its mark to verify (toVerify.ts), and nothing of it once there is none. */
function withToVerify(row: JsonObject): JsonObject {
  if (!('verify_until' in row)) return row;
  const { verify_until: until, ...parcel } = row;
  return until == null ? parcel : { ...parcel, to_verify: true };
}

export class SupabaseUserClient extends SupabaseClient {
  /** The account the token signs in, when the server read it: a review demo parcel reads as its scenario (reviewDemo.ts). */
  ownerId: string | null = null;

  /**
   * The owner's reads carry the parcel's private note and its files (parcelNotes.ts), and whether an email added it
   * from a doubtful code that nothing has confirmed yet (toVerify.ts); nobody else's do.
   */
  protected override packageSelect(): string {
    return `${PACKAGE_SELECT},verify_until,${NOTE_EMBED}`;
  }

  private owned(parcel: JsonObject): JsonObject {
    return withToVerify(withOwnerNote(withReviewDemo(parcel, this.ownerId), this.ownerId));
  }

  override async listPackages(includeArchived = false): Promise<JsonObject[]> {
    return (await super.listPackages(includeArchived)).map((parcel) => this.owned(parcel));
  }

  override async getPackage(packageId: string): Promise<JsonObject | null> {
    const parcel = await super.getPackage(packageId);
    return parcel ? this.owned(parcel) : null;
  }

  /**
   * The account's own newest delivered parcels, archived ones too, which tell the town its parcels are usually
   * delivered to (usualPlace.ts) on a route that serves one parcel.
   */
  async listDeliveredPackages(): Promise<JsonObject[]> {
    return rows(await this.request(`/rest/v1/packages?${query({
      select: PACKAGE_SELECT, current_stage: 'eq.delivered', order: 'created_at.desc', limit: '50',
    })}`)).map((parcel) => withReviewDemo(parcel, this.ownerId));
  }

  override async getPackageByTrackingNumber(trackingNumber: string): Promise<JsonObject | null> {
    const parcel = await super.getPackageByTrackingNumber(trackingNumber);
    return parcel ? this.owned(parcel) : null;
  }

  /**
   * Whether the account follows this number, as getPackageByTrackingNumber finds its parcel and create_account_package
   * refuses it. Every add asks, so it reads the parcel's id alone.
   */
  async followsNumber(trackingNumber: string): Promise<boolean> {
    return rows(await this.request(`/rest/v1/packages?${query({
      select: 'id', or: `(tracking_number.eq.${quoted(trackingNumber)},or${mergedInto('tracking_number', trackingNumber)})`, limit: '1',
    })}`)).length > 0;
  }

  /** Writes the parcel's private note; null or blank deletes its text. False for a parcel that is not the account's. */
  async setPackageNote(packageId: string, note: string | null): Promise<boolean> {
    return await this.request('/rest/v1/rpc/set_package_note', {
      method: 'POST', body: { p_package_id: packageId, p_body: note },
    }) === true;
  }

  /** Removes what the emails said on the owner's parcel, for good. False when the parcel is not the caller's. */
  async removePackageEmailNote(packageId: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/remove_package_email_note', {
      method: 'POST', body: { p_package_id: packageId },
    }) === true;
  }

  /**
   * The owner's answer about one parcel under two numbers: merges the parcel its card suggests (the kept parcel's id),
   * keeps the two apart, undoes the parcel's merge (the id of the parcel put back), or closes its "Merged with" line.
   * Null or false when the parcel is not the caller's or nothing is suggested or merged any more. Undo is refused with
   * 23505 while the other number was added again.
   */
  async answerSameParcel(packageId: string, answer: SameParcelAnswer): Promise<string | boolean | null> {
    const result = await this.request(`/rest/v1/rpc/${SAME_PARCEL_FUNCTIONS[answer]}`, {
      method: 'POST', body: { p_package_id: packageId },
    });
    return typeof result === 'string' || typeof result === 'boolean' ? result : null;
  }

  /**
   * Adds a file to the parcel's note: the stored row, without its bytes. The database refuses past its limits with its
   * own codes (PF001 the parcel's five, PF002 the account's 200 MB, PF003 10 MB, PF004 a type its bytes don't show), and
   * a parcel not the account's with P0002.
   */
  async addPackageFile(packageId: string, file: NewPackageFile): Promise<JsonObject> {
    const added = await this.request('/rest/v1/rpc/add_package_file', {
      method: 'POST',
      body: {
        p_package_id: packageId,
        p_name: file.name,
        p_content_type: file.type,
        p_content: Buffer.from(file.content).toString('base64'),
        p_thumbnail: file.thumbnail ? Buffer.from(file.thumbnail).toString('base64') : null,
        p_width: file.width,
        p_height: file.height,
      },
      timeoutMs: 60_000,
    }).catch(ownedPackageError);
    if (!isRecord(added) || typeof added.id !== 'string') throw new SupabaseError('Supabase did not return the added file');
    return added;
  }

  /** Deletes a file of the account's notes; false when it is not the account's. */
  async deletePackageFile(fileId: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/delete_package_file', { method: 'POST', body: { p_file_id: fileId } }) === true;
  }

  /**
   * Keeps the parcel behind a link in this account, quiet (`muted`) or archived as it was on the device when the account
   * keeps it now. Null when the link is unknown or the caller has no right to it; the database does not say which.
   */
  async claimParcelLink(
    linkId: string,
    ownerKeyHash: string | null,
    label: string,
    note: string | null = null,
    { muted = false, archived = false }: { muted?: boolean; archived?: boolean } = {},
  ): Promise<{ outcome: 'kept' | 'already' | 'quota'; packageId: string | null } | null> {
    let result: unknown;
    try {
      result = await this.request('/rest/v1/rpc/claim_parcel_link', {
        method: 'POST',
        body: {
          p_link_id: linkId, p_owner_key_hash: ownerKeyHash, p_label: label, ...(note ? { p_note: note } : {}),
          ...(muted ? { p_muted: true } : {}), ...(archived ? { p_archived: true } : {}),
        },
      });
    } catch (error) {
      if (error instanceof SupabaseError && error.code === 'P0002') return null;
      throw error;
    }
    if (!isRecord(result) || !(result.outcome === 'kept' || result.outcome === 'already' || result.outcome === 'quota')) {
      throw new SupabaseError('Supabase did not return the kept parcel');
    }
    return { outcome: result.outcome, packageId: typeof result.package_id === 'string' ? result.package_id : null };
  }

  /** Records that the account read its parcels: they keep the full schedule for the next hour. */
  async recordOpened(): Promise<void> {
    await this.request('/rest/v1/rpc/record_account_opened', { method: 'POST', body: {} });
  }

  /** The account opened the parcel: the moment stored (`seen_at`), or null for a parcel that is not its own. */
  async markPackageSeen(packageId: string, newsAt: string | null = null): Promise<string | null> {
    const mark = async (id: string) => {
      const seen = await this.request('/rest/v1/rpc/mark_owned_package_seen', {
        method: 'POST', body: { p_package_id: id, ...(newsAt ? { p_news_at: newsAt } : {}) },
      });
      return typeof seen === 'string' ? seen : null;
    };
    const seen = await mark(packageId);
    if (seen) return seen;
    // A parcel merged into another still answers to its old id.
    const merged = rows(await this.request(`/rest/v1/packages?${query({
      select: 'id', or: mergedInto('package_id', packageId), limit: '1',
    })}`))[0];
    return merged ? await mark(String(merged.id)) : null;
  }

  /** The live link this account shares the parcel through, or null. A parcel of another account is a 404. */
  async packageShare(packageId: string): Promise<ParcelShare | null> {
    const result = await this.request('/rest/v1/rpc/owned_package_share', {
      method: 'POST', body: { p_package_id: packageId },
    }).catch(ownedPackageError);
    return result === null ? null : parcelShare(result);
  }

  /** Shares the parcel: makes its link when none is live, else changes what the live one shows. */
  async sharePackage(
    packageId: string,
    shown: { showNumber?: boolean; gift?: boolean; giftWords?: ParcelShare['giftWords'] },
  ): Promise<ParcelShare & { created: boolean }> {
    const result = await this.request('/rest/v1/rpc/share_owned_package', {
      method: 'POST',
      body: { p_package_id: packageId, p_show_number: shown.showNumber ?? null, p_gift: shown.gift ?? null, p_gift_words: shown.giftWords ?? null },
    }).catch(ownedPackageError);
    return { ...parcelShare(result), created: isRecord(result) && result.created === true };
  }

  /** Stops sharing the parcel; false when it was not shared. */
  async stopPackageShare(packageId: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/stop_owned_package_share', {
      method: 'POST', body: { p_package_id: packageId },
    }).catch(ownedPackageError) === true;
  }

  override async updatePackage(packageId: string, values: JsonObject): Promise<void> {
    const keys = Object.keys(values);
    let changed: unknown;
    if (keys.length === 1 && keys[0] === 'label' && typeof values.label === 'string') {
      changed = await this.request('/rest/v1/rpc/rename_owned_package', {
        method: 'POST',
        body: { p_package_id: packageId, p_label: values.label },
      });
    } else if (keys.length === 1 && keys[0] === 'archived_at') {
      changed = await this.request('/rest/v1/rpc/set_owned_package_archived', {
        method: 'POST',
        body: { p_package_id: packageId, p_archived: values.archived_at != null },
      });
    } else if (
      keys.length === 1
      && keys[0] === 'notifications_muted'
      && typeof values.notifications_muted === 'boolean'
    ) {
      changed = await this.request('/rest/v1/rpc/set_owned_package_notifications_muted', {
        method: 'POST',
        body: { p_package_id: packageId, p_muted: values.notifications_muted },
      });
    } else if (keys.length === 1 && keys[0] === 'email_muted' && typeof values.email_muted === 'boolean') {
      changed = await this.request('/rest/v1/rpc/set_owned_package_email_muted', {
        method: 'POST',
        body: { p_package_id: packageId, p_muted: values.email_muted },
      });
    } else if (keys.length === 1 && keys[0] === 'marked_delivered_at') {
      changed = await this.request('/rest/v1/rpc/set_owned_package_delivered', {
        method: 'POST',
        body: { p_package_id: packageId, p_delivered: values.marked_delivered_at != null },
      });
    } else {
      throw new TypeError('User-scoped package updates must use an approved mutation');
    }
    if (changed !== true) throw new SupabaseError('Package not found', 404, 'P0002');
  }

  async setProviderPostcode(packageId: string, postcode: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/set_owned_package_provider_postcode', {
      method: 'POST', body: { p_package_id: packageId, p_postcode: postcode },
    }) === true;
  }

  async changePackageCarrier(
    packageId: string,
    carrier: string,
    trackingUrl?: string | null,
    dpdPostcode?: string | null,
    phoneDigits: string | null = null,
  ): Promise<boolean> {
    return await this.request('/rest/v1/rpc/change_owned_package_carrier_with_digits', {
      method: 'POST',
      body: {
        p_package_id: packageId,
        p_carrier: carrier,
        p_tracking_url: trackingUrl ?? null,
        p_dpd_postcode: dpdPostcode ?? null,
        p_phone_digits: phoneDigits,
      },
    }) === true;
  }

  override async deletePackage(packageId: string): Promise<boolean> {
    return await this.request('/rest/v1/rpc/delete_owned_package', {
      method: 'POST',
      body: { p_package_id: packageId },
    }) === true;
  }

  async getNotificationPreferences(): Promise<JsonObject> {
    const params = query({
      select: 'enabled_stages,quiet_hours_start,quiet_hours_end,timezone,email_on_delivery,mark_new_updates,clock,distance,show_peek_ai,'
        + 'delivery_postcode,delivery_postcode_country',
      limit: '1',
    });
    const result = rows(await this.request(`/rest/v1/notification_preferences?${params}`));
    const row = result[0] ?? {
      enabled_stages: [...ALL_NOTIFICATION_STAGES],
      quiet_hours_start: null,
      quiet_hours_end: null,
      timezone: 'Europe/Zurich',
      email_on_delivery: null,
      mark_new_updates: false,
      show_peek_ai: true,
      delivery_postcode: null,
      delivery_postcode_country: null,
    };
    return ADVANCED_SWITCH_NAMES.length ? { ...row, advanced_switches: await this.advancedSwitches() } : row;
  }

  /** Saves the account's delivery postcode (Settings), or clears it with null; its other preferences stay. */
  async setDeliveryPostcode(value: { postcode: string; country: string } | null): Promise<JsonObject> {
    let result = await this.request('/rest/v1/rpc/set_owned_delivery_postcode', {
      method: 'POST', body: { p_postcode: value?.postcode ?? null, p_country: value?.country ?? null },
    });
    if (Array.isArray(result) && result.length === 1) [result] = result;
    if (!isRecord(result)) throw new SupabaseError('Supabase did not return notification preferences');
    return result;
  }

  /** The names of the advanced switches the account has on (docs/ADVANCED.md). */
  private async advancedSwitches(): Promise<string[]> {
    const params = query({ select: 'switch', order: 'switch' });
    return rows(await this.request(`/rest/v1/advanced_switches?${params}`))
      .map((row) => row.switch).filter((name): name is string => typeof name === 'string');
  }

  /**
   * `emailOnDelivery` switches the delivery email, `markNewUpdates` the list's mark on a parcel with
   * news, `showPeekAi` Peek AI's own estimates, and `clock` and `distance` are how the account's app shows
   * a time and a distance; left out or null, the stored choice stays. `advanced` switches the named advanced switches
   * on or off and leaves the others.
   */
  async setNotificationPreferences(
    enabledStages: string[] | undefined,
    quietHoursStart: string | null | undefined,
    quietHoursEnd: string | null | undefined,
    timezone: string | undefined,
    emailOnDelivery: boolean | null = null,
    markNewUpdates: boolean | null = null,
    clock: '24' | '12' | null = null,
    distance: 'km' | 'mi' | null = null,
    showPeekAi: boolean | null = null,
    advanced: Record<string, boolean> | null = null,
  ): Promise<JsonObject> {
    let switchedOn: string[] | undefined;
    for (const [name, on] of Object.entries(advanced ?? {})) {
      const answer = await this.request('/rest/v1/rpc/set_owned_advanced_switch', { method: 'POST', body: { p_switch: name, p_on: on } });
      switchedOn = Array.isArray(answer) ? answer.filter((item): item is string => typeof item === 'string') : [];
    }
    // Every save patches the row, so it records whether the save sent a time zone (`timezone_chosen`).
    let result = await this.request('/rest/v1/rpc/patch_owned_notification_preferences', {
      method: 'POST',
      body: {
        p_set_quiet: quietHoursStart !== undefined,
        p_enabled_stages: enabledStages,
        p_quiet_hours_start: quietHoursStart,
        p_quiet_hours_end: quietHoursEnd,
        p_timezone: timezone,
        ...(emailOnDelivery === null ? {} : { p_email_on_delivery: emailOnDelivery }),
        ...(markNewUpdates === null ? {} : { p_mark_new_updates: markNewUpdates }),
        ...(clock === null ? {} : { p_clock: clock }),
        ...(distance === null ? {} : { p_distance: distance }),
        ...(showPeekAi === null ? {} : { p_show_peek_ai: showPeekAi }),
      },
    });
    if (Array.isArray(result) && result.length === 1) [result] = result;
    if (!isRecord(result)) {
      throw new SupabaseError('Supabase did not return notification preferences');
    }
    if (!ADVANCED_SWITCH_NAMES.length) return result;
    return { ...result, advanced_switches: switchedOn ?? await this.advancedSwitches() };
  }

  /** The delivery emails this account was sent: the parcel, when it still exists, what each told, and the time. */
  async listDeliveryEmails(): Promise<Array<{ packageId: string | null; stage: EmailStage; sentAt: string }>> {
    const sent = rows(await this.request('/rest/v1/rpc/owned_delivery_emails', { method: 'POST', body: {} }));
    return sent.filter((email) => typeof email.sent_at === 'string').map((email) => ({
      packageId: typeof email.package_id === 'string' ? email.package_id : null,
      stage: email.stage === 'ready_for_pickup' || email.stage === 'last_day' ? email.stage : 'delivered',
      sentAt: String(email.sent_at),
    }));
  }
}
