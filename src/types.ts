import type { Locale } from './lib/locale';
import type {
  ApiCarrierId,
  ApiCarrierQuestion,
  ApiDeliveryAddress,
  ApiDeliveryRequest,
  ApiPickupHours,
  ApiEventPlace,
  ApiFromShop,
  ApiImportCharges,
  ApiOrderStage,
  ApiPackageFileType,
  ApiPeekAi,
  ApiRecipientAction,
  ApiScanTemplate,
  ApiShopPause,
  ApiShopReturn,
  ApiStage,
  ApiSyncStatus,
  ApiWrittenPlace,
} from './generated/apiContract';

/** The owner's answer about one parcel under two numbers (POST /api/packages/{id}/same-parcel). */
export type SameParcelAnswer = 'merge' | 'keep_both' | 'undo' | 'dismiss';

export type CarrierId = ApiCarrierId;

/** The delivery postcode and house number a carrier shows a parcel for (trans-o-flex), as a form sends them. */
export type DeliveryAddress = ApiDeliveryAddress;

/** The shop a parcel or an order was bought from (lib/shops.ts). */
export type FromShop = ApiFromShop;

/** Why the phone stopped reading a shop's site (`shop.paused`): signed out, a check to answer, or disconnected. */
export type ShopPause = ApiShopPause;

/**
 * The shop's site an app added the parcel from, when the phone last read it, and why reading is paused (`shop`): an
 * account's parcel, or a parcel link's for its owner.
 */
export interface ParcelShop {
  site: string;
  readAt: string | null;
  paused: ShopPause | null;
  /** The shop says the parcel goes back to it, or has it back (lib/shopReturn.ts). */
  returned?: Exclude<ApiShopReturn, 'called_off'>;
}

export type SyncStatus = ApiSyncStatus;

/**
 * Peek AI: Peek's own estimate of when a parcel will come, served only when Peek has a strong hint (`peek_ai`,
 * peekAi.ts). Never the carrier's word: it is shown under the carrier's date, named as Peek's.
 */
export type PeekAi = ApiPeekAi;
/** What "Do you know who delivers it?" offers to tap (src/server/carrierQuestion.ts). */
export type CarrierQuestion = ApiCarrierQuestion;

/** The duties, taxes and fees the carrier lists for importing a parcel. */
export type ImportCharges = ApiImportCharges;

/** What a carrier asks its recipient to do before customs lets the parcel go: give a tax number, pay duties or taxes, or send documents. */
export type RecipientAction = ApiRecipientAction;

/** The kinds of file a parcel's note keeps: photos and PDFs. */
export type ParcelFileType = ApiPackageFileType;

/**
 * A photo or PDF kept with a parcel's private note. Its addresses are signed and last until `expiresAt`: past it, the
 * parcel is read again for new ones.
 */
export interface ParcelFile {
  id: string;
  name: string;
  contentType: ParcelFileType;
  size: number;
  width?: number;
  height?: number;
  createdAt: string;
  url: string;
  /** None for a PDF. */
  thumbnailUrl: string | null;
  expiresAt: string;
}

/**
 * The lifecycle of a parcel. The first six are the "happy path" in order;
 * the rest are exceptions that can happen along the way.
 */
export type Stage = ApiStage;

