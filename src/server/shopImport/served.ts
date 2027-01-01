import 'server-only';

import { createHash } from 'node:crypto';
import { requiresAmazonAccount } from '../../lib/amazon';
import { isOrderStage } from '../../lib/orderStages';
import { fromShop } from '../../lib/shops';
import { returnScan } from '../returnInProgress';
import { isRecord, type JsonObject } from '../types';

/**
 * How a parcel an app added from a shop is served (readings.ts tells how a reading is stored). Apart from the routes so
 * that serving a parcel (eventPlaces.ts) needs nothing of them.
 */

/** How far from a phone's update a row the server saw without a time of its own is the same step. */
const SAME_STEP_MS = 12 * 60 * 60 * 1000;

/** Who follows a parcel the phone added from a shop. */
export type ShopFollow = 'phone' | 'server' | 'carrier';

/** The carriers that follow a shop's parcel by the share link the shop gives for it. */
const SHARE_LINK_CARRIERS: ReadonlySet<string> = new Set(['amazon-order', 'temu-order']);

/**
 * Whether only its buyer's Amazon account shows the parcel, so that no check asks anyone. Amazon India's public tracker
 * knows what Amazon carries for other sellers and not an order of its own shop, under numbers that look alike: the site
 * the parcel was added from (`shop_site`) tells them apart.
 */
export function onlyBuyerSees(parcel: { carrier?: unknown; tracking_number?: unknown; shop_site?: unknown }): boolean {
  const carrier = String(parcel.carrier ?? '');
  return requiresAmazonAccount(carrier, String(parcel.tracking_number ?? ''))
    || (carrier === 'amazon-in' && typeof parcel.shop_site === 'string' && parcel.shop_site.startsWith('amazon.'));
}

export function shopFollow(parcel: { carrier?: unknown; tracking_number?: unknown; shop_site?: unknown }): ShopFollow {
  if (SHARE_LINK_CARRIERS.has(String(parcel.carrier ?? ''))) return 'server';
  return onlyBuyerSees(parcel) ? 'phone' : 'carrier';
}

/**
 * The stored row of a parcel an app has just added from a shop, as the add answers it. One only the phone follows is
 * `unsupported` from the start, which its first check stores a little later: the apps send what the shop's page said
 * of a parcel only where the answer says so, and mark one that arrived as delivered by hand where it doesn't.
 */
export function addedShopParcel(row: JsonObject): JsonObject {
  return shopFollow(row) === 'phone' ? { ...row, sync_status: 'unsupported', sync_error: null } : row;
}

