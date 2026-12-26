import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as detect } from '../../app/api/public/detect/route';
import { POST as lookup } from '../../app/api/public/parcels/route';
import { POST as verify } from '../../app/api/public/verification/route';
import { automatedBrowser, browserKind, lookupClient, museSecondTry, noteMuseRefusal } from './automatedBrowsers';
import { verifyLookupBrowser, verifyLookupRequest } from './lookupVerification';
import { metricsText } from './metrics';
import { SupabaseServiceClient } from './supabase';

const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36';
const LINUX = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36';
/** An address on one of the networks Muse browses from, and two of documentation's as homes. */
const MUSE = '2606:54c1::1';
const HOME = '203.0.113.30';
const NUMBER = 'RR471035825CH';

function request(headers: Record<string, string> = {}, { ip = HOME, country = 'US', path = 'parcels', body }: {
  ip?: string; country?: string; path?: string; body?: unknown;
} = {}) {
  return new NextRequest(`https://peek.example/api/public/${path}`, {
    headers: { host: 'peek.example', 'cf-connecting-ip': ip, 'cf-ipcountry': country, 'User-Agent': WINDOWS, ...headers },
    ...body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) },
  });
}

async function series(name: string): Promise<number> {
  await metricsText();
  const line = (await metricsText()).split('\n').find((entry) => entry.startsWith(`${name} `));
  return line ? Number(line.slice(name.length + 1)) : 0;
}
const refusedBy = (rule: string) => series(`automated_browsers_refused_total{rule="${rule}"}`);

let lines: string[];
const logged = (event: string) => lines.map((line) => JSON.parse(line) as Record<string, unknown>).filter((line) => line.event === event);

beforeEach(() => {
  delete (globalThis as { __museRefusedLookups?: unknown }).__museRefusedLookups;
  lines = [];
  vi.spyOn(console, 'log').mockImplementation((line: string) => { lines.push(line); });
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('TURNSTILE_SITE_KEY', 'test-site-key');
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-server-secret');
  vi.stubEnv('TURNSTILE_HOSTNAMES', 'peek.example');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => Response.json({ success: true, hostname: 'peek.example', action: 'parcel_lookup' })));
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); });

describe('a proof for a browser known to be automated', () => {
  it('is refused before Cloudflare is asked, by the one thing that names it', () => {
    expect(automatedBrowser(request({ 'User-Agent': LINUX }), { screen: '1364x1024' })).toBe('linux_screen');
    expect(automatedBrowser(request(), { screen: '1920x1080', automated: true })).toBe('webdriver');
    expect(automatedBrowser(request({ 'Signature-Agent': '"https://agent.example"' }), {})).toBe('declared');
    expect(automatedBrowser(request({ 'cf-brapi-devtools': 'session' }), {})).toBe('declared');
    expect(automatedBrowser(request({ 'User-Agent': LINUX.replace('Chrome/', 'HeadlessChrome/') }), {})).toBe('declared');
  });

  it('is given to readers: another screen on Linux, that screen elsewhere, or nothing said', () => {
    expect(automatedBrowser(request({ 'User-Agent': LINUX }), { screen: '1920x1080' })).toBeNull();
    expect(automatedBrowser(request({ 'User-Agent': LINUX }), {})).toBeNull();
    for (const agent of [WINDOWS, 'Mozilla/5.0 (X11; Linux x86_64; rv:148.0) Gecko/20100101 Firefox/148.0',
      'Mozilla/5.0 (Linux; Android 16; Pixel Tablet) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
      'Mozilla/5.0 (X11; CrOS x86_64 16000.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36']) {
      expect(automatedBrowser(request({ 'User-Agent': agent }), { screen: '1364x1024' }), agent).toBeNull();
    }
    expect(automatedBrowser(request(), { automated: 'true', screen: { width: 1364 } })).toBeNull();
  });

  it('answers as any failed check does, counts the rule and keeps no screen', async () => {
    const before = await refusedBy('linux_screen');
    const response = await verify(request({ 'User-Agent': LINUX, 'Content-Type': 'application/json' }, {
      path: 'verification', body: { token: 'one-use-token', screen: '1364x1024' },
    }), { params: Promise.resolve({}) });
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: 'Please verify your browser and try again.' });
    expect(fetch).not.toHaveBeenCalled();
    expect(await refusedBy('linux_screen')).toBe(before + 1);
    expect(logged('lookup_verification')).toEqual([expect.objectContaining({
      outcome: 'automated', reason: 'linux_screen', system: 'linux', hinted_system: 'none', brand: 'none',
    })]);
    expect(lines.join('\n')).not.toContain('1364');
  });
});