export interface Parcel {
  id: string;
  trackingNumber: string;
  label: string;
  carrier: CarrierId;
  createdAt: string; // ISO timestamp
  expectedDelivery?: string;
  senderName?: string;
  /** The shop it was bought from, when an order, an import, an assistant or an email named it (`from_shop`). */
  fromShop?: FromShop;
  /** Peek keeps the shop's order page the parcel came from, which its owner opens (`shop_page`). */
  shopPage?: true;
  /**
   * Where the shop's order page says the parcel stands (`shop_stage`), in the shop's word: kept apart from the
   * carrier's scans, which it never joins.
   */
  shopStage?: ApiOrderStage;
  shop?: ParcelShop;
  expectedDeliveryFrom?: string;
  /**
   * The day the carrier last expected to deliver the parcel, once it has passed (YYYY-MM-DD): the server serves it from
   * the day after through the seventh, while the parcel is still due (`expected_delivery_passed`, passedEstimate.ts).
   */
  expectedDeliveryPassed?: string;
  /** The last day to collect the parcel (YYYY-MM-DD), while it waits at its pickup point (`pickup_deadline`, collectBy.ts). */
  pickupDeadline?: string;
  /**
   * The scan since which the parcel waits at its pickup point, once its carrier has said nothing more for three weeks
   * (`waiting_scan`, longWait.ts): its page says that it may have gone back to the sender (`longWaitLine`).
   */
  waitingScan?: string;
  /** When that pickup point is open, as the parcel's carrier told it within the last week (`pickup_hours`, src/server/pickupHours.ts). */
  pickupHours?: ApiPickupHours;
  /** What the carrier delivering the parcel waits for before it can deliver it, and who can give it (`delivery_request`, deliveryRequest.ts). */
  deliveryRequest?: ApiDeliveryRequest;
  /**
   * The scan that started the parcel's return, while it is on its way back to its sender (`return_scan`,
   * returnInProgress.ts): the apps say "Return in progress" (`returnInProgress`, stages.ts).
   */
  returnScan?: string;
  /**
   * The parcel goes back to its sender with a carrier that is not known to say when it gets there (`sent_back`,
   * sentBack.ts): the apps say "Sent back" (`wasSentBack`, stages.ts).
   */
  sentBack?: boolean;
  /** The scan that says why the parcel goes or went back to its sender, where its pages don't say it already (`return_reason_scan`, returnReason.ts). */
  returnReasonScan?: string;
  /**
   * The round the parcel is out on goes to a shop or a locker, as its carrier says (`round_to_pickup_point`,
   * roundToPoint.ts): the apps say "On its way to the pickup point" (`goesToPickupPoint`, stages.ts).
   */
  roundToPickupPoint?: boolean;
  /**
   * The parcel has no flight and no customs ahead (`past_borders`, pastBorders.ts): the note of one that went quiet doesn't
   * speak of them (`quietNote`).
   */
  pastBorders?: boolean;
  /**
   * What its carrier needs from the parcel's owner before the parcel can show a first scan (served `needs_detail`,
   * neededDetail.ts): the apps say so as its status.
   */
  needsDetail?: 'postcode' | 'phone_digits';
  /**
   * The newest row its carrier dated after the scan that heads the parcel, such as a notice (`latest_notice`,
   * stageNotices.ts): the days without an update count from it (`latestUpdate`, stages.ts).
   */
  latestNotice?: string;
  /**
   * While the newest scan is out for delivery: when that round is over, the end of the scan's day on the parcel's clock,
   * days later for a carrier whose rounds last days (`delivery_round_ends_at`, deliveryRound.ts). Past it, the parcel has
   * had no tracking update since (`parcelAttention`).
   */
  deliveryRoundEndsAt?: string;
  /** The end of the round's own day on the parcel's clock (`delivery_round_over_at`): until then it arrives today. */
  deliveryRoundOverAt?: string;
  /** Peek AI's estimate, when Peek has a strong hint (`peek_ai`). */
  peekAi?: PeekAi;
  pickupPoint?: string;
  receiverName?: string;
  /** Where the carrier says the parcel is addressed to, one part a line, or its town or postcode alone. */
  receiverAddress?: string;
  /** Who took the delivery, as the carrier wrote it. */
  signedBy?: string;
  /** The carrier says the recipient took it in person, without a name. */
  signedByRecipient?: boolean;
  weightKg?: number;
  dimensionsText?: string;
  importCharges?: ImportCharges;
  autoChangedFrom?: CarrierId;
  autoChangedTo?: CarrierId;
  autoChangedAt?: string;
  /**
   * A universal provider asking for the delivery postcode. `refusedPostcode`: the parcel's own postcode, which the
   * provider was sent and asked again with: the owner is asked to check it.
   */
  providerInputNeeded?: { provider: string; field: 'dpdPostcode'; refusedPostcode?: string };
  nextCheckAt?: string;
  inputNeeded?: { carrier: CarrierId; field: 'dpdPostcode' | 'trackingUrl' };
  /**
   * A carrier the number points to that needs the delivery postcode, or the last 4 digits of a phone, before it can be
   * asked about it.
   */
  inputSuggested?: { carrier: CarrierId; field: 'dpdPostcode' | 'phoneDigits' };
  /** For a parcel nobody answered for, what "Do you know who delivers it?" offers its owner. */
  carrierQuestion?: CarrierQuestion;
  /** For a parcel filed under no carrier, the only carrier whose own format its number has, asked and not listing it since `since`. */
  likelyCarrier?: { carrier: CarrierId; since: string };
  /** The carrier whose tracker writes the parcel's timeline in advance: Peek shows its real scans as they arrive. */
  writtenAheadBy?: CarrierId;
  /** The carrier tracking the parcel now, whose own site is down since `since`, and its page for the number. */
  carrierOutage?: { carrier: CarrierId; since: string; trackingUrl?: string };
  /** The carrier tracking the parcel now, which has refused every check of Peek's since `since`, and its page for the number. */
  carrierRefusal?: { carrier: CarrierId; since: string; trackingUrl?: string };
  /** The parcel waits at a place its carrier names only with the delivery postcode (DHL), which it lacks: its page asks for it. */
  pickupPostcodeAsked?: true;
  originalParcelId?: string;
  originalCarrier?: CarrierId;
  /**
   * A second number of the same parcel, merged into this one: the carrier tied both numbers to one box (`carrier`), or
   * the owner merged two parcels whose scans matched (`scans`). Its old id still answers with this parcel.
   */
  mergedParcel?: { id: string; trackingNumber: string; label?: string; at: string; reason: 'carrier' | 'scans'; dismissedAt?: string };
  /** Another open parcel of the account whose scans match this one's: its page suggests merging them. */
  sameParcelAs?: string;
  originalTrackingNumber?: string;
  originalTrackingUrl?: string;
  lastStatusText?: string;
  /** When Peek last asked the carrier, whether or not anyone answered. */
  lastSyncedAt?: string;
  /** When Peek last heard from the carrier (served `checked_at`), which the sync line shows; older servers send none. */
  checkedAt?: string;
  /** Since when a check the reader waits for has been queued or running (served `checking_since`): the parcel shows it (parcelCheck.ts). */
  checkingSince?: string;
  /** Why the reader waits for that check (served `checking_reason`): the apps or a link opened, or someone refreshed. */
  checkingReason?: 'opened' | 'refresh';
  /** That check still waits its turn in Peek's queue: no carrier has been asked yet (served `checking_queued`). */
  checkingQueued?: true;
  syncStatus: SyncStatus;
  syncError?: string;
  trackingUrl?: string;
  dpdPostcode?: string;
  /** The country of `dpdPostcode`, when the owner named one other than the carrier's home country. */
  dpdPostcodeCountry?: string;
  /** The last 4 digits of a phone the owner gave a carrier that shows a parcel only with them, such as J&T Express China. */
  phoneDigits?: string;
  /** False when DPD rejected the stored postcode and tracked without it. */
  dpdPostcodeVerified?: boolean;
  /** The parcel's own carrier refused the stored postcode on its last answer (PostNL finding no parcel with it). */
  postcodeRefused?: boolean;
  /** The parcel's own carrier refused `phoneDigits` on its last answer (J&T China, J&T Mexico, JD Logistics). */
  phoneDigitsRefused?: boolean;
  /** The carrier picked by hand for the parcel does not issue its number: this carrier, which tracked it before, still has news of it. */
  servedElsewhere?: CarrierId;
  /** Carrier currently supplying automatic updates for a multi-carrier journey. */
  trackingSource?: CarrierId;
  trackingProvider?: string;
  /** The carrier answered the check the provider's result came from; links stay with the carrier. */
  carrierAnswered?: boolean;
  /** The parcel's own carrier gave no answer to Peek's newest lookup (a bot check, a refusal, a lost connection), or Peek can't ask it itself: nothing is known of the number yet. */
  carrierUnanswered?: boolean;
  /** The parcel's own carrier has the order and no scan yet, on its newest answer: the sender hasn't handed the parcel over. */
  carrierListed?: boolean;
  activeTrackingNumber?: string;
  /** Who delivers, before that carrier is followed: the carrier the followed one names, else the one Peek's hand-off check found holding the parcel, and its number. */
  deliveryCarrier?: CarrierId;
  deliveryTrackingNumber?: string;
  /** That carrier lists the parcel without a scan of its own: the earlier carrier announced it there, and it has not been received. */
  deliveryAnnounced?: boolean;
  /** That carrier did not know the number when last asked: its page for the parcel shows nothing yet. */
  deliveryUnlisted?: boolean;
  /** The number the answering carrier tracks the parcel by, when it names one: a reference resolves to its barcode. */
  canonicalTrackingNumber?: string;
  /** Whether Swiss Post has announced a Swiss-issued inbound shipment. */
  swissPostReady?: boolean;
  /**
   * Returned only because the scans after the return carry the parcel back: the server keeps checking it until a
   * delivery round, a problem or a new label ends the hold.
   */
  returnHeld?: boolean;
  /** Until when a returned parcel is still checked, and its link can still take an alert (`return_followed_until`). */
  returnFollowedUntil?: string;
  /**
   * Until when a parcel delivered by a tracking service's word alone is still checked daily, in case its carrier
   * disputes the delivery, and its link can still take an alert (`unconfirmed_delivery_until`).
   */
  unconfirmedDeliveryUntil?: string;
  archivedAt?: string;
  /**
   * When its owner marked the parcel as delivered, which its carrier never said: the parcel then holds a delivered
   * step of that moment, flagged `marked` (markedDelivery.ts). The carrier's later word takes the mark away.
   */
  markedDeliveredAt?: string;
  /** When the parcel's latest scan arrived, and when its owner last opened it: later news marks the parcel (newUpdate.ts). */
  newsAt?: string;
  seenAt?: string;
  notificationsMuted?: boolean;
  /** The account's delivery email is off for this parcel. */
  emailMuted?: boolean;
  /** Where the carrier says the parcel is heading, when it says. */
  destinationCountry?: string;
  /** The town the parcel is addressed to, placed on the server from the carrier's address, for its owner alone. */
  destinationPlace?: EventPlace;
  /** The town where the account's parcels are usually delivered, which the map heads for as an estimate, for its owner alone. */
  usualPlace?: EventPlace;
  /** The owner's private note, and the photos and PDFs kept with it: never on a shared link. */
  note?: string;
  files?: ParcelFile[];
  /** What the shop's email said about the parcel, read by Peek's rules: shown apart from the note, to its owner alone. */
  emailNote?: EmailNote;
  /**
   * An email added the parcel from a code Peek isn't sure is a tracking number, and no carrier has confirmed it yet
   * (`to_verify`): its page says so, to its owner alone, until the mark goes.
   */
  toVerify?: boolean;
}

