import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../app/api/public/email-follows/route';
import { SupabaseServiceClient } from './supabase';

let address = 0;
const nextIp = () => `198.51.100.${++address % 250}`;
const send = (headers: Record<string, string> = {}, body?: string, query = '') => POST(new NextRequest(`https://delivery.example/api/public/email-follows${query}`, {
  method: 'POST',
  headers: { 'x-real-ip': nextIp(), ...headers },
  body,
}), { params: Promise.resolve({}) });

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe('counting a delivery email link followed', () => {
  it('adds one follow and answers without a body', async () => {
    const record = vi.spyOn(SupabaseServiceClient.prototype, 'recordEmailFollow').mockResolvedValue();
    const response = await send();
    expect(response.status).toBe(204);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.text()).toBe('');
    expect(record).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('asks the database to add one, with nothing else', async () => {
    const request = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }));
    expect((await send()).status).toBe(204);
    expect(request).toHaveBeenCalledOnce();
    const [url, init] = request.mock.calls[0]!;
    expect(String(url)).toBe('https://database.example/rest/v1/rpc/record_email_follow');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe('{}');
  });

  it('counts the reminder of a last day to collect apart too', async () => {
    const request = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }));
    expect((await send({}, undefined, '?last_day=1')).status).toBe(204);
    expect(request.mock.calls[0]![1]?.body).toBe('{"p_last_day":true}');
  });

  it('refuses a page on another site', async () => {
    const record = vi.spyOn(SupabaseServiceClient.prototype, 'recordEmailFollow');
    expect((await send({ 'sec-fetch-site': 'cross-site' })).status).toBe(403);
    expect(record).not.toHaveBeenCalled();
  });

  it('refuses a form another site could send', async () => {
    const record = vi.spyOn(SupabaseServiceClient.prototype, 'recordEmailFollow');
    expect((await send({ 'content-type': 'application/x-www-form-urlencoded' }, 'a=1')).status).toBe(415);
    expect(record).not.toHaveBeenCalled();
  });

  it('limits a burst from one network', async () => {
    vi.spyOn(SupabaseServiceClient.prototype, 'recordEmailFollow').mockResolvedValue();
    const statuses = [];
    for (let attempt = 0; attempt < 11; attempt += 1) statuses.push((await send({ 'x-real-ip': '203.0.113.29' })).status);
    expect(statuses).toEqual([...Array<number>(10).fill(204), 429]);
  });
});
