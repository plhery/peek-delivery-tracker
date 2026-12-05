import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../app/api/public/page-reads/route';
import { CARRIER_LINKS } from '../generated/carriers';
import { SupabaseServiceClient } from './supabase';

let address = 0;
const nextIp = () => `198.51.100.${++address % 250}`;
const send = (body: unknown, headers: Record<string, string> = {}) => POST(new NextRequest('https://delivery.example/api/public/page-reads', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-real-ip': nextIp(), ...headers },
  body: JSON.stringify(body),
}), { params: Promise.resolve({}) });
const english = CARRIER_LINKS.en[0]!.id;
// A carrier written in English alone has no German page to count.
const englishOnly = CARRIER_LINKS.en.find((link) => !CARRIER_LINKS.de.some((other) => other.id === link.id))!.id;

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe('counting the parts of a carrier page read', () => {
  it('records the page, its language and the parts, and answers without a body', async () => {
    const record = vi.spyOn(SupabaseServiceClient.prototype, 'recordCarrierPageReads').mockResolvedValue();
    const response = await send({ page: english, language: 'en', sections: [0, 1, 3] });
    expect(response.status).toBe(204);
    expect(await response.text()).toBe('');
    expect(record).toHaveBeenCalledExactlyOnceWith(english, 'en', [0, 1, 3]);
  });

  it.each([
    ['no page', { language: 'en', sections: [0] }],
    ['a page no carrier has', { page: 'no-such-carrier', language: 'en', sections: [0] }],
    ['a language the page is not written in', { page: englishOnly, language: 'de', sections: [0] }],
    ['a language no page is written in', { page: english, language: 'xx', sections: [0] }],
    ['no parts', { page: english, language: 'en', sections: [] }],
    ['a part twice', { page: english, language: 'en', sections: [0, 0] }],
    ['a part past the last', { page: english, language: 'en', sections: [31] }],
    ['a part that is not a count', { page: english, language: 'en', sections: [1.5] }],
  ])('refuses %s without writing', async (_name, body) => {
    const record = vi.spyOn(SupabaseServiceClient.prototype, 'recordCarrierPageReads');
    expect((await send(body)).status).toBe(400);
    expect(record).not.toHaveBeenCalled();
  });

  it('refuses a page on another site', async () => {
    const record = vi.spyOn(SupabaseServiceClient.prototype, 'recordCarrierPageReads');
    expect((await send({ page: english, language: 'en', sections: [0] }, { 'sec-fetch-site': 'cross-site' })).status).toBe(403);
    expect(record).not.toHaveBeenCalled();
  });

  it('limits a burst from one network', async () => {
    vi.spyOn(SupabaseServiceClient.prototype, 'recordCarrierPageReads').mockResolvedValue();
    const statuses = [];
    for (let attempt = 0; attempt < 21; attempt += 1) {
      statuses.push((await send({ page: english, language: 'en', sections: [0] }, { 'x-real-ip': '203.0.113.19' })).status);
    }
    expect(statuses).toEqual([...Array<number>(20).fill(204), 429]);
  });
});
