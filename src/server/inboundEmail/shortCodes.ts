import 'server-only';

import { namedOnlyCarriers } from 'universal-parcel-scraper';
import { isPickupCode, normalizeTrackingNumber } from '../../lib/carriers';
import { codeFollowsOtherLabel, type NumberInText } from '../../peek/lookup/reading';
import type { CarrierId } from '../../types';
import { labelledCodes } from '../parcelsFromText';
import { carriersOfLink, shortCodeCarriersNamed } from './carrierSender';
import type { InboundMail } from './mail';
import type { MailReading } from './receive';
import { senderEntry } from './senders';
import { shippingSubject } from './shippingSubject';

/**
 * What the doubt ladder says of an email's doubtful code. A carrier that gives a short code only beside its name
 * (`namedOnlyRules`: Airmee's six letters and digits) is one the dictionary knows.
 *
 * - `0`: a veto refuses it, whatever else is true.
 * - `1`: a link to a carrier's own site carries it.
 * - `2`: a carrier the dictionary knows, whose shape it fits, is named on its label's line or in the subject, or sent
 *   the email.
 * - `3`: a tracking label stands before it, in a shipping email that names nothing else.
 * - `4`: a shipment's or a parcel's label stands before it, in a shipping email whose text names one carrier the
 *   dictionary knows, whose shape it fits: that carrier would be asked first.
 * - `5`: nothing anchors it.
 */
export type ShortCodeRow = '0' | '1' | '2' | '3' | '4' | '5';
/** Whether the code is added, would be once its carrier knows it and the parcel is the reader's, or is refused. */
export type ShortCodeOutcome = 'added' | 'would_check' | 'refused';
export interface ShortCodeVerdict {
  row: ShortCodeRow;
  outcome: ShortCodeOutcome;
  /** The veto that refused it, or what decided its row. */
  reason: string;
  /**
   * The code an `added` verdict gives the account (`shortCodeNumber`), under the carrier that anchors it, or under none
   * (`unknown`) when a label alone does. `verify` marks its parcel to verify (toVerify.ts): all but a code the
   * carrier's own link carries in a shape the dictionary knows as its own.
   */
  add?: { normalized: string; carrier: CarrierId; verify: boolean };
}

/** A code of eight digits or fewer: shops' order and shipment numbers, lockers' and counters' codes. */
const SHORT_DIGITS = /^\d{1,8}$/;

/** Whether a code stands whole in a link, as a path's part or a parameter's value. */
function carriesCode(link: string, code: string): boolean {
  return new RegExp(String.raw`(?<![A-Za-z0-9])${code}(?![A-Za-z0-9])`, 'i').test(link);
}

/** The one carrier among `carriers` the dictionary knows whose shape the code fits, or null for none or several. */
function shortCodeCarrier(code: string, carriers: readonly CarrierId[]): CarrierId | null {
  const fits = namedOnlyCarriers(code, [...new Set(carriers)]);
  return fits.length === 1 ? fits[0]! : null;
}

/**
 * The doubt ladder for the one code a tracking or parcel label stands before in an email that today's reading leaves
 * unread (`labelledCodes`): a shop's or a regional courier's short or shapeless number, which may also be an order's or
 * a locker's code. Null when the email holds none. `read` are the numbers the email gave, added or not, and `others`
 * says it named a parcel some other way, as a shop's link that waits.
 *
 * The first row that fits decides. A veto comes first: a sender whose short codes are never a parcel's (senders.ts),
 * an email that is no shipping notice, another number the email gave, several such codes, a locker's code, a code
 * that also stands after an order's, a customer's or a phone's label, or eight digits or fewer that nothing anchors.
 * Row 1 adds the code under the carrier whose link carries it, row 2 under the one the dictionary knows that its name
 * or its own email anchors, and row 3 under none, which the universal providers look for (`add`). Row 4 only counts.
 */
export function shortCodeVerdict(
  mail: Pick<InboundMail, 'from' | 'origin' | 'subject' | 'text' | 'trackingLinks'>,
  reading: Pick<MailReading, 'carriers' | 'delivered' | 'linksOnly' | 'orderConfirmation'>,
  read: readonly string[],
  others = false,
): ShortCodeVerdict | null {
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
  const { normalized } = code;
  if (code.pickup || isPickupCode(normalized)) return refused('pickup_code');
  if (codeFollowsOtherLabel(mail.text, normalized)) return refused('other_label');
  const added = (row: ShortCodeRow, reason: string, carrier: CarrierId, verify = true): ShortCodeVerdict => (
    { row, outcome: 'added', reason, add: { normalized, carrier, verify } });
  const linked = [...new Set(mail.trackingLinks.filter((link) => carriesCode(link, normalized)).flatMap(carriersOfLink))];
  if (linked.length) {
    const carrier = shortCodeCarrier(normalized, linked);
    return carrier ? added('1', 'carrier_link', carrier, false) : added('1', 'carrier_link', linked.length === 1 ? linked[0]! : 'unknown');
  }
  const anchors: [readonly CarrierId[], string][] = [
    [code.carrier ? [code.carrier] : [], 'label_line'],
    [shortCodeCarriersNamed(mail.subject), 'subject'],
    [reading.carriers, 'carrier_mail'],
  ];
  for (const [carriers, reason] of anchors) {
    const carrier = shortCodeCarrier(normalized, carriers);
    if (carrier) return added('2', reason, carrier);
  }
  if (SHORT_DIGITS.test(normalized)) return refused('short_digits');
  if (!code.tracking) {
    const named = shortCodeCarriersNamed(mail.text);
    if (named.length === 1 && shortCodeCarrier(normalized, named) && shippingSubject(mail.subject)) {
      return { row: '4', outcome: 'would_check', reason: 'carrier_in_text' };
    }
    return refused('shipment_label', '5');
  }
  if (!shippingSubject(mail.subject)) return refused('subject', '5');
  return added('3', 'tracking_label', 'unknown');
}

/** The number an `added` verdict gives the account: its code, as its carrier's when one anchors it, else of no carrier's. */
export function shortCodeNumber({ normalized, carrier }: NonNullable<ShortCodeVerdict['add']>): NumberInText {
  const named = carrier !== 'unknown';
  return {
    normalized,
    match: { trackingNumber: normalized, source: 'text', carrier, confidence: named ? 'high' : 'none', candidates: named ? [carrier] : [], preferred: [] },
  };
}