/** What a forwarded email said about the one parcel it named: its items, and the codes and days it gave. */
export interface EmailNote {
  items: Array<{ name: string; quantity: number; variant?: string }>;
  order?: string;
  pickupCode?: string;
  returnDays?: number;
  returnCode?: string;
  /** The day the email expected the parcel (`YYYY-MM-DD`), served while its carrier gives no day of its own. */
  expectedDay?: string;
}

/** Where a scan happened, located on the server from its free-text location. */
export type EventPlace = ApiEventPlace;

/** How a location's words read on the server: the country they name, the rest of them, and the passport's country. */
export type WrittenPlace = ApiWrittenPlace;

export interface TrackingEvent {
  id: string;
  parcelId: string;
  stage: Stage;
  description: string;
  location?: string;
  place?: EventPlace;
  /** How the server read the location's words; the reader reads them itself without it. */
  writtenPlace?: WrittenPlace;
  occurredAt: string; // ISO timestamp
  /** The day (YYYY-MM-DD) of a scan the carrier dated by its day alone; `occurredAt` then only puts it in order. */
  day?: string;
  /** A status Peek saw at a check with no time from the carrier: `occurredAt` is the check's, so only its day shows. */
  observed?: boolean;
  /** The scan of the new carrier this scan of the earlier one repeats; the timeline shows it under that scan. */
  relayOf?: string;
  /** The first scan of the carrier's run of this very update, shown under it: the parcel sat since then. */
  firstOfRun?: string;
  /** The carrier whose words these are, on the scans of a parcel that has some of more than one, or of another than its own. */
  carrier?: CarrierId;
  /** What the carrier asks the recipient to do in this scan; the parcel needs action while it is the newest. */
  recipientAction?: RecipientAction;
  /** The scan's place among those its source dated alike, from the oldest, in the order the source listed them. */
  tieOrder?: number;
  /** A position the carrier's system posts on a timer while the parcel rides, not a scan of the parcel. */
  timedPosition?: true;
  /** The common scan this one is, which the reader of another language than its words' reads in theirs. */
  template?: ApiScanTemplate;
  /** The language the carrier's own words are plainly in, on a scan without a template: its step is named above them to a reader of another. */
  wordingLanguage?: string;
  /** No scan: the delivered step its owner's mark makes (`markedDeliveredAt`), worded "Marked as delivered by you". */
  marked?: boolean;
}

