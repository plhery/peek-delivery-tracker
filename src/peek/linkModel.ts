import type {
  ApiCarrierDetectionResponse,
  ApiGiftWords,
  ApiClaimParcelResult,
  ApiParcelAlertPreset,
  ApiParcelAlerts,
  ApiParcelFeedbackRequest,
  ApiParcelLink,
  ApiParcelNumberHint,
  ApiParcelShare,
  ApiPublicParcelResponse,
} from '../generated/apiContract';
import type { Locale, MessageKey } from '../i18n';
import type { MaintenanceNotice } from '../lib/maintenance';
import { currentEvent, sortEventsDesc } from '../lib/stages';
import { userErrorKey } from '../lib/userMessages';
import { toParcel } from '../store/apiRepo';
import type { CarrierFrom, CarrierId, DeliveryAddress, ParcelWithEvents, TrackingEvent } from '../types';

/** A parcel link as the server describes it for this device: its role, and what it may do. */
export type ParcelLink = ApiParcelLink;
/** The two ends of a masked tracking number. */
export type ParcelNumberHint = ApiParcelNumberHint;
export type CarrierAnswer = ApiCarrierDetectionResponse & { checkFailed?: true };
export type ParcelClaimResult = ApiClaimParcelResult;
/** Whether the server sends browser notifications, and the key a browser subscribes with. */
export type ParcelAlerts = ApiParcelAlerts;
/** What an alert announces: every scan, the important steps, or the delivery day only. */
export type ParcelAlertPreset = ApiParcelAlertPreset;
export const PARCEL_ALERT_PRESETS: readonly ParcelAlertPreset[] = ['all', 'important', 'delivery'];
/** The link a signed-in person shares one of their parcels through. */
export type ParcelShare = ApiParcelShare;

/** What a link's owner can change: number visibility, gift message and wrapping, and whether it is shared. */
export interface ParcelLinkChanges {
  showNumber?: boolean;
  gift?: boolean;
  shared?: boolean;
  giftWords?: ApiGiftWords;
}

/** A browser's push subscription with what it wants to hear about, in which language and on which clock. */
export interface ParcelAlertInput {
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
  preset: ParcelAlertPreset;
  locale: Locale;
  /** The browser's IANA time zone, which the server words the alert's times in. */
  timezone?: string;
}

/** Sharing one of an account's parcels. The demo keeps its links in this browser. */
export interface ParcelShareClient {
  /** The parcel's live link, or null while it is not shared. */
  current(parcelId: string): Promise<ParcelShare | null>;
  /** Makes the link when there is none, else changes it. */
  share(parcel: ParcelWithEvents, changes?: Pick<ParcelLinkChanges, 'showNumber' | 'gift' | 'giftWords'>): Promise<ParcelShare>;
  /** The link goes blank for good; sharing again makes a new one. */
  stop(parcelId: string): Promise<void>;
}

/** A parcel as its link shows it to this device. */
export interface ParcelLinkView {
  link: ParcelLink;
  /** The parcel in the app's own model. `trackingNumber` is empty when the link masks it. */
  parcel: ParcelWithEvents;
  /** The ends of a masked number; null when the number is shown. */
  numberHint: ParcelNumberHint | null;
  /** Reading the link queued a check, or found one queued or under way: its answer lands within seconds. */
  checkQueued?: true;
  /** The carrier could not be asked about the postcode just given: it is kept, and the parcel's checks ask with it. */
  postcodeKept?: true;
}

/** What a lookup sends. The parcel's name is not part of it: a name never leaves the device this way. */
export interface ParcelLookupInput {
  trackingNumber: string;
  carrier?: CarrierId;
  trackingUrl?: string;
  /** The address a carrier shows the parcel for, instead of a link or a postcode (`addressForm`). */
  deliveryAddress?: DeliveryAddress;
  dpdPostcode?: string;
  /** The postcode's country, only when it is not the carrier's home country. */
  dpdPostcodeCountry?: string;
  /** The last 4 digits of a phone, for a carrier that shows a parcel only with them. */
  phoneDigits?: string;
  /** Who named `carrier`; a carrier left out is the format's (`detectCarrier`). Sent with a new lookup only. */
  carrierFrom?: CarrierFrom;
}

/** A lookup's answer: the new link, its owner key (given once) and the parcel as the owner sees it. */
export interface ParcelLookup {
  id: string;
  key: string;
  view: ParcelLinkView;
}

/** A link that leads nowhere reads as `'unavailable'`: unknown, forgotten, expired or malformed alike. */
export type ParcelLinkRead = ParcelLinkView | 'unavailable';

