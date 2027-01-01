import 'server-only';

import type { SupabaseServiceClient } from '../supabase';
import { isRecord, type JsonObject } from '../types';
import type { NewKey, KeyMode } from './keys';
import type { CallbackPayload, CallbackType, Ended, ShopParcelRow, ShopParcelState } from './parcel';
import type { RegisterItem } from './register';
import { MOST_PARCELS, MOST_PARCELS_A_SHOP, type CarrierPace } from './settings';

/** A row of `api_customers`. */
export interface ShopCustomer {
  id: string;
  user_id: string;
  callback_url: string | null;
  callback_secret: string | null;
  callback_previous_until: string | null;
  callback_answered_at: string | null;
  callback_failing_since: string | null;
  created_at: string;
}

export interface ShopKeyRow {
  id: string;
  mode: KeyMode;
  hint: string;
  plain: string | null;
  created_at: string;
  last_used_at: string | null;
}

export interface ShopPackRow {
  id: string;
  source: 'free' | 'grant' | 'purchase';
  credits: number;
  remaining: number;
  price_cents: number | null;
  currency: 'eur' | 'usd' | null;
  created_at: string;
  expires_at: string;
  refunded_at: string | null;
}

export type CallbackState = 'waiting' | 'sending' | 'answered' | 'failed';

export interface ShopCallbackRow {
  id: string;
  customer_id: string;
  parcel_id: string;
  type: CallbackType;
  payload: CallbackPayload;
  state: CallbackState;
  attempts: number;
  created_at: string;
  next_attempt_at: string | null;
  tried_at: string | null;
  last_status: number | null;
  last_error: string | null;
  last_ms: number | null;
}

export interface ClaimedCallback {
  callback: ShopCallbackRow;
  url: string;
  secret: string;
  previous_secret: string | null;
}

export interface ShopWarnings {
  silent: { id: string; user_id: string; callback_url: string; callback_failing_since: string }[];
  low: { id: string; user_id: string; level: 5 | 20; left: number }[];
}

/** What `api_shop_counts` says of a shop's real parcels and of its calls. */
export interface ShopCounts {
  following: number;
  needs: number;
  ended: number;
  waiting: number;
  next_try_at: string | null;
  oldest_waiting: string | null;
  calls: number;
  calls_failed: number;
}

export interface ParcelQuery {
  /** Test parcels alone, or real ones alone; both when left out. */
  test?: boolean;
  reference?: string;
  /** A carrier's number or an order's, as the account page's search takes either. */
  search?: string;
  statuses?: readonly string[];
  ended?: boolean;
  needs?: true;
  updatedSince?: string;
  /** Where the page before ended: `updated_at` and id of its last parcel. */
  after?: { at: string; id: string };
  limit: number;
}

const CUSTOMER = 'id,user_id,callback_url,callback_secret,callback_previous_until,callback_answered_at,callback_failing_since,created_at';
const CALLBACK = 'id,customer_id,parcel_id,type,payload,state,attempts,created_at,next_attempt_at,tried_at,last_status,last_error,last_ms';

/** A function that answers a row says it found none as null, or as a row of nulls. */
function rowOf<T>(value: unknown): T | null {
  const row = Array.isArray(value) ? value[0] as unknown : value;
  return isRecord(row) && row.id != null ? row as T : null;
}

/** PostgREST reads commas, brackets and quotes in a filter's value as its own unless the value is quoted. */
const quoted = (value: string) => `"${value.replace(/["\\]/g, '\\$&')}"`;

/** The database of the API for shops: its tables and functions (migration 20270102093100), read by the server alone. */
export class ShopApiStore {
  constructor(readonly service: SupabaseServiceClient) {}

