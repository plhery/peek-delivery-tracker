import 'server-only';

import { isCatalogCarrier, carrierInfo } from '../../lib/carriers';
import { PACKS, type ListedParcel, type RouteScan, type Shop, type ShopAccount, type ShopCallEntry, type ShopKey, type ShopPack, type TrialAnswer } from '../../developers/types';
import { apiRoute, HttpError, requireService, requireUser, type ApiContext, type RouteParameters } from '../api';
import { canonicalOrigin } from '../siteHosts';
import { balanceOf } from './balance';
import { callbackAddress, RETRY_AFTER_SECONDS, sendSampleCall, type PostCallback } from './callbacks';
import { paceWords } from './emails';
import { ShopApiError } from './errors';
import { newCallbackSecret, newKey, PARCEL_ID, type KeyMode } from './keys';
import { routeOf, shopParcel, type ShopParcelRow } from './parcel';
import { cursorFrom, parcelPage } from './parcels';
import { registered, registerItem, type RegisterItem } from './register';
import { shopApiMode, shopApiUrl } from './settings';
import { ShopApiStore, type ShopCallbackRow, type ShopCustomer, type ShopKeyRow, type ShopPackRow } from './store';
import { testRoute } from './testParcels';
import { wakeShopApi } from './worker';

/** What the pages of a signed-in shop read and change (`/api/developers/…`). */

const CALLS_SHOWN = 100;

/** Whether packs can be bought here. Nothing takes a payment yet: `grant_api_pack` is where one will arrive. */
const ON_SALE = false;

/** An address of these pages: not there where the API is off, whoever asks. */
export function shopRoute<Given extends RouteParameters = RouteParameters>(handler: Parameters<typeof apiRoute<Given>>[0]): ReturnType<typeof apiRoute<Given>> {
  const answer = apiRoute<Given>(handler, { serviceRequired: true });
  return async (request, route) => (shopApiMode() === 'off' ? new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } }) : await answer(request, route));
}

export const shopStore = (context: ApiContext): ShopApiStore => new ShopApiStore(requireService(context));

/** The signed-in account's shop, for what only a shop that is set up does. */
export async function ownShop(context: ApiContext): Promise<{ store: ShopApiStore; customer: ShopCustomer }> {
  const store = shopStore(context);
  const customer = await store.customerOf(requireUser(context).id);
  if (!customer) throw new HttpError(404, 'This account has no shop yet');
  return { store, customer };
}

/** Runs a handler whose refusals are the API's own, answered here as the site's other addresses answer: `error` is the sentence. */
export async function answeringRefusals(work: () => Promise<Response>): Promise<Response> {
  try {
    return await work();
  } catch (error) {
    if (!(error instanceof ShopApiError)) throw error;
    return Response.json({ error: error.message, code: error.code, ...(error.options.field ? { field: error.options.field } : {}) },
      { status: error.status, headers: { 'Cache-Control': 'no-store' } });
  }
}

const keyOf = ({ id, mode, hint, plain, created_at, last_used_at }: ShopKeyRow): ShopKey => ({
  id, mode, hint, key: mode === 'test' ? plain : null, createdAt: created_at, lastUsedAt: last_used_at,
});

const packOf = (pack: ShopPackRow): ShopPack => ({
  id: pack.id, source: pack.source, parcels: pack.credits, left: pack.remaining, priceCents: pack.price_cents, currency: pack.currency,
  createdAt: pack.created_at, expiresAt: pack.expires_at, refundedAt: pack.refunded_at,
});

async function shopOf(store: ShopApiStore, customer: ShopCustomer, now: Date): Promise<Shop> {
  const since = new Date(now.getTime() - 14 * 86_400_000).toISOString().slice(0, 10);
  const [keys, packs, counts, usage] = await Promise.all([
    store.keys(customer.id), store.packs(customer.id), store.counts(customer.id), store.usage(customer.id, since),
  ]);
  const live = keys.some((key) => key.mode === 'live') || await store.wentLive(customer.id);
  const { left } = balanceOf(packs, now);
  const newest = packs.find((pack) => pack.refunded_at === null && Date.parse(pack.expires_at) > now.getTime());
  return {
    left, low: !newest || left <= newest.credits * 0.2, pace: paceWords(left, usage), keys: keys.map(keyOf), live,
    callback: customer.callback_url ? {
      url: customer.callback_url, answeredAt: customer.callback_answered_at, failingSince: customer.callback_failing_since,
      nextTryAt: counts.next_try_at, waiting: counts.waiting,
      triesUntil: counts.oldest_waiting && new Date(Date.parse(counts.oldest_waiting) + RETRY_AFTER_SECONDS.reduce((sum, wait) => sum + wait, 0) * 1_000).toISOString(),
      oldSecretUntil: customer.callback_previous_until && Date.parse(customer.callback_previous_until) > now.getTime() ? customer.callback_previous_until : null,
    } : null,
    parcels: { following: counts.following, needs: counts.needs, ended: counts.ended },
    callsToday: { made: counts.calls, failed: counts.calls_failed }, packs: packs.map(packOf),
  };
}

export async function shopAccount(store: ShopApiStore, userId: string, requestUrl: string, now = new Date()): Promise<ShopAccount> {
  const customer = await store.customerOf(userId);
  return {
    allowed: customer !== null || shopApiMode() === 'open', shop: customer && await shopOf(store, customer, now),
    apiUrl: shopApiUrl(canonicalOrigin() ?? requestUrl), onSale: ON_SALE && PACKS.length > 0,
  };
}

