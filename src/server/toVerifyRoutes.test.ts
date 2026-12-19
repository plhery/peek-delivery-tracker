// A parcel an email added from a doubtful code (toVerify.ts): its reader's write keeps it and clears its mark, and its
// reader's deleting it is counted.
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DELETE as archive, PATCH as rename } from '../../app/api/packages/[id]/route';
import { PATCH as changeCarrier } from '../../app/api/packages/[id]/carrier/route';
import { PUT as markDelivered } from '../../app/api/packages/[id]/delivered/route';
import { POST as addFile } from '../../app/api/packages/[id]/files/route';
import { PATCH as changeAlerts } from '../../app/api/packages/[id]/notifications/route';
import { DELETE as deleteForever } from '../../app/api/packages/[id]/permanent/route';
import { POST as restore } from '../../app/api/packages/[id]/restore/route';
import { PUT as share } from '../../app/api/packages/[id]/share/route';
import { SupabaseAuthenticator } from './auth';
import * as metrics from './metrics';
import * as observability from './observability';
import { SupabaseServiceClient, SupabaseUserClient } from './supabase';

vi.mock('./background', () => ({ wakeSyncWorker: vi.fn() }));

// Synthetic identifiers only.
const userId = '6f000000-0000-4000-a000-000000000001';
const packageId = '6f000000-0000-4000-a000-000000000002';
const parcel = { id: packageId, tracking_number: '1234560891', carrier: 'dhl-express', tracking_url: null, dpd_postcode: null,
  archived_at: null, carrier_data: {} };

type Handler = (request: NextRequest, context: { params: Promise<{ id: string }> }) => Promise<Response>;

function call(handler: Handler, method: string, body?: object, path = '') {
  return handler(new NextRequest(`https://delivery.example/api/packages/${packageId}${path}`, {
    method,
    headers: { Authorization: 'Bearer synthetic-token', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  }), { params: Promise.resolve({ id: packageId }) });
}

function read(marked: boolean) {
  vi.spyOn(SupabaseUserClient.prototype, 'getPackage').mockResolvedValue(marked ? { ...parcel, to_verify: true } : parcel);
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'public-key');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-key');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({ id: userId, email: null, authenticatedAt: null, sessionId: null });
  vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: '6f000000-0000-4000-a000-000000000003' }, queued: true });
  vi.spyOn(SupabaseServiceClient.prototype, 'pendingSyncJobCount').mockResolvedValue(1);
  vi.spyOn(SupabaseUserClient.prototype, 'updatePackage').mockResolvedValue(undefined);
  vi.spyOn(SupabaseUserClient.prototype, 'archivePackage').mockResolvedValue(undefined);
  vi.spyOn(SupabaseUserClient.prototype, 'restorePackage').mockResolvedValue(undefined);
  vi.spyOn(SupabaseUserClient.prototype, 'setPackageDelivered').mockResolvedValue(undefined);
  vi.spyOn(SupabaseUserClient.prototype, 'changePackageCarrier').mockResolvedValue(true);
  vi.spyOn(SupabaseUserClient.prototype, 'deletePackage').mockResolvedValue(true);
  vi.spyOn(SupabaseUserClient.prototype, 'deletedParcelFacts').mockResolvedValue({ stage: 'pending', addedBy: 'email', addedByAssistant: null });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

it('clears the mark when its reader renames, mutes, picks a carrier for, archives or restores the parcel, or marks it delivered', async () => {
  read(true);
  const cleared = vi.spyOn(SupabaseServiceClient.prototype, 'clearToVerify').mockResolvedValue(true);
  expect((await call(rename, 'PATCH', { label: 'Boots' })).status).toBe(200);
  expect((await call(changeAlerts, 'PATCH', { muted: true }, '/notifications')).status).toBe(200);
  expect((await call(changeCarrier, 'PATCH', { carrier: 'unknown' }, '/carrier')).status).toBe(200);
  expect((await call(archive, 'DELETE')).status).toBe(200);
  expect((await call(restore, 'POST', undefined, '/restore')).status).toBe(200);
  expect((await call(markDelivered, 'PUT', undefined, '/delivered')).status).toBe(200);
  expect(cleared.mock.calls).toEqual(Array.from({ length: 6 }, () => [userId, packageId]));
});

