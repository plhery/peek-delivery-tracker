import 'server-only';

import { createHash, createHmac, randomBytes } from 'node:crypto';
import { locatePlace } from 'universal-parcel-scraper/places';
import type {
  ApiCarrierId,
  ApiPackageRow,
  ApiEventPlace,
  ApiDeliveryRequest,
  ApiPickupHours,
  ApiImportCharges,
  ApiLikelyCarrier,
  ApiParcelAlerts,
  ApiParcelLink,
  ApiPlannedTrackingEvent,
  ApiPublicPackage,
  ApiCarrierOutage,
  ApiCarrierRefusal,
  ApiPeekAi,
  ApiPublicParcelResponse,
  ApiSyncStatus,
  ApiTrackingEventRow,
} from '../generated/apiContract';
import { carrierRequirements } from '../lib/carriers';
import { paymentPage } from '../lib/importCharges';
import { storedPostcodeCountry } from '../lib/postcodeStored';
import { laterAtOneInstant, parcelStage, tieOrder } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import { clientNetwork, clientSite, json } from './api';
import { appleAppIds } from './appleAppLinks';
import { appFollowsLinks } from './appStoreRelease';
import { AUTOMATIC_CARRIER_IDS, carrierAdapter } from './carriers';
import { emailConfigured } from './email/config';
import { visibleNewsAt, withEventPlaces } from './eventPlaces';
import { numberHint, parcelNumberMask, WORDED_CARRIER_DATA } from './hiddenNumbers';
import type { LookupVerification } from './lookupVerification';
import {
  type AllowanceHolder, allowanceForecast, captureOverallAllowance, captureSharedAllowance, logOperationalEvent, type SharedAllowanceSign,
} from './observability';
import { destinationOf, parcelPrivateValues, senderMayBePrivate, viewerScans, viewerStatusText, withoutTemplate } from './privateDetails';
import { postcodeFindsNothing } from './neededDetail';
import { pushServices } from './push';
import { legacyHosts } from './siteHosts';
import type { PublicAllowance, StoredParcelLink, SupabaseServiceClient } from './supabase';
import { isRecord, type JsonObject } from './types';
import { loadCarrierOutages } from './carrierOutages';
import { carrierQuestion } from './carrierQuestion';
import { suggestedPhoneDigits, withEarlySuggestion, type ClientInputs } from './suggestedInputs';

export { numberHint } from './hiddenNumbers';

/**
 * One parcel through a link: what the link's caller may see, a gift's viewer
 * included, the owner key behind the owner role, the daily lookup
 * allowances, and the reports of an overall allowance running out, which
 * accounts use too.
 */

/** The one answer for an unknown, forgotten, expired or malformed link, and for a wrong key. */
export const PARCEL_UNAVAILABLE = { error: 'Parcel unavailable', code: 'parcel_unavailable' } as const;
/** The answer for a link whose sharing was stopped, to anyone but its owner. */
export const PARCEL_NOT_SHARED = 'Parcel not shared';
/**
 * What every scan of a gift's origin reads until the gift is delivered. The
 * clients translate it (shared/tracking-messages.json).
 */
export const GIFT_ORIGIN_DESCRIPTION = 'Left the sender';

const LINK_ID = /^[2-9A-HJ-NP-Za-km-z]{12}$/;
const OWNER_KEY = /^[A-Za-z0-9_-]{43}$/;
/** A failure code clients translate (`carrier:not_found`); anything else is diagnostic text. */
const SYNC_ERROR_CODE = /^[a-z][a-z_]*(?::[a-z_]+)?$/;
const DEFAULT_LOOKUPS_PER_DAY = 15;
const DEFAULT_LOOKUPS_GLOBAL_PER_DAY = 900;
/** An IPv6 /48's lookups: it can be one customer's, or a mobile network's phones. */
const DEFAULT_LOOKUPS_NETWORK_PER_DAY = 50;
const DEFAULT_DETECTIONS_PER_DAY = 30;
const DEFAULT_DETECTIONS_GLOBAL_PER_DAY = 300;
/**
 * With `PUBLIC_LOOKUPS_BY_INSTALL`, what the app installs that prove themselves may use together
 * from one address (ten installs' allowance) and one IPv6 /48 (twenty): a ceiling for a phone
 * that makes key after key, which a shared network's installs don't reach.
 */
const DEFAULT_APP_LOOKUPS_PER_DAY = 150;
const DEFAULT_APP_LOOKUPS_NETWORK_PER_DAY = 300;
const DEFAULT_APP_DETECTIONS_PER_DAY = 600;
/** The share of an overall allowance past which the server says it is running out. */
const RUNNING_OUT = 0.8;

export function isParcelLinkId(value: unknown): value is string {
  return typeof value === 'string' && LINK_ID.test(value);
}

/** 256 random bits. The server returns the key once and keeps only its hash. */
export function newOwnerKey(): string {
  return randomBytes(32).toString('base64url');
}

/** The stored form of an owner key, or null when the value cannot be one. */
export function ownerKeyHash(key: unknown): string | null {
  return typeof key === 'string' && OWNER_KEY.test(key)
    ? createHash('sha256').update(key).digest('hex')
    : null;
}

/**
 * A day counter's name: a keyed hash of what is counted and the day, so the
 * database never holds an address and a client's days cannot be linked. The
 * key comes from the service-role key, which only the server has.
 */
function dayHash(counted: string, now: Date): string {
  const secret = createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '')
    .update('public-lookup-bucket').digest();
  return createHmac('sha256', secret).update(`${now.toISOString().slice(0, 10)}:${counted}`).digest('hex');
}

/**
 * The daily lookup counter of a client. Without trusted proxy headers every
 * client is `untrusted` and shares one counter, which fails closed. `app`: the
 * counter of the app installs that proved themselves there, apart from it.
 */
export function lookupBucket(ip: string, now: Date, app = false): string {
  return app ? `app:${dayHash(`app:${clientNetwork(ip)}`, now)}` : dayHash(clientNetwork(ip), now);
}

/** The daily lookup counter of an IPv6 client's /48, or null for any other address; `app` as for `lookupBucket`. */
export function lookupNetworkBucket(ip: string, now: Date, app = false): string | null {
  const site = clientSite(ip);
  if (site === null) return null;
  return app ? `network:app:${dayHash(`network:app:${site}`, now)}` : `network:${dayHash(site, now)}`;
}

/**
 * The daily counter of the numbers a client had carriers asked about. Its hash
 * is not the lookup counter's. `app` as for `lookupBucket`.
 */
