import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET, POST } from '../../app/api/packages/route';
import { forgetAppNotices } from './appNotices';
import { SupabaseAuthenticator } from './auth';
import * as observability from './observability';
import { SupabaseClient, SupabaseError, SupabaseServiceClient, SupabaseUserClient } from './supabase';
import { deliveryToday } from './trackingSync';

// Synthetic identifiers only.
const userId = '55000000-0000-4000-a000-000000000001';
const parcel = { id: '55000000-0000-4000-a000-000000000002', tracking_number: 'TEST1234', carrier: 'swiss-post', carrier_data: {}, events: [] };

function list(query = '', headers: Record<string, string> = {}) {
  return GET(new NextRequest(`https://delivery.example/api/packages${query}`, {
    headers: { Authorization: 'Bearer list-test', ...headers },
  }), { params: Promise.resolve({}) });
}

function add() {
  return POST(new NextRequest('https://delivery.example/api/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer add-test' },
    body: JSON.stringify({ trackingNumber: parcel.tracking_number, carrier: 'swiss-post' }),
  }), { params: Promise.resolve({}) });
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'test-public');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({ id: userId, email: null, authenticatedAt: null, sessionId: null });
  vi.spyOn(SupabaseServiceClient.prototype, 'markAddedBy').mockResolvedValue(undefined);
  // The account's apps were open a moment ago: the read brings no check forward.
  vi.spyOn(SupabaseServiceClient.prototype, 'accountOpenedAt').mockResolvedValue(new Date());
  vi.spyOn(SupabaseServiceClient.prototype, 'readerChecksUnderWay').mockResolvedValue([]);
  // A number added is new to the account.
  vi.spyOn(SupabaseUserClient.prototype, 'followsNumber').mockResolvedValue(false);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

it('records that the account read its parcels, which keeps them on the full schedule', async () => {
  const read = vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([parcel]);
  const recorded = vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  const response = await list('?includeArchived=true');
  expect(response.status).toBe(200);
  expect((await response.json()).packages).toMatchObject([{ id: parcel.id }]);
  expect(read).toHaveBeenCalledExactlyOnceWith(true);
  expect(recorded).toHaveBeenCalledOnce();
});

it('gives an app that shows notices the one aimed at it, beside the parcels, and a browser none', async () => {
  vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([parcel]);
  vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  const texts = [{ language: 'en', text: 'Parcels open again in the next update.' }, { language: 'fr', text: 'Les colis s’ouvrent à nouveau dans la prochaine mise à jour.' }];
  const notices = vi.spyOn(SupabaseServiceClient.prototype, 'appNotices').mockResolvedValue([{
    id: '55000000-0000-4000-a000-0000000000aa', texts, button: 'website', websitePath: '/', platforms: ['iphone', 'ipad'],
    versions: ['1.1.20'], minBuild: 7272, maxBuild: 7272, startsAt: Date.now() - 60_000, endsAt: Date.now() + 60_000,
  }]);
  try {
    expect(await (await list()).json()).not.toHaveProperty('notice');
    expect(notices).not.toHaveBeenCalled();
    const answer = await (await list('', { 'X-Peek-App': 'iphone 1.1.20 7272' })).json();
    expect(answer.packages).toMatchObject([{ id: parcel.id }]);
    expect(answer.notice).toEqual({ id: '55000000-0000-4000-a000-0000000000aa', texts, button: 'website', url: 'https://delivery.example/' });
    expect(await (await list('', { 'X-Peek-App': 'mac 1.1.20 7272' })).json()).not.toHaveProperty('notice');
    expect(notices).toHaveBeenCalledOnce();
  } finally {
    forgetAppNotices();
  }
});

it('still lists the parcels when the notices cannot be read', async () => {
  vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([parcel]);
  vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  vi.spyOn(SupabaseServiceClient.prototype, 'appNotices').mockRejectedValue(new SupabaseError('down'));
  vi.spyOn(observability, 'logOperationalEvent').mockImplementation(() => undefined);
  try {
    const response = await list('', { 'X-Peek-App': 'android 1.4.0 104' });
    expect(response.status).toBe(200);
    const answer = await response.json();
    expect(answer.packages).toMatchObject([{ id: parcel.id }]);
    expect(answer).not.toHaveProperty('notice');
  } finally {
    forgetAppNotices();
  }
});

