import { NextRequest } from 'next/server';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../../app/api/carriers/route';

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
    expect(etag).toMatch(/^"[0-9a-f]{64}"$/);
    const body = await response.json() as {
      version: string;
      guidePages: boolean;
      'x-carriers': Record<string, { displayName: string; tracking: { requirements?: { field: string }[] } }>;
    };
    expect(body.version).toMatch(/^sha256-[0-9a-f]{64}$/);
    expect(body.guidePages).toBe(false);
    // Apps built before their 16 MiB limit refuse a catalog over 4 MiB as received, unzipped
    // (CarrierCatalog.maximumResponseBytes): every refresh would fail and they would keep the catalog they have.
    expect(Buffer.byteLength(JSON.stringify(body))).toBeLessThan(3.5 * 1024 * 1024);
    expect(body['x-carriers']['amazon-logistics']?.displayName).toBe('Amazon Logistics');
    expect(body['x-carriers']['india-post']?.displayName).toBe('India Post');
    expect(body['x-carriers'].unknown).toBeDefined();
    // Clients fill a carrier's inputs by these names, which are the app's and not the scraper's.
    const fields = Object.values(body['x-carriers']).flatMap((carrier) => (carrier.tracking.requirements ?? []).map((requirement) => requirement.field));
    expect([...new Set(fields)].sort()).toEqual(['dpdPostcode', 'phoneDigits', 'trackingUrl']);
    expect(body['x-carriers'].dpd?.tracking.requirements?.map((requirement) => requirement.field)).toEqual(['dpdPostcode']);

    const cached = await GET(
      new NextRequest('https://delivery.example/api/carriers', {
        headers: { 'If-None-Match': `W/${etag}` },
      }),
      context,
    );
    expect(cached.status).toBe(304);
    expect(cached.headers.get('etag')).toBe(etag);
    await expect(cached.text()).resolves.toBe('');
  });

  it('sends the catalog compressed as tightly as brotli and gzip go, as the request takes it', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const context = { params: Promise.resolve({}) };
    const read = async (acceptEncoding?: string) => {
      const response = await GET(new NextRequest('https://delivery.example/api/carriers', {
        headers: acceptEncoding ? { 'Accept-Encoding': acceptEncoding } : {},
      }), context);
      const body = Buffer.from(await response.arrayBuffer());
      expect(response.headers.get('content-length')).toBe(String(body.length));
      expect(response.headers.get('vary')).toContain('Accept-Encoding');
      return { encoding: response.headers.get('content-encoding'), body, etag: response.headers.get('etag') };
    };
    const plain = await read();
    expect(plain.encoding).toBeNull();
    const catalog = JSON.parse(plain.body.toString());
    expect(catalog['x-carriers'].unknown).toBeDefined();

    // As the iPhone asks, and as Cloudflare asks the site.
    const br = await read('gzip, deflate, br');
    expect(br.encoding).toBe('br');
    expect(JSON.parse(brotliDecompressSync(br.body).toString())).toEqual(catalog);
    // As Android's OkHttp asks, or a client that refuses brotli.
    for (const asked of ['gzip', 'br;q=0, gzip;q=0.8']) {
      const gzipped = await read(asked);
      expect(gzipped.encoding).toBe('gzip');
      expect(JSON.parse(gunzipSync(gzipped.body).toString())).toEqual(catalog);
      expect(br.body.length).toBeLessThan(gzipped.body.length);
    }
    expect((await read('identity')).encoding).toBeNull();
    // One catalog, whatever its encoding.
    expect(new Set([plain.etag, br.etag])).toEqual(new Set([plain.etag]));
  });

  it('says whether the site serves its guides, and changes its fingerprint with it', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const context = { params: Promise.resolve({}) };
    const read = () => GET(new NextRequest('https://delivery.example/api/carriers'), context);
    const off = await read();
    vi.stubEnv('GUIDE_PAGES', 'on');
    const on = await read();
    expect(await on.json()).toMatchObject({ guidePages: true });
    expect(on.headers.get('etag')).not.toBe(off.headers.get('etag'));
    // An app holding the catalog from before the change gets the whole catalog again.
    const kept = await GET(new NextRequest('https://delivery.example/api/carriers', { headers: { 'If-None-Match': off.headers.get('etag')! } }), context);
    expect(kept.status).toBe(200);
  });
});