export function detectionBucket(ip: string, now: Date, app = false): string {
  return app ? `detection:app:${dayHash(`detection:app:${clientNetwork(ip)}`, now)}`
    : `detection:${dayHash(`detection:${clientNetwork(ip)}`, now)}`;
}

/**
 * Whether a request counts on its address's app counters: with
 * `PUBLIC_LOOKUPS_BY_INSTALL=on`, one an install proved with its key (App
 * Attest, or an Android key in `enforce` mode). Its key's own daily allowance
 * was spent as it was checked (`verifyNativeRequest`), so other visitors on
 * its network no longer use up its lookups. Off, the default, every request
 * counts on the counters it shares with them.
 */
export function countsByInstall(verified: LookupVerification | undefined, env: Environment = process.env): boolean {
  return env.PUBLIC_LOOKUPS_BY_INSTALL?.trim().toLowerCase() === 'on' && provenInstall(verified);
}

/** Whether an install proved the request with its key, whose own daily allowance it spent first. */
function provenInstall(verified: LookupVerification | undefined): boolean {
  return verified?.proof === 'app_attest' || verified?.proof === 'key_attestation' || verified?.proof === 'play_integrity';
}

/** What app installs that count apart may use together from one address and one IPv6 /48 a UTC day. */
export function appLimits(env: Environment = process.env) {
  return {
    lookup: {
      perClient: allowance(env.PUBLIC_APP_LOOKUPS_PER_DAY, DEFAULT_APP_LOOKUPS_PER_DAY),
      perNetwork: allowance(env.PUBLIC_APP_LOOKUPS_NETWORK_PER_DAY, DEFAULT_APP_LOOKUPS_NETWORK_PER_DAY),
    },
    detection: { perClient: allowance(env.PUBLIC_APP_DETECTIONS_PER_DAY, DEFAULT_APP_DETECTIONS_PER_DAY) },
  };
}

function allowance(value: string | undefined, fallback: number): number {
  const text = value?.trim() ?? '';
  return /^\d{1,9}$/.test(text) ? Number(text) : fallback;
}

type Environment = Record<string, string | undefined>;

/**
 * Lookups a client, an IPv6 /48 and every client together may make per UTC
 * day; 0 turns lookups off.
 */
export function lookupLimits(env: Environment = process.env): { perClient: number; perNetwork: number; overall: number } {
  const perClient = allowance(env.PUBLIC_LOOKUPS_PER_DAY, DEFAULT_LOOKUPS_PER_DAY);
  return {
    perClient,
    perNetwork: allowance(env.PUBLIC_LOOKUPS_NETWORK_PER_DAY, DEFAULT_LOOKUPS_NETWORK_PER_DAY),
    overall: allowance(env.PUBLIC_LOOKUPS_GLOBAL_PER_DAY, DEFAULT_LOOKUPS_GLOBAL_PER_DAY),
  };
}

/**
 * Numbers a client, and every client together, may have carriers asked about
 * per UTC day before a lookup; 0 leaves detection to a number's shape.
 */
export function detectionLimits(env: Environment = process.env): { perClient: number; overall: number } {
  return {
    perClient: allowance(env.PUBLIC_DETECTIONS_PER_DAY, DEFAULT_DETECTIONS_PER_DAY),
    overall: allowance(env.PUBLIC_DETECTIONS_GLOBAL_PER_DAY, DEFAULT_DETECTIONS_GLOBAL_PER_DAY),
  };
}

/** What this process last claimed to report about each overall allowance, and for which day or hour. */
const reported = new Map<string, string>();

/** An allowance shared by everyone without an account, or by every account. */
export interface OverallAllowance {
  holder: AllowanceHolder;
  kind: 'lookup' | 'detection';
  /** What it counts: a UTC day or a UTC hour. */
  period: 'day' | 'hour';
  limit: number;
  /** The share of it past which it is running out. */
  runningOut: number;
}

/**
 * Says when an overall allowance is running out or used up: used up, everyone
 * who shares it is refused until its day or hour is over. Running out, Sentry
 * hears of it only once the pace so far uses it up before the day or hour is
 * over; until then each server logs it. Each state Sentry hears of is said
 * once per day or hour by the first server to claim it, so a restart or
 * another instance does not say it again; if the database cannot say, this
 * server says it. An allowance of 0 was turned off on purpose and reports nothing.
 */
export async function reportOverallAllowance(
  service: SupabaseServiceClient, allowance: OverallAllowance, used: number, usedUp: boolean, now: Date,
): Promise<void> {
  const { holder, kind, limit } = allowance;
  const state = usedUp ? 'used_up' : used >= limit * allowance.runningOut ? 'running_out' : null;
  if (state === null || limit === 0) return;
  const period = now.toISOString().slice(0, allowance.period === 'day' ? 10 : 13);
  const forecast = state === 'running_out'
    ? allowanceForecast(used, limit, allowance.period === 'day' ? 86_400_000 : 3_600_000, now) : null;
  // An allowance that lasts at the pace so far is nobody's to act on: a log line, and Sentry
  // hears of it once the pace would use it up, later the same day or hour.
  const lasts = forecast !== null && forecast.used_up_at === null;
  const report = `${holder}:${kind}:${state}`;
  const said = lasts ? `${report}:lasts` : report;
  if (reported.get(said) === period) return;
  reported.set(said, period);
  if (!lasts && !await service.claimAllowanceReport(report, period).catch(() => true)) return;
  logOperationalEvent(holder === 'public' ? 'public_allowance' : 'account_allowance',
    { kind, state, used, limit, ...(forecast ? { forecast: forecast.forecast } : {}) },
    state === 'used_up' ? 'error' : lasts ? 'info' : 'warning');
  if (!lasts) captureOverallAllowance(holder, kind, state, { used, limit }, now);
}

/**
 * Counts one lookup against today's allowances: the client's, its IPv6 /48's
 * and everyone's, or for an install that counts apart (`countsByInstall`) its
 * address's and network's app counters and everyone's.
 */
export async function claimLookup(
  service: SupabaseServiceClient, ip: string, now: Date, verified?: LookupVerification,
): Promise<PublicAllowance> {
  const limits = lookupLimits();
  const app = countsByInstall(verified);
  const counted = app ? appLimits().lookup : limits;
  const network = lookupNetworkBucket(ip, now, app);
  const claimed = await service.claimPublicAllowance({
    bucket: lookupBucket(ip, now, app),
    limit: counted.perClient,
    overall: { bucket: 'global', limit: limits.overall },
    network: network === null ? null : { bucket: network, limit: counted.perNetwork },
  });
  await reportOverallAllowance(service, { holder: 'public', kind: 'lookup', period: 'day', limit: limits.overall, runningOut: RUNNING_OUT },
    claimed.overallUsed, !claimed.allowed && claimed.scope === 'global', now);
  if (!app) reportSharedAllowance(verified, claimed, limits, now);
  return claimed;
}

