import 'server-only';

import {
  normalizeTrackingNumber, shopTrackingLinks, type ShopLinkFailure, type ShopLinkParcel, type ShopOrder, type ShopTrackingLink,
  type ShopTrackingPlatform,
} from 'universal-parcel-scraper';
import type { ApiOrderStage, ApiParcelOrder, ApiShopWait } from '../generated/apiContract';
import { isOrderStage } from '../lib/orderStages';
import { shopDisplayName, shopPlatformName } from '../lib/shopNames';
import { shopName } from '../lib/shops';
import { addedByColumns, waitAddedBy, type AddedBy } from './addedBy';
import { recordParcelOrder, recordShopLink } from './metrics';
import { captureOperationalError, errorType, logOperationalEvent } from './observability';
import { addNumbersToAccount, type ParcelAddition } from './parcelsFromText';
import {
  MOST_SHOP_LINKS, parcelNumbers, resolveSafely, unattended, withoutShortNumbers, type ResolvedShopLink, type Resolver, type UnresolvedShopLink,
} from './shopLinks';
import { SupabaseError, type SupabaseServiceClient } from './supabase';

/**
 * A shop's order link, kept for its owner with what it names (`shop_waits`). One that names no parcel yet, as before
 * the shop ships, stands for an order (parcelOrders.ts) named after it, which shows the stage the shop gives it: the
 * server asks the shop's platform again every few hours, daily after 14 days, and the order takes the parcels the link
 * then names (its number when the link names one, else the parcels take its title and the order goes). From then on,
 * as for a link that named parcels when it came in, the link is followed: its parcels point to it
 * (`packages.shop_wait_id`) and show the stage the shop gives each (`shop_stage`, the shop's own word, never a tracking
 * event), and it is read twice a day for the parcels the shop ships later while one of its parcels is still on its way.
 * Its owner opens it from the parcel or the order (`shopPageLink`). It goes with the order, or with the last of its
 * parcels (attach_shop_link_parcels).
 *
 * The link opens a page with the reader's name and address. Only the owner's row holds it (no client reads the table),
 * and it is never logged, reported, exported or shared, and answered only to its owner, who asks for it. A Shopify
 * order page's link also keeps the cookies its first visit was given (`session`), as long as the link: Shopify shows an
 * order's tracking to five browsers at most, and each check asks as the same one. An account at its parcel limit keeps
 * a plain wait instead, which ends after 14 days (the row then keeps its shop and name, to say so).
 */

export const WAIT_DAYS = 14;
/** The waits one account holds open, plain or standing for an order: a reader waits for a few orders at a time. */
export const MOST_OPEN_WAITS = 20;
/** How often a wait is asked again, and the most a platform's refusals stretch that to. */
const CHECK_EVERY_MS = 4 * 3_600_000;
const MOST_BACKOFF_MS = 24 * 3_600_000;
/** An order's link past its first 14 days, or one whose order is archived, is asked once a day. */
const LATE_CHECK_MS = 24 * 3_600_000;
/** A followed link is read again this often, for this long after it first named parcels. */
const FOLLOW_EVERY_MS = 12 * 3_600_000;
const FOLLOW_DAYS = 60;
/** After a refusal or a rate limit, the platform is left alone this long, every wait of it. */
const PLATFORM_PAUSE_MS = 3_600_000;
/** The links one scheduled run asks for, one after another. */
const CHECKS_PER_RUN = 8;
/** A wait asked for by hand (Add's "Wait for"), just answered "nothing yet", is asked again this soon. */
const FIRST_CHECK_MS = 30 * 60_000;
/** A wait that ran out is shown this long, then forgotten. */
const EXPIRED_KEPT_MS = 30 * 86_400_000;
/** The links an account keeps, read to find one again; each is a parcel's or an order's. */
const MOST_KEPT_LINKS = 1000;
/** The numbers a link's row remembers: the parcels of one order. */
const MOST_NUMBERS = 20;

/** Why a link is worth waiting for: the order may still ship, or the platform may answer later. */
const WAITABLE: ReadonlySet<ShopLinkFailure> = new Set(['not_found', 'no_tracking_yet', 'refused', 'rate_limited', 'unavailable']);
const REFUSALS: ReadonlySet<ShopLinkFailure> = new Set(['refused', 'rate_limited']);
/** What becomes of a parcel the account could not add yet. */
const UNADDED: ReadonlySet<ParcelAddition['outcome']> = new Set(['limited', 'full', 'unavailable']);
/** The shop's stages past which nothing is left to wait for. */
const DONE: ReadonlySet<string> = new Set(['delivered', 'cancelled']);
/** The years a shop's page can tell of; one outside them stands for no date. */
const STAGE_YEARS = { from: Date.UTC(2000, 0, 1), to: Date.UTC(2100, 0, 1) };

const WAIT_COLUMNS = 'id,platform,shop,label,created_at,next_check_at,expires_at,expired_at,order_id,followed_at';