describe('Muse\'s second try', () => {
  const service = () => new SupabaseServiceClient('https://database.example', 'test-service-key');
  const look = (made: NextRequest, number = NUMBER) => verifyLookupRequest(made, service(), new Uint8Array(), number);
  /** A lookup with a proof issued where it is made from, as a browser that passes the check has. */
  async function passing(headers: Record<string, string> = {}, options: Parameters<typeof request>[1] = {}) {
    const { proof } = await verifyLookupBrowser(request(headers, options), 'one-use-token');
    return request({ ...headers, 'X-Lookup-Proof': proof }, options);
  }
  const refused = { status: 403, headers: { 'X-Lookup-Verification': 'required' } };

  it('is refused for 5 minutes from elsewhere, though its browser passed the check', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const before = await refusedBy('second_try');
    const muse = 'lookup_proof_total{kind="lookup",proof="refused",client="muse"}';
    const counted = await series(muse);
    await expect(look(request({}, { ip: MUSE }))).rejects.toMatchObject(refused);
    vi.advanceTimersByTime(82_000);
    await expect(look(await passing())).rejects.toMatchObject(refused);
    // Written another way, it is the same number; and a refused second try starts no new 5 minutes.
    vi.advanceTimersByTime(200_000);
    await expect(look(await passing(), 'rr 471 035 825 ch')).rejects.toMatchObject(refused);
    vi.advanceTimersByTime(18_000);
    await expect(look(await passing())).resolves.toMatchObject({ proof: 'turnstile' });
    expect(await refusedBy('second_try')).toBe(before + 2);
    expect(await series(muse)).toBe(counted + 3);
    expect(logged('lookup_proof').map(({ reason }) => reason)).toEqual(['missing', 'second_try', 'second_try']);
    expect(lines.join('\n')).not.toMatch(/471035825|203\.0\.113/);
  });

  it('is only the same number, browser and country', async () => {
    await expect(look(request({}, { ip: '104.29.7.7' }))).rejects.toMatchObject(refused);
    await expect(look(await passing(), 'RR471035834CH')).resolves.toBeDefined();
    await expect(look(await passing({}, { country: 'CH' }))).resolves.toBeDefined();
    await expect(look(await passing({ 'User-Agent': WINDOWS.replace('159', '158') }))).resolves.toBeDefined();
    await expect(look(await passing({}, { ip: '104.28.7.7' }))).rejects.toMatchObject(refused);
  });

  it('never waits for a reader refused at home, on a phone or in another browser, nor one who passes on Muse\'s networks', async () => {
    const iPhone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1';
    const readers: [Record<string, string>, string][] = [[{}, HOME], [{ 'User-Agent': iPhone }, MUSE], [{ 'User-Agent': `${WINDOWS} Edg/159.0.0.0` }, MUSE],
      [{ 'User-Agent': 'PeekDeliveryTracker/1 okhttp/5.1.0 Android/16' }, MUSE]];
    for (const [headers, ip] of readers) {
      await expect(look(request(headers, { ip }))).rejects.toMatchObject(refused);
      await expect(look(await passing(headers, { ip: '198.51.100.20' }))).resolves.toBeDefined();
    }
    await expect(look(request({}, { ip: MUSE }))).rejects.toMatchObject(refused);
    await expect(look(await passing({}, { ip: MUSE }))).resolves.toBeDefined();
  });

  it('is told across the detection and the lookup, before either spends an allowance', async () => {
    const allowance = vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance');
    const body = { trackingNumber: 'FR0000000098', carrier: 'amazon-shipping' };
    const json = { 'Content-Type': 'application/json' };
    const post = async (handler: typeof lookup, headers: Record<string, string>, ip?: string) =>
      handler(request({ ...json, ...headers }, { ...ip ? { ip } : {}, body }), { params: Promise.resolve({}) });
    expect((await post(lookup, {}, MUSE)).status).toBe(403);
    const { proof } = await verifyLookupBrowser(request(), 'one-use-token');
    for (const handler of [lookup, detect]) {
      const response = await post(handler, { 'X-Lookup-Proof': proof });
      expect(response.status).toBe(403);
      expect(response.headers.get('X-Lookup-Verification')).toBe('required');
    }
    expect(allowance).not.toHaveBeenCalled();
  });

  it('keeps 10,000 refusals at most, the expired going first', () => {
    const now = Date.now();
    const kept = globalThis as { __museRefusedLookups?: Map<string, number> };
    kept.__museRefusedLookups = new Map(Array.from({ length: 10_000 }, (_, index) => [`old-${index}`, index < 10 ? now - 1 : now + 60_000]));
    noteMuseRefusal('secret', request({}, { ip: MUSE }), NUMBER, now);
    expect(kept.__museRefusedLookups.size).toBe(9_991);
    expect(museSecondTry('secret', request(), NUMBER, now)).toBe(true);
    kept.__museRefusedLookups = new Map(Array.from({ length: 10_000 }, (_, index) => [`live-${index}`, now + 60_000]));
    noteMuseRefusal('secret', request({}, { ip: MUSE }), NUMBER, now);
    expect(kept.__museRefusedLookups.size).toBe(10_000);
    expect(kept.__museRefusedLookups.has('live-0')).toBe(false);
  });
});