/** The signs of a shared allowance this process said today, and the day it said each. */
const sharedSigns = new Map<SharedAllowanceSign, string>();

/**
 * Says when the lookups an app shares with its network's other visitors held it
 * back, or when an IPv6 /48 has used half of its own: the signs to turn on
 * `PUBLIC_LOOKUPS_BY_INSTALL`. A warning line, and Sentry once a UTC day per
 * server; the app is the one its user-agent names.
 *
 * An address's own allowance held an app back because of others only when the
 * install proved itself: it had lookups of its own left. Any other app (every
 * Android one while attestation only logs) may have used them all itself, which
 * nothing here can tell and no setting changes: `public_lookup_total` counts it.
 */
function reportSharedAllowance(
  verified: LookupVerification | undefined, claimed: PublicAllowance, limits: ReturnType<typeof lookupLimits>, now: Date,
): void {
  const signs: { sign: SharedAllowanceSign; details: Record<string, string | number> }[] = [];
  if (verified?.app && !claimed.allowed && (claimed.scope === 'network' || (claimed.scope === 'bucket' && provenInstall(verified)))) {
    signs.push({ sign: 'app_refused', details: {
      scope: claimed.scope, platform: verified.app, limit: claimed.scope === 'bucket' ? limits.perClient : limits.perNetwork,
    } });
  }
  if (claimed.networkUsed !== undefined && limits.perNetwork > 0 && claimed.networkUsed * 2 >= limits.perNetwork) {
    signs.push({ sign: 'network_half', details: { used: claimed.networkUsed, limit: limits.perNetwork } });
  }
  const day = now.toISOString().slice(0, 10);
  for (const { sign, details } of signs) {
    if (sharedSigns.get(sign) === day) continue;
    sharedSigns.set(sign, day);
    logOperationalEvent('public_allowance', { kind: 'lookup', state: sign, ...details }, 'warning');
    captureSharedAllowance(sign, details);
  }
}

/**
 * Counts one number that carriers are about to be asked about, for its client
 * (or its address's app counter, as for `claimLookup`) and for everyone.
 */
export async function claimDetection(
  service: SupabaseServiceClient, ip: string, now: Date, verified?: LookupVerification,
): Promise<PublicAllowance> {
  const limits = detectionLimits();
  const app = countsByInstall(verified);
  const claimed = await service.claimPublicAllowance({
    bucket: detectionBucket(ip, now, app),
    limit: app ? appLimits().detection.perClient : limits.perClient,
    overall: { bucket: 'detection', limit: limits.overall },
  });
  await reportOverallAllowance(service, { holder: 'public', kind: 'detection', period: 'day', limit: limits.overall, runningOut: RUNNING_OUT },
    claimed.overallUsed, !claimed.allowed && claimed.scope === 'global', now);
  return claimed;
}

export function secondsUntilUtcMidnight(now: Date): number {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(1, Math.ceil((midnight - now.getTime()) / 1_000));
}

/** The answer once a client's lookups for today are used up. `scope` lets a client offer signing in instead of a countdown to midnight. */
export function lookupsUsedUp(now: Date): Response {
  return json(
    { error: 'No lookups are left for today. Sign in to keep going.', scope: 'daily' },
    429,
    { 'Retry-After': String(secondsUntilUtcMidnight(now)) },
  );
}

const text = (value: unknown): value is string => typeof value === 'string' && value !== '';
const flag = (value: unknown): value is boolean => typeof value === 'boolean';
const amount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;

/**
 * The stored carrier details a link may show, each with the type it must
 * have. Everything else stays on the server: routing state and its saved
 * postcodes and private links, probes, the original leg's private link,
 * internal ids and raw histories, and from anyone but the owner whatever the
 * carrier tells of the recipient (SHOWN_TO_OWNER).
 */
const SHOWN_CARRIER_DATA: Record<string, (value: unknown) => boolean> = {
  active_tracking_carrier: text,
  original_carrier: text,
  delivery_carrier: text,
  delivery_announced: flag,
  delivery_unlisted: flag,
  tracking_provider: text,
  carrier_answered: flag,
  carrier_unanswered: flag,
  carrier_listed: flag,
  auto_changed_from: text,
  auto_changed_to: text,
  auto_changed_at: text,
  sender_name: text,
  swiss_post_ready: flag,
  expected_delivery_from: text,
  pickup_point: text,
  dimensions_text: text,
  weight_kg: amount,
  import_charges: isRecord,
  destination_country: text,
  likely_carrier: isRecord,
  // A return the later scans only carry back stays followed: a device's list keeps reading it.
  return_held: flag,
  // Any return is followed for a while: its link can still take an alert.
  return_followed_until: text,
  // So is a delivery only a tracking service reported, in case the carrier disputes it.
  unconfirmed_delivery_until: text,
};
/** The other leg's number, and the one the carrier tracks the parcel by, are tracking numbers too: shown only where the parcel's own is. */
const SHOWN_WITH_NUMBER: Record<string, (value: unknown) => boolean> = {
  active_tracking_number: text,
  original_tracking_number: text,
  delivery_tracking_number: text,
  canonical_tracking_number: text,
};
/**
 * What the carrier tells of the recipient, for the parcel's owner alone, as an account reads it of its own parcels. Nothing
 * in anyone else's answer says that there is more to read.
 */
const SHOWN_TO_OWNER: Record<string, (value: unknown) => boolean> = { receiver_name: text };
/** And, once the parcel is delivered, where it was addressed to and who took it (`withReceivedBy`). */
const SHOWN_TO_OWNER_ONCE_DELIVERED: Record<string, (value: unknown) => boolean> = {
  receiver_address: text,
  signed_by: text,
  signed_by_recipient: flag,
};

/**
 * The carrier details a gift keeps until it is delivered: who carries it,
 * when it arrives and what importing it costs, which its recipient usually
 * pays at the door. Not the sender, nor what would describe the contents or
 * where it waits. A detail a link starts to show later stays out of a gift
 * until it is listed here.
 */
const SHOWN_IN_GIFT = new Set([
  'active_tracking_carrier', 'original_carrier', 'delivery_carrier', 'delivery_announced', 'delivery_unlisted', 'tracking_provider', 'carrier_answered', 'carrier_unanswered', 'carrier_listed', 'auto_changed_from',
  'auto_changed_to', 'auto_changed_at', 'swiss_post_ready', 'expected_delivery_from', 'import_charges', 'destination_country',
  'likely_carrier', 'return_held', 'return_followed_until', 'unconfirmed_delivery_until',
]);