it('does not record a read from an app or page out of sight', async () => {
  vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([parcel]);
  const recorded = vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  const response = await list('?includeArchived=true&hidden=true');
  expect(response.status).toBe(200);
  expect((await response.json()).packages).toMatchObject([{ id: parcel.id }]);
  expect(recorded).not.toHaveBeenCalled();
});

describe('sent back the last answer’s tag', () => {
  const kept = (tag: string, query = '') => list(query, { 'If-None-Match': tag });
  let recorded: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockImplementation(async () => [{ ...parcel }]);
    recorded = vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  });

  it('answers 304 without a body while nothing changed, and still records the look', async () => {
    const first = await list();
    const tag = first.headers.get('etag')!;
    expect(tag).toMatch(/^W\/"[\w-]{22}"$/);
    expect(first.headers.get('content-type')).toBe('application/json');
    expect(first.headers.get('cache-control')).toBe('no-store');
    // Weak or not, alone or among others.
    for (const sent of [tag, tag.slice(2), `"another", ${tag}`]) {
      const answer = await kept(sent);
      expect(answer.status).toBe(304);
      expect(await answer.text()).toBe('');
      expect(answer.headers.get('etag')).toBe(tag);
      expect(answer.headers.get('cache-control')).toBe('no-store');
    }
    expect(recorded).toHaveBeenCalledTimes(4);
    // The same answer to a read out of sight has the same tag.
    expect((await kept(tag, '?hidden=true')).status).toBe(304);
  });

  it('answers whole once a parcel, a check or a notice changed', async () => {
    const tag = (await list()).headers.get('etag')!;
    expect((await kept('"another"')).status).toBe(200);
    vi.spyOn(SupabaseServiceClient.prototype, 'readerChecksUnderWay').mockResolvedValueOnce([
      { packageId: parcel.id, jobId: '55000000-0000-4000-a000-0000000000b2', reason: 'opened', since: new Date().toISOString(), queued: true },
    ]);
    const checked = await kept(tag);
    expect(checked.status).toBe(200);
    expect((await checked.json()).checking).toHaveLength(1);
    vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([{ ...parcel, custom_name: 'Shoes' }]);
    const renamed = await kept(tag);
    expect(renamed.status).toBe(200);
    expect(renamed.headers.get('etag')).not.toBe(tag);
    expect((await renamed.json()).packages).toMatchObject([{ id: parcel.id, custom_name: 'Shoes' }]);
  });

  it('gives a failure no tag', async () => {
    vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockRejectedValue(new SupabaseError('down'));
    const answer = await kept('*');
    expect(answer.status).toBeGreaterThanOrEqual(500);
    expect(answer.headers.has('etag')).toBe(false);
  });
});