/** Sets a shop up: its account, the free parcels and its test key. Asked again, it changes nothing. */
export async function openShop(store: ShopApiStore, userId: string): Promise<ShopCustomer> {
  let customer = await store.customerOf(userId);
  if (!customer) {
    if (shopApiMode() !== 'open') throw new HttpError(403, 'The API isn\'t open to everyone yet');
    customer = await store.openCustomer(userId);
  }
  if (!(await store.keys(customer.id)).some((key) => key.mode === 'test')) await store.addKey(customer.id, 'test', newKey('test'));
  return customer;
}

/** A new key. A live one is shown this once. */
export async function makeKey(store: ShopApiStore, customerId: string, mode: KeyMode): Promise<{ key: string; made: ShopKey }> {
  const fresh = newKey(mode);
  const row = await store.addKey(customerId, mode, fresh);
  if (!row) throw new ShopApiError(409, 'two_keys', 'Two live keys are on already. Turn one off first.');
  return { key: fresh.key, made: keyOf(row) };
}

export async function setCallback(store: ShopApiStore, customerId: string, url: unknown): Promise<{ url: string | null; secret: string | null }> {
  const address = url === null ? null : callbackAddress(url);
  const customer = await store.setCallback(customerId, address, newCallbackSecret());
  if (!customer) throw new HttpError(404, 'This account has no shop yet');
  if (address) wakeShopApi('calls');
  return { url: customer.callback_url, secret: customer.callback_url ? customer.callback_secret : null };
}

export async function tryCallback(customer: ShopCustomer, post?: PostCallback): Promise<TrialAnswer> {
  if (!customer.callback_url || !customer.callback_secret) throw new ShopApiError(422, 'no_url', 'Tell Peek where to call first.', { field: 'url' });
  const { answered, status, error, ms } = await sendSampleCall(customer.callback_url, customer.callback_secret, post ? { post } : {});
  return { ok: answered, status, error, ms };
}

const nameOf = (carrier: string | null | undefined) => (carrier && isCatalogCarrier(carrier) ? carrierInfo(carrier).name : null);

export function listed(row: ShopParcelRow): ListedParcel {
  const parcel = shopParcel(row);
  return { parcel, carrierName: nameOf(parcel.carrier), askedBy: parcel.needs.some((need) => need !== 'carrier') ? nameOf(parcel.carrier ?? parcel.carriers[0]) : null };
}

export const PARCEL_FILTERS = ['all', 'moving', 'needs', 'ended'] as const;
export type ParcelFilter = typeof PARCEL_FILTERS[number];

export async function listParcels(store: ShopApiStore, customerId: string, params: URLSearchParams): Promise<{ parcels: ListedParcel[]; next: string | null }> {
  const filter = params.get('filter') ?? 'all';
  const search = params.get('search')?.trim().slice(0, 80);
  const cursor = params.get('cursor');
  const { rows, next } = await parcelPage(store, customerId, {
    ...(filter === 'needs' ? { needs: true as const, ended: false } : filter === 'moving' ? { ended: false } : filter === 'ended' ? { ended: true } : {}),
    ...(search ? { search } : {}), ...(cursor ? { after: cursorFrom(cursor) } : {}),
  });
  return { parcels: rows.map(listed), next };
}

export async function ownParcel(store: ShopApiStore, customerId: string, id: string): Promise<ShopParcelRow> {
  const row = PARCEL_ID.test(id) ? await store.parcel(customerId, id) : null;
  if (!row) throw new HttpError(404, 'This parcel isn\'t here any more');
  return row;
}

/** Where a parcel was scanned, for its map. Its answer holds the places' names alone. */
export async function parcelRoute(store: ShopApiStore, row: ShopParcelRow): Promise<RouteScan[]> {
  if (row.test) return testRoute(shopParcel(row).scans);
  const stored = row.package_id ? await store.service.readPackage(row.package_id) : null;
  return stored ? routeOf(stored, row) : [];
}

/** Adds the parcel a shop typed on its page, or changes the one it has under `id`: the same call as its server's. */
export async function typeParcel(store: ShopApiStore, customerId: string, given: unknown, id?: string): Promise<ListedParcel> {
  const item: RegisterItem = { ...registerItem(given, 'live'), ...(id === undefined ? {} : { parcel_id: id }) };
  const { results } = await store.register(customerId, [item]);
  const answer = registered(results[0]!);
  if ('refusal' in answer) throw answer.refusal;
  wakeShopApi(item.test ? 'tests' : 'checks');
  return listed(results[0]!.parcel!);
}

export function callEntry(row: ShopCallbackRow): ShopCallEntry {
  const { data } = row.payload;
  return {
    id: row.id, parcelId: row.parcel_id, reference: data.reference, number: data.number, type: row.type, status: data.status,
    carrier: data.carrier, needs: data.needs, text: data.scan?.text ?? null, ended: data.ended, state: row.state, attempts: row.attempts,
    createdAt: row.created_at, triedAt: row.tried_at, nextTryAt: row.next_attempt_at, answer: row.last_status, error: row.last_error, ms: row.last_ms,
  };
}

export async function listCalls(store: ShopApiStore, customerId: string, which: { parcelId?: string; unanswered?: boolean } = {}): Promise<ShopCallEntry[]> {
  return (await store.callbacks(customerId, { ...which, limit: CALLS_SHOWN })).map(callEntry);
}
