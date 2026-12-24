import { NextRequest } from 'next/server';
import { afterEach, expect, it, vi } from 'vitest';
import * as background from './background';
import { SupabaseServiceClient } from './supabase';
import { GET, HEAD } from '../../app/health/route';
import { GET as live } from '../../app/health/live/route';
import { GET as scrape } from '../../app/api/metrics/route';
import { deliveryServiceReadiness } from './readiness';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });
function configure(age = 0) {
  vi.stubEnv('SUPABASE_URL', 'https://database.test');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test');
  vi.spyOn(background, 'backgroundState').mockReturnValue({ workerHeartbeat: Date.now() / 1000 - age, lastScheduledSync: null, nextScheduledSync: null, lastSummary: null, lastError: null, lastAutoArchived: 0 });
}
it('returns readiness only when the worker and database are available', async () => {
  configure();
  const probe = vi.spyOn(SupabaseServiceClient.prototype, 'probeReadiness').mockResolvedValue(true);
  expect(await deliveryServiceReadiness()).toBe('ready');
  probe.mockResolvedValue(false);
  expect(await deliveryServiceReadiness()).toBe('database');
  probe.mockRejectedValue(new Error('private connection details'));
  expect(await deliveryServiceReadiness()).toBe('database');
  const response = await GET(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) });
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ ok: false });
  const head = await HEAD(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) });
  expect(head.status).toBe(503);
  expect(await head.text()).toBe('');
});
it('rejects a stalled worker even when configuration is valid', async () => {
  configure(121);
  const probe = vi.spyOn(SupabaseServiceClient.prototype, 'probeReadiness');
  expect(await deliveryServiceReadiness()).toBe('worker');
  expect(probe).not.toHaveBeenCalled();
});
it('bounds the database probe and checks that PostgREST returned a row set', async () => {
  const client = new SupabaseServiceClient('https://database.test', 'test');
  const request = vi.spyOn(client, 'request').mockResolvedValue([]);
  expect(await client.probeReadiness()).toBe(true);
  expect(request).toHaveBeenCalledWith('/rest/v1/sync_jobs?select=id,check_in&limit=0', { timeoutMs: 2500 });
  request.mockResolvedValue(null);
  expect(await client.probeReadiness()).toBe(false);
});
it('fails readiness immediately during shutdown even with a fresh heartbeat, and says so', async () => {
  configure();
  vi.mocked(background.backgroundState).mockReturnValue({ ...background.backgroundState()!, draining: true });
  const probe = vi.spyOn(SupabaseServiceClient.prototype, 'probeReadiness');
  expect(await deliveryServiceReadiness()).toBe('draining');
  expect(probe).not.toHaveBeenCalled();
  const response = await GET(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) });
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ ok: false, draining: true });
  const head = await HEAD(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) });
  expect(head.status).toBe(503);
  expect(await head.text()).toBe('');
});
it('exposes process liveness separately from unavailable dependencies', async () => {
  const response = await live(new NextRequest('https://delivery.test/health/live'), { params: Promise.resolve({}) });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true, commit: null });
});
it('names the commit the image was built from, which the deploy waits for', async () => {
  vi.stubEnv('IMAGE_COMMIT', `${'A1'.repeat(20)}\n`);
  const response = await live(new NextRequest('https://delivery.test/health/live'), { params: Promise.resolve({}) });
  expect(await response.json()).toEqual({ ok: true, commit: 'a1'.repeat(20) });
  vi.stubEnv('IMAGE_COMMIT', 'not-a-commit');
  expect(await (await live(new NextRequest('https://delivery.test/health/live'), { params: Promise.resolve({}) })).json())
    .toEqual({ ok: true, commit: null });
});
it('logs a health check or a metrics scrape only when it fails', async () => {
  const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  configure();
  const probe = vi.spyOn(SupabaseServiceClient.prototype, 'probeReadiness').mockResolvedValue(true);
  vi.stubEnv('METRICS_TOKEN', 'synthetic-metrics-token');
  const authorized = { authorization: 'Bearer synthetic-metrics-token' };
  expect((await GET(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) })).status).toBe(200);
  expect((await live(new NextRequest('https://delivery.test/health/live'), { params: Promise.resolve({}) })).status).toBe(200);
  expect((await scrape(new NextRequest('https://delivery.test/api/metrics', { headers: authorized }), { params: Promise.resolve({}) })).status).toBe(200);
  const requests = () => [...output.mock.calls, ...errors.mock.calls].map(([line]) => JSON.parse(String(line)))
    .filter((line) => line.event === 'http_request');
  expect(requests()).toEqual([]);
  probe.mockResolvedValue(false);
  expect((await GET(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) })).status).toBe(503);
  expect((await scrape(new NextRequest('https://delivery.test/api/metrics'), { params: Promise.resolve({}) })).status).toBe(401);
  expect(requests()).toHaveLength(2);
  expect(requests()).toEqual(expect.arrayContaining([
    expect.objectContaining({ route: '/health', status: 503 }), expect.objectContaining({ route: '/api/metrics', status: 401 }),
  ]));
});
it('refuses a metrics token of the right length in other bytes', async () => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  configure();
  vi.stubEnv('METRICS_TOKEN', 'synthetic-metrics-token');
  const status = async (authorization: string) =>
    (await scrape(new NextRequest('https://delivery.test/api/metrics', { headers: { authorization } }), { params: Promise.resolve({}) })).status;
  expect(await status('Bearer synthetic-metrics-toké')).toBe(401);
  expect(await status('Bearer synthetic-metrics-tokén')).toBe(401);
  expect(await status('Bearer synthetic-metrics-token')).toBe(200);
});
it('logs a health check that fails while the server shuts down at info, and any other failure at error', async () => {
  const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  configure();
  vi.spyOn(SupabaseServiceClient.prototype, 'probeReadiness').mockResolvedValue(false);
  const lines = (calls: unknown[][]) => calls.map(([line]) => JSON.parse(String(line)))
    .filter((line) => line.event === 'http_request');
  expect((await GET(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) })).status).toBe(503);
  expect(lines(errors.mock.calls)).toEqual([expect.objectContaining({ level: 'error', route: '/health', status: 503 })]);
  vi.mocked(background.backgroundState).mockReturnValue({ ...background.backgroundState()!, draining: true });
  expect((await GET(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) })).status).toBe(503);
  expect((await HEAD(new NextRequest('https://delivery.test/health', { method: 'HEAD' }), { params: Promise.resolve({}) })).status).toBe(503);
  expect(lines(errors.mock.calls)).toHaveLength(1);
  expect(lines(output.mock.calls)).toEqual([
    expect.objectContaining({ level: 'info', method: 'GET', route: '/health', status: 503 }),
    expect.objectContaining({ level: 'info', method: 'HEAD', route: '/health', status: 503 }),
  ]);
});
it('waits for a new server’s first worker poll at info for 120 s, then fails readiness at error', async () => {
  const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  configure();
  vi.mocked(background.backgroundState).mockReturnValue({ ...background.backgroundState()!, workerHeartbeat: null });
  const probe = vi.spyOn(SupabaseServiceClient.prototype, 'probeReadiness');
  const uptime = vi.spyOn(process, 'uptime').mockReturnValue(15);
  expect(await deliveryServiceReadiness()).toBe('starting');
  const response = await GET(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) });
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ ok: false, starting: true });
  expect((await HEAD(new NextRequest('https://delivery.test/health', { method: 'HEAD' }), { params: Promise.resolve({}) })).status).toBe(503);
  uptime.mockReturnValue(121);
  expect(await deliveryServiceReadiness()).toBe('worker');
  expect((await GET(new NextRequest('https://delivery.test/health'), { params: Promise.resolve({}) })).status).toBe(503);
  expect(probe).not.toHaveBeenCalled();
  const lines = (calls: unknown[][]) => calls.map(([line]) => JSON.parse(String(line)))
    .filter((line) => line.event === 'http_request').map(({ level, method }) => ({ level, method }));
  expect(lines(output.mock.calls)).toEqual([{ level: 'info', method: 'GET' }, { level: 'info', method: 'HEAD' }]);
  expect(lines(errors.mock.calls)).toEqual([{ level: 'error', method: 'GET' }]);
});