/** A link to keep in the signed-in account. The name travels only here, as the parcel's label. */
export interface ParcelClaim {
  id: string;
  key?: string | null;
  label?: string | null;
  /** The private note this device kept about the parcel, which goes with it into the account. */
  note?: string | null;
  /** Its alerts were turned off here, or it was archived here: the account keeps it so, unless it had it already. */
  muted?: boolean;
  archived?: boolean;
  /** The shop it came from, which the account's parcel names unless it names one of its own. */
  shop?: string | null;
}

export interface ParcelLinksClient {
  readonly mode: 'api' | 'demo';
  /**
   * `prefixOfSaved`: the number is the start of a longer one this device follows, most likely that number typed again.
   * `carrierHint`: the carrier whose own page handed the number over.
   */
  detectCarrierPublic(trackingNumber: string, signal?: AbortSignal, prefixOfSaved?: boolean, carrierHint?: CarrierId): Promise<CarrierAnswer>;
  lookupParcel(input: ParcelLookupInput, signal?: AbortSignal): Promise<ParcelLookup>;
  /**
   * `advance` is a manual refresh: the device demo moves its story one step, and the API asks the owner's lookup to
   * be checked before it is due.
   * A link whose sharing was stopped reads as unavailable; with `tellStopped` it fails as `stopped` instead.
   */
  readParcelLink(id: string, options?: ParcelLinkReadOptions): Promise<ParcelLinkRead>;
  forgetParcelLink(id: string, key: string): Promise<void>;
  /** Changes what the link shows, with its owner key. Answers the parcel as the owner now sees it. */
  updateParcelLink(id: string, key: string, changes: ParcelLinkChanges, signal?: AbortSignal): Promise<ParcelLinkView>;
  /**
   * Adds the delivery postcode the link's `inputNeeded` asks for, or its `inputSuggested` carrier may have the parcel
   * with, with its owner key. Answers the parcel filed under that carrier, or as it now stands when nothing is asked any
   * more; fails as `refused` when the carrier refuses it.
   */
  addParcelPostcode(id: string, key: string, carrier: CarrierId, postcode: string, country?: string, signal?: AbortSignal): Promise<ParcelLinkView>;
  /**
   * Changes the lookup's carrier, or the inputs it takes, on the same link, with its owner key: the number is asked
   * about again with that carrier, as a lookup is, and counts as one. Answers the link as its owner now sees it.
   */
  changeParcelCarrier(id: string, key: string, input: ParcelLookupInput, signal?: AbortSignal): Promise<ParcelLookup>;
  /** Turns a browser's alerts on for this link, or changes what they announce. Anyone with the link can. */
  setParcelAlert(id: string, alert: ParcelAlertInput, key?: string | null): Promise<void>;
  /** Turns a browser's alerts off. Nothing is said about whether there were any. */
  removeParcelAlert(id: string, endpoint: string): Promise<void>;
  /** Whether the browser's alert is still on: the server ends one with the journey, or once its push service refused it. */
  parcelAlertActive(id: string, endpoint: string): Promise<boolean>;
  /** Says whether the parcel is shown right, or who carries it. Anyone with the link can; the demo sends nothing. */
  sendFeedback(id: string, feedback: ApiParcelFeedbackRequest, key?: string | null): Promise<void>;
}

export interface ParcelLinkReadOptions {
  key?: string | null;
  signal?: AbortSignal;
  advance?: boolean;
  tellStopped?: boolean;
  /** The page is out of sight: its read does not count as the link opened, and queues no check. */
  hidden?: boolean;
  /** The reader's language. The sample parcel is told in it; a server's answer is the carrier's own words. */
  locale?: Locale;
}

/**
 * - `unavailable`: the link leads nowhere, or the key is not its owner's.
 * - `stopped`: the link's owner stopped sharing it.
 * - `full`: the link has all the alerts it can take.
 * - `unconfigured`: this server sends no browser notifications.
 * - `burst`: too many requests; `retryAfterSeconds` says when to try again.
 * - `daily`: no lookups are left today; signing in is the way on.
 * - `refused`: the carrier does not have the parcel for the postcode the owner added.
 * - `validation`: the server refused the input; `guidance` names the advice when the app has some.
 * - `offline`: the request never got an answer, and the device says it is offline.
 * - `server`: the service is in trouble, or answered something unreadable. `down` is set when the server is down for
 *   maintenance rather than failing: a proxy or Cloudflare answers in its place. It is `UNANSWERED` when nothing
 *   answered while the device says it is online: the words are about the connection.
 */
export type ParcelLinkErrorKind = 'unavailable' | 'stopped' | 'full' | 'unconfigured' | 'burst' | 'daily' | 'refused' | 'validation' | 'offline' | 'server';

export class ParcelLinkError extends Error {
  readonly retryAfterSeconds: number | null;
  readonly guidance: MessageKey | null;
  readonly down: MaintenanceNotice | null;

