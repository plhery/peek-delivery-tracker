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