describe('opened after a while away', () => {
  const open = (id: string, values: Record<string, unknown> = {}) => ({ id, user_id: userId, one_off: false, carrier: 'la-poste',
    tracking_number: 'TEST1234', created_at: new Date(Date.now() - 86_400_000).toISOString(), last_synced_at: new Date(Date.now() - 3_600_000).toISOString(),
    sync_status: 'ok', archived_at: null, current_stage: 'in_transit', expected_delivery: null, carrier_data: {}, ...values });
  const expectedId = '55000000-0000-4000-a000-000000000003';
  const jobId = '55000000-0000-4000-a000-0000000000b1';

  beforeEach(() => {
    vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([parcel]);
    vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  });

  it('gets the parcels expected today checked first, and says which checks to follow', async () => {
    const before = vi.spyOn(SupabaseServiceClient.prototype, 'accountOpenedAt').mockResolvedValue(new Date(Date.now() - 3_600_000));
    const listed = vi.spyOn(SupabaseServiceClient.prototype, 'listOpenAccountPackages')
      .mockResolvedValue([open(parcel.id), open(expectedId, { expected_delivery: deliveryToday(open(expectedId), new Date()) })]);
    const requestedAt = new Date().toISOString();
    const queued = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob')
      .mockResolvedValue({ row: { id: jobId, reason: 'opened', state: 'queued', requested_at: requestedAt }, queued: true });
    vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([parcel, { ...parcel, id: expectedId }]);
    const answer = await (await list()).json();
    expect(before).toHaveBeenCalledExactlyOnceWith(userId);
    expect(listed).toHaveBeenCalledExactlyOnceWith(userId);
    expect(queued).toHaveBeenCalledExactlyOnceWith({ userId, packageId: expectedId, reason: 'opened' });
    expect(answer.checking).toEqual([{ packageId: expectedId, jobId }]);
    expect(answer.packages.map((row: { id: string; checking_since?: string; checking_reason?: string }) =>
      [row.id, row.checking_since, row.checking_reason])).toEqual([[parcel.id, undefined, undefined], [expectedId, requestedAt, 'opened']]);
  });

  it('reports the checks an earlier opening queued on a read out of sight, without starting any', async () => {
    const requestedAt = new Date(Date.now() - 20_000).toISOString();
    const underWay = vi.spyOn(SupabaseServiceClient.prototype, 'readerChecksUnderWay')
      .mockResolvedValue([{ packageId: parcel.id, jobId, since: requestedAt, reason: 'opened' }]);
    const before = vi.spyOn(SupabaseServiceClient.prototype, 'accountOpenedAt').mockClear();
    const queued = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockClear();
    const answer = await (await list('?hidden=true')).json();
    expect(underWay).toHaveBeenCalledWith(userId, expect.any(Date));
    expect(Date.now() - underWay.mock.calls[0]![1].getTime()).toBeGreaterThanOrEqual(600_000);
    expect(answer.checking).toEqual([{ packageId: parcel.id, jobId }]);
    expect(answer.packages[0]).toMatchObject({ checking_since: requestedAt, checking_reason: 'opened' });
    expect(answer.packages[0]).not.toHaveProperty('checking_queued');
    underWay.mockResolvedValue([{ packageId: parcel.id, jobId, since: requestedAt, reason: 'opened', queued: true }]);
    expect((await (await list('?hidden=true')).json()).packages[0].checking_queued).toBe(true);
    expect(before).not.toHaveBeenCalled();
    expect(queued).not.toHaveBeenCalled();
  });

  it('marks the parcel a refresh is checking, from when its check started', async () => {
    const startedAt = new Date(Date.now() - 3_000).toISOString();
    vi.spyOn(SupabaseServiceClient.prototype, 'readerChecksUnderWay')
      .mockResolvedValue([{ packageId: parcel.id, jobId, since: startedAt, reason: 'refresh' }]);
    const answer = await (await list('?hidden=true')).json();
    expect(answer.checking).toEqual([{ packageId: parcel.id, jobId }]);
    expect(answer.packages[0]).toMatchObject({ checking_since: startedAt, checking_reason: 'refresh' });
  });

  it('brings no check forward while the apps were on screen, nor for a read out of sight', async () => {
    const listed = vi.spyOn(SupabaseServiceClient.prototype, 'listOpenAccountPackages').mockResolvedValue([]);
    expect(await (await list()).json()).not.toHaveProperty('checking');
    const before = vi.spyOn(SupabaseServiceClient.prototype, 'accountOpenedAt').mockClear().mockResolvedValue(null);
    expect(await (await list('?hidden=true')).json()).not.toHaveProperty('checking');
    expect(before).not.toHaveBeenCalled();
    expect(listed).not.toHaveBeenCalled();
  });

  it('still lists the parcels when the checks cannot be queued', async () => {
    vi.spyOn(SupabaseServiceClient.prototype, 'accountOpenedAt').mockResolvedValue(null);
    const failure = new SupabaseError('down');
    vi.spyOn(SupabaseServiceClient.prototype, 'listOpenAccountPackages').mockRejectedValue(failure);
    const report = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    const response = await list();
    expect(response.status).toBe(200);
    expect(await response.json()).not.toHaveProperty('checking');
    expect(report).toHaveBeenCalledExactlyOnceWith(failure, { component: 'packages', operation: 'queue_opening_checks' });
  });

  it('still lists the parcels when the checks under way cannot be read', async () => {
    const failure = new SupabaseError('down');
    vi.spyOn(SupabaseServiceClient.prototype, 'readerChecksUnderWay').mockRejectedValue(failure);
    const report = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    const answer = await (await list('?hidden=true')).json();
    expect(answer).not.toHaveProperty('checking');
    expect(answer.packages[0]).not.toHaveProperty('checking_since');
    expect(report).toHaveBeenCalledExactlyOnceWith(failure, { component: 'packages', operation: 'read_opening_checks' });
  });
});

