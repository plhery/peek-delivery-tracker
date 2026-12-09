import 'server-only';

import { isPickupCode, normalizeTrackingNumber } from '../../lib/carriers';
import { codeFollowsOtherLabel } from '../../peek/lookup/reading';
import { labelledCodes } from '../parcelsFromText';
import { carrierLink } from './carrierSender';
import type { InboundMail } from './mail';
import type { MailReading } from './receive';
import { senderEntry } from './senders';
import { shippingSubject } from './shippingSubject';

/**
 * What the doubt ladder says of an email's doubtful code. Rows 2 (a carrier named beside the code) and 4 (a carrier
 * named in the body, asked first) wait for the carriers' entries.
 *
 * - `0`: a veto refuses it, whatever else is true.
 * - `1`: a link to the carrier's own site carries it.
 * - `3`: a tracking label stands before it, in a shipping email that names nothing else.
 * - `5`: nothing anchors it.
 */
export type ShortCodeRow = '0' | '1' | '3' | '5';
/** Whether the code was added, would be once its row is switched on, or is refused. */
export type ShortCodeOutcome = 'added' | 'would_add' | 'refused';
export interface ShortCodeVerdict {
  row: ShortCodeRow;
  outcome: ShortCodeOutcome;
  /** The veto that refused it, or what decided its row. */
  reason: string;
}

/** A code of eight digits or fewer: shops' order and shipment numbers, lockers' and counters' codes. */
const SHORT_DIGITS = /^\d{1,8}$/;

/** Whether a code stands whole in a link, as a path's part or a parameter's value. */
function carriesCode(link: string, code: string): boolean {
  return new RegExp(String.raw`(?<![A-Za-z0-9])${code}(?![A-Za-z0-9])`, 'i').test(link);
}

/**
 * The doubt ladder for the one code a tracking or parcel label stands before in an email that today's reading leaves
 * unread (`labelledCodes`): a shop's or a regional courier's short or shapeless number, which may also be an order's or
 * a locker's code. Null when the email holds none. `read` are the numbers the email gave, added or not, and `others`
 * says it named a parcel some other way, as a shop's link that waits.
 *
 * It only counts for now: no row adds a parcel. The first row that fits decides. A veto comes first: a sender whose
 * short codes are never a parcel's (senders.ts), an email that is no shipping notice, another number the email gave,
 * several such codes, a locker's code, a code that also stands after an order's, a customer's or a phone's label, or
 * eight digits or fewer that no carrier's link carries.
 */
export function shortCodeVerdict(mail: Pick<InboundMail, 'from' | 'origin' | 'subject' | 'text' | 'trackingLinks'>, reading: Pick<MailReading, 'delivered' | 'linksOnly' | 'orderConfirmation'>, read: readonly string[], others = false): ShortCodeVerdict | null {
  const known = read.map(normalizeTrackingNumber);
  const codes = labelledCodes(mail.text).filter(({ normalized }) => !known.some((number) => number.includes(normalized) || normalized.includes(number)));
  if (!codes.length) return null;
  const refused = (reason: string, row: ShortCodeRow = '0'): ShortCodeVerdict => ({ row, outcome: 'refused', reason });
  if (senderEntry(mail)?.verdict === 'never') return refused('sender');
  if (reading.linksOnly) return refused('links_only');
  if (reading.orderConfirmation) return refused('order_confirmation');
  if (reading.delivered) return refused('delivered');
  if (known.length || others) return refused('other_read');
  if (codes.length > 1) return refused('several');
  const [code] = codes as [typeof codes[number]];
  if (code.pickup || isPickupCode(code.normalized)) return refused('pickup_code');
  if (codeFollowsOtherLabel(mail.text, code.normalized)) return refused('other_label');
  if (mail.trackingLinks.some((link) => carrierLink(link) && carriesCode(link, code.normalized))) {
    return { row: '1', outcome: 'would_add', reason: 'carrier_link' };
  }
  if (SHORT_DIGITS.test(code.normalized)) return refused('short_digits');
  if (!code.tracking) return refused('shipment_label', '5');
  if (!shippingSubject(mail.subject)) return refused('subject', '5');
  return { row: '3', outcome: 'would_add', reason: 'tracking_label' };
}
