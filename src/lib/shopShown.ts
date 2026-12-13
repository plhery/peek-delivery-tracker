import { useEffect } from 'react';
import type { FromShop } from '../types';
import { trackAction, type ShopReason } from './analytics';

const counted = new Set<string>();

/** What a shop's mark is counted under: the shop Peek knows, or `other`. */
export function shopReason(shop: FromShop): ShopReason {
  return shop.id ?? 'other';
}

/**
 * Counts a shop's order card (`shop-order-shown`) or a parcel card's line naming its shop (`shop-line-shown`) as the
 * list shows it, by shop: once for each order or parcel on this page load.
 */
export function useShopShown(action: 'shop-order-shown' | 'shop-line-shown', id: string, shop: FromShop | null | undefined): void {
  const reason = shop ? shopReason(shop) : null;
  useEffect(() => {
    if (!reason) return;
    const key = `${action}:${id}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackAction(action, undefined, undefined, reason);
  }, [action, id, reason]);
}

/** Forgets what was counted, for tests. */
export function resetShopShown(): void {
  counted.clear();
}
