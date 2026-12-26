import { exportJWK, generateKeyPair, SignJWT, type JWTPayload } from 'jose';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { claimedClient, forgetSignatures, KeysUnreadable, signatureProblem } from './clientSignature';
import { readDocument } from './clients';

vi.mock('./clients', () => ({ readDocument: vi.fn() }));

// Synthetic agents and keys only.
const issuer = 'https://peek.example';
const agent = 'https://agent.example.com/agent.json';
const keysUrl = 'https://agent.example.com/jwks.json';
const TYPE = 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer';

type Pair = Awaited<ReturnType<typeof generateKeyPair>>;
const pairs: Record<string, Pair> = {};
beforeAll(async () => {
  for (const [kid, alg] of [['one', 'ES256'], ['two', 'ES256'], ['blind', 'PS384'], ['older', 'RS256'], ['stranger', 'ES256']] as const) {
    pairs[kid] = await generateKeyPair(alg);
  }
});
const published = async (...kids: string[]) => ({
  keys: await Promise.all(kids.map(async (kid) => ({ ...await exportJWK(pairs[kid]!.publicKey), kid, use: 'sig' }))),
});

let issued = 0;
interface Signing { kid?: string; alg?: string; key?: string; header?: object }
async function assertion(claims: JWTPayload = {}, { kid = 'one', alg = 'ES256', key = kid, header = {} }: Signing = {}): Promise<string> {
  const iat = Math.floor(Date.now() / 1_000);
  const all = Object.fromEntries(Object.entries({
    iss: agent, sub: agent, aud: issuer, iat, exp: iat + 300, jti: `synthetic-${issued += 1}`, ...claims,
  }).filter(([, value]) => value !== undefined));
  return new SignJWT(all).setProtectedHeader({ alg, ...(kid ? { kid } : {}), ...header }).sign(pairs[key]!.privateKey);
}
const form = (signed: string, type = TYPE) => new URLSearchParams({ client_assertion: signed, client_assertion_type: type });
const problem = async (signed: string) => signatureProblem(issuer, agent, keysUrl, form(signed));

beforeEach(async () => { vi.mocked(readDocument).mockResolvedValue(await published('one', 'two', 'blind', 'older')); });
afterEach(() => {
  forgetSignatures();
  vi.mocked(readDocument).mockReset();
  vi.useRealTimers();
});

describe('the signature of a client that signs', () => {
  it('is taken from any key the client publishes, in the algorithms the metadata names', async () => {
    expect(await problem(await assertion())).toBeNull();
    expect(await problem(await assertion({}, { kid: 'blind', alg: 'PS384' }))).toBeNull();
    expect(await problem(await assertion({}, { kid: 'older', alg: 'RS256' }))).toBeNull();
    // One that doesn't say which key: any of them may have signed it.
    expect(await problem(await assertion({}, { kid: '', key: 'two' }))).toBeNull();
    expect(readDocument).toHaveBeenCalledExactlyOnceWith(keysUrl, 100_000);
  });

  it('must be sent, as what it is', async () => {
    expect(await signatureProblem(issuer, agent, keysUrl, new URLSearchParams())).toContain('client_assertion is required');
    expect(await signatureProblem(issuer, agent, keysUrl, form(await assertion(), 'jwt'))).toContain('client_assertion_type');
    expect(await problem('not.a.jwt')).toEqual(expect.any(String));
    expect(readDocument).toHaveBeenCalledTimes(1);
  });

  it('names this server alone, so one made for another site, or for any endpoint, is refused', async () => {
    for (const aud of ['https://other.example', `${issuer}/`, `${issuer}/oauth/token`, [issuer], [issuer, 'https://other.example'], undefined]) {
      expect(await problem(await assertion({ aud })), JSON.stringify(aud)).toContain('"aud"');
    }
  });

  it('is the client\'s own', async () => {
    expect(await problem(await assertion({ iss: 'https://other.example/agent.json' }))).toContain('"iss"');
    expect(await problem(await assertion({ sub: 'https://other.example/agent.json' }))).toContain('"sub"');
    expect(await problem(await assertion({}, { key: 'stranger' }))).toContain('signature verification failed');
    expect(await problem(await assertion({}, { kid: '', key: 'stranger' }))).toEqual(expect.any(String));
    // A key the signature brings along is no key of the client's.
    expect(await problem(await assertion({}, { kid: 'x', key: 'stranger', header: { jwk: await exportJWK(pairs.stranger!.publicKey) } })))
      .toContain('no applicable key');
    const unsigned = `${Buffer.from('{"alg":"none"}').toString('base64url')}.${(await assertion()).split('.')[1]}.`;
    expect(await problem(unsigned)).toEqual(expect.any(String));
    const shared = await new SignJWT({ iss: agent, sub: agent, aud: issuer, jti: 'x' }).setProtectedHeader({ alg: 'HS256', kid: 'one' })
      .setIssuedAt().setExpirationTime('1m').sign(new TextEncoder().encode('s'.repeat(32)));
    expect(await problem(shared)).toContain('"alg"');
  });

  it('is short-lived', async () => {
    const now = Math.floor(Date.now() / 1_000);
    expect(await problem(await assertion({ iat: now - 400, exp: now - 100 }))).toContain('"exp"');
    expect(await problem(await assertion({ exp: now + 301, iat: now }))).toContain('at most 5 minutes');
    expect(await problem(await assertion({ iat: now + 120, exp: now + 180 }))).toContain('"iat"');
    // Clocks half a minute apart still agree.
    expect(await problem(await assertion({ iat: now - 300, exp: now - 10 }))).toBeNull();
    expect(await problem(await assertion({ iat: now + 20, exp: now + 320 }))).toBeNull();
    for (const claim of ['exp', 'iat', 'jti']) expect(await problem(await assertion({ [claim]: undefined })), claim).toContain(`"${claim}"`);
  });

  it('is good once', async () => {
    const signed = await assertion();
    expect(await problem(signed)).toBeNull();
    expect(await problem(signed)).toContain('used already');
    expect(await problem(await assertion())).toBeNull();
  });
});

