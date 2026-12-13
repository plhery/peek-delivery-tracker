import { useEffect } from 'react';
import type { FromShop } from '../types';
import { trackAction, type ShopReason } from './analytics';
import type { Translate } from './messages';
import { shopLineShop } from './shops';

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

/**
 * The line a parcel's card writes under its name for the shop it came from ("From Amazon"), unless its name says it
 * already, counted as shown: the same for an account's parcel and a guest's.
 */
export function useShopLine(id: string, name: string, shop: FromShop | null | undefined, t: Translate): { shop: FromShop | null; line: string | null } {
  const named = shopLineShop(name, shop);
  useShopShown('shop-line-shown', id, named);
  return { shop: named, line: named && t('parcel.fromShop', { shop: named.name }) };
}

/** Forgets what was counted, for tests. */
export function resetShopShown(): void {
  counted.clear();
}
