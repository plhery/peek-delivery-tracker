import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../app/api/public/verification/route';
import { POST as lookup } from '../../app/api/public/parcels/route';
import { POST as detect } from '../../app/api/public/detect/route';
import { SupabaseServiceClient } from './supabase';
import * as amazon from './amazonShippingEligibility';
import { lookupClient } from './automatedBrowsers';
import { requireLookupProof, turnstileSettings, verifyLookupBrowser, verifyLookupRequest } from './lookupVerification';
import { metricsText } from './metrics';
import * as observability from './observability';

const request = (proof?: string, ip = '192.0.2.8', hostname = 'peek.example') => new NextRequest(`https://${hostname}/api/public/parcels`, {
  headers: { host: hostname, 'x-real-ip': ip, ...(proof ? { 'x-lookup-proof': proof } : {}) },
});
beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('TURNSTILE_SITE_KEY', 'test-site-key');
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-server-secret');
  vi.stubEnv('TURNSTILE_HOSTNAMES', 'peek.example,old.example');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ success: true, hostname: 'peek.example', action: 'parcel_lookup' })));
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); });
/** How logs name the browser of a request that says nothing of itself. */
const unnamed = { system: 'other', hinted_system: 'none', brand: 'none' };
/** A counter's value: the first scrape shows a new series at 0 and applies its updates. */
async function series(name: string): Promise<number> {
  await metricsText();
  const line = (await metricsText()).split('\n').find((entry) => entry.startsWith(`${name} `));
  return line ? Number(line.slice(name.length + 1)) : 0;
}