describe('what logs and counts say of a browser', () => {
  it('names the client by its headers and network', () => {
    expect(lookupClient(request({}, { ip: MUSE }))).toBe('muse');
    expect(lookupClient(request({ 'User-Agent': LINUX }, { ip: '104.29.0.9' }))).toBe('muse');
    expect(lookupClient(request({ 'User-Agent': LINUX }))).toBe('linux_chrome');
    expect(lookupClient(request())).toBe('other');
    expect(lookupClient(request({ 'User-Agent': 'Muse-PersonalAgent/0.3' }))).toBe('agent');
  });

  it('gives its system, the one its hints name and its brand, in fixed words', () => {
    const kind = (headers: Record<string, string>) => browserKind(request(headers));
    expect(kind({ 'Sec-CH-UA': '"Chromium";v="159", "Not?A_Brand";v="24"', 'Sec-CH-UA-Platform': '"Linux"' }))
      .toEqual({ system: 'windows', hinted_system: 'linux', brand: 'chromium' });
    expect(kind({ 'Sec-CH-UA': '"Google Chrome";v="159", "Chromium";v="159", "Not/A)Brand";v="99"', 'Sec-CH-UA-Platform': '"Windows"' }))
      .toEqual({ system: 'windows', hinted_system: 'windows', brand: 'chrome' });
    expect(kind({ 'Sec-CH-UA': '"Not;A=Brand";v="8", "Chromium";v="159", "Brave";v="159"' }).brand).toBe('other');
    expect(kind({ 'Sec-CH-UA': '"Microsoft Edge";v="159", "Chromium";v="159"' }).brand).toBe('edge');
    expect(kind({ 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X)' })).toEqual({ system: 'ios', hinted_system: 'none', brand: 'none' });
  });
});