/** What the carrier waits for, without its page for whoever isn't the parcel's owner: nothing for a viewer to answer. */
function shownRequest(request: JsonObject, owner: boolean): ApiDeliveryRequest {
  const { kind, scan, who, carrier, url, until } = request as unknown as ApiDeliveryRequest;
  return { kind, scan, who, ...carrier ? { carrier } : {}, ...owner && url ? { url } : {}, ...until ? { until } : {} };
}

const IMPORT_CHARGE_AMOUNTS = ['customs', 'carrier_fee', 'carrier_fee_online'] as const;

/**
 * Import charges with the members a link shows; none without a currency or anything they say. The page to pay them names
 * the parcel's number: only whoever is shown the number gets it.
 */
function shownImportCharges(value: unknown, numberShown: boolean): ApiImportCharges | undefined {
  if (!isRecord(value) || typeof value.currency !== 'string' || !/^[A-Z]{3}$/.test(value.currency)) return undefined;
  const charges: ApiImportCharges = { currency: value.currency };
  for (const key of IMPORT_CHARGE_AMOUNTS) {
    const sum = value[key];
    if (amount(sum)) charges[key] = sum;
  }
  if (flag(value.paid)) charges.paid = value.paid;
  if (text(value.status_code) && value.status_code.length <= 60) charges.status_code = value.status_code;
  const page = numberShown ? paymentPage(value) : null;
  if (page) charges.payment_url = page.url;
  return Object.keys(charges).length > 1 ? charges : undefined;
}

/** The carrier a number's own format points to, out of the routing state that otherwise stays on the server. */
function shownLikelyCarrier(routing: unknown): ApiLikelyCarrier | undefined {
  const likely = isRecord(routing) ? routing.likely_carrier : undefined;
  return isRecord(likely) && text(likely.carrier) && text(likely.since)
    ? { carrier: likely.carrier as ApiCarrierId, since: likely.since } : undefined;
}

/** Failures in which the carrier said nothing about the number: a bot check, a refusal to serve, an unreadable page, a lost connection. */
const UNANSWERED_KINDS = new Set(['verification', 'rate_limited', 'schema', 'transport']);

/**
 * Whether the parcel's own carrier gave no answer to its newest lookup, out of the routing state that otherwise stays on
 * the server. A carrier that said it does not know the number, or asked for an input, answered. One only universal
 * providers track is never asked itself: when they have nothing, it said nothing.
 */
function shownCarrierUnanswered(routing: unknown): true | undefined {
  if (!isRecord(routing) || !text(routing.configured_carrier) || !isRecord(routing.failures)) return undefined;
  const own = routing.configured_carrier;
  if (own !== 'unknown' && !(AUTOMATIC_CARRIER_IDS.has(own) && carrierAdapter(own) !== 'universal')) return true;
  const failure = routing.failures[own];
  return isRecord(failure) && UNANSWERED_KINDS.has(String(failure.kind)) ? true : undefined;
}

/**
 * The carrier's details of the recipient that this reader is shown: its owner's alone, by the stage the page shows
 * (`served`). Of the stored details, which can be of any type here, the stage depends on `return_held` alone.
 */
function recipientDetails(served: JsonObject, owner: boolean): Record<string, (value: unknown) => boolean> {
  if (!owner) return {};
  const held = isRecord(served.carrier_data) && served.carrier_data.return_held === true;
  const shown = toParcel({ ...served, carrier_data: held ? { return_held: true } : {} } as unknown as ApiPackageRow);
  return parcelStage(shown) === 'delivered' ? { ...SHOWN_TO_OWNER, ...SHOWN_TO_OWNER_ONCE_DELIVERED } : SHOWN_TO_OWNER;
}

/**
 * Whether the parcel's own carrier has its order and no scan (`listed`), out of the same routing state: it lists the
 * number, so nobody needs to check it, and the sender still has the parcel.
 */
function shownCarrierListed(routing: unknown): true | undefined {
  if (!isRecord(routing) || !text(routing.configured_carrier) || !isRecord(routing.failures)) return undefined;
  const failure = routing.failures[routing.configured_carrier];
  return isRecord(failure) && failure.listed === true ? true : undefined;
}

/** The carrier details written in words, which can name a number, and those of the recipient this reader is shown (`recipient`). */
function publicCarrierData(
  value: unknown, numberShown: boolean, senderShown: boolean, wrapped: boolean, told: (text: string) => string,
  recipient: Record<string, (value: unknown) => boolean>,
): ApiPublicPackage['carrier_data'] {
  // A member of the import charges a later scraper release adds stays on the server too.
  const stored: Record<string, unknown> = isRecord(value)
    ? { ...value, import_charges: shownImportCharges(value.import_charges, numberShown), likely_carrier: shownLikelyCarrier(value.routing),
      carrier_unanswered: shownCarrierUnanswered(value.routing), carrier_listed: shownCarrierListed(value.routing) } : {};
  const shown = { ...SHOWN_CARRIER_DATA, ...numberShown ? SHOWN_WITH_NUMBER : {}, ...recipient };
  return Object.fromEntries(Object.entries(shown)
    .filter(([key, valid]) => valid(stored[key]) && (!wrapped || SHOWN_IN_GIFT.has(key)) && (senderShown || key !== 'sender_name'))
    .map(([key]) => [key, WORDED_CARRIER_DATA.includes(key) ? told(String(stored[key])) : stored[key]]));
}

function eventTime(event: ApiTrackingEventRow): number {
  const time = Date.parse(event.occurred_at);
  return Number.isFinite(time) ? time : 0;
}

/** A country as a scan's place: its label point, and nothing more precise. */
function countryPlace(country: string): ApiTrackingEventRow['place'] {
  try {
    const place = locatePlace(country);
    if (place?.precision !== 'country' || place.country !== country) return null;
    return { latitude: place.latitude, longitude: place.longitude, precision: 'country', country, name: place.name };
  } catch {
    return null;
  }
}

