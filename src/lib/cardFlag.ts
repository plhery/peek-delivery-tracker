import { carrierTrouble, carrierTroubleWords } from './carrierTrouble';
import { openDeliveryRequest } from './deliveryRequest';
import { numberToCheck, type Translate } from './messages';
import type { ParcelAttention } from './parcelPriority';
import { attentionLabel, awaitedCarrier, awaitedDetail } from './parcelStatus';
import { currentEvent, returnInProgress } from './stages';
import type { ParcelWithEvents } from '../types';

/** The chip under a card's status: its words, whether they are calm, and its icon. */
export interface CardFlag {
  text: string;
  /** The carrier's site down, or its refusing every check: nothing the reader can do. */
  calm: boolean;
  /** Whether it says that the carrier refuses every check, which counts (`useRefusalShown`). */
  refusal: boolean;
  icon: 'warning' | 'refresh' | 'clock';
}

/**
 * What a card says a parcel that needs attention needs, as the deliveries list words it: nothing for a number to check, or
 * a detail its carrier needs, which its status line says, and no update was missed.
 */
export function attentionNotice(parcel: ParcelWithEvents, reason: ParcelAttention | null, t: Translate, languageTag: string, now = Date.now()): string | undefined {
  const said = reason === 'sync_error' ? numberToCheck(parcel.syncError) || awaitedDetail(parcel) !== null
    : reason === 'not_announced' && awaitedDetail(parcel) !== null;
  return reason && !said ? attentionLabel(reason, parcel, t, languageTag, now) : undefined;
}

/**
 * The chip a parcel's card shows, on the account's list and on a visitor's: `notice` (attentionNotice) unless the status
 * line already says it all, as for customs, a pickup or a return in progress; else the carrier's site being down or its
 * refusing every check, which tells why no update comes, unless the carrier waits on the reader; else a check that failed. A number to check, a
 * detail its carrier needs, or a carrier not reached yet, says so in the status line instead. A parcel delivered, by its carrier's word or its owner's
 * mark, waits for no update.
 */
export function cardFlag(parcel: ParcelWithEvents, notice: string | undefined, t: Translate, locale?: string): CardFlag | null {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const returning = returnInProgress(parcel);
  // After a missed delivery or a problem, or while it or customs asks the reader for something, the carrier waits on the
  // reader, but not while it takes the parcel back.
  const actionNeeded = !returning && (Boolean(current?.recipientAction) || Boolean(openDeliveryRequest(parcel)) || ['failed_attempt', 'exception'].includes(current?.stage ?? ''));
  const carrierIssue = returning || (!actionNeeded && ['customs', 'ready_for_pickup'].includes(current?.stage ?? ''));
  const delivered = current?.stage === 'delivered';
  const trouble = actionNeeded || delivered ? undefined : carrierTrouble(parcel);
  const outage = trouble ? carrierTroubleWords(trouble, t, locale).chip : null;
  const text = (notice && !carrierIssue && !outage ? notice : null) ?? outage
    ?? (parcel.syncStatus === 'error' && !delivered && !numberToCheck(parcel.syncError) && !awaitedDetail(parcel) && !awaitedCarrier(parcel) ? t('attention.sync_error') : null);
  if (!text) return null;
  return { text, calm: text === outage, refusal: text === outage && trouble?.refused === true, icon: notice && actionNeeded ? 'warning' : parcel.syncStatus === 'error' || outage ? 'refresh' : 'clock' };
}
