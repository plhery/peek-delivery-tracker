import 'server-only';

import { createHash } from 'node:crypto';
import { requiresAmazonAccount } from '../../lib/amazon';
import { fromShop } from '../../lib/shops';
import { isRecord, type JsonObject } from '../types';

/**
 * How a parcel an app added from a shop is served (readings.ts tells how a reading is stored). Apart from the routes so
 * that serving a parcel (eventPlaces.ts) needs nothing of them.
 */

/** How far from a phone's update a row the server saw without a time of its own is the same step. */
const SAME_STEP_MS = 12 * 60 * 60 * 1000;

/** Who follows a parcel the phone added from a shop. */
export type ShopFollow = 'phone' | 'server' | 'carrier';

export function shopFollow(parcel: { carrier?: unknown; tracking_number?: unknown }): ShopFollow {
  const carrier = String(parcel.carrier ?? '');
  if (carrier === 'amazon-order') return 'server';
  return requiresAmazonAccount(carrier, String(parcel.tracking_number ?? '')) ? 'phone' : 'carrier';
}

/** A uuid made from a phone update's id, so the apps see the same id at each serving. */
function updateUuid(id: string): string {
  const hex = createHash('sha256').update(id).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-${((parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16)}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

const SHOP_COLUMNS = ['shop_site', 'shop_read_at', 'shop_paused', 'shop_updates'] as const;

/**
 * A stored package row as it is served with its shop: `from_shop` names the shop it was bought from (lib/shops.ts),
 * and the rest is its shop's reading (`withShopSite`).
 */
export function withShopReading(row: JsonObject): JsonObject {
  if (!('shop_name' in row)) return withShopSite(row);
  const { shop_name: name, ...rest } = row;
  const shop = fromShop(name);
  const served = withShopSite(rest);
  return shop ? { ...served, from_shop: shop } : served;
}

/**
 * A stored package row as it is served once its shop's reading is merged: `shop` says the site it came from, when the
 * phone last read it and whether reading is paused; a parcel the server follows from a link shows the phone's updates
 * among its rows, in place of a row of the server's in the same stage seen within 12 hours without a time of its own.
 * Rows without a shop's site are served as they are, without the columns.
 */
function withShopSite(row: JsonObject): JsonObject {
  if (!SHOP_COLUMNS.some((column) => column in row)) return row;
  const { shop_site: site, shop_read_at: readAt, shop_paused: paused, shop_updates: stored, ...rest } = row;
  if (typeof site !== 'string' || !site) return rest;
  const shop = { site, read_at: typeof readAt === 'string' ? readAt : null, paused: typeof paused === 'string' ? paused : null };
  const updates = shopFollow(rest) === 'server' && Array.isArray(stored) ? stored.filter(isRecord) : [];
  if (!updates.length || !Array.isArray(rest.tracking_events)) return { ...rest, shop };
  const packageId = String(rest.id ?? '');
  const phone = updates.flatMap((update): JsonObject[] => {
    const occurred = typeof update.occurred_at === 'string' ? Date.parse(update.occurred_at) : NaN;
    if (typeof update.id !== 'string' || !Number.isFinite(occurred) || typeof update.text !== 'string' || typeof update.stage !== 'string') return [];
    return [{
      id: updateUuid(update.id), package_id: packageId, stage: update.stage, description: update.text,
      location: typeof update.place === 'string' ? update.place : null, occurred_at: new Date(occurred).toISOString(),
      stored_at: typeof update.seen_at === 'string' ? update.seen_at : shop.read_at ?? new Date(occurred).toISOString(),
      provider_event_id: update.id,
      time: typeof update.at === 'string' ? update.at : null,
    }];
  });
  const sameStep = (event: JsonObject) => event.observed === true && phone.some((update) => update.stage === event.stage
    && Math.abs(Date.parse(String(update.occurred_at)) - Date.parse(String(event.occurred_at))) <= SAME_STEP_MS);
  const kept = rest.tracking_events.filter((event) => !isRecord(event) || !sameStep(event));
  return { ...rest, shop, tracking_events: [...kept, ...phone] };
}
