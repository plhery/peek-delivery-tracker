import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SUPPORTED_LOCALES } from '../lib/locale';
import { withRelays } from '../lib/stages';
import type { ApiParcelAlerts, ApiPublicPackage } from '../generated/apiContract';
import { toParcel } from '../store/apiRepo';
import type { Stage } from '../types';
import { stubPeekEnv } from '../test/peekEnv';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse } from './publicParcels';
import { ParcelLinkAlertService, WebPushNotificationService } from './push';
import { messagesFor } from './requestLocale';
import { returnStart, returnStep } from './returnInProgress';
import { returnState, type ReturnState } from './returnState';
import { SupabaseServiceClient, type RecentScan } from './supabase';
import type { JsonObject } from './types';

type Said = ReturnState | undefined;
/** A parcel's scans as a carrier tells them, oldest first: a day apart, named after their order (`s0`, `s1`…). */
type Told = [stage: Stage, said?: ReturnState][];
const START = Date.parse('2026-12-01T09:00:00Z');
const day = (index: number) => new Date(START + index * 86_400_000).toISOString();
const under = 'under_way' as const;
const off = 'called_off' as const;

const refused: Told = [['in_transit'], ['out_for_delivery'], ['exception', under]];

describe('the scan a return starts with', () => {
  const start = (told: Told, occurredAt = day, listed = false) => returnStart(told.map(([stage, said], index) => ({
    id: `s${index}`, stage, occurredAt: occurredAt(index), returnState: said, ...listed ? { tieOrder: index } : {} })));

  it.each<[string, Told, string | null]>([
    ['one that says so', refused, 's2'],
    ['the first of several that say so', [...refused, ['in_transit', under], ['exception', under]], 's2'],
    ['the same one while later scans only carry the parcel back', [...refused, ['in_transit'], ['customs'], ['exception']], 's2'],
    ['one in transit, for a carrier that says it there', [['in_transit'], ['in_transit', under], ['in_transit']], 's1'],
    ['none for a problem that says nothing of a return', [['in_transit'], ['exception']], null],
    ['none once the return was called off', [...refused, ['in_transit', off]], null],
    ['none once it was called off and the parcel moves on', [...refused, ['in_transit', off], ['in_transit']], null],
    ['the later one, returned again after it was called off', [...refused, ['in_transit', off], ['exception', under]], 's4'],
    ['none once the parcel is out for delivery again', [...refused, ['out_for_delivery']], null],
    ['none once it waits at a pickup point', [...refused, ['ready_for_pickup'], ['in_transit']], null],
    ['none once it is back with its sender', [...refused, ['returned']], null],
    ['none once it was delivered after all', [...refused, ['delivered']], null],
    ['the same one after a notice that the parcel was announced or accepted, once it moved', [...refused, ['in_transit'], ['registered'], ['accepted']], 's2'],
    ['none once a new label follows the problem', [...refused, ['registered']], null],
    ['none for a parcel without scans', [], null],
  ])('is %s', (_name, told, id) => expect(start(told)).toBe(id));

  it('is the newest of its instant, but for the scan that ends the parcel\'s way: a carrier may give the day alone', () => {
    const oneDay = () => day(0);
    expect(start([['out_for_delivery'], ['failed_attempt'], ['exception', under]], oneDay)).toBe('s2');
    expect(start([['exception', under], ['failed_attempt'], ['in_transit']], oneDay)).toBe('s0');
    expect(start([['exception', under], ['delivered']], oneDay)).toBeNull();
    expect(start([['exception', under], ['returned']], oneDay)).toBeNull();
    expect(start([['exception', under], ['in_transit', off]], oneDay)).toBeNull();
    // Where the source says in which order it lists them, that is the order.
    expect(start([['failed_attempt'], ['exception', under]], oneDay, true)).toBe('s1');
    expect(start([['exception', under], ['in_transit', off]], oneDay, true)).toBeNull();
    expect(start([['in_transit', off], ['exception', under]], oneDay, true)).toBe('s1');
    expect(start([['exception', under], ['out_for_delivery']], oneDay, true)).toBeNull();
  });

  it('is read only from the two words the carriers\' rules give', () => {
    expect(returnState({ return_state: under })).toBe(under);
    expect(returnState({ return_state: off })).toBe(off);
    for (const value of [null, undefined, '', 'returned', true]) expect(returnState({ return_state: value })).toBeNull();
  });
});