interface WaitRow {
  id: string;
  platform: string;
  shop: string | null;
  label: string;
  created_at: string;
  next_check_at: string | null;
  expires_at: string | null;
  expired_at: string | null;
  order_id?: string | null;
  followed_at?: string | null;
}

interface DueRow extends WaitRow {
  user_id: string;
  link: string;
  session?: string | null;
  checks: number;
  /** Why the last check named no parcel; null too where the platform's page no longer said it was one. */
  last_reason?: string | null;
  numbers?: string[] | null;
  added_by?: string | null;
  added_by_assistant?: string | null;
}

type KeptLink = WaitRow & { link: string; numbers?: string[] | null };

/** The platform's pause after it refused, by platform. One server asks; a restart forgets, and asks once. */
const pausedUntil = new Map<string, number>();

/**
 * A shop link to keep, with the session its platform gave the first visit (UnresolvedShopLink.session) and what the
 * platform said of the order.
 */
export type WaitLink = ShopTrackingLink & { session?: string; order?: ShopOrder };

/** The longest session a wait keeps: a Shopify visit's cookies take about a kilobyte. */
const MOST_SESSION = 4096;

/** A wait as its owner's apps see it: without its link or session. */
export function shopWaitResponse(row: WaitRow): ApiShopWait {
  return {
    id: row.id,
    platform: row.platform as ApiShopWait['platform'],
    platform_name: shopPlatformName(row.platform),
    shop_name: shopDisplayName(row.shop),
    label: row.label,
    created_at: row.created_at,
    // An order's wait lasts as long as the order: apps that predate such orders read the day a plain wait would end.
    expires_at: row.expires_at ?? new Date(Date.parse(row.created_at) + WAIT_DAYS * 86_400_000).toISOString(),
    expired_at: row.expired_at,
    ...row.order_id ? { order_id: row.order_id } : {},
  };
}

function waitRows(value: unknown): WaitRow[] {
  return Array.isArray(value) ? value.filter((row): row is WaitRow => !!row && typeof row === 'object' && typeof row.id === 'string') : [];
}

const waitPath = (id: string) => `/rest/v1/shop_waits?${new URLSearchParams({ id: `eq.${id}` })}`;

/** The account's plain waits, open ones and those that ran out, oldest first: an order stands for each other link. */
export async function accountShopWaits(service: SupabaseServiceClient, userId: string): Promise<ApiShopWait[]> {
  const params = new URLSearchParams({
    select: WAIT_COLUMNS, user_id: `eq.${userId}`, order_id: 'is.null', followed_at: 'is.null', order: 'created_at.asc',
    limit: String(MOST_OPEN_WAITS * 2),
  });
  return waitRows(await service.request(`/rest/v1/shop_waits?${params}`)).map(shopWaitResponse);
}

/**
 * Removes one of the account's waits, with its link, and says which order stood for it, which stays. Null when the
 * account has no such wait.
 */
export async function removeShopWait(service: SupabaseServiceClient, userId: string, id: string): Promise<{ orderId: string | null } | null> {
  const params = new URLSearchParams({ id: `eq.${id}`, user_id: `eq.${userId}`, followed_at: 'is.null', select: 'id,order_id' });
  const [removed] = waitRows(await service.request(`/rest/v1/shop_waits?${params}`, { method: 'DELETE', prefer: 'return=representation' }));
  return removed ? { orderId: typeof removed.order_id === 'string' ? removed.order_id : null } : null;
}

/**
 * The account's kept links, by link: matched in memory, as a link never travels in an address (the database's logs
 * keep addresses).
 */
async function keptLinks(service: SupabaseServiceClient, userId: string): Promise<Map<string, KeptLink>> {
  const params = new URLSearchParams({ select: `${WAIT_COLUMNS},link,numbers`, user_id: `eq.${userId}`, link: 'not.is.null', limit: String(MOST_KEPT_LINKS) });
  const rows = waitRows(await service.request(`/rest/v1/shop_waits?${params}`)) as KeptLink[];
  return new Map(rows.map((row) => [row.link, row]));
}

/** The shop's number for an order as an order keeps it (parcelOrders.ts orderNumber), or null. */
function keptOrderNumber(value: string | undefined): string | null {
  const number = value?.trim() ?? '';
  return number && number.length <= 40 && /\d/.test(number) && (number.match(/[A-Za-z0-9]/g)?.length ?? 0) >= 4 ? number : null;
}

/** What whoever sends a link says of the order that stands for it: a private note, and its shop when the link names none. */
export interface SaidOfOrder {
  note?: string;
  shop?: string;
}

/**
 * Keeps an order for a link that names no parcel yet, named `label`, else after its shop or platform, with the shop's
 * number and stage for it when the platform said them, and what its sender said of it. An order the account keeps under
 * that number already is that one (keep_account_order). Null when the account holds as many parcels and orders as it may.
 */