/**
 * A step the carrier listed before it happened, such as a script of the whole journey written when the order was
 * made: no scan. The timeline folds it, greyed, behind its line on predictions; nothing else reads it.
 */
export interface PlannedEvent {
  expiresAt?: string;
  stage: Stage;
  description: string;
  location?: string;
  occurredAt: string; // ISO timestamp
  /** The day (YYYY-MM-DD) of a step the carrier dated by its day alone. */
  day?: string;
  /** Where the server places its location, which names its town as a scan's place does; no map shows it. */
  place?: EventPlace;
  /** How the server read the location's words, as a scan's. */
  writtenPlace?: WrittenPlace;
  /** The common scan it tells, as a scan's. */
  template?: ApiScanTemplate;
}

export interface ParcelWithEvents extends Parcel {
  events: TrackingEvent[];
  /** The carrier's planned steps still ahead of its scans, oldest first. */
  plannedEvents?: PlannedEvent[];
  /** The steps `writtenAheadBy` wrote in advance whose time has passed, oldest first: greyed, never scans. */
  writtenAheadEvents?: PlannedEvent[];
  /** When Peek stopped checking the parcel on its own, 30 days after the delivery `writtenAheadBy` wrote with no real scan since. */
  checksStoppedAt?: string;
}

export interface NewParcelInput {
  trackingNumber: string;
  label: string;
  carrier?: CarrierId;
  trackingUrl?: string;
  /** The address a carrier shows the parcel for, instead of a link or a postcode; the server keeps it in the carrier's link. */
  deliveryAddress?: DeliveryAddress;
  dpdPostcode?: string;
  /** The postcode's country, sent only when it is not the carrier's home country. */
  dpdPostcodeCountry?: string;
  phoneDigits?: string;
  /** The country the Add sheet looked the number up for, when the reader picked one for it (`lookupCountryHint`). */
  lookupCountry?: string;
  /** The account's order without a number this number is for: the parcel takes its place, its title and its note. */
  orderId?: string;
  /** Who named `carrier`, kept to count how often Peek does; left out when Add did not choose it (a lookup kept). */
  carrierFrom?: CarrierFrom;
}