describe('what a scan is to its parcel\'s return', () => {
  const read = (told: Told, at = told.length - 1, occurredAt = day) => returnStep(`s${at}`, told.map(([stage, said], index) => ({
    id: `s${index}`, stage, occurredAt: occurredAt(index), ...said ? { returnState: said } : {} })));
  const step = (told: Told, at?: number) => read(told, at)?.step ?? null;

  it('starts it, goes on with it and ends it', () => {
    const told: Told = [...refused, ['in_transit'], ['exception', under], ['returned']];
    expect(told.map((_scan, at) => step(told, at))).toEqual([null, null, 'starts', 'goes_on', 'goes_on', 'ends']);
    // Its carrier says a second time that the sender has it back.
    expect(step([...told, ['returned']])).toBe('ends');
  });

  it('is a problem of its own on the way back where it says nothing of the return', () => {
    expect(step([...refused, ['exception']])).toBe('problem');
    expect(step([['in_transit'], ['exception']])).toBeNull();
  });

  it('names the return\'s first scan and the problems that told it before', () => {
    expect(read([...refused, ['in_transit', under], ['exception', under], ['exception', under]])).toMatchObject({ step: 'goes_on', start: 's2', toldBy: ['s4', 's2'] });
    // Many readers get no notification of a scan in transit.
    expect(read([['in_transit', under], ['exception', under]])).toMatchObject({ start: 's0', toldBy: [] });
  });

  it('ends the return on the day it started, for a carrier that gives the day alone', () => {
    expect(read([...refused, ['returned']], 3, () => day(0))).toMatchObject({ step: 'ends', start: 's2' });
  });

  it('is nothing where the return was called off, the parcel went out again or no return started', () => {
    expect(step([...refused, ['in_transit', off]])).toBeNull();
    expect(step([...refused, ['out_for_delivery']])).toBeNull();
    expect(step([['in_transit'], ['returned']])).toBeNull();
    expect(step([...refused, ['returned', under]])).toBeNull();
    expect(returnStep('unknown', [])).toBeNull();
  });
});

const scan = (index: number, stage: Stage, said: Said, extra: JsonObject = {}): JsonObject => ({
  id: `s${index}`, package_id: 'p1', stage, description: `Fixture scan ${index}`, location: null, occurred_at: new Date(Date.now() - (30 - index) * 3_600_000).toISOString(),
  provider_event_id: `swiss-post:s${index}`, point: null, recipient_action: null, ...said ? { return_state: said } : {}, ...extra,
});
const parcel = (told: Told, fields: JsonObject = {}): JsonObject => ({
  id: 'p1', tracking_number: 'TEST00000001', label: null, carrier: 'swiss-post', created_at: day(0), current_stage: told.at(-1)![0], sync_status: 'ok',
  expected_delivery: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10), archived_at: null, carrier_data: {},
  tracking_events: told.map(([stage, said], index) => scan(index, stage, said)), ...fields,
});