async function keepLinkOrder(service: SupabaseServiceClient, userId: string, link: WaitLink, label: string, said: SaidOfOrder): Promise<ApiParcelOrder | null> {
  const shop = shopDisplayName(link.shop) || said.shop;
  const number = keptOrderNumber(link.order?.number);
  let kept: unknown;
  try {
    kept = await service.request('/rest/v1/rpc/keep_account_order', {
      method: 'POST',
      body: {
        p_user_id: userId, p_label: label || shop || shopPlatformName(link.platform), p_shop_name: shop ? shopName(shop) : null,
        p_stage: link.order?.stage ?? null, ...number ? { p_shop_order: number } : {}, ...said.note ? { p_note: said.note } : {},
      },
    });
  } catch (error) {
    if (error instanceof SupabaseError && (error.code === 'P0001' || error.code === '42501')) return null;
    throw error;
  }
  const row = (Array.isArray(kept) ? kept[0] : kept) as Record<string, unknown> | null | undefined;
  if (!row || typeof row.id !== 'string' || typeof row.label !== 'string') return null;
  recordParcelOrder('kept', 'shop_link');
  return {
    id: row.id, label: row.label, note: typeof row.note === 'string' ? row.note : null, created_at: String(row.created_at),
    ...isOrderStage(row.stage) ? { stage: row.stage, ...typeof row.stage_at === 'string' ? { stage_at: row.stage_at } : {} } : {},
    ...typeof row.shop_name === 'string' ? { from_shop: { id: null, name: row.shop_name } } : {},
    ...typeof row.shop_order === 'string' ? { shop_order: row.shop_order } : {},
    shop_page: true,
  };
}

async function deleteOrder(service: SupabaseServiceClient, userId: string, id: string): Promise<void> {
  await service.request(`/rest/v1/parcel_orders?${new URLSearchParams({ id: `eq.${id}`, user_id: `eq.${userId}` })}`, {
    method: 'DELETE', prefer: 'return=minimal',
  });
}

/**
 * The order goes, its parcels in its place: the one its number made or found already, else the first, which takes its
 * note, below its own, and what else it lacks (joinAccountOrder). An order whose note doesn't fit there stays.
 */
async function giveOrder(service: SupabaseServiceClient, userId: string, id: string, additions: readonly ParcelAddition[]): Promise<void> {
  const [first] = addedPackages(additions);
  const gone = additions.some((addition) => 'order' in addition && addition.order === id)
    || Boolean(first) && await service.joinAccountOrder(userId, id, first!);
  if (gone) recordParcelOrder(additions.some(({ outcome }) => outcome === 'added') ? 'numbered' : 'joined', 'shop_link');
}

export interface KeptWaits {
  waits: ApiShopWait[];
  /** The orders that stand for the links, which the apps list with the account's other orders. */
  orders: ApiParcelOrder[];
}

/**
 * Keeps each of `links` the account doesn't keep already, named `label`, while the account holds fewer than
 * MOST_OPEN_WAITS waits open: each with an order that stands for it, or a plain wait at the account's parcel limit.
 * `soon` asks the first time within the half hour, for a wait the reader asked for; otherwise after the usual few hours,
 * the link having just been asked. Returns the account's waits for the links, and the orders kept for them.
 */
export async function keepShopWaits(
  service: SupabaseServiceClient,
  userId: string,
  asked: readonly WaitLink[],
  label: string,
  { soon = false, now = Date.now(), addedBy, said = {} }: { soon?: boolean; now?: number; addedBy?: AddedBy; said?: SaidOfOrder } = {},
): Promise<KeptWaits> {
  const links = asked.filter(({ platform }) => waitsFor(platform));
  if (!links.length) return { waits: [], orders: [] };
  const byLink = await keptLinks(service, userId);
  const kept: KeptWaits = { waits: [], orders: [] };
  let room = MOST_OPEN_WAITS - [...byLink.values()].filter(({ followed_at: followed, expired_at: expired }) => !followed && !expired).length;
  const name = [...label.trim()].slice(0, 80).join('').trim();
  for (const link of links.slice(0, MOST_SHOP_LINKS)) {
    const known = byLink.get(link.url);
    if (known) {
      if (!known.followed_at) kept.waits.push(shopWaitResponse(known));
      continue;
    }
    if (room <= 0 || link.url.length > 2048) continue;
    const order = await keepLinkOrder(service, userId, link, name, said);
    try {
      const created = waitRows(await service.request('/rest/v1/shop_waits', {
        method: 'POST',
        prefer: 'return=representation',
        body: {
          user_id: userId,
          platform: link.platform,
          shop: link.shop?.slice(0, 80) || null,
          link: link.url,
          session: link.session && link.session.length <= MOST_SESSION ? link.session : null,
          label: order?.label ?? name,
          order_id: order?.id ?? null,
          next_check_at: new Date(now + (soon ? FIRST_CHECK_MS : CHECK_EVERY_MS)).toISOString(),
          // A link an order stands for waits as long as the order.
          expires_at: order ? null : new Date(now + WAIT_DAYS * 86_400_000).toISOString(),
          ...addedBy ? addedByColumns(addedBy) : {},
        },
      }));
      room -= 1;
      kept.waits.push(...created.map(shopWaitResponse));
      if (order && created.length) kept.orders.push(order);
    } catch (error) {
      // The order was made for this wait alone, unless the shop's number named it: one the account kept before stays.
      if (order && !keptOrderNumber(link.order?.number)) await deleteOrder(service, userId, order.id);
      // The same link kept by another request meanwhile: one wait is enough.
      if (!(error instanceof SupabaseError && error.code === '23505')) throw error;
    }
  }
  logOperationalEvent('shop_waits_kept', { links: links.length, waits: kept.waits.length, orders: kept.orders.length });
  return kept;
}

