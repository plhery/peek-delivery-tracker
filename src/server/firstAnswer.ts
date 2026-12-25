import type { CarrierResult } from 'universal-parcel-scraper';
import { isRecord, type JsonObject } from './types';

/**
 * Whether the carrier's first answer with scans for a parcel to verify (toVerify.ts) is the parcel its email named, or
 * another shipment under the same code. It contradicts the email when its newest scan is more than 30 days older than
 * the email, it was delivered before the email came, or, where both say, it goes to another country or postcode. Each
 * test that cannot tell, as when the email's own time is unknown, the carrier masks the address or a pickup point's may
 * stand in its place, says nothing: only what the answer shows can contradict the email. Another sender's name does
 * not: a marketplace's parcel comes from its seller, and a shop's from the warehouse that packs for it. It confirms the
 * parcel, and says so (`otherSender`).
 */
export type FirstAnswer =
  | { verdict: 'confirmed'; otherSender?: true }
  | { verdict: 'contradicted'; reason: 'old_scans' | 'delivered_before' | 'destination_country' | 'destination_postcode' };

const DAY_MS = 86_400_000;
/** A shipping email follows its parcel's scans within days: an answer whose newest scan is older is another shipment's. */
const OLDEST_SCAN_BEFORE_EMAIL_MS = 30 * DAY_MS;
/** How far before the email a delivery may be dated and still be its parcel's: a late email, or a clock read in another zone. */
const DELIVERY_MARGIN_MS = DAY_MS;

/** The answer's dated scans: not Peek's own rows, nor a stage change seen without the carrier's time. */
function scanTimes(events: readonly JsonObject[], stage?: string): number[] {
  return events.flatMap((event) => {
    if (String(event.provider_event_id ?? '').startsWith('app:')) return [];
    if (isRecord(event.raw_data) && event.raw_data.observed_without_provider_timestamp === true) return [];
    if (stage && event.stage !== stage) return [];
    const at = Date.parse(String(event.occurred_at ?? ''));
    return Number.isFinite(at) ? [at] : [];
  });
}

/** A name with its marks folded away, cut into words, without legal forms and words every shop's name may hold. */
const COMMON_WORDS = new Set(['ab', 'ag', 'aps', 'as', 'bv', 'co', 'com', 'company', 'corp', 'de', 'eu', 'gmbh', 'inc',
  'kft', 'kg', 'llc', 'ltd', 'limited', 'mbh', 'nv', 'ohg', 'online', 'oy', 'plc', 'pty', 'sa', 'sarl', 'sas', 'se',
  'shop', 'sl', 'spa', 'srl', 'sro', 'store', 'the', 'ug', 'uk', 'zoo']);
function nameWords(name: string): string[] {
  return name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 1 && !COMMON_WORDS.has(word));
}

/** Whether the sender the carrier names is the email's shop: null when either name is too short or masked to tell. */
export function sameShop(sender: string, shop: string): boolean | null {
  if (/[*•]/.test(sender)) return null;
  const sent = nameWords(sender);
  const named = nameWords(shop);
  const whole = [sent.join(''), named.join('')];
  if (whole.some((name) => name.length < 3)) return null;
  return whole[0]!.includes(whole[1]!) || whole[1]!.includes(whole[0]!)
    || sent.some((word) => word.length >= 4 && named.includes(word));
}

const MASKED = /[*•]|\d[xX]{2}|[xX]{2}\d/;

/**
 * Whether the address the carrier shows holds the email's postcode: true when it does, false when it holds another
 * postcode of the same shape where an address puts one, null when it tells nothing, as a masked address or one with no
 * postcode. Of an address on several lines, the first is the street's; on a line, a postcode opens it, before the town
 * or alone ("75011 Paris", "B-1000 Brussel"), or follows a comma before the town, never a number a street may hold.
 */
export function holdsPostcode(address: string, postcode: string): boolean | null {
  if (MASKED.test(address)) return null;
  // Its digits and letters, with or without a space between a run of one and a run of the other ("1012 AB").
  const wanted = postcode.toUpperCase().replace(/[^\dA-Z-]/g, '');
  if (!wanted) return null;
  const spaced = (pattern: string) => pattern.replace(/(\d)(?=[A-Z])|([A-Z])(?=\d)/g, '$1$2 ');
  const exact = spaced(wanted).replace(/ /g, '\\s?');
  if (new RegExp(`(?<![\\p{L}\\p{N}])${exact}(?![\\p{L}\\p{N}])`, 'iu').test(address)) return true;
  const shape = spaced(wanted).replace(/\d/g, '\\d').replace(/[A-Z]/g, '[A-Z]').replace(/ /g, '\\s?');
  const opening = new RegExp(`^(?:[A-Z]{1,2}-)?(${shape})(?:\\s+(?=\\p{L})|\\s*$)`, 'iu');
  const afterComma = new RegExp(`,\\s*(?:[A-Z]{1,2}-)?(${shape})\\s+(?=\\p{L})`, 'iu');
  const lines = address.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  for (const line of lines.length > 1 ? lines.slice(1) : lines) {
    const found = opening.exec(line) ?? afterComma.exec(line);
    if (found && found[1]!.replace(/\s+/g, '').toUpperCase() !== wanted) return false;
  }
  return null;
}

/**
 * The first answer's verdict for a parcel marked to verify, from its normalized scans (`events`), or null when the
 * parcel carries no mark or the answer brings no scan: the mark then stays for the next answer.
 */
export function firstAnswer(parcel: JsonObject, result: CarrierResult, events: readonly JsonObject[]): FirstAnswer | null {
  if (parcel.verify_until == null) return null;
  const scans = scanTimes(events);
  if (!scans.length) return null;
  const context = isRecord(parcel.verify_context) ? parcel.verify_context : {};
  const emailAt = Date.parse(String(context.email_at ?? ''));
  if (Number.isFinite(emailAt)) {
    if (Math.max(...scans) < emailAt - OLDEST_SCAN_BEFORE_EMAIL_MS) return { verdict: 'contradicted', reason: 'old_scans' };
    const deliveredAt = Date.parse(String(result.delivered_at ?? ''));
    const delivered = [...scanTimes(events, 'delivered'), ...Number.isFinite(deliveredAt) ? [deliveredAt] : []];
    if (delivered.some((at) => at < emailAt - DELIVERY_MARGIN_MS)) return { verdict: 'contradicted', reason: 'delivered_before' };
  }
  const country = typeof context.country === 'string' ? context.country.toUpperCase() : '';
  const destination = typeof result.destination_country === 'string' ? result.destination_country.trim().toUpperCase() : '';
  if (/^[A-Z]{2}$/.test(country) && /^[A-Z]{2}$/.test(destination) && country !== destination) {
    return { verdict: 'contradicted', reason: 'destination_country' };
  }
  if (typeof context.postcode === 'string' && context.postcode.trim() && typeof result.receiver_address === 'string'
    && !result.pickup_point && holdsPostcode(result.receiver_address, context.postcode) === false) {
    return { verdict: 'contradicted', reason: 'destination_postcode' };
  }
  const otherSender = typeof context.shop === 'string' && typeof result.sender_name === 'string'
    && sameShop(result.sender_name, context.shop) === false;
  return { verdict: 'confirmed', ...otherSender ? { otherSender } : {} };
}