describe('lookup verification', () => {
  it('requires complete configuration and refuses production test keys', () => {
    expect(turnstileSettings({})).toBeNull();
    expect(() => turnstileSettings({ TURNSTILE_SITE_KEY: 'key' })).toThrow('configured together');
    expect(() => turnstileSettings({ NODE_ENV: 'production', TURNSTILE_SITE_KEY: '1x00000000000000000000AA', TURNSTILE_SECRET_KEY: 'secret', TURNSTILE_HOSTNAMES: 'peek.example' })).toThrow('test keys');
  });

  it('binds a verified proof to its hostname, expires it, and rejects tampering', async () => {
    vi.useFakeTimers();
    const { proof } = await verifyLookupBrowser(request(), 'one-use-token');
    expect(() => requireLookupProof(request(proof))).not.toThrow();
    expect(() => requireLookupProof(request(proof, '192.0.2.8', 'old.example'))).toThrow('verify');
    expect(() => requireLookupProof(request(`9${proof.slice(1)}`))).toThrow('verify');
    expect(() => requireLookupProof(request())).toThrow('verify');
    vi.advanceTimersByTime(15 * 60_000);
    expect(() => requireLookupProof(request(proof))).toThrow('verify');
    const [, init] = vi.mocked(fetch).mock.calls[0]!;
    expect(JSON.parse(init!.body as string)).toEqual({ secret: 'test-server-secret', response: 'one-use-token' });
  });

  describe('refusals', () => {
    let lines: string[];
    beforeEach(() => {
      lines = [];
      vi.spyOn(console, 'log').mockImplementation((line: string) => { lines.push(line); });
    });
    const events = () => lines.map((line) => JSON.parse(line) as Record<string, unknown>).filter((line) => line.event === 'lookup_proof');
    const refusal = (attempt: Request) => {
      lines.length = 0;
      expect(() => requireLookupProof(attempt)).toThrow('verify');
      expect(events()).toHaveLength(1);
      return events()[0]!;
    };

    it('logs why each proof is refused, with address families and age but never an address or the proof', async () => {
      vi.useFakeTimers();
      const { proof } = await verifyLookupBrowser(request(), 'token');
      const [expires, nonce, network, signed] = proof.split('.') as [string, string, string, string];
      expect(proof).not.toContain('192.0.2.8');
      expect(refusal(request())).toMatchObject({ outcome: 'refused', reason: 'missing', kind: 'lookup', used_family: 'v4' });
      expect(refusal(request('not-a-proof'))).toMatchObject({ reason: 'malformed' });
      // An earlier proof format has no network, and an expiry no proof was issued with is refused before its signature.
      expect(refusal(request(`${expires}.${nonce}.${signed}`))).toMatchObject({ reason: 'malformed' });
      expect(refusal(request(`${Number(expires) + 60}.${nonce}.${network}.${signed}`))).toMatchObject({ reason: 'malformed' });
      expect(refusal(request(`${Number(expires) - 60}.${nonce}.${network}.${signed}`))).toMatchObject({ reason: 'bad_signature' });
      expect(refusal(request(`${expires}.${nonce}.6${network.slice(1)}.${signed}`))).toMatchObject({ reason: 'bad_signature' });
      expect(refusal(request(proof, '192.0.2.8', 'old.example'))).toMatchObject({ reason: 'bad_signature' });
      vi.stubEnv('TURNSTILE_SECRET_KEY', 'rotated-server-secret');
      expect(refusal(request(proof))).toMatchObject({ reason: 'bad_signature' });
      vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-server-secret');
      vi.advanceTimersByTime(15 * 60_000 + 30_000);
      const detection = new NextRequest('https://peek.example/api/public/detect', { headers: { host: 'peek.example', 'x-real-ip': '2001:db8::8', 'x-lookup-proof': proof } });
      expect(refusal(detection)).toMatchObject({ reason: 'expired', kind: 'detection', issued_family: 'v4', used_family: 'v6', age_s: 930 });
      for (const line of lines.concat(JSON.stringify(events()))) {
        expect(line).not.toContain('192.0.2.8');
        expect(line).not.toContain('2001:db8');
        expect(line).not.toContain(nonce);
      }
    });

    it('keeps a proof across IPv4 and IPv6 and an address change, but not on a fourth network', async () => {
      const { proof } = await verifyLookupBrowser(request(undefined, '192.0.2.8'), 'token');
      expect(() => requireLookupProof(request(proof, '2001:db8:1:2::8'))).not.toThrow();
      expect(events()).toEqual([expect.objectContaining({ outcome: 'moved', issued_family: 'v4', used_family: 'v6', networks: 2 })]);
      // IPv6 privacy addresses rotate inside the /64: that is the same network.
      lines.length = 0;
      expect(() => requireLookupProof(request(proof, '2001:db8:1:2:aaaa::9'))).not.toThrow();
      expect(() => requireLookupProof(request(proof, '192.0.2.8'))).not.toThrow();
      expect(events()).toEqual([]);
      expect(() => requireLookupProof(request(proof, '198.51.100.20'))).not.toThrow();
      expect(events()).toEqual([expect.objectContaining({ outcome: 'moved', issued_family: 'v4', used_family: 'v4', networks: 3 })]);
      expect(refusal(request(proof, '203.0.113.30'))).toMatchObject({ outcome: 'refused', reason: 'too_many_networks', networks: 3 });
      expect(refusal(request(proof, '2001:db8:9::1'))).toMatchObject({ reason: 'too_many_networks' });
      for (const ip of ['192.0.2.8', '2001:db8:1:2::1', '198.51.100.20']) expect(() => requireLookupProof(request(proof, ip))).not.toThrow();
      // Each proof counts its own networks.
      vi.mocked(fetch).mockResolvedValueOnce(Response.json({ success: true, hostname: 'peek.example', action: 'parcel_lookup' }));
      const other = (await verifyLookupBrowser(request(undefined, '203.0.113.30'), 'token')).proof;
      expect(() => requireLookupProof(request(other, '203.0.113.30'))).not.toThrow();
      expect(() => requireLookupProof(request(other, '2001:db8:1:2::8'))).not.toThrow();
    });

    it('remembers a bounded number of moved proofs, forgetting expired ones first', async () => {
      const moves = globalThis as { __lookupProofMoves?: Map<string, { expires: number; networks: Set<string> }> };
      const kept = moves.__lookupProofMoves;
      try {
        const now = Math.floor(Date.now() / 1_000);
        moves.__lookupProofMoves = new Map(Array.from({ length: 10_000 }, (_, index) => [`old-${index}`, { expires: now - 1, networks: new Set() }]));
        moves.__lookupProofMoves.set('live', { expires: now + 600, networks: new Set() });
        const { proof } = await verifyLookupBrowser(request(), 'token');
        expect(() => requireLookupProof(request(proof, '198.51.100.20'))).not.toThrow();
        expect([...moves.__lookupProofMoves.keys()]).toEqual(['live', proof.split('.')[1]]);
        moves.__lookupProofMoves = new Map(Array.from({ length: 10_000 }, (_, index) => [`live-${index}`, { expires: now + 600, networks: new Set() }]));
        expect(() => requireLookupProof(request(proof, '203.0.113.30'))).not.toThrow();
        expect(moves.__lookupProofMoves.size).toBe(10_000);
        expect(moves.__lookupProofMoves.has('live-0')).toBe(false);
      } finally {
        moves.__lookupProofMoves = kept;
      }
    });

    it('accepts a proof in another process with the same configuration, as after a deploy', async () => {
      const { proof } = await verifyLookupBrowser(request(), 'token');
      const moves = globalThis as { __lookupProofMoves?: unknown };
      const kept = moves.__lookupProofMoves;
      delete moves.__lookupProofMoves;
      vi.resetModules();
      try {
        const restarted = await import('./lookupVerification');
        expect(() => restarted.requireLookupProof(request(proof))).not.toThrow();
        expect(() => restarted.requireLookupProof(request(proof, '2001:db8::1'))).not.toThrow();
      } finally {
        moves.__lookupProofMoves = kept;
      }
    });
  });

  it.each([
    [{ success: false, 'error-codes': ['timeout-or-duplicate'] }, 'timeout-or-duplicate'],
    [{ success: false, 'error-codes': ['not-a-documented-code', 'invalid-input-response'] }, 'invalid-input-response'],
    [{ success: false, 'error-codes': ['<script>'] }, 'other'],
    [{ success: false }, 'other'],
    [{ success: true, hostname: 'attacker.example', action: 'parcel_lookup' }, 'hostname'],
    [{ success: true, hostname: 'peek.example', action: 'login' }, 'action'],
    [null, 'unreadable'],
  ])('rejects invalid, replayed and incorrectly scoped tokens, and logs why: %j', async (result, reason) => {
    const logged = vi.spyOn(observability, 'logOperationalEvent').mockImplementation(() => undefined);
    vi.mocked(fetch).mockResolvedValueOnce(Response.json(result));
    await expect(verifyLookupBrowser(request(), 'token')).rejects.toMatchObject({ status: 403 });
    expect(logged).toHaveBeenCalledWith('lookup_verification', { outcome: 'rejected', reason, ...unnamed, duration_ms: expect.any(Number) });
  });

  it('logs a verified token without a reason', async () => {
    const logged = vi.spyOn(observability, 'logOperationalEvent').mockImplementation(() => undefined);
    await verifyLookupBrowser(request(), 'token');
    expect(logged).toHaveBeenCalledWith('lookup_verification', { outcome: 'verified', ...unnamed, duration_ms: expect.any(Number) });
  });

  it('fails closed on an outage without exposing upstream diagnostics, and logs which outage', async () => {
    const logged = vi.spyOn(observability, 'logOperationalEvent').mockImplementation(() => undefined);
    vi.mocked(fetch).mockRejectedValueOnce(new Error('private upstream diagnostic'));
    const error = await verifyLookupBrowser(request(), 'token').catch((error: unknown) => error);
    expect(error).toMatchObject({ status: 503 });
    expect(error).not.toHaveProperty('cause');
    vi.mocked(fetch).mockResolvedValueOnce(new Response('', { status: 502 }));
    await expect(verifyLookupBrowser(request(), 'token')).rejects.toMatchObject({ status: 503 });
    vi.mocked(fetch).mockResolvedValueOnce(new Response('not json'));
    await expect(verifyLookupBrowser(request(), 'token')).rejects.toMatchObject({ status: 503 });
    expect(logged.mock.calls.filter(([event]) => event === 'lookup_verification').map(([, fields]) => fields?.reason))
      .toEqual(['unanswered', 'status-502', 'unreadable']);
  });

  it('rejects unconfigured hosts and oversized tokens before calling Cloudflare', async () => {
    await expect(verifyLookupBrowser(request(undefined, '192.0.2.8', 'other.example'), 'token')).rejects.toMatchObject({ status: 403 });
    await expect(verifyLookupBrowser(request(), 'x'.repeat(2_049))).rejects.toMatchObject({ status: 400 });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('returns a no-store proof through the public exchange route', async () => {
    const result = await POST(new NextRequest('https://peek.example/api/public/verification', {
      method: 'POST', headers: { host: 'peek.example', 'Content-Type': 'application/json' }, body: JSON.stringify({ token: 'token' }),
    }), { params: Promise.resolve({}) });
    expect(result.status).toBe(200);
    expect(result.headers.get('Cache-Control')).toBe('no-store');
    expect(await result.json()).toMatchObject({ proof: expect.any(String), expiresAt: expect.any(Number) });
  });

  it('exempts no user-agent: the app, like every browser, needs a proof', () => {
    for (const agent of [
      'PeekDeliveryTracker/1 CFNetwork/3860.500.111.2.2 Darwin/25.5.0',
      'Peek/1 CFNetwork/3860.500.111.2.2 Darwin/25.5.0',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
    ]) {
      const caller = request();
      caller.headers.set('User-Agent', agent);
      expect(() => requireLookupProof(caller)).toThrow('verify');
    }
  });

  it('counts which proof let each lookup or detection through, or its refusal', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const service = new SupabaseServiceClient('https://database.example', 'test-service-key');
    const names = [...['turnstile', 'refused', 'none'].map((proof) => `lookup_proof_total{kind="lookup",proof="${proof}",client="other"}`),
      'lookup_proof_total{kind="detection",proof="refused",client="other"}'];
    const before: number[] = [];
    for (const name of names) before.push(await series(name));
    const { proof } = await verifyLookupBrowser(request(), 'one-use-token');
    const browser = request(proof);
    browser.headers.set('User-Agent', 'PeekDeliveryTracker/1 okhttp/5.1.0 Android/16');
    // What let it through, and the app its user-agent names, go on to the allowances.
    expect(await verifyLookupRequest(browser, service, new Uint8Array())).toEqual({ proof: 'turnstile', app: 'android' });
    const native = request();
    native.headers.set('User-Agent', 'PeekDeliveryTracker/1 CFNetwork/3860 Darwin/25.5.0');
    await expect(verifyLookupRequest(native, service, new Uint8Array())).rejects.toMatchObject({ status: 403 });
    await expect(verifyLookupRequest(new NextRequest('https://peek.example/api/public/detect', { headers: { host: 'peek.example' } }), service, new Uint8Array()))
      .rejects.toMatchObject({ status: 403 });
    vi.stubEnv('TURNSTILE_SITE_KEY', ''); vi.stubEnv('TURNSTILE_SECRET_KEY', ''); vi.stubEnv('TURNSTILE_HOSTNAMES', '');
    expect(await verifyLookupRequest(request(), service, new Uint8Array())).toEqual({ proof: 'none', app: null });
    const after: number[] = [];
    for (const name of names) after.push(await series(name));
    expect(after.map((value, index) => value - before[index]!)).toEqual([1, 1, 1, 1]);
  });

  it('counts a refusal by who it came from: an automated browser that says so, Chrome on desktop Linux, or anyone else', async () => {
    const linux = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
    const client = (headers: Record<string, string>) => lookupClient(new NextRequest('https://peek.example/api/public/parcels', { headers }));
    expect(client({ 'User-Agent': linux })).toBe('linux_chrome');
    expect(client({ 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/158.0.0.0 Safari/537.36', 'cf-brapi-devtools': 'session' })).toBe('agent');
    expect(client({ 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/158.0.0.0', 'Signature-Agent': '"https://agent.example"' })).toBe('agent');
    for (const agent of ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36',
      'Mozilla/5.0 (X11; CrOS x86_64 16000.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
      'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0', 'PeekDeliveryTracker/1 okhttp/5.1.0 Android/16']) {
      expect(client({ 'User-Agent': agent })).toBe('other');
    }
    expect(client({})).toBe('other');
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const refused = 'lookup_proof_total{kind="lookup",proof="refused",client="linux_chrome"}';
    const before = await series(refused);
    const browser = request();
    browser.headers.set('User-Agent', linux);
    await expect(verifyLookupRequest(browser, new SupabaseServiceClient('https://database.example', 'test-service-key'), new Uint8Array()))
      .rejects.toMatchObject({ status: 403 });
    expect(await series(refused)).toBe(before + 1);
  });

  it('asks the app for a proof before it spends a lookup or detection allowance', async () => {
    const allowance = vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance');
    const create = vi.spyOn(SupabaseServiceClient.prototype, 'createOneOffParcel');
    const check = vi.spyOn(amazon, 'checkAmazonShipping');
    for (const [handler, path] of [[lookup, 'parcels'], [detect, 'detect']] as const) {
      const response = await handler(new NextRequest(`https://peek.example/api/public/${path}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'PeekDeliveryTracker/1 CFNetwork/3860 Darwin/25.5.0' },
        body: JSON.stringify({ trackingNumber: 'FR0000000098', carrier: 'amazon-shipping' }),
      }), { params: Promise.resolve({}) });
      expect(response.status).toBe(403);
      expect(response.headers.get('X-Lookup-Verification')).toBe('required');
    }
    expect(allowance).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
    expect(check).not.toHaveBeenCalled();
  });

  it('refuses direct callers before claiming allowances, creating parcels or asking carriers', async () => {
    const allowance = vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance');
    const create = vi.spyOn(SupabaseServiceClient.prototype, 'createOneOffParcel');
    const check = vi.spyOn(amazon, 'checkAmazonShipping');
    const eligibility = vi.spyOn(amazon, 'verifyAmazonShippingAddition');
    for (const [handler, path] of [[lookup, 'parcels'], [detect, 'detect']] as const) {
      const response = await handler(new NextRequest(`https://peek.example/api/public/${path}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'Peek iPhone', 'X-Client': 'ios' },
        body: JSON.stringify({ trackingNumber: 'FR0000000098', carrier: 'amazon-shipping' }),
      }), { params: Promise.resolve({}) });
      expect(response.status).toBe(403);
      expect(response.headers.get('X-Lookup-Verification')).toBe('required');
    }
    expect(allowance).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
    expect(check).not.toHaveBeenCalled();
    expect(eligibility).not.toHaveBeenCalled();
  });

  it('requires verification before an unknown number reaches tracking services', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const retain = vi.spyOn(SupabaseServiceClient.prototype, 'recordTrackingSupportObservation').mockResolvedValue(undefined);
    const response = await detect(new NextRequest('https://peek.example/api/public/detect', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trackingNumber: 'TESTPARCEL983456' }),
    }), { params: Promise.resolve({}) });
    expect(response.status).toBe(403);
    expect(fetch).not.toHaveBeenCalled();
    expect(retain).not.toHaveBeenCalled();
  });
});