/** When a shop says a stage came, or null where no order can have come to it then: a page's empty or absurd date. */
function saidAt(at: string | undefined): string | null {
  const time = Date.parse(at ?? '');
  return time >= STAGE_YEARS.from && time < STAGE_YEARS.to ? at! : null;
}

/** The stage a parcel's shop gives it, and when, as a package keeps them. */
function parcelStage(parcel: ShopLinkParcel | undefined): { shop_stage: ApiOrderStage; shop_stage_at: string | null } | null {
  return parcel?.stage ? { shop_stage: parcel.stage, shop_stage_at: saidAt(parcel.stageAt) } : null;
}

interface LinkedPackage {
  id: string;
  tracking_number: string;
  archived_at?: string | null;
  current_stage?: string | null;
  shop_stage?: string | null;
  shop_stage_at?: string | null;
}

/**
 * Points the account's `packageIds` to the link's row, those pointing to none yet, and gives each of the link's parcels
 * the stage the shop gives it, with the shop's name to those that name none. Returns the parcels the row has.
 */
async function pointParcels(
  service: SupabaseServiceClient, userId: string, wait: { id: string; shop: string | null }, packageIds: readonly string[],
  parcels: readonly ShopLinkParcel[],
): Promise<LinkedPackage[]> {
  if (packageIds.length) {
    await service.request(`/rest/v1/packages?${new URLSearchParams({
      id: `in.(${[...new Set(packageIds)].join(',')})`, user_id: `eq.${userId}`, shop_wait_id: 'is.null',
    })}`, { method: 'PATCH', body: { shop_wait_id: wait.id }, prefer: 'return=minimal' });
  }
  const linked = await service.request<LinkedPackage[]>(`/rest/v1/packages?${new URLSearchParams({
    select: 'id,tracking_number,archived_at,current_stage,shop_stage,shop_stage_at', shop_wait_id: `eq.${wait.id}`, user_id: `eq.${userId}`,
    limit: '50',
  })}`);
  const packages = Array.isArray(linked) ? linked : [];
  const byNumber = new Map(parcels.map((parcel) => [normalizeTrackingNumber(parcel.trackingNumber), parcel]));
  const shop = shopDisplayName(wait.shop);
  for (const kept of packages) {
    const stage = parcelStage(byNumber.get(normalizeTrackingNumber(kept.tracking_number)));
    if (stage && (stage.shop_stage !== kept.shop_stage || stage.shop_stage_at !== (kept.shop_stage_at ?? null))) {
      await service.request(`/rest/v1/packages?${new URLSearchParams({ id: `eq.${kept.id}`, user_id: `eq.${userId}` })}`, {
        method: 'PATCH', body: stage, prefer: 'return=minimal',
      });
      Object.assign(kept, stage);
    }
  }
  if (shop && packageIds.length) {
    await service.request(`/rest/v1/packages?${new URLSearchParams({
      id: `in.(${[...new Set(packageIds)].join(',')})`, user_id: `eq.${userId}`, shop_name: 'is.null',
    })}`, { method: 'PATCH', body: { shop_name: shopName(shop) }, prefer: 'return=minimal' });
  }
  return packages;
}

/**
 * The numbers a link named, each once, as a row remembers them: but those the account could not add yet, for its
 * allowance, its parcel limit or their carrier, which are asked for again at the next reading.
 */
function linkNumbers(parcels: readonly ShopLinkParcel[], additions: readonly ParcelAddition[]): string[] {
  const unadded = new Set(additions.flatMap(({ outcome, trackingNumber }) => (
    UNADDED.has(outcome) ? [normalizeTrackingNumber(trackingNumber) ?? trackingNumber] : [])));
  return [...new Set(parcels.flatMap(({ trackingNumber }) => normalizeTrackingNumber(trackingNumber) ?? []))]
    .filter((number) => !unadded.has(number)).slice(0, MOST_NUMBERS);
}

/** The parcels an addition gave the account: added now, or followed already. */
function addedPackages(additions: readonly ParcelAddition[]): string[] {
  return additions.flatMap((addition) => ((addition.outcome === 'added' || addition.outcome === 'known') && addition.packageId ? [addition.packageId] : []));
}

