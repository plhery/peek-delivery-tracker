import 'server-only';

import { randomUUID } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { bearerToken, clientIp, clientNetwork, HttpError, logRequest, readBodyBytes, routeLabel, type RouteContext, type RouteParameters } from '../api';
import { captureOperationalError, withRequestPrivacy } from '../observability';
import { RateLimiter } from '../rateLimit';
import { serviceClient } from '../runtime';
import { SupabaseError } from '../supabase';
import { ShopApiError } from './errors';
import { isKey, keyHash, type KeyMode } from './keys';
import { CALLS_A_SECOND, shopApiMode } from './settings';
import { ShopApiStore } from './store';

/** What an address of the API knows of a request: whose key it came with, and what the key may touch. */
export interface ShopCall<Parameters extends RouteParameters = RouteParameters> {
  request: NextRequest;
  store: ShopApiStore;
  customerId: string;
  mode: KeyMode;
  params: Parameters;
}

/** A body of a hundred parcels with every field at its longest. */
const MOST_BODY = 512 * 1024;
/** Requests a minute from one network, and those among them with a key nobody has. */
const ADDRESS_LIMIT = { limit: 3_000, window: 60 };
const WRONG_KEY_LIMIT = { limit: 30, window: 60 };
/** `last_used_at` is for the shop to see that a key is in use: once every few minutes says it. */
const USED_EVERY_MS = 5 * 60_000;
const limiters = { address: new RateLimiter(), wrongKey: new RateLimiter(), customer: new RateLimiter() };

function tooFast(seconds: number, message: string): ShopApiError {
  return new ShopApiError(429, 'too_fast', message, { headers: { 'Retry-After': String(seconds) } });
}

async function caller(request: NextRequest, store: ShopApiStore): Promise<{ customerId: string; mode: KeyMode }> {
  const network = clientNetwork(clientIp(request));
  const wait = limiters.address.retryAfter(network, ADDRESS_LIMIT);
  if (wait) throw tooFast(wait, 'Too many calls from this address. Wait a moment.');
  const key = bearerToken(request);
  if (!key) throw new ShopApiError(401, 'no_key', 'Send your key in the Authorization header: Bearer peek_live_…', { headers: { 'WWW-Authenticate': 'Bearer' } });
  const owner = isKey(key) ? await store.keyOwner(keyHash(key)) : null;
  if (!owner) {
    const held = limiters.wrongKey.retryAfter(network, WRONG_KEY_LIMIT);
    if (held) throw tooFast(held, 'Too many calls with a key Peek doesn\'t know. Wait a moment.');
    throw new ShopApiError(401, 'wrong_key', 'Peek doesn\'t know this key. It may have been turned off.', { headers: { 'WWW-Authenticate': 'Bearer error="invalid_token"' } });
  }
  const over = limiters.customer.retryAfter(owner.customer_id, { limit: CALLS_A_SECOND, window: 1 });
  if (over) throw tooFast(over, `That was more than ${CALLS_A_SECOND} calls in a second. Send a list of parcels in one call, or wait a second.`);
  const now = Date.now();
  if (!owner.last_used_at || now - Date.parse(owner.last_used_at) > USED_EVERY_MS) {
    void store.markKeyUsed(owner.id, new Date(now).toISOString()).catch((error: unknown) => captureOperationalError(error, { component: 'shop-api', operation: 'key_used' }));
  }
  return { customerId: owner.customer_id, mode: owner.mode };
}

function refusal(error: unknown): ShopApiError {
  if (error instanceof ShopApiError) return error;
  if (error instanceof HttpError && error.status === 413) return new ShopApiError(413, 'too_large', `That was more than ${MOST_BODY / 1_024} KB. Send fewer parcels in one call.`);
  if (error instanceof HttpError && error.status < 500) return new ShopApiError(400, 'invalid_body', `${error.message.replace(/\.$/, '')}.`);
  if (error instanceof SupabaseError || (error instanceof HttpError && error.status === 503)) {
    return new ShopApiError(503, 'unavailable', 'Peek can\'t answer right now. Try again in a minute.', { headers: { 'Retry-After': '30' }, cause: error });
  }
  return new ShopApiError(500, 'failed', 'Something broke on Peek\'s side. Try again in a minute.', { cause: error });
}

export function shopJson(payload: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(payload, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

/**
 * An address of the API for shops (`/v1/…`). It is called from a shop's server with the shop's key: it sends no CORS
 * header, so that no page can call it with a key in its code. Where the API is off, nothing is there.
 */
export function shopRoute<Parameters extends RouteParameters = RouteParameters>(
  handler: (call: ShopCall<Parameters>) => Promise<Response>,
): (request: NextRequest, route: RouteContext<Parameters>) => Promise<Response> {
  return async (request, route) => {
    if (shopApiMode() === 'off') return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
    const requestId = randomUUID().replaceAll('-', '');
    const startedAt = performance.now();
    let response: Response;
    let failed: ShopApiError | undefined;
    try {
      const service = serviceClient();
      if (!service) throw new HttpError(503, 'The delivery database is not configured');
      const store = new ShopApiStore(service);
      const { customerId, mode } = await caller(request, store);
      response = await withRequestPrivacy(true, async () => handler({ request, store, customerId, mode, params: await route.params }));
    } catch (error) {
      failed = refusal(error);
      response = shopJson(failed.body(), failed.status, failed.options.headers);
      if (failed.status >= 500) {
        captureOperationalError(error, { component: 'shop-api', operation: 'request', requestId, route: routeLabel(request), method: request.method, withoutRequest: true });
      }
    }
    response.headers.set('X-Request-ID', requestId);
    logRequest(request, requestId, response.status, startedAt, failed && failed.status >= 500 ? failed.cause ?? failed : undefined, false, undefined, failed?.code);
    return response;
  };
}

/** The JSON of a request, an object or a list. */
export async function shopBody(request: Request): Promise<unknown> {
  const bytes = await readBodyBytes(request, MOST_BODY, () => new HttpError(413, 'The request is too large'));
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as unknown;
  } catch (error) {
    throw new ShopApiError(400, 'invalid_body', 'Send the parcel as JSON.', { cause: error });
  }
}
