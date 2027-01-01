import 'server-only';

import { STAGE_META } from '../../lib/stages';
import { ShopApiError } from './errors';
import type { KeyMode } from './keys';
import { shopParcel, type ShopParcel, type ShopParcelRow } from './parcel';
import { registered, registerItem, requestedParcels, type Registered, type RegisterItem } from './register';
import type { ParcelQuery, ShopApiStore } from './store';
import { wakeShopApi } from './worker';

/** Parcels a page of a list holds unless asked, and at most. */
const PAGE = 50;
const MOST_A_PAGE = 100;

/** Adds the parcels of a request, each on its own, and starts looking for them. */
export async function addParcels(store: ShopApiStore, customerId: string, mode: KeyMode, body: unknown): Promise<{ list: boolean; results: Registered[] }> {
  const { list, parcels } = requestedParcels(body);
  const items: (RegisterItem | ShopApiError)[] = parcels.map((parcel) => {
    try {
      return registerItem(parcel, mode);
    } catch (error) {
      if (error instanceof ShopApiError) return error;
      throw error;
    }
  });
  const good = items.filter((item): item is RegisterItem => !(item instanceof ShopApiError));
  const answers = good.length ? (await store.register(customerId, good)).results.map(registered) : [];
  const results = items.map((item): Registered => (item instanceof ShopApiError ? { refusal: item } : answers.shift()!));
  if (good.some((item) => item.test)) wakeShopApi('tests');
  if (good.some((item) => !item.test)) wakeShopApi('checks');
  return { list, results };
}

/** A parcel of the shop that its key may see: a test key sees test parcels alone. A live one may have sent either. */
export async function findParcel(store: ShopApiStore, customerId: string, mode: KeyMode, id: string): Promise<ShopParcelRow> {
  const row = await store.parcel(customerId, id);
  if (!row || (mode === 'test' && row.test === null)) {
    throw new ShopApiError(404, 'not_found', mode === 'test' ? 'There is no test parcel with this id.' : 'There is no parcel with this id. Parcels are deleted 30 days after they end.');
  }
  return row;
}

/** Where a page of a list ended, as a text to send back. */
function cursorOf(row: Pick<ShopParcelRow, 'id' | 'updated_at'>): string {
  return Buffer.from(`${row.updated_at} ${row.id}`).toString('base64url');
}

export function cursorFrom(text: string): { at: string; id: string } {
  const match = /^(\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:\d{2})) (pcl_[0-9A-Za-z]{22})$/.exec(Buffer.from(text, 'base64url').toString('utf8'));
  if (!match) throw new ShopApiError(422, 'invalid_cursor', 'Send the cursor as Peek gave it.', { field: 'cursor' });
  return { at: match[1]!, id: match[2]! };
}

export async function parcelPage(store: ShopApiStore, customerId: string, asked: Omit<ParcelQuery, 'limit'> & { limit?: number }): Promise<{ rows: ShopParcelRow[]; next: string | null }> {
  const limit = asked.limit ?? PAGE;
  const rows = await store.parcels(customerId, { ...asked, limit: limit + 1 });
  const page = rows.slice(0, limit);
  return { rows: page, next: rows.length > limit ? cursorOf(page.at(-1)!) : null };
}

const FILTERS = ['reference', 'status', 'updated_since', 'limit', 'cursor'];

/** `GET /v1/parcels?…` as the database is asked. */
export function parcelQuery(params: URLSearchParams, mode: KeyMode): Omit<ParcelQuery, 'limit'> & { limit?: number } {
  const wrong = (field: string, message: string) => new ShopApiError(422, `invalid_${field}`, message, { field });
  const unknown = [...params.keys()].find((name) => !FILTERS.includes(name));
  if (unknown !== undefined) throw new ShopApiError(422, 'unknown_field', `Peek can't filter by "${unknown.slice(0, 40)}". It takes ${FILTERS.join(', ')}.`, { field: unknown.slice(0, 40) });
  const query: Omit<ParcelQuery, 'limit'> & { limit?: number } = { test: mode === 'test' };
  const reference = params.get('reference')?.trim();
  if (reference) query.reference = reference.slice(0, 200);
  const status = params.get('status')?.trim();
  if (status) {
    const statuses = status.split(',').map((part) => part.trim()).filter(Boolean);
    const bad = statuses.find((part) => !Object.hasOwn(STAGE_META, part));
    if (bad) throw wrong('status', `"${bad.slice(0, 40)}" is not a status.`);
    query.statuses = statuses;
  }
  const since = params.get('updated_since')?.trim();
  if (since) {
    // A "+" of an offset arrives as a space when it was not escaped.
    const at = /^\d{4}-\d{2}-\d{2}/.test(since) ? Date.parse(since.replace(/ (?=\d{2}:\d{2}$)/, '+')) : Number.NaN;
    if (!Number.isFinite(at)) throw wrong('updated_since', 'Send a time such as 2027-01-14T09:30:00Z.');
    query.updatedSince = new Date(at).toISOString();
  }
  const limit = params.get('limit')?.trim();
  if (limit) {
    const most = Number(limit);
    if (!Number.isInteger(most) || most < 1 || most > MOST_A_PAGE) throw wrong('limit', `Send a limit from 1 to ${MOST_A_PAGE}.`);
    query.limit = most;
  }
  const cursor = params.get('cursor')?.trim();
  if (cursor) query.after = cursorFrom(cursor);
  return query;
}

export function parcelsGiven(rows: readonly ShopParcelRow[]): ShopParcel[] {
  return rows.map(shopParcel);
}
