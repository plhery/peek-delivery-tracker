// A carrier names a courier or a recipient in a field of its answer and in a scan's words. Its next answer can leave the
// field out while the scan stays: whoever the parcel is shared with must still not read the name, and its owner must.
import { describe, expect, it, vi } from 'vitest';
import type { CarrierResult } from 'universal-parcel-scraper';
import { NoHistoryError } from 'universal-parcel-scraper';
import { onScreenBut } from '../test/listedParcels';
import { publicParcelResponse } from './publicParcels';
import { STORED_EVENT_IDENTITIES, type SupabaseServiceClient } from './supabase';
import { TrackingSyncService } from './trackingSync';
import { isRecord, type JsonObject } from './types';

const MARKS = ['private_words', 'private_place'];
const raw = (row: JsonObject | undefined): JsonObject => isRecord(row?.raw_data) ? row.raw_data : {};

/** One parcel, its rows as the database keeps them (a row written again keeps its marks) and its link's page. */
function followed(carrier: string, stored: JsonObject[] = [], carrierData: JsonObject = {}) {
  const rows = new Map(stored.map((row, index): [string, JsonObject] => [String(row.provider_event_id), { id: `stored-${index}`, created_at: '2026-12-05T01:00:00Z', raw_data: {}, ...row }]));
  let parcel: JsonObject = { id: 'parcel', carrier, tracking_number: 'TESTPARCEL983456', created_at: '2026-12-01T08:00:00Z', carrier_data: carrierData };
  let now = new Date('2026-12-01T08:00:00Z');
  const keep = (row: JsonObject) => {
    const id = String(row.provider_event_id);
    const before = raw(rows.get(id));
    rows.set(id, { ...row, id: rows.get(id)?.id ?? `row-${rows.size}`, created_at: rows.get(id)?.created_at ?? now.toISOString(),
      raw_data: { ...raw(row), ...Object.fromEntries(MARKS.filter((mark) => mark in before && !(mark in raw(row))).map((mark) => [mark, before[mark]])) } });
  };
  const markPrivateScans = vi.fn(async (_id: string, words: readonly string[], places: readonly string[]) => {
    for (const [ids, mark] of [[words, 'private_words'], [places, 'private_place']] as const) {
      for (const id of ids) if (rows.has(id)) rows.set(id, { ...rows.get(id)!, raw_data: { ...raw(rows.get(id)), [mark]: true } });
    }
  });
  const client = {
    listActivePackages: vi.fn().mockResolvedValue([]), getPackage: vi.fn().mockResolvedValue(null),
    syncJobQueuedAhead: vi.fn().mockResolvedValue(null), listFollowedOneOffPackages: vi.fn().mockResolvedValue([]),
    waitingReleaseChecks: vi.fn().mockResolvedValue([]), finishReleaseChecks: vi.fn().mockResolvedValue(undefined),
    listUnfiledOneOffPackages: vi.fn().mockResolvedValue([]), listSyncCandidates: vi.fn().mockResolvedValue([]),
    listWaitingPackages: vi.fn().mockResolvedValue(onScreenBut()), sharedAlertPackageIds: vi.fn().mockResolvedValue(new Set()),
    autoLinkPackages: vi.fn().mockResolvedValue(0), reopenScanAnnouncements: vi.fn(async (_id: string, ids: string[]) => ids.length),
    startSyncAttempt: vi.fn().mockResolvedValue(undefined), completeSyncAttempt: vi.fn().mockResolvedValue(true),
    recordTrackingHealth: vi.fn().mockResolvedValue([]), trackingProviderIncidentOpen: vi.fn().mockResolvedValue(false),
    ackTrackingHealth: vi.fn().mockResolvedValue(undefined), previousThinAnswer: vi.fn().mockResolvedValue(null),
    recordTrackingStatusObservations: vi.fn().mockResolvedValue(undefined), closeTrackingStatusObservations: vi.fn().mockResolvedValue(1),
    acquireTrackingProvider: vi.fn().mockResolvedValue({ token: 'lease', retry_at: null }), finishTrackingProvider: vi.fn().mockResolvedValue(undefined),
    markPrivateScans,
    applyTrackingSync: vi.fn(async (_parcel: JsonObject, values: JsonObject, events: JsonObject[] = [], descriptions: string[] = [], absorbed: string[] = []) => {
      events.forEach(keep);
      const ids = events.map((event) => String(event.provider_event_id));
      for (const [id, row] of rows) if (descriptions.includes(String(row.description)) || (absorbed.includes(id) && !ids.includes(id))) rows.delete(id);
      parcel = { ...parcel, ...values };
      return true;
    }),
  };
  const answers = new Map<string, CarrierResult | Error>();
  const adapter = {
    fetch: vi.fn(async (asked: string) => {
      const answer = answers.get(asked) ?? new NoHistoryError(asked, 'No history');
      if (answer instanceof Error) throw answer;
      return answer;
    }),
  };
  const service = new TrackingSyncService(client as unknown as SupabaseServiceClient, adapter, null, () => now);
  const check = async (at: string, given: Record<string, CarrierResult | Error>) => {
    now = new Date(at);
    for (const [asked, answer] of Object.entries(given)) answers.set(asked, answer);
    await service.syncPackage({ ...parcel, [STORED_EVENT_IDENTITIES]: [...rows.values()].map((row) => ({
      ...Object.fromEntries(['time', 'time_zone_basis', 'stage_source', ...MARKS].map((key) => [key, raw(row)[key] ?? null])),
      provider_event_id: row.provider_event_id, stage: row.stage, description: row.description, location: row.location ?? null,
      occurred_at: new Date(String(row.occurred_at)).toISOString().replace('.000Z', '+00:00'),
    })) });
  };
  const page = (owner: boolean) => publicParcelResponse({
    link: { id: 'k7Qm2xHd9RtW', created_at: '2026-12-01T08:00:00Z', forget_at: null, owner, show_number: true },
    package: { ...parcel, sync_status: parcel.sync_status ?? 'ok', tracking_events: [...rows.values()].map(({ raw_data, created_at, ...row }) => ({
      ...row, package_id: 'parcel', location: row.location ?? null, point: null, stored_at: created_at,
      ...Object.fromEntries(['time', ...MARKS].map((key) => [key, raw({ raw_data })[key] ?? null])),
    })) },
  }, { available: false, vapidPublicKey: null }).package;
  return { client, check, rows, page, markPrivateScans, parcel: () => parcel };
}

