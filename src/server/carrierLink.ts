import 'server-only';

import type { NumberInText } from '../peek/lookup/reading';
import { activeRequirements, normalizeCarrierInputs } from './carriers';
import { isRecord, type JsonObject } from './types';

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

/**
 * A carrier's private tracking link (Planzer's, with the token that shows the shop a parcel waits at) as it is kept
 * with this number, or null when the carrier takes none for it, as its public page's.
 */
export function linkForNumber(carrier: string, trackingNumber: string, url: string, postcode = '', phoneDigits = ''): string | null {
  if (!url || !activeRequirements(carrier, trackingNumber).some(({ field }) => field === 'trackingUrl')) return null;
  try {
    return normalizeCarrierInputs(carrier, trackingNumber, url, postcode, phoneDigits).trackingUrl;
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    return null;
  }
}

/**
 * The text's numbers, each with the private link the text gives for it by part of the number: Planzer's emails print
 * `reference.shipment` and link the shipment alone. `read` are the numbers with the links' own among them, which
 * `linkedNumbersOnce` leaves out of `numbers`. A link the carrier doesn't take for the printed number stays out.
 */
export function withTheirLinks(numbers: readonly NumberInText[], read: readonly NumberInText[]): NumberInText[] {
  const links = read.filter(({ normalized, match }) => match.source === 'link' && match.trackingUrl
    && !numbers.some((number) => number.normalized === normalized));
  if (!links.length) return [...numbers];
  return numbers.map((number) => {
    const { carrier } = number.match;
    const link = links.find(({ normalized, match }) => match.carrier === carrier
      && (number.normalized.includes(normalized) || normalized.includes(number.normalized)));
    if (!link) return number;
    return { ...number, match: { ...number.match, trackingUrl: linkForNumber(carrier, number.normalized, link.match.trackingUrl!) ?? undefined } };
  });
}

/**
 * The link a check asks a parcel's carrier with: the parcel's own, else the one of the parcel merged into it when the
 * carrier takes it for this number, as when a shop's page gave the parcel's number and the carrier's email its
 * shipment's.
 */
export function parcelLink(parcel: JsonObject, carrier: string): string | null {
  if (typeof parcel.tracking_url === 'string') return parcel.tracking_url;
  const merged = isRecord(parcel.carrier_data) ? text(parcel.carrier_data.merged_tracking_url) : '';
  return linkForNumber(carrier, text(parcel.tracking_number), merged, text(parcel.dpd_postcode));
}
