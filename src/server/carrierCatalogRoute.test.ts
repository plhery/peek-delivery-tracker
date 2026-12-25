import { brotliDecompressSync } from 'node:zlib';
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { GET } from '../../app/api/carriers/route';
import { servedCarrierPages } from './servedCarrierCatalog';

afterEach(() => vi.restoreAllMocks());

afterEach(() => vi.unstubAllEnvs());

describe('public carrier catalog route', () => {
  it('serves every carrier with a reusable content fingerprint', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const context = { params: Promise.resolve({}) };
    const response = await GET(
      new NextRequest('https://delivery.example/api/carriers'),
      context,
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('max-age=300');
    expect(response.headers.get('cache-control')).not.toContain('no-store');
    const etag = response.headers.get('etag');
    expect(etag).toMatch(/^W\/"[0-9a-f]{64}"$/);
    expect(response.headers.get('vary')).toBe('Accept-Encoding');
    const body = await response.json() as {
      version: string;
      guidePages: boolean;
      'x-carriers': Record<string, { displayName: string; tracking: { requirements?: { field: string }[] } }>;
    };
    expect(body.version).toMatch(/^sha256-[0-9a-f]{64}$/);
    expect(body.guidePages).toBe(false);
    // Both apps refuse a catalog over 4 MiB as received, unzipped (CarrierCatalog.maximumResponseBytes): every refresh
    // would fail and they would keep the catalog they have.
    expect(Buffer.byteLength(JSON.stringify(body))).toBeLessThan(3.5 * 1024 * 1024);
    expect(body['x-carriers']['amazon-logistics']?.displayName).toBe('Amazon Logistics');
    expect(body['x-carriers']['india-post']?.displayName).toBe('India Post');
    expect(body['x-carriers'].unknown).toBeDefined();
    // Clients fill a carrier's inputs by these names, which are the app's and not the scraper's.
    const fields = Object.values(body['x-carriers']).flatMap((carrier) => (carrier.tracking.requirements ?? []).map((requirement) => requirement.field));
    expect([...new Set(fields)].sort()).toEqual(['dpdPostcode', 'phoneDigits', 'trackingUrl']);
    expect(body['x-carriers'].dpd?.tracking.requirements?.map((requirement) => requirement.field)).toEqual(['dpdPostcode']);

    // Weak or not: a catalog kept from a server whose tag was strong still counts.
    for (const sent of [etag!, etag!.slice(2)]) {
      const cached = await GET(
        new NextRequest('https://delivery.example/api/carriers', { headers: { 'If-None-Match': sent } }),
        context,
      );
      expect(cached.status).toBe(304);
      expect(cached.headers.get('etag')).toBe(etag);
      expect(cached.headers.get('vary')).toBe('Accept-Encoding');
      await expect(cached.text()).resolves.toBe('');
    }
  });

  it('says whether the site serves its guides, and changes its fingerprint with it', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const context = { params: Promise.resolve({}) };
    const read = () => GET(new NextRequest('https://delivery.example/api/carriers'), context);
    const off = await read();
    vi.stubEnv('GUIDE_PAGES', 'on');
    const on = await read();
    const served = await on.json() as { guidePages: boolean; carrierPages: Record<string, unknown> };
    expect(served).toMatchObject({ guidePages: true });
    expect(on.headers.get('etag')).not.toBe(off.headers.get('etag'));
    // The carriers' pages come with them, by the carrier's id in the catalog, with the page's own id.
    expect(await off.json()).not.toHaveProperty('carrierPages');
    expect(served.carrierPages['evri-uk']).toEqual({ page: 'evri', statuses: [], claim: expect.stringMatching(/^https:/) });
    // An app holding the catalog from before the change gets the whole catalog again.
    const kept = await GET(new NextRequest('https://delivery.example/api/carriers', { headers: { 'If-None-Match': off.headers.get('etag')! } }), context);
    expect(kept.status).toBe(200);
  });

  it('leaves in brotli for a caller that reads it, once it is compressed, where the server sends such answers', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    // `precompressed-static.mjs` says so.
    const packs = globalThis as Record<symbol, unknown>;
    packs[Symbol.for('peek.packed-answers')] = true;
    onTestFinished(() => { delete packs[Symbol.for('peek.packed-answers')]; });
    vi.resetModules();
    const { GET: get } = await import('../../app/api/carriers/route');
    const read = (accepted: string) => get(new NextRequest('https://delivery.example/api/carriers', { headers: { 'Accept-Encoding': accepted } }),
      { params: Promise.resolve({}) });
    const plain = await read('gzip');
    const whole = Buffer.from(await plain.arrayBuffer());
    const packed = await vi.waitFor(async () => {
      const answer = await read('gzip, deflate, br');
      expect(answer.headers.get('content-type')).toBe('application/x-brotli');
      return answer;
    }, { timeout: 60_000, interval: 100 });
    expect(packed.headers.get('x-packed-type')).toBe('application/json');
    expect(packed.headers.get('vary')).toBe('Accept-Encoding');
    expect(packed.headers.get('etag')).toBe(plain.headers.get('etag'));
    expect(brotliDecompressSync(Buffer.from(await packed.arrayBuffer())).equals(whole)).toBe(true);
    for (const accepted of ['gzip', 'identity', 'gzip, br;q=0', 'gzip, br;q=0.0']) {
      const answer = await read(accepted);
      expect(answer.headers.get('content-type')).toBe('application/json');
      expect(Buffer.from(await answer.arrayBuffer()).equals(whole)).toBe(true);
    }
    expect((await read('br;q=0.5')).headers.get('x-packed-type')).toBe('application/json');
  }, 90_000);
});

describe('the carriers’ pages the apps link', () => {
  it('lists each carrier with a claim page, with the empty languages released iPhone apps read a page by', () => {
    expect(servedCarrierPages({
      'example-post': { page: 'example-post', url: 'https://post.example/claims' },
      'other-post': { page: 'other', url: 'https://other.example/complaints' },
    })).toEqual({
      'example-post': { page: 'example-post', statuses: [], claim: 'https://post.example/claims' },
      'other-post': { page: 'other', statuses: [], claim: 'https://other.example/complaints' },
    });
  });
});
