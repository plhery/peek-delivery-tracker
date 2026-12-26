import { readFileSync } from 'node:fs';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../app/api/public/opening-times/route';
import { OPENING_WINDOW } from '../lib/openingTimesConfig';
import * as openings from './openingTimes';
import { SupabaseServiceClient } from './supabase';

let address = 0;
const send = (body: unknown, headers: Record<string, string> = {}) => POST(new NextRequest('https://delivery.example/api/public/opening-times', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-real-ip': `198.51.100.${++address % 250}`, ...headers },
  body: JSON.stringify(body),
}), { params: Promise.resolve({}) });
const opening = { page: 'parcel', device: 'phone', visit: 'first', answered: 1, shown: 2, works: 9 };

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('counting how long a page took to open', () => {
  it('adds one to three counts of the day, and answers without a body', async () => {
    vi.spyOn(openings, 'countsOpenings').mockReturnValue(true);
    const request = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', request);
    const response = await send(opening);
    expect(response.status).toBe(204);
    expect(await response.text()).toBe('');
    expect(request).toHaveBeenCalledOnce();
    expect(String(request.mock.calls[0]![0])).toBe('https://database.example/rest/v1/rpc/record_opening_times');
    expect(JSON.parse(String(request.mock.calls[0]![1]!.body))).toEqual({ p_page: 'parcel', p_device: 'phone', p_visit: 'first', p_answered: 1, p_shown: 2, p_works: 9 });
  });

  it('counts nothing outside the time openings are measured', async () => {
    vi.spyOn(openings, 'countsOpenings').mockReturnValue(false);
    const record = vi.spyOn(SupabaseServiceClient.prototype, 'recordOpeningTimes');
    expect((await send(opening)).status).toBe(204);
    expect(record).not.toHaveBeenCalled();
  });

  it.each([
    ['another page', { page: 'settings' }], ['another device', { device: 'watch' }], ['another visit', { visit: 'third' }],
    ['no time', { works: undefined }], ['a time in seconds', { shown: 1.2 }], ['a range past the last', { shown: 10 }],
    ['a server that never answered', { answered: 9 }],
  ])('refuses %s without writing', async (_name, change) => {
    vi.spyOn(openings, 'countsOpenings').mockReturnValue(true);
    const record = vi.spyOn(SupabaseServiceClient.prototype, 'recordOpeningTimes');
    expect((await send({ ...opening, ...change })).status).toBe(400);
    expect(record).not.toHaveBeenCalled();
  });

  it('refuses a page on another site, and limits a burst from one network', async () => {
    vi.spyOn(openings, 'countsOpenings').mockReturnValue(true);
    vi.spyOn(SupabaseServiceClient.prototype, 'recordOpeningTimes').mockResolvedValue();
    expect((await send(opening, { 'sec-fetch-site': 'cross-site' })).status).toBe(403);
    const statuses = [];
    for (let attempt = 0; attempt < 21; attempt += 1) statuses.push((await send(opening, { 'x-real-ip': '203.0.113.23' })).status);
    expect(statuses).toEqual([...Array<number>(20).fill(204), 429]);
  });
});

describe('the time openings are measured', () => {
  const window = { from: '2031-03-01T00:00:00Z', to: '2031-03-29T00:00:00Z' };

  it('is a window with two ends, and never without one', () => {
    const at = (day: string) => openings.countsOpenings(Date.parse(day), window);
    expect([at('2031-02-28T23:59:59Z'), at('2031-03-01T00:00:00Z'), at('2031-03-28T23:59:59Z'), at('2031-03-29T00:00:00Z')]).toEqual([false, true, true, false]);
    expect(openings.countsOpenings(Date.parse('2031-03-10T00:00:00Z'), null)).toBe(false);
  });

  it('is what the privacy notice says: it tells of the measure exactly while a window is set', () => {
    for (const notice of ['PRIVACY.md', 'public/privacy.html']) {
      expect(/measures\s+how\s+fast/.test(readFileSync(notice, 'utf8')), notice).toBe(OPENING_WINDOW !== null);
    }
  });
});
