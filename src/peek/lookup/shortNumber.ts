import { formatTrackingNumber } from '../../lib/carrierAnswers';
import { normalizeTrackingNumber } from '../../lib/parcelAnswers';
import type { CarrierId } from '../../types';

/** A long number as a card writes it: its two ends. A short one stays whole. */
export function shortNumber(number: string, carrier: CarrierId): string {
  const plain = normalizeTrackingNumber(number);
  return plain.length > 14 ? `${plain.slice(0, 7)}…${plain.slice(-4)}` : formatTrackingNumber(number, carrier);
}
