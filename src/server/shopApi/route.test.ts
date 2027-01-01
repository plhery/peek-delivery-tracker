import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keyHash, newKey } from './keys';

const database = vi.hoisted(() => ({ client: null as unknown }));
vi.mock('../runtime', async (original) => ({ ...await original<typeof import('../runtime')>(), serviceClient: () => database.client }));

import { ShopApiError } from './errors';
import { shopBody, shopJson, shopRoute } from './route';

const key = newKey('live');
const route = { params: Promise.resolve({}) };
let address = 0;
const call = (handler: Parameters<typeof shopRoute>[0], { authorization = `Bearer ${key.key}`, ...init }: { authorization?: string | null; method?: string; body?: string } = {}) =>
  shopRoute(handler)(new NextRequest('https://peek.example/v1/parcels', {
    ...init, headers: { 'cf-connecting-ip': `192.0.2.${address}`, ...(authorization ? { Authorization: authorization } : {}) },
  }), route as never);

/** A database that knows one key, of a shop of its own each time. */
function knows(customer: string) {
  const request = vi.fn(async (path: string, init?: RequestInit) => {
    if (init?.method === 'PATCH') return null;
    return path.includes(keyHash(key.key)) ? [{ id: 'k1', mode: 'live', customer_id: customer, last_used_at: null }] : [];
  });
  database.client = { request };
  return request;
}

describe('an address of the API', () => {
  beforeEach(() => { address += 1; vi.stubEnv('PEEK_SHOP_API', 'open'); vi.stubEnv('TRUST_PROXY_HEADERS', 'true'); knows(`c${address}`); });
  afterEach(() => vi.unstubAllEnvs());

  it('is not there where the API is off', async () => {
    vi.stubEnv('PEEK_SHOP_API', '');
    const handler = vi.fn();
    expect((await call(handler)).status).toBe(404);
    expect(handler).not.toHaveBeenCalled();
  });

  it('answers the shop whose key it came with, and no page', async () => {
    const answer = await call(async ({ customerId, mode }) => shopJson({ customerId, mode }));
    expect(await answer.json()).toEqual({ customerId: `c${address}`, mode: 'live' });
    expect(answer.headers.get('X-Request-ID')).toMatch(/^[0-9a-f]{32}$/);
    expect(answer.headers.get('Cache-Control')).toBe('no-store');
    expect([...answer.headers.keys()].filter((name) => name.startsWith('access-control'))).toEqual([]);
  });

  it('says what is wrong in words a shop can act on', async () => {
    const refused = async (...given: Parameters<typeof call>) => {
      const answer = await call(...given);
      return { status: answer.status, ...(await answer.json() as { error: { code: string; field?: string } }).error };
    };
    const never = async () => { throw new Error('a secret detail'); };
    expect(await refused(never, { authorization: null })).toMatchObject({ status: 401, code: 'no_key' });
    expect(await refused(never, { authorization: 'Bearer something' })).toMatchObject({ status: 401, code: 'wrong_key' });
    expect(await refused(never, { authorization: `Bearer ${newKey('live').key}` })).toMatchObject({ status: 401, code: 'wrong_key' });
    expect(await refused(async () => { throw new ShopApiError(422, 'invalid_number', 'No.', { field: 'number' }); })).toEqual({ status: 422, code: 'invalid_number', message: 'No.', field: 'number' });
    expect(await refused(async ({ request }) => shopJson(await shopBody(request)), { method: 'POST', body: '{"number":' })).toMatchObject({ status: 400, code: 'invalid_body' });
    expect(await refused(async ({ request }) => shopJson(await shopBody(request)), { method: 'POST', body: `"${'x'.repeat(600_000)}"` })).toMatchObject({ status: 413, code: 'too_large' });
  });

  it('keeps what broke to itself', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const answer = await call(async () => { throw new Error('a secret detail'); });
    expect(answer.status).toBe(500);
    expect(await answer.text()).not.toContain('secret');
    error.mockRestore();
  });

  it('bears ten calls a second from one shop, and few guesses at a key', async () => {
    const answers = await Promise.all(Array.from({ length: 11 }, () => call(async () => shopJson({}))));
    expect(answers.filter(({ status }) => status === 200)).toHaveLength(10);
    const over = answers.find(({ status }) => status === 429)!;
    expect(over.headers.get('Retry-After')).toBe('1');
    expect((await over.json() as { error: { code: string } }).error.code).toBe('too_fast');
    const guesses = [];
    for (let guess = 0; guess < 32; guess += 1) guesses.push((await call(async () => shopJson({}), { authorization: `Bearer ${newKey('live').key}` })).status);
    expect(new Set(guesses.slice(0, 30))).toEqual(new Set([401]));
    expect(guesses.at(-1)).toBe(429);
  });
});