/**
 * Keeps the platforms' links that named parcels with those parcels: the account's `additions` of them point to the
 * link at once, and a parcel the reader adds later under one of its numbers, as from a pasted link, within the day
 * (attach_shop_link_parcels). A link the account kept already, as one an order stood for, is followed from now on.
 */
export async function followShopLinks(
  service: SupabaseServiceClient,
  userId: string,
  resolved: readonly ResolvedShopLink[],
  additions: readonly ParcelAddition[],
  label: string,
  { now = Date.now(), addedBy }: { now?: number; addedBy?: AddedBy } = {},
): Promise<void> {
  const links = resolved.filter(({ link }) => waitsFor(link.platform) && link.url.length <= 2048);
  if (!links.length) return;
  const at = new Date(now).toISOString();
  const byLink = await keptLinks(service, userId);
  for (const { link, parcels, session } of links.slice(0, MOST_SHOP_LINKS)) {
    const named = linkNumbers(parcels, []);
    if (!named.length) continue;
    const ofLink = additions.filter(({ trackingNumber }) => named.includes(normalizeTrackingNumber(trackingNumber) ?? trackingNumber));
    const packageIds = addedPackages(ofLink);
    const kept = byLink.get(link.url);
    const sessionColumn = session && session.length <= MOST_SESSION ? { session } : {};
    // None of its parcels is in the account yet, which could not add them, or whose reader has only pasted the link
    // again: it waits on, with its order, and the next check adds them.
    if (kept && !kept.followed_at && !packageIds.length) {
      await service.request(waitPath(kept.id), {
        method: 'PATCH', prefer: 'return=minimal', body: { next_check_at: new Date(now + FIRST_CHECK_MS).toISOString(), ...sessionColumn },
      });
      continue;
    }
    const remembered = [...new Set([...kept?.numbers ?? [], ...linkNumbers(parcels, additions)])].slice(-MOST_NUMBERS);
    // A new link whose parcels the account could add none of is as one its reader leaves out: they were told so.
    const numbers = remembered.length ? remembered : named;
    let row: { id: string; shop: string | null } | undefined;
    if (kept) {
      await service.request(waitPath(kept.id), {
        method: 'PATCH', prefer: 'return=minimal',
        body: {
          numbers, numbers_at: at, ...sessionColumn,
          ...kept.followed_at ? {} : { followed_at: at, expires_at: null, next_check_at: new Date(now + FOLLOW_EVERY_MS).toISOString() },
        },
      });
      // The order the link stood for is its parcels now; the followed link stays (forget_order_shop_waits).
      if (!kept.followed_at && kept.order_id) await giveOrder(service, userId, kept.order_id, ofLink);
      row = kept;
    } else {
      try {
        [row] = waitRows(await service.request('/rest/v1/shop_waits', {
          method: 'POST',
          prefer: 'return=representation',
          body: {
            user_id: userId, platform: link.platform, shop: link.shop?.slice(0, 80) || null, link: link.url, ...sessionColumn,
            label: [...label.trim()].slice(0, 80).join('').trim(), followed_at: at, numbers, numbers_at: at, expires_at: null,
            // Read again soon for the stages of the parcels the reader adds from it, then twice a day.
            next_check_at: new Date(now + (packageIds.length ? FOLLOW_EVERY_MS : FIRST_CHECK_MS)).toISOString(),
            ...addedBy ? addedByColumns(addedBy) : {},
          },
        }));
      } catch (error) {
        if (!(error instanceof SupabaseError && error.code === '23505')) throw error;
      }
    }
    if (row) await pointParcels(service, userId, row, packageIds, parcels);
  }
}

/** Calls followShopLinks, reporting a failure rather than failing the parcels it follows. */
export async function followShopLinksSafely(...args: Parameters<typeof followShopLinks>): Promise<void> {
  try {
    await followShopLinks(...args);
  } catch (error) {
    captureOperationalError(error, { component: 'shop_links', operation: 'follow' });
  }
}

/**
 * Links no wait keeps. A mailing tool's redirect counts another click of the reader's at each check: one that led to a
 * platform's page waits for that page. Amazon's short link opens a shipped parcel's Share tracking page or none, and
 * ShipStation's link holds its parcel's number itself: asking again says nothing new.
 */
const NEVER_WAITS: ReadonlySet<string> = new Set(['redirect', 'amazon', 'shipstation']);

/** Whether a wait may keep a link of the platform. */
export function waitsFor(platform: string): boolean {
  return !NEVER_WAITS.has(platform);
}

/** The links of a text's unresolved shop links worth waiting for, each with its session and what it said of the order. */
export function waitableLinks(unresolved: readonly UnresolvedShopLink[]): WaitLink[] {
  return unresolved.filter(({ reason, link }) => WAITABLE.has(reason) && waitsFor(link.platform))
    .map(({ link, session, order }) => ({ ...link, ...session ? { session } : {}, ...order ? { order } : {} }));
}

