import { useEffect } from 'react';
import type { FromShop } from '../types';
import { trackAction, type ShopReason } from './analytics';

const counted = new Set<string>();

/** What a shop's mark is counted under: the shop Peek knows, or `other`. */
export function shopReason(shop: FromShop): ShopReason {
  return shop.id ?? 'other';
}

/**
 * Counts, by shop, once for each order or parcel on this page load: a shop's order card (`shop-order-shown`), a parcel
 * card's shop badge (`shop-badge-shown`), or the badge on a parcel's page (`shop-badge-page-shown`), an account's,
 * a guest's or a shared link's.
 */
export function useShopShown(action: 'shop-order-shown' | 'shop-badge-shown' | 'shop-badge-page-shown', id: string, shop: FromShop | null | undefined): void {
  const reason = shop ? shopReason(shop) : null;
  useEffect(() => {
    if (!reason) return;
    const key = `${action}:${id}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction(action, undefined, undefined, reason);
  }, [action, id, reason]);
}

/**
 * Counts the line on a parcel's page that says where the shop's order page has it (`shop-stage-shown`), once for each
 * parcel on this page load, by shop.
 */
export function useShopStageShown(id: string, shown: boolean, shop: FromShop | null | undefined): void {
  const reason = shown ? shop ? shopReason(shop) : 'other' : null;
  useEffect(() => {
    if (!reason) return;
    const key = `shop-stage-shown:${id}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction('shop-stage-shown', undefined, undefined, reason);
  }, [id, reason]);
}

/** Forgets what was counted, for tests. */
export function resetShopShown(): void {
  counted.clear();
}
