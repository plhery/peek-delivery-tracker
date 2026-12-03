import { createHash } from 'node:crypto';
import { apiRoute, expectedFailure, HttpError, json, requireService, type RouteParameters } from '../../../../../src/server/api';
import { FCMError } from '../../../../../src/server/fcm';
import { logOperationalEvent } from '../../../../../src/server/observability';
import { APNsError, pushServices, sealedNoticeCopy } from '../../../../../src/server/push';
import {
  handleTransport, openHandle, refusedServerKeys, relayAudiences, relayKey, sentByServer,
} from '../../../../../src/server/pushRelay';
import { RateLimiter } from '../../../../../src/server/rateLimit';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

interface HandleParameters extends RouteParameters {
  handle: string;
}

/** About a hundred notices a day for each phone, a few thousand an hour for each server, and a ceiling for all. */
const phones = new RateLimiter();
const servers = new RateLimiter(1_024);
const everyone = new RateLimiter(1);
const PHONE_LIMIT = { limit: 100, window: 86_400 };
const SERVER_LIMIT = { limit: 3_000, window: 3_600 };
const RELAY_LIMIT = { limit: 10_000, window: 3_600 };
/** The longest sealed message that fits APNs' and FCM's 4 KB in base64url, beside the line shown without it. */
const LONGEST_MESSAGE = 2_700;

function limited(limiter: RateLimiter, key: string, limit: { limit: number; window: number }): void {
  const retryAfter = limiter.retryAfter(createHash('sha256').update(key).digest('base64url').slice(0, 22), limit);
  if (retryAfter) throw new HttpError(429, 'Too many messages. Try again later.', { 'Retry-After': String(retryAfter) });
}

/** The request's body, read no further than `LONGEST_MESSAGE` bytes, or null when it is longer. */
async function body(request: Request): Promise<Uint8Array | null> {
  if (Number(request.headers.get('content-length') ?? 0) > LONGEST_MESSAGE) {
    void request.body?.cancel().catch(() => undefined);
    return null;
  }
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > LONGEST_MESSAGE) {
        void reader.cancel().catch(() => undefined);
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, size);
}

/**
 * A Web Push message (RFC 8030) from the server an endpoint was made for, passed on unread to the app through APNs
 * or FCM as `sealed`, beside a line the phone shows if it can't open it (`pushRelay.ts`). One too large to pass on
 * goes as that line alone, so the server doesn't hold the phone's other notices back. A message is accepted with 201;
 * an endpoint this relay didn't make is answered 404 and one APNs or FCM dropped 410, as a push service does, so the
 * server drops the device. While this server can't send to that app, it answers 503 and the server tries again later.
 */
export const POST = apiRoute<HandleParameters>(async (context) => {
  const { handle } = await context.route.params;
  const transport = handleTransport(handle);
  if (!transport) throw new HttpError(404, 'No such push subscription');
  const push = pushServices(requireService(context));
  const app = transport === 'apns' ? push.native : push.fcm;
  const key = relayKey(transport);
  if (!app || !key) return expectedFailure(json({ error: 'This server relays no alerts to that app now' }, 503));
  const target = openHandle(handle, () => key);
  if (!target) throw new HttpError(404, 'No such push subscription');
  const { request } = context;
  if (refusedServerKeys().has(target.serverKey)
    || !await sentByServer(request.headers.get('authorization'), target.serverKey, relayAudiences(request))) {
    throw new HttpError(403, 'Sign the message with the VAPID key this subscription was made for');
  }
  const message = await body(request);
  if (message?.byteLength && request.headers.get('content-encoding')?.toLowerCase() !== 'aes128gcm') {
    throw new HttpError(415, 'Encrypt the message with aes128gcm');
  }
  limited(everyone, 'relay', RELAY_LIMIT);
  limited(servers, target.serverKey, SERVER_LIMIT);
  limited(phones, `${target.transport}:${target.token}`, PHONE_LIMIT);

  const topic = request.headers.get('topic') ?? '';
  const payload = {
    aps: { alert: sealedNoticeCopy(target.locale), sound: 'default', badge: 1, 'mutable-content': 1 },
    ...message?.byteLength ? { sealed: Buffer.from(message).toString('base64url') } : {},
  };
  const outcome = (name: string, level: 'info' | 'warning' = 'info') =>
    logOperationalEvent('push_relay_sent', { transport, outcome: name }, level);
  try {
    await app.send(
      { token: target.token, environment: target.environment },
      payload,
      /^[A-Za-z0-9_-]{1,32}$/.test(topic) ? topic : undefined,
    );
  } catch (error) {
    if (app.isExpired(error)) {
      outcome('expired');
      throw new HttpError(410, 'The push subscription has expired');
    }
    const status = error instanceof APNsError || error instanceof FCMError ? error.statusCode : 0;
    outcome(status === 429 ? 'limited' : 'failed', 'warning');
    if (status === 429) return json({ error: 'The push service is busy. Try again later.' }, 429, { 'Retry-After': '60' });
    return expectedFailure(json({ error: 'The push service did not take the message' }, 502));
  }
  outcome(message ? 'sent' : 'too_large');
  return new Response(null, { status: 201 });
}, {
  authenticated: false, serviceRequired: true, capability: true, anyBody: true,
  publicRateLimit: { limit: 3_000, window: 3_600, bucket: 'public-push-relay-send', site: true },
});