  constructor(
    readonly kind: ParcelLinkErrorKind,
    details: { message?: string; retryAfterSeconds?: number | null; guidance?: MessageKey | null; down?: MaintenanceNotice | null; cause?: unknown } = {},
  ) {
    super(details.message || `Parcel link: ${kind}`, { cause: details.cause });
    this.name = 'ParcelLinkError';
    this.retryAfterSeconds = details.retryAfterSeconds ?? null;
    this.guidance = details.guidance ?? null;
    this.down = details.down ?? null;
  }
}

const FALLBACK_MESSAGES: Record<ParcelLinkErrorKind, MessageKey> = {
  unavailable: 'link.gone.title',
  stopped: 'share.stopped.title',
  full: 'alerts.error.full',
  unconfigured: 'notifications.state.unavailable',
  burst: 'error.rateLimited',
  daily: 'peek.dailyLimit',
  refused: 'error.postcode',
  validation: 'error.trackingNumber',
  offline: 'error.connection',
  server: 'error.generic',
};

/** The message to show for a failed link request: the server's guidance when it has one, else the kind's own. */
export function parcelLinkErrorKey(error: unknown): MessageKey {
  if (error instanceof ParcelLinkError) return error.down ? (error.down.unanswered ? 'error.connection' : 'maintenance.short') : error.guidance ?? FALLBACK_MESSAGES[error.kind];
  return userErrorKey(error) ?? 'error.generic';
}

/** 12 symbols without lookalikes, the format the server gives a link. */
export const PARCEL_LINK_ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const LINK_ID = /^[2-9A-HJ-NP-Za-km-z]{12}$/;

export function isParcelLinkId(value: unknown): value is string {
  return typeof value === 'string' && LINK_ID.test(value);
}

/**
 * What a link shows of a number it masks, by the server's rule: its last
 * quarter, four characters at most, and nothing of its start.
 */
export function numberEnds(trackingNumber: string): ParcelNumberHint {
  const tail = Math.min(4, Math.floor(trackingNumber.length / 4));
  return { head: '', tail: trackingNumber.slice(trackingNumber.length - tail) };
}

/** A masked number as the app writes it: "••• 0899". */
export function maskedNumber(hint: ParcelNumberHint): string {
  return `${hint.head} ••• ${hint.tail}`.trim();
}

/**
 * A public answer in the app's parcel model, so the page reuses everything
 * the deliveries app knows about a parcel. A malformed answer is refused.
 */