describe('return_scan, as the API serves it', () => {
  it('names the scan, without the carrier\'s expected day, and keeps the fact itself to the server', () => {
    const served = withEventPlaces(parcel(refused));
    expect(served).toMatchObject({ return_scan: 's2', expected_delivery: null });
    expect(JSON.stringify(served)).not.toContain('return_state');
    expect(withEventPlaces(parcel([...refused, ['in_transit']])).return_scan).toBe('s2');
  });

  it('is not served without a return, once it was called off or once the parcel is back or delivered', () => {
    const tomorrow = parcel(refused).expected_delivery;
    for (const told of [[['in_transit']], [['exception']], [...refused, ['in_transit', off]], [...refused, ['returned']], [...refused, ['delivered']]] as Told[]) {
      expect(withEventPlaces(parcel(told))).not.toHaveProperty('return_scan');
    }
    // Called off, the parcel is expected again.
    expect(withEventPlaces(parcel([...refused, ['in_transit', off]])).expected_delivery).toBe(tomorrow);
  });

  it('leaves out what the parcel\'s way to its reader would tell: its steps ahead, its round, its pickup point and the last day there', () => {
    const later = new Date(Date.now() + 2 * 86_400_000).toISOString();
    const waiting = (said?: ReturnState) => withEventPlaces(parcel([['in_transit'], ['ready_for_pickup', said]], {
      carrier_data: { pickup_point: 'Fixture Shop', collect_by: later.slice(0, 10), weight_kg: 1,
        routing: { version: 1, planned: { number: 'TEST00000001', carriers: { 'swiss-post': [{ stage: 'delivered', time: later, description: 'Fixture step' }] } } } },
    }));
    expect(waiting()).toMatchObject({ carrier_data: { pickup_point: 'Fixture Shop' }, pickup_deadline: later.slice(0, 10) });
    expect(waiting()).toHaveProperty('planned_events');
    const back = waiting(under);
    expect(back).toMatchObject({ return_scan: 's1', carrier_data: { weight_kg: 1 } });
    for (const field of ['pickup_deadline', 'planned_events']) expect(back).not.toHaveProperty(field);
    expect(back.carrier_data).not.toHaveProperty('pickup_point');
    const round = (said?: ReturnState) => withEventPlaces(parcel([['in_transit'], ['out_for_delivery', said]]));
    expect(round()).toHaveProperty('delivery_round_over_at');
    expect(round(under)).not.toHaveProperty('delivery_round_over_at');
  });

  it('is the scan that tells of it, though its carrier gave no stage of its own to it: it is no notice under the scan before', () => {
    const told = parcel([['in_transit'], ['exception']], {});
    (told.tracking_events as JsonObject[]).push(scan(2, 'exception', under, { stage_source: 'none' }));
    const served = withEventPlaces(told);
    expect(served.return_scan).toBe('s2');
    expect((served.tracking_events as JsonObject[]).find(({ id }) => id === 's2')).not.toHaveProperty('relay_of');
  });

  it('reaches the pages as the parcel\'s return, and a link\'s viewers unless the gift is still wrapped', () => {
    const served = withEventPlaces(parcel(refused));
    expect(toParcel(served as never).returnScan).toBe('s2');
    expect(withRelays(toParcel(served as never).events).listed.map(({ id }) => id)).toContain('s2');
    const alerts: ApiParcelAlerts = { available: false, vapidPublicKey: null };
    const shown = (link: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: day(0), forget_at: null, ...link }, package: parcel(refused),
    }, alerts).package as ApiPublicPackage;
    expect(shown({}).return_scan).toBe('s2');
    expect(shown({ owner: true, gift: true }).return_scan).toBe('s2');
    expect(shown({ gift: true })).not.toHaveProperty('return_scan');
    for (const link of [{}, { owner: true }, { gift: true }]) expect(JSON.stringify(shown(link))).not.toContain('return_state');
  });
});

