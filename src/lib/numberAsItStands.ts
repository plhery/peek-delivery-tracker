import type { CarrierId } from '../types';
import { isAmazonTrackingNumber } from './amazon';
import { carrierRequirements, isPickupCode, normalizeTrackingNumber, notTrackingNumber, parseTrackingInput, tracksAutomatically } from './carriers';

/**
 * The parcel a text adds as it stands: a tracking number and nothing else, with the carrier its shape names, when Add
 * would save it without asking or offering anything more. Null when Add has a say first: the text is a link or a
 * message, an Amazon number, a pickup code or a placeholder, a shape several carriers share that none follows by
 * itself, or a carrier that takes a postcode or another input.
 */
export function numberAsItStands(text: string, country: string | null): { trackingNumber: string; carrier: CarrierId } | null {
  const parsed = parseTrackingInput(text);
  const trackingNumber = parsed.trackingNumber.trim();
  const normalized = normalizeTrackingNumber(trackingNumber);
  if (!normalized || normalizeTrackingNumber(text) !== normalized) return null;
  if (isAmazonTrackingNumber(normalized) || isPickupCode(normalized) || notTrackingNumber(normalized, country)) return null;
  if (parsed.confidence === 'low' && !tracksAutomatically(parsed.carrier)) return null;
  if (carrierRequirements(parsed.carrier, trackingNumber).length > 0) return null;
  return { trackingNumber, carrier: parsed.carrier };
}
