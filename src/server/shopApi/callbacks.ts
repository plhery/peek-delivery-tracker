import 'server-only';

import { createHmac } from 'node:crypto';
import { NonPublicAddressError, isPublicHost, postToPublicEndpoint, urlHost } from '../publicAddress';
import { siteUserAgent } from '../siteSettings';
import { ShopApiError } from './errors';
import { newId } from './keys';
import { payloadInOrder, type CallbackPayload } from './parcel';
import type { ClaimedCallback, ShopApiStore } from './store';
import { sampleParcel } from './testParcels';

/**
 * The calls to a shop's server when its parcels change, in the format of Standard Webhooks: the body is signed with the
 * shop's secret, and so is the time, so that nobody can send an old call again. Any 2xx within ten seconds is an answer.
 * A call without one is made again for three days (`RETRY_AFTER_SECONDS`), in its parcel's order.
 */

export const ANSWER_WITHIN_MS = 10_000;
/** What is waited before each new try, three days in all. */
export const RETRY_AFTER_SECONDS = [5, 5 * 60, 30 * 60, 2 * 3600, 5 * 3600, 10 * 3600, 14 * 3600, 20 * 3600, 24 * 3600] as const;

/** An address a shop may be called at: HTTPS, on the public internet. Its name is looked up again at each call. */
export function callbackAddress(value: unknown): string {
  const refuse = (message: string) => new ShopApiError(422, 'invalid_url', message, { field: 'url' });
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) throw refuse('Enter the address Peek should call.');
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
  } catch {
    throw refuse('This is not an address. It looks like https://your-shop.com/peek.');
  }
  if (url.protocol !== 'https:') throw refuse('The address has to start with https://.');
  if (url.username || url.password) throw refuse('Leave the name and password out of the address: each call is signed instead.');
  if (!isPublicHost(urlHost(url))) throw refuse('Peek can\'t reach this address from the internet.');
  url.hash = '';
  if (url.href.length > 2_048) throw refuse('This address is too long.');
  return url.href;
}

/** The headers a call is checked by: its id, when it was sent, and a signature for each secret that still holds. */
export function signedHeaders(id: string, body: string, at: Date, secrets: readonly string[]): Record<string, string> {
  const timestamp = String(Math.floor(at.getTime() / 1000));
  const signature = (secret: string) => createHmac('sha256', Buffer.from(secret.replace(/^whsec_/, ''), 'base64'))
    .update(`${id}.${timestamp}.${body}`).digest('base64');
  return {
    'webhook-id': id, 'webhook-timestamp': timestamp, 'webhook-signature': secrets.map((secret) => `v1,${signature(secret)}`).join(' '),
  };
}

export interface CallbackAnswer {
  answered: boolean;
  /** The server's own status, null when it gave none. */
  status: number | null;
  /** Why there is no status, in words for the shop. */
  error: string | null;
  ms: number;
}

function reason(error: unknown): string {
  if (error instanceof NonPublicAddressError) return 'This address leads to a private network.';
  const { name = '', code = '' } = error instanceof Error ? error as Error & { code?: string } : {};
  if (name === 'TimeoutError' || name === 'AbortError' || code === 'ETIMEDOUT' || code === 'ABORT_ERR') return 'No answer within ten seconds.';
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') return 'No server has this name.';
  if (code === 'ECONNREFUSED') return 'The server refused the connection.';
  if (/CERT|SSL|TLS|SIGNED|ALTNAME/.test(code)) return 'The server\'s certificate isn\'t valid.';
  return 'The connection broke.';
}

export type PostCallback = typeof postToPublicEndpoint;

export async function makeCall(url: string, id: string, payload: CallbackPayload, secrets: readonly string[],
  { now = () => new Date(), post = postToPublicEndpoint }: { now?: () => Date; post?: PostCallback } = {}): Promise<CallbackAnswer> {
  const body = JSON.stringify(payloadInOrder(payload));
  const started = now().getTime();
  const answer = (rest: Omit<CallbackAnswer, 'ms'>): CallbackAnswer => ({ ...rest, ms: Math.max(0, now().getTime() - started) });
  try {
    const status = await post(url, {
      headers: {
        'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body), 'user-agent': siteUserAgent(),
        ...signedHeaders(id, body, now(), secrets),
      },
      body: Buffer.from(body), timeoutMs: ANSWER_WITHIN_MS,
    });
    return answer({ answered: status >= 200 && status < 300, status, error: null });
  } catch (error) {
    return answer({ answered: false, status: null, error: reason(error) });
  }
}

/** When a call that got no answer is made again after `attempts` tries; null once it is given up. */
export function nextTry(attempts: number, now: Date): string | null {
  const wait = RETRY_AFTER_SECONDS[attempts - 1];
  return wait === undefined ? null : new Date(now.getTime() + wait * 1_000).toISOString();
}

/** Makes one claimed call and keeps what the shop's server said. */
export async function deliverCallback(store: ShopApiStore, { callback, url, secret, previous_secret: previous }: ClaimedCallback,
  options: { now?: () => Date; post?: PostCallback } = {}): Promise<CallbackAnswer> {
  const answer = await makeCall(url, callback.id, callback.payload, previous ? [secret, previous] : [secret], options);
  await store.recordCallback(callback.id, { ...answer, nextAttemptAt: answer.answered ? null : nextTry(callback.attempts, (options.now ?? (() => new Date()))()) });
  return answer;
}

/** A call about a parcel that is not one, for a shop to see its server answer. It is not kept. */
export async function sendSampleCall(url: string, secret: string, options: { now?: () => Date; post?: PostCallback } = {}): Promise<CallbackAnswer> {
  const at = (options.now ?? (() => new Date()))();
  return await makeCall(url, newId('msg'), { type: 'parcel.updated', timestamp: at.toISOString().replace(/\.\d{3}Z$/, 'Z'), data: sampleParcel(at) }, [secret], options);
}
