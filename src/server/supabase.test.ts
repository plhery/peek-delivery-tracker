import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { databaseCall, readerCheck, STORED_EVENT_IDENTITIES, SupabaseError, SupabaseServiceClient, SupabaseUserClient, TRACKING_FAMILIES } from './supabase';
import { postgrestTables } from '../test/postgrest';
import { ASSISTANT_NOTE_EMBED, NOTE_EMBED } from './parcelNotes';
import type { JsonObject } from './types';

describe('guarded tracking writes', () => {
  it('requests account-scoped automatic linking, then the account\'s merges of one parcel under two numbers', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(1).mockResolvedValueOnce(2);
    await expect(client.autoLinkPackages('owner')).resolves.toBe(3);
    expect(request.mock.calls).toEqual([
      ['/rest/v1/rpc/auto_link_package_tracking', { method: 'POST', body: { p_user_id: 'owner' } }],
      ['/rest/v1/rpc/merge_same_parcels', { method: 'POST', body: { p_user_id: 'owner', p_families: TRACKING_FAMILIES } }],
    ]);
    // A failed merge of the same parcel keeps the legs' count.
    request.mockClear().mockResolvedValueOnce(1).mockRejectedValueOnce(new SupabaseError('down', 500));
    await expect(client.autoLinkPackages('owner')).resolves.toBe(1);
    request.mockClear().mockResolvedValueOnce(1);
    await expect(client.autoLinkPackages()).resolves.toBe(1);
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/auto_link_package_tracking', {
      method: 'POST', body: { p_user_id: null },
    });
  });

  it('names the carriers read through another\'s adapter by that adapter, and none read through the universal providers', () => {
    // Quickpac's box numbers are read through Planzer's API: a Quickpac box and its Planzer shipment can be one parcel.
    expect(TRACKING_FAMILIES).toMatchObject({ quickpac: 'planzer' });
    expect(TRACKING_FAMILIES).not.toHaveProperty('planzer');
    expect(Object.values(TRACKING_FAMILIES)).not.toContain('universal');
    expect(Object.entries(TRACKING_FAMILIES).every(([carrier, adapter]) => carrier !== adapter)).toBe(true);
  });

  it('passes on whether another check holds a refused provider lease', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(client, 'request')
      .mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T12:01:30Z', held: true })
      .mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T12:30:00Z', held: false })
      .mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T12:30:00Z' });
    await expect(client.acquireTrackingProvider('Ordertracker')).resolves.toEqual({ token: null, retry_at: '2026-09-10T12:01:30Z', held: true });
    // A rest, or a database without the field, leaves it out.
    await expect(client.acquireTrackingProvider('Ordertracker')).resolves.toEqual({ token: null, retry_at: '2026-09-10T12:30:00Z' });
    await expect(client.acquireTrackingProvider('Ordertracker')).resolves.toEqual({ token: null, retry_at: '2026-09-10T12:30:00Z' });
  });

  it('states a provider\'s hourly limit with each lease, and the reserve a check nobody waits for leaves', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce({ token: 'lease', retry_at: '2026-09-10T12:01:30Z' })
      .mockResolvedValueOnce({ token: null, retry_at: '2026-09-10T12:10:00Z', limited: true })
      .mockResolvedValueOnce({ token: 'lease', retry_at: '2026-09-10T12:01:30Z' });
    await client.acquireTrackingProvider('Ordertracker');
    await expect(client.acquireTrackingProvider('Ordertracker', true)).resolves.toEqual({ token: null, retry_at: '2026-09-10T12:10:00Z', limited: true });
    // UPU has no limit: the request states none.
    await client.acquireTrackingProvider('UPU', true);
    expect(request.mock.calls.map(([, options]) => (options as { body: unknown }).body)).toEqual([
      { p_provider: 'Ordertracker', p_hourly_limit: 60, p_reserve: 0 },
      { p_provider: 'Ordertracker', p_hourly_limit: 60, p_reserve: 10 },
      { p_provider: 'UPU' },
    ]);
  });

  it('reads what each provider had for each carrier\'s parcels, leaving out what is no count', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce({
      usps: { Ordertracker: { history: 12, missed: 0 }, Ship24: { history: 1, missed: 27 }, Broken: 'x', '17TRACK': { history: -1 } },
      broken: 7,
    });
    await expect(client.providerCoverage()).resolves.toEqual(new Map([['usps', {
      Ordertracker: { history: 12, missed: 0 }, Ship24: { history: 1, missed: 27 }, '17TRACK': { history: 0, missed: 0 },
    }]]));
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/provider_coverage', { method: 'POST', body: { p_days: 14 } });
    vi.spyOn(client, 'request').mockResolvedValueOnce([]);
    await expect(client.providerCoverage()).rejects.toThrow('Invalid provider coverage response');
  });

  it('resolves an old parcel id after a merge', async () => {
    const client = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: 'delivery' }]);
    await expect(client.getPackage('origin')).resolves.toEqual({ id: 'delivery' });
    expect(new URL(`https://database.example${request.mock.calls[1][0]}`).searchParams.get('or'))
      .toBe('(carrier_data->>original_package_id.eq."origin",carrier_data->>merged_package_id.eq."origin")');
  });

  it('loads every column the schedule reads: sync status, timestamps, expired histories, delivery windows and lookups without an account', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue([]);
    await client.listActivePackages();
    const selected = new URL(`https://database.example${request.mock.calls[0][0]}`).searchParams.get('select')!.split(',');
    expect(selected).toEqual(expect.arrayContaining(['sync_status', 'sync_error', 'last_synced_at', 'expected_delivery', 'carrier', 'created_at',
      'carrier_data', 'one_off', 'tracking_generation', 'sync_revision']));
  });

  it('dates a parcel\'s news by its newest scan in a stage, before any scan in none', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue([{ occurred_at: '2026-01-05T09:00:00Z' }]);
    await expect(client.latestScanTimes(['package-1'])).resolves.toEqual(new Map([['package-1', '2026-01-05T09:00:00Z']]));
    const params = new URL(`https://database.example${request.mock.calls[0][0]}`).searchParams;
    expect(params.get('stage')).toBe('neq.pending');
    expect(params.get('or')).toBe('(provider_event_id.is.null,provider_event_id.not.like.app:*)');
  });

  it('adds a parcel to an account through the function only the server can call', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue({ id: 'package-1' });
    await expect(client.createAccountPackage('user-1', 'TEST1234', 'Books', 'dpd', null, '8000')).resolves.toBe('package-1');
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/create_account_package_with_digits', { method: 'POST', body: {
      p_user_id: 'user-1', p_tracking_number: 'TEST1234', p_label: 'Books', p_carrier: 'dpd', p_tracking_url: null, p_dpd_postcode: '8000', p_phone_digits: null,
    } });
  });

  it('atomically submits events, cleanup and status with the configuration generation and the revision it read', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue(true);
    const parcel = { id: 'package-1', tracking_generation: 'generation-1', sync_revision: 4 };
    const events = [{ stage: 'in_transit' }];
    await expect(client.applyTrackingSync(parcel, { sync_status: 'ok' }, events, ['REPORTED'], ['unknown:copy']))
      .resolves.toBe(true);
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/apply_tracking_sync', {
      method: 'POST',
      body: {
        p_package_id: 'package-1', p_tracking_generation: 'generation-1',
        p_values: { sync_status: 'ok' }, p_events: events, p_delete_descriptions: ['REPORTED'],
        p_delete_event_ids: ['unknown:copy'], p_sync_revision: 4, p_new_event_ids: [],
      },
    });
    request.mockResolvedValue(false);
    await expect(client.applyTrackingSync(parcel, { sync_status: 'error' })).resolves.toBe(false);
    await expect(client.applyTrackingSync({ id: 'package-1' }, {})).rejects.toThrow('generation');
  });

  it('keeps, reads and ends a first check\'s early answer through what only the server can call', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request');
    const parcel = { id: 'package-1', tracking_generation: 'generation-1' };
    const answer = { stage: 'in_transit', text: null, events: [] };
    request.mockResolvedValueOnce(true);
    expect(await client.keepEarlyAnswer(parcel, answer)).toBe(true);
    expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/keep_early_answer', { method: 'POST',
      body: { p_package_id: 'package-1', p_tracking_generation: 'generation-1', p_answer: answer } });
    request.mockResolvedValueOnce(false);
    expect(await client.keepEarlyAnswer(parcel, answer)).toBe(false);
    request.mockResolvedValueOnce(answer);
    expect(await client.earlyAnswer('package-1', true)).toEqual(answer);
    expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/read_early_answer', { method: 'POST', body: { p_package_id: 'package-1', p_shown: true } });
    request.mockResolvedValueOnce(null);
    expect(await client.earlyAnswer('package-1', false)).toBeNull();
    for (const [ended, shown] of [[[{ shown_at: '2026-10-02T10:35:00Z' }], true], [[{ shown_at: null }], false], [[], null]] as const) {
      request.mockResolvedValueOnce(ended);
      expect(await client.endEarlyAnswer(parcel)).toBe(shown);
    }
    expect(request).toHaveBeenLastCalledWith(
      '/rest/v1/package_early_answers?package_id=eq.package-1&tracking_generation=eq.generation-1&select=shown_at',
      { method: 'DELETE', prefer: 'return=representation' });
  });

  it('marks stored scans through the function only the server can call', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue(2);
    await client.markPrivateScans('package-1', ['sto:round'], ['sto:door']);
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/mark_private_scans', {
      method: 'POST', body: { p_package_id: 'package-1', p_words: ['sto:round'], p_places: ['sto:door'] },
    });
  });

  it('follows its own writes, and answers null when another check wrote the parcel since it was read', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    let stored = 7;
    // The database's fence: a write from the revision it holds applies and adds one.
    const request = vi.spyOn(client, 'request').mockImplementation(async (_path, init) => {
      const body = init?.body as { p_sync_revision: number };
      if (body.p_sync_revision !== stored) return null;
      stored += 1;
      return true;
    });
    const lease = { jobId: 'job-1', workerId: 'worker-1' };
    const parcel: JsonObject = { id: 'package-1', tracking_generation: 'generation-1', sync_revision: 7 };
    await expect(client.applyTrackingSync(parcel, { sync_status: 'syncing' }, [], [], [], lease)).resolves.toBe(true);
    await expect(client.applyTrackingSync(parcel, { sync_status: 'ok' }, [], [], [], lease)).resolves.toBe(true);
    expect(request.mock.calls.map(([path, init]) => [path, (init?.body as JsonObject).p_sync_revision]))
      .toEqual([['/rest/v1/rpc/apply_leased_tracking_sync', 7], ['/rest/v1/rpc/apply_leased_tracking_sync', 8]]);
    expect(parcel.sync_revision).toBe(9);

    // Another check of the parcel wrote it: this one's next write keeps only its new scans.
    stored += 1;
    await expect(client.applyTrackingSync(parcel, { sync_status: 'ok' })).resolves.toBeNull();
    expect(parcel.sync_revision).toBe(9);
    request.mockResolvedValue(false);
    await expect(client.applyTrackingSync(parcel, { sync_status: 'ok' })).resolves.toBe(false);
    expect(parcel.sync_revision).toBe(9);
  });

  it('names the scans new to the parcel it read, and none when it did not read the stored ones', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue(true);
    const events = [{ provider_event_id: 'ups:stored', stage: 'in_transit' }, { provider_event_id: 'ups:new', stage: 'delivered' },
      { stage: 'in_transit' }];
    await client.applyTrackingSync({ id: 'package-1', tracking_generation: 'generation-1', sync_revision: 0,
      [STORED_EVENT_IDENTITIES]: [{ provider_event_id: 'ups:stored', occurred_at: '2026-11-01T10:00:00Z' }] }, {}, events);
    await client.applyTrackingSync({ id: 'package-1', tracking_generation: 'generation-1', sync_revision: 1 }, {}, events);
    expect(request.mock.calls.map(([, init]) => (init?.body as JsonObject).p_new_event_ids)).toEqual([['ups:new'], []]);
  });

  it('refuses to write without the revision the parcel was read at', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue(true);
    for (const revision of [undefined, null, '3', 1.5]) {
      await expect(client.applyTrackingSync({ id: 'package-1', tracking_generation: 'generation-1', sync_revision: revision }, {}))
        .rejects.toThrow('sync revision');
    }
    expect(request).not.toHaveBeenCalled();
  });

  it('loads generation, sync revision and current stage for workers but not public package responses', async () => {
    const service = new SupabaseServiceClient('https://database.example', 'service-key');
    const user = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const serviceRequest = vi.spyOn(service, 'request').mockResolvedValue([]);
    const userRequest = vi.spyOn(user, 'request').mockResolvedValue([]);
    await service.getPackage('package-1');
    await user.getPackage('package-1');
    expect(decodeURIComponent(serviceRequest.mock.calls[0][0])).toContain('current_stage,tracking_generation');
    expect(userRequest.mock.calls[0][0]).not.toContain('tracking_generation');
    expect(decodeURIComponent(serviceRequest.mock.calls[0][0])).toContain('tracking_generation,user_id');
    expect(userRequest.mock.calls[0][0]).not.toContain('user_id');
    expect(decodeURIComponent(serviceRequest.mock.calls[0][0])).toContain(',sync_revision,');
    expect(userRequest.mock.calls[0][0]).not.toContain('sync_revision');
  });

  it('gives only the sync loaders the stored event identities, under their own alias', async () => {
    const service = new SupabaseServiceClient('https://database.example', 'service-key');
    const user = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const serviceRequest = vi.spyOn(service, 'request').mockResolvedValue([]);
    const userRequest = vi.spyOn(user, 'request').mockResolvedValue([]);
    const select = (request: typeof serviceRequest, index: number) => new URL(
      `https://database.example${request.mock.calls[index]![0]}`,
    ).searchParams.get('select')!;
    await service.getPackage('package-1');
    await service.listActivePackages();
    await user.getPackage('package-1');
    await user.listPackages();
    await user.listActivePackages();

    const identities = `${STORED_EVENT_IDENTITIES}:tracking_events(provider_event_id,occurred_at,stage,description,location,time:raw_data->>time,provider_code:raw_data->>provider_code,observed_without_provider_timestamp:raw_data->observed_without_provider_timestamp,universal_provider:raw_data->>universal_provider,local_time:raw_data->>local_time,time_zone:raw_data->>time_zone,time_zone_basis:raw_data->>time_zone_basis,time_provenance:raw_data->>time_provenance,provider_time_iso:raw_data->>provider_time_iso,retimed_from:raw_data->>retimed_from,stage_source:raw_data->>stage_source,summary_snapshot:raw_data->summary_snapshot,provider_leg:raw_data->>provider_leg,private_words:raw_data->private_words,private_place:raw_data->private_place,created_at)`;
    // With the mark on a parcel to verify and what its first answer is checked against (firstAnswer.ts), and the carrier's
    // number the phone read on a shop's page (shopImport/readings.ts).
    expect(select(serviceRequest, 0).endsWith(`,owner_locale,verify_until,verify_context,shop_number,${identities}`)).toBe(true);
    expect(select(serviceRequest, 1).endsWith(`,owner_locale,verify_until,verify_context,shop_number,${identities}`)).toBe(true);
    // The parcels a scheduled run lists come without them.
    expect(select(serviceRequest, 2)).not.toMatch(/owner_locale|verify|shop_number|tracking_events/);
    // The API's package shape reads provider_event_id only to tell Peek's own rows, the stage source and its mark only to
    // tell a notice, and the stored times only to name a scan's day, which eventPlaces.ts serves without them, and never when
    // the parcel joined its account. When a scan was stored only dates the parcel's news, and with the time a carrier
    // re-dated it from, tells a delivery stored ahead of its time. The carrier's status code and the time its system wrote
    // a scan are read only for Peek AI, which eventPlaces.ts serves without them, as it does the stage the server keeps the
    // parcel in, which tells the scans dated after its end from its story, and the marks of a scan its owner alone reads.
    const apiShape = 'id,tracking_number,label,carrier,created_at,expected_delivery,last_status_text,'
      + 'last_synced_at,sync_status,sync_error,tracking_url,dpd_postcode,phone_digits,carrier_data,archived_at,marked_delivered_at,'
      + 'notifications_muted,email_muted,seen_at,shop_name,shop_site,shop_read_at,shop_paused,shop_updates,shop_return,shop_wait_id,shop_stage,shop_stage_at,saved_stage:current_stage,tracking_events(id,package_id,stage,description,location,occurred_at,stored_at:created_at,provider_event_id,point:raw_data->point,'
      + 'time:raw_data->>time,local_time:raw_data->>local_time,observed:raw_data->observed_without_provider_timestamp,universal_provider:raw_data->>universal_provider,'
      + 'recipient_action:raw_data->>recipient_action,return_state:raw_data->>return_state,tie_order:raw_data->tie_order,timed_position:raw_data->timed_position,stage_source:raw_data->>stage_source,kept_stage:raw_data->kept_stage,'
      + 'retimed_from:raw_data->>retimed_from,provider_time_iso:raw_data->>provider_time_iso,provider_code:raw_data->>provider_code,written_at:raw_data->>written_at,private_words:raw_data->private_words,private_place:raw_data->private_place)';
    // The owner's own reads add whether the parcel is to verify (toVerify.ts), and its private note and its files; the
    // service role's never do.
    const ownerShape = `${apiShape},verify_until,${NOTE_EMBED}`;
    expect(select(userRequest, 0)).toBe(ownerShape);
    expect(select(userRequest, 1)).toBe(ownerShape);
    expect(select(userRequest, 2)).toBe(ownerShape);
    expect(select(userRequest, 3)).not.toContain('provider_event_id');
    expect(select(userRequest, 3)).not.toContain('package_notes');
    expect(select(serviceRequest, 0)).not.toMatch(/package_notes|package_files/);
    expect(select(serviceRequest, 1)).not.toMatch(/package_notes|package_files/);
  });

  it('reads of a link\'s scans every field it reads of an account\'s', async () => {
    const user = new SupabaseUserClient('https://database.example', 'anon-key', 'token');
    const request = vi.spyOn(user, 'request').mockResolvedValue([]);
    await user.getPackage('package-1');
    const scans = decodeURIComponent(String(request.mock.calls[0]![0])).match(/tracking_events\(([^)]*)\)/)![1]!.split(',').map((field) => field.split(':')[0]!);
    const views = readdirSync('supabase/migrations').sort().map((file) => readFileSync(`supabase/migrations/${file}`, 'utf8'))
      .filter((sql) => sql.includes('create or replace function public.parcel_link_view('));
    const scan = views.at(-1)!.split(`'tracking_events', coalesce((`)[1]!.split('order by event.occurred_at desc')[0]!;
    expect([...scan.matchAll(/^ {8}'(\w+)', /gm)].map(([, field]) => field).sort()).toEqual([...scans].sort());
  });

  it('always scopes batch status reads to the requesting owner', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue([]);
    await client.getSyncJobs(['job-1', 'job-2'], 'owner-1');
    const params = new URL(`https://database.example${request.mock.calls[0][0]}`).searchParams;
    expect(params.get('user_id')).toBe('eq.owner-1');
    expect(params.get('id')).toBe('in.(job-1,job-2)');
    expect(params.get('limit')).toBe('20');
  });
});