/** The shop links a text holds, read for a wait the reader asks for. */
export function textShopLinks(text: string): ShopTrackingLink[] {
  return shopTrackingLinks(text.slice(0, 16_000)).slice(0, MOST_SHOP_LINKS);
}

function delayAfter(reason: ShopLinkFailure, checks: number, usual = CHECK_EVERY_MS): number {
  return REFUSALS.has(reason) ? Math.min(MOST_BACKOFF_MS, CHECK_EVERY_MS * 2 ** Math.min(checks, 4)) : usual;
}

interface KeptOrder {
  id: string;
  label: string;
  stage: string | null;
  shop_order: string | null;
  archived_at: string | null;
}

/** Gives the order what the platform says of it: the stage it changed to, and the shop's number it lacked. */
async function updateLinkOrder(service: SupabaseServiceClient, userId: string, order: KeptOrder, said: ShopOrder | undefined, now: number): Promise<void> {
  const number = order.shop_order ? null : keptOrderNumber(said?.number);
  const stage = said?.stage && said.stage !== order.stage ? said.stage : null;
  if (!number && !stage) return;
  await service.request(`/rest/v1/parcel_orders?${new URLSearchParams({ id: `eq.${order.id}`, user_id: `eq.${userId}` })}`, {
    method: 'PATCH', prefer: 'return=minimal',
    body: { ...number ? { shop_order: number } : {}, ...stage ? { stage, stage_at: saidAt(said?.stageAt) ?? new Date(now).toISOString() } : {} },
  });
}