/**
 * Who named the carrier a number is added with: its format (`format`), Add's check of the carriers (`recognized`),
 * the reader by hand (`reader`), or nobody, the carrier being unknown (`none`).
 */
export type CarrierFrom = 'format' | 'recognized' | 'reader' | 'none';

export interface ParcelCarrierInput {
  providerPostcode?: string;
  carrier: CarrierId;
  trackingUrl?: string;
  deliveryAddress?: DeliveryAddress;
  dpdPostcode?: string;
  dpdPostcodeCountry?: string;
  phoneDigits?: string;
}

export class ParcelAlreadyExistsError extends Error {
  constructor(
    message: string,
    readonly parcelId: string,
  ) {
    super(message);
    this.name = 'ParcelAlreadyExistsError';
  }
}

/** The tracking checks outlived the wait; they keep running and their results arrive with the next poll. */
export class RefreshTimeoutError extends Error {
  constructor() {
    super('The tracking check is taking longer than expected. Updates will appear automatically.');
    this.name = 'RefreshTimeoutError';
  }
}

/** A tracking check ended in an error: the parcel's, which its page says, not the list's. */
export class CheckFailedError extends Error {
  constructor(message = 'Tracking refresh failed. Try again.') {
    super(message);
    this.name = 'CheckFailedError';
  }
}

