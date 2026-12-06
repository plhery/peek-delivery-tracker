import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
    expect(etag).toMatch(/^"[0-9a-f]{64}"$/);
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

  it('says whether the site serves its guides, and changes its fingerprint with it', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const context = { params: Promise.resolve({}) };
    const read = () => GET(new NextRequest('https://delivery.example/api/carriers'), context);
    const off = await read();
    vi.stubEnv('GUIDE_PAGES', 'on');
    const on = await read();
    const served = await on.json() as { guidePages: boolean; carrierPages: Record<string, { page: string; statuses: string[] }> };
    expect(served).toMatchObject({ guidePages: true });
    expect(on.headers.get('etag')).not.toBe(off.headers.get('etag'));
    // The carriers' pages come with them, by the carrier's id in the catalog, with the page's own id.
    expect(await off.json()).not.toHaveProperty('carrierPages');
    expect(served.carrierPages.aliexpress).toMatchObject({ page: 'cainiao' });
    expect(served.carrierPages.aliexpress.statuses).toContain('en');
    // An app holding the catalog from before the change gets the whole catalog again.
    const kept = await GET(new NextRequest('https://delivery.example/api/carriers', { headers: { 'If-None-Match': off.headers.get('etag')! } }), context);
    expect(kept.status).toBe(200);
  });
});

describe('the carriers’ pages the apps link', () => {
  it('lists each carrier once, with its page’s id and the languages whose page explains its statuses', () => {
    expect(servedCarrierPages({ en: 'example-post aliexpress=cainiao', fr: 'aliexpress=cainiao', de: '' })).toEqual({
      'example-post': { page: 'example-post', statuses: ['en'] },
      aliexpress: { page: 'cainiao', statuses: ['en', 'fr'] },
    });
  });

  it('adds a carrier’s claim page, also for a carrier whose page explains no statuses', () => {
    expect(servedCarrierPages({ en: 'example-post' }, {
      'example-post': { page: 'example-post', url: 'https://post.example/claims' },
      'other-post': { page: 'other', url: 'https://other.example/complaints' },
    })).toEqual({
      'example-post': { page: 'example-post', statuses: ['en'], claim: 'https://post.example/claims' },
      'other-post': { page: 'other', statuses: [], claim: 'https://other.example/complaints' },
    });
  });
});
