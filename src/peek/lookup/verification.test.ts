import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as analytics from '../../lib/analytics';
import { catalogCode } from '../../lib/catalogCode';
import { createApiLinks } from '../links';
import {
  canVerifyLookup, forgetLookupProof, getLookupProof, lookupProof, LookupVerificationError, mountLookupVerification, verifyLookupAhead,
  watchLookupProof,
} from './verification';

let options: Record<string, unknown>;
let mounted: ReturnType<typeof mountLookupVerification>;
// A lookup reads its number with the carrier catalog, fetched before the lookup asks for a proof: it is in hand here.
beforeAll(() => catalogCode.load());
beforeEach(() => {
  forgetLookupProof(lookupProof());
  window.turnstile = {
    render: vi.fn((_element, config) => { options = config; return 'widget'; }), remove: vi.fn(),
  };
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => Response.json({ siteKey: 'public-key' })));
  mounted = mountLookupVerification(document.createElement('div'), 'en');
});
afterEach(() => {
  mounted.dispose();
  forgetLookupProof(lookupProof());
  delete window.turnstile;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  sessionStorage.clear();
});

const PROOF_KEY = 'sdt.lookup-proof.v1';
const saved = () => JSON.parse(sessionStorage.getItem(PROOF_KEY) ?? 'null') as unknown;
/** This module as a reloaded page has it: nothing in memory, the tab's session storage kept. */
async function reloaded() {
  vi.resetModules();
  const page = { ...await import('./verification'), ...await import('../links') };
  await (await import('../../lib/catalogCode')).catalogCode.load();
  return page;
}
const required = () => new Response(null, { status: 403, headers: { 'X-Lookup-Verification': 'required' } });

async function complete() {
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ proof: 'verified-proof', expiresAt: Date.now() + 900_000 }));
  (options.callback as (token: string) => void)('single-use-token');
}

it('warms once, shares verification between requests, and reuses the resulting proof', async () => {
  mounted.warm();
  const a = getLookupProof();
  const b = getLookupProof();
  await complete();
  await expect(a).resolves.toBe('verified-proof');
  await expect(b).resolves.toBe('verified-proof');
  await expect(getLookupProof()).resolves.toBe('verified-proof');
  expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
  expect(options).toMatchObject({ appearance: 'interaction-only', action: 'parcel_lookup', 'response-field': false });
  expect(JSON.parse(vi.mocked(fetch).mock.calls[1]![1]!.body as string)).toEqual({ token: 'single-use-token', screen: '0x0' });
});

it.each([['zh', 'zh-cn'], ['pt-br', 'pt-br']])('asks for the page\'s language %s as Cloudflare names it', async (locale, name) => {
  mounted.dispose();
  mounted = mountLookupVerification(document.createElement('div'), locale);
  mounted.warm();
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  expect(options.language).toBe(name);
});

it('says the screen\'s size with the token, and that software drives the browser when it does', async () => {
  vi.stubGlobal('screen', { width: 1364, height: 1024 });
  Object.defineProperty(navigator, 'webdriver', { value: true, configurable: true });
  try {
    mounted.warm();
    await complete();
    await expect(getLookupProof()).resolves.toBe('verified-proof');
    expect(JSON.parse(vi.mocked(fetch).mock.calls[1]![1]!.body as string)).toEqual({ token: 'single-use-token', screen: '1364x1024', automated: true });
  } finally {
    Reflect.deleteProperty(navigator, 'webdriver');
  }
});

it('lets detection cancel without cancelling verification needed by the lookup', async () => {
  const stop = new AbortController();
  const a = getLookupProof(stop.signal);
  const b = getLookupProof();
  const assertion = expect(a).rejects.toMatchObject({ name: 'AbortError' });
  stop.abort();
  await assertion;
  await complete();
  await expect(b).resolves.toBe('verified-proof');
});

it('recovers after verification fails without retaining a bad token', async () => {
  const first = getLookupProof();
  const failure = expect(first).rejects.toThrow('verification');
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  (options['error-callback'] as () => void)();
  await failure;
  expect(lookupProof()).toBeNull();
  const second = getLookupProof();
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalledTimes(2));
  await complete();
  await expect(second).resolves.toBe('verified-proof');
});

it('shows the check on the retry after the widget failed, and counts how the shown check ends', async () => {
  const counted = vi.spyOn(analytics, 'trackAction');
  const first = getLookupProof();
  const failure = expect(first).rejects.toMatchObject({ reason: 'widget-600010' });
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  expect(options.appearance).toBe('interaction-only');
  (options['error-callback'] as (code: string) => void)('600010');
  await failure;
  expect(counted.mock.calls.filter(([name]) => name === 'door-verification-shown')).toEqual([]);
  const second = getLookupProof();
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalledTimes(2));
  expect(options.appearance).toBe('always');
  await complete();
  await expect(second).resolves.toBe('verified-proof');
  expect(counted.mock.calls.filter(([name]) => name === 'door-verification-shown'))
    .toEqual([['door-verification-shown', 'success']]);
  counted.mockRestore();
});

