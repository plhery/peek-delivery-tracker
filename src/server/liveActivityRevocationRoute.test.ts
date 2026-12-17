import { NextRequest } from 'next/server';
import { expect, it, vi } from 'vitest';

const serviceClient = vi.hoisted(() => vi.fn());
vi.mock('./runtime', () => ({ serviceClient }));
vi.mock('./observability', async (original) => ({
  ...await original<typeof import('./observability')>(), captureOperationalError: vi.fn(), logOperationalEvent: vi.fn(),
}));
import { POST } from '../../app/api/live-activities/revoke/route';

function request(body: string) {
  return new NextRequest('https://delivery.test/api/live-activities/revoke', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  });
}

it.each([
  JSON.stringify({ installationId: '96000000-0000-0000-0000-000000000005', revocationToken: '11'.repeat(32) }),
  JSON.stringify({ revocationToken: 'bad' }),
  '',
])('tells an app from before that its Live Activity registration is gone, whatever it sends: %s', async (body) => {
  const response = await POST(request(body), { params: Promise.resolve({}) });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
  expect(serviceClient).not.toHaveBeenCalled();
});