const scan = (time: string, description: string, stage: string, location?: string) => ({ time, description, stage, ...(location ? { location } : {}) });
const accepted = scan('2026-12-02T08:00:00+08:00', 'Collected', 'accepted', 'Example Hub');
const firstRound = scan('2026-12-05T08:00:00+08:00', 'On its way with Ann Example', 'out_for_delivery', 'Example Town');
const missed = scan('2026-12-05T18:00:00+08:00', 'Nobody was in', 'failed_attempt', 'Example Town');
const secondRound = scan('2026-12-06T08:00:00+08:00', 'On its way with Ben Sample', 'out_for_delivery', 'Example Town');
const answer = (events: ReturnType<typeof scan>[], more: Partial<CarrierResult> = {}): CarrierResult => ({
  status: events[0]!.stage, current_stage: events[0]!.stage, last_status_text: events[0]!.description, last_update: events[0]!.time, events, ...more,
} as CarrierResult);

describe('a scan that names a courier an answer once gave', () => {
  it('stays hidden from a link\'s viewers when the next answer names another courier, and its owner reads both', async () => {
    const { check, rows, page, markPrivateScans } = followed('dhl');
    await check('2026-12-05T01:00:00Z', { dhl: answer([firstRound, accepted], { courier_name: 'Ann Example' }) });
    expect(page(false).last_status_text).toBeNull();
    await check('2026-12-06T01:00:00Z', { dhl: answer([secondRound, missed, firstRound, accepted], { courier_name: 'Ben Sample' }) });
    const read = (owner: boolean) => page(owner).tracking_events.map(({ stage, description, location }) => [stage, description, location]);
    expect(read(true)).toEqual(expect.arrayContaining([
      ['out_for_delivery', secondRound.description, 'Example Town'], ['out_for_delivery', firstRound.description, 'Example Town'],
    ]));
    expect(page(true).last_status_text).toBe(secondRound.description);
    // The rounds keep their moment, stage and place.
    expect(read(false).filter(([stage]) => stage === 'out_for_delivery')).toEqual([['out_for_delivery', '', 'Example Town'], ['out_for_delivery', '', 'Example Town']]);
    expect(read(false)).toContainEqual(['failed_attempt', missed.description, 'Example Town']);
    expect(JSON.stringify(page(false))).not.toMatch(/Ann Example|Ben Sample/);
    // Then none, with every scan written again.
    await check('2026-12-07T01:00:00Z', { dhl: answer([scan('2026-12-06T19:00:00+08:00', 'Back at the depot', 'in_transit'), secondRound, missed, firstRound, accepted]) });
    expect(JSON.stringify(page(false))).not.toMatch(/Ann Example|Ben Sample/);
    expect(JSON.stringify(page(true))).toMatch(/Ann Example.*Ben Sample|Ben Sample.*Ann Example/);
    // The mark says that much and no more, and no answer of the server names it.
    const marked = [...rows.values()].filter((row) => raw(row).private_words === true);
    expect(marked.map((row) => row.description).sort()).toEqual([firstRound.description, secondRound.description]);
    expect(JSON.stringify(marked.map((row) => MARKS.map((mark) => raw(row)[mark])))).not.toMatch(/Example|Sample/);
    expect(JSON.stringify([page(true), page(false)])).not.toContain('private_');
    expect(markPrivateScans).not.toHaveBeenCalled();
  });

  it('stays hidden when another carrier takes the parcel over and knows no courier', async () => {
    const { check, page, parcel } = followed('la-poste');
    const origin = answer([firstRound, accepted], { courier_name: 'Ann Example', delivery_carrier: 'posti', delivery_tracking_number: 'CW123456785FR' });
    const delivery = answer([scan('2026-12-07T10:00:00+02:00', 'Arrived at the delivery country', 'in_transit')]);
    await check('2026-12-07T09:00:00Z', { 'la-poste': origin, posti: delivery });
    await check('2026-12-08T09:00:00Z', { 'la-poste': new NoHistoryError('La Poste', 'No history'),
      posti: answer([scan('2026-12-08T08:00:00+02:00', 'Sorted', 'in_transit'), ...delivery.events as ReturnType<typeof scan>[]]) });
    expect(parcel().carrier_data).toMatchObject({ active_tracking_carrier: 'posti' });
    expect(JSON.stringify(page(true))).toContain('Ann Example');
    expect(JSON.stringify(page(false))).not.toContain('Ann Example');
  });

  it('is hidden in what the earlier carrier adds while the carrier delivering it is down', async () => {
    const { check, rows, page } = followed('la-poste');
    const delivery = answer([scan('2026-12-05T09:00:00+02:00', 'Announced', 'in_transit')]);
    const origin = answer([accepted], { delivery_carrier: 'posti', delivery_tracking_number: 'CW123456785FR' });
    await check('2026-12-05T09:00:00Z', { 'la-poste': origin, posti: delivery });
    await check('2026-12-06T12:00:00Z', { posti: Object.assign(new Error('Bad gateway'), { status: 502 }),
      'la-poste': { ...origin, ...answer([secondRound, accepted]), courier_name: 'Ben Sample' } as CarrierResult });
    expect([...rows.values()].map((row) => row.description)).toContain(secondRound.description);
    expect(JSON.stringify(page(true))).toContain('Ben Sample');
    expect(JSON.stringify(page(false))).not.toContain('Ben Sample');
  });

  it('marks what was stored before, once, while the parcel still holds the detail', async () => {
    const before = { provider_event_id: 'unknown:round', stage: 'out_for_delivery', description: firstRound.description, location: 'Example Town',
      occurred_at: '2026-12-05T00:00:00+00:00', raw_data: { time: firstRound.time, universal_provider: '17TRACK' } };
    const door = { ...before, provider_event_id: 'unknown:door', stage: 'in_transit', description: 'Sorted', location: 'Ann Example, 12 Example Street',
      occurred_at: '2026-12-04T00:00:00+00:00' };
    const { check, rows, page, markPrivateScans } = followed('dhl', [before, door], { courier_name: 'Ann Example' });
    await check('2026-12-06T09:00:00Z', { dhl: answer([accepted]) });
    expect(markPrivateScans).toHaveBeenCalledExactlyOnceWith('parcel', ['unknown:round'], ['unknown:door']);
    await check('2026-12-07T09:00:00Z', { dhl: answer([accepted]) });
    expect(markPrivateScans).toHaveBeenCalledOnce();
    expect(raw(rows.get('unknown:round'))).toEqual({ ...before.raw_data, private_words: true });
    expect(JSON.stringify(page(true))).toMatch(/Ann Example/);
    expect(JSON.stringify(page(false))).not.toMatch(/Ann Example|12 Example Street/);
  });

  it('is hidden though another check wrote the parcel first, and this one alone knew the courier', async () => {
    const { client, check, page, markPrivateScans } = followed('dhl');
    await check('2026-12-05T01:00:00Z', { dhl: answer([firstRound, accepted]) });
    // The database answers null to a check another one overtook, and leaves the rows as they are.
    const write = client.applyTrackingSync.getMockImplementation()!;
    client.applyTrackingSync.mockImplementation(async (...given) => given[2]?.length ? null as never : write(...given));
    await check('2026-12-05T02:00:00Z', { dhl: answer([firstRound, accepted], { courier_name: 'Ann Example' }) });
    client.applyTrackingSync.mockImplementation(write);
    expect(markPrivateScans).toHaveBeenCalledOnce();
    await check('2026-12-06T01:00:00Z', { dhl: answer([secondRound, firstRound, accepted], { courier_name: 'Ben Sample' }) });
    expect(JSON.stringify(page(true))).toContain('Ann Example');
    expect(JSON.stringify(page(false))).not.toMatch(/Ann Example|Ben Sample/);
  });

  it('is hidden though the check that wrote first stored that scan, from an answer without the courier', async () => {
    const { client, check, rows, page } = followed('dhl');
    await check('2026-12-05T00:30:00Z', { dhl: answer([accepted]) });
    const write = client.applyTrackingSync.getMockImplementation()!;
    let written = false;
    client.applyTrackingSync.mockImplementation(async (...given) => {
      if (!given[2]?.length) return write(...given);
      if (!written) {
        written = true;
        await write(given[0], {}, given[2].map((event) => ({ ...event,
          raw_data: Object.fromEntries(Object.entries(raw(event)).filter(([key]) => !MARKS.includes(key))) })));
      }
      return null as never;
    });
    await check('2026-12-05T02:00:00Z', { dhl: answer([firstRound, accepted], { courier_name: 'Ann Example' }) });
    client.applyTrackingSync.mockImplementation(write);
    expect(rows.size).toBe(2);
    await check('2026-12-06T01:00:00Z', { dhl: answer([secondRound, firstRound, accepted], { courier_name: 'Ben Sample' }) });
    expect(JSON.stringify(page(true))).toContain('Ann Example');
    expect(JSON.stringify(page(false))).not.toMatch(/Ann Example|Ben Sample/);
  });

  it('leaves viewers the scans before a delivery that hold the ordinary word given for its signatory', async () => {
    const { check, page } = followed('dhl');
    const exported = scan('2026-12-03T08:00:00+08:00', 'Export Scan', 'in_transit', 'Example Hub');
    const handed = scan('2026-12-05T10:00:00+08:00', 'DELIVERED', 'delivered', 'Example Town');
    await check('2026-12-05T03:00:00Z', { dhl: answer([handed, exported, accepted], { signed_by: 'SCAN' }) });
    await check('2026-12-05T06:00:00Z', { dhl: answer([handed, exported, accepted]) });
    expect(JSON.stringify(page(false))).toContain('Export Scan');
  });

  it('marks nothing of a parcel whose answers name nobody', async () => {
    const { check, rows, markPrivateScans } = followed('dhl');
    await check('2026-12-06T09:00:00Z', { dhl: answer([missed, accepted]) });
    await check('2026-12-07T09:00:00Z', { dhl: answer([missed, accepted]) });
    expect(JSON.stringify([...rows.values()])).not.toContain('private_');
    expect(markPrivateScans).not.toHaveBeenCalled();
  });
});