it('still lists the parcels when the read cannot be recorded', async () => {
  vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([parcel]);
  const failure = new SupabaseError('function unavailable');
  vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockRejectedValue(failure);
  const report = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
  const response = await list();
  expect(response.status).toBe(200);
  expect((await response.json()).packages).toHaveLength(1);
  expect(report).toHaveBeenCalledExactlyOnceWith(failure, { component: 'packages', operation: 'record_account_opened' });
});

it('serves the carrier\'s scans without "Tracking added" once they reach back to it, nor any source', async () => {
  const event = { package_id: parcel.id, location: null, point: null };
  vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([{ ...parcel, carrier: 'swiss-post', tracking_events: [
    { ...event, id: 'added', stage: 'pending', description: 'Tracking added', occurred_at: '2026-10-02T08:00:00+00:00', provider_event_id: 'app:pending' },
    { ...event, id: 'delivered', stage: 'delivered', description: 'Delivered', occurred_at: '2026-10-01T15:00:00+00:00', provider_event_id: 'swiss-post:a' },
  ] }]);
  vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  const [served] = (await (await list()).json()).packages;
  expect(served.tracking_events).toEqual([expect.objectContaining({ id: 'delivered', place: null })]);
  expect(JSON.stringify(served)).not.toContain('provider_event_id');
});

it('heads a parcel in the account\'s country for the town its own deliveries usually reach, from the list itself', async () => {
  const row = (id: string, scans: [stage: string, at: string, location: string][]) => ({
    ...parcel, id, carrier: 'la-poste', tracking_events: scans.map(([stage, occurred_at, location], index) => ({
      id: `${id}-${index}`, package_id: id, stage, description: stage, location, occurred_at, point: null })) });
  const delivered = (id: string, day: string, town: string) => row(id, [['out_for_delivery', `${day}T07:00:00Z`, town], ['delivered', `${day}T11:00:00Z`, town]]);
  vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([
    delivered('d1', '2026-11-02', 'Lyon, FR'), delivered('d2', '2026-11-09', 'Villeurbanne, FR'),
    row('open', [['accepted', '2026-11-20T08:00:00Z', 'Hong Kong, HK'], ['in_transit', '2026-11-21T08:00:00Z', 'Paris, FR']]),
  ]);
  vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  const delivery = vi.spyOn(SupabaseUserClient.prototype, 'listDeliveredPackages');
  const packages = (await (await list('?includeArchived=true')).json()).packages as Array<{ id: string; usual_place?: unknown }>;
  expect(packages.find(({ id }) => id === 'open')?.usual_place).toMatchObject({ name: 'Villeurbanne', country: 'FR', precision: 'city' });
  expect(packages.filter(({ usual_place }) => usual_place)).toHaveLength(1);
  expect(delivery).not.toHaveBeenCalled();
});

it('suggests the phone digits for a JT number nobody knew only to the apps that ask for them', async () => {
  // J&T China shows its JT numbers only with the last 4 digits of the recipient's or sender's phone.
  // Every parcel holds Peek's own "Tracking added" row, which is no carrier's answer.
  const added = { id: 'e0', stage: 'pending', description: 'Tracking added', occurred_at: '2026-11-23T07:59:00Z', provider_event_id: 'app:pending' };
  const unknown = { ...parcel, tracking_number: 'JT0805136742918', carrier: 'unknown', current_stage: 'pending',
    last_synced_at: '2026-11-23T08:00:00Z', tracking_events: [added] };
  vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([unknown, { ...unknown, id: 'unchecked', last_synced_at: null }]);
  vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  const suggested = async (headers: Record<string, string>) => ((await (await list('', headers)).json()).packages as Array<{
    carrier_data: { routing?: { input_suggested?: unknown } } }>).map((row) => row.carrier_data.routing?.input_suggested ?? null);
  expect(await suggested({ 'X-Peek-Inputs': 'phoneDigits' })).toEqual([{ carrier: 'j-and-t-cn', field: 'phoneDigits' }, null]);
  // An app from before the input would reject the parcel.
  expect(await suggested({})).toEqual([null, null]);
});

