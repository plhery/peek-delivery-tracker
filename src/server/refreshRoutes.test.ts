import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, it, type MockInstance, vi } from 'vitest';
import { POST as refreshOne } from '../../app/api/packages/[id]/sync/route';
import { POST as refreshAll } from '../../app/api/sync/route';
import { SupabaseAuthenticator } from './auth';
import { SupabaseServiceClient, SupabaseUserClient } from './supabase';

vi.mock('./background', () => ({ wakeSyncWorker: vi.fn() }));

// Synthetic identifiers only.
const userId = '5e000000-0000-4000-a000-000000000011';
const jobId = '5e000000-0000-4000-a000-000000000019';
const now = new Date('2026-09-09T10:35:00Z');
// A carrier whose catalog spaces its checks 30 minutes apart, checked 3 minutes ago and 1 minute ago, a parcel never
// checked, one delivered and one out for delivery.
const parcels = [
  { id: '5e000000-0000-4000-a000-000000000012', carrier: 'usps', tracking_number: '9400100000000000000000', current_stage: 'in_transit',
    archived_at: null, last_synced_at: '2026-09-09T10:32:00Z', sync_status: 'ok' },
  { id: '5e000000-0000-4000-a000-000000000013', carrier: 'usps', tracking_number: '9400100000000000000001', current_stage: 'in_transit',
    archived_at: null, last_synced_at: '2026-09-09T10:34:00Z', sync_status: 'ok' },
  { id: '5e000000-0000-4000-a000-000000000014', carrier: 'dhl', tracking_number: '1234560891', current_stage: 'pending',
    archived_at: null, last_synced_at: null, sync_status: null },
  { id: '5e000000-0000-4000-a000-000000000015', carrier: 'dhl', tracking_number: '1234560892', current_stage: 'delivered',
    archived_at: null, last_synced_at: '2026-09-09T09:00:00Z', sync_status: 'ok' },
  { id: '5e000000-0000-4000-a000-000000000016', carrier: 'dhl', tracking_number: '1234560893', current_stage: 'out_for_delivery',
    archived_at: null, last_synced_at: '2026-09-09T10:30:00Z', sync_status: 'ok' },
];

function call(handler: typeof refreshOne, url: string, id = '') {
  return handler(new NextRequest(url, { method: 'POST', headers: { Authorization: 'Bearer synthetic-token' } }),
    { params: Promise.resolve({ id }) });
}

let enqueue: MockInstance<SupabaseServiceClient['enqueueSyncJob']>;
let refreshChecks: MockInstance<SupabaseServiceClient['refreshChecks']>;
let lastCheckDurations: MockInstance<SupabaseServiceClient['lastCheckDurations']>;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'public-key');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-key');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({ id: userId, email: null, authenticatedAt: null, sessionId: null });
  vi.spyOn(SupabaseUserClient.prototype, 'listActivePackages').mockResolvedValue(parcels);
  vi.spyOn(SupabaseUserClient.prototype, 'getPackage')
    .mockImplementation(async (id) => parcels.find((parcel) => parcel.id === id) ?? null);
  enqueue = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: jobId }, queued: true });
  vi.spyOn(SupabaseServiceClient.prototype, 'pendingSyncJobCount').mockResolvedValue(0);
  refreshChecks = vi.spyOn(SupabaseServiceClient.prototype, 'refreshChecks').mockResolvedValue(new Map());
  lastCheckDurations = vi.spyOn(SupabaseServiceClient.prototype, 'lastCheckDurations').mockResolvedValue(new Map());
});

/** `count` refreshes by hand that checked the parcel, a minute apart, the newest `newest` minutes before now. */
function checkedByHand(count: number, newest: number): number[] {
  return Array.from({ length: count }, (_, index) => now.getTime() - (newest + index) * 60_000);
}
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllEnvs(); });