describe('one-off parcels and their links', () => {
  const service = () => new SupabaseServiceClient('https://database.example', 'service-key');
  const params = (path: unknown) => new URL(`https://database.example${String(path)}`).searchParams;

  it('keeps one-off parcels out of the account candidates and the auto-archive', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue([]);
    await client.listActivePackages();
    expect(params(request.mock.calls[0][0]).get('one_off')).toBe('is.false');
    // Nor does the schedule check a parcel its owner marked as delivered.
    expect(params(request.mock.calls[0][0]).get('marked_delivered_at')).toBe('is.null');
    await client.archiveDeliveredBefore(new Date('2026-08-03T00:00:00Z'));
    expect(params(request.mock.calls[1][0]).get('one_off')).toBe('is.false');
    // Delivered by its carrier's word or its owner's, counted from the last check or the mark.
    // One going back to its shop, from its return's last step.
    expect(params(request.mock.calls[1][0]).getAll('or')).toEqual([
      '(and(current_stage.eq.delivered,last_synced_at.lt.2026-08-03T00:00:00.000Z),marked_delivered_at.lt.2026-08-03T00:00:00.000Z)',
      '(shop_return.is.null,shop_return->>back_at.lt.2026-08-03T00:00:00.000Z,'
        + 'and(shop_return->>back_at.is.null,shop_return->>started_at.lt.2026-08-03T00:00:00.000Z))',
    ]);
  });

  it('lists archived parcels for the schedule, and leaves them out of refreshing every parcel', async () => {
    vi.useFakeTimers({ now: new Date('2026-10-21T08:00:00Z'), toFake: ['Date'] });
    const client = service();
    const user = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const scheduled = vi.spyOn(client, 'request').mockResolvedValue([]);
    const refreshed = vi.spyOn(user, 'request').mockResolvedValue([]);
    await client.listActivePackages();
    await user.listActivePackages();
    expect(params(scheduled.mock.calls[0][0]).has('archived_at')).toBe(false);
    expect(params(scheduled.mock.calls[0][0]).get('select')!.split(',')).toContain('archived_at');
    expect(params(refreshed.mock.calls[0][0]).get('archived_at')).toBe('is.null');
    // Neither holds a delivered or returned parcel, but for a delivery its carrier may yet dispute, a held return, a
    // delivery that came lately and a return read lately.
    for (const request of [scheduled, refreshed]) {
      expect(params(request.mock.calls[0][0]).get('or')).toBe('(current_stage.not.in.(delivered,returned),last_status_text.eq.TO_BE_DELIVERED,'
        + 'carrier_data->>unconfirmed_delivery_until.gt."2026-10-21T08:00:00.000Z",carrier_data->>return_held.eq.true,'
        + 'and(current_stage.eq.delivered,carrier_data->>delivery_followed_until.gt."2026-10-21T08:00:00.000Z"),'
        + 'and(current_stage.eq.returned,carrier_data->>return_followed_until.gt."2026-10-21T08:00:00.000Z"))');
    }
    vi.useRealTimers();
  });

  it('reads when the last scheduled run finished', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ completed_at: '2026-09-16T10:00:00Z' }]).mockResolvedValueOnce([]);
    await expect(client.lastScheduledRunFinishedAt()).resolves.toEqual(new Date('2026-09-16T10:00:00Z'));
    await expect(client.lastScheduledRunFinishedAt()).resolves.toBeNull();
    const sent = params(request.mock.calls[0][0]);
    expect(Object.fromEntries(sent)).toEqual({ select: 'completed_at', kind: 'eq.scheduled', completed_at: 'not.is.null',
      order: 'completed_at.desc', limit: '1' });
  });

  it('reads the queued checks by whose, with how long the oldest of each has waited', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([
      { kind: 'release', queued: 1000, oldest: '2026-09-16T09:00:00Z' },
      { kind: 'account', queued: 10, oldest: '2026-09-16T09:59:58Z' },
    ]);
    await expect(client.syncQueue(new Date('2026-09-16T10:00:00Z'))).resolves.toEqual({
      account: { queued: 10, oldestSeconds: 2 },
      lookup: { queued: 0, oldestSeconds: 0 },
      scheduled: { queued: 0, oldestSeconds: 0 },
      release: { queued: 1000, oldestSeconds: 3600 },
    });
    expect(request).toHaveBeenCalledWith('/rest/v1/rpc/sync_queue_counts', { method: 'POST', timeoutMs: 3_000 });
  });

  it('answers the highest priority of the jobs that go ahead of a priority and wait to be claimed', async () => {
    vi.useFakeTimers({ now: new Date('2026-09-16T10:00:00Z') });
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ priority: -5 }]).mockResolvedValueOnce([]);
    await expect(client.syncJobQueuedAhead(-10)).resolves.toBe(-5);
    await expect(client.syncJobQueuedAhead(-10)).resolves.toBeNull();
    expect(Object.fromEntries(params(request.mock.calls[0][0]))).toEqual({ select: 'priority', state: 'eq.queued', priority: 'gt.-10',
      run_after: 'lte.2026-09-16T10:00:00.000Z', order: 'priority.desc', limit: '1' });
    vi.useRealTimers();
  });

  it('lists the recent open parcels last routed with other catalog rules, and finished ones filed under no carrier, without their events', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue([{ id: 'parcel' }]);
    await expect(client.listRedetectionCandidates(new Date('2026-09-16T10:00:00Z'), 'rules-1')).resolves.toEqual([{ id: 'parcel' }]);
    const sent = params(request.mock.calls[0][0]);
    expect(sent.get('select')).toBe('id,user_id,tracking_number,carrier,current_stage,last_synced_at,sync_status,sync_error,carrier_data,created_at,'
      + 'tracking_generation,shop_site,marked_delivered_at');
    expect(sent.get('archived_at')).toBe('is.null');
    // However long ago an open one filed under no carrier was added.
    expect(sent.get('or')).toBe('(created_at.gte.2026-09-16T10:00:00.000Z,and(carrier.in.(unknown,intl-post),current_stage.not.in.(delivered,returned)))');
    expect(sent.get('and')).toBe('(or(current_stage.not.in.(delivered,returned),carrier.in.(unknown,intl-post)),'
      + 'or(carrier_data->routing->>rules.is.null,carrier_data->routing->>rules.neq.rules-1))');
    expect(sent.get('limit')).toBe('500');
    // The next page starts before the last parcel of this one.
    await client.listRedetectionCandidates(new Date('2026-09-16T10:00:00Z'), 'rules-1', '2026-09-20T08:00:00.123456+00:00');
    expect(params(request.mock.calls[1][0]).getAll('created_at')).toEqual(['lt.2026-09-20T08:00:00.123456+00:00']);
  });

  it('files a parcel of no carrier only while its tracking is the one read and its reader gave nothing for it', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'parcel' }]).mockResolvedValue([]);
    await expect(client.fileByNumber('parcel', 'generation', 'ups')).resolves.toBe(true);
    await expect(client.fileByNumber('parcel', 'generation', 'ups')).resolves.toBe(false);
    expect(Object.fromEntries(params(request.mock.calls[0][0]))).toEqual({ id: 'eq.parcel', tracking_generation: 'eq.generation',
      carrier: 'eq.unknown', current_stage: 'eq.pending', tracking_url: 'is.null', dpd_postcode: 'is.null', phone_digits: 'is.null', select: 'id' });
    expect(request.mock.calls[0][1]).toEqual({ method: 'PATCH', body: { carrier: 'ups' }, prefer: 'return=representation' });
  });

  it('lists the one-off parcels a scheduled run follows in the shape of the other candidates', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'one-off', one_off: true }]).mockResolvedValue([]);
    await expect(client.listFollowedOneOffPackages(new Date('2026-10-01T10:00:00Z'))).resolves.toEqual([{ id: 'one-off', one_off: true }]);
    const [path, options] = request.mock.calls[0];
    expect(path).toMatch(/^\/rest\/v1\/rpc\/followed_one_off_packages\?/);
    // The function answers only the page, after the last id of the one before.
    expect(options).toEqual({ method: 'POST', body: { p_opened_since: '2026-10-01T10:00:00.000Z', p_after: null, p_limit: 1000 } });
    expect(request.mock.calls[1][1]).toEqual({ method: 'POST',
      body: { p_opened_since: '2026-10-01T10:00:00.000Z', p_after: 'one-off', p_limit: 1000 } });
    await client.listActivePackages();
    expect(params(path).get('select')).toBe(params(request.mock.calls[2][0]).get('select'));
    expect(params(path).get('order')).toBe('id.asc');
  });

  it('reads every scheduled candidate list past the API\'s row limit, by id, then the least recently checked first', async () => {
    const parcel = (id: string, checked: string | null, added = '2026-10-01T08:00:00Z') => ({ id, user_id: null, one_off: true,
      last_synced_at: checked, created_at: added, tracking_events: [] });
    const stored = [parcel('b5', '2026-10-01T09:00:00Z'), parcel('a2', '2026-10-01T09:00:00Z'), parcel('c1', null),
      parcel('a9', '2026-10-01T09:00:00.000+00:00'), parcel('b1', '2026-10-01T08:00:00Z'), parcel('a1', null, '2026-10-01T07:00:00Z')];
    const client = service();
    // The API answers two rows at most, whatever the request's limit.
    const request = vi.spyOn(client, 'request').mockImplementation(postgrestTables({
      'rpc/followed_one_off_packages': stored, 'rpc/unfiled_one_off_packages': stored,
      packages: stored.map((row) => ({ ...row, user_id: 'owner-1', one_off: false })),
    }, 2));
    const lists = [() => client.listFollowedOneOffPackages(new Date('2026-10-01T10:00:00Z')),
      () => client.listUnfiledOneOffPackages(new Date('2026-09-01T10:00:00Z'), ['unknown']), () => client.listActivePackages()];
    for (const list of lists) {
      request.mockClear();
      // Never checked first, then the first checked, and those checked at the same time by id.
      expect((await list()).map((row) => row.id)).toEqual(['a1', 'c1', 'b1', 'a2', 'a9', 'b5']);
      // Each page starts after the last id of the one before, until one adds none.
      expect(request.mock.calls.map(([path]) => [params(path).get('order'), params(path).get('limit'), params(path).get('id')]))
        .toEqual([['id.asc', '1000', null], ['id.asc', '1000', 'gt.a2'], ['id.asc', '1000', 'gt.b1'], ['id.asc', '1000', 'gt.c1']]);
      // A function is given the same page, so that it answers only that page.
      const bodies = request.mock.calls.map(([, options]) => (options as { body?: { p_after?: unknown } } | undefined)?.body?.p_after);
      expect(bodies).toEqual(list === lists[2] ? [undefined, undefined, undefined, undefined] : [null, 'a2', 'b1', 'c1']);
    }
  });

  it('reads the parcels a run takes again by id, with the columns of its lists and their stored event identities', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue([{ id: 'lookup' }]);
    const ids = Array.from({ length: 150 }, (_, index) => `lookup-${index}`);
    await expect(client.listSyncCandidates(ids)).resolves.toEqual([{ id: 'lookup' }, { id: 'lookup' }]);
    expect(request.mock.calls.map(([path]) => params(path).get('id')))
      .toEqual([`in.(${ids.slice(0, 100).join(',')})`, `in.(${ids.slice(100).join(',')})`]);
    await client.listActivePackages();
    expect(params(request.mock.calls[0][0]).get('select')!.startsWith(
      `${params(request.mock.calls[2][0]).get('select')},owner_locale,verify_until,verify_context,shop_number,${STORED_EVENT_IDENTITIES}:`)).toBe(true);
    await expect(client.listSyncCandidates([])).resolves.toEqual([]);
    expect(request).toHaveBeenCalledTimes(4);
  });

  it('reads provider incident state separately from refresh incidents and rejects unreadable state', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ active: true }]).mockResolvedValueOnce([{ active: false }])
      .mockResolvedValueOnce([]).mockResolvedValueOnce(null).mockResolvedValueOnce([{ active: 'false' }]);
    const signal = new AbortController().signal;
    await expect(client.trackingProviderIncidentOpen('royal-mail', { signal, timeoutMs: 10 })).resolves.toBe(true);
    const [path, options] = request.mock.calls[0];
    expect(path).toMatch(/^\/rest\/v1\/tracking_health_incidents\?/);
    expect(Object.fromEntries(params(path))).toEqual({ select: 'active', kind: 'eq.provider', subject: 'eq.royal-mail', limit: '1' });
    expect(options).toEqual({ signal, timeoutMs: 10 });
    await expect(client.trackingProviderIncidentOpen('royal-mail')).resolves.toBe(false);
    await expect(client.trackingProviderIncidentOpen('royal-mail')).resolves.toBe(false);
    await expect(client.trackingProviderIncidentOpen('royal-mail')).rejects.toThrow('Unreadable');
    await expect(client.trackingProviderIncidentOpen('royal-mail')).rejects.toThrow('Unreadable');
  });

  it("reads the thin answer of a parcel's latest scheduled refresh under its carrier in the last day", async () => {
    vi.useFakeTimers({ now: new Date('2026-09-16T10:00:00Z') });
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ details: { category: 'repeated_answer', thin_answer: 'a1' } }]);
    await expect(client.previousThinAnswer('package-1', 'jrt')).resolves.toBe('a1');
    const [path, options] = request.mock.calls[0];
    expect(path).toMatch(/^\/rest\/v1\/tracking_health_samples\?/);
    expect(Object.fromEntries(params(path))).toEqual({ select: 'details', kind: 'eq.refresh', subject: 'eq.jrt',
      package_id: 'eq.package-1', observed_at: 'gte.2026-09-15T10:00:00.000Z', order: 'observed_at.desc,attempt_id.asc', limit: '1' });
    expect(options).toEqual({ timeoutMs: 3_000 });
    request.mockResolvedValueOnce([{ details: { error_type: 'TransportError' } }]).mockResolvedValueOnce([]);
    await expect(client.previousThinAnswer('package-1', 'jrt')).resolves.toBeNull();
    await expect(client.previousThinAnswer('package-1', 'jrt')).resolves.toBeNull();
    vi.useRealTimers();
  });

  it('lists the new one-off parcels filed under the given carriers in the shape of the other candidates', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'unfiled', one_off: true }]).mockResolvedValue([]);
    await expect(client.listUnfiledOneOffPackages(new Date('2026-09-21T10:00:00Z'), ['unknown', 'intl-post', 'z-leading']))
      .resolves.toEqual([{ id: 'unfiled', one_off: true }]);
    await client.listActivePackages();
    const [path, options] = request.mock.calls[0];
    expect(path).toMatch(/^\/rest\/v1\/rpc\/unfiled_one_off_packages\?/);
    expect(options).toEqual({ method: 'POST',
      body: { p_added_since: '2026-09-21T10:00:00.000Z', p_carriers: ['unknown', 'intl-post', 'z-leading'], p_after: null, p_limit: 1000 } });
    expect(params(path).get('select')).toBe(params(request.mock.calls[2][0]).get('select'));
    expect(params(path).get('order')).toBe('id.asc');
  });

  it('keeps the carriers of the unfiled one-off parcels out of the URL, however many the catalog holds', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue([]);
    await client.listUnfiledOneOffPackages(new Date('2026-09-21T10:00:00Z'), ['unknown']);
    await client.listUnfiledOneOffPackages(new Date('2026-09-21T10:00:00Z'),
      Array.from({ length: 5_000 }, (_, index) => `catalog-carrier-${index}`));
    const [few, many] = request.mock.calls.map(([path]) => path);
    expect(many).toBe(few);
    expect(many.length).toBeLessThan(2_000);
  });

  it('records that an account read its parcels', async () => {
    const account = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const recorded = vi.spyOn(account, 'request').mockResolvedValue(null);
    await account.recordOpened();
    expect(recorded).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/record_account_opened', { method: 'POST', body: {} });
  });

  it('lists the parcels someone is waiting for and why, in one answer the API\'s row limit cannot cut', async () => {
    const client = service();
    const listed = { alert: 'alert', read: 'on_screen', tab: 'left_open', opened: 'opened' };
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(listed).mockResolvedValueOnce({});
    const since = [new Date('2026-10-01T10:00:00Z'), new Date('2026-10-01T10:45:00Z'), new Date('2026-10-01T08:00:00Z')] as const;
    await expect(client.listWaitingPackages(...since)).resolves.toEqual(new Map(Object.entries(listed)));
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/waiting_packages', {
      method: 'POST', body: { p_opened_since: '2026-10-01T10:00:00.000Z', p_on_screen_since: '2026-10-01T10:45:00.000Z',
        p_left_open_since: '2026-10-01T08:00:00.000Z' },
    });
    await expect(client.listWaitingPackages(...since)).resolves.toEqual(new Map());
  });

  it('reads when an account\'s apps last read its parcels, for its export', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ last_opened_at: '2026-10-03T21:05:00+00:00' }]).mockResolvedValue([]);
    await expect(client.accountLastOpened('owner-1')).resolves.toBe('2026-10-03T21:05:00+00:00');
    expect(params(request.mock.calls[0][0]).get('user_id')).toBe('eq.owner-1');
    expect(String(request.mock.calls[0][0])).toMatch(/^\/rest\/v1\/account_activity\?/);
    // An account whose read was never recorded.
    await expect(client.accountLastOpened('owner-2')).resolves.toBeNull();
  });

  it('queues a one-off parcel\'s check without an owner, behind accounts and ahead of the scheduled run', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue([{ id: 'job' }]);
    await expect(client.enqueueSyncJob({ packageId: 'package-1' })).resolves.toEqual({ row: { id: 'job' }, queued: true });
    await client.enqueueSyncJob({ userId: 'owner-1', packageId: 'package-1' });
    await client.enqueueSyncJob({ scheduled: true });
    await client.enqueueSyncJob({ userId: 'owner-1', packageId: 'package-2', background: true });
    const queued = request.mock.calls.map(([, options]) => options!.body as Record<string, unknown>);
    expect(queued[0]).toEqual({ user_id: null, package_id: 'package-1', kind: 'package', dedupe_key: 'package:package-1', priority: -5, reason: null });
    expect(queued[1]).toMatchObject({ user_id: 'owner-1', priority: 10 });
    expect(queued[2]).toMatchObject({ kind: 'scheduled', priority: -10 });
    expect(queued[0].priority).toBeLessThan(queued[1].priority as number);
    expect(queued[0].priority).toBeGreaterThan(queued[2].priority as number);
    // A re-check nobody asked for waits behind everything else, a lookup's check too.
    expect(queued[3]).toMatchObject({ user_id: 'owner-1', priority: -30, reason: 'release' });
    expect(queued[2]).not.toHaveProperty('reason');
    await client.enqueueSyncJob({ userId: 'owner-1', packageId: 'package-1', reason: 'refresh' });
    expect(request.mock.calls.at(-1)![1]!.body).toMatchObject({ priority: 10, reason: 'refresh' });
    // A first check, whose page has nothing to show yet, goes ahead of openings and refreshes; accounts still before lookups.
    const priority = async (options: Parameters<typeof client.enqueueSyncJob>[0]) => {
      await client.enqueueSyncJob({ packageId: 'package-1', ...options });
      return (request.mock.calls.at(-1)![1]!.body as { priority: number }).priority;
    };
    // A refresh of the whole list waits behind one of the parcel on screen.
    const order = [await priority({ userId: 'owner-1', reason: 'added' }), await priority({ userId: 'owner-1', reason: 'refresh' }),
      await priority({ userId: 'owner-1', reason: 'refresh', list: true }), await priority({ reason: 'added' }), await priority({ reason: 'opened' }), queued[2].priority as number];
    expect(order).toEqual([...new Set(order)].sort((a, b) => b - a));
    await expect(client.enqueueSyncJob({ userId: 'owner-1' })).rejects.toThrow('require a package');
    await expect(client.enqueueSyncJob({ scheduled: true, packageId: 'package-1' })).rejects.toThrow('cannot target');
  });

  it('moves a parcel\'s check ahead of its refreshed list when the reader refreshes that parcel', async () => {
    const client = service();
    const waiting = { id: 'job', state: 'queued', priority: 9, reason: 'refresh' };
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([]).mockResolvedValueOnce([waiting])
      .mockResolvedValueOnce([{ ...waiting, priority: 10 }]);
    await expect(client.enqueueSyncJob({ userId: 'owner-1', packageId: 'package-1', reason: 'refresh' }))
      .resolves.toEqual({ row: { ...waiting, priority: 10 }, queued: false });
    expect(request.mock.calls[2][1]).toMatchObject({ method: 'PATCH', body: { priority: 10 } });
  });

  it('moves a queued check up when someone asks for it, and leaves a running one alone', async () => {
    const client = service();
    const queued = { id: 'job', state: 'queued', priority: -30 };
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([]).mockResolvedValueOnce([queued])
      .mockResolvedValueOnce([{ ...queued, priority: 10 }]);
    await expect(client.enqueueSyncJob({ userId: 'owner-1', packageId: 'package-1' }))
      .resolves.toEqual({ row: { ...queued, priority: 10 }, queued: false });
    const [path, options] = request.mock.calls[2];
    expect(Object.fromEntries(params(path))).toEqual({ id: 'eq.job', state: 'eq.queued' });
    expect(options).toMatchObject({ method: 'PATCH', body: { priority: 10 } });
    request.mockReset().mockResolvedValueOnce([]).mockResolvedValueOnce([{ ...queued, state: 'running' }]);
    await expect(client.enqueueSyncJob({ userId: 'owner-1', packageId: 'package-1' }))
      .resolves.toEqual({ row: { ...queued, state: 'running' }, queued: false });
    // A check queued in the background again leaves it where it is.
    request.mockReset().mockResolvedValueOnce([]).mockResolvedValueOnce([queued]);
    await client.enqueueSyncJob({ userId: 'owner-1', packageId: 'package-1', background: true });
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('reads the release re-checks still behind every other job, and closes those nobody asked for meanwhile', async () => {
    const client = service();
    const parcel = { id: 'package-1', carrier: 'evri', current_stage: 'pending', created_at: '2026-10-01T09:00:00+00:00', last_synced_at: null,
      carrier_data: { original_carrier: 'evri', active_tracking_carrier: 'usps' } };
    const moved = { ...parcel, id: 'package-2', current_stage: 'in_transit', last_synced_at: '2026-10-02T10:00:01+00:00' };
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([
      { id: 'job-1', requested_at: '2026-10-02T10:00:00+00:00', packages: parcel },
      { id: 'job-2', requested_at: '2026-10-02T10:00:00+00:00', packages: moved },
    ]).mockResolvedValue(null);
    const first = { jobId: 'job-1', packageId: 'package-1', parcel, unseen: true, addedAt: Date.parse('2026-10-01T09:00:00Z'), checkedSince: false };
    await expect(client.waitingReleaseChecks()).resolves.toEqual([first,
      { ...first, jobId: 'job-2', packageId: 'package-2', parcel: moved, unseen: false, checkedSince: true }]);
    expect(Object.fromEntries(params(request.mock.calls[0][0]))).toMatchObject({ kind: 'eq.package', state: 'eq.queued', priority: 'eq.-30',
      select: expect.stringContaining('carrier_data') });
    await client.finishReleaseChecks(['job-1', 'job-2'], { checked: 1 });
    const [path, options] = request.mock.calls[1];
    // One moved up for a reader, or claimed, is no longer among them.
    expect(Object.fromEntries(params(path))).toEqual({ id: 'in.(job-1,job-2)', state: 'eq.queued', priority: 'eq.-30' });
    expect(options).toMatchObject({ method: 'PATCH', body: { state: 'succeeded', dedupe_key: null, result: { checked: 1 },
      started_at: expect.any(String), completed_at: expect.any(String) } });
    await client.finishReleaseChecks([], {});
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('queues again when the job in the way finishes before it is read', async () => {
    const client = service();
    // The previous scheduled run held the key at the insert and was done by the read.
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([]).mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: 'next-run' }]);
    await expect(client.enqueueSyncJob({ scheduled: true })).resolves.toEqual({ row: { id: 'next-run' }, queued: true });
    expect(request.mock.calls.map(([path, options]) => options?.method ?? String(path).split('?')[0]))
      .toEqual(['POST', '/rest/v1/sync_jobs', 'POST']);
    // A key that keeps changing hands is still an error after the second try.
    request.mockReset().mockResolvedValue([]);
    await expect(client.enqueueSyncJob({ scheduled: true })).rejects.toThrow('could not be queued');
    expect(request).toHaveBeenCalledTimes(4);
  });

  it('gives a queued check, a release\'s too, to the reader who asks for it, unless they only opened its link', async () => {
    const client = service();
    // The queued job in the way: the insert finds its key taken, a read answers with the columns
    // its select names alone, as the database does, and an update guarded by its state applies.
    const table = (job: Record<string, unknown>) => async (path: string, options: { method?: string; body?: unknown } = {}) => {
      if (options.method === 'POST') return [];
      const filters = params(path);
      if (options.method === 'PATCH') {
        return filters.get('state') === `eq.${String(job.state)}` ? [{ ...job, ...options.body as object }] : [];
      }
      const columns = filters.get('select')!.split(',');
      return [Object.fromEntries(columns.filter((column) => Object.hasOwn(job, column)).map((column) => [column, job[column]]))];
    };
    vi.useFakeTimers({ now: new Date('2026-10-02T10:03:00Z'), toFake: ['Date'] });
    const release = { id: 'job', package_id: 'package-1', kind: 'package', state: 'queued', priority: -30, reason: 'release',
      requested_at: '2026-10-02T09:00:00+00:00' };
    const request = vi.spyOn(client, 'request').mockImplementation(table(release));
    await client.enqueueSyncJob({ packageId: 'package-1', reason: 'opened' });
    // A link opened moves a release's re-check up and leaves it the release's.
    expect(request.mock.calls[2][1]).toMatchObject({ method: 'PATCH', body: { priority: -5 } });
    expect(request.mock.calls[2][1]!.body).toEqual({ priority: -5 });
    const opened = { ...release, priority: -5, reason: 'opened' };
    for (const reason of ['added', 'changed', 'refresh'] as const) for (const queued of [opened, release]) {
      request.mockReset().mockImplementation(table(queued));
      // Filing a postcode, adding, claiming or refreshing the parcel takes over the check its link or a release queued,
      // at the lookup's priority, guarded by the job's state, so its check is not dropped as the link's, nor paced as
      // the release's.
      const priority = reason === 'added' ? -4 : -5;
      await expect(client.enqueueSyncJob({ packageId: 'package-1', reason })).resolves
        .toEqual({ row: { ...queued, priority, reason, requested_at: '2026-10-02T10:03:00.000Z' }, queued: false });
      const [path, options] = request.mock.calls[2]!;
      expect(Object.fromEntries(params(path))).toEqual({ id: 'eq.job', state: 'eq.queued' });
      // Asked for now: a check made since the other was queued doesn't answer it.
      expect(options).toMatchObject({ method: 'PATCH', body: { priority, reason, requested_at: '2026-10-02T10:03:00.000Z' } });
    }
    request.mockReset().mockImplementation(table(opened));
    await client.enqueueSyncJob({ packageId: 'package-1', reason: 'opened' });
    expect(request).toHaveBeenCalledTimes(2);
    // A job a worker took meanwhile keeps its reason: the update finds no queued job.
    request.mockReset().mockImplementation(table({ ...opened, state: 'running' }));
    await client.enqueueSyncJob({ packageId: 'package-1', reason: 'changed' });
    expect(request).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it('sends link ids and key hashes in request bodies, never in an address', async () => {
    const client = service();
    const user = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const hash = 'a'.repeat(64);
    const found = { link: { id: 'k7Qm2xHd9RtW' }, package: { id: 'package-1' } };
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce(found).mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...found, created: true })
      .mockResolvedValueOnce({ links: 1, packages: 1 }).mockResolvedValueOnce({ links: 3, packages: 2 })
      .mockResolvedValueOnce({ allowed: false, scope: 'global', remaining: 4, overall: 3_000 })
      .mockResolvedValueOnce({ buckets: 4, p50: 2, p90: 10, max: 10, detection: { buckets: 2, p50: 4, p90: 8, max: 8 } });
    const userRequest = vi.spyOn(user, 'request').mockResolvedValue({ outcome: 'kept', package_id: 'package-2' });

    await expect(client.publicParcel('k7Qm2xHd9RtW', hash, true)).resolves.toEqual(found);
    await expect(client.publicParcel('k7Qm2xHd9RtW', null, false)).resolves.toBeNull();
    await expect(client.createOneOffParcel({ trackingNumber: 'TEST1234', carrier: 'unknown', trackingUrl: null, dpdPostcode: null }, hash))
      .resolves.toEqual({ ...found, created: true });
    await expect(client.forgetParcelLink('k7Qm2xHd9RtW', hash)).resolves.toEqual({ links: 1, packages: 1 });
    await expect(client.forgetExpiredParcelLinks()).resolves.toEqual({ links: 3, packages: 2, stopped: 0, alerts: 0 });
    await expect(client.claimPublicAllowance({
      bucket: hash, limit: 15, overall: { bucket: 'global', limit: 3_000 }, network: { bucket: `network:${hash}`, limit: 150 },
    })).resolves.toEqual({ allowed: false, scope: 'global', overallUsed: 3_000 });
    await expect(client.publicLookupUsageSummary()).resolves.toEqual({
      buckets: 4, p50: 2, p90: 10, max: 10, detection: { buckets: 2, p50: 4, p90: 8, max: 8 },
    });
    await expect(user.claimParcelLink('k7Qm2xHd9RtW', hash, 'Sneakers')).resolves.toEqual({ outcome: 'kept', packageId: 'package-2' });

    expect(request.mock.calls.map(([path]) => path)).toEqual([
      '/rest/v1/rpc/parcel_link_view', '/rest/v1/rpc/parcel_link_view', '/rest/v1/rpc/create_one_off_parcel',
      '/rest/v1/rpc/forget_parcel_link', '/rest/v1/rpc/forget_expired_parcel_links',
      '/rest/v1/rpc/claim_public_lookup', '/rest/v1/rpc/public_lookup_usage_summary',
    ]);
    expect(request.mock.calls[0][1]).toEqual({ method: 'POST', body: { p_link_id: 'k7Qm2xHd9RtW', p_owner_key_hash: hash, p_touch: true } });
    expect(request.mock.calls[2][1]).toEqual({ method: 'POST', body: {
      p_tracking_number: 'TEST1234', p_carrier: 'unknown', p_tracking_url: null, p_dpd_postcode: null, p_owner_key_hash: hash,
    } });
    expect(request.mock.calls[5][1]).toEqual({ method: 'POST', body: {
      p_bucket: hash, p_limit: 15, p_global_bucket: 'global', p_global_limit: 3_000, p_network_bucket: `network:${hash}`, p_network_limit: 150,
    } });
    expect(userRequest).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/claim_parcel_link', {
      method: 'POST', body: { p_link_id: 'k7Qm2xHd9RtW', p_owner_key_hash: hash, p_label: 'Sneakers' },
    });
  });

  it('claims an allowance report for its period, and fails on an answer that is not a yes or no', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(true).mockResolvedValueOnce(false).mockResolvedValueOnce(null);
    await expect(client.claimAllowanceReport('public:lookup:running_out', '2026-11-05')).resolves.toBe(true);
    await expect(client.claimAllowanceReport('account:detection:used_up', '2026-11-05T10')).resolves.toBe(false);
    await expect(client.claimAllowanceReport('public:lookup:used_up', '2026-11-05')).rejects.toThrow('whether to report');
    expect(request.mock.calls[0]).toEqual(['/rest/v1/rpc/claim_allowance_report', {
      method: 'POST', body: { p_report: 'public:lookup:running_out', p_period: '2026-11-05' },
    }]);
  });

  it('tells a stopped link from an unknown one, and counts what the maintenance pass ended', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce({ stopped: true })
      .mockResolvedValueOnce({ link: { id: 'k7Qm2xHd9RtW' } })
      .mockResolvedValueOnce({ links: 1, packages: 1, stopped: 2, alerts: 3 });
    await expect(client.publicParcel('k7Qm2xHd9RtW', null, true)).resolves.toBe('stopped');
    await expect(client.publicParcel('k7Qm2xHd9RtW', null, true)).rejects.toThrow('parcel link');
    await expect(client.forgetExpiredParcelLinks()).resolves.toEqual({ links: 1, packages: 1, stopped: 2, alerts: 3 });
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('keeps what a reader says of a parcel through a function, and deletes old answers through another', async () => {
    const client = service();
    const feedback = { id: '6f0e1d2c-3b4a-4c5d-8e9f-0a1b2c3d4e5f', tracking_number: 'TEST1234', answer: 'right' };
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce('stored').mockResolvedValueOnce('full').mockResolvedValueOnce({ stored: true })
      .mockResolvedValueOnce(4).mockResolvedValueOnce(null);
    await expect(client.recordParcelFeedback(feedback)).resolves.toBe('stored');
    await expect(client.recordParcelFeedback(feedback)).resolves.toBe('full');
    await expect(client.recordParcelFeedback(feedback)).rejects.toThrow('parcel feedback');
    await expect(client.forgetOldParcelFeedback()).resolves.toBe(4);
    await expect(client.forgetOldParcelFeedback()).resolves.toBe(0);
    expect(request.mock.calls[0]).toEqual(['/rest/v1/rpc/record_parcel_feedback', { method: 'POST', body: { p_feedback: feedback } }]);
    expect(request.mock.calls[3]).toEqual(['/rest/v1/rpc/forget_old_parcel_feedback', { method: 'POST', body: {} }]);
  });

  it('counts a shop page the reader didn\'t understand, keeps a page sent and deletes old ones, through functions', async () => {
    const client = service();
    const census = { shop: 'amazon', site: 'amazon.fr', page: 'orders', fingerprint: '0a1b2c3d' };
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce(null).mockResolvedValueOnce('stored').mockResolvedValueOnce('full').mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ census: 4, samples: 1 }).mockResolvedValueOnce(null);
    await expect(client.recordShopPageCensus(census)).resolves.toBeUndefined();
    await expect(client.recordShopPageSample(census)).resolves.toBe('stored');
    await expect(client.recordShopPageSample(census)).resolves.toBe('full');
    await expect(client.recordShopPageSample(census)).rejects.toThrow('shop page');
    await expect(client.forgetOldShopPages()).resolves.toEqual({ census: 4, samples: 1 });
    await expect(client.forgetOldShopPages()).resolves.toEqual({ census: 0, samples: 0 });
    expect(request.mock.calls[0]).toEqual(['/rest/v1/rpc/record_shop_page_census', { method: 'POST', body: { p_census: census } }]);
    expect(request.mock.calls[1]).toEqual(['/rest/v1/rpc/record_shop_page_sample', { method: 'POST', body: { p_sample: census } }]);
    expect(request.mock.calls[4]).toEqual(['/rest/v1/rpc/forget_old_shop_pages', { method: 'POST', body: {} }]);
  });

  it('reads the parcels an account follows under some numbers, and keeps an email\'s twin numbers, through functions', async () => {
    const client = service();
    const owner = '5b000000-0000-4000-a000-000000000001';
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce([{ tracking_number: 'LP00000000000001', package_id: 'parcel-1' }, { tracking_number: null, package_id: 'x' }])
      .mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    await expect(client.accountTrackingNumbers(owner, [])).resolves.toEqual(new Map());
    await expect(client.accountTrackingNumbers(owner, ['LP00000000000001', 'JJD000390000000001']))
      .resolves.toEqual(new Map([['LP00000000000001', 'parcel-1']]));
    await expect(client.recordTwinNumbers(owner, 'parcel-1', 'LP00000000000001', 'JJD000390000000001')).resolves.toBe(true);
    await expect(client.recordTwinNumbers(owner, 'parcel-2', 'LP00000000000001', 'JJD000390000000001')).resolves.toBe(false);
    expect(request.mock.calls[0]).toEqual(['/rest/v1/rpc/account_tracking_numbers',
      { method: 'POST', body: { p_user_id: owner, p_numbers: ['LP00000000000001', 'JJD000390000000001'] } }]);
    expect(request.mock.calls[1]).toEqual(['/rest/v1/rpc/record_twin_numbers',
      { method: 'POST', body: { p_user_id: owner, p_package_id: 'parcel-1', p_earlier: 'LP00000000000001', p_later: 'JJD000390000000001' } }]);
  });

  it("reads an account's twin numbers for its export, oldest first", async () => {
    const client = service();
    const owner = '5b000000-0000-4000-a000-000000000001';
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([
      { package_id: 'parcel-1', earlier: 'LP00000000000001', later: 'JJD000390000000001', created_at: '2026-11-24T13:10:00+00:00' },
      { package_id: 'parcel-2', earlier: 'LP00000000000002', later: null, created_at: '2026-11-24T13:11:00+00:00' },
    ]).mockResolvedValueOnce(null);
    await expect(client.twinNumbers(owner)).resolves.toEqual([
      { packageId: 'parcel-1', earlier: 'LP00000000000001', later: 'JJD000390000000001', createdAt: '2026-11-24T13:10:00+00:00' },
    ]);
    await expect(client.twinNumbers(owner)).resolves.toEqual([]);
    expect(request.mock.calls[0]).toEqual([`/rest/v1/package_twin_numbers?select=package_id%2Cearlier%2Clater%2Ccreated_at&user_id=eq.${owner}&order=created_at.asc%2Cpackage_id.asc`]);
  });

  it('deletes the review entries of numbers no parcel follows any more through a function', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce({ cases: 2, signals: 1 }).mockResolvedValueOnce(null);
    await expect(client.forgetUnfollowedTrackingReview()).resolves.toEqual({ cases: 2, signals: 1 });
    await expect(client.forgetUnfollowedTrackingReview()).resolves.toEqual({ cases: 0, signals: 0 });
    expect(request).toHaveBeenCalledWith('/rest/v1/rpc/forget_unfollowed_tracking_review', { method: 'POST', body: {} });
  });

  it('rewrites the usage counts through a function', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(null);
    await client.recordUsageMetrics();
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/record_usage_metrics', { method: 'POST', body: {}, timeoutMs: 60_000 });
  });

  it('says where a lookup was made through a function, its link in the body', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(null);
    await client.markLookupApp('k7Qm2xHd9RtW', 'android');
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/note_lookup_app',
      { method: 'POST', body: { p_link_id: 'k7Qm2xHd9RtW', p_app: 'android' } });
  });

  it('counts the measures of every carrier through a function', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(null);
    await client.recordCarrierQuality();
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/record_carrier_quality', { method: 'POST', body: {}, timeoutMs: 60_000 });
    request.mockResolvedValueOnce('2025-10-29 (23514)');
    await expect(client.recordCarrierQuality()).rejects.toThrow('Daily measures not counted: 2025-10-29 (23514)');
  });

  it('changes a link and its alerts through functions, with ids, key hashes and endpoints in request bodies', async () => {
    const client = service();
    const hash = 'a'.repeat(64);
    const endpoint = 'https://fcm.googleapis.com/fcm/send/synthetic-alert';
    const found = { link: { id: 'k7Qm2xHd9RtW', owner: true }, package: { id: 'package-1' } };
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce({ ...found, transition: 'stopped' })
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce('added')
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce('renamed')
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);
    const alert = { endpoint, p256dh: 'synthetic-key', auth: 'synthetic-auth', locale: 'fr', preset: 'important' };

    await expect(client.updateParcelLink('k7Qm2xHd9RtW', hash, { shared: false })).resolves.toEqual({ ...found, transition: 'stopped' });
    await expect(client.updateParcelLink('k7Qm2xHd9RtW', hash, { showNumber: true, gift: false })).resolves.toBeNull();
    await expect(client.addParcelLinkAlert('k7Qm2xHd9RtW', null, alert)).resolves.toBe('added');
    await expect(client.addParcelLinkAlert('k7Qm2xHd9RtW', hash, alert)).resolves.toBeNull();
    await expect(client.addParcelLinkAlert('k7Qm2xHd9RtW', hash, alert)).rejects.toThrow('alert');
    await expect(client.removeParcelLinkAlert('k7Qm2xHd9RtW', endpoint)).resolves.toBe(true);
    await expect(client.removeParcelLinkAlert('k7Qm2xHd9RtW', endpoint)).resolves.toBe(false);

    expect(request.mock.calls.map(([path]) => path)).toEqual([
      '/rest/v1/rpc/update_parcel_link', '/rest/v1/rpc/update_parcel_link', '/rest/v1/rpc/add_parcel_link_alert',
      '/rest/v1/rpc/add_parcel_link_alert', '/rest/v1/rpc/add_parcel_link_alert',
      '/rest/v1/rpc/remove_parcel_link_alert', '/rest/v1/rpc/remove_parcel_link_alert',
    ]);
    // A value left out is sent as null: the database keeps what it has.
    expect(request.mock.calls[0][1]).toEqual({ method: 'POST', body: {
      p_link_id: 'k7Qm2xHd9RtW', p_owner_key_hash: hash, p_show_number: null, p_gift: null, p_shared: false, p_gift_words: null,
    } });
    expect(request.mock.calls[1][1]!.body).toMatchObject({ p_show_number: true, p_gift: false, p_shared: null });
    expect(request.mock.calls[2][1]).toEqual({ method: 'POST', body: {
      p_link_id: 'k7Qm2xHd9RtW', p_owner_key_hash: null, p_endpoint: endpoint, p_p256dh: 'synthetic-key',
      p_auth: 'synthetic-auth', p_locale: 'fr', p_preset: 'important', p_timezone: null,
    } });
    expect(request.mock.calls[5][1]).toEqual({ method: 'POST', body: { p_link_id: 'k7Qm2xHd9RtW', p_endpoint: endpoint } });
  });

  it('asks whether a browser still has its alert on a link by the link and its endpoint', async () => {
    const client = service();
    const endpoint = 'https://fcm.googleapis.com/fcm/send/synthetic-alert';
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'alert-1' }]).mockResolvedValueOnce([]);
    await expect(client.parcelLinkAlertActive('k7Qm2xHd9RtW', endpoint)).resolves.toBe(true);
    await expect(client.parcelLinkAlertActive('k7Qm2xHd9RtW', endpoint)).resolves.toBe(false);
    expect(request.mock.calls[0][0]).toMatch(/^\/rest\/v1\/parcel_link_alerts\?/);
    expect(Object.fromEntries(params(request.mock.calls[0][0]))).toEqual({
      select: 'id', link_id: 'eq.k7Qm2xHd9RtW', endpoint: `eq.${endpoint}`, limit: '1',
    });
  });

  it('reads the alert queue, and records what an alert handled by its id', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue([{ alert_id: 'alert-1' }]);
    await expect(client.listPendingParcelLinkAlerts()).resolves.toEqual([{ alert_id: 'alert-1' }]);
    await client.recordParcelLinkAlertDeliveries('alert-1', ['event-1', 'event-2']);
    await client.recordParcelLinkAlertDeliveries('alert-1', []);
    await client.setParcelLinkAlertFailures('alert-1', 2);
    await client.deleteParcelLinkAlert('alert-1');
    expect(request).toHaveBeenCalledTimes(4);
    expect(request.mock.calls[0][0]).toMatch(/^\/rest\/v1\/pending_parcel_link_alerts\?/);
    expect(params(request.mock.calls[0][0]).get('order')).toBe('event_created_at.asc');
    expect(request.mock.calls[1]).toEqual(['/rest/v1/parcel_link_alert_deliveries?on_conflict=alert_id%2Cevent_id', {
      method: 'POST',
      body: [{ alert_id: 'alert-1', event_id: 'event-1' }, { alert_id: 'alert-1', event_id: 'event-2' }],
      prefer: 'resolution=ignore-duplicates,return=minimal',
    }]);
    expect(request.mock.calls[2]).toEqual(['/rest/v1/parcel_link_alerts?id=eq.alert-1', {
      method: 'PATCH', body: { failures: 2 }, prefer: 'return=minimal',
    }]);
    expect(request.mock.calls[3]).toEqual(['/rest/v1/parcel_link_alerts?id=eq.alert-1', { method: 'DELETE', prefer: 'return=minimal' }]);
  });

  it('asks a queue whether one scan still waits for the receiver and the address it was read with', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ event_id: 'event-1', endpoint: 'https://push.example/1' }]).mockResolvedValueOnce([])
      .mockResolvedValue([{ event_id: 'event-1', app_endpoint: 'https://push.example/up?id=3' }]);
    const event = { event_id: 'event-1', package_id: 'package-1' };
    await expect(client.stillPending('pending_push_notifications', { ...event, subscription_id: 'browser-1', endpoint: 'https://push.example/1' })).resolves.toBe(true);
    await expect(client.stillPending('pending_native_push_notifications', { ...event, device_id: 'phone-1', endpoint: null })).resolves.toBe(false);
    await expect(client.stillPending('pending_parcel_link_alerts', { ...event, alert_id: 'alert-1', endpoint: null, app_endpoint: 'https://push.example/up?id=2' }))
      .resolves.toBe(false);
    expect(request.mock.calls.map(([path]) => [path.split('?')[0], Object.fromEntries(params(path))])).toEqual([
      ['/rest/v1/pending_push_notifications', { subscription_id: 'eq.browser-1', event_id: 'eq.event-1', select: 'event_id,endpoint', limit: '1' }],
      ['/rest/v1/pending_native_push_notifications', { device_id: 'eq.phone-1', event_id: 'eq.event-1', select: 'event_id', limit: '1' }],
      ['/rest/v1/pending_parcel_link_alerts', { alert_id: 'eq.alert-1', event_id: 'eq.event-1', select: 'event_id,app_endpoint', limit: '1' }],
    ]);
  });

  it('puts a phone away, or ends its alert, only while it has the UnifiedPush address given', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue(null);
    await client.updateNativePushDevice('phone-1', { last_error: null });
    await client.updateNativePushDevice('phone-1', { last_error: null }, 'https://push.example/up?id=1');
    await client.deleteParcelLinkAlert('alert-1', 'https://push.example/up?id=1');
    expect(request.mock.calls.map(([path, options]) => [options?.method, path.split('?')[0], Object.fromEntries(params(path))])).toEqual([
      ['PATCH', '/rest/v1/native_push_devices', { id: 'eq.phone-1' }],
      ['PATCH', '/rest/v1/native_push_devices', { id: 'eq.phone-1', endpoint: 'eq.https://push.example/up?id=1' }],
      ['DELETE', '/rest/v1/parcel_link_alerts', { id: 'eq.alert-1', app_endpoint: 'eq.https://push.example/up?id=1' }],
    ]);

    // An address kept from before there was a limit doesn't fit in a filter: refused by the gateway, it would stop the queue.
    const long = `https://push.example/${':'.repeat(3_000)}`;
    request.mockClear();
    await client.updateNativePushDevice('phone-1', { last_error: null }, long);
    await client.deleteParcelLinkAlert('alert-1', long);
    expect(request.mock.calls.map(([path]) => path)).toEqual(['/rest/v1/native_push_devices?id=eq.phone-1', '/rest/v1/parcel_link_alerts?id=eq.alert-1']);
  });

  it.each([
    ['a browser', 'recordPushDeliveries', '/rest/v1/push_deliveries?on_conflict=subscription_id%2Cevent_id', 'subscription_id'],
    ['a device', 'recordNativePushDeliveries', '/rest/v1/native_push_deliveries?on_conflict=device_id%2Cevent_id', 'device_id'],
    ['an alert', 'recordParcelLinkAlertDeliveries', '/rest/v1/parcel_link_alert_deliveries?on_conflict=alert_id%2Cevent_id', 'alert_id'],
  ] as const)('records what %s was told scan by scan when one went since the queue was read, skipping the ones gone', async (_name, method, path, receiver) => {
    const client = service();
    const record = (eventIds: string[]) => client[method]('receiver-1', eventIds);
    const gone = () => new SupabaseError('Supabase POST request failed (409)', 409, '23503');
    const request = vi.spyOn(client, 'request')
      .mockRejectedValueOnce(gone()).mockResolvedValueOnce(null).mockRejectedValueOnce(gone()).mockResolvedValueOnce(null);
    await record(['event-1', 'event-2', 'event-3']);
    expect(request.mock.calls[1]).toEqual([path, {
      method: 'POST', body: [{ [receiver]: 'receiver-1', event_id: 'event-1' }], prefer: 'resolution=ignore-duplicates,return=minimal',
    }]);
    expect(request.mock.calls.map(([, init]) => (init!.body as JsonObject[]).map((row) => row.event_id))).toEqual([
      ['event-1', 'event-2', 'event-3'], ['event-1'], ['event-2'], ['event-3'],
    ]);

    // A device signed out, an alert gone with its link, or its one scan gone, leaves nothing to record.
    request.mockReset().mockRejectedValue(gone());
    await expect(record(['event-1'])).resolves.toBeUndefined();
    await expect(record(['event-1', 'event-2'])).resolves.toBeUndefined();
    expect(request).toHaveBeenCalledTimes(4);

    // Any other refusal still fails the record, whole or scan by scan.
    request.mockReset().mockRejectedValueOnce(new SupabaseError('down', 503));
    await expect(record(['event-1', 'event-2'])).rejects.toThrow('down');
    request.mockReset().mockRejectedValueOnce(gone()).mockRejectedValueOnce(new SupabaseError('down', 503));
    await expect(record(['event-1', 'event-2'])).rejects.toThrow('down');
  });

  it('reads the numbers of the alerts\' parcels only for the links that hide them', async () => {
    const client = service();
    const parcel = { tracking_number: 'TESTPARCEL983456', carrier_data: { delivery_tracking_number: 'TESTPOST987654321' } };
    const request = vi.spyOn(client, 'request').mockResolvedValue([
      { id: 'k7Qm2xHd9RtW', package: parcel }, { id: 'm8Rn3yJe4SuX', package: null },
    ]);
    await expect(client.numberHidingParcels(['k7Qm2xHd9RtW', 'm8Rn3yJe4SuX', 'k7Qm2xHd9RtW']))
      .resolves.toEqual(new Map([['k7Qm2xHd9RtW', parcel]]));
    const [path] = request.mock.calls[0]!;
    expect(path).toMatch(/^\/rest\/v1\/parcel_links\?/);
    expect(Object.fromEntries(params(path))).toEqual({
      id: 'in.(k7Qm2xHd9RtW,m8Rn3yJe4SuX)', show_number: 'is.false', select: 'id,package:packages(tracking_number,carrier,current_stage,carrier_data,last_status_text,tracking_events(description,location))',
    });
  });

  it('reads the recipient details of the alerts\' parcels and their scans\' marks, and nothing else of their carrier data', async () => {
    const client = service();
    const details = { receiver_name: 'Ada Example', receiver_address: null };
    const request = vi.spyOn(client, 'request').mockResolvedValue([
      { id: 'k7Qm2xHd9RtW', package: details }, { id: 'm8Rn3yJe4SuX', package: null },
    ]);
    await expect(client.linkRecipientDetails(['k7Qm2xHd9RtW', 'm8Rn3yJe4SuX', 'k7Qm2xHd9RtW'], ['receiver_name', 'receiver_address']))
      .resolves.toEqual(new Map([['k7Qm2xHd9RtW', details]]));
    const [path] = request.mock.calls[0]!;
    expect(Object.fromEntries(params(path))).toEqual({
      id: 'in.(k7Qm2xHd9RtW,m8Rn3yJe4SuX)',
      select: 'id,package:packages(receiver_name:carrier_data->receiver_name,receiver_address:carrier_data->receiver_address,'
        + 'tracking_events(stage,description,location,private_words:raw_data->private_words,private_place:raw_data->private_place))',
    });
  });

  it('shares an account\'s parcel under its own token, and reads another account\'s as missing', async () => {
    const user = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const stored = { id: 'k7Qm2xHd9RtW', show_number: true, gift: false, created_at: '2026-10-02T08:00:00+00:00' };
    const share = { id: 'k7Qm2xHd9RtW', showNumber: true, gift: false, createdAt: '2026-10-02T08:00:00+00:00' };
    const request = vi.spyOn(user, 'request')
      .mockResolvedValueOnce(stored)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...stored, created: true })
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);
    await expect(user.packageShare('package-1')).resolves.toEqual(share);
    await expect(user.packageShare('package-1')).resolves.toBeNull();
    await expect(user.sharePackage('package-1', { gift: false })).resolves.toEqual({ ...share, created: true });
    await expect(user.stopPackageShare('package-1')).resolves.toBe(true);
    await expect(user.stopPackageShare('package-1')).resolves.toBe(false);
    expect(request.mock.calls).toEqual([
      ['/rest/v1/rpc/owned_package_share', { method: 'POST', body: { p_package_id: 'package-1' } }],
      ['/rest/v1/rpc/owned_package_share', { method: 'POST', body: { p_package_id: 'package-1' } }],
      ['/rest/v1/rpc/share_owned_package', { method: 'POST', body: { p_package_id: 'package-1', p_show_number: null, p_gift: false, p_gift_words: null } }],
      ['/rest/v1/rpc/stop_owned_package_share', { method: 'POST', body: { p_package_id: 'package-1' } }],
      ['/rest/v1/rpc/stop_owned_package_share', { method: 'POST', body: { p_package_id: 'package-1' } }],
    ]);

    for (const call of [
      () => user.packageShare('package-2'), () => user.sharePackage('package-2', {}), () => user.stopPackageShare('package-2'),
    ]) {
      request.mockRejectedValueOnce(new SupabaseError('refused', 400, 'P0002'));
      await expect(call()).rejects.toMatchObject({ status: 404, message: 'Package not found' });
      request.mockRejectedValueOnce(new SupabaseError('database down', 503));
      await expect(call()).rejects.toMatchObject({ status: 503 });
    }
    request.mockResolvedValueOnce({ show_number: true });
    await expect(user.sharePackage('package-1', {})).rejects.toThrow('shared link');
  });

  it('reads a refused keep as an unknown link and passes other failures on', async () => {
    const user = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const request = vi.spyOn(user, 'request').mockRejectedValueOnce(new SupabaseError('refused', 500, 'P0002'));
    await expect(user.claimParcelLink('k7Qm2xHd9RtW', null, '')).resolves.toBeNull();
    request.mockRejectedValueOnce(new SupabaseError('database down', 503));
    await expect(user.claimParcelLink('k7Qm2xHd9RtW', null, '')).rejects.toThrow('database down');
    request.mockResolvedValueOnce({ outcome: 'stolen' });
    await expect(user.claimParcelLink('k7Qm2xHd9RtW', null, '')).rejects.toThrow('kept parcel');
  });

  it('keeps a parcel quiet or archived in the claim itself, and names neither when it is not', async () => {
    const user = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const request = vi.spyOn(user, 'request').mockResolvedValue({ outcome: 'kept', package_id: 'package-2' });
    await user.claimParcelLink('k7Qm2xHd9RtW', null, '', null, { muted: true, archived: true });
    await user.claimParcelLink('k7Qm2xHd9RtW', null, '', null, { muted: false, archived: false });
    expect(request.mock.calls.map(([, options]) => options)).toEqual([
      { method: 'POST', body: { p_link_id: 'k7Qm2xHd9RtW', p_owner_key_hash: null, p_label: '', p_muted: true, p_archived: true } },
      { method: 'POST', body: { p_link_id: 'k7Qm2xHd9RtW', p_owner_key_hash: null, p_label: '' } },
    ]);
  });
});