describe('a client\'s keys', () => {
  it('are read again for a key not seen yet, once every half minute at most', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.mocked(readDocument).mockResolvedValue(await published('one'));
    expect(await problem(await assertion())).toBeNull();
    expect(await problem(await assertion({}, { kid: 'two' }))).toContain('no applicable key');
    expect(readDocument).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + 31_000);
    vi.mocked(readDocument).mockResolvedValue(await published('one', 'two'));
    expect(await problem(await assertion({}, { kid: 'two' }))).toBeNull();
    expect(readDocument).toHaveBeenCalledTimes(2);
    for (let i = 0; i < 5; i += 1) await problem(await assertion({}, { kid: 'made-up', key: 'stranger' }));
    expect(readDocument).toHaveBeenCalledTimes(2);
  });

  it('are read each hour, stand in for a day while their site is down, and say when there are none', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    expect(await problem(await assertion())).toBeNull();
    vi.setSystemTime(Date.now() + 3_601_000);
    vi.mocked(readDocument).mockRejectedValue(new Error('unreachable'));
    expect(await problem(await assertion())).toBeNull();
    expect(await problem(await assertion())).toBeNull();
    expect(readDocument).toHaveBeenCalledTimes(2);
    vi.setSystemTime(Date.now() + 86_400_000);
    await expect(problem(await assertion())).rejects.toBeInstanceOf(KeysUnreadable);
    vi.setSystemTime(Date.now() + 31_000);
    vi.mocked(readDocument).mockResolvedValue({ keys: 'none' });
    await expect(problem(await assertion())).rejects.toBeInstanceOf(KeysUnreadable);
    vi.setSystemTime(Date.now() + 31_000);
    vi.mocked(readDocument).mockResolvedValue(await published('one'));
    expect(await problem(await assertion())).toBeNull();
  });

  it('are asked for once by requests that come together', async () => {
    const signed = await Promise.all([assertion(), assertion(), assertion()]);
    expect(await Promise.all(signed.map(problem))).toEqual([null, null, null]);
    expect(readDocument).toHaveBeenCalledTimes(1);
  });
});

describe('the client a signature names', () => {
  it('is read from it, when it names one', async () => {
    expect(claimedClient(form(await assertion()))).toBe(agent);
    expect(claimedClient(form(await assertion({ sub: undefined })))).toBeNull();
    expect(claimedClient(form('not a jwt'))).toBeNull();
    expect(claimedClient(new URLSearchParams())).toBeNull();
  });
});