it('gives an app that asks it the question about who delivers a parcel nobody knew', async () => {
  // Fourteen digits, which a dozen carriers use and none owns.
  const unknown = { ...parcel, tracking_number: '48210937562814', carrier: 'unknown', current_stage: 'pending', last_synced_at: '2026-11-23T08:00:00Z', tracking_events: [] };
  vi.spyOn(SupabaseUserClient.prototype, 'listPackages').mockResolvedValue([unknown, { ...unknown, id: 'unchecked', last_synced_at: null }]);
  vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  const asked = async (headers: Record<string, string>) => ((await (await list('', headers)).json()).packages as Array<{
    carrier_data: { routing?: { carrier_question?: { kind: string } } } }>).map((row) => row.carrier_data.routing?.carrier_question?.kind ?? null);
  expect(await asked({ 'X-Peek-Inputs': 'phoneDigits, carrierQuestion' })).toEqual(['several', null]);
  expect(await asked({ 'X-Peek-Inputs': 'phoneDigits' })).toEqual([null, null]);
});

it('answers 409 in the words the clients know when the account holds all the open parcels it can', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage').mockRejectedValue(new SupabaseError('Parcel limit reached', 400, 'P0001'));
  const response = await add();
  expect(response.status).toBe(409);
  expect(await response.json()).toEqual({ error: 'Your delivery box has reached its parcel limit' });
});

it('answers 409 with the parcel for a number the account follows already, at no cost to its allowance, used up or not', async () => {
  const claim = vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: false, scope: 'account', overallUsed: 30 });
  const create = vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage')
    .mockRejectedValue(new SupabaseError('Supabase POST request failed (409)', 409, '23505'));
  const follows = vi.spyOn(SupabaseUserClient.prototype, 'followsNumber').mockResolvedValue(true);
  vi.spyOn(SupabaseUserClient.prototype, 'getPackageByTrackingNumber').mockResolvedValue(parcel);
  const again = await add();
  expect(again.status).toBe(409);
  expect(await again.json()).toEqual({ error: 'This tracking number is already in your delivery box', packageId: parcel.id });
  expect(follows).toHaveBeenCalledWith(parcel.tracking_number);
  expect(claim).not.toHaveBeenCalled();
  // A new number still needs the allowance, and is not added without it.
  create.mockClear();
  follows.mockResolvedValue(false);
  expect((await add()).status).toBe(429);
  expect(claim).toHaveBeenCalledOnce();
  expect(create).not.toHaveBeenCalled();
});

it('keeps a parcel an email added in doubt once its owner adds the same number', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage').mockRejectedValue(new SupabaseError('Supabase POST request failed (409)', 409, '23505'));
  const existing = vi.spyOn(SupabaseUserClient.prototype, 'getPackageByTrackingNumber').mockResolvedValue(parcel);
  const cleared = vi.spyOn(SupabaseServiceClient.prototype, 'clearToVerify').mockResolvedValue(true);
  expect((await add()).status).toBe(409);
  expect(cleared).not.toHaveBeenCalled();
  existing.mockResolvedValue({ ...parcel, to_verify: true });
  expect((await add()).status).toBe(409);
  expect(cleared).toHaveBeenCalledExactlyOnceWith(userId, parcel.id);
});

it('answers 409 with the parcel when a second add of it races the first', async () => {
  // The routes' database client may come from another bundle, with its own copy of the error class.
  vi.resetModules();
  const { SupabaseError: OtherCopy } = await import('./supabase');
  expect(OtherCopy).not.toBe(SupabaseError);
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage')
    .mockResolvedValueOnce(parcel.id)
    .mockRejectedValueOnce(new OtherCopy('Supabase POST request failed (409)', 409, '23505'));
  vi.spyOn(SupabaseServiceClient.prototype, 'updatePackage').mockResolvedValue(undefined);
  vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
  vi.spyOn(SupabaseUserClient.prototype, 'getPackage').mockResolvedValue(parcel);
  vi.spyOn(SupabaseUserClient.prototype, 'getPackageByTrackingNumber').mockResolvedValue(parcel);
  const [first, second] = await Promise.all([add(), add()]);
  expect(first.status).toBe(201);
  expect(second.status).toBe(409);
  expect(await second.json()).toEqual({ error: 'This tracking number is already in your delivery box', packageId: parcel.id });
});