describe('tracking audit PostgREST client', () => {
  it('starts and transactionally completes a private sync attempt', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(true);

    await client.startSyncAttempt('attempt-1', {
      package_id: 'package-1',
      trigger: 'package',
      configured_carrier: 'dpd-fr',
    });
    await expect(client.completeSyncAttempt(
      'attempt-1',
      { outcome: 'waiting', completed_at: '2026-08-31T12:00:00Z', duration_ms: 10 },
      [{ sequence: 1, step: 'fetch', status: 'succeeded' }],
    )).resolves.toBe(true);

    expect(request).toHaveBeenNthCalledWith(1, '/rest/v1/tracking_sync_attempts', {
      method: 'POST',
      body: {
        id: 'attempt-1',
        package_id: 'package-1',
        trigger: 'package',
        configured_carrier: 'dpd-fr',
      },
      prefer: 'return=minimal',
    });
    expect(request).toHaveBeenNthCalledWith(2, '/rest/v1/rpc/complete_tracking_sync_attempt', {
      method: 'POST',
      body: {
        p_attempt_id: 'attempt-1',
        p_values: {
          outcome: 'waiting',
          completed_at: '2026-08-31T12:00:00Z',
          duration_ms: 10,
        },
        p_steps: [{ sequence: 1, step: 'fetch', status: 'succeeded' }],
      },
    });
  });

  it('retains a detection number through the service-only support function with a bounded wait', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue(null);
    await client.recordTrackingSupportObservation('0000000047',
      { reasons: ['recognition_unknown'] }, { outcome: 'detection_unknown' },
      new Date('2026-01-01T12:00:00Z'), 'detection:test');
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/record_tracking_support_observation', {
      method: 'POST', timeoutMs: 3_000,
      body: {
        p_tracking_number: '0000000047', p_context: { reasons: ['recognition_unknown'] },
        p_evidence: { outcome: 'detection_unknown' }, p_observed_at: '2026-01-01T12:00:00.000Z',
        p_observation_key: 'detection:test',
      },
    });
  });

  it('records status observations through the service-only function', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue(null);
    const observations = [{
      observation_key: 'a'.repeat(64),
      carrier: 'ctt',
      provider_code: '99',
      description_normalized: 'estado interno 99',
      language_guess: null,
      stage_source: 'none',
      chosen_stage: 'in_transit',
      package_id: 'package-1',
      provider_event_id: 'ctt:abc',
    }];

    await client.recordTrackingStatusObservations([]);
    expect(request).not.toHaveBeenCalled();
    await client.recordTrackingStatusObservations(observations);
    await client.recordTrackingStatusObservations([], ['b'.repeat(64)], 'v1');

    expect(request.mock.calls).toEqual([
      ['/rest/v1/rpc/record_tracking_status_observations', {
        method: 'POST',
        body: { p_observations: observations, p_mapped_keys: [], p_version: null },
      }],
      ['/rest/v1/rpc/record_tracking_status_observations', {
        method: 'POST',
        body: { p_observations: [], p_mapped_keys: ['b'.repeat(64)], p_version: 'v1' },
      }],
    ]);
  });

  it('claims, reads, fixes and finishes a review queue replay', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce('claimed')
      .mockResolvedValueOnce([{ id: 'case-1', tracking_number: 'TEST1234', configured_carrier: null }])
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce('elsewhere');
    const cases = [{ id: 'case-1', configured_carrier: null, note: 'Replay found no gap.' }];

    await expect(client.claimTrackingReviewRun('v1', 600)).resolves.toBe('claimed');
    await expect(client.listOpenTrackingSupportCases(500)).resolves.toEqual([
      { id: 'case-1', tracking_number: 'TEST1234', configured_carrier: null },
    ]);
    await expect(client.fixReplayedTrackingSupportCases('v1', cases)).resolves.toBe(1);
    await client.finishTrackingReviewRun('v1', { cases_replayed: 1, cases_fixed: 1 });
    await expect(client.claimTrackingReviewRun('v1', 600)).rejects.toThrow('Supabase did not return the review run state');

    expect(request.mock.calls.slice(0, 4)).toEqual([
      ['/rest/v1/rpc/claim_tracking_review_run', { method: 'POST', body: { p_version: 'v1', p_lease_seconds: 600 } }],
      ['/rest/v1/tracking_support_cases?select=id%2Ctracking_number%2Cconfigured_carrier%2Cdirect_verified_carrier%2Creasons%2Clast_outcome%2Clast_seen%2Cseen_count&fix_status=eq.open&order=id.asc&limit=500'],
      ['/rest/v1/rpc/fix_replayed_tracking_support_cases', { method: 'POST', body: { p_version: 'v1', p_cases: cases } }],
      ['/rest/v1/rpc/finish_tracking_review_run', {
        method: 'POST', body: { p_version: 'v1', p_result: { cases_replayed: 1, cases_fixed: 1 } },
      }],
    ]);
  });

  it('reads the open status observations and closes the ones still open, a hundred keys at a time', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce([{ observation_key: 'a'.repeat(64), carrier: 'dpd' }])
      .mockResolvedValueOnce(Array.from({ length: 99 }, () => ({})))
      .mockResolvedValueOnce([{}]);
    vi.useFakeTimers({ now: new Date('2026-01-01T12:00:00Z') });
    try {
      await expect(client.listOpenTrackingStatusObservations(1000)).resolves.toEqual([
        { observation_key: 'a'.repeat(64), carrier: 'dpd' },
      ]);
      const keys = Array.from({ length: 101 }, (_, index) => index.toString(16).padStart(64, '0'));
      // Anything but a digest is no key of the app's.
      await expect(client.closeTrackingStatusObservations('v1', {
        resolution: 'ignored', note: 'Synthetic gap.', keys: [...keys, 'x', `${'b'.repeat(63)})`],
      })).resolves.toBe(100);
    } finally {
      vi.useRealTimers();
    }

    expect(request.mock.calls[0]).toEqual([
      '/rest/v1/tracking_status_observations?select=observation_key%2Ccarrier%2Cprovider_code%2Cdescription_normalized'
        + '%2Cchosen_stage%2Clast_seen_version&reviewed_at=is.null&order=last_seen.desc&limit=1000',
    ]);
    const closings = request.mock.calls.slice(1).map(([path, options]) => {
      const params = new URL(`https://database.example${path}`).searchParams;
      return [params.get('observation_key')!.slice(4, -1).split(',').length, params.get('reviewed_at'), options];
    });
    const body = {
      reviewed_at: '2026-01-01T12:00:00.000Z', resolution: 'ignored', reviewed_version: 'v1', review_note: 'Synthetic gap.',
    };
    expect(closings).toEqual([
      [100, 'is.null', { method: 'PATCH', body, prefer: 'return=representation' }],
      [1, 'is.null', { method: 'PATCH', body, prefer: 'return=representation' }],
    ]);
  });

  it('expires the open wording last seen before the cutoff, a carrier’s or one a universal provider relays', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue([{}, {}]);
    vi.useFakeTimers({ now: new Date('2026-01-09T12:00:00Z') });
    try {
      await expect(client.expireTrackingStatusObservations('v1', new Date('2026-01-01T12:00:00Z'))).resolves.toBe(2);
    } finally {
      vi.useRealTimers();
    }
    expect(request).toHaveBeenCalledExactlyOnceWith(
      '/rest/v1/tracking_status_observations?reviewed_at=is.null'
        + '&last_seen=lt.2026-01-01T12%3A00%3A00.000Z&select=observation_key',
      {
        method: 'PATCH',
        body: {
          reviewed_at: '2026-01-09T12:00:00.000Z', resolution: 'expired', reviewed_version: 'v1',
          review_note: 'No check showed this wording for 8 days.',
        },
        prefer: 'return=representation',
      },
    );
  });

  it('returns audit maintenance counts', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(client, 'request').mockResolvedValue([{ abandoned: 2, purged: 7 }]);

    await expect(client.maintainSyncAudit()).resolves.toEqual({ abandoned: 2, purged: 7 });
  });
});

