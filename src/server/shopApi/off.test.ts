import { globSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { SupabaseServiceClient } from '../supabase';
import type { TrackingSyncService } from '../trackingSync';
import { shopApiMode } from './settings';
import { startShopApi } from './worker';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
const routes = globSync(['app/v1/**/route.ts', 'app/api/developers/**/route.ts'], { cwd: process.cwd() }).sort();

type Handler = (request: Request, context: { params: Promise<Record<string, unknown>> }) => Promise<Response>;

describe('a server that leaves the API for shops off, as every one does unless told otherwise', () => {
  it('has none of its addresses, and reads nothing for them', async () => {
    vi.stubEnv('PEEK_SHOP_API', undefined);
    const fetched = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('asked something'));
    try {
      expect(shopApiMode()).toBe('off');
      expect(routes.length).toBeGreaterThan(10);
      for (const file of routes) {
        const route = await import(/* @vite-ignore */ resolve(file)) as Partial<Record<typeof METHODS[number], Handler>>;
        const methods = METHODS.filter((method) => route[method]);
        expect(methods, file).not.toEqual([]);
        for (const method of methods) {
          const body = method === 'GET' || method === 'DELETE' ? {} : { body: '{}' };
          const request = new Request('https://peek.example.test/v1/parcels', { method, headers: { authorization: 'Bearer peek_live_x', 'content-type': 'application/json' }, ...body });
          const answer = await route[method]!(request, { params: Promise.resolve({ id: 'pcl_1', path: ['parcels'] }) });
          expect(answer.status, `${method} ${file}`).toBe(404);
        }
      }
      expect(fetched).not.toHaveBeenCalled();
    } finally {
      fetched.mockRestore();
      vi.unstubAllEnvs();
    }
  });

  it('starts none of its work', () => {
    vi.stubEnv('PEEK_SHOP_API', undefined);
    startShopApi({} as SupabaseServiceClient, {} as TrackingSyncService);
    expect((globalThis as { __deliveryShopApi?: unknown }).__deliveryShopApi).toBeUndefined();
    vi.unstubAllEnvs();
  });
});