/** Storage backends: the shared server API in production, local demo in development. */
export interface ParcelRepo {
  readonly mode: 'api' | 'demo';
  list(): Promise<ParcelWithEvents[]>;
  /** The local demo writes its sample parcels in this language. */
  setLanguage?(locale: Locale): void;
  /** Restore the original sample parcels; available only in the local demo. */
  resetDemo?(): Promise<ParcelWithEvents[]>;
  add(input: NewParcelInput): Promise<ParcelWithEvents>;
  /** Take in a parcel followed through a parcel link, with its history; available only in the local demo. */
  adopt?(parcel: ParcelWithEvents, label: string): Promise<ParcelWithEvents>;
  rename(id: string, label: string): Promise<ParcelWithEvents>;
  /** Saves the parcel's private note; null or blank text deletes it (its files stay). */
  setNote?(id: string, note: string | null, options?: { keepalive?: boolean }): Promise<ParcelWithEvents>;
  /** Removes what the emails said on the parcel for good; with `note`, saves that as its note in the same change. */
  removeEmailNote?(id: string, note?: string): Promise<ParcelWithEvents>;
  /** The owner's answer about one parcel under two numbers: the parcel its page shows next, the kept one after a merge. */
  answerSameParcel?(id: string, answer: SameParcelAnswer): Promise<ParcelWithEvents>;
  /** Adds a photo or PDF to the note, telling how many bytes have gone so far. Fails with a `NoteFileError`. */
  addFile?(id: string, file: Blob, name: string, onProgress?: (sent: number) => void, signal?: AbortSignal): Promise<ParcelWithEvents>;
  /** Removes one of the note's files. `keepalive` lets the request outlive the page, as it closes. */
  removeFile?(id: string, fileId: string, options?: { keepalive?: boolean }): Promise<void>;
  changeCarrier?(id: string, input: ParcelCarrierInput): Promise<ParcelWithEvents>;
  setNotificationsMuted?(id: string, muted: boolean): Promise<ParcelWithEvents>;
  /** Turns the account's delivery email off or back on for one parcel; only an account has it. */
  setEmailMuted?(id: string, muted: boolean): Promise<ParcelWithEvents>;
  /**
   * The parcel was opened: what it holds is no longer new, as of the news its page showed (`newsAt`), or of now
   * without one. Answers the moment stored.
   */
  markSeen?(id: string, newsAt?: string): Promise<string>;
  /** Soft-delete an active parcel so it can still be restored. */
  remove(id: string): Promise<void>;
  restore?(id: string): Promise<ParcelWithEvents>;
  /** Marks the parcel as delivered by its owner's word, or takes the mark back. */
  markDelivered?(id: string, delivered: boolean): Promise<ParcelWithEvents>;
  /** Permanently delete an owned parcel and all of its tracking history. */
  deletePermanently?(id: string): Promise<void>;
  /** Re-sync tracking; in demo mode this advances the simulation. */
  refresh(): Promise<ParcelWithEvents[]>;
  /** Re-sync one parcel without waiting for every active carrier. */
  refreshParcel?(id: string): Promise<ParcelWithEvents>;
  /** Optional shared-data polling. Returns unsubscribe. */
  subscribe?(onChange: () => void | Promise<void>): () => void;
  /** Last successfully loaded API snapshot for read-only offline fallback. */
  cachedList?(): ParcelWithEvents[] | null;
  /** When that snapshot was last read from the server, as an ISO time, or null. */
  cachedAt?(): string | null;
}