it('clears the mark when its reader adds a file to the parcel or shares it, which keeps it from the upkeep too', async () => {
  read(true);
  const cleared = vi.spyOn(SupabaseServiceClient.prototype, 'clearToVerify').mockResolvedValue(true);
  vi.spyOn(SupabaseUserClient.prototype, 'addPackageFile').mockResolvedValue({
    id: '6f000000-0000-4000-a000-000000000004', name: 'Receipt.pdf', content_type: 'application/pdf', size: 27, created_at: '2026-12-01T08:00:00Z',
  });
  vi.spyOn(SupabaseUserClient.prototype, 'sharePackage').mockResolvedValue({
    id: 'g8Rn3yJe2SuX', showNumber: false, gift: false, createdAt: '2026-12-01T08:00:00+00:00', created: true,
  });
  const added = await addFile(new NextRequest(`https://delivery.example/api/packages/${packageId}/files`, {
    method: 'POST',
    headers: { Authorization: 'Bearer synthetic-token', 'Content-Type': 'application/pdf', 'X-File-Name': 'Receipt.pdf' },
    body: Buffer.from('%PDF-1.4\n% synthetic\n%%EOF\n', 'latin1'),
  }), { params: Promise.resolve({ id: packageId }) });
  expect(added.status).toBe(201);
  expect((await call(share, 'PUT', { showNumber: false }, '/share')).status).toBe(200);
  expect(cleared.mock.calls).toEqual([[userId, packageId], [userId, packageId]]);
});

it('asks nothing of a parcel without a mark, and keeps the reader\'s write when clearing fails', async () => {
  read(false);
  const cleared = vi.spyOn(SupabaseServiceClient.prototype, 'clearToVerify').mockResolvedValue(false);
  expect((await call(rename, 'PATCH', { label: 'Boots' })).status).toBe(200);
  expect(cleared).not.toHaveBeenCalled();
  read(true);
  cleared.mockRejectedValue(new Error('database down'));
  expect((await call(rename, 'PATCH', { label: 'Boots' })).status).toBe(200);
  expect(cleared).toHaveBeenCalledOnce();
});

it('counts a marked parcel its reader deletes, and no other', async () => {
  const counted = vi.spyOn(metrics, 'recordEmailDoubtfulParcel');
  read(false);
  expect((await call(deleteForever, 'DELETE', undefined, '/permanent')).status).toBe(200);
  expect(counted).not.toHaveBeenCalled();
  read(true);
  expect((await call(deleteForever, 'DELETE', undefined, '/permanent')).status).toBe(200);
  expect(counted).toHaveBeenCalledExactlyOnceWith('reader_deleted');
});

it('logs a parcel deleted within a day of its add, without its number, for the email checks', async () => {
  const logged = vi.spyOn(observability, 'logOperationalEvent');
  const deletedSoon = () => logged.mock.calls.filter(([event]) => event === 'parcel_deleted_soon').map(([, fields]) => fields);
  const added = (hoursAgo: number) => vi.spyOn(SupabaseUserClient.prototype, 'getPackage')
    .mockResolvedValue({ ...parcel, created_at: new Date(Date.now() - hoursAgo * 3_600_000).toISOString() });
  // The package shape getPackage reads has no current_stage nor added_by: they are read on their own, before the delete.
  const facts = vi.spyOn(SupabaseUserClient.prototype, 'deletedParcelFacts')
    .mockResolvedValue({ stage: 'in_transit', addedBy: 'assistant', addedByAssistant: 'chatgpt' });
  added(2);
  expect((await call(deleteForever, 'DELETE', undefined, '/permanent')).status).toBe(200);
  expect(deletedSoon()).toEqual([{
    user_id: userId, package_id: packageId, minutes: 120, carrier: 'dhl-express', stage: 'in_transit', added_by: 'assistant',
    added_by_assistant: 'chatgpt',
  }]);
  expect(facts).toHaveBeenCalledExactlyOnceWith(packageId);
  added(30);
  expect((await call(deleteForever, 'DELETE', undefined, '/permanent')).status).toBe(200);
  expect(deletedSoon()).toHaveLength(1);
  expect(facts).toHaveBeenCalledOnce();
  // A parcel added before added_by was kept says so as unknown, and only an assistant's add names its kind.
  facts.mockResolvedValueOnce({ stage: 'pending', addedBy: null, addedByAssistant: null });
  added(1);
  expect((await call(deleteForever, 'DELETE', undefined, '/permanent')).status).toBe(200);
  expect(deletedSoon()[1]).toEqual({ user_id: userId, package_id: packageId, minutes: 60, carrier: 'dhl-express', stage: 'pending', added_by: 'unknown' });
  expect(JSON.stringify(logged.mock.calls)).not.toContain(parcel.tracking_number);
});