it('keeps the check out of sight after a failure that is not the widget’s', async () => {
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ siteKey: 'public-key' })).mockResolvedValueOnce(new Response(null, { status: 403 }));
  const first = getLookupProof();
  const failure = expect(first).rejects.toMatchObject({ reason: 'refused' });
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  (options.callback as (token: string) => void)('refused-token');
  await failure;
  void getLookupProof().catch(() => undefined);
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalledTimes(2));
  expect(options.appearance).toBe('interaction-only');
});

it('keeps a proof that comes after the check gave up, for the next try', async () => {
  const first = watchLookupProof();
  const failure = expect(first).rejects.toMatchObject({ reason: 'timeout' });
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  (options['timeout-callback'] as () => void)();
  await failure;
  expect(lookupProof()).toBeNull();
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ proof: 'late-proof', expiresAt: Date.now() + 900_000 }));
  (options.callback as (token: string) => void)('late-token');
  await vi.waitFor(() => expect(lookupProof()).toBe('late-proof'));
  await expect(getLookupProof()).resolves.toBe('late-proof');
  expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
});
it('checks with the key the page brings, asking the server for none', async () => {
  document.head.insertAdjacentHTML('beforeend', '<meta name="browser-check" content="page-key">');
  delete window.turnstile;
  // A page that has not asked for Cloudflare's script yet.
  const page = await reloaded();
  const form = page.mountLookupVerification(document.createElement('div'), 'en');
  const script = () => document.querySelector('script[src^="https://challenges.cloudflare.com/"]');
  try {
    form.warm();
    await vi.waitFor(() => expect(script()).not.toBeNull());
    expect(fetch).not.toHaveBeenCalled();
    window.turnstile = { render: vi.fn((_element, config) => { options = config; return 'widget'; }), remove: vi.fn() };
    script()!.dispatchEvent(new Event('load'));
    await complete();
    await expect(page.getLookupProof()).resolves.toBe('verified-proof');
    expect(options).toMatchObject({ sitekey: 'page-key' });
    expect(vi.mocked(fetch).mock.calls.map(([, init]) => init?.method)).toEqual(['POST']);
  } finally {
    form.dispose();
    for (const element of [script(), document.querySelector('meta[name="browser-check"]')]) element?.remove();
  }
});

it('waits for the page verification instead of sending a request it would refuse', async () => {
  const request = vi.fn().mockResolvedValue(Response.json({ trackingNumber: 'TEST123456', carrier: 'unknown' }));
  const answer = createApiLinks(request).detectCarrierPublic('TEST123456');
  await complete();
  await expect(answer).resolves.toMatchObject({ carrier: 'unknown' });
  expect(request).toHaveBeenCalledTimes(1);
  expect(request.mock.calls[0]![1]).toMatchObject({ credentials: 'omit', headers: { 'X-Lookup-Proof': 'verified-proof' }, body: JSON.stringify({ trackingNumber: 'TEST123456' }) });
});

it('sends without a proof when the server verifies no one, asking it once', async () => {
  vi.mocked(fetch).mockImplementation(async () => Response.json({ siteKey: null }));
  const request = vi.fn().mockImplementation(async () => Response.json({ trackingNumber: 'TEST123456', carrier: 'unknown' }));
  const links = createApiLinks(request);
  await links.detectCarrierPublic('TEST123456');
  await links.detectCarrierPublic('TEST123456');
  expect(request.mock.calls.map(([, init]) => (init as RequestInit & { headers: Record<string, string> }).headers['X-Lookup-Proof']))
    .toEqual([undefined, undefined]);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(window.turnstile?.render).not.toHaveBeenCalled();
});

it('refreshes a cached null site key when the lookup requires verification', async () => {
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ siteKey: null }));
  await expect(getLookupProof()).resolves.toBeNull();
  const request = vi.fn().mockResolvedValueOnce(required()).mockResolvedValueOnce(Response.json({ trackingNumber: 'TEST123456', carrier: 'unknown' }));
  const result = createApiLinks(request).detectCarrierPublic('TEST123456');
  await complete();
  await result;
  expect(request).toHaveBeenCalledTimes(2);
});

it('sends without a proof after verification fails, and does not verify a refusal again', async () => {
  const request = vi.fn().mockImplementation(async () => required());
  const answer = createApiLinks(request).detectCarrierPublic('TEST123456');
  const failure = expect(answer).rejects.toThrow('verification');
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  (options['error-callback'] as () => void)();
  await failure;
  expect(request).toHaveBeenCalledTimes(1);
  expect((request.mock.calls[0]![1] as RequestInit & { headers: Record<string, string> }).headers['X-Lookup-Proof']).toBeUndefined();
  expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
});

it('drops a proof the server refuses right after verifying, without verifying again', async () => {
  const request = vi.fn().mockImplementation(async () => required());
  const answer = createApiLinks(request).detectCarrierPublic('TEST123456');
  const failure = expect(answer).rejects.toThrow('verification');
  await complete();
  await failure;
  expect(request).toHaveBeenCalledTimes(1);
  expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
  expect(lookupProof()).toBeNull();
  expect(saved()).toBeNull();
});

it('does not loop or resend writes for ordinary forbidden responses', async () => {
  // A page without verification sends what it has.
  mounted.dispose();
  const request = vi.fn().mockResolvedValue(Response.json({ error: 'Forbidden' }, { status: 403 }));
  await expect(createApiLinks(request).detectCarrierPublic('TEST123456')).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(1);
  expect(fetch).not.toHaveBeenCalled();
});

