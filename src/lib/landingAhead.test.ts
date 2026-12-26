import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const PAGE = `<!DOCTYPE html><html><head><link rel="stylesheet" href="/_next/static/chunks/one.css" data-precedence="next"/>
<link rel="preload" as="script" href="/_next/static/chunks/two.js"/><link rel="icon" href="/icons/icon.svg"/><script src="/_next/static/chunks/two.js" async=""></script>
<script src="https://elsewhere.example/_next/static/chunks/three.js"></script></head><body><img src="/liveries/dhl.svg"/></body></html>`;
const fetched = vi.fn();
const catalog = vi.fn();
const check = vi.fn();
let fetchLandingAhead: typeof import('./landingAhead').fetchLandingAhead;

beforeEach(async () => {
  vi.resetModules();
  fetched.mockReset();
  catalog.mockReset();
  check.mockReset();
  vi.doMock('./catalogReaders', () => { catalog(); return {}; });
  vi.doMock('../peek/lookup/verification', () => ({ verifyLookupAhead: check }));
  vi.stubGlobal('fetch', fetched);
  ({ fetchLandingAhead } = await import('./landingAhead'));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock('./catalogReaders');
  vi.doUnmock('../peek/lookup/verification');
});

it('fetches once what the landing starts with, then the catalog', async () => {
  const kept: string[] = [];
  fetched.mockImplementation(async (address: string) => ({
    text: async () => PAGE,
    arrayBuffer: async () => { expect(catalog).not.toHaveBeenCalled(); kept.push(address); return new ArrayBuffer(0); },
  }));
  fetchLandingAhead('/de', 'de');
  fetchLandingAhead('/de', 'de');
  // The browser's check doesn't wait for any of it.
  expect(check).toHaveBeenCalledExactlyOnceWith('de');
  await vi.waitFor(() => expect(catalog).toHaveBeenCalledOnce());
  expect(fetched.mock.calls.map(([address]) => address)).toEqual(['/de', '/_next/static/chunks/one.css', '/_next/static/chunks/two.js']);
  expect(kept).toEqual(['/_next/static/chunks/one.css', '/_next/static/chunks/two.js']);
});

it('fetches the catalog all the same where the landing can\'t be read, and fails in silence', async () => {
  fetched.mockRejectedValue(new TypeError('Failed to fetch'));
  fetchLandingAhead('/home', 'en');
  await vi.waitFor(() => expect(catalog).toHaveBeenCalledOnce());
});
