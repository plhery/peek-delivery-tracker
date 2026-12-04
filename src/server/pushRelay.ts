import 'server-only';

import {
  createCipheriv, createDecipheriv, createHash, createPrivateKey, createPublicKey, hkdfSync, randomBytes, type KeyObject,
} from 'node:crypto';
import { jwtVerify } from 'jose';
import { isLocale, type Locale } from '../lib/locale';
import { RateLimiter } from './rateLimit';
import { canonicalOrigin, legacyHosts } from './siteHosts';

/**
 * Peek's relay for the apps set to another server, which can't send to Peek's apps through APNs or FCM itself.
 *
 * The phone registers its APNs or FCM token here, with the VAPID key of the server it uses, and gets back a Web Push
 * endpoint on this server. It gives that server the endpoint as a UnifiedPush device, with its own encryption keys, so
 * the other server needs nothing new: it encrypts each notice to the phone (RFC 8291) and signs the request with its
 * VAPID key (RFC 8292), as for any UnifiedPush distributor. The relay checks the signature against the key the
 * endpoint was made for and passes the sealed message on unread; the phone opens it.
 *
 * Peek keeps nothing: the endpoint's last part is the token, the server's key and the language, sealed with a key
 * drawn from the app's own APNs or FCM credential (`relayKey`). A credential that changes ends every endpoint made with
 * it: the other server is answered 404, drops the device, and the app registers again at its next launch.
 */
export type RelayTransport = 'apns' | 'fcm';

export interface RelayTarget {
  transport: RelayTransport;
  /** The APNs device token or FCM registration token. */
  token: string;
  environment: 'development' | 'production';
  /** The VAPID public key of the one server that may send here: an uncompressed P-256 point in unpadded base64url. */
  serverKey: string;
  /** The language of the line shown when the phone can't open the message. */
  locale: Locale;
}

const PREFIX: Record<RelayTransport, string> = { apns: 'a', fcm: 'f' };
export const LONGEST_HANDLE = 2_048;
/** A VAPID token is good for a day at most (RFC 8292); a minute more allows for clocks. */
const LONGEST_VAPID_SECONDS = 86_400 + 60;

const keys = new Map<RelayTransport, { credential: string; key: Buffer }>();

/** The key an app's endpoints are sealed with, drawn from the credential its push is sent with, or null without one. */
export function relayKey(transport: RelayTransport, env: NodeJS.ProcessEnv = process.env): Buffer | null {
  const credential = (transport === 'apns' ? env.APNS_PRIVATE_KEY : env.FCM_PRIVATE_KEY)?.trim();
  if (!credential) return null;
  const cached = keys.get(transport);
  if (cached?.credential === credential) return cached.key;
  const der = createPrivateKey(credential.replaceAll('\\n', '\n')).export({ type: 'pkcs8', format: 'der' });
  const key = Buffer.from(hkdfSync('sha256', der, 'peek-push-relay', `endpoint ${transport} 1`, 32));
  keys.set(transport, { credential, key });
  return key;
}

/** The origin the relay's endpoints are on, which the servers' VAPID tokens must name. */
export function relayOrigin(request: Request, env: NodeJS.ProcessEnv = process.env): string {
  return canonicalOrigin(env) ?? new URL(request.url).origin;
}

/**
 * The origins a server's VAPID token may name: the one the endpoints are made on, the hosts the site answered on
 * before, whose endpoints still reach it, and the one the request came to.
 */
export function relayAudiences(request: Request, env: NodeJS.ProcessEnv = process.env): string[] {
  return [...new Set([relayOrigin(request, env), ...legacyHosts(env).map((host) => `https://${host}`), new URL(request.url).origin])];
}

/** The servers whose VAPID keys the relay refuses (`PUSH_RELAY_REFUSED_KEYS`, comma-separated): its kill switch. */
export function refusedServerKeys(env: NodeJS.ProcessEnv = process.env): ReadonlySet<string> {
  return new Set((env.PUSH_RELAY_REFUSED_KEYS ?? '').split(',').map((key) => key.trim()).filter(Boolean));
}

/** An endpoint's last part: the transport's letter, then the target sealed with AES-256-GCM. */
export function sealHandle(target: RelayTarget, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(PREFIX[target.transport]));
  const plain = JSON.stringify([target.token, target.environment, target.serverKey, target.locale]);
  return PREFIX[target.transport]
    + Buffer.concat([iv, cipher.update(plain, 'utf8'), cipher.final(), cipher.getAuthTag()]).toString('base64url');
}

/** The transport an endpoint's last part is for, by its letter, or null for one this relay can't have made. */
export function handleTransport(handle: string): RelayTransport | null {
  if (handle.length > LONGEST_HANDLE || !/^[af][A-Za-z0-9_-]+$/.test(handle)) return null;
  return handle.startsWith('a') ? 'apns' : 'fcm';
}