describe('owner package PostgREST client', () => {
  it('looks up duplicates by normalized tracking number', async () => {
    const client = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const request = vi.spyOn(client, 'request').mockResolvedValue([{ id: 'package-1' }]);

    await expect(client.getPackageByTrackingNumber('FR3182317025'))
      .resolves.toEqual({ id: 'package-1' });

    expect(request).toHaveBeenCalledWith(expect.stringMatching(
      /^\/rest\/v1\/packages\?select=.*&tracking_number=eq\.FR3182317025&limit=1$/,
    ));
  });

  it('says whether the account follows a number, its parcel\'s own or one merged into it, by an id alone', async () => {
    const client = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'package-1' }]).mockResolvedValueOnce([]);

    await expect(client.followsNumber('FR3182317025')).resolves.toBe(true);
    await expect(client.followsNumber('FR3182317025')).resolves.toBe(false);

    expect(Object.fromEntries(new URL(String(request.mock.calls[0]![0]), 'https://database.example').searchParams)).toEqual({
      select: 'id',
      or: '(tracking_number.eq."FR3182317025",or(carrier_data->>original_tracking_number.eq."FR3182317025",'
        + 'carrier_data->>merged_tracking_number.eq."FR3182317025"))',
      limit: '1',
    });
  });

  it('changes carriers through the owner-scoped reset RPC', async () => {
    const client = new SupabaseUserClient('https://database.example', 'public-key', 'token');
    const request = vi.spyOn(client, 'request').mockResolvedValue(true);

    await expect(client.changePackageCarrier(
      'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      'mondial-relay',
      null,
      '59650',
    )).resolves.toBe(true);

    expect(request).toHaveBeenCalledWith('/rest/v1/rpc/change_owned_package_carrier_with_digits', {
      method: 'POST',
      body: {
        p_package_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        p_carrier: 'mondial-relay',
        p_tracking_url: null,
        p_dpd_postcode: '59650', p_phone_digits: null,
      },
    });
  });
});

