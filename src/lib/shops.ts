import type { ApiFromShop, ApiShopId } from '../generated/apiContract';
import type { ParcelWithEvents } from '../types';

/**
 * The shop a parcel or an order was bought from (`from_shop`), as an app's import from the shop, an assistant or a
 * forwarded email names it. Any name is kept; the shops below are known: a name written another way ("Amazon.co.uk",
 * "TEMU", amazon.fr) is stored in the shop's own spelling, and `src/brand/platforms.json` gives those it holds their
 * colours and truck. Another shop is drawn neutral. The contract's ShopId lists the same.
 */
export const SHOPS = {
  amazon: 'Amazon',
  temu: 'Temu',
  aliexpress: 'AliExpress',
  shein: 'Shein',
  ebay: 'eBay',
  vinted: 'Vinted',
} as const satisfies Record<ApiShopId, string>;

export type ShopId = keyof typeof SHOPS;

/** A shop Peek knows (`id`), or null for another, and its name. */
export type FromShop = ApiFromShop;

/** How long a shop's name may be. */
export const MOST_SHOP_NAME_LENGTH = 40;

const IDS = Object.keys(SHOPS) as ShopId[];

/**
 * The known shop a value names: its id, its name in any case, or its site or store ("amazon.fr", "Amazon.co.uk",
 * "www.temu.com"); null for any other.
 */
export function shopId(value: unknown): ShopId | null {
  if (typeof value !== 'string') return null;
  const folded = value.trim().toLowerCase().replace(/^www\./, '');
  if (!folded || folded.length > 60) return null;
  const head = folded.split('.')[0]!;
  return IDS.find((id) => id === folded || (head === id && folded.includes('.'))) ?? null;
}

/**
 * A shop's name as it is stored: a known shop's own spelling, else the name on one line, at most
 * `MOST_SHOP_NAME_LENGTH` characters; null for none.
 */
export function shopName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const known = shopId(value);
  if (known) return SHOPS[known];
  const name = value.replace(/\s+/gu, ' ').trim();
  return name ? Array.from(name).slice(0, MOST_SHOP_NAME_LENGTH).join('').trim() : null;
}

/** The shop an app reads a parcel from: the one its shop line names, else its site's ("amazon.fr" is Amazon). */
export function parcelShopName(parcel: Pick<ParcelWithEvents, 'shop' | 'fromShop'>): string {
  return parcel.fromShop?.name ?? shopName(parcel.shop?.site) ?? parcel.shop?.site ?? '';
}

/** The shop as parcels and orders serve a stored name, or null for none. */
export function fromShop(stored: unknown): FromShop | null {
  if (typeof stored !== 'string' || !stored.trim()) return null;
  return { id: shopId(stored), name: stored };
}

/**
 * The shop a parcel's card, and its delivery emails, name under its name ("From Amazon"): none when the name says it
 * already ("Amazon order").
 */
export function shopLineShop(name: string, shop: FromShop | null | undefined): FromShop | null {
  return shop && !name.toLocaleLowerCase().includes(shop.name.toLocaleLowerCase()) ? shop : null;
}
