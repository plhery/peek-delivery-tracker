import type { ParcelWithEvents } from '../types';
import { CatalogNeeded, carrierInfo, displayedCarrierId } from './carrierAnswers';

/** Every carrier a parcel's card, its search and its place in the list may name. */
function namedCarriers(parcel: ParcelWithEvents) {
  return [
    displayedCarrierId(parcel), parcel.carrier, parcel.originalCarrier, parcel.trackingSource, parcel.deliveryCarrier,
    parcel.autoChangedFrom, parcel.writtenAheadBy, parcel.carrierOutage?.carrier, parcel.carrierRefusal?.carrier,
  ];
}

/**
 * Whether only the whole catalog can tell what the deliveries show of these parcels' carriers: most lists are with
 * carriers that have a page on Peek, which the deliveries draw without it (carrierAnswers.ts).
 */
export function listNeedsCatalog(parcels: readonly ParcelWithEvents[]): boolean {
  try {
    for (const parcel of parcels) for (const carrier of namedCarriers(parcel)) if (carrier) carrierInfo(carrier);
    return false;
  } catch (reason) {
    if (reason instanceof CatalogNeeded) return true;
    throw reason;
  }
}