it('fails closed on an unavailable configuration and can retry', async () => {
  vi.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch')).mockRejectedValueOnce(new TypeError('Failed to fetch'));
  await expect(getLookupProof()).rejects.toThrow('verification');
  const retry = getLookupProof();
  await complete();
  await expect(retry).resolves.toBe('verified-proof');
});

it('handles a blocked script without hanging, and retries with a fresh script', async () => {
  delete window.turnstile;
  const first = watchLookupProof();
  const rejected = expect(first).rejects.toMatchObject({ reason: 'script' });
  await vi.waitFor(() => expect(document.querySelector('script[src*="turnstile"]')).not.toBeNull());
  document.querySelector('script[src*="turnstile"]')!.dispatchEvent(new Event('error'));
  await rejected;
  expect(document.querySelector('script[src*="turnstile"]')).toBeNull();
  const second = getLookupProof();
  await vi.waitFor(() => expect(document.querySelector('script[src*="turnstile"]')).not.toBeNull());
  window.turnstile = { render: vi.fn((_element, config) => { options = config; return 'recovered'; }), remove: vi.fn() };
  document.querySelector('script[src*="turnstile"]')!.dispatchEvent(new Event('load'));
  await complete();
  await expect(second).resolves.toBe('verified-proof');
  document.querySelector('script[src*="turnstile"]')!.remove();
});

it('keeps the proof in the tab through a reload, until it expires', async () => {
  mounted.warm();
  await complete();
  await expect(getLookupProof()).resolves.toBe('verified-proof');
  expect(saved()).toEqual({ proof: 'verified-proof', expiresAt: expect.any(Number) });
  const page = await reloaded();
  expect(page.lookupProof()).toBe('verified-proof');
  // No verification is mounted on the reloaded page: the saved proof is used as it is.
  await expect(page.getLookupProof()).resolves.toBe('verified-proof');
  const request = vi.fn().mockResolvedValue(Response.json({ trackingNumber: 'TEST123456', carrier: 'unknown' }));
  await page.createApiLinks(request).detectCarrierPublic('TEST123456');
  expect(request.mock.calls[0]![1]).toMatchObject({ headers: { 'X-Lookup-Proof': 'verified-proof' } });
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 900_000);
  expect(page.lookupProof()).toBeNull();
  expect(saved()).toBeNull();
});

it.each([
  ['an hour fast', 3_600_000],
  ['an hour slow', -3_600_000],
])('keeps a proof for its lifetime on a device clock set %s', async (_clock, offset) => {
  const server = Date.now();
  const device = server + offset;
  vi.spyOn(Date, 'now').mockReturnValue(device);
  mounted.warm();
  await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  vi.mocked(fetch).mockResolvedValueOnce(Response.json(
    { proof: 'verified-proof', expiresAt: server + 900_000 },
    { headers: { Date: new Date(server).toUTCString() } },
  ));
  (options.callback as (token: string) => void)('single-use-token');
  await expect(getLookupProof()).resolves.toBe('verified-proof');
  expect(lookupProof()).toBe('verified-proof');
  // The server's 15 minutes, counted on this device's clock (less a second: its Date header is to the second).
  const kept = (saved() as { expiresAt: number }).expiresAt;
  expect(kept).toBeGreaterThan(device + 898_000);
  expect(kept).toBeLessThanOrEqual(device + 900_000);
  vi.mocked(Date.now).mockReturnValue(device + 890_000);
  expect(lookupProof()).toBe('verified-proof');
  vi.mocked(Date.now).mockReturnValue(device + 900_000);
  expect(lookupProof()).toBeNull();
  lookupProof();
  expect(saved()).toBeNull();
});

it('forgets a refused saved proof and saves the one that replaces it', async () => {
  sessionStorage.setItem(PROOF_KEY, JSON.stringify({ proof: 'refused-proof', expiresAt: Date.now() + 600_000 }));
  const page = await reloaded();
  const verifier = page.mountLookupVerification(document.createElement('div'), 'en');
  try {
    const request = vi.fn().mockResolvedValueOnce(required())
      .mockResolvedValueOnce(Response.json({ trackingNumber: 'TEST123456', carrier: 'unknown' }));
    const answer = page.createApiLinks(request).detectCarrierPublic('TEST123456');
    await complete();
    await expect(answer).resolves.toMatchObject({ carrier: 'unknown' });
    expect(request.mock.calls.map(([, init]) => (init as RequestInit & { headers: Record<string, string> }).headers['X-Lookup-Proof']))
      .toEqual(['refused-proof', 'verified-proof']);
    expect(request.mock.calls[1]![1]).toMatchObject({ credentials: 'omit', body: JSON.stringify({ trackingNumber: 'TEST123456' }) });
    expect(saved()).toMatchObject({ proof: 'verified-proof' });
  } finally {
    verifier.dispose();
  }
});

