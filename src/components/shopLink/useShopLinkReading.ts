import { CARRIER_DEFINITIONS, shopTrackingLinks } from 'universal-parcel-scraper';
import type { ApiAuth } from '../../lib/apiClient';
import type { CarrierId } from '../../types';
import { useShopLinkReadingWith, type ShopLinkReader } from './shopLinkReading';

export type { ShopLinkReading } from './shopLinkReading';

/** Shops' tracking-page links and the carriers Peek knows, as the carrier catalog has them. */
export const shopLinkReader: ShopLinkReader = {
  names: (text) => shopTrackingLinks(text).length > 0,
  carrier: (id) => (id in CARRIER_DEFINITIONS && id !== 'unknown' ? id as CarrierId : null),
};

/** `useShopLinkReadingWith`, for a screen that comes with the carrier catalog. */
export function useShopLinkReading(
  text: string,
  hasNumber: boolean,
  auth: ApiAuth | undefined,
  onFound: (trackingNumber: string, carrier: CarrierId | null) => void,
) {
  return useShopLinkReadingWith(text, hasNumber, auth, onFound, shopLinkReader);
}