/**
 * The journey of a gift as its viewer sees it until it is delivered: where it
 * comes from stays a country.
 *
 * - Scans from before the carrier had the parcel (`pending`, `registered`) are
 *   left out. A scan in no stage (`pending`) from after its first scan in a later
 *   stage is the carrier's news, a notice after a missed attempt, say, and is
 *   shown as the parcel's own page shows it.
 * - The origin country is the country of the earliest located scan.
 * - When the parcel leaves that country, or is bound for another one, every
 *   scan located in the origin country is blurred, and so is every scan
 *   without a place from before the parcel was first seen elsewhere.
 * - When the journey stays in one country, or no scan is located, only the
 *   `accepted` scans are blurred: the rest is the way to the recipient.
 *
 * A blurred scan keeps its time and stage. Its description becomes
 * GIFT_ORIGIN_DESCRIPTION, without the common scan it was, its location the origin country's code and its
 * place that country, without a town or the carrier's point.
 */
export function giftEvents(
  events: readonly ApiTrackingEventRow[],
  destinationCountry: string | null,
): ApiTrackingEventRow[] {
  const journey = [...events].sort((a, b) => eventTime(a) - eventTime(b)
    || laterAtOneInstant({ stage: b.stage, tie: b.tie_order }, { stage: a.stage, tie: a.tie_order })
    || a.id.localeCompare(b.id));
  const origin = journey.find((event) => event.place)?.place?.country ?? null;
  const abroad = origin === null ? -1 : journey.findIndex((event) => event.place && event.place.country !== origin);
  const leavesOrigin = origin !== null && (abroad !== -1 || (destinationCountry !== null && destinationCountry !== origin));
  const position = new Map(journey.map((event, index) => [event, index]));
  const blurred = (event: ApiTrackingEventRow): boolean => {
    if (!leavesOrigin) return event.stage === 'accepted';
    if (event.place) return event.place.country === origin;
    return abroad === -1 || position.get(event)! < abroad;
  };
  const taken = journey.findIndex((event) => event.stage !== 'pending' && event.stage !== 'registered');
  const place = origin === null ? null : countryPlace(origin);
  return events
    .filter((event) => event.stage !== 'registered' && (event.stage !== 'pending' || (taken !== -1 && position.get(event)! > taken)))
    .map((event) => blurred(event)
      ? { ...withoutTemplate(event), description: GIFT_ORIGIN_DESCRIPTION, location: origin, place }
      : event);
}

/**
 * Whether this server sends browser notifications, and the key a browser
 * subscribes with. A push configuration that does not load reads as none: a
 * parcel is still shown. `email` says whether the server emails accounts when
 * a parcel is delivered, which a link's page offers with signing in. `app`
 * says whether the iPhone app on the App Store notifies for a link without an
 * account, and `appOrigin` where a link opens it from this site's pages.
 */
export function parcelAlerts(service: SupabaseServiceClient): ApiParcelAlerts {
  const email = emailConfigured();
  try {
    const { web, native } = pushServices(service);
    const app = native !== null && appFollowsLinks();
    const legacy = app && appleAppIds().length > 0 ? legacyHosts()[0] : undefined;
    return {
      available: web !== null, vapidPublicKey: web?.publicKey ?? null, email,
      ...(app ? { app, appOrigin: legacy ? `https://${legacy}` : null } : {}),
    };
  } catch {
    return { available: false, vapidPublicKey: null, email };
  }
}

const optionalText = (value: unknown): string | null => typeof value === 'string' ? value : null;

function later(first: unknown, second: unknown): string {
  const [a, b] = [String(first ?? ''), String(second ?? '')];
  return Date.parse(b) > Date.parse(a) || !Number.isFinite(Date.parse(a)) ? b : a;
}

function isoTime(value: unknown): string | null {
  const time = Date.parse(String(value ?? ''));
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}

/**
 * The delivery postcode another carrier holding a lookup's parcel asks for, or
 * its own carrier when the lookup has none, which its owner may add
 * (`routing.input_needed`). Otherwise, for a lookup filed under no carrier, the
 * carrier its number points to that can't be asked without the postcode
 * (`routing.input_suggested`, trackingRouting.ts's suggestedInput), which may
 * have the parcel, or, for an app that can ask for them, the one that shows its
 * number only with the last 4 digits of a phone (suggestedInputs.ts, from the
 * stored row). The
 * carrier's name and the input, nothing it told about the parcel. Beside a suggestion or without one, an app that can
 * ask it is given "Do you know who delivers it?" (carrierQuestion.ts). Both come once a first check has run for a while,
 * whether or not it has ended.
 */
function inputAsked(row: JsonObject, found: JsonObject, inputs: ClientInputs): Pick<ApiParcelLink, 'inputNeeded' | 'inputSuggested' | 'carrierQuestion'> {
  const routingOf = ({ carrier_data: data }: JsonObject) => isRecord(data) && isRecord(data.routing) ? data.routing : {};
  const routing = routingOf(row);
  if (row.one_off !== true || row.current_stage === 'delivered' || row.current_stage === 'returned') return {};
  const needed = routing.input_needed;
  if (isRecord(needed) && needed.field === 'dpdPostcode' && typeof needed.carrier === 'string'
    && (needed.carrier !== row.carrier || !String(row.dpd_postcode ?? '').trim())) {
    return { inputNeeded: { carrier: needed.carrier as ApiCarrierId, field: 'dpdPostcode' } };
  }
  const stored = withEarlySuggestion(found);
  const digits = inputs.phoneDigits ? suggestedPhoneDigits(stored) : undefined;
  const question = inputs.carrierQuestion ? carrierQuestion(stored, digits?.carrier) : undefined;
  const asked = question ? { carrierQuestion: question } : {};
  const suggested = (stored === found ? routing : routingOf(stored)).input_suggested;
  if (row.carrier === 'unknown' && !isRecord(needed) && isRecord(suggested) && suggested.field === 'dpdPostcode'
    && typeof suggested.carrier === 'string') return { inputSuggested: { carrier: suggested.carrier as ApiCarrierId, field: 'dpdPostcode' }, ...asked };
  return { ...(digits ? { inputSuggested: digits } : {}), ...asked };
}

/**
 * What the owner of a lookup reads of its postcodes, as an account reads its own parcel's: the delivery postcode its
 * carrier was given (`postcode`), with what that carrier made of it while the parcel is on its way, and a tracking
 * service's ask for one (`providerInputNeeded`), naming the lookup's own postcode when the service was sent it and asked
 * all the same. Nobody else reads them: a postcode is the recipient's.
 */
