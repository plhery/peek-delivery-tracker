import type { CarrierResult } from 'universal-parcel-scraper';
import { showsDelivery } from './disputedDelivery';
import type { JsonObject } from './types';

/**
 * Who a parcel is for, where it is addressed and who took it, as its carrier's own answer said (`told`), where the
 * history a tracking provider serves in its place (`answer`) does not: providers leave the recipient out. Who took it
 * goes with a delivery alone. Nothing for a carrier's own answer, which says itself what it shows.
 */
export function recipientTold(told: JsonObject | CarrierResult, answer: CarrierResult): Partial<CarrierResult> {
  if (typeof answer.tracking_provider !== 'string') return {};
  const kept = (key: 'receiver_name' | 'receiver_address' | 'signed_by') => {
    const words = told[key];
    return answer[key] == null && typeof words === 'string' && words ? { [key]: words } : {};
  };
  return { ...kept('receiver_name'), ...kept('receiver_address'), ...(showsDelivery(answer) ? kept('signed_by') : {}) };
}

/**
 * The partner named for the delivery and its number (`told`), where a tracking provider's history served in the carrier's
 * place names no partner: the partner is asked by them while the carrier fails. Where its name comes from goes with it: one
 * read from copied scans alone is not asked under the parcel's own number.
 */
export function partnerTold(told: JsonObject | CarrierResult, answer: CarrierResult): Partial<CarrierResult> {
  if (typeof answer.tracking_provider !== 'string' || answer.delivery_carrier != null || answer.delivery_tracking_number != null) return {};
  const kept = (key: 'delivery_carrier' | 'delivery_tracking_number' | 'delivery_carrier_source') => {
    const value = (told as JsonObject)[key];
    return typeof value === 'string' && value ? { [key]: value } : {};
  };
  return { ...kept('delivery_carrier'), ...kept('delivery_tracking_number'), ...kept('delivery_carrier_source') };
}
