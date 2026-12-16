import { useEffect } from 'react';
import type { ParcelWithEvents, ShopPause } from '../types';
import { requiresAmazonAccount } from './amazon';
import { trackAction } from './analytics';
import { shopName } from './shops';
import { isDelivered } from './stages';

/**
 * Why a parcel an app added from a shop stopped updating, or null while it updates: its shop's reading is paused
 * (`shop.paused`), it is neither delivered nor archived, and only the phone's reads of the shop follow it. A parcel the
 * server follows from a link (`amazon-order`) or a carrier follows keeps updating (served.ts' `shopFollow`).
 */
export function shopStopped(parcel: Pick<ParcelWithEvents, 'shop' | 'carrier' | 'trackingNumber' | 'archivedAt' | 'events'>): ShopPause | null {
  const paused = parcel.shop?.paused;
  if (!paused || parcel.archivedAt || isDelivered(parcel.events)) return null;
  if (parcel.carrier === 'amazon-order' || !requiresAmazonAccount(parcel.carrier, parcel.trackingNumber)) return null;
  return paused;
}

/** The shop a stopped parcel's notice names: the one its shop line names, else its site's ("amazon.fr" is Amazon). */
export function shopStoppedName(parcel: Pick<ParcelWithEvents, 'shop' | 'fromShop'>): string {
  return parcel.fromShop?.name ?? shopName(parcel.shop?.site) ?? parcel.shop?.site ?? '';
}

/** The line under the notice's title that says why, by the pause, with the site. */
export const SHOP_STOPPED_REASON_KEYS = {
  signed_out: 'parcel.shopStopped.signedOut',
  check: 'parcel.shopStopped.check',
  disconnected: 'parcel.shopStopped.disconnected',
} as const satisfies Record<ShopPause, string>;

const counted = new Set<string>();

/** Counts `shop-stopped-shown` by pause as a card, a page or the list's banner shows it: once for each parcel (a
 * banner: each site) and place on this page load. */
export function useShopStoppedShown(id: string, spot: 'card' | 'page' | 'banner', reason: ShopPause | null): void {
  useEffect(() => {
    if (!reason) return;
    const key = `${spot}:${id}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction('shop-stopped-shown', undefined, spot, reason);
  }, [id, spot, reason]);
}

/** The first sentence of the list's banner for a site, by pause. */
export const SHOP_STOPPED_BANNER_KEYS = {
  signed_out: 'shopImport.stopped.signedOut',
  check: 'shopImport.stopped.check',
  disconnected: 'shopImport.stopped.disconnected',
} as const satisfies Record<ShopPause, string>;

/** A site whose parcels' updates stopped, for the list's banner: why, and how many of `parcels` it stopped. */
export interface StoppedSite { site: string; reason: ShopPause; count: number }

/** The sites whose parcels in `parcels` stopped updating (`shopStopped`), one for each site and pause, in the order
 * their first parcel comes. */
export function stoppedSites(parcels: readonly Pick<ParcelWithEvents, 'shop' | 'carrier' | 'trackingNumber' | 'archivedAt' | 'events'>[]): StoppedSite[] {
  const sites = new Map<string, StoppedSite>();
  for (const parcel of parcels) {
    const reason = shopStopped(parcel);
    const site = parcel.shop?.site;
    if (!reason || !site) continue;
    const key = `${site} ${reason}`;
    const known = sites.get(key);
    if (known) known.count += 1;
    else sites.set(key, { site, reason, count: 1 });
  }
  return [...sites.values()];
}

/** Forgets what was counted, for tests. */
export function resetShopStoppedShown(): void {
  counted.clear();
}