describe('delivery emails', () => {
  // Synthetic identifiers only.
  const owner = '5b000000-0000-4000-a000-000000000001';
  const parcel = '5b000000-0000-4000-a000-000000000002';
  const service = () => new SupabaseServiceClient('https://database.example', 'service-key');
  const user = () => new SupabaseUserClient('https://database.example', 'public-key', 'token');

  it('claims what must be sent now in one call, with the allowances', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue({
      send: [
        { id: 'claim-1', package_id: parcel, user_id: owner, event_id: 'scan-1', stage: 'ready_for_pickup', timezone: 'Europe/Paris', clock: '12', distance: 'mi', delivered_time: 'date' },
        { id: 'claim-2', package_id: 'parcel-2', user_id: owner, event_id: 'scan-2', timezone: null, clock: null, distance: 'yd', delivered_time: 'sometime' },
      ],
      account_cap: 2,
      service_cap: 1,
    });
    await expect(client.claimDeliveryEmails(20, 5, 80)).resolves.toEqual({
      send: [
        { id: 'claim-1', packageId: parcel, userId: owner, stage: 'ready_for_pickup', timezone: 'Europe/Paris', clock: '12', distance: 'mi', deliveredTime: 'date' },
        // A claim without a stage is a delivery, as before pickups were emailed. Without a time zone or a known kind of
        // time, the email says less rather than something wrong; without a clock or units it writes its language's.
        { id: 'claim-2', packageId: 'parcel-2', userId: owner, stage: 'delivered', timezone: 'Europe/Zurich', clock: null, distance: null, deliveredTime: 'none' },
      ],
      accountCap: 2,
      serviceCap: 1,
    });
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/claim_delivery_emails', {
      method: 'POST', body: { p_limit: 20, p_per_account: 5, p_per_day: 80, p_stages: ['delivered', 'ready_for_pickup'] },
    });
    request.mockResolvedValue({ send: [] });
    await expect(client.claimDeliveryEmails(20, 5, 80)).resolves.toEqual({ send: [], accountCap: 0, serviceCap: 0 });
    for (const unexpected of [null, [], { send: 'none' }]) {
      request.mockResolvedValue(unexpected);
      await expect(client.claimDeliveryEmails(20, 5, 80)).rejects.toThrow('did not return the delivery emails');
    }
  });

  it('claims a reminder of a last day to collect with the same allowances', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue({
      send: [{ id: 'claim-1', package_id: parcel, user_id: owner, event_id: null, stage: 'last_day', timezone: 'Europe/Paris', delivered_time: 'none' }],
    });
    await expect(client.claimLastDayEmail(5, 80)).resolves.toEqual({
      send: [{ id: 'claim-1', packageId: parcel, userId: owner, stage: 'last_day', timezone: 'Europe/Paris', clock: null, distance: null, deliveredTime: 'none' }],
      accountCap: 0, serviceCap: 0,
    });
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/claim_last_day_email', { method: 'POST', body: { p_per_account: 5, p_per_day: 80 } });
  });

  it('reads who to remind of a last day to collect, and says how each is reminded', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue([
      { package_id: parcel, user_id: owner, alert_id: null, last_day: '2026-12-28', timezone: 'Europe/Paris', joined_at: '2026-12-18T08:00:00+00:00', ready_at: '2026-12-21T12:00:00+00:00', asked_at: null, answered_at: null },
      { package_id: parcel, user_id: null, alert_id: 'alert-1', last_day: '2026-12-28', timezone: null, joined_at: null, ready_at: null, asked_at: '2026-12-27T08:31:00+00:00', answered_at: '2026-12-27T08:31:09+00:00' },
    ]);
    const readers = await client.pickupReminderReaders(true);
    expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/pickup_reminder_readers', { method: 'POST', body: { p_email: true } });
    expect(readers).toEqual([
      { packageId: parcel, userId: owner, alertId: null, lastDay: '2026-12-28', timezone: 'Europe/Paris', joinedAt: Date.parse('2026-12-18T08:00:00Z'), readyAt: Date.parse('2026-12-21T12:00:00Z'), askedAt: null, answeredAt: null },
      { packageId: parcel, userId: null, alertId: 'alert-1', lastDay: '2026-12-28', timezone: null, joinedAt: null, readyAt: null, askedAt: Date.parse('2026-12-27T08:31:00Z'), answeredAt: Date.parse('2026-12-27T08:31:09Z') },
    ]);
    request.mockResolvedValueOnce('email').mockResolvedValueOnce(null);
    const until = new Date('2026-12-27T23:00:00Z');
    await expect(client.queuePickupReminder(readers[0]!, until, true)).resolves.toBe('email');
    expect(request).toHaveBeenLastCalledWith('/rest/v1/rpc/queue_pickup_reminder', {
      method: 'POST', body: { p_package_id: parcel, p_alert_id: null, p_last_day: '2026-12-28', p_expires_at: '2026-12-27T23:00:00.000Z', p_email: true },
    });
    await expect(client.queuePickupReminder(readers[1]!, until, true)).resolves.toBeNull();
  });

  it('ends a claim with its outcome and a reason code', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(true).mockResolvedValueOnce(true).mockResolvedValue(false);
    await expect(client.finishDeliveryEmail('claim-1', 'sent')).resolves.toBe(true);
    await expect(client.finishDeliveryEmail('claim-1', 'failed', 'smtp')).resolves.toBe(true);
    await expect(client.finishDeliveryEmail('claim-1', 'skipped', 'no_address')).resolves.toBe(false);
    expect(request.mock.calls).toEqual([
      ['/rest/v1/rpc/finish_delivery_email', { method: 'POST', body: { p_id: 'claim-1', p_status: 'sent', p_reason: null } }],
      ['/rest/v1/rpc/finish_delivery_email', { method: 'POST', body: { p_id: 'claim-1', p_status: 'failed', p_reason: 'smtp' } }],
      ['/rest/v1/rpc/finish_delivery_email', { method: 'POST', body: { p_id: 'claim-1', p_status: 'skipped', p_reason: 'no_address' } }],
    ]);
  });

  it('switches an account\'s email by its id, sent in the body', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(false).mockResolvedValueOnce(true).mockResolvedValue(null);
    await expect(client.setDeliveryEmail(owner, false)).resolves.toBe(false);
    await expect(client.setDeliveryEmail(owner, true)).resolves.toBe(true);
    // No such account.
    await expect(client.setDeliveryEmail(owner, false)).resolves.toBeNull();
    expect(request.mock.calls[0]).toEqual(['/rest/v1/rpc/set_delivery_email', { method: 'POST', body: { p_user_id: owner, p_enabled: false } }]);
    expect(request.mock.calls.every(([path]) => !String(path).includes(owner))).toBe(true);
  });

  it('reads what an email to an account needs from the Auth server', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValue({
      id: owner, email: 'alex@example.com', email_confirmed_at: '2026-09-01T08:00:00Z',
      user_metadata: { locale: 'fr', name: 'never read' }, app_metadata: { provider: 'email' },
    });
    await expect(client.getAuthAccount(owner)).resolves.toEqual({ email: 'alex@example.com', emailConfirmed: true, locale: 'fr' });
    expect(request).toHaveBeenCalledExactlyOnceWith(`/auth/v1/admin/users/${owner}`);
    request.mockResolvedValue({ id: owner, email: 'alex@example.com', email_confirmed_at: null, user_metadata: null });
    await expect(client.getAuthAccount(owner)).resolves.toEqual({ email: 'alex@example.com', emailConfirmed: false, locale: null });
    request.mockResolvedValue({ id: owner, email: '', user_metadata: { locale: 42 } });
    await expect(client.getAuthAccount(owner)).resolves.toEqual({ email: null, emailConfirmed: false, locale: null });
    // An account that is gone, and an answer that is not an account.
    request.mockRejectedValueOnce(new SupabaseError('Supabase GET request failed (404)', 404));
    await expect(client.getAuthAccount(owner)).resolves.toBeNull();
    request.mockResolvedValue({ users: [] });
    await expect(client.getAuthAccount(owner)).resolves.toBeNull();
    // The Auth server not answering is a failure, not a missing account.
    request.mockRejectedValue(new SupabaseError('Supabase GET request failed (503)', 503));
    await expect(client.getAuthAccount(owner)).rejects.toThrow('503');
  });

  it('loads an account\'s parcel in the shape the API gives its owner', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: parcel }]).mockResolvedValue([]);
    await expect(client.getOwnedPackage(parcel, owner)).resolves.toEqual({ id: parcel });
    await expect(client.getOwnedPackage(parcel, owner)).resolves.toBeNull();
    const params = new URL(`https://database.example${request.mock.calls[0]![0]}`).searchParams;
    expect(params.get('id')).toBe(`eq.${parcel}`);
    expect(params.get('user_id')).toBe(`eq.${owner}`);
    const owned = user();
    const ownerRequest = vi.spyOn(owned, 'request').mockResolvedValue([{ id: parcel }]);
    await owned.getPackage(parcel);
    // The owner's own read adds whether it is to verify and the note; an assistant's asks for the note (tools.ts).
    expect(`${params.get('select')},verify_until,${NOTE_EMBED}`).toBe(new URL(`https://database.example${ownerRequest.mock.calls[0]![0]}`).searchParams.get('select'));
    await client.getOwnedPackage(parcel, owner, { note: true });
    expect(new URL(`https://database.example${request.mock.calls[2]![0]}`).searchParams.get('select'))
      .toBe(`${params.get('select')},${ASSISTANT_NOTE_EMBED}`);
  });

  it('saves the email choice only when a request makes one', async () => {
    const client = user();
    const request = vi.spyOn(client, 'request').mockResolvedValue({ enabled_stages: ['delivered'], email_on_delivery: true });
    const base = { p_set_quiet: true, p_enabled_stages: ['delivered'], p_quiet_hours_start: null, p_quiet_hours_end: null, p_timezone: 'Europe/Zurich' };
    await client.setNotificationPreferences(['delivered'], null, null, 'Europe/Zurich');
    await client.setNotificationPreferences(['delivered'], null, null, 'Europe/Zurich', null);
    await client.setNotificationPreferences(['delivered'], null, null, 'Europe/Zurich', true);
    await client.setNotificationPreferences(['delivered'], null, null, 'Europe/Zurich', false);
    await client.setNotificationPreferences(['delivered'], null, null, 'Europe/Zurich', null, null, '12', 'mi');
    expect(request.mock.calls.map(([, options]) => options!.body)).toEqual([
      // The four arguments every server before this one sent: the stored choice stays.
      base, base, { ...base, p_email_on_delivery: true }, { ...base, p_email_on_delivery: false },
      // The clock and units only when an app sends them.
      { ...base, p_clock: '12', p_distance: 'mi' },
    ]);
    // Every save patches the row, which records whether it sent a time zone.
    expect(new Set(request.mock.calls.map(([path]) => path))).toEqual(new Set(['/rest/v1/rpc/patch_owned_notification_preferences']));
  });

  it('reads Peek AI as shown until the account switches it off', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ show_peek_ai: false }]).mockResolvedValueOnce([{ show_peek_ai: true }])
      .mockResolvedValueOnce([]);
    await expect(client.accountReader('account')).resolves.toMatchObject({ showPeekAi: false });
    await expect(client.accountReader('account')).resolves.toMatchObject({ showPeekAi: true });
    await expect(client.accountReader('account')).resolves.toMatchObject({ showPeekAi: true });
    expect(new URL(`https://database.example${request.mock.calls[0]![0]}`).searchParams.get('user_id')).toBe('eq.account');
  });

  it('reads the lookup country of the account\'s newest parcel that has one', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ country: 'CH' }]).mockResolvedValueOnce([]);
    await expect(client.latestLookupCountry('account')).resolves.toBe('CH');
    await expect(client.latestLookupCountry('account')).resolves.toBeNull();
    const search = new URL(`https://database.example${request.mock.calls[0]![0]}`).searchParams;
    expect(Object.fromEntries(search)).toEqual({
      select: 'country:carrier_data->>lookup_country_hint', user_id: 'eq.account',
      'carrier_data->>lookup_country_hint': 'not.is.null', order: 'created_at.desc', limit: '1',
    });
  });

  it('reads no time zone for an account whose saves sent none', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(client, 'request').mockResolvedValueOnce([{ timezone: 'America/New_York', timezone_chosen: true }])
      .mockResolvedValueOnce([{ timezone: 'Europe/Zurich', timezone_chosen: false }]).mockResolvedValueOnce([]);
    await expect(client.accountReader('account')).resolves.toMatchObject({ timeZone: 'America/New_York' });
    await expect(client.accountReader('account')).resolves.toMatchObject({ timeZone: null });
    await expect(client.accountReader('account')).resolves.toMatchObject({ timeZone: null });
  });

  it('reads the email choice with the preferences, and says never chosen without a row', async () => {
    const client = user();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ enabled_stages: ['delivered'], email_on_delivery: false }]).mockResolvedValue([]);
    await expect(client.getNotificationPreferences()).resolves.toMatchObject({ email_on_delivery: false });
    await expect(client.getNotificationPreferences()).resolves.toMatchObject({ email_on_delivery: null, timezone: 'Europe/Zurich' });
    expect(new URL(`https://database.example${request.mock.calls[0]![0]}`).searchParams.get('select'))
      .toBe('enabled_stages,quiet_hours_start,quiet_hours_end,timezone,email_on_delivery,mark_new_updates,clock,distance,show_peek_ai,'
        + 'delivery_postcode,delivery_postcode_country');
  });

  it('leaves a parcel out of the email through the owner-scoped RPC', async () => {
    const client = user();
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(true).mockResolvedValue(false);
    await client.updatePackage(parcel, { email_muted: true });
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/set_owned_package_email_muted', {
      method: 'POST', body: { p_package_id: parcel, p_muted: true },
    });
    // Another account's parcel, or none.
    await expect(client.updatePackage(parcel, { email_muted: false })).rejects.toMatchObject({ status: 404 });
    for (const values of [{ email_muted: 'yes' }, { email_muted: true, notifications_muted: true }, { owned_since: '2026-10-03T00:00:00Z' }]) {
      await expect(client.updatePackage(parcel, values)).rejects.toThrow('approved mutation');
    }
  });

  it('lists the emails an account was sent, for its export', async () => {
    const client = user();
    const request = vi.spyOn(client, 'request').mockResolvedValue([
      { package_id: parcel, stage: 'delivered', sent_at: '2026-10-03T12:13:00+00:00' },
      { package_id: parcel, stage: 'ready_for_pickup', sent_at: '2026-10-02T16:20:00+00:00' },
      { package_id: parcel, stage: 'last_day', sent_at: '2026-10-01T08:00:00+00:00' },
      { package_id: null, stage: 'delivered', sent_at: '2026-09-30T09:00:00+00:00' },
      { package_id: parcel, stage: 'delivered', sent_at: null },
    ]);
    await expect(client.listDeliveryEmails()).resolves.toEqual([
      { packageId: parcel, stage: 'delivered', sentAt: '2026-10-03T12:13:00+00:00' },
      { packageId: parcel, stage: 'ready_for_pickup', sentAt: '2026-10-02T16:20:00+00:00' },
      { packageId: parcel, stage: 'last_day', sentAt: '2026-10-01T08:00:00+00:00' },
      { packageId: null, stage: 'delivered', sentAt: '2026-09-30T09:00:00+00:00' },
    ]);
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/owned_delivery_emails', { method: 'POST', body: {} });
  });
});