/** Asks one due link and keeps what its platform says; whether it named the parcels it was waiting for. */
async function checkWait(service: SupabaseServiceClient, wait: DueRow, now: number, resolve: Resolver | undefined): Promise<boolean> {
  const at = new Date(now).toISOString();
  const link = { platform: wait.platform as ShopTrackingPlatform, url: wait.link, ...(wait.shop ? { shop: wait.shop } : {}) };
  const answer = await resolveSafely(link, resolve, undefined, wait.session ?? undefined);
  // An email's link adds no short number of no courier's, as the email itself (`unattended`); a followed one still
  // gives its parcels their stage.
  const email = wait.added_by === 'email';
  const resolution = email && !wait.followed_at ? unattended(answer, Boolean(wait.order_id)) : answer;
  recordShopLink(resolution.platform ?? link.platform, wait.followed_at ? 'follow' : 'wait', resolution.status === 'resolved' ? 'resolved' : resolution.reason);
  // The cookies the platform set this time, for the next check to ask as the same browser.
  const session = resolution.session && resolution.session !== wait.session && resolution.session.length <= MOST_SESSION
    ? { session: resolution.session } : {};
  const update = (body: Record<string, unknown>) => service.request(waitPath(wait.id), {
    method: 'PATCH', body: { checks: wait.checks + 1, ...session, ...body }, prefer: 'return=minimal',
  });
  const reason = resolution.status === 'unresolved' ? resolution.reason : resolution.parcels.length ? null : 'no_tracking_yet';
  // The first page in a row that isn't the platform's: a followed link is read on, as it ends with its parcels.
  const unread = answer.status === 'unresolved' && !WAITABLE.has(answer.reason) && (Boolean(wait.followed_at) || !wait.checks || Boolean(wait.last_reason));
  const addedBy = waitAddedBy(wait);
  if (wait.followed_at) {
    const parcels = resolution.status === 'resolved' ? resolution.parcels : [];
    const known = new Set(wait.numbers ?? []);
    // The parcels the shop shipped since: those the link named before were added then, or left out by the reader.
    const later = parcelNumbers(email ? withoutShortNumbers(parcels) : parcels).filter(({ normalized }) => !known.has(normalized));
    const additions = later.length
      ? await addNumbersToAccount(service, wait.user_id, later, wait.label, { skipDeleted: true, emailPostcode: null, ...addedBy ? { addedBy } : {} })
      : [];
    const linked = await pointParcels(service, wait.user_id, wait, addedPackages(additions), parcels);
    const numbers = [...new Set([...known, ...linkNumbers(parcels, additions)])].slice(-MOST_NUMBERS);
    // An order the shop still ships parcels for, or says is not over, is read again even when its parcels so far arrived.
    const open = later.length > 0 || Boolean(resolution.order?.stage && !DONE.has(resolution.order.stage));
    // A link whose parcels the reader hasn't added a day on has none to follow: it goes (attach_shop_link_parcels).
    const done = (linked.length
      ? !open && linked.every((parcel) => parcel.archived_at || parcel.current_stage === 'delivered' || DONE.has(parcel.shop_stage ?? ''))
      : now - Date.parse(wait.followed_at) > 86_400_000)
      || now - Date.parse(wait.followed_at) > FOLLOW_DAYS * 86_400_000;
    const next = done ? null
      : new Date(now + (unread ? LATE_CHECK_MS : reason ? delayAfter(reason, wait.checks, FOLLOW_EVERY_MS) : FOLLOW_EVERY_MS)).toISOString();
    if (reason && REFUSALS.has(reason)) pausedUntil.set(wait.platform, now + PLATFORM_PAUSE_MS);
    await update({ next_check_at: next, last_reason: reason && WAITABLE.has(reason) ? reason : null, ...numbers.length ? { numbers, numbers_at: at } : {} });
    return false;
  }
  const [order] = wait.order_id
    ? await service.request<KeptOrder[]>(`/rest/v1/parcel_orders?${new URLSearchParams({
      select: 'id,label,stage,shop_order,archived_at', id: `eq.${wait.order_id}`, user_id: `eq.${wait.user_id}`,
    })}`) ?? []
    : [];
  // The reader deleted the order, and its wait with it, while the shop was asked, or gave its number by hand.
  if (wait.order_id && !order) return false;
  if (order) await updateLinkOrder(service, wait.user_id, order, resolution.order, now);
  if (resolution.status === 'resolved' && resolution.parcels.length) {
    const label = order?.label ?? wait.label;
    // One parcel takes the order's place, under its title, with its note and shop. No postcode comes with a link: the
    // reader is asked for the one a carrier needs, as for an email's parcel. One an email's link names is added again
    // no more than one the email itself names.
    const additions = await addNumbersToAccount(service, wait.user_id, parcelNumbers(resolution.parcels), label, {
      emailPostcode: null, ...email ? { skipDeleted: true } : {}, ...addedBy ? { addedBy } : {},
      ...order ? { order: { id: order.id, keepTitle: true, only: true } } : {},
    });
    const outcomes = new Set(additions.map(({ outcome }) => outcome));
    const packageIds = addedPackages(additions);
    // An order goes for a parcel in its place alone; a plain wait ends as well with parcels Peek can't add.
    if (packageIds.length || !order && (outcomes.has('known') || outcomes.has('refused') || outcomes.has('deleted'))) {
      const numbers = linkNumbers(resolution.parcels, additions);
      await update({
        followed_at: at, expires_at: null, label, last_reason: null, next_check_at: new Date(now + FOLLOW_EVERY_MS).toISOString(),
        ...numbers.length ? { numbers, numbers_at: at } : {},
      });
      // Several parcels take the order's title, and the order goes; its link stays with them.
      if (order) await giveOrder(service, wait.user_id, order.id, additions);
      await pointParcels(service, wait.user_id, wait, packageIds, resolution.parcels);
      return true;
    }
    if (!order || additions.some(({ outcome }) => UNADDED.has(outcome))) {
      // The account's allowance or the database: the parcels are asked for again within the hour.
      await update({ next_check_at: new Date(now + PLATFORM_PAUSE_MS).toISOString() });
      return false;
    }
  }
  const failure = reason ?? 'no_tracking_yet';
  if (unread) {
    await update({ last_reason: null, next_check_at: new Date(now + LATE_CHECK_MS).toISOString() });
    return false;
  }
  if (order) {
    // An order keeps its link: a link no platform reads any more, or an order the shop says is done, is no longer asked.
    const over = !WAITABLE.has(failure) || DONE.has(resolution.order?.stage ?? '');
    const late = order.archived_at || now - Date.parse(wait.created_at) > WAIT_DAYS * 86_400_000;
    if (REFUSALS.has(failure)) pausedUntil.set(wait.platform, now + PLATFORM_PAUSE_MS);
    await update({
      last_reason: WAITABLE.has(failure) ? failure : null,
      next_check_at: over ? null : new Date(now + delayAfter(failure, wait.checks, late ? LATE_CHECK_MS : CHECK_EVERY_MS)).toISOString(),
    });
    return false;
  }
  if (!WAITABLE.has(failure)) {
    // A link no platform reads any more: nothing to wait for.
    await update({ link: null, session: null, expired_at: at, last_reason: null });
    return false;
  }
  if (REFUSALS.has(failure)) pausedUntil.set(wait.platform, now + PLATFORM_PAUSE_MS);
  await update({ last_reason: failure, next_check_at: new Date(now + delayAfter(failure, wait.checks)).toISOString() });
  return false;
}

export interface ShopWaitRun {
  checked: number;
  resolved: number;
  expired: number;
}

/**
 * One scheduled run's links: plain waits past their 14 days lose their link, and are forgotten a month later; parcels
 * added under a link's numbers point to it; then the few most overdue links are asked, one after another, while their
 * platform isn't paused. A wait whose platform names parcels adds them to its owner's deliveries (in place of its
 * order) and is followed from then on. A refusal or a rate limit backs that link off and pauses its platform. A page
 * that no longer says which platform's it is may be the shop's maintenance, queue or password page: the link is asked
 * once more a day later before it is given up.
 */
