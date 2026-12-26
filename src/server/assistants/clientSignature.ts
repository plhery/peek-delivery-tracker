import 'server-only';

import { createLocalJWKSet, decodeJwt, errors, jwtVerify, type JSONWebKeySet, type JWTPayload } from 'jose';
import { readDocument } from './clients';

/**
 * How a client that signs proves itself at the token endpoint (`private_key_jwt`, RFC 7523): a short JWT signed with a
 * key its metadata document publishes. Personal agents sign with ES256 or PS384, ChatGPT with RS256.
 */
export const SIGNING_ALGORITHMS = ['ES256', 'PS384', 'RS256'];
const ASSERTION_TYPE = 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer';
const CLOCK_SKEW_SECONDS = 30;
const LONGEST_ASSERTION_SECONDS = 300;

const MOST_KEY_BYTES = 100_000;
const KEYS_LIFETIME_MS = 3_600_000;
/** How long keys stand in once they are due again, while their site can't be read. */
const KEYS_STAND_IN_MS = 86_400_000;
/** A signature by a key Peek hasn't seen has the keys read again, at most this often. */
const KEYS_RETRY_MS = 30_000;
const MOST_KEY_SETS = 200;
const MOST_USED_ASSERTIONS = 10_000;

type Keys = ReturnType<typeof createLocalJWKSet>;
interface KeySet { keys: Keys | null; readAt: number; triedAt: number }
const keySets = new Map<string, KeySet>();
const reading = new Map<string, Promise<KeySet>>();
/** Signatures taken, by client and `jti`, until they expire: each is good once. */
const used = new Map<string, number>();

/** The client a signature claims to be from, read without checking it: for a request that names its client only there. */
export function claimedClient(form: URLSearchParams): string | null {
  const assertion = form.get('client_assertion');
  if (!assertion) return null;
  try {
    const { sub } = decodeJwt(assertion);
    return typeof sub === 'string' && sub ? sub : null;
  } catch {
    return null;
  }
}

/** The keys at an address, kept an hour; `afresh` asks for them again, unless they were asked for a moment ago. */
async function keysAt(url: string, afresh: boolean): Promise<Keys | null> {
  const now = Date.now();
  const kept = keySets.get(url);
  const usable = (set: KeySet) => set.readAt + KEYS_LIFETIME_MS + KEYS_STAND_IN_MS > now ? set.keys : null;
  if (kept && ((!afresh && kept.readAt + KEYS_LIFETIME_MS > now) || kept.triedAt + KEYS_RETRY_MS > now)) return usable(kept);
  const read = reading.get(url) ?? readDocument(url, MOST_KEY_BYTES)
    .then((document) => createLocalJWKSet(document as JSONWebKeySet))
    .then((keys) => ({ keys, readAt: now, triedAt: now }), () => ({ keys: kept?.keys ?? null, readAt: kept?.readAt ?? 0, triedAt: now }))
    .then((set) => {
      keySets.delete(url);
      if (keySets.size >= MOST_KEY_SETS) keySets.delete(keySets.keys().next().value!);
      keySets.set(url, set);
      return set;
    })
    .finally(() => reading.delete(url));
  reading.set(url, read);
  return usable(await read);
}

/** What is wrong with a verified signature's claims beyond what the library checks, or null; it is used from then on. */
function claimsProblem(payload: JWTPayload, clientId: string, now: number): string | null {
  const { aud, exp = 0, iat = 0, jti } = payload;
  if (typeof aud !== 'string') return '"aud" must be the issuer alone';
  if (typeof jti !== 'string' || !jti) return '"jti" must be text';
  if (iat > now / 1_000 + CLOCK_SKEW_SECONDS) return '"iat" is in the future';
  if (exp - iat > LONGEST_ASSERTION_SECONDS) return '"exp" must be at most 5 minutes after "iat"';
  const key = `${clientId} ${jti}`;
  if ((used.get(key) ?? 0) > now) return '"jti" was used already';
  for (const [other, until] of used) if (until <= now) used.delete(other);
  if (used.size >= MOST_USED_ASSERTIONS) used.delete(used.keys().next().value!);
  used.set(key, (exp + CLOCK_SKEW_SECONDS) * 1_000);
  return null;
}

/** Thrown while a client's keys can't be read: its signature is neither right nor wrong. */
export class KeysUnreadable extends Error {}

/**
 * What is wrong with the signature a token request must carry, or null: made by a key at the client's address, naming
 * this server's issuer and nothing else as its audience, and used once.
 */
export async function signatureProblem(
  issuer: string, clientId: string, keysUrl: string, form: URLSearchParams, now = Date.now(),
): Promise<string | null> {
  const assertion = form.get('client_assertion');
  if (!assertion) return 'client_assertion is required';
  if (form.get('client_assertion_type') !== ASSERTION_TYPE) return `client_assertion_type must be ${ASSERTION_TYPE}`;
  const options = {
    algorithms: SIGNING_ALGORITHMS, issuer: clientId, subject: clientId, audience: issuer, clockTolerance: CLOCK_SKEW_SECONDS,
    currentDate: new Date(now), requiredClaims: ['exp', 'iat', 'jti'],
  };
  const verify = async (afresh: boolean): Promise<JWTPayload> => {
    const keys = await keysAt(keysUrl, afresh);
    if (!keys) throw new KeysUnreadable();
    try {
      return (await jwtVerify(assertion, keys, options)).payload;
    } catch (error) {
      // A key the client published since the keys were read.
      if (error instanceof errors.JWKSNoMatchingKey && !afresh) return verify(true);
      if (!(error instanceof errors.JWKSMultipleMatchingKeys)) throw error;
      // It doesn't say which of the client's keys signed it: any may have.
      for await (const key of error) {
        const payload = await jwtVerify(assertion, key, options).then((verified) => verified.payload, () => null);
        if (payload) return payload;
      }
      throw error;
    }
  };
  try {
    return claimsProblem(await verify(false), clientId, now);
  } catch (error) {
    if (error instanceof KeysUnreadable) throw error;
    return error instanceof errors.JOSEError ? error.message : 'the key is not one this server can use';
  }
}

/** Forgets the keys read and the signatures used, for tests. */
export function forgetSignatures(): void {
  keySets.clear();
  used.clear();
}