describe('notification reads', () => {
  it('reads when parcels joined their accounts, a page of ids at a time, from their creation when unrecorded', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const ids = Array.from({ length: 101 }, (_, index) => `package-${index}`);
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce([
        { id: 'package-0', created_at: '2026-09-01T08:00:00Z', owned_since: '2026-10-01T08:00:00Z' },
        { id: 'package-1', created_at: '2026-09-02T08:00:00Z', owned_since: null },
      ])
      .mockResolvedValueOnce([{ id: 'package-100', created_at: '2026-09-03T08:00:00Z' }]);
    await expect(client.packageJoinTimes([...ids, 'package-0'])).resolves.toEqual(new Map([
      ['package-0', '2026-10-01T08:00:00Z'], ['package-1', '2026-09-02T08:00:00Z'], ['package-100', '2026-09-03T08:00:00Z'],
    ]));
    const pages = request.mock.calls.map(([path]) => new URL(`https://database.example${String(path)}`).searchParams);
    expect(pages.map((page) => page.get('id')!.slice(4, -1).split(',').length)).toEqual([100, 1]);
    expect(pages[0]!.get('select')).toBe('id,created_at,owned_since');
  });

  it('reads when the estimates of parcels changed last, a page of ids at a time', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const ids = Array.from({ length: 101 }, (_, index) => `package-${index}`);
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce([{ id: 'package-1', expected_delivery_changed_at: '2026-10-01T08:00:00Z' }, { id: 7 }]).mockResolvedValueOnce([]);
    await expect(client.estimateTimes([...ids, 'package-0'])).resolves.toEqual(new Map([['package-1', '2026-10-01T08:00:00Z']]));
    const pages = request.mock.calls.map(([path]) => new URL(`https://database.example${String(path)}`).searchParams);
    expect(pages.map((page) => page.get('id')!.slice(4, -1).split(',').length)).toEqual([100, 1]);
    expect(pages[0]!.get('expected_delivery_changed_at')).toBe('not.is.null');
    expect(pages[0]!.get('select')).toBe('id,expected_delivery_changed_at');
  });

  it('reads which parcels are archived, a page of ids at a time', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const ids = Array.from({ length: 101 }, (_, index) => `package-${index}`);
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'package-1' }, { id: 7 }]).mockResolvedValueOnce([{ id: 'package-100' }]);
    await expect(client.archivedPackageIds([...ids, 'package-0'])).resolves.toEqual(new Set(['package-1', 'package-100']));
    const pages = request.mock.calls.map(([path]) => new URL(`https://database.example${String(path)}`).searchParams);
    expect(pages.map((page) => page.get('id')!.slice(4, -1).split(',').length)).toEqual([100, 1]);
    expect(pages[0]!.get('archived_at')).toBe('not.is.null');
    expect(pages[0]!.get('select')).toBe('id');
    // For a link's own alert, those muted as well.
    request.mockResolvedValueOnce([{ id: 'package-3' }]);
    await expect(client.archivedPackageIds(['package-3'], true)).resolves.toEqual(new Set(['package-3']));
    const both = new URL(`https://database.example${String(request.mock.calls.at(-1)![0])}`).searchParams;
    expect(both.get('or')).toBe('(archived_at.not.is.null,notifications_muted.is.true)');
    expect(both.get('archived_at')).toBeNull();
  });

  it('reads which parcels someone they were shared with gets alerts for, a page of ids at a time', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const ids = Array.from({ length: 101 }, (_, index) => `package-${index}`);
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce([{ package_id: 'package-1', parcel_link_alerts: [{ id: 'alert' }] }, { package_id: 7 }])
      .mockResolvedValueOnce([{ package_id: 'package-100', parcel_link_alerts: [{ id: 'alert' }] }]);
    await expect(client.sharedAlertPackageIds([...ids, 'package-0'])).resolves.toEqual(new Set(['package-1', 'package-100']));
    const pages = request.mock.calls.map(([path]) => new URL(`https://database.example${String(path)}`).searchParams);
    expect(pages.map((page) => page.get('package_id')!.slice(4, -1).split(',').length)).toEqual([100, 1]);
    expect(String(request.mock.calls[0]![0])).toMatch(/^\/rest\/v1\/parcel_links\?/);
    // A shared link, with an alert someone other than a lookup's owner turned on.
    expect(pages[0]!.get('shared')).toBe('is.true');
    expect(pages[0]!.get('parcel_link_alerts.owner')).toBe('is.false');
    expect(pages[0]!.get('select')).toBe('package_id,parcel_link_alerts!inner(id)');
  });

  it('forgets every receipt of the scans to announce again, found by their identities', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'row-1' }, { id: 'row-2' }]).mockResolvedValue(null);
    await expect(client.reopenScanAnnouncements('package-1', ['ups:a,b', 'ups:say "hi"', 'ups:a,b'])).resolves.toBe(2);
    const found = new URL(`https://database.example${String(request.mock.calls[0]![0])}`).searchParams;
    expect(found.get('package_id')).toBe('eq.package-1');
    expect(found.get('provider_event_id')).toBe('in.("ups:a,b","ups:say \\"hi\\"")');
    expect(found.get('select')).toBe('id');
    expect(request.mock.calls.slice(1).map(([path, init]) => [decodeURIComponent(String(path)), init])).toEqual(
      ['push_deliveries', 'native_push_deliveries', 'parcel_link_alert_deliveries']
        .map((table) => [`/rest/v1/${table}?event_id=in.(row-1,row-2)`, { method: 'DELETE', prefer: 'return=minimal' }]),
    );
    // Nothing to forget: no request, or no delete when the scans are gone.
    request.mockClear();
    await expect(client.reopenScanAnnouncements('package-1', [])).resolves.toBe(0);
    expect(request).not.toHaveBeenCalled();
    request.mockResolvedValueOnce([]);
    await expect(client.reopenScanAnnouncements('package-1', ['ups:gone'])).resolves.toBe(0);
    expect(request).toHaveBeenCalledOnce();
  });

  it('finds a longer number an account saved that starts with the one given', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'saved' }]).mockResolvedValueOnce([]);
    await expect(client.savedLongerTrackingNumber('owner', 'ZZ0012')).resolves.toBe(true);
    await expect(client.savedLongerTrackingNumber('owner', 'ZZ0013')).resolves.toBe(false);
    const page = new URL(`https://database.example${String(request.mock.calls[0]![0])}`).searchParams;
    expect(String(request.mock.calls[0]![0])).toMatch(/^\/rest\/v1\/packages\?/);
    expect(page.get('user_id')).toBe('eq.owner');
    expect(page.getAll('tracking_number')).toEqual(['like.ZZ0012*', 'neq.ZZ0012']);
    expect(page.get('limit')).toBe('1');
  });

  it('marks ignored the open cases on the start of a number that only detection saw lately', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue([{ id: 'case' }]);
    await expect(client.ignoreTypedTrackingSupportCases('ZZ00123', new Date('2026-10-22T11:00:00Z'), 'version', 'note')).resolves.toBe(1);
    const page = new URL(`https://database.example${String(request.mock.calls[0]![0])}`).searchParams;
    expect(page.get('tracking_number')).toBe('in.("ZZ00","ZZ001","ZZ0012")');
    expect(page.get('fix_status')).toBe('eq.open');
    expect(page.get('last_outcome')).toBe('in.(detection_unknown,detection_choice)');
    expect(page.get('last_seen')).toBe('gte.2026-10-22T11:00:00.000Z');
    expect(request.mock.calls[0]![1]).toMatchObject({ method: 'PATCH', body: { fix_status: 'ignored', fix_reference: 'version', notes: 'note' } });
    // A number of four characters starts no shorter one a case could hold.
    await expect(client.ignoreTypedTrackingSupportCases('ZZ00', new Date(), 'version', 'note')).resolves.toBe(0);
    expect(request).toHaveBeenCalledOnce();
  });

  it('reads the DPD app sessions DPD has not refused, whatever their age, and saves one under its token', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([
      { token: 'U0VTU0lPTl9PTkU=', opened_at: '2026-10-09T08:00:00+00:00', checked_at: null },
      { token: 'U0VTU0lPTl9UV08=', opened_at: '2026-10-08T08:00:00+00:00', checked_at: '2026-10-09T07:00:00+00:00' },
      { token: 42, opened_at: '2026-10-08T08:00:00+00:00' },
      { token: 'U0VTU0lPTl9USFJFRQ==', opened_at: 'not a time' }, // gitleaks:allow -- made-up session token, never issued by DPD
    ]).mockResolvedValueOnce(null);
    await expect(client.dpdAppSessions()).resolves.toEqual([
      { token: 'U0VTU0lPTl9PTkU=', openedAt: Date.parse('2026-10-09T08:00:00Z') },
      { token: 'U0VTU0lPTl9UV08=', openedAt: Date.parse('2026-10-08T08:00:00Z'), checkedAt: Date.parse('2026-10-09T07:00:00Z') },
    ]);
    const read = new URL(`https://database.example${String(request.mock.calls[0]![0])}`);
    expect(read.pathname).toBe('/rest/v1/dpd_app_sessions');
    expect(Object.fromEntries(read.searchParams)).toEqual({
      select: 'token,opened_at,checked_at', refused_at: 'is.null', order: 'opened_at.desc', limit: '50',
    });
    await client.saveDpdAppSession({ token: 'U0VTU0lPTl9PTkU=', openedAt: Date.parse('2026-10-09T08:00:00Z'), refusedAt: Date.parse('2026-10-10T08:00:00Z') });
    expect(request.mock.calls[1]).toEqual(['/rest/v1/dpd_app_sessions?on_conflict=token', {
      method: 'POST',
      body: [{ token: 'U0VTU0lPTl9PTkU=', opened_at: '2026-10-09T08:00:00.000Z', checked_at: null, refused_at: '2026-10-10T08:00:00.000Z' }],
      prefer: 'resolution=merge-duplicates,return=minimal',
    }]);
  });

  it('marks the recent scans a carrier\'s answer took over from a provider (held) as that carrier\'s', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const scan = (id: string, providerEventId: string) => ({ id, stage: 'in_transit', occurred_at: '2026-11-20T13:21:00Z', description: 'Arrived ',
      provider_event_id: providerEventId });
    const request = vi.spyOn(client, 'request').mockImplementation(async (path: string) => path.startsWith('/rest/v1/packages')
      ? [{ id: 'package-1', direct_history: { from: '2026-11-20T10:00:00Z', to: '2026-11-20T14:00:00Z', held: ['unknown:taken'] } }]
      : path.includes('package-1') ? [scan('own', 'usps:own'), scan('taken', 'unknown:taken')] : [scan('other', 'unknown:taken')]);
    const recent = await client.recentScans(['package-1', 'package-2', 'package-1']);
    expect(recent.get('package-1')?.map(({ id, held }) => ({ id, held }))).toEqual([{ id: 'own', held: undefined }, { id: 'taken', held: true }]);
    // Another parcel's row of the same identity is not held.
    expect(recent.get('package-2')?.[0]).not.toHaveProperty('held');
    const packages = request.mock.calls.map(([path]) => new URL(`https://database.example${String(path)}`))
      .filter(({ pathname }) => pathname === '/rest/v1/packages');
    expect(packages).toHaveLength(1);
    expect(packages[0]!.searchParams.get('id')).toBe('in.(package-1,package-2)');
    expect(packages[0]!.searchParams.get('carrier_data->direct_history->>held')).toBe('not.is.null');
  });

  it('reads recent scans with the end the server keeps their parcel at, but a return still held on the schedule', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const scan = { id: 'scan', stage: 'in_transit', occurred_at: '2026-09-09T14:16:00Z', provider_event_id: 'dhl:a' };
    const request = vi.spyOn(client, 'request');
    const end = async (parcel: object) => {
      request.mockReset().mockResolvedValueOnce([]).mockResolvedValueOnce([{ ...scan, parcel: { carrier: 'dhl', return_held: null, ...parcel } }]);
      return (await client.recentScans(['package-1'])).get('package-1')?.[0]?.end;
    };
    await expect(end({ current_stage: 'delivered' })).resolves.toBe('delivered');
    await expect(end({ current_stage: 'returned' })).resolves.toBe('returned');
    await expect(end({ current_stage: 'returned', return_held: true })).resolves.toBeUndefined();
    await expect(end({ current_stage: 'in_transit' })).resolves.toBeUndefined();
    expect(new URL(`https://database.example${String(request.mock.calls[1]![0])}`).searchParams.get('select'))
      .toContain('parcel:packages(carrier,current_stage,return_held:carrier_data->return_held,pickup_point:carrier_data->>pickup_point)');
  });

  it('reads of each recent scan whether its carrier says that its round goes to a shop or a locker', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request');
    const toPoint = async (scan: object, parcel: object) => {
      request.mockReset().mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: 'scan', stage: 'out_for_delivery', occurred_at: '2026-09-09T14:16:00Z', ...scan, parcel }]);
      return (await client.recentScans(['package-1'])).get('package-1')?.[0]?.toPoint;
    };
    const evri = { provider_event_id: 'evri-uk:a', description: 'Delivery update' };
    await expect(toPoint({ ...evri, provider_code: '3/DELIVERING_TO_PARCELSHOP' }, { carrier: 'evri-uk' })).resolves.toBe(true);
    await expect(toPoint({ ...evri, provider_code: '3/OUT_FOR_DELIVERY' }, { carrier: 'evri-uk' })).resolves.toBeUndefined();
    const packeta = { provider_event_id: 'packeta:a', description: 'Your parcel is on its way to you.' };
    await expect(toPoint(packeta, { carrier: 'packeta', pickup_point: 'Example Kiosk' })).resolves.toBe(true);
    await expect(toPoint(packeta, { carrier: 'packeta', pickup_point: null })).resolves.toBeUndefined();
  });

  it('names the common scan a recent row is, one stored before the carrier was known as the parcel\'s carrier\'s', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const template = async (carrier: string) => {
      vi.spyOn(client, 'request').mockReset().mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: 'scan', stage: 'delivered',
        occurred_at: '2026-09-09T14:16:00Z', provider_event_id: 'unknown:a', description: 'Delivered', parcel: { carrier } }]);
      return (await client.recentScans(['package-1'])).get('package-1')?.[0]?.template;
    };
    await expect(template('dhl')).resolves.toBe('delivered');
    await expect(template('unknown')).resolves.toBeUndefined();
  });

  it('names what a recent scan asks its recipient to do, as flagged when it was stored, or by its words before the flag', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request');
    const action = async (row: object) => {
      request.mockReset().mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: 'scan', stage: 'customs',
        occurred_at: '2026-09-09T14:16:00Z', provider_event_id: 'ups:a', ...row }]);
      return (await client.recentScans(['package-1'])).get('package-1')?.[0]?.recipientAction;
    };
    await expect(action({ description: 'Held', recipient_action: 'documents' })).resolves.toBe('documents');
    await expect(action({ description: 'Waiting for customs payment', recipient_action: null })).resolves.toBe('duties');
    await expect(action({ description: 'Customs clearance', recipient_action: null })).resolves.toBeUndefined();
    expect(new URL(`https://database.example${String(request.mock.calls[1]![0])}`).searchParams.get('select')).toContain('recipient_action:raw_data->>recipient_action');
  });

  it('reads the scans of the parcels, with their carriers, for relay copies', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const scan = { id: 'scan', stage: 'in_transit', occurred_at: '2026-09-09T14:16:00Z', created_at: '2026-09-09T15:30:01Z', provider_event_id: 'dhl:a' };
    const copy = { ...scan, id: 'copy', provider_event_id: 'brt:a' };
    const request = vi.spyOn(client, 'request').mockResolvedValue([
      { id: 'package-1', carrier: 'dhl', original_carrier: 'dhl', active_tracking_carrier: 'swiss-post', destination_country: 'CH', tracking_events: [scan] },
      { id: 'package-2', carrier: 'dpd-nl', original_carrier: null, active_tracking_carrier: 'dpd-nl', destination_country: null, tracking_events: [copy] },
    ]);
    await expect(client.relayScans(['package-1', 'package-2', 'package-1'])).resolves.toEqual([{
      id: 'package-1', carrier: 'dhl', carrier_data: { original_carrier: 'dhl', active_tracking_carrier: 'swiss-post', destination_country: 'CH' }, tracking_events: [scan],
    }, {
      id: 'package-2', carrier: 'dpd-nl', carrier_data: { original_carrier: null, active_tracking_carrier: 'dpd-nl' }, tracking_events: [copy],
    }]);
    const page = new URL(`https://database.example${String(request.mock.calls[0]![0])}`).searchParams;
    expect(page.get('id')).toBe('in.(package-1,package-2)');
    // A parcel no carrier handed over may hold the rows of the carrier it was filed under before a correction.
    expect(page.has('carrier_data->>original_carrier')).toBe(false);
    // With the words: a copy in the scan's words, or a universal row repeating one, pairs only by them. With the time as
    // the carrier gave it: a delivery dated by its day alone is told again with its hour. With what its stage was read
    // from: a forwarder's notice in the stage of the problem before it tells no problem of its own.
    expect(page.get('select')).toContain('tracking_events(id,stage,description,location,occurred_at,created_at,provider_event_id,'
      + 'time:raw_data->>time,local_time:raw_data->>local_time,stage_source:raw_data->>stage_source)');
  });

  it('reads the scans of parcels with a confirmed carrier only when they hold a universal provider\'s row', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const scan = { id: 'copy', stage: 'in_transit', occurred_at: '2026-10-01T12:09:00Z', provider_event_id: 'unknown:a' };
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce([{ package_id: 'package-1' }, { package_id: 'package-1' }])
      .mockResolvedValueOnce([{ id: 'package-1', confirmed_carrier: 'posti', direct_history: null, tracking_events: [scan] }])
      .mockResolvedValueOnce([]);
    await expect(client.providerCopyScans(['package-1', 'package-2', 'package-1'])).resolves.toEqual([{
      id: 'package-1', carrier_data: { routing: { confirmed_carrier: 'posti' } }, tracking_events: [scan],
    }]);
    const params = (call: number) => new URL(`https://database.example${String(request.mock.calls[call]![0])}`).searchParams;
    expect(params(0).get('package_id')).toBe('in.(package-1,package-2)');
    expect(params(0).get('provider_event_id')).toBe('like.unknown:*');
    expect(params(1).get('id')).toBe('in.(package-1)');
    expect(params(1).get('carrier_data->routing->>confirmed_carrier')).toBe('not.is.null');
    expect(params(1).get('select')).toContain('direct_history:carrier_data->direct_history');
    // Parcels of carriers' rows alone load no rows.
    await expect(client.providerCopyScans(['package-3'])).resolves.toEqual([]);
    expect(request).toHaveBeenCalledTimes(3);
  });
});