/**
 * The target an endpoint's last part names, or null for one this relay didn't make or can no longer open. Only the
 * spelling the relay wrote opens: base64url read loosely would take a few others for the same target.
 */
export function openHandle(handle: string, keyFor: (transport: RelayTransport) => Buffer | null): RelayTarget | null {
  const transport = handleTransport(handle);
  if (!transport) return null;
  const key = keyFor(transport);
  const sealed = Buffer.from(handle.slice(1), 'base64url');
  if (!key || sealed.length < 12 + 16 + 2 || sealed.toString('base64url') !== handle.slice(1)) return null;
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, sealed.subarray(0, 12));
    decipher.setAAD(Buffer.from(PREFIX[transport]));
    decipher.setAuthTag(sealed.subarray(-16));
    const plain = Buffer.concat([decipher.update(sealed.subarray(12, -16)), decipher.final()]).toString('utf8');
    const [token, environment, serverKey, locale] = JSON.parse(plain) as unknown[];
    if (typeof token !== 'string' || typeof serverKey !== 'string' || typeof locale !== 'string' || !isLocale(locale)
      || (environment !== 'development' && environment !== 'production')) return null;
    return { transport, token, environment, serverKey, locale };
  } catch {
    return null;
  }
}

/** A VAPID public key as a key object, or null for anything but an uncompressed point of P-256 in base64url. */
export function vapidPublicKey(value: unknown): KeyObject | null {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{87}$/.test(value)) return null;
  const point = Buffer.from(value, 'base64url');
  if (point.length !== 65 || point[0] !== 4) return null;
  try {
    return createPublicKey({
      key: { kty: 'EC', crv: 'P-256', x: point.subarray(1, 33).toString('base64url'), y: point.subarray(33).toString('base64url') },
      format: 'jwk',
    });
  } catch {
    return null;
  }
}

/**
 * Whether a Web Push request comes from the server the endpoint was made for: its `Authorization: vapid t=…, k=…`
 * names that server's key, and the token is signed with it for this relay's origin (`relayAudiences`) and expires within
 * a day.
 */
export async function sentByServer(
  authorization: string | null,
  serverKey: string,
  audience: string | string[],
  now: number = Date.now(),
): Promise<boolean> {
  const match = authorization?.match(/^vapid\s+(.+)$/i);
  if (!match) return false;
  const fields = new Map(match[1]!.split(',').map((field) => {
    const at = field.indexOf('=');
    return [field.slice(0, at).trim().toLowerCase(), field.slice(at + 1).trim()] as const;
  }));
  const token = fields.get('t');
  if (!token || fields.get('k')?.replace(/=+$/, '') !== serverKey) return false;
  const key = vapidPublicKey(serverKey);
  if (!key) return false;
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['ES256'],
      audience,
      currentDate: new Date(now),
      requiredClaims: ['exp'],
    });
    return payload.exp! <= now / 1_000 + LONGEST_VAPID_SECONDS;
  } catch {
    return false;
  }
}

interface Limit { limit: number; window: number }

export interface RelayLimits {
  phone: Limit;
  server: Limit;
  /** What one address sends that the relay's ceiling never holds back. */
  addressShare: Limit;
  relay: Limit;
}

/**
 * About a hundred notices a day for each phone, a few thousand an hour for each server, and a ceiling for all. An
 * address's first 200 of the hour pass even once the ceiling is reached, so a few addresses sending through
 * endpoints and VAPID keys of their own can't hold back every other server's alerts. The route also limits each
 * address to a few thousand an hour.
 */
export const RELAY_LIMITS: RelayLimits = {
  phone: { limit: 100, window: 86_400 },
  server: { limit: 3_000, window: 3_600 },
  addressShare: { limit: 200, window: 3_600 },
  relay: { limit: 10_000, window: 3_600 },
};

/**
 * Counts each message toward the relay's limits: it answers the seconds to wait when one is reached, or 0 when the
 * message may go. `network` is the sender's address (its /64 for IPv6), null when it isn't known.
 */
export function relayAllowance(limits: RelayLimits = RELAY_LIMITS, clock?: () => number) {
  const phones = new RateLimiter(4_096, clock);
  const servers = new RateLimiter(1_024, clock);
  const networks = new RateLimiter(4_096, clock);
  const everyone = new RateLimiter(1, clock);
  const count = (limiter: RateLimiter, key: string, limit: Limit) =>
    limiter.retryAfter(createHash('sha256').update(key).digest('base64url').slice(0, 22), limit);
  return (target: Pick<RelayTarget, 'transport' | 'token' | 'serverKey'>, network: string | null): number => {
    if (network !== null && count(networks, network, limits.addressShare) === 0) {
      // Within its address's share: counted toward the ceiling, never held back by it.
      count(everyone, 'relay', limits.relay);
    } else {
      const wait = count(everyone, 'relay', limits.relay);
      if (wait) return wait;
    }
    return count(servers, target.serverKey, limits.server)
      || count(phones, `${target.transport}:${target.token}`, limits.phone);
  };
}