  async #call<T>(name: string, body: JsonObject): Promise<T | null> {
    return await this.service.request<T>(`/rest/v1/rpc/${name}`, { method: 'POST', body });
  }

  async #read<T>(table: string, params: Record<string, string> | [string, string][]): Promise<T[]> {
    const rows = await this.service.request<T[]>(`/rest/v1/${table}?${new URLSearchParams(params)}`);
    return Array.isArray(rows) ? rows : [];
  }

  // Customers and keys.

  async customerOf(userId: string): Promise<ShopCustomer | null> {
    return (await this.#read<ShopCustomer>('api_customers', { select: CUSTOMER, user_id: `eq.${userId}`, limit: '1' }))[0] ?? null;
  }

  async openCustomer(userId: string): Promise<ShopCustomer> {
    const customer = rowOf<ShopCustomer>(await this.#call('open_api_customer', { p_user_id: userId }));
    if (!customer) throw new TypeError('The shop could not be opened');
    return customer;
  }

  /** Whose key a hash is of, and which mode; null for one revoked or never made. */
  async keyOwner(hash: string): Promise<{ id: string; mode: KeyMode; customer_id: string; last_used_at: string | null } | null> {
    return (await this.#read<{ id: string; mode: KeyMode; customer_id: string; last_used_at: string | null }>('api_keys', {
      select: 'id,mode,customer_id,last_used_at', key_hash: `eq.${hash}`, revoked_at: 'is.null', limit: '1',
    }))[0] ?? null;
  }

  async markKeyUsed(id: string, at: string): Promise<void> {
    await this.service.request(`/rest/v1/api_keys?${new URLSearchParams({ id: `eq.${id}` })}`, { method: 'PATCH', body: { last_used_at: at }, prefer: 'return=minimal' });
  }

  async keys(customerId: string): Promise<ShopKeyRow[]> {
    return await this.#read<ShopKeyRow>('api_keys', {
      select: 'id,mode,hint,plain,created_at,last_used_at', customer_id: `eq.${customerId}`, revoked_at: 'is.null', order: 'mode.asc,created_at.desc',
    });
  }

  /** Whether the shop ever made a live key, turned off or not. */
  async wentLive(customerId: string): Promise<boolean> {
    return (await this.#read('api_keys', { select: 'id', customer_id: `eq.${customerId}`, mode: 'eq.live', limit: '1' })).length > 0;
  }

  /** Null when the shop already has two live keys. A new test key takes the place of the one before. */
  async addKey(customerId: string, mode: KeyMode, { key, hash, hint }: NewKey): Promise<ShopKeyRow | null> {
    return rowOf<ShopKeyRow>(await this.#call('add_api_key', { p_customer_id: customerId, p_mode: mode, p_hash: hash, p_hint: hint, p_plain: mode === 'test' ? key : null }));
  }

  async revokeKey(customerId: string, keyId: string, at: string): Promise<boolean> {
    const rows = await this.service.request<unknown[]>(`/rest/v1/api_keys?${new URLSearchParams({
      id: `eq.${keyId}`, customer_id: `eq.${customerId}`, revoked_at: 'is.null', select: 'id',
    })}`, { method: 'PATCH', body: { revoked_at: at, plain: null }, prefer: 'return=representation' });
    return Array.isArray(rows) && rows.length > 0;
  }

  async packs(customerId: string): Promise<ShopPackRow[]> {
    return await this.#read<ShopPackRow>('api_credit_packs', {
      select: 'id,source,credits,remaining,price_cents,currency,created_at,expires_at,refunded_at', customer_id: `eq.${customerId}`, order: 'created_at.desc',
    });
  }

  async counts(customerId: string): Promise<ShopCounts> {
    const counts = await this.#call<ShopCounts>('api_shop_counts', { p_customer_id: customerId });
    if (!counts) throw new TypeError('The shop could not be counted');
    return counts;
  }

  // Parcels.

  async register(customerId: string, items: readonly RegisterItem[]): Promise<{ results: { outcome: string; parcel: ShopParcelRow | null }[]; left: number }> {
    const answer = await this.#call<{ results: { outcome: string; parcel: ShopParcelRow | null }[]; left: number }>('register_api_parcels', {
      p_customer_id: customerId, p_items: items, p_customer_limit: MOST_PARCELS_A_SHOP, p_total_limit: MOST_PARCELS,
    });
    if (!answer || !Array.isArray(answer.results) || answer.results.length !== items.length) throw new TypeError('The parcels could not be added');
    return answer;
  }

  async parcel(customerId: string, id: string): Promise<ShopParcelRow | null> {
    return (await this.#read<ShopParcelRow>('api_parcels', { select: '*', id: `eq.${id}`, customer_id: `eq.${customerId}`, limit: '1' }))[0] ?? null;
  }

  async parcelById(id: string): Promise<ShopParcelRow | null> {
    return (await this.#read<ShopParcelRow>('api_parcels', { select: '*', id: `eq.${id}`, limit: '1' }))[0] ?? null;
  }

  /** The parcels that answer a query, oldest change first after a moment, newest first without one. */
  async parcels(customerId: string, asked: ParcelQuery): Promise<ShopParcelRow[]> {
    const forward = asked.updatedSince !== undefined;
    const order = forward ? 'asc' : 'desc';
    const params: [string, string][] = [
      ['select', '*'], ['customer_id', `eq.${customerId}`],
      ['order', `updated_at.${order},id.${order}`], ['limit', String(asked.limit)],
    ];
    if (asked.test !== undefined) params.push(['test', asked.test ? 'not.is.null' : 'is.null']);
    if (asked.reference !== undefined) params.push(['reference', `eq.${asked.reference}`]);
    if (asked.statuses) params.push(['status', `in.(${asked.statuses.join(',')})`]);
    if (asked.ended !== undefined) params.push(['ended', asked.ended ? 'not.is.null' : 'is.null']);
    if (asked.needs) params.push(['state->needs', 'neq.[]'], ['state->needs', 'not.is.null']);
    if (asked.updatedSince !== undefined) params.push(['updated_at', `gte.${asked.updatedSince}`]);
    const either: string[] = [];
    if (asked.search) {
      const like = quoted(`*${asked.search.replace(/[*%_]/g, '')}*`);
      either.push(`or(reference.ilike.${like},tracking_number.ilike.${like},number_key.ilike.${like})`);
    }
    if (asked.after) {
      const past = forward ? 'gt' : 'lt';
      either.push(`or(updated_at.${past}.${quoted(asked.after.at)},and(updated_at.eq.${quoted(asked.after.at)},id.${past}.${asked.after.id}))`);
    }
    if (either.length) params.push(['and', `(${either.join(',')})`]);
    return await this.#read<ShopParcelRow>('api_parcels', params);
  }

  async deleteParcel(customerId: string, id: string): Promise<boolean> {
    return await this.#call<boolean>('delete_api_parcel', { p_customer_id: customerId, p_id: id }) === true;
  }

  // Checks.

  /** The next parcel due, past those of the carriers in `skip` (`unknown` for a parcel without one yet), which stay due. */
  async claimCheck(test: boolean, seconds: number, skip: readonly string[] = []): Promise<ShopParcelRow | null> {
    return rowOf<ShopParcelRow>(await this.#call('claim_api_check', { p_test: test, p_seconds: seconds, p_skip: skip }));
  }

  /** Null when the shop changed the parcel since `version` was read: what was found is told again on the parcel as it is. */
  async recordCheck(parcel: Pick<ShopParcelRow, 'id' | 'version'>, check: {
    at: string; asked: boolean; answered: boolean; nextCheckAt: string | null; state: ShopParcelState | null; ended: Ended | null;
    callbacks: { id: string; type: CallbackType; payload: CallbackPayload }[];
  }): Promise<ShopParcelRow | null> {
    return rowOf<ShopParcelRow>(await this.#call('record_api_check', {
      p_id: parcel.id, p_version: parcel.version, p_at: check.at, p_asked: check.asked, p_answered: check.answered,
      p_next_check_at: check.nextCheckAt, p_state: check.state, p_ended: check.ended, p_callbacks: check.callbacks,
    }));
  }

  /** Puts a claimed check back for later, as it was. */
  async postponeCheck(id: string, until: string): Promise<void> {
    await this.service.request(`/rest/v1/api_parcels?${new URLSearchParams({ id: `eq.${id}` })}`, {
      method: 'PATCH', body: { next_check_at: until, checking_until: null }, prefer: 'return=minimal',
    });
  }

  /** Counts a check of a carrier asked only so often: null when it may be asked now, else when to come back. */
  async takeCarrierCheck(carrier: string, { aDay, apartSeconds }: CarrierPace): Promise<number | null> {
    const free = await this.#call<string>('take_api_carrier_check', { p_carrier: carrier, p_limit: aDay ?? null, p_apart_seconds: apartSeconds });
    return free ? Date.parse(free) : null;
  }

  // Calls to the shop's server.

  async setCallback(customerId: string, url: string | null, secret: string): Promise<ShopCustomer | null> {
    return rowOf<ShopCustomer>(await this.#call('set_api_callback', { p_customer_id: customerId, p_url: url, p_secret: secret }));
  }

  async replaceCallbackSecret(customerId: string, secret: string): Promise<ShopCustomer | null> {
    return rowOf<ShopCustomer>(await this.#call('replace_api_callback_secret', { p_customer_id: customerId, p_secret: secret }));
  }

  async claimCallback(seconds: number): Promise<ClaimedCallback | null> {
    const claimed = await this.#call<ClaimedCallback>('claim_api_callback', { p_seconds: seconds });
    return isRecord(claimed) && isRecord(claimed.callback) ? claimed : null;
  }

  async recordCallback(id: string, { answered, status, error, ms, nextAttemptAt }: {
    answered: boolean; status: number | null; error: string | null; ms: number; nextAttemptAt: string | null;
  }): Promise<void> {
    await this.#call('record_api_callback', { p_id: id, p_answered: answered, p_status: status, p_error: error, p_ms: ms, p_next_attempt_at: nextAttemptAt });
  }

  /** The calls of the last seven days, newest first: a parcel's, those that failed or wait for another try, or all. */
  async callbacks(customerId: string, { parcelId, unanswered = false, limit }: { parcelId?: string; unanswered?: boolean; limit: number }): Promise<ShopCallbackRow[]> {
    return await this.#read<ShopCallbackRow>('api_callbacks', {
      select: CALLBACK, customer_id: `eq.${customerId}`, order: 'created_at.desc,id.desc', limit: String(limit),
      ...(parcelId ? { parcel_id: `eq.${parcelId}` } : {}),
      ...(unanswered ? { or: '(state.eq.failed,and(state.in.(waiting,sending),attempts.gt.0))' } : {}),
    });
  }

  async replayCallbacks(customerId: string, which: { id?: string; parcelId?: string } = {}): Promise<number> {
    return Number(await this.#call('replay_api_callbacks', { p_customer_id: customerId, p_id: which.id ?? null, p_parcel_id: which.parcelId ?? null })) || 0;
  }

  // Upkeep.

  async warnings(): Promise<ShopWarnings> {
    const due = await this.#call<ShopWarnings>('claim_api_warnings', {});
    return { silent: due?.silent ?? [], low: due?.low ?? [] };
  }

  async purge(): Promise<number> {
    return Number(await this.#call('purge_api_data', {})) || 0;
  }

  /** What a shop used each day since `day`, oldest first. */
  async usage(customerId: string, day: string): Promise<{ day: string; registered: number; callbacks: number; callbacks_failed: number }[]> {
    return await this.#read('api_usage_days', { select: 'day,registered,callbacks,callbacks_failed', customer_id: `eq.${customerId}`, day: `gte.${day}`, order: 'day.asc' });
  }
}