describe('guest postcode country', () => {
  it('sends the country of a postcode from abroad with every filing, and none for the carrier\'s home', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const hash = 'a'.repeat(64);
    const answer = { link: { id: 'k7Qm2xHd9RtW' }, package: { id: 'parcel' }, created: true };
    const request = vi.spyOn(client, 'request').mockResolvedValue(answer);
    const values = { trackingNumber: '3SABCD826405193', carrier: 'spring-gds', trackingUrl: null, dpdPostcode: '1000' };
    await client.createOneOffParcel({ ...values, dpdPostcodeCountry: 'BE' }, hash);
    expect(request.mock.calls[0]![1]).toMatchObject({ body: { p_dpd_postcode: '1000', p_postcode_country: 'BE' } });
    await client.createOneOffParcel({ ...values, dpdPostcodeCountry: null }, hash);
    expect(request.mock.calls[1]![1]!.body).not.toHaveProperty('p_postcode_country');
    await client.fileParcelLinkPostcode('k7Qm2xHd9RtW', hash, 'spring-gds', '1000', 'BE');
    expect(request.mock.calls[2]![1]).toMatchObject({ body: { p_dpd_postcode: '1000', p_postcode_country: 'BE' } });
    await client.fileParcelLinkPostcode('k7Qm2xHd9RtW', hash, 'spring-gds', '1000', null);
    expect(request.mock.calls[3]![1]!.body).not.toHaveProperty('p_postcode_country');
    await client.keepParcelLinkPostcode('k7Qm2xHd9RtW', hash, 'spring-gds', '1000', 'BE');
    expect(request.mock.calls[4]).toEqual(['/rest/v1/rpc/keep_parcel_link_postcode', { method: 'POST', body: {
      p_link_id: 'k7Qm2xHd9RtW', p_owner_key_hash: hash, p_carrier: 'spring-gds', p_dpd_postcode: '1000', p_postcode_country: 'BE',
    } }]);
    await client.keepParcelLinkPostcode('k7Qm2xHd9RtW', hash, 'spring-gds', '1000', null);
    expect(request.mock.calls[5]![1]!.body).not.toHaveProperty('p_postcode_country');
  });
});

describe('account parcel numbers', () => {
  it('reads every parcel\'s number and carrier, open ones first, and drops rows without them', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue([
      { id: 'parcel-1', carrier: 'dpd-de', tracking_number: '09981234567452' }, { id: 'parcel-2', carrier: 'ups', tracking_number: null },
    ]);
    await expect(client.accountParcelNumbers('5c000000-0000-4000-a000-000000000001'))
      .resolves.toEqual([{ id: 'parcel-1', carrier: 'dpd-de', trackingNumber: '09981234567452' }]);
    const params = new URL(`https://database.example${request.mock.calls[0]![0]}`).searchParams;
    expect(params.get('user_id')).toBe('eq.5c000000-0000-4000-a000-000000000001');
    expect(params.get('order')).toBe('archived_at.desc.nullsfirst,created_at.desc,id.desc');
    expect(params.get('limit')).toBe('500');
  });
});

describe('account postcodes', () => {
  it('reads every postcode the account gave, newest parcel first, in a stable order', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockImplementation(async (path: string) =>
      path.startsWith('/rest/v1/packages?') ? [{ carrier: 'dpd', dpd_postcode: '8000' }] : []);
    await expect(client.accountPostcodes('5c000000-0000-4000-a000-000000000001')).resolves.toEqual([{ carrier: 'dpd', dpd_postcode: '8000' }]);
    const path = request.mock.calls.map(([called]) => String(called)).find((called) => called.startsWith('/rest/v1/packages?'))!;
    const params = new URL(`https://database.example${path}`).searchParams;
    expect(params.get('user_id')).toBe('eq.5c000000-0000-4000-a000-000000000001');
    expect(params.get('order')).toBe('created_at.desc,id.desc');
    // An account holds at most 500 parcels: the one given the same carrier is never cut off.
    expect(params.get('limit')).toBe('500');
    // Where each parcel goes, which another parcel's may not share.
    expect(params.get('select')).toContain('destination_country:carrier_data->destination_country');
  });

  it('puts the delivery postcode saved in Settings first, marked as such', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockImplementation(async (path: string) => path.startsWith('/rest/v1/packages?')
      ? [{ carrier: 'dpd', dpd_postcode: '8000' }]
      : [{ delivery_postcode: '8001', delivery_postcode_country: 'CH' }]);
    await expect(client.accountPostcodes('5c000000-0000-4000-a000-000000000001')).resolves.toEqual([
      { settings: true, dpd_postcode: '8001', postcode_country: 'CH' },
      { carrier: 'dpd', dpd_postcode: '8000' },
    ]);
    const path = request.mock.calls.map(([called]) => String(called)).find((called) => called.startsWith('/rest/v1/notification_preferences?'))!;
    expect(Object.fromEntries(new URL(`https://database.example${path}`).searchParams)).toEqual({
      select: 'delivery_postcode,delivery_postcode_country', user_id: 'eq.5c000000-0000-4000-a000-000000000001',
      delivery_postcode: 'not.is.null', limit: '1',
    });
  });

  it('writes a parcel only at the tracking generation it was read at', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'parcel' }]).mockResolvedValueOnce([]);
    await expect(client.updatePackageAtGeneration('parcel', 'generation-1', { dpd_postcode: '1000' })).resolves.toBe(true);
    const params = new URL(`https://database.example${request.mock.calls[0]![0]}`).searchParams;
    expect(Object.fromEntries(params)).toEqual({ id: 'eq.parcel', tracking_generation: 'eq.generation-1', select: 'id' });
    expect(request.mock.calls[0]![1]).toMatchObject({ method: 'PATCH', body: { dpd_postcode: '1000' } });
    // Another change since renewed the generation: nothing was written.
    await expect(client.updatePackageAtGeneration('parcel', 'generation-1', { dpd_postcode: '1000' })).resolves.toBe(false);
  });
});

describe('replayed support cases', () => {
  it('ignores a case only while it holds what replay read of it', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce([{ id: 'case-1' }]).mockResolvedValueOnce([]);
    const revision = { configured_carrier: 'fedex', direct_verified_carrier: null, last_outcome: 'waiting', reasons: ['ambiguous_shape', 'no_direct_adapter'],
      last_seen: '2026-11-18T21:40:00.123456+00:00', seen_count: 3 };
    await expect(client.ignoreReplayedTrackingSupportCases('v1', [{ id: 'case-1', note: 'No gap left.', revision }])).resolves.toBe(1);
    const params = new URL(`https://database.example${request.mock.calls[0]![0]}`).searchParams;
    expect(Object.fromEntries(params)).toEqual({
      id: 'eq.case-1', fix_status: 'eq.open', configured_carrier: 'eq.fedex', direct_verified_carrier: 'is.null', last_outcome: 'eq.waiting',
      reasons: 'eq.{"ambiguous_shape","no_direct_adapter"}', last_seen: 'eq.2026-11-18T21:40:00.123456+00:00', seen_count: 'eq.3',
    });
    expect(request.mock.calls[0]![1]).toMatchObject({ method: 'PATCH', body: { fix_status: 'ignored', fix_reference: 'v1', notes: 'No gap left.' } });
    // A check since changed the case: it stays open.
    await expect(client.ignoreReplayedTrackingSupportCases('v1', [{ id: 'case-1', note: 'No gap left.', revision }])).resolves.toBe(0);
  });
});