function ownerPostcodes(row: JsonObject): Pick<ApiParcelLink, 'postcode' | 'providerInputNeeded'> {
  if (row.one_off !== true) return {};
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const routing = isRecord(data.routing) ? data.routing : {};
  const open = row.current_stage !== 'delivered' && row.current_stage !== 'returned';
  const postcode = typeof row.dpd_postcode === 'string' ? row.dpd_postcode.trim() : '';
  const country = storedPostcodeCountry(data, postcode);
  const refused = open && ((isRecord(routing.postcode_refused) && routing.postcode_refused.carrier === row.carrier)
    || (row.marked_delivered_at == null && postcodeFindsNothing(row)));
  const unverified = open && data.dpd_postcode_verified === false;
  const needed = open && isRecord(routing.provider_input_needed) && routing.provider_input_needed.field === 'dpdPostcode'
    && typeof routing.provider_input_needed.provider === 'string' ? routing.provider_input_needed : null;
  const refusedPostcode = needed && typeof needed.refused_postcode === 'string' && postcode
    && needed.refused_postcode.trim() === postcode ? postcode : '';
  return {
    ...(postcode ? { postcode: {
      postcode, ...(country ? { country } : {}), ...(refused ? { refused: true } : {}), ...(unverified ? { verified: false } : {}),
    } } : {}),
    ...(needed ? { providerInputNeeded: {
      provider: String(needed.provider), field: 'dpdPostcode' as const, ...(refusedPostcode ? { refusedPostcode } : {}),
    } } : {}),
  };
}

/**
 * The phone digits the owner of a lookup gave and its carrier refused, while the parcel is on its way: they read them on
 * their page and give others. Nobody else reads them: they are the recipient's or the sender's.
 */
function ownerRefusedDigits(row: JsonObject): Pick<ApiParcelLink, 'refusedPhoneDigits'> {
  if (row.one_off !== true || row.current_stage === 'delivered' || row.current_stage === 'returned') return {};
  const routing = isRecord(row.carrier_data) && isRecord(row.carrier_data.routing) ? row.carrier_data.routing : {};
  const refused = isRecord(routing.phone_digits_refused) && routing.phone_digits_refused.carrier === row.carrier;
  return refused && typeof row.phone_digits === 'string' && row.phone_digits ? { refusedPhoneDigits: row.phone_digits } : {};
}

/**
 * What the carrier of a lookup shows more with, and the lookup was made without: the delivery postcode (the catalog's
 * `showsMore`: DPD, Evri, J&T Germany; DHL while the parcel waits at a place it has not named, `servedPickupAsk`), or the last digits of a phone (its `phoneDigits`: J&T China, JD Logistics). Once a
 * check has run and while the parcel is on its way, its owner is asked for it, as an account's parcel page asks
 * (ParcelDetail.tsx): for one of the two, the postcode first as there, though no carrier takes both. Not when the check
 * asked for it itself, which its error says.
 */
function ownerInputShowsMore(row: JsonObject, pickupAsked: boolean): Pick<ApiParcelLink, 'postcodeShowsMore' | 'phoneDigitsShowMore'> {
  if (row.one_off !== true || row.current_stage === 'delivered' || row.current_stage === 'returned' || row.last_synced_at == null
    || row.sync_error === 'carrier:input_required') return {};
  const inputs = carrierRequirements(String(row.carrier) as ApiCarrierId, String(row.tracking_number ?? ''));
  // The postcode not before a scan: the carrier is asked with it first (linkPostcodes.ts), and refuses any for a number it
  // doesn't know yet. The digits before one too: without them such a carrier may show nothing at all.
  if (row.current_stage !== 'pending' && !String(row.dpd_postcode ?? '').trim()
    && (pickupAsked || inputs.some(({ field, showsMore }) => field === 'dpdPostcode' && showsMore))) return { postcodeShowsMore: true };
  return !row.phone_digits && inputs.some(({ field }) => field === 'phoneDigits') ? { phoneDigitsShowMore: true } : {};
}

/** Whether the link is a gift still on its way for this caller: everyone but the owner, until the parcel is delivered. */
export function isWrappedGift({ link, package: row }: StoredParcelLink): boolean {
  return link.gift === true && link.owner !== true && row.current_stage !== 'delivered';
}

/**
 * Explicit projection of a link and its package row: a column or a stored key
 * added later is never published by accident. The owner key and its hash are
 * not part of the input.
 *
 * A gift on its way shows its viewer less: no sender, weight, size or pickup
 * point, no carrier status line, a masked number whatever the link shows
 * otherwise, and the journey of giftEvents. Delivered, it is a link like any
 * other. Its owner always sees everything.
 *
 * Whoever is not shown the number does not read it in the carrier's words
 * either, nor another number of the parcel: the scans, planned and written
 * steps, status line and worded carrier details mask them (`parcelNumberMask`),
 * as a link's alerts do.
 *
 * Nor does anyone but the owner read the recipient's details or the courier's:
 * a delivery reads "Delivered", a scan that names who signed, the recipient,
 * the courier, a code that collects the parcel or the number of its door keeps
 * its stage without its words, and a place or status line that does is left
 * out (`viewerScan`), nor who the carrier says it is for, where, and who took it
 * (`recipientDetails`), nor the town it is addressed to (`destination_place`),
 * nor a sender who can be a private person (`senderMayBePrivate`), nor the shop's
 * site a guest's app imported it from (`shop`). A parcel only the phone
 * follows shows the phone's readings as its scans, masked alike.
 */