it('drops a saved proof the server refuses again after verifying', async () => {
  sessionStorage.setItem(PROOF_KEY, JSON.stringify({ proof: 'refused-proof', expiresAt: Date.now() + 600_000 }));
  const page = await reloaded();
  const verifier = page.mountLookupVerification(document.createElement('div'), 'en');
  try {
    const refused = vi.fn().mockImplementation(async () => required());
    const answer = page.createApiLinks(refused).detectCarrierPublic('TEST123456');
    const failure = expect(answer).rejects.toThrow('verification');
    await complete();
    await failure;
    expect(refused).toHaveBeenCalledTimes(2);
    expect(saved()).toBeNull();
    expect(page.lookupProof()).toBeNull();
  } finally {
    verifier.dispose();
  }
});

it('ignores an unreadable or expired saved proof', async () => {
  sessionStorage.setItem(PROOF_KEY, '{not json');
  expect((await reloaded()).lookupProof()).toBeNull();
  sessionStorage.setItem(PROOF_KEY, JSON.stringify({ proof: 42, expiresAt: Date.now() + 600_000 }));
  expect((await reloaded()).lookupProof()).toBeNull();
  sessionStorage.setItem(PROOF_KEY, JSON.stringify({ proof: 'old-proof', expiresAt: Date.now() - 1 }));
  expect((await reloaded()).lookupProof()).toBeNull();
  expect(saved()).toBeNull();
});

it('keeps the proof for the page when session storage is unavailable', async () => {
  const unavailable = () => { throw new DOMException('Storage is disabled', 'SecurityError'); };
  vi.stubGlobal('sessionStorage', { getItem: unavailable, setItem: unavailable, removeItem: unavailable });
  expect(() => sessionStorage.getItem(PROOF_KEY)).toThrow('disabled');
  const page = await reloaded();
  const verifier = page.mountLookupVerification(document.createElement('div'), 'en');
  try {
    const proof = page.getLookupProof();
    await complete();
    await expect(proof).resolves.toBe('verified-proof');
    expect(page.lookupProof()).toBe('verified-proof');
    page.forgetLookupProof('verified-proof');
    expect(page.lookupProof()).toBeNull();
  } finally {
    verifier.dispose();
  }
});

describe('why a check failed, in one word', () => {
  const reason = (promise: Promise<unknown>) => promise.then(() => 'passed', (error: unknown) =>
    error instanceof LookupVerificationError ? error.reason : 'not a verification error');
  const rendered = () => vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());

  it.each([
    ['300030', 'widget-300030'],
    ['600010', 'widget-600010'],
    ['110200', 'widget-110200'],
    ['110500', 'widget-110500'],
    ['110600', 'timeout'],
    ['110620', 'timeout'],
    ['999999', 'widget'],
    ['6000', 'widget'],
    ['600010<b>', 'widget'],
    [undefined, 'widget'],
  ])('names the widget error %s by its code: %s', async (code, word) => {
    const failed = reason(watchLookupProof());
    await rendered();
    (options['error-callback'] as (code?: string) => void)(code);
    await expect(failed).resolves.toBe(word);
  });

  it.each(['timeout-callback', 'expired-callback'])('counts the %s as a timeout', async (callback) => {
    const failed = reason(watchLookupProof());
    await rendered();
    (options[callback] as () => void)();
    await expect(failed).resolves.toBe('timeout');
  });

  it('counts no token within a minute as a timeout', async () => {
    vi.useFakeTimers();
    try {
      const failed = reason(watchLookupProof());
      await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
      await vi.advanceTimersByTimeAsync(60_000);
      await expect(failed).resolves.toBe('timeout');
    } finally { vi.useRealTimers(); }
  });

  it('tells a token Peek refused from one it never answered', async () => {
    const refused = reason(watchLookupProof());
    await rendered();
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ error: 'Forbidden' }, { status: 403 }));
    (options.callback as (token: string) => void)('single-use-token');
    await expect(refused).resolves.toBe('refused');
    const unanswered = reason(watchLookupProof());
    await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalledTimes(2));
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    (options.callback as (token: string) => void)('single-use-token');
    await expect(unanswered).resolves.toBe('unanswered');
  });

  it('counts settings it cannot read as setup', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response('', { status: 503 }));
    await expect(reason(watchLookupProof())).resolves.toBe('setup');
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ siteKey: 42 }));
    await expect(reason(watchLookupProof())).resolves.toBe('setup');
  });

  it('sends the failed check\'s word with the refusal, and the proof\'s when the server refuses a proof', async () => {
    const request = vi.fn().mockImplementation(async () => required());
    const failed = reason(createApiLinks(request).detectCarrierPublic('TEST123456'));
    await rendered();
    (options['error-callback'] as (code: string) => void)('600010');
    await expect(failed).resolves.toBe('widget-600010');
    const refusedProof = reason(createApiLinks(request).detectCarrierPublic('TEST123456'));
    await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalledTimes(2));
    await complete();
    await expect(refusedProof).resolves.toBe('proof');
  });

  it('looks up with the proof of a check that failed and passed while Peek refused the request sent without one', async () => {
    const answered = Response.json({ trackingNumber: 'TEST123456', carrier: 'ups' });
    const request = vi.fn().mockImplementationOnce(async () => {
      await complete();
      await vi.waitFor(() => expect(lookupProof()).toBe('verified-proof'));
      return required();
    }).mockResolvedValueOnce(answered);
    const answer = createApiLinks(request).detectCarrierPublic('TEST123456');
    await rendered();
    (options['error-callback'] as (code: string) => void)('600010');
    await expect(answer).resolves.toMatchObject({ carrier: 'ups' });
    expect(request.mock.calls.map(([, init]) => (init as { headers: Record<string, string> }).headers['X-Lookup-Proof'])).toEqual([undefined, 'verified-proof']);
  });
});