export function parcelLinkView(response: ApiPublicParcelResponse): ParcelLinkView {
  const { link, package: row } = response ?? {};
  if (!link || typeof link !== 'object' || !isParcelLinkId(link.id)
    || !row || typeof row !== 'object' || typeof row.id !== 'string' || typeof row.carrier !== 'string'
    || !Array.isArray(row.tracking_events)) {
    throw new ParcelLinkError('server', { message: 'Unreadable parcel link answer' });
  }
  const hint = row.number_hint;
  const vapidPublicKey = typeof link.alerts?.vapidPublicKey === 'string' && link.alerts.vapidPublicKey ? link.alerts.vapidPublicKey : null;
  // The postcode its carrier was given and what it made of it, the phone digits it refused, and a tracking service's
  // ask: its owner's alone.
  const owner = link.role === 'owner';
  const postcode = owner && typeof link.postcode?.postcode === 'string' && link.postcode.postcode.trim() ? link.postcode : null;
  const refusedDigits = owner && typeof link.refusedPhoneDigits === 'string' && link.refusedPhoneDigits ? link.refusedPhoneDigits : null;
  const asked = owner && link.providerInputNeeded?.field === 'dpdPostcode' && typeof link.providerInputNeeded.provider === 'string'
    ? link.providerInputNeeded : null;
  return {
    link: {
      id: link.id,
      role: link.role === 'owner' ? 'owner' : 'viewer',
      kind: link.kind === 'shared' ? 'shared' : 'lookup',
      createdAt: String(link.createdAt ?? ''),
      forgetAt: typeof link.forgetAt === 'string' ? link.forgetAt : null,
      numberShown: link.numberShown === true,
      ...(typeof link.showNumber === 'boolean' ? { showNumber: link.showNumber } : {}),
      canKeep: link.canKeep === true,
      gift: link.gift === true,
      ...(link.giftWords ? { giftWords: link.giftWords } : {}),
      // The postcode another carrier asks for, or the postcode or phone digits a carrier the number points to may have
      // the parcel with, which only the owner can add.
      ...(link.role === 'owner' && link.inputNeeded?.field === 'dpdPostcode' && typeof link.inputNeeded.carrier === 'string'
        ? { inputNeeded: { carrier: link.inputNeeded.carrier, field: 'dpdPostcode' as const } }
        : link.role === 'owner' && (link.inputSuggested?.field === 'dpdPostcode' || link.inputSuggested?.field === 'phoneDigits')
          && typeof link.inputSuggested.carrier === 'string'
          ? { inputSuggested: { carrier: link.inputSuggested.carrier, field: link.inputSuggested.field } } : {}),
      ...(owner && link.postcodeShowsMore === true ? { postcodeShowsMore: true as const } : {}),
      ...(owner && link.phoneDigitsShowMore === true ? { phoneDigitsShowMore: true as const } : {}),
      // Only a link that says it was stopped is: an answer from before sharing could be stopped is a shared one.
      shared: link.shared !== false,
      // A browser can only subscribe with the server's key. Whether the server emails accounts, and whether the iPhone
      // app notifies for a link, is said only when it does.
      alerts: {
        available: link.alerts?.available === true && vapidPublicKey !== null, vapidPublicKey,
        ...(link.alerts?.email === true ? { email: true } : {}),
        ...(link.alerts?.app === true ? { app: true, appOrigin: typeof link.alerts.appOrigin === 'string' ? link.alerts.appOrigin : null } : {}),
      },
    },
    // A link shows three things of its routing state among the carrier details: its likely carrier, and whether the
    // parcel's own carrier gave no answer to the newest lookup, or has the order without a scan.
    parcel: {
      ...toParcel({ ...row, tracking_number: row.tracking_number ?? '' }), likelyCarrier: row.carrier_data?.likely_carrier ?? undefined,
      // Who delivers it is the owner's to say.
      carrierQuestion: link.role === 'owner' && Array.isArray(link.carrierQuestion?.choices) ? link.carrierQuestion : undefined,
      ...(row.carrier_data?.carrier_unanswered ? { carrierUnanswered: true } : {}),
      ...(row.carrier_data?.carrier_listed ? { carrierListed: true } : {}),
      ...postcode ? {
        dpdPostcode: postcode.postcode,
        ...typeof postcode.country === 'string' ? { dpdPostcodeCountry: postcode.country } : {},
        ...postcode.refused === true ? { postcodeRefused: true } : {},
        ...postcode.verified === false ? { dpdPostcodeVerified: false } : {},
      } : {},
      ...refusedDigits ? { phoneDigits: refusedDigits, phoneDigitsRefused: true } : {},
      ...asked ? { providerInputNeeded: {
        provider: asked.provider, field: 'dpdPostcode' as const,
        ...typeof asked.refusedPostcode === 'string' && asked.refusedPostcode ? { refusedPostcode: asked.refusedPostcode } : {},
      } } : {},
    },
    numberHint: hint && typeof hint.head === 'string' && typeof hint.tail === 'string'
      ? { head: hint.head, tail: hint.tail } : null,
    ...(response.checkQueued === true ? { checkQueued: true as const } : {}),
    ...(response.postcodeKept === true ? { postcodeKept: true as const } : {}),
  };
}

/** What the server writes in place of a scan's own words while a gift hides where it comes from. */
export const GIFT_ORIGIN_DESCRIPTION = 'Left the sender';

/**
 * Whether the link shows a gift still on its way to someone who is not its
 * owner: the sender, the contents and where it comes from are a surprise
 * until it is delivered.
 */
export function isWrappedGift(view: ParcelLinkView): boolean {
  return view.link.gift === true && view.link.role !== 'owner' && currentEvent(view.parcel.events, view.parcel.returnHeld)?.stage !== 'delivered';
}

/**
 * A gift's journey with its hidden beginning told once: the server blurs every
 * scan made where the parcel comes from, and scans that follow one another
 * then read the same. The newest of each run stays.
 */
export function collapseGiftRows(events: readonly TrackingEvent[]): TrackingEvent[] {
  const journey = sortEventsDesc(events).reverse();
  const blurred = (event: TrackingEvent) => event.description === GIFT_ORIGIN_DESCRIPTION;
  const dropped = new Set<TrackingEvent>();
  journey.forEach((event, position) => {
    const next = journey[position + 1];
    if (next && blurred(event) && blurred(next) && (event.location ?? '') === (next.location ?? '')) dropped.add(event);
  });
  return events.filter((event) => !dropped.has(event));
}

/** The longest gift note and signature a link carries. */
export const MAX_GIFT_NOTE_LENGTH = 280;
export const MAX_GIFT_FROM_LENGTH = 60;

/** Text as a link may carry it: one line, without control characters, at most `limit` characters. */
export function cleanLinkText(value: string | null | undefined, limit: number): string | null {
  const text = [...(value ?? '').replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, limit).join('').trim();
  return text || null;
}

/** A lookup answers before the carrier was asked: its first check has landed once the parcel is no longer waiting for one. */
export function firstCheckLanded(view: ParcelLinkView): boolean {
  return view.parcel.syncStatus !== 'pending' && view.parcel.syncStatus !== 'syncing';
}
