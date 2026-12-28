import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { neverTellsArrival } from 'universal-parcel-scraper/app';
import { CARRIER_CAPABILITIES, type ApiParcelAlerts, type ApiPublicPackage } from '../generated/apiContract';
import { SUPPORTED_LOCALES } from '../lib/locale';
import { parcelStatusLabel } from '../lib/parcelStatus';
import { returnInProgress, wasSentBack } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import type { Stage } from '../types';
import { stubPeekEnv } from '../test/peekEnv';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse } from './publicParcels';
import { WebPushNotificationService } from './push';
import { messagesFor } from './requestLocale';
import type { ReturnState } from './returnState';
import { returnWord, toldScan, wayBack, type ToldScan } from './sentBack';
import { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

/** A carrier of the scraper's list, and one whose own word tells a return's start from its end. */
const SILENT = Object.keys(CARRIER_CAPABILITIES).find(neverTellsArrival)!;
const TELLS = 'swiss-post';
const START = 'Returned to shipper';
const THERE = 'Delivered to the sender';

/** A parcel's scans, oldest first, a day apart or at the instant of the one before (`with`): the stage, its words, what it says of a return and who told it. */
type Told = [stage: Stage, words: string, more?: { said?: ReturnState; by?: string; provider?: string; with?: true }][];
const now = Date.parse('2026-12-20T12:00:00Z');
const day = (told: Told, index: number) => new Date(now - 600_000 - told.slice(index + 1).filter(([, , more]) => !more?.with).length * 86_400_000).toISOString();
const scan = (told: Told, index: number, carrier: string): JsonObject => {
  const [stage, words, { said, by = carrier, provider } = {}] = told[index]!;
  return { id: `s${index}`, package_id: 'p1', stage, description: words, location: null, occurred_at: day(told, index), point: null,
    provider_event_id: `${by}:s${index}`, recipient_action: null, return_state: said ?? null, universal_provider: provider ?? null };
};
const parcel = (told: Told, carrier = SILENT, fields: JsonObject = {}): JsonObject => ({
  id: 'p1', tracking_number: 'TEST00000001', label: null, carrier, created_at: day(told, 0), current_stage: told.at(-1)![0], sync_status: 'ok',
  expected_delivery: null, archived_at: null, carrier_data: {}, tracking_events: told.map((_scan, index) => scan(told, index, carrier)), ...fields,
});
const english = messagesFor('en');
const label = (row: JsonObject) => parcelStatusLabel(toParcel(withEventPlaces(row) as never), (key) => english[key]!);

const way: Told = [['in_transit', 'On its way']];
const sent: Told = [...way, ['returned', START]];

beforeEach(() => { vi.useFakeTimers({ now, toFake: ['Date'] }); });
afterEach(() => { vi.useRealTimers(); });

describe('what a carrier\'s word on a return is worth', () => {
  const word = (words: string, source: string, stage: Stage = 'returned', returnState?: ReturnState, own = TELLS) => returnWord({ stage, description: words, source, returnState }, own);

  it('tells a start from an arrival for a carrier that is not known to say it, and leaves the others to their stage', () => {
    expect(word(START, SILENT)).toBe('sent_back');
    expect(word(THERE, SILENT)).toBe('with_sender');
    expect(word('Refused', SILENT, 'exception', 'under_way')).toBe('sent_back');
    expect(word('Refused', SILENT, 'exception')).toBeNull();
    expect(word('On its way', SILENT, 'in_transit', 'called_off')).toBeNull();
    expect(word(START, TELLS)).toBeNull();
    expect(word(START, 'shop')).toBeNull();
  });

  it('reads a universal provider\'s row as the carrier it names, else the parcel\'s', () => {
    expect(word(START, 'unknown/Ship24', 'returned', undefined, SILENT)).toBe('sent_back');
    expect(word(START, 'unknown/Ship24')).toBeNull();
    expect(word(START, `${SILENT}/17TRACK`)).toBe('sent_back');
    // The scraper's own words for the delivery that ends a provider's copy of a return.
    expect(word('Returned to the sender', 'unknown/Ship24', 'returned', undefined, SILENT)).toBe('with_sender');
    expect(word('Returned to the sender', SILENT)).toBe('sent_back');
  });
});

describe('the way back a parcel is on', () => {
  const scans = (told: Told) => told.map((_scan, index) => toldScan(scan(told, index, SILENT)));
  const ids = (told: Told, relays?: Map<string, ToldScan[]>) => wayBack(scans(told), relays).map((row) => row.id);

  it('starts anew with a new shipment, not with a notice on the way', () => {
    expect(ids([...way, ['returned', START], ['accepted', 'New parcel'], ['in_transit', 'On its way'], ['returned', START]])).toEqual(['s4']);
    expect(ids([...way, ['exception', 'Refused', { said: 'under_way' }], ['in_transit', 'On its way'], ['registered', 'Notice'], ['returned', START]])).toEqual(['s4', 's1']);
  });

  it('reads a copy with the scan it is shown under', () => {
    const copy = (words: string, stage: Stage, source: string): ToldScan => ({ ...scans([[stage, words]])[0]!, id: 'copy', source });
    const told: Told = [...sent, ['in_transit', 'On its way']];
    // A copy in a stage that would end the way back does not: the page shows the scan it is under.
    expect(ids(told, new Map([['s2', [copy('Waiting', 'ready_for_pickup', TELLS)]]]))).toEqual(['s1']);
    expect(ids(told, new Map([['s1', [copy('Returned', 'returned', TELLS)]]]))).toEqual(['s1', 'copy']);
    expect(ids(told, new Map([['s2', [copy(THERE, 'returned', SILENT)]]]))).toEqual(['copy', 's1']);
    expect(ids(told, new Map([['s2', [copy('Stopped', 'in_transit', TELLS)].map((row) => ({ ...row, returnState: 'called_off' as const }))]]))).toEqual([]);
  });
});

describe('sent_back, as the API serves it', () => {
  it.each<[string, Told, string, string]>([
    ['a return its carrier does not end', sent, SILENT, 'Sent back'],
    ['one it says again', [...sent, ['returned', 'Return to sender']], SILENT, 'Sent back'],
    ['one it starts as a problem', [...way, ['exception', 'Refused', { said: 'under_way' }]], SILENT, 'Sent back'],
    ['one it starts as a problem and says again as a return', [...way, ['exception', 'Refused', { said: 'under_way' }], ['returned', START]], SILENT, 'Sent back'],
    ['one it carries back', [...sent, ['in_transit', 'On its way']], SILENT, 'Sent back'],
    ['one told by the carrier that took the parcel over', [['in_transit', 'On its way'], ['returned', START, { by: SILENT }]], TELLS, 'Sent back'],
    ['the parcel its words say the sender has', [...sent, ['returned', THERE]], SILENT, 'Returned to sender'],
    ['the parcel another carrier brought to the sender', [...sent, ['returned', 'Returned', { by: TELLS }]], SILENT, 'Returned to sender'],
    ['the parcel its sender has, said once more by the first carrier', [...sent, ['returned', 'Returned', { by: TELLS }], ['returned', START]], SILENT, 'Returned to sender'],
    ['a return with a carrier that ends it', [...way, ['exception', 'Refused', { said: 'under_way' }]], TELLS, 'Return in progress'],
    ['one that such a carrier tells of too', [...way, ['exception', 'Refused', { said: 'under_way' }], ['in_transit', 'Going back', { said: 'under_way', by: TELLS }]], SILENT, 'Return in progress'],
    ['the parcel such a carrier returned', [...way, ['returned', START]], TELLS, 'Returned to sender'],
    ['a return called off', [...way, ['exception', 'Refused', { said: 'under_way' }], ['in_transit', 'On its way again', { said: 'called_off' }]], SILENT, 'In transit'],
    ['a parcel out for delivery again', [...sent, ['out_for_delivery', 'With the courier']], SILENT, 'Out for delivery'],
    ['a parcel delivered after all', [...sent, ['delivered', 'Delivered']], SILENT, 'Delivered'],
    ['a second return, after a round that called the first off', [...sent, ['out_for_delivery', 'With the courier'], ['returned', THERE]], SILENT, 'Returned to sender'],
    ['a parcel sent anew under its number', [...way, ['returned', THERE], ['registered', 'New label'], ['in_transit', 'On its way'], ['returned', START]], SILENT, 'Sent back'],
    ['a second return that starts', [...way, ['returned', THERE], ['out_for_delivery', 'With the courier'], ['returned', START]], SILENT, 'Sent back'],
  ])('words %s', (_name, told, carrier, words) => {
    const row = parcel(told, carrier);
    expect(label(row)).toBe(words);
    const served = withEventPlaces(row);
    expect(served.sent_back).toBe(words === 'Sent back' ? true : undefined);
    expect(JSON.stringify(served)).not.toMatch(/return_state|provider_event_id/);
  });

  it('holds while the server follows the return, and gives way to its owner\'s mark', () => {
    const held = parcel([...sent, ['exception', 'Delayed']], SILENT, { carrier_data: { return_held: true } });
    expect(label(held)).toBe('Sent back');
    expect(label(parcel([...sent, ['exception', 'Delayed']]))).toBe('Needs attention');
    expect(withEventPlaces(parcel([...way, ['exception', 'Refused', { said: 'under_way' }]], SILENT, { marked_delivered_at: new Date(now).toISOString() }))).not.toHaveProperty('sent_back');
  });

  it('changes the word alone: the parcel stays where its stage puts it', () => {
    const shown = toParcel(withEventPlaces(parcel(sent)) as never);
    expect(wasSentBack(shown)).toBe(true);
    expect(returnInProgress(shown)).toBe(false);
    expect(shown.events.at(-1)?.stage === 'returned' || shown.events[0]?.stage === 'returned').toBe(true);
  });

  it('reaches a link\'s viewers, a gift\'s only once the page says it is returned', () => {
    const alerts: ApiParcelAlerts = { available: false, vapidPublicKey: null };
    const shown = (told: Told, link: JsonObject) => (publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: day(told, 0), forget_at: null, ...link }, package: parcel(told),
    }, alerts).package as ApiPublicPackage).sent_back;
    expect(shown(sent, {})).toBe(true);
    expect(shown(sent, { gift: true })).toBe(true);
    const problem: Told = [...way, ['exception', 'Refused', { said: 'under_way' }]];
    expect(shown(problem, {})).toBe(true);
    expect(shown(problem, { gift: true })).toBeUndefined();
  });
});