describe('what a notification says of a return', () => {
  const now = START + 10 * 86_400_000;
  let client: SupabaseServiceClient;
  let web: WebPushNotificationService;
  let alerts: ParcelLinkAlertService;

  beforeEach(() => {
    stubPeekEnv();
    client = new SupabaseServiceClient('https://database.example', 'test');
    web = new WebPushNotificationService(client, 'public', 'private', 'https://delivery.example', () => now);
    alerts = new ParcelLinkAlertService(web);
    vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map());
    vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map());
    vi.spyOn(client, 'relayScans').mockResolvedValue([]);
    vi.spyOn(client, 'providerCopyScans').mockResolvedValue([]);
    vi.spyOn(client, 'archivedPackageIds').mockResolvedValue(new Set());
    vi.spyOn(client, 'stillPending').mockResolvedValue(true);
    vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
    vi.spyOn(client, 'recordParcelLinkAlertDeliveries').mockResolvedValue();
    vi.spyOn(client, 'deleteParcelLinkAlert').mockResolvedValue();
    vi.spyOn(client, 'numberHidingParcels').mockResolvedValue(new Map());
    vi.spyOn(client, 'linkRecipientDetails').mockResolvedValue(new Map());
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

  /** The scans of `told`, two hours apart up to ten minutes ago, the `fresh` last ones of them not announced yet. */
  const at = (told: Told, index: number) => new Date(now - 600_000 - (told.length - 1 - index) * 7_200_000).toISOString();
  function scans(told: Told, fresh: number, fields: JsonObject, stored: (index: number) => Partial<RecentScan> = () => ({})): JsonObject[] {
    vi.spyOn(client, 'recentScans').mockResolvedValue(new Map([['p1', told.map(([stage, said], index) => ({
      id: `s${index}`, stage, occurredAt: at(told, index), description: `Fixture scan ${index}`, source: 'example-post', ...said ? { returnState: said } : {}, ...stored(index),
    })).reverse()]]));
    vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['p1', at(told, told.length - 1)]]));
    return told.map(([stage], index) => ({
      event_id: `s${index}`, package_id: 'p1', stage, occurred_at: at(told, index), event_created_at: new Date(now - 60_000).toISOString(),
      event_has_time: true, package_stage: told.at(-1)![0], expected_delivery: null, locale: 'en', ...fields,
    })).slice(-fresh);
  }
  /** What an account's browser is told of the `fresh` scans, in the `stages` it asks for. */
  async function toAccount(told: Told, fresh = 1, stages?: Stage[], stored?: (index: number) => Partial<RecentScan>): Promise<JsonObject | null> {
    vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(scans(told, fresh, { subscription_id: 'sub', label: 'Coffee beans' }, stored)
      .filter(({ stage }) => !stages || stages.includes(stage as Stage)));
    const send = vi.spyOn(web, 'send').mockResolvedValue();
    send.mockClear();
    await web.dispatch();
    return send.mock.calls[0] ? web.payload(send.mock.calls[0][0]) : null;
  }

  it.each<[string, Told, string, string]>([
    ['its start', refused, 'Return in progress', 'Coffee beans · returning to the sender'],
    ['a scan on its way back', [...refused, ['in_transit']], 'Return in progress', 'Coffee beans · returning to the sender'],
    ['the parcel back with its sender', [...refused, ['in_transit'], ['returned']], 'Back with the sender', 'Coffee beans · the return is complete'],
    ['a return its carrier tells in one step', [['in_transit'], ['returned']], 'Returned to sender', 'Coffee beans · the carrier sent it back'],
  ])('tells %s', async (_name, told, title, body) => {
    expect(await toAccount(told)).toMatchObject({ title, body });
  });

  it('tells a return called off by its own scan', async () => {
    expect((await toAccount([...refused, ['in_transit', off]]))?.title).toBe('On its way');
  });

  it('tells the start once: a later scan that only says it again is no news, unless both come together', async () => {
    const again: Told = [...refused, ['exception', under]];
    expect(await toAccount(again)).toBeNull();
    expect(await toAccount(again, 2)).toMatchObject({ title: 'Return in progress' });
    expect(await toAccount([...again, ['exception', under]], 2)).toBeNull();
  });

  it('tells the start to a reader who asks for problems alone, whichever scan came with it', async () => {
    const problems: Stage[] = ['exception'];
    // The carrier told it in transit first, which this reader doesn't ask for.
    expect(await toAccount([['in_transit'], ['in_transit', under], ['exception', under]], 1, problems)).toMatchObject({ title: 'Return in progress' });
    // The parcel moved on, back to its sender, before the check that brought both scans.
    expect(await toAccount([...refused, ['in_transit']], 2, problems)).toMatchObject({ title: 'Return in progress' });
    // So does a missed delivery that says it, and no later problem says it again.
    expect(await toAccount([['in_transit'], ['failed_attempt', under], ['in_transit']], 2, ['failed_attempt'])).toMatchObject({ title: 'Return in progress' });
    expect(await toAccount([['in_transit'], ['failed_attempt', under], ['exception', under]], 1, ['failed_attempt', ...problems])).toBeNull();
    // Called off or delivered since, it is no news.
    expect(await toAccount([...refused, ['in_transit', off]], 2, problems)).toBeNull();
    expect(await toAccount([...refused, ['in_transit'], ['delivered']], 3, problems)).toBeNull();
    // Nor is a problem that says nothing of a return, once the parcel moved on.
    expect(await toAccount([['in_transit'], ['exception'], ['in_transit']], 2, problems)).toBeNull();
  });

  it('tells a problem on the way back as one, unless the return itself is news', async () => {
    const problems: Stage[] = ['exception'];
    const problem: Told = [...refused, ['exception']];
    expect((await toAccount(problem))?.title).toBe('Needs attention');
    expect((await toAccount(problem, 2))?.title).toBe('Return in progress');
    expect((await toAccount([...problem, ['in_transit']], 3, problems))?.title).toBe('Return in progress');
    expect((await toAccount([['in_transit'], ['in_transit', under], ['exception', under], ['exception']], 3, problems))?.title).toBe('Return in progress');
  });

  it('tells the return over the missed delivery of its day, for a carrier that gives the day alone', async () => {
    const told: Told = [['in_transit'], ['failed_attempt'], ['exception', under]];
    vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(scans(told, 2, { subscription_id: 'sub', label: 'Coffee beans' }, () => ({ occurredAt: day(9) }))
      .map((event) => ({ ...event, occurred_at: day(9), event_has_time: false })));
    const send = vi.spyOn(web, 'send').mockResolvedValue();
    await web.dispatch();
    expect(web.payload(send.mock.calls[0]![0])).toMatchObject({ title: 'Return in progress' });
  });

  it('keeps the words of a carrier whose parcel is returned from the start', async () => {
    expect((await toAccount([['in_transit'], ['exception', under], ['returned', under]], 2))?.title).toBe('Returned to sender');
  });

  it('goes on past a notice the page folds under the scan before it', async () => {
    const told: Told = [['in_transit'], ['failed_attempt', under], ['failed_attempt'], ['returned']];
    const notice = (index: number) => index === 2 ? { stageSource: 'none' } : {};
    expect((await toAccount(told, 1, undefined, notice))?.title).toBe('Back with the sender');
  });

  it('says nothing of a pickup point in a scan that sends the parcel back from it', async () => {
    expect(await toAccount([['in_transit'], ['ready_for_pickup', under]])).toMatchObject({ title: 'Return in progress', body: 'Coffee beans · returning to the sender' });
  });

  it('reads the return over the scans the page lists: without a provider\'s copies, and one row for a scan told twice', async () => {
    const event = (index: number, stage: Stage, source: string, minutes = 0) => ({
      id: `s${index}`, stage, description: `Fixture scan ${index}`, location: null, created_at: at(refused, 0), provider_event_id: `${source}:s${index}`,
      occurred_at: new Date(Date.parse(at(refused, 2)) + minutes * 60_000).toISOString(),
    });
    const told: Told = [...refused, ['failed_attempt'], ['exception', under]];
    const asCopy = (copies: JsonObject) => vi.spyOn(client, 'providerCopyScans').mockResolvedValue([copies]);
    // A missed delivery between the two that the page doesn't list, as it is a universal provider's copy of the first.
    vi.spyOn(client, 'providerCopyScans').mockResolvedValue([]);
    expect((await toAccount(told))?.title).toBe('Return in progress');
    asCopy({ id: 'p1', carrier: 'swiss-post', carrier_data: { routing: { confirmed_carrier: 'swiss-post' } },
      tracking_events: [event(2, 'exception', 'swiss-post'), { ...event(3, 'failed_attempt', 'unknown'), description: 'Fixture scan 2', universal_provider: 'ship24' }] });
    expect(await toAccount(told)).toBeNull();
  });

  it('tells a link\'s viewer the same, but nothing of a return while the gift is wrapped', async () => {
    const toLink = async (told: Told, link: JsonObject) => {
      const send = vi.spyOn(web, 'send').mockResolvedValue();
      send.mockClear();
      vi.spyOn(client, 'listPendingParcelLinkAlerts').mockResolvedValue(scans(told, 1, {
        alert_id: 'alert-1', link_id: 'k7Qm2xHd9RtW', endpoint: 'https://fcm.googleapis.com/fcm/send/synthetic', p256dh: 'synthetic-key', auth: 'synthetic-auth',
        preset: 'all', owner: false, failures: 0, gift: false, location: null, expected_delivery_changed: false, account_endpoint: false, ...link }));
      await alerts.dispatch();
      return send.mock.calls[0]?.[1] as JsonObject | undefined;
    };
    expect(await toLink(refused, {})).toMatchObject({ title: 'Return in progress', body: 'Returning to the sender' });
    expect(await toLink([...refused, ['returned']], {})).toMatchObject({ title: 'Back with the sender', body: 'The return is complete' });
    expect(JSON.stringify(await toLink(refused, { gift: true }))).not.toMatch(/return/i);
  });

  it.each(SUPPORTED_LOCALES)('has its words in %s, the list\'s own while it goes back', (locale) => {
    const row = { event_id: 's1', package_id: 'p1', stage: 'exception', package_stage: 'exception', label: 'Coffee beans', locale, occurred_at: at(refused, 2) };
    const going = web.payload({ ...row, returning: true });
    const back = web.payload({ ...row, stage: 'returned', package_stage: 'returned', back: true });
    const plain = web.payload({ ...row, stage: 'returned', package_stage: 'returned' });
    expect(going.title).toBe(messagesFor(locale)['stage.returning']);
    expect(new Set([going.title, back.title, plain.title]).size).toBe(3);
    expect(new Set([going.body, back.body, plain.body]).size).toBe(3);
    if (locale !== 'en') expect(back.title).not.toBe('Back with the sender');
  });
});