export function publicParcelResponse(
  found: StoredParcelLink, alerts: ApiParcelAlerts,
  { peekAi = true, inputs = { phoneDigits: false } }: { peekAi?: boolean | 'uncounted'; inputs?: ClientInputs } = {},
): ApiPublicParcelResponse {
  const { link } = found;
  const owner = link.owner === true;
  const wrapped = isWrappedGift(found);
  // As every client is served it: a placeholder number's parcel without what was stored from it, for one.
  const row = withEventPlaces(found.package, { peekAi: !wrapped && peekAi, destination: owner, storedLink: false });
  const numberShown = owner || (link.show_number === true && !wrapped);
  const trackingNumber = String(row.tracking_number ?? '');
  const storedEvents = Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord) : [];
  const storedPlanned = Array.isArray(row.planned_events) ? row.planned_events.filter(isRecord) : [];
  const storedWritten = Array.isArray(row.written_ahead_events) ? row.written_ahead_events.filter(isRecord) : [];
  const carrierData = isRecord(row.carrier_data) ? row.carrier_data : {};
  // The numbers as stored: a placeholder number's parcel is served without its carrier data, not without its steps.
  const told = numberShown ? (value: string) => value
    : parcelNumberMask(found.package, [...storedEvents, ...storedPlanned, ...storedWritten]);
  const toldText = (value: unknown): string | null => typeof value === 'string' ? told(value) : null;
  const template = ({ template: named }: JsonObject) => isRecord(named) && typeof named.id === 'string' && typeof named.language === 'string'
    ? { template: { id: named.id, language: named.language } } : {};
  const events = storedEvents.map((event): ApiTrackingEventRow => ({
    id: String(event.id),
    package_id: String(event.package_id),
    stage: event.stage as ApiTrackingEventRow['stage'],
    description: told(String(event.description ?? '')),
    location: toldText(event.location),
    occurred_at: String(event.occurred_at),
    // The day of a scan its carrier dated without a time, or that a check alone saw: without it a clock nobody gave shows.
    ...(typeof event.day === 'string' ? { day: event.day } : {}),
    ...(event.observed === true ? { observed: true } : {}),
    place: (isRecord(event.place) ? event.place : null) as ApiTrackingEventRow['place'],
    // How the place's words read, as an account is told ("SH" on a line from China is Shanghai, not St Helena); a gift on its way says less.
    ...(!wrapped && isRecord(event.written_place) && typeof event.location === 'string' && told(event.location) === event.location
      ? { written_place: event.written_place as unknown as ApiTrackingEventRow['written_place'] } : {}),
    ...(typeof event.relay_of === 'string' ? { relay_of: event.relay_of } : {}),
    ...(typeof event.first_of_run === 'string' ? { first_of_run: event.first_of_run } : {}),
    // Whose words they are, where the parcel has scans of more than one carrier; a gift on its way quotes none.
    ...(!wrapped && typeof event.carrier === 'string' ? { carrier: event.carrier as ApiTrackingEventRow['carrier'] } : {}),
    ...(typeof event.recipient_action === 'string' ? { recipient_action: event.recipient_action as ApiTrackingEventRow['recipient_action'] } : {}),
    ...(tieOrder(event.tie_order) >= 0 ? { tie_order: tieOrder(event.tie_order) } : {}),
    ...(event.timed_position === true ? { timed_position: true } : {}),
    ...template(event),
    ...(typeof event.wording_language === 'string' ? { wording_language: event.wording_language } : {}),
  }));
  const step = (stored: JsonObject): ApiPlannedTrackingEvent => ({
    description: told(String(stored.description ?? '')), stage: String(stored.stage ?? 'in_transit') as ApiTrackingEventRow['stage'],
    location: toldText(stored.location), occurred_at: String(stored.occurred_at ?? ''),
    ...(typeof stored.day === 'string' ? { day: stored.day } : {}),
    ...(typeof stored.expires_at === 'string' ? { expires_at: stored.expires_at } : {}),
    ...template(stored),
    place: (isRecord(stored.place) ? stored.place : null) as ApiPlannedTrackingEvent['place'],
  });
  const recipient = parcelPrivateValues(carrierData, found.package.tracking_events, told);
  const shown = <T extends ApiTrackingEventRow | ApiPlannedTrackingEvent>(scans: T[]): T[] => owner ? scans : viewerScans(scans, recipient, destinationOf(carrierData));
  const planned = shown(storedPlanned.map(step));
  const written = shown(storedWritten.map(step));
  const viewed = shown(events);
  const news = wrapped ? null : viewed.length === events.length ? row.news_at
    : visibleNewsAt(found.package, new Set(viewed.map((event) => event.id)));
  const destination = typeof carrierData.destination_country === 'string' && /^[A-Za-z]{2}$/.test(carrierData.destination_country)
    ? carrierData.destination_country.toUpperCase() : null;
  const pickupAsked = row.pickup_postcode_asked === true;
  const showsMore = owner ? ownerInputShowsMore(found.package, pickupAsked) : {};
  const shownLink: ApiParcelLink = {
    id: String(link.id),
    role: owner ? 'owner' : 'viewer',
    kind: link.shared === true ? 'shared' : 'lookup',
    createdAt: isoTime(link.created_at) ?? '',
    forgetAt: isoTime(link.forget_at),
    numberShown,
    // The owner always reads the number: this is what the link's viewers are shown.
    ...(owner ? { showNumber: link.show_number === true } : {}),
    // A gift cannot be kept by its recipient before it arrives: its number is not shown.
    canKeep: numberShown,
    gift: link.gift === true,
    ...((owner || (link.gift === true && !wrapped)) && isRecord(link.gift_words)
      ? { giftWords: {
        name: optionalText(link.gift_words.name), note: optionalText(link.gift_words.note), from: optionalText(link.gift_words.from),
        ...(typeof link.gift_words.shop === 'string' ? { shop: link.gift_words.shop } : {}),
        ...(link.gift_words.early === true ? { early: true } : {}),
      } }
      // A gift whose sender shows its note early: the note and who it is from, what is inside still kept for delivery.
      : wrapped && isRecord(link.gift_words) && link.gift_words.early === true
        ? { giftWords: {
          name: null, note: optionalText(link.gift_words.note), from: optionalText(link.gift_words.from), early: true,
        } } : {}),
    // The stored link's own `shared` says that it belongs to an account: the kind above.
    shared: link.stopped !== true,
    alerts,
    ...(owner ? inputAsked(row, found.package, inputs) : {}),
    ...(owner ? { ...ownerPostcodes(found.package), ...ownerRefusedDigits(found.package), ...showsMore } : {}),
  };
  return {
    link: shownLink,
    package: {
      id: String(row.id),
      tracking_number: numberShown ? trackingNumber : null,
      number_hint: numberShown ? null : numberHint(trackingNumber),
      // A name stays on the device that chose it.
      label: '',
      carrier: String(row.carrier) as ApiCarrierId,
      // A parcel several lookups share does not say when the first one was made.
      created_at: later(row.created_at, link.created_at),
      expected_delivery: optionalText(row.expected_delivery),
      // A wrapped gift says nothing of a day it missed.
      ...(!wrapped && typeof row.expected_delivery_passed === 'string' ? { expected_delivery_passed: row.expected_delivery_passed } : {}),
      // Nor when its round was over.
      ...(!wrapped && typeof row.delivery_round_ends_at === 'string' ? { delivery_round_ends_at: row.delivery_round_ends_at } : {}),
      ...(!wrapped && typeof row.delivery_round_over_at === 'string' ? { delivery_round_over_at: row.delivery_round_over_at } : {}),
      // Nor where that round goes.
      ...(!wrapped && row.round_to_pickup_point === true ? { round_to_pickup_point: true } : {}),
      // Nor until when it waits.
      ...(!wrapped && typeof row.pickup_deadline === 'string' ? { pickup_deadline: row.pickup_deadline } : {}),
      ...(!wrapped && typeof row.waiting_scan === 'string' ? { waiting_scan: row.waiting_scan } : {}),
      ...(!wrapped && isRecord(row.pickup_hours) ? { pickup_hours: row.pickup_hours as unknown as ApiPickupHours } : {}),
      // Nor what its carrier waits for. Only the parcel's owner gets the page to answer on.
      ...(!wrapped && isRecord(row.delivery_request) ? { delivery_request: shownRequest(row.delivery_request, owner) } : {}),
      // Nor that it is on its way back.
      ...(!wrapped && typeof row.return_scan === 'string' ? { return_scan: row.return_scan } : {}),
      // Which says "Sent back" where it does say it is returned.
      ...(row.sent_back === true && (!wrapped || typeof row.return_scan !== 'string') ? { sent_back: true } : {}),
      // Nor why it goes or went back.
      ...(!wrapped && typeof row.return_reason_scan === 'string' && viewed.some((event) => event.id === row.return_reason_scan)
        ? { return_reason_scan: row.return_reason_scan } : {}),
      // What its carrier needs before it shows anything is its owner's to give, on the link's page.
      ...(owner && row.one_off === true && (row.needs_detail === 'postcode' || row.needs_detail === 'phone_digits') ? { needs_detail: row.needs_detail } : {}),
      // Nor what its carrier wrote since.
      ...(!wrapped && typeof row.latest_notice === 'string' && viewed.some((event) => event.id === row.latest_notice)
        ? { latest_notice: row.latest_notice } : {}),
      // Nor when Peek thinks it will come.
      ...(!wrapped && isRecord(row.peek_ai) ? { peek_ai: row.peek_ai as unknown as ApiPeekAi } : {}),
      // The carrier's status line can name the place the newest scan was made.
      last_status_text: wrapped ? null : owner ? toldText(row.last_status_text)
        : viewerStatusText(toldText(row.last_status_text), row.current_stage, recipient, destinationOf(carrierData)),
      last_synced_at: optionalText(row.last_synced_at),
      ...(typeof row.checked_at === 'string' ? { checked_at: row.checked_at } : {}),
      // A wrapped gift tells no scan, nor a check on its way to one.
      ...(!wrapped && typeof row.checking_since === 'string' ? { checking_since: row.checking_since } : {}),
      ...(!wrapped && typeof row.checking_since === 'string' && (row.checking_reason === 'opened' || row.checking_reason === 'refresh')
        ? { checking_reason: row.checking_reason } : {}),
      ...(!wrapped && typeof row.checking_since === 'string' && row.checking_queued === true ? { checking_queued: true } : {}),
      sync_status: String(row.sync_status) as ApiSyncStatus,
      sync_error: typeof row.sync_error === 'string' && SYNC_ERROR_CODE.test(row.sync_error) ? row.sync_error : null,
      // A stored link is always a private credential (Planzer, Dachser, a Freightways sender's account), and a postcode is the recipient's.
      tracking_url: null,
      dpd_postcode: null,
      carrier_data: publicCarrierData(carrierData, numberShown, owner || !senderMayBePrivate(row), wrapped, told, recipientDetails(row, owner)),
      archived_at: null,
      notifications_muted: false,
      tracking_events: wrapped ? giftEvents(viewed, destination) : viewed,
      // When its latest scan arrived, for a device to tell what is new since it last opened the link. A wrapped gift tells no scan.
      ...(typeof news === 'string' ? { news_at: news } : {}),
      // A wrapped gift tells nothing of where its parcel is going before it gets there.
      ...(!wrapped && planned.length ? { planned_events: planned } : {}),
      ...(!wrapped && typeof row.written_ahead_by === 'string' ? { written_ahead_by: row.written_ahead_by as ApiCarrierId } : {}),
      ...(!wrapped && written.length ? { written_ahead_events: written } : {}),
      ...(!wrapped && typeof row.checks_stopped_at === 'string' ? { checks_stopped_at: row.checks_stopped_at } : {}),
      // The carrier's own page names the number: a viewer not shown it reads only that the carrier's site is down or refuses Peek.
      ...(!wrapped && isRecord(row.carrier_outage) ? {
        carrier_outage: (numberShown ? row.carrier_outage : { carrier: row.carrier_outage.carrier, since: row.carrier_outage.since }) as unknown as ApiCarrierOutage,
      } : {}),
      ...(!wrapped && isRecord(row.carrier_refusal) ? {
        carrier_refusal: (numberShown ? row.carrier_refusal : { carrier: row.carrier_refusal.carrier, since: row.carrier_refusal.since }) as unknown as ApiCarrierRefusal,
      } : {}),
      // Said beside the link's `postcodeShowsMore`, for the page's words.
      ...(pickupAsked && showsMore.postcodeShowsMore ? { pickup_postcode_asked: true } : {}),
      ...(owner && isRecord(row.destination_place) ? { destination_place: row.destination_place as unknown as ApiEventPlace } : {}),
      // The site a guest's app imported the parcel from, and when it last read it: the owner's alone.
      ...(owner && isRecord(row.shop) ? { shop: row.shop as unknown as NonNullable<ApiPublicPackage['shop']> } : {}),
    },
  };
}