describe('a number that waits for the check', () => {
  const again = 'door-verification-again';
  const onWait = vi.fn();
  const onLate = vi.fn();
  let counted: ReturnType<typeof vi.fn>;
  const counts = (name: string) => counted.mock.calls.filter(([action]) => action === name);
  const renders = (times: number) => vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalledTimes(times));
  const fails = (code: string) => (options['error-callback'] as (code: string) => void)(code);
  beforeEach(() => {
    mounted.dispose();
    onWait.mockReset();
    onLate.mockReset();
    vi.useFakeTimers();
    counted = vi.spyOn(analytics, 'trackAction') as unknown as typeof counted;
    mounted = mountLookupVerification(document.createElement('div'), 'en', { onWait, onLate });
  });
  afterEach(() => { vi.useRealTimers(); });

  it.each([['300030', 'widget-300030'], ['110600', 'timeout']])('gets one more check, shown, after one that hung unseen (%s)', async (code, reason) => {
    const waiting = getLookupProof();
    await renders(1);
    expect(options.appearance).toBe('interaction-only');
    fails(code);
    await renders(2);
    expect(options.appearance).toBe('always');
    expect(onWait.mock.calls).toEqual([[true]]);
    await complete();
    await expect(waiting).resolves.toBe('verified-proof');
    expect(counts(again)).toEqual([[again, undefined, undefined, reason]]);
    expect(counts('door-verification-shown')).toEqual([['door-verification-shown', 'success']]);
    await vi.advanceTimersByTimeAsync(100);
    expect(onWait.mock.calls).toEqual([[true], [false]]);
  });

  it('has its proof from the check that hung, when Cloudflare tries that one again by itself', async () => {
    const waiting = getLookupProof();
    await renders(1);
    const unseen = options;
    fails('300030');
    await renders(2);
    expect(window.turnstile?.remove).not.toHaveBeenCalled();
    options = unseen;
    await complete();
    await expect(waiting).resolves.toBe('verified-proof');
    expect(window.turnstile?.remove).toHaveBeenCalledTimes(1);
    expect(counts('door-verification-first')).toHaveLength(1);
    expect(counts('door-verification-shown')).toEqual([]);
  });

  it('gets one more check after settings that could not be read, a script that did not load and a token left unanswered', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const waiting = getLookupProof();
    await renders(1);
    await complete();
    await expect(waiting).resolves.toBe('verified-proof');
    expect(counts(again)).toEqual([[again, undefined, undefined, 'setup']]);
  });

  it('gets no third check', async () => {
    const waiting = getLookupProof();
    const failure = expect(waiting).rejects.toMatchObject({ reason: 'widget-300030', seen: true });
    await renders(1);
    fails('300030');
    await renders(2);
    fails('300030');
    await failure;
    await vi.advanceTimersByTimeAsync(120_000);
    expect(window.turnstile?.render).toHaveBeenCalledTimes(2);
    expect(counts(again)).toHaveLength(1);
    // One its reader asks for is shown, and not made again by itself either.
    const asked = getLookupProof();
    const second = expect(asked).rejects.toMatchObject({ reason: 'timeout', seen: true });
    await renders(3);
    fails('110600');
    await second;
    expect(window.turnstile?.render).toHaveBeenCalledTimes(3);
    expect(counts(again)).toHaveLength(1);
  });

  it.each(['600010', '110200'])('gets no other check by itself after one that judged the browser or the site (%s)', async (code) => {
    const waiting = getLookupProof();
    const failure = expect(waiting).rejects.toMatchObject({ reason: `widget-${code}`, seen: false });
    await renders(1);
    fails(code);
    await failure;
    expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
    expect(counts(again)).toEqual([]);
  });

  it('gets no other check by itself without a connection', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const waiting = getLookupProof();
    const failure = expect(waiting).rejects.toMatchObject({ reason: 'widget-300030' });
    await renders(1);
    fails('300030');
    await failure;
    expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
  });

  it('gets a shown check beside an unseen one after 25 seconds, and a refusal a minute later when neither passed', async () => {
    const waiting = getLookupProof();
    const failure = expect(waiting).rejects.toMatchObject({ reason: 'timeout', seen: true });
    await renders(1);
    await vi.advanceTimersByTimeAsync(24_000);
    expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1_500);
    await renders(2);
    await vi.advanceTimersByTimeAsync(55_000);
    expect(counts('door-verification-shown')).toEqual([]);
    await vi.advanceTimersByTimeAsync(6_000);
    await failure;
    expect(counts('door-verification-shown')).toEqual([['door-verification-shown', 'error', undefined, 'timeout']]);
  });

  it('gets no shown check beside one nobody waits for, until a number does', async () => {
    mounted.warm();
    await renders(1);
    await vi.advanceTimersByTimeAsync(40_000);
    expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
    const waiting = getLookupProof();
    await renders(2);
    expect(options.appearance).toBe('always');
    await complete();
    await expect(waiting).resolves.toBe('verified-proof');
  });

  describe('beside one that runs for too long', () => {
    const first = 'door-verification-first';
    let made: Record<string, unknown>[];
    const token = (nth: number, value: string) => (made[nth - 1]!.callback as (token: string) => void)(value);
    const error = (nth: number, code: string) => (made[nth - 1]!['error-callback'] as (code: string) => void)(code);
    const sent = () => vi.mocked(fetch).mock.calls.filter(([, init]) => init?.method === 'POST')
      .map(([, init]) => (JSON.parse(init!.body as string) as { token: string }).token);
    const removed = () => vi.mocked(window.turnstile!.remove).mock.calls.map(([id]) => id);
    const proof = (value: string) => Response.json({ proof: value, expiresAt: Date.now() + 900_000 });
    /** A number has waited 25 seconds for a check that still runs: the shown one is beside it. In an object, since an async function would wait for it. */
    async function both() {
      made = [];
      vi.mocked(window.turnstile!.render).mockImplementation((_element, config) => `check-${made.push(config)}`);
      const waiting = getLookupProof();
      await renders(1);
      const before = removed();
      await vi.advanceTimersByTimeAsync(25_500);
      await renders(2);
      expect(made.map(({ appearance }) => appearance)).toEqual(['interaction-only', 'always']);
      expect(removed()).toEqual(before);
      // The site key is in hand.
      expect(fetch).toHaveBeenCalledTimes(1);
      return { waiting };
    }

    it('has its proof from the first one, when that one passes', async () => {
      const { waiting } = await both();
      vi.mocked(fetch).mockResolvedValueOnce(proof('first-proof'));
      token(1, 'first-token');
      await expect(waiting).resolves.toBe('first-proof');
      expect(removed()).toEqual(['check-2']);
      token(2, 'second-token');
      await vi.advanceTimersByTimeAsync(120_000);
      expect(sent()).toEqual(['first-token']);
      expect(lookupProof()).toBe('first-proof');
      expect(counts(first)).toHaveLength(1);
      expect(counts('door-verification-shown')).toEqual([]);
      expect(onLate).not.toHaveBeenCalled();
    });

    it('has its proof from the shown one, when that one passes', async () => {
      const { waiting } = await both();
      vi.mocked(fetch).mockResolvedValueOnce(proof('second-proof'));
      token(2, 'second-token');
      await expect(waiting).resolves.toBe('second-proof');
      expect(removed()).toEqual(['check-1']);
      expect(counts(first)).toEqual([]);
      expect(counts('door-verification-shown')).toEqual([['door-verification-shown', 'success']]);
    });

    it('sends one token of two that come together, and the other only if Peek refused that one', async () => {
      const { waiting } = await both();
      vi.mocked(fetch).mockResolvedValueOnce(proof('first-proof'));
      token(1, 'first-token');
      token(2, 'second-token');
      await expect(waiting).resolves.toBe('first-proof');
      await vi.advanceTimersByTimeAsync(1_000);
      expect(sent()).toEqual(['first-token']);

      forgetLookupProof('first-proof');
      vi.mocked(fetch).mockClear();
      vi.mocked(window.turnstile!.render).mockClear();
      vi.mocked(window.turnstile!.remove).mockClear();
      const { waiting: next } = await both();
      vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 403 })).mockResolvedValueOnce(proof('second-proof'));
      token(1, 'refused-token');
      token(2, 'other-token');
      await expect(next).resolves.toBe('second-proof');
      expect(sent()).toEqual(['refused-token', 'other-token']);
    });

    it.each([[1, 2], [2, 1]])('fails once both have, for the reason of the one in view (check %i first)', async (one, other) => {
      const { waiting } = await both();
      const settled = vi.fn();
      const failure = expect(waiting.finally(settled)).rejects.toMatchObject({ reason: 'widget-300030', seen: true });
      const code = { 1: '600010', 2: '300030' } as Record<number, string>;
      error(one, code[one]!);
      await vi.advanceTimersByTimeAsync(1_000);
      expect(settled).not.toHaveBeenCalled();
      error(other, code[other]!);
      await failure;
      await vi.advanceTimersByTimeAsync(120_000);
      expect(window.turnstile?.render).toHaveBeenCalledTimes(2);
      expect(counts(again)).toHaveLength(1);
    });

    it('has its proof from a check that failed and then passed by Cloudflare\'s own retry, while the other runs', async () => {
      const { waiting } = await both();
      error(2, '300030');
      vi.mocked(fetch).mockResolvedValueOnce(proof('second-proof'));
      token(2, 'retried-token');
      await expect(waiting).resolves.toBe('second-proof');
      expect(onLate).not.toHaveBeenCalled();
    });

    it('sees one box: the first one goes when Cloudflare wants to show it too', async () => {
      const { waiting } = await both();
      (made[0]!['before-interactive-callback'] as () => void)();
      await vi.advanceTimersByTimeAsync(10);
      expect(removed()).toEqual(['check-1']);
      vi.mocked(fetch).mockResolvedValueOnce(proof('second-proof'));
      token(2, 'second-token');
      await expect(waiting).resolves.toBe('second-proof');
    });

    it('sees the first one\'s box once the shown one has failed', async () => {
      const { waiting } = await both();
      error(2, '300030');
      (made[0]!['before-interactive-callback'] as () => void)();
      await vi.advanceTimersByTimeAsync(10);
      expect(removed()).toEqual(['check-2']);
      vi.mocked(fetch).mockResolvedValueOnce(proof('first-proof'));
      token(1, 'ticked-token');
      await expect(waiting).resolves.toBe('first-proof');
    });

    it('hears of either one that passes after both gave up', async () => {
      const { waiting } = await both();
      const failure = expect(waiting).rejects.toMatchObject({ reason: 'timeout' });
      await vi.advanceTimersByTimeAsync(61_000);
      await failure;
      vi.mocked(fetch).mockResolvedValueOnce(proof('first-proof'));
      token(1, 'first-token');
      await vi.waitFor(() => expect(onLate).toHaveBeenCalledTimes(1));
      expect(lookupProof()).toBe('first-proof');
      token(2, 'second-token');
      await vi.advanceTimersByTimeAsync(1_000);
      expect(sent()).toEqual(['first-token']);
    });

    it('leaves nothing on the page when the form goes', async () => {
      const { waiting } = await both();
      const failure = expect(waiting).rejects.toMatchObject({ reason: 'other' });
      mounted.dispose();
      await failure;
      expect(removed()).toEqual(['check-1', 'check-2']);
      expect(counts('door-verification-shown')).toEqual([]);
    });
  });

  it('waits for the check without a connection, instead of making another one', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const waiting = getLookupProof();
    await renders(1);
    await vi.advanceTimersByTimeAsync(40_000);
    expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
    online.mockReturnValue(true);
    await complete();
    await expect(waiting).resolves.toBe('verified-proof');
  });

  it('leaves the reader the box Cloudflare shows, for a minute, and makes no other check after it', async () => {
    const waiting = getLookupProof();
    const failure = expect(waiting).rejects.toMatchObject({ reason: 'timeout', seen: true });
    await renders(1);
    (options['before-interactive-callback'] as () => void)();
    expect(onWait.mock.calls).toEqual([[true]]);
    await vi.advanceTimersByTimeAsync(50_000);
    expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(11_000);
    await failure;
    expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
    expect(counts(again)).toEqual([]);
  });

  it('is told after five seconds what it waits for, once, and no longer once it has its proof', async () => {
    const detection = getLookupProof();
    await renders(1);
    await vi.advanceTimersByTimeAsync(4_000);
    expect(onWait).not.toHaveBeenCalled();
    const lookup = getLookupProof();
    await vi.advanceTimersByTimeAsync(1_500);
    expect(onWait.mock.calls).toEqual([[true]]);
    await complete();
    await Promise.all([detection, lookup]);
    await vi.advanceTimersByTimeAsync(100);
    expect(onWait.mock.calls).toEqual([[true], [false]]);
    expect(counts('door-verification-wait')).toHaveLength(1);
  });

  it('is told nothing of a check that ends within five seconds', async () => {
    const waiting = getLookupProof();
    await renders(1);
    await vi.advanceTimersByTimeAsync(3_000);
    await complete();
    await waiting;
    await vi.advanceTimersByTimeAsync(10_000);
    expect(onWait).not.toHaveBeenCalled();
    expect(counts('door-verification-wait')).toEqual([]);
  });

  it('is told at once when the reader has the check in view', async () => {
    const first = getLookupProof();
    const failure = expect(first).rejects.toMatchObject({ reason: 'widget-300030' });
    await renders(1);
    (options['before-interactive-callback'] as () => void)();
    expect(onWait.mock.calls).toEqual([[true]]);
    (options['error-callback'] as (code: string) => void)('300030');
    await failure;
    await vi.advanceTimersByTimeAsync(100);
    expect(onWait.mock.calls).toEqual([[true], [false]]);
    // The next one is shown from its start.
    const second = getLookupProof();
    expect(onWait.mock.calls).toEqual([[true], [false], [true]]);
    await renders(2);
    await complete();
    await expect(second).resolves.toBe('verified-proof');
  });

  it('is not one that only watches how the check ends', async () => {
    const watched = watchLookupProof();
    await renders(1);
    await vi.advanceTimersByTimeAsync(10_000);
    await complete();
    await expect(watched).resolves.toBe('verified-proof');
    expect(onWait).not.toHaveBeenCalled();
  });

  it('hears of a check that passes after it gave up', async () => {
    const waiting = getLookupProof();
    const failure = expect(waiting).rejects.toMatchObject({ reason: 'timeout' });
    await renders(1);
    (options['before-interactive-callback'] as () => void)();
    (options['timeout-callback'] as () => void)();
    await failure;
    expect(onLate).not.toHaveBeenCalled();
    await complete();
    await vi.waitFor(() => expect(onLate).toHaveBeenCalledTimes(1));
    expect(lookupProof()).toBe('verified-proof');
  });
});

