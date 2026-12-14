import { carrierInfo } from './carriers';
import { numberToCheck, type Translate } from './messages';
import type { ParcelAttention } from './parcelPriority';
import { attentionLabel, awaitedCarrier } from './parcelStatus';
import { currentEvent } from './stages';
import type { ParcelWithEvents } from '../types';

/** The chip under a card's status: its words, whether they are calm, and its icon. */
export interface CardFlag {
  text: string;
  /** The carrier's site down: nothing the reader can do. */
  calm: boolean;
  icon: 'warning' | 'refresh' | 'clock';
}

/**
 * What a card says a parcel that needs attention needs, as the deliveries list words it: nothing for a number to check,
 * which its status line says, and no update was missed.
 */
export function attentionNotice(parcel: ParcelWithEvents, reason: ParcelAttention | null, t: Translate, languageTag: string, now = Date.now()): string | undefined {
  return reason && !(reason === 'sync_error' && numberToCheck(parcel.syncError)) ? attentionLabel(reason, parcel, t, languageTag, now) : undefined;
}

/**
 * The chip a parcel's card shows, on the account's list and on a visitor's: `notice` (attentionNotice) unless the status
 * line already says it all, as for customs or a pickup; else the carrier's site being down, which tells why no update
 * comes, unless the carrier waits on the reader; else a check that failed. A number to check, or a carrier not reached
 * yet, says so in the status line instead.
 */
export function cardFlag(parcel: ParcelWithEvents, notice: string | undefined, t: Translate, locale?: string): CardFlag | null {
  const current = currentEvent(parcel.events, parcel.returnHeld);
  // After a missed delivery or a problem, or while customs asks the reader for something, the carrier waits on the reader.
  const actionNeeded = Boolean(current?.recipientAction) || ['failed_attempt', 'exception'].includes(current?.stage ?? '');
  const carrierIssue = !actionNeeded && ['customs', 'ready_for_pickup'].includes(current?.stage ?? '');
  const outage = parcel.carrierOutage && !actionNeeded
    ? t('attention.carrier_outage', { carrier: carrierInfo(parcel.carrierOutage.carrier, locale).name }) : null;
  const text = (notice && !carrierIssue && !outage ? notice : null) ?? outage
    ?? (parcel.syncStatus === 'error' && !numberToCheck(parcel.syncError) && !awaitedCarrier(parcel) ? t('attention.sync_error') : null);
  if (!text) return null;
  return { text, calm: text === outage, icon: notice && actionNeeded ? 'warning' : parcel.syncStatus === 'error' || outage ? 'refresh' : 'clock' };
}