/** What someone holding only the link gets: the parcel as a viewer sees it, or why not. */
export type ViewerParcel =
  | {
    status: 'shown'; parcel: ApiPublicParcelResponse; wrappedGift: boolean;
    /** Whether Peek AI doubts the carrier's date, which the page writes beside it. Asking is not showing its estimate. */
    doubted: () => boolean;
  }
  | { status: 'stopped' }
  | { status: 'unavailable' };

/**
 * A link as a viewer sees it, for the page's metadata and preview image, and
 * the card sent with the page: they are built from this answer, never from the
 * stored row, so a gift on its way says no more there than on the page.
 * `wrappedGift` tells them to speak of a gift. Reading it is not an opening of
 * the link.
 */
export async function viewerParcel(service: SupabaseServiceClient, linkId: string): Promise<ViewerParcel> {
  const [found] = await Promise.all([isParcelLinkId(linkId) ? service.publicParcel(linkId, null, false) : null, loadCarrierOutages(service)]);
  if (found === null) return { status: 'unavailable' };
  if (found === 'stopped') return { status: 'stopped' };
  // The page's metadata and preview image say nothing of Peek AI.
  const parcel = publicParcelResponse(found, parcelAlerts(service), { peekAi: false });
  return {
    status: 'shown', parcel, wrappedGift: isWrappedGift(found),
    doubted: () => publicParcelResponse(found, parcelAlerts(service), { peekAi: 'uncounted' }).package.peek_ai?.says === 'later',
  };
}
