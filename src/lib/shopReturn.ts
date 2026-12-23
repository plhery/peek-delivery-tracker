import type { ParcelWithEvents } from '../types';
import { shopStoppedName } from './shopStopped';

/**
 * The shop a parcel goes back to by the shop's own word (`shop.returned`), or null. The reader sends it back themselves:
 * the page quotes the shop, and says neither that a carrier takes it back nor whom to ask about it. When it left is not
 * known either: the shop says a return was asked for, not that the parcel is on its way.
 */
export function returnShop(parcel: Pick<ParcelWithEvents, 'shop' | 'fromShop'>): string | null {
  return parcel.shop?.returned ? shopStoppedName(parcel) : null;
}