describe('a check ahead of the landing', () => {
  const frames = () => document.body.childElementCount;
  beforeEach(() => mounted.dispose());

  it('leaves its proof in the tab for the landing, and nothing on the page', async () => {
    verifyLookupAhead('de');
    await complete();
    await vi.waitFor(() => expect(saved()).toMatchObject({ proof: 'verified-proof' }));
    expect(options).toMatchObject({ appearance: 'interaction-only', language: 'de' });
    await vi.waitFor(() => expect(frames()).toBe(0));
    expect(window.turnstile?.remove).toHaveBeenCalledExactlyOnceWith('widget');
    expect(canVerifyLookup()).toBe(false);
    const page = await reloaded();
    expect(page.lookupProof()).toBe('verified-proof');
    // Nor does another start while that proof holds.
    verifyLookupAhead('de');
    expect(window.turnstile?.render).toHaveBeenCalledTimes(1);
  });

  it('ends where Cloudflare would show its box, which the landing\'s own check shows', async () => {
    verifyLookupAhead('en');
    await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
    expect(frames()).toBe(1);
    (options['before-interactive-callback'] as () => void)();
    await vi.waitFor(() => expect(frames()).toBe(0));
    expect(window.turnstile?.remove).toHaveBeenCalledExactlyOnceWith('widget');
    expect(saved()).toBeNull();
    mounted = mountLookupVerification(document.createElement('div'), 'en');
    mounted.warm();
    await vi.waitFor(() => expect(window.turnstile?.render).toHaveBeenCalledTimes(2));
    (options['before-interactive-callback'] as () => void)();
    await complete();
    await expect(watchLookupProof()).resolves.toBe('verified-proof');
  });

  describe('that still runs when the landing opens in the page\'s place', () => {
    /** Each widget drawn, with what it was asked, in the order they came. */
    let drawn: Record<string, unknown>[];
    beforeEach(() => {
      drawn = [];
      window.turnstile = { render: vi.fn((_element, config) => { drawn.push(config); return `widget-${drawn.length}`; }), remove: vi.fn() };
    });
    afterEach(async () => {
      // Whatever a test left running ends with it.
      for (const widget of drawn) (widget['error-callback'] as () => void)();
      await vi.waitFor(() => expect(frames()).toBe(0));
      vi.useRealTimers();
    });
    const open = () => { mounted = mountLookupVerification(document.createElement('div'), 'en'); mounted.warm(); };
    const pass = (widget: Record<string, unknown>) => {
      vi.mocked(fetch).mockResolvedValueOnce(Response.json({ proof: 'verified-proof', expiresAt: Date.now() + 900_000 }));
      (widget.callback as (token: string) => void)('single-use-token');
    };

    it('goes on, and the number waits for it alone', async () => {
      verifyLookupAhead('en');
      await vi.waitFor(() => expect(drawn).toHaveLength(1));
      open();
      const waiting = getLookupProof();
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(drawn).toHaveLength(1);
      pass(drawn[0]!);
      await expect(waiting).resolves.toBe('verified-proof');
      // One token, read by Peek once.
      expect(vi.mocked(fetch).mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(1);
      await vi.waitFor(() => expect(frames()).toBe(0));
      expect(canVerifyLookup()).toBe(true);
    });

    it('gives way at once to the landing\'s own when it ends without a proof', async () => {
      verifyLookupAhead('en');
      await vi.waitFor(() => expect(drawn).toHaveLength(1));
      open();
      const waiting = getLookupProof();
      // Cloudflare wants its box ticked, which only the landing shows.
      (drawn[0]!['before-interactive-callback'] as () => void)();
      await vi.waitFor(() => expect(drawn).toHaveLength(2));
      expect(frames()).toBe(0);
      pass(drawn[1]!);
      await expect(waiting).resolves.toBe('verified-proof');
    });

    it.each([['the one begun ahead', 0], ['the landing\'s own', 1]])('gets one beside it once it is old, and %s may pass first', async (_, winner) => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      verifyLookupAhead('en');
      await vi.waitFor(() => expect(drawn).toHaveLength(1));
      await vi.advanceTimersByTimeAsync(6_000);
      open();
      const waiting = getLookupProof();
      await vi.advanceTimersByTimeAsync(3_000);
      expect(drawn).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1_500);
      expect(drawn).toHaveLength(2);
      pass(drawn[winner]!);
      await expect(waiting).resolves.toBe('verified-proof');
      // The other goes, its token never sent.
      if (winner === 0) await vi.waitFor(() => expect(window.turnstile?.remove).toHaveBeenCalledWith('widget-2'));
      (drawn[1 - winner]!.callback as (token: string) => void)('another-token');
      await vi.advanceTimersByTimeAsync(100);
      expect(vi.mocked(fetch).mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(1);
    });

    it('never begins once the landing has its own', async () => {
      open();
      await vi.waitFor(() => expect(drawn).toHaveLength(1));
      verifyLookupAhead('en');
      const waiting = getLookupProof();
      pass(drawn[0]!);
      await expect(waiting).resolves.toBe('verified-proof');
      expect(drawn).toHaveLength(1);
      expect(canVerifyLookup()).toBe(true);
    });

    it('is the only one, however often the field is entered', async () => {
      verifyLookupAhead('en');
      verifyLookupAhead('en');
      await vi.waitFor(() => expect(drawn).toHaveLength(1));
      expect(frames()).toBe(1);
    });
  });

  it('contacts Cloudflare for no server that checks no one', async () => {
    vi.mocked(fetch).mockImplementation(async () => Response.json({ siteKey: null }));
    verifyLookupAhead('en');
    await vi.waitFor(() => expect(frames()).toBe(0));
    expect(window.turnstile?.render).not.toHaveBeenCalled();
    expect(saved()).toBeNull();
  });
});