it('refreshing the list queues every parcel whose last check is 2 minutes old, whatever its carrier', async () => {
  const response = await call(refreshAll, 'https://delivery.example/api/sync');
  expect(response.status).toBe(202);
  expect(await response.json()).toEqual({
    queued: true, pending: 0, jobIds: [jobId], held: [{ packageId: parcels[1].id, until: '2026-09-09T10:36:00.000Z', reason: 'recent' }],
  });
  expect(refreshChecks).toHaveBeenCalledExactlyOnceWith([4, 2, 0, 1, 3].map((index) => parcels[index].id), now);
  // In the order they take turns: out for delivery, the others on their way, the longest unchecked first, delivered last.
  expect(enqueue.mock.calls.map(([job]) => job.packageId)).toEqual([parcels[4].id, parcels[2].id, parcels[0].id, parcels[3].id]);
  expect(enqueue).toHaveBeenCalledWith({ userId, packageId: parcels[4].id, reason: 'refresh', list: true });
});

it('refreshing the list checks the parcels on their way whose last check was short before a slow one', async () => {
  // The delivered parcel stays last and the one out for delivery first, however long theirs took.
  lastCheckDurations.mockResolvedValue(new Map([[parcels[0].id, 400], [parcels[2].id, 24_000], [parcels[3].id, 100], [parcels[4].id, 30_000]]));
  await call(refreshAll, 'https://delivery.example/api/sync');
  expect(lastCheckDurations).toHaveBeenCalledExactlyOnceWith(parcels.map((parcel) => parcel.id), now);
  expect(enqueue.mock.calls.map(([job]) => job.packageId)).toEqual([parcels[4].id, parcels[0].id, parcels[2].id, parcels[3].id]);
});

it('refreshing a parcel checked in the last 2 minutes queues nothing', async () => {
  const recent = await call(refreshOne, `https://delivery.example/api/packages/${parcels[1].id}/sync`, parcels[1].id);
  expect(recent.status).toBe(202);
  expect(await recent.json()).toEqual({
    queued: false, pending: 0, jobIds: [], held: [{ packageId: parcels[1].id, until: '2026-09-09T10:36:00.000Z', reason: 'recent' }],
  });
  expect(enqueue).not.toHaveBeenCalled();

  const due = await call(refreshOne, `https://delivery.example/api/packages/${parcels[0].id}/sync`, parcels[0].id);
  expect(await due.json()).toEqual({ queued: true, pending: 0, jobIds: [jobId] });
  expect(enqueue).toHaveBeenCalledExactlyOnceWith({ userId, packageId: parcels[0].id, reason: 'refresh' });
});

it('spaces a parcel\'s refreshes an hour apart once they checked it 30 times in a day, and says until when', async () => {
  // 30 refreshes checked the USPS parcel last checked 3 minutes ago, the newest 3 minutes ago: it waits for 11:32.
  refreshChecks.mockResolvedValue(new Map([[parcels[0].id, checkedByHand(30, 3)]]));
  const held = await call(refreshOne, `https://delivery.example/api/packages/${parcels[0].id}/sync`, parcels[0].id);
  expect(await held.json()).toEqual({
    queued: false, pending: 0, jobIds: [], held: [{ packageId: parcels[0].id, until: '2026-09-09T11:32:00.000Z', reason: 'daily' }],
  });
  expect(enqueue).not.toHaveBeenCalled();

  // 29 of them leave it to the 2 minutes; the delivered one, last checked over an hour ago, is checked after 30 too.
  refreshChecks.mockResolvedValue(new Map([[parcels[0].id, checkedByHand(29, 3)], [parcels[3].id, checkedByHand(40, 90)]]));
  const list = await call(refreshAll, 'https://delivery.example/api/sync');
  expect(await list.json()).toMatchObject({ held: [{ packageId: parcels[1].id, reason: 'recent' }] });
  expect(enqueue.mock.calls.map(([job]) => job.packageId)).toEqual([parcels[4].id, parcels[2].id, parcels[0].id, parcels[3].id]);
});
