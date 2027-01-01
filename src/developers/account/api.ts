import { authenticatedFetch, type ApiAuth } from '../../lib/apiClient';
import type { ListedParcel, ShopAccount, ShopCallEntry, ShopKey, ShopParcelPage, ShopRefusal, TrialAnswer } from '../types';

/** What the server refused, in its own sentence: `code` says what it is about. */
export class ShopRefused extends Error {
  constructor(message: string, readonly status: number, readonly code?: string, readonly field?: string) {
    super(message);
    this.name = 'ShopRefused';
  }
}

export const BROKEN = 'Peek couldn’t be reached. Try again in a moment.';

/** The sentence to show for what went wrong: the server's own, or that it wasn't reached. */
export const saidOf = (error: unknown) => (error instanceof ShopRefused ? error.message : BROKEN);

async function ask<T>(auth: ApiAuth, path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await authenticatedFetch(`/api/developers${path}`, auth, {
    method, cache: 'no-store', ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (response.status === 204) return undefined as T;
  const answer = await response.json().catch(() => null) as (T & Partial<ShopRefusal>) | null;
  if (response.ok && answer) return answer;
  throw new ShopRefused(answer?.error && response.status < 500 ? answer.error : BROKEN, response.status, answer?.code, answer?.field);
}

export type ParcelFilter = 'all' | 'moving' | 'needs' | 'ended';
/** What a carrier asked for, under the API's own names. */
export type Given = { postcode: string } | { phone_last4: string } | { carrier: string };

/** The addresses a shop's own pages read and change (app/api/developers). */
export function shopApi(auth: ApiAuth) {
  return {
    account: () => ask<ShopAccount>(auth, ''),
    open: () => ask<ShopAccount>(auth, '', 'POST'),
    makeKey: (mode: ShopKey['mode']) => ask<{ key: string; made: ShopKey }>(auth, '/keys', 'POST', { mode }),
    turnOff: (key: string) => ask<void>(auth, `/keys/${key}`, 'DELETE'),
    setCallback: (url: string | null) => ask<{ url: string | null; secret: string | null }>(auth, '/callback', 'PUT', { url }),
    tryCallback: () => ask<TrialAnswer>(auth, '/callback/trial', 'POST', {}),
    secret: () => ask<{ secret: string | null }>(auth, '/callback/secret'),
    newSecret: () => ask<{ secret: string | null; oldSecretUntil: string | null }>(auth, '/callback/secret', 'POST', {}),
    parcels: ({ filter = 'all', search = '', cursor }: { filter?: ParcelFilter; search?: string; cursor?: string | null } = {}) =>
      ask<{ parcels: ListedParcel[]; next: string | null }>(auth, `/parcels?${new URLSearchParams({ filter, ...(search ? { search } : {}), ...(cursor ? { cursor } : {}) })}`),
    parcel: (id: string) => ask<ShopParcelPage>(auth, `/parcels/${id}`),
    follow: (parcel: { number: string; reference?: string; postcode?: string }) => ask<ListedParcel>(auth, '/parcels', 'POST', parcel),
    give: (id: string, given: Given) => ask<ListedParcel>(auth, `/parcels/${id}`, 'PATCH', given),
    stop: (id: string) => ask<void>(auth, `/parcels/${id}`, 'DELETE'),
    calls: (unanswered: boolean) => ask<{ calls: ShopCallEntry[] }>(auth, `/calls${unanswered ? '?unanswered=1' : ''}`),
    callAgain: (which: { call?: string; parcel?: string } = {}) => ask<{ again: number }>(auth, '/calls', 'POST', which),
  };
}
export type ShopApi = ReturnType<typeof shopApi>;