describe('what a notification says of it', () => {
  let client: SupabaseServiceClient;
  let web: WebPushNotificationService;

  beforeEach(() => {
    stubPeekEnv();
    client = new SupabaseServiceClient('https://database.example', 'test');
    web = new WebPushNotificationService(client, 'public', 'private', 'https://delivery.example', () => now);
    vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map());
    vi.spyOn(client, 'relayScans').mockResolvedValue([]);
    vi.spyOn(client, 'providerCopyScans').mockResolvedValue([]);
    vi.spyOn(client, 'archivedPackageIds').mockResolvedValue(new Set());
    vi.spyOn(client, 'stillPending').mockResolvedValue(true);
    vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

  /** What an account's browser is told of the `fresh` last scans. */
  async function told(scans: Told, fresh = 1, carrier = SILENT): Promise<JsonObject | null> {
    vi.spyOn(client, 'recentScans').mockResolvedValue(new Map([['p1', scans.map(([stage, words, { said, by = carrier, provider } = {}], index) => ({
      id: `s${index}`, stage, occurredAt: day(scans, index), description: words, source: provider ? `${by}/${provider}` : by, parcelCarrier: carrier,
      ...said ? { returnState: said } : {},
    })).reverse()]]));
    vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['p1', day(scans, scans.length - 1)]]));
    vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(scans.map(([stage], index) => ({
      event_id: `s${index}`, package_id: 'p1', stage, occurred_at: day(scans, index), event_created_at: new Date(now - 60_000).toISOString(), event_has_time: true,
      package_stage: scans.at(-1)![0], expected_delivery: null, locale: 'en', subscription_id: 'sub', label: 'Coffee beans',
    })).slice(-fresh));
    const send = vi.spyOn(web, 'send').mockResolvedValue();
    send.mockClear();
    await web.dispatch();
    return send.mock.calls[0] ? web.payload(send.mock.calls[0][0]) : null;
  }
  const refused: Told = [...way, ['exception', 'Refused', { said: 'under_way' }]];
  const SENT_BACK = { title: 'Sent back', body: 'Coffee beans · returning to the sender' };

  it('says that the parcel was sent back, from the scan that starts it, whatever its stage', async () => {
    expect(await told(sent)).toMatchObject(SENT_BACK);
    expect(await told(refused)).toMatchObject(SENT_BACK);
    expect(await told([...sent, ['in_transit', 'On its way']], 2)).toMatchObject(SENT_BACK);
    expect(await told([...way, ['returned', START, { by: 'unknown', provider: 'Ship24' }]])).toMatchObject(SENT_BACK);
  });

  it('says it once, whichever way its carrier says it again', async () => {
    expect(await told([...refused, ['returned', START]])).toBeNull();
    expect(await told([...sent, ['returned', 'Return to sender']])).toBeNull();
    expect(await told([...refused, ['returned', START]], 2)).toMatchObject(SENT_BACK);
  });

  it('says it of a scan stored twice by one check, and of a parcel sent anew under its number', async () => {
    expect(await told([...sent, ['returned', START, { with: true }]], 2)).toMatchObject(SENT_BACK);
    expect(await told([...sent, ['returned', START, { with: true }]])).toBeNull();
    expect(await told([...sent, ['registered', 'New label'], ['in_transit', 'On its way'], ['returned', START]])).toMatchObject(SENT_BACK);
  });

  it('says it once where another carrier\'s copy of a scan on the way back is an acceptance', async () => {
    const scans: Told = [...sent, ['in_transit', 'On its way', { by: TELLS }], ['accepted', 'Received', { with: true }], ['returned', 'Return to sender']];
    vi.mocked(client.relayScans).mockResolvedValue([{
      id: 'p1', carrier: SILENT, carrier_data: { original_carrier: SILENT, active_tracking_carrier: TELLS },
      tracking_events: scans.map((_scan, index) => ({ ...scan(scans, index, SILENT), created_at: day(scans, index) })),
    }]);
    expect(await told(scans)).toBeNull();
    vi.mocked(client.relayScans).mockResolvedValue([]);
  });

  it('says that the sender has it once a scan does', async () => {
    expect(await told([...sent, ['returned', THERE]])).toMatchObject({ title: 'Back with the sender', body: 'Coffee beans · the return is complete' });
    expect(await told([...refused, ['returned', THERE]])).toMatchObject({ title: 'Back with the sender' });
  });

  it('keeps the words of a carrier that ends its returns, and of a parcel sent out again', async () => {
    expect(await told([...way, ['exception', 'Refused', { said: 'under_way' }]], 1, TELLS)).toMatchObject({ title: 'Return in progress' });
    expect(await told([...way, ['returned', START]], 1, TELLS)).toMatchObject({ title: 'Returned to sender' });
    expect(await told([...sent, ['out_for_delivery', 'With the courier']])).toMatchObject({ title: 'Out for delivery' });
  });
});

describe('its words', () => {
  it.each(SUPPORTED_LOCALES)('are not those of a return under way or done in %s', (locale) => {
    const words = messagesFor(locale);
    for (const prefix of ['stage', 'widget.stage']) {
      const three = ['returned', 'returning', 'sent_back'].map((stage) => (words as Record<string, string>)[`${prefix}.${stage}`]);
      expect(new Set(three).size, `${prefix} ${three.join(', ')}`).toBeGreaterThan(prefix === 'stage' ? 2 : 1);
      expect(three.slice(0, 2)).not.toContain(three[2]);
    }
  });
});