it('keeps whether the number was typed or read by an app\'s camera, and adds the parcel when that fails', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage').mockResolvedValue(parcel.id);
  vi.spyOn(SupabaseServiceClient.prototype, 'updatePackage').mockResolvedValue(undefined);
  vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
  vi.spyOn(SupabaseUserClient.prototype, 'getPackage').mockResolvedValue(parcel);
  const marked = vi.mocked(SupabaseServiceClient.prototype.markAddedBy);
  const added = (body: Record<string, unknown>) => POST(new NextRequest('https://delivery.example/api/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer add-test' },
    body: JSON.stringify({ trackingNumber: parcel.tracking_number, carrier: 'swiss-post', ...body }),
  }), { params: Promise.resolve({}) });
  expect((await added({})).status).toBe(201);
  expect((await added({ addedBy: 'scan' })).status).toBe(201);
  expect((await added({ addedBy: 'hand' })).status).toBe(201);
  expect(marked.mock.calls).toEqual([
    [userId, parcel.id, { added_by: 'hand', added_by_assistant: null }],
    [userId, parcel.id, { added_by: 'scan', added_by_assistant: null }],
    [userId, parcel.id, { added_by: 'hand', added_by_assistant: null }],
  ]);
  marked.mockRejectedValueOnce(new SupabaseError('Supabase PATCH request failed (503)', 503));
  expect((await added({ addedBy: 'scan' })).status).toBe(201);
  // Who named the carrier goes with it; an unknown carrier was named by nobody, and a word Add never sends says nothing.
  marked.mockClear();
  expect((await added({ carrierFrom: 'recognized' })).status).toBe(201);
  expect((await added({ carrierFrom: 'format', carrier: 'unknown' })).status).toBe(201);
  expect((await added({ carrierFrom: 'guess' })).status).toBe(201);
  expect(marked.mock.calls.map(([, , columns]) => columns.carrier_named_by)).toEqual(['recognized', 'none', undefined]);
});

it('adds an ID of letters alone that no carrier recognises, under no carrier or a picked one, and counts how it was filed', async () => {
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  const create = vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage').mockResolvedValue(parcel.id);
  vi.spyOn(SupabaseServiceClient.prototype, 'updatePackage').mockResolvedValue(undefined);
  vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
  vi.spyOn(SupabaseUserClient.prototype, 'getPackage').mockResolvedValue(parcel);
  const marked = vi.mocked(SupabaseServiceClient.prototype.markAddedBy);
  marked.mockClear();
  const added = (body: Record<string, unknown>) => POST(new NextRequest('https://delivery.example/api/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer add-test' },
    body: JSON.stringify(body),
  }), { params: Promise.resolve({}) });
  expect((await added({ trackingNumber: 'QvRmTzLpKw', carrier: 'unknown', carrierFrom: 'none' })).status).toBe(201);
  expect((await added({ trackingNumber: 'QvRmTzLpKw', carrier: 'dhl', carrierFrom: 'reader' })).status).toBe(201);
  // A number with a digit is no unrecognised ID, whatever detection makes of it.
  expect((await added({ trackingNumber: parcel.tracking_number, carrier: 'unknown', carrierFrom: 'none' })).status).toBe(201);
  expect(create.mock.calls.map((call) => call.slice(1, 4))).toEqual([
    ['QVRMTZLPKW', '', 'unknown'], ['QVRMTZLPKW', '', 'dhl'], [parcel.tracking_number, '', 'unknown'],
  ]);
  expect(marked.mock.calls.map(([, , columns]) => columns.unrecognized_number)).toEqual(['automatic', 'picked', undefined]);
  // Too few letters, two words or a link still make no number.
  for (const trackingNumber of ['QvRmT', 'QvRmT zLpKw', 'https://example.com/QvRmTzLpKw']) {
    expect((await added({ trackingNumber, carrier: 'unknown' })).status).toBe(400);
  }
  expect(create).toHaveBeenCalledTimes(3);
});