/** A uuid made from a phone update's id, so the apps see the same id at each serving. */
function updateUuid(id: string): string {
  const hex = createHash('sha256').update(id).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-${((parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16)}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

const SHOP_COLUMNS = ['shop_site', 'shop_read_at', 'shop_paused', 'shop_updates', 'shop_return'] as const;

/**
 * A stored package row as it is served with its shop: `from_shop` names the shop it was bought from (lib/shops.ts),
 * `shop_page` says its owner can open the shop's order page it came from, `shop_stage` (and `shop_stage_at`) is where
 * that page says it stands, and the rest is its shop's reading (`withShopSite`).
 */
export function withShopReading(row: JsonObject): JsonObject {
  return withShopPage(withFromShop(row));
}

function withFromShop(row: JsonObject): JsonObject {
  if (!('shop_name' in row)) return withShopSite(row);
  const { shop_name: name, ...rest } = row;
  const shop = fromShop(name);
  const served = withShopSite(rest);
  return shop ? { ...served, from_shop: shop } : served;
}

function withShopPage(row: JsonObject): JsonObject {
  if (!('shop_wait_id' in row) && !('shop_stage' in row)) return row;
  const { shop_wait_id: page, shop_stage: stage, shop_stage_at: stageAt, ...rest } = row;
  return {
    ...rest,
    ...typeof page === 'string' ? { shop_page: true } : {},
    ...isOrderStage(stage) ? { shop_stage: stage, ...typeof stageAt === 'string' ? { shop_stage_at: stageAt } : {} } : {},
  };
}

/**
 * A stored package row as it is served once its shop's reading is merged: `shop` says the site it came from, when the
 * phone last read it and whether reading is paused; a parcel the server follows from a link shows the phone's updates
 * among its rows, in place of a row of the server's in the same stage seen within 12 hours without a time of its own. A
 * delivery the phone read from before the server had the parcel waiting at a pickup point is its arrival there.
 * One that goes back to the shop says how far (`shop.returned`) and shows its steps among its rows, whoever follows it
 * (`returnRows`), unless the carrier's own rows tell of the return under way. Rows without a shop's site are served as they are, without the columns.
 */
function withShopSite(row: JsonObject): JsonObject {
  if (!SHOP_COLUMNS.some((column) => column in row)) return row;
  const { shop_site: site, shop_read_at: readAt, shop_paused: paused, shop_updates: stored, shop_return: goesBack, ...rest } = row;
  if (typeof site !== 'string' || !site) return rest;
  const said = isRecord(goesBack) ? goesBack : null;
  // Where the parcel's carrier says itself that it is on its way back, its scans tell the return, with their times and
  // places: the shop's word is left out until the shop has it back.
  const returned = said && !said.back_at && returnScan(rest, scans(rest)) ? null : said;
  const shop = { site, read_at: typeof readAt === 'string' ? readAt : null, paused: typeof paused === 'string' ? paused : null,
    ...returned ? { returned: returned.back_at ? 'back' : 'under_way' } : {} };
  const updates = shopFollow(rest) === 'server' && Array.isArray(stored) ? stored.filter(isRecord) : [];
  if (!(updates.length || returned) || !Array.isArray(rest.tracking_events)) return { ...rest, shop };
  const packageId = String(rest.id ?? '');
  const waited = Math.max(...scans(rest).filter((event) => event.stage === 'ready_for_pickup').map((event) => Date.parse(String(event.occurred_at)) || 0), 0);
  const phone = updates.flatMap((update): JsonObject[] => {
    const occurred = typeof update.occurred_at === 'string' ? Date.parse(update.occurred_at) : NaN;
    if (typeof update.id !== 'string' || !Number.isFinite(occurred) || typeof update.text !== 'string' || typeof update.stage !== 'string') return [];
    return [{
      id: updateUuid(update.id), package_id: packageId, description: update.text,
      stage: update.stage === 'delivered' && occurred <= waited ? 'ready_for_pickup' : update.stage,
      location: typeof update.place === 'string' ? update.place : null, occurred_at: new Date(occurred).toISOString(),
      stored_at: typeof update.seen_at === 'string' ? update.seen_at : shop.read_at ?? new Date(occurred).toISOString(),
      provider_event_id: update.id,
      time: typeof update.at === 'string' ? update.at : null,
    }];
  });
  const sameStep = (event: JsonObject) => event.observed === true && phone.some((update) => update.stage === event.stage
    && Math.abs(Date.parse(String(update.occurred_at)) - Date.parse(String(event.occurred_at))) <= SAME_STEP_MS);
  const kept = rest.tracking_events.filter((event) => !isRecord(event) || !sameStep(event));
  return { ...rest, shop, tracking_events: [...kept, ...phone, ...returned ? returnRows(packageId, site, returned) : []] };
}

const scans = (row: JsonObject): JsonObject[] => Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord) : [];

/**
 * The rows of a parcel that goes back to its shop, at the times the phone first read each step on the orders page, which
 * gives none: the problem that starts a return, said as a carrier's scan says it (`return_state`, returnInProgress.ts),
 * and the parcel back with the shop.
 */
function returnRows(packageId: string, site: string, returned: JsonObject): JsonObject[] {
  const row = (step: 'started' | 'back', at: unknown, words: unknown, stage: string, more: JsonObject): JsonObject[] => {
    const seen = typeof at === 'string' ? Date.parse(at) : NaN;
    if (!Number.isFinite(seen)) return [];
    const when = new Date(seen).toISOString();
    const source = `shop:${site}:return-${step}`;
    return [{
      id: updateUuid(`${packageId}:${source}`), package_id: packageId, stage, description: typeof words === 'string' ? words : '',
      location: null, occurred_at: when, stored_at: when, provider_event_id: source, observed: true, ...more,
    }];
  };
  return [...row('started', returned.started_at, returned.text, 'exception', { return_state: 'under_way' }),
    ...row('back', returned.back_at, returned.back_text, 'returned', {})];
}
