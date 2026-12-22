import type { ApiPackageRow } from '../../generated/apiContract';
import type { Locale } from '../../lib/locale';

/** The scans an email tells of a parcel: it was delivered, or it waits at a pickup point. */
export type ScanEmailStage = 'delivered' | 'ready_for_pickup';
export const SCAN_EMAIL_STAGES: readonly ScanEmailStage[] = ['delivered', 'ready_for_pickup'];
/** What an email tells of a parcel: a scan, or, the day before, the last day to collect it (`last_day`). */
export type EmailStage = ScanEmailStage | 'last_day';

/** The `Content-ID` of the map card, which the HTML shows as `cid:…`. */
export const DELIVERY_CARD_CID = 'parcel-card@peek';

export interface DeliveryEmailInput {
  /** The parcel as the API gives it to its owner, with its tracking events and their places. */
  parcel: ApiPackageRow;
  locale: Locale;
  /** What the email tells. Left out, the delivery. */
  stage?: EmailStage;
  /** The IANA zone the scan's time is told in. */
  timezone: string;
  /** How the account's app shows a time and a distance. Left out or null, the email's language decides. */
  clock?: '24' | '12' | null;
  distance?: 'km' | 'mi' | null;
  /** Opens the parcel in the app. */
  journeyUrl: string;
  /** The page that turns the account's delivery email off, with its token. */
  offUrl: string;
  /**
   * What the scan the email tells knows of its time, read from the carrier's
   * own data as the push queue reads it: `timed` a clock time, `date` only a
   * day, `none` when the app noticed it and the carrier gave no time.
   * Left out, the content works it out from the scan as well as it can.
   */
  deliveredTime?: DeliveredTime;
  now: Date;
}

export type DeliveredTime = 'timed' | 'date' | 'none';

export interface DeliveryEmailContent {
  subject: string;
  text: string;
  /** Shows the card as `cid:${DELIVERY_CARD_CID}` when there is one. */
  html: string;
  /** The map card as a PNG, or null when it could not be drawn. */
  card: Uint8Array | null;
  /** How it names the parcel's shop, for its count (DeliveryEmailShop). */
  shop: DeliveryEmailShop;
}

/**
 * How an email names the shop the parcel was bought from: the line under its name (`line`), in the subject and title
 * of a parcel without a name (`title`), not at all as the name says it already (`in_name`), or no shop (`none`).
 */
export type DeliveryEmailShop = 'line' | 'title' | 'in_name' | 'none';