it('adds and lists a review demo number in a listed account, with no allowance, check or carrier asked', async () => {
  vi.stubEnv('REVIEW_DEMO_ACCOUNTS', userId);
  const demo = { ...parcel, tracking_number: 'TESTOUT01', carrier: 'swiss-post', label: 'IKEA', carrier_data: {}, tracking_events: [] };
  const allowance = vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking');
  const create = vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage').mockResolvedValue(parcel.id);
  const queue = vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob');
  vi.spyOn(SupabaseClient.prototype, 'getPackage').mockResolvedValue(demo);
  vi.spyOn(SupabaseClient.prototype, 'listPackages').mockResolvedValue([demo]);
  vi.spyOn(SupabaseUserClient.prototype, 'recordOpened').mockResolvedValue(undefined);
  const added = await POST(new NextRequest('https://delivery.example/api/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer add-test' },
    body: JSON.stringify({ trackingNumber: 'TEST-OUT-01', label: 'IKEA', carrier: 'unknown' }),
  }), { params: Promise.resolve({}) });
  expect(added.status).toBe(201);
  const body = await added.json();
  expect(body.jobIds).toEqual([]);
  expect(body.package.tracking_events.at(-1)).toMatchObject({ stage: 'out_for_delivery', description: 'Out for delivery' });
  expect(create).toHaveBeenCalledExactlyOnceWith(userId, 'TESTOUT01', 'IKEA', 'swiss-post', null, null, null);
  expect(allowance).not.toHaveBeenCalled();
  expect(queue).not.toHaveBeenCalled();
  const [listed] = (await (await list()).json()).packages;
  expect(listed).toMatchObject({ label: 'IKEA', sync_status: 'ok', last_status_text: 'Out for delivery' });
  expect(listed.tracking_events).toHaveLength(5);
});

it('replaces the number half typed from the same sign-in before it answers, and not for a review demo number', async () => {
  const sessionId = '55000000-0000-4000-b000-000000000001';
  vi.spyOn(SupabaseAuthenticator.prototype, 'validate').mockResolvedValue({ id: userId, email: null, authenticatedAt: null, sessionId });
  vi.spyOn(SupabaseServiceClient.prototype, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
  vi.spyOn(SupabaseServiceClient.prototype, 'createAccountPackage').mockResolvedValue(parcel.id);
  vi.spyOn(SupabaseServiceClient.prototype, 'updatePackage').mockResolvedValue(undefined);
  vi.spyOn(SupabaseServiceClient.prototype, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true });
  vi.spyOn(SupabaseClient.prototype, 'getPackage').mockResolvedValue(parcel);
  const mark = vi.spyOn(SupabaseServiceClient.prototype, 'markAddedSession').mockResolvedValue(undefined);
  vi.spyOn(SupabaseServiceClient.prototype, 'listAddedFromSession').mockResolvedValue([
    { id: 'start', tracking_number: 'TEST12', label: '', archived_at: null, current_stage: 'pending', tracking_events: [{ stage: 'pending' }] },
  ]);
  const remove = vi.spyOn(SupabaseServiceClient.prototype, 'deleteHalfTypedPackage').mockResolvedValue(true);
  const response = await add();
  expect(response.status).toBe(201);
  expect(mark).toHaveBeenCalledExactlyOnceWith(userId, parcel.id, sessionId);
  expect(remove).toHaveBeenCalledExactlyOnceWith(userId, sessionId, 'start', expect.any(Date));

  vi.stubEnv('REVIEW_DEMO_ACCOUNTS', userId);
  mark.mockClear();
  const demo = await POST(new NextRequest('https://delivery.example/api/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer add-test' },
    body: JSON.stringify({ trackingNumber: 'TEST-OUT-01', carrier: 'unknown' }),
  }), { params: Promise.resolve({}) });
  expect(demo.status).toBe(201);
  expect(mark).not.toHaveBeenCalled();
});