export async function checkShopWaits(
  service: SupabaseServiceClient,
  { now = Date.now(), resolve, signal }: { now?: number; resolve?: Resolver; signal?: AbortSignal } = {},
): Promise<ShopWaitRun> {
  const at = new Date(now).toISOString();
  const expired = waitRows(await service.request(`/rest/v1/shop_waits?${new URLSearchParams({ expired_at: 'is.null', expires_at: `lte.${at}`, select: 'id' })}`, {
    method: 'PATCH', body: { link: null, session: null, expired_at: at }, prefer: 'return=representation', signal,
  })).length;
  await service.request(`/rest/v1/shop_waits?${new URLSearchParams({ expired_at: `lt.${new Date(now - EXPIRED_KEPT_MS).toISOString()}` })}`, {
    method: 'DELETE', prefer: 'return=minimal', signal,
  });
  await service.request('/rest/v1/rpc/attach_shop_link_parcels', { method: 'POST', body: { p_now: at }, signal });
  // A paused platform's links leave the run's places to the others'.
  const paused = [...pausedUntil].flatMap(([platform, until]) => (until > now ? [platform] : []));
  const due = await service.request<DueRow[]>(`/rest/v1/shop_waits?${new URLSearchParams({
    select: `${WAIT_COLUMNS},user_id,link,session,checks,last_reason,numbers,added_by,added_by_assistant`, expired_at: 'is.null',
    next_check_at: `lte.${at}`, order: 'next_check_at.asc', limit: String(CHECKS_PER_RUN),
    ...paused.length ? { platform: `not.in.(${paused.join(',')})` } : {},
  })}`, { signal });
  let checked = 0;
  let resolved = 0;
  for (const wait of Array.isArray(due) ? due : []) {
    if (signal?.aborted || (pausedUntil.get(wait.platform) ?? 0) > now || typeof wait.link !== 'string') continue;
    checked += 1;
    try {
      if (await checkWait(service, wait, now, resolve)) resolved += 1;
    } catch (error) {
      // What the platform said of this link can't be kept: it is asked again later, and the links after it go on.
      captureOperationalError(error, { component: 'shop_links', operation: 'check_wait' });
      await service.request(waitPath(wait.id), {
        method: 'PATCH', body: { checks: wait.checks + 1, next_check_at: new Date(now + CHECK_EVERY_MS).toISOString() }, prefer: 'return=minimal',
      });
    }
  }
  if (checked || expired) logOperationalEvent('shop_waits_checked', { checked, resolved, expired });
  return { checked, resolved, expired };
}

/**
 * The shop's order page kept for one of the account's parcels or orders, for its owner to open; null when none is
 * kept. Only the owner's session asks, and the link is answered to it alone.
 */
export async function shopPageLink(
  service: SupabaseServiceClient, userId: string, of: { packageId: string } | { orderId: string },
): Promise<string | null> {
  let filter: Record<string, string>;
  if ('packageId' in of) {
    const [parcel] = await service.request<{ shop_wait_id: string | null }[]>(`/rest/v1/packages?${new URLSearchParams({
      select: 'shop_wait_id', id: `eq.${of.packageId}`, user_id: `eq.${userId}`,
    })}`) ?? [];
    if (!parcel?.shop_wait_id) return null;
    filter = { id: `eq.${parcel.shop_wait_id}` };
  } else {
    filter = { order_id: `eq.${of.orderId}`, order: 'created_at.asc' };
  }
  const [kept] = await service.request<{ link: string | null }[]>(`/rest/v1/shop_waits?${new URLSearchParams({
    select: 'link', user_id: `eq.${userId}`, link: 'not.is.null', limit: '1', ...filter,
  })}`) ?? [];
  return typeof kept?.link === 'string' ? kept.link : null;
}

/** How often the server looks for waits due: each is asked every few hours. */
const RUN_EVERY_MS = 5 * 60_000;

const globalWaits = globalThis as typeof globalThis & { __deliveryShopWaits?: { client: SupabaseServiceClient; timer: ReturnType<typeof setInterval> } };

/**
 * Runs `checkShopWaits` every few minutes, one run at a time, beside the parcel checks. A run that fails is reported,
 * and the next tries again.
 */
export function startShopWaits(service: SupabaseServiceClient): void {
  const current = globalWaits.__deliveryShopWaits;
  if (current?.client === service) return;
  if (current) clearInterval(current.timer);
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    try {
      await checkShopWaits(service);
    } catch (error) {
      logOperationalEvent('shop_waits_failed', { error_type: errorType(error) }, 'error');
      captureOperationalError(error, { component: 'shop-waits', operation: 'check' });
    } finally {
      running = false;
    }
  };
  const timer = setInterval(() => { void run(); }, RUN_EVERY_MS);
  timer.unref?.();
  globalWaits.__deliveryShopWaits = { client: service, timer };
}

export function stopShopWaits(): void {
  const current = globalWaits.__deliveryShopWaits;
  if (current) clearInterval(current.timer);
  globalWaits.__deliveryShopWaits = undefined;
}

/** Forgets the platforms' pauses, for tests. */
export function resetShopWaitPauses(): void {
  pausedUntil.clear();
}