describe('Friends passports', () => {
  // Synthetic identifiers only.
  const owner = '5c000000-0000-4000-a000-000000000001';
  const parcel = '5c000000-0000-4000-a000-000000000002';
  const service = () => new SupabaseServiceClient('https://database.example', 'service-key');
  const user = () => new SupabaseUserClient('https://database.example', 'public-key', 'token');

  const friend = '5c000000-0000-4000-a000-000000000003';
  const former = '5c000000-0000-4000-a000-000000000004';
  const params = (path: unknown) => new URL(`https://database.example${String(path)}`);

  it('reads which cards share their Passport and, for a viewer, only its own and its friends\'', async () => {
    const client = service();
    const [own, friendly, left, hidden, broken] = [1, 2, 3, 4, 5].map((index) => `11000000-0000-4000-8000-00000000000${index}`);
    const request = vi.spyOn(client, 'request').mockImplementation(postgrestTables({
      friend_profiles: [
        { id: own, user_id: owner, share_stats: true, share_countries: true }, { id: friendly, user_id: friend, share_stats: true, share_countries: false },
        { id: left, user_id: former, share_stats: true }, { id: hidden, user_id: parcel, share_stats: false }, { id: broken, user_id: null, share_stats: true },
      ],
      // The viewer's connections, the rows its `or` keeps: the former friend has left.
      friend_connections: [{ user_low: owner, user_high: friend }],
    }));
    await expect(client.passportSharers([own, own, friendly, left, hidden, broken])).resolves
      .toEqual(new Map([[own, { owner, countries: true }], [friendly, { owner: friend, countries: false }], [left, { owner: former, countries: false }]]));
    expect(params(request.mock.calls[0]![0]).pathname).toBe('/rest/v1/friend_profiles');
    expect(Object.fromEntries(params(request.mock.calls[0]![0]).searchParams))
      .toEqual({ select: 'id,user_id,share_countries', id: `in.(${[own, friendly, left, hidden, broken].join(',')})`, share_stats: 'is.true' });
    await expect(client.passportSharers([own, friendly, left], owner)).resolves.toEqual(new Map([[own, { owner, countries: true }], [friendly, { owner: friend, countries: false }]]));
    expect(params(request.mock.calls[2]![0]).pathname).toBe('/rest/v1/friend_connections');
    expect(Object.fromEntries(params(request.mock.calls[2]![0]).searchParams))
      .toEqual({ select: 'user_low,user_high', or: `(user_low.eq.${owner},user_high.eq.${owner})` });
    // The viewer's own card needs no connection, and a card that shares nothing needs no read.
    await expect(client.passportSharers([own], owner)).resolves.toEqual(new Map([[own, { owner, countries: true }]]));
    await expect(client.passportSharers([friendly], former)).resolves.toEqual(new Map());
    await expect(client.passportSharers([], owner)).resolves.toEqual(new Map());
    expect(request.mock.calls.map(([path]) => params(path).pathname)).toEqual([
      '/rest/v1/friend_profiles', '/rest/v1/friend_profiles', '/rest/v1/friend_connections', '/rest/v1/friend_profiles',
      '/rest/v1/friend_profiles', '/rest/v1/friend_connections',
    ]);
  });

  it('reads a whole circle\'s parcels at once, archived ones included, with the scans their owners\' apps read', async () => {
    vi.stubEnv('REVIEW_DEMO_ACCOUNTS', friend);
    const client = service();
    const row = (index: number, user_id: string, extra: JsonObject = {}): JsonObject => ({
      id: `5d000000-0000-4000-a000-${String(index).padStart(12, '0')}`, user_id, tracking_number: `SYNTHETIC${index}`, label: 'Private purchase',
      carrier: 'swiss-post', sync_status: 'ok', dpd_postcode: '0000', carrier_data: {}, archived_at: null, marked_delivered_at: null, tracking_events: [], ...extra,
    });
    const packages = [row(1, owner, { archived_at: '2026-09-01T00:00:00Z', marked_delivered_at: '2026-08-31T00:00:00Z' }), row(2, friend, { tracking_number: 'TESTDELIVERED01' }), row(3, parcel), row(4, owner)];
    const request = vi.spyOn(client, 'request').mockImplementation(postgrestTables({ packages }, 1000));
    const parcels = await client.passportParcels([owner, friend, owner, former]);
    expect(request).toHaveBeenCalledOnce();
    const read = params(request.mock.calls[0]![0]).searchParams;
    expect(read.get('user_id')).toBe(`in.(${owner},${friend},${former})`);
    expect(read.has('archived_at')).toBe(false);
    expect([...parcels].map(([account, list]) => [account, list.map(({ id }) => id)]))
      .toEqual([[owner, [packages[0]!.id, packages[3]!.id]], [friend, [packages[1]!.id]], [former, []]]);
    // The parcel's account, what serving its scans reads and its owner's mark, not its name, status, postcode or archive date.
    expect(Object.keys(parcels.get(owner)![0]!).sort()).toEqual(['carrier', 'carrier_data', 'id', 'marked_delivered_at', 'saved_stage', 'tracking_events', 'tracking_number', 'user_id']);
    expect(parcels.get(owner)![0]!.marked_delivered_at).toBe('2026-08-31T00:00:00Z');
    // The scans as the owner's apps read them, a review demo parcel's included.
    const owned = user();
    const ownerRequest = vi.spyOn(owned, 'request').mockResolvedValue([]);
    await owned.listPackages(true);
    const scans = (select: string | null) => select?.slice(select.indexOf('tracking_events(')).replace(`,verify_until,${NOTE_EMBED}`, '');
    expect(scans(read.get('select'))).toBe(scans(params(ownerRequest.mock.calls[0]![0]).searchParams.get('select')));
    // Never the owner's private note, nor whether a parcel is to verify.
    expect(read.get('select')).not.toMatch(/package_notes|package_files|verify_until/);
    expect(parcels.get(friend)![0]!.tracking_events).not.toEqual([]);
    // No account: nothing to read.
    await expect(client.passportParcels([])).resolves.toEqual(new Map());
    expect(request).toHaveBeenCalledOnce();
    vi.unstubAllEnvs();
  });

  it('reads a circle past the API\'s row limit in pages by id, an answer short of it being the last', async () => {
    const client = service();
    const packages = Array.from({ length: 2345 }, (_, index) => ({
      id: `5d000000-0000-4000-a000-${String(index).padStart(12, '0')}`, user_id: [owner, friend, former][index % 3]!, tracking_events: [],
    }));
    const request = vi.spyOn(client, 'request').mockImplementation(postgrestTables({ packages }, 1000));
    const parcels = await client.passportParcels([owner, friend, former]);
    expect([owner, friend, former].map((account) => parcels.get(account)!.length)).toEqual([782, 782, 781]);
    expect(new Set([...parcels.values()].flat().map(({ id }) => id)).size).toBe(2345);
    expect(request.mock.calls.map(([path]) => params(path).searchParams.get('id'))).toEqual([null, `gt.${packages[999]!.id}`, `gt.${packages[1999]!.id}`]);
    // A full last page takes one more read to see that nothing follows.
    request.mockClear();
    packages.length = 2000;
    expect([...(await client.passportParcels([owner, friend, former])).values()].flat()).toHaveLength(2000);
    expect(request).toHaveBeenCalledTimes(3);
  });
});

describe('database errors', () => {
  it('name the call that failed, without its query or ids', async () => {
    expect(databaseCall('DELETE', '/auth/v1/admin/users/19000000-0000-0000-0000-000000000001')).toBe('DELETE /auth/v1/admin/users/:id');
    expect(databaseCall('GET', '/rest/v1/packages?tracking_number=eq.EXAMPLE0001&select=id')).toBe('GET /rest/v1/packages');
    expect(databaseCall('POST', '/rest/v1/rpc/link_package_tracking')).toBe('POST /rest/v1/rpc/link_package_tracking');
    const client = new SupabaseUserClient('https://database.example', 'anon', 'token');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ code: '23505' }), { status: 409 })));
    try {
      const refused = await client.request('/rest/v1/packages?tracking_number=eq.EXAMPLE0001', { method: 'POST', body: {} })
        .catch((error: unknown) => error);
      expect(refused).toBeInstanceOf(SupabaseError);
      expect(refused).toMatchObject({ status: 409, code: '23505', operation: 'POST /rest/v1/packages' });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('emails to a forwarding address', () => {
  it('keeps an email as its bytes, forgets the old ones, and names only a parcel without a name', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request')
      .mockResolvedValueOnce(true).mockResolvedValueOnce(4).mockResolvedValueOnce([{ id: 'parcel' }]).mockResolvedValueOnce([]);
    const raw = new TextEncoder().encode('Subject: Shipped\r\n\r\nOn its way');
    // A view into a larger buffer: only its own bytes go.
    const view = new Uint8Array([0, ...raw, 0]).subarray(1, raw.length + 1);
    await expect(client.keepInboundMail('owner', view)).resolves.toBe(true);
    expect(request).toHaveBeenNthCalledWith(1, '/rest/v1/rpc/keep_inbound_mail', {
      method: 'POST', body: { p_user_id: 'owner', p_raw: Buffer.from(raw).toString('base64') },
    });
    await expect(client.forgetOldInboundMail()).resolves.toBe(4);
    expect(request).toHaveBeenNthCalledWith(2, '/rest/v1/rpc/forget_old_inbound_mail', { method: 'POST', body: {} });
    await expect(client.nameUnnamedPackage('owner', 'parcel', 'Example Shop')).resolves.toBe(true);
    await expect(client.nameUnnamedPackage('owner', 'parcel', 'Example Shop')).resolves.toBe(false);
    const [path, options] = request.mock.calls[2];
    const params = new URL(`https://database.example${path}`).searchParams;
    expect([params.get('id'), params.get('user_id'), params.get('label')]).toEqual(['eq.parcel', 'eq.owner', 'eq.']);
    expect(options).toEqual({ method: 'PATCH', body: { label: 'Example Shop' }, prefer: 'return=representation' });
  });
});

describe('an ignored email and a mail service\'s confirmation', () => {
  it('keeps the ignored email apart, with why it was ignored', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(true);
    const raw = new TextEncoder().encode('Subject: Our offers\r\n\r\nHello');
    await expect(client.keepIgnoredInboundMail('owner', raw, 'subject')).resolves.toBe(true);
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/rpc/keep_ignored_inbound_mail', {
      method: 'POST', body: { p_user_id: 'owner', p_raw: Buffer.from(raw).toString('base64'), p_reason: 'subject' },
    });
  });

  it('notes iCloud\'s code with its text, and reads whose a confirmation is, Gmail\'s when it doesn\'t say', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const row = { token: 'abcdefghijklmnop', created_at: '2026-12-29T10:00:00Z', recent: [], confirmation_at: '2026-12-29T11:00:00Z', confirmation_link: null };
    const request = vi.spyOn(client, 'request').mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...row, confirmation_code: '246810', confirmation_service: 'icloud', confirmation_text: 'Your code: 246810' })
      .mockResolvedValueOnce({ ...row, confirmation_code: '123456789' });
    await client.recordInboundMail('owner', 'confirmation', 0, { service: 'icloud', code: '246810', link: null, text: 'Your code: 246810' }, 'Apple');
    expect(request.mock.calls[0]).toEqual(['/rest/v1/rpc/record_inbound_mail', { method: 'POST', body: {
      p_user_id: 'owner', p_result: 'confirmation', p_added: 0, p_confirmation_code: '246810', p_confirmation_link: null, p_sender: 'Apple',
      p_confirmation_service: 'icloud', p_confirmation_text: 'Your code: 246810',
    } }]);
    expect((await client.inboundMailbox('owner'))?.confirmation).toEqual(
      { service: 'icloud', code: '246810', link: null, text: 'Your code: 246810', receivedAt: '2026-12-29T11:00:00Z' });
    expect((await client.inboundMailbox('owner'))?.confirmation).toEqual(
      { service: 'gmail', code: '123456789', link: null, text: null, receivedAt: '2026-12-29T11:00:00Z' });
  });
});

describe('how a parcel came in', () => {
  it('reads the kind of assistant from the grant\'s redirect host, and names a personal token so', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const token = { user_id: '19000000-0000-4000-a000-000000000001', grant_id: '19000000-0000-4000-a000-000000000002', scopes: ['parcels:read'] };
    vi.spyOn(client, 'request')
      .mockResolvedValueOnce({ ...token, kind: 'access', client_id: 'client', expires_at: '2026-12-06T10:00:00Z', redirect_host: 'chatgpt.com' })
      .mockResolvedValueOnce({ ...token, kind: 'personal', client_id: null, expires_at: null, redirect_host: null })
      // A database before the redirect host: no kind it could name.
      .mockResolvedValueOnce({ ...token, kind: 'access', client_id: 'client', expires_at: '2026-12-06T10:00:00Z' });
    expect(await client.assistantToken('digest')).toMatchObject({ kind: 'access', assistant: 'chatgpt' });
    expect(await client.assistantToken('digest')).toMatchObject({ kind: 'personal', assistant: 'personal' });
    expect(await client.assistantToken('digest')).toMatchObject({ assistant: 'other' });
  });

  it('marks only the account\'s own parcel, and only one that says nothing yet', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue(null);
    await client.markAddedBy('owner', 'parcel', { added_by: 'assistant', added_by_assistant: 'claude' });
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/packages?id=eq.parcel&user_id=eq.owner&added_by=is.null', {
      method: 'PATCH', body: { added_by: 'assistant', added_by_assistant: 'claude' }, prefer: 'return=minimal',
    });
  });

  it('says who named a lookup\'s carrier only on a lookup, and only once', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue(null);
    await client.markLookupCarrierNamedBy('parcel', 'format');
    expect(request).toHaveBeenCalledExactlyOnceWith('/rest/v1/packages?id=eq.parcel&one_off=eq.true&carrier_named_by=is.null', {
      method: 'PATCH', body: { carrier_named_by: 'format' }, prefer: 'return=minimal',
    });
  });
});

it('reads how long each parcel\'s newest check of the day took', async () => {
  const client = new SupabaseServiceClient('https://database.example', 'service-key');
  const request = vi.spyOn(client, 'request').mockResolvedValue([
    { package_id: 'a', duration_ms: 420 }, { package_id: 'b', duration_ms: 24_000 }, { package_id: 'a', duration_ms: 9_000 },
  ]);
  const now = new Date('2026-10-02T10:35:00Z');
  await expect(client.lastCheckDurations(['a', 'b', 'c'], now)).resolves.toEqual(new Map([['a', 420], ['b', 24_000]]));
  const read = new URL(`https://database.example${String(request.mock.calls[0]![0])}`);
  expect(read.pathname).toBe('/rest/v1/tracking_sync_attempts');
  expect(Object.fromEntries(read.searchParams)).toMatchObject({
    package_id: 'in.(a,b,c)', duration_ms: 'not.is.null', started_at: 'gte.2026-10-01T10:35:00.000Z', order: 'started_at.desc',
  });
  await expect(client.lastCheckDurations([], now)).resolves.toEqual(new Map());
  expect(request).toHaveBeenCalledOnce();
});

describe('the checks refreshes by hand made', () => {
  it('reads, per parcel and newest first, the day\'s refresh jobs that asked about it', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const request = vi.spyOn(client, 'request').mockResolvedValue([
      { package_id: 'a', completed_at: '2026-10-02T10:30:00+00:00' },
      { package_id: 'b', completed_at: '2026-10-02T10:20:00+00:00' },
      { package_id: 'a', completed_at: '2026-10-02T09:00:00+00:00' },
      { package_id: 'a', completed_at: null },
    ]);
    const now = new Date('2026-10-02T10:35:00Z');
    await expect(client.refreshChecks(['a', 'b'], now)).resolves.toEqual(new Map([
      ['a', [Date.parse('2026-10-02T10:30:00Z'), Date.parse('2026-10-02T09:00:00Z')]],
      ['b', [Date.parse('2026-10-02T10:20:00Z')]],
    ]));
    const read = new URL(`https://database.example${String(request.mock.calls[0]![0])}`);
    expect(read.pathname).toBe('/rest/v1/sync_jobs');
    expect(Object.fromEntries(read.searchParams)).toMatchObject({
      package_id: 'in.(a,b)', reason: 'eq.refresh', state: 'eq.succeeded', 'result->>checked': 'neq.0',
      completed_at: 'gte.2026-10-01T10:35:00.000Z', order: 'completed_at.desc',
    });
    // No parcel, no read.
    await expect(client.refreshChecks([], now)).resolves.toEqual(new Map());
    expect(request).toHaveBeenCalledOnce();
  });
});

describe('checks a reader waits for', () => {
  const service = () => new SupabaseServiceClient('https://database.example', 'service-key');
  const params = (path: string) => new URL(`https://database.example${path}`).searchParams;
  const queuedAt = '2026-10-02T10:34:00+00:00';
  const startedAt = '2026-10-02T10:34:30+00:00';

  it('reads an opening\'s check from when it was queued, and a refresh\'s only while it runs, from when it started', () => {
    expect(readerCheck({ reason: 'opened', state: 'queued', requested_at: queuedAt })).toEqual({ since: queuedAt, reason: 'opened', queued: true });
    expect(readerCheck({ reason: 'opened', state: 'running', requested_at: queuedAt, started_at: startedAt }))
      .toEqual({ since: queuedAt, reason: 'opened' });
    expect(readerCheck({ reason: 'refresh', state: 'running', requested_at: queuedAt, started_at: startedAt }))
      .toEqual({ since: startedAt, reason: 'refresh' });
    // A refresh's parcels take turns: one waiting its turn shows nothing yet.
    expect(readerCheck({ reason: 'refresh', state: 'queued', requested_at: queuedAt })).toBeNull();
    expect(readerCheck({ reason: 'opened', state: 'succeeded', requested_at: queuedAt })).toBeNull();
    expect(readerCheck({ reason: 'release', state: 'running', requested_at: queuedAt, started_at: startedAt })).toBeNull();
  });

  it('asks the database for those alone, and reads each as readerCheck does', async () => {
    const client = service();
    const request = vi.spyOn(client, 'request').mockImplementation(postgrestTables({ sync_jobs: [
      { id: 'opened', package_id: 'a', user_id: 'owner', reason: 'opened', state: 'queued', requested_at: queuedAt, started_at: null },
      { id: 'refresh', package_id: 'b', user_id: 'owner', reason: 'refresh', state: 'running', requested_at: queuedAt, started_at: startedAt },
    ] }));
    await expect(client.readerChecksUnderWay('owner', new Date('2026-10-02T10:25:00Z'))).resolves.toEqual([
      { packageId: 'a', jobId: 'opened', since: queuedAt, reason: 'opened', queued: true },
      { packageId: 'b', jobId: 'refresh', since: startedAt, reason: 'refresh' },
    ]);
    const read = params(String(request.mock.calls[0]![0]));
    expect(read.get('state')).toBe('in.(queued,running)');
    expect(read.get('or')).toBe('(reason.eq.opened,and(reason.eq.refresh,state.eq.running))');
    expect(read.get('requested_at')).toBe('gt.2026-10-02T10:25:00.000Z');
  });
});
