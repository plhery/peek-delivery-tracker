import { render } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../shared/locales/en.json';
import { fakeModelContext } from '../test/modelContext';
import type { ParcelWithEvents, Stage } from '../types';
import { carrierInfo } from './carriers';
import { withDeliveryMark } from './markedDelivery';
import { listedSource, pageTools, registerPageTools, usePageTools, type PageToolSource } from './pageTools';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('./analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('./analytics')>(), trackAction: tracked }));

const NOW = Date.parse('2026-12-11T12:00:00.000Z');
const words = { t: (key: keyof typeof en) => en[key], locale: 'en' as const };

const SOON = '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a01';
const TODAY = '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a02';
const PICKUP = '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a03';
const DELIVERED = '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a04';
const ARCHIVED = '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a05';

function parcel(id: string, overrides: Partial<ParcelWithEvents>, scans: [Stage, string, string?][]): ParcelWithEvents {
  return {
    id,
    trackingNumber: '1ZDEMO202600000001',
    label: '',
    carrier: 'ups',
    createdAt: '2026-11-20T08:00:00.000Z',
    syncStatus: 'ok',
    events: scans.map(([stage, occurredAt, location], index) => ({
      id: `${id}-${index}`, parcelId: id, stage, description: `Scan ${index + 1}`, occurredAt, location,
    })),
    ...overrides,
  };
}

/** Five parcels of a fictional reader, the first with a note, its files and what the reader gave its carrier. */
function parcels(): ParcelWithEvents[] {
  return [
    parcel(SOON, {
      label: 'Running shoes', expectedDelivery: '2026-12-12', note: 'Gift for Anneliese', senderName: 'Sender Shopkeeper',
      receiverName: 'Recipient Rosalind', receiverAddress: 'Street Rosalind', signedBy: 'Signer Rosalind', dpdPostcode: '80331', phoneDigits: '4321',
      files: [{
        id: 'file-1', name: 'invoice-private.pdf', contentType: 'application/pdf', size: 1, createdAt: '2026-12-01T08:00:00.000Z',
        url: 'https://files.example/invoice-private.pdf', thumbnailUrl: null, expiresAt: '2026-12-31T08:00:00.000Z',
      }],
    }, [['registered', '2026-12-09T08:00:00.000Z'], ['in_transit', '2026-12-10T08:00:00.000Z', 'Köln']]),
    parcel(TODAY, { label: 'Books', carrier: 'swiss-post', trackingNumber: 'LX123456789CN', expectedDelivery: '2026-12-11' },
      [['out_for_delivery', '2026-12-11T07:00:00.000Z', 'Bern']]),
    parcel(PICKUP, { carrier: 'dpd', trackingNumber: '01234567890123', pickupPoint: 'Kiosk Central\nMain street 1\n8000 Zürich' },
      [['ready_for_pickup', '2026-12-10T15:00:00.000Z']]),
    parcel(DELIVERED, { label: 'Lamp' }, [['delivered', '2026-12-09T10:00:00.000Z']]),
    parcel(ARCHIVED, { label: 'Old order', archivedAt: '2026-12-01T00:00:00.000Z' }, [['delivered', '2026-11-28T10:00:00.000Z']]),
  ];
}

function source(overrides: Partial<PageToolSource> = {}): PageToolSource {
  const list = parcels();
  return {
    demo: false,
    readAt: () => new Date(NOW - 10_000).toISOString(),
    reread: vi.fn(async () => undefined),
    parcels: () => list,
    isId: (id) => /^[0-9a-f-]{36}$/i.test(id),
    open: vi.fn(),
    add: vi.fn(),
    ...overrides,
  };
}

/** The tools in a browser with WebMCP, as an agent finds them once they are registered. */
async function registered(given: PageToolSource = source()) {
  const context = fakeModelContext();
  const registration = new AbortController();
  registerPageTools(() => given, words, registration.signal);
  await vi.waitFor(() => expect(context.tools.size).toBe(4));
  return { ...context, given, registration };
}

const ids = (result: unknown) => (result as { parcels: { id: string }[] }).parcels.map((summary) => summary.id);

beforeEach(() => {
  vi.setSystemTime(NOW);
  tracked.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the page\'s assistant functions', () => {
  it('registers the four tools with their titles, and takes them back when the page goes', async () => {
    const { tools, registerTool, registration } = await registered();
    expect([...tools.keys()]).toEqual(['list_parcels', 'get_parcel', 'open_parcel', 'add_parcel']);
    expect([...tools.values()].map((tool) => tool.title)).toEqual(['List your parcels', 'Read a parcel', 'Open a parcel', 'Add a parcel']);
    expect(tools.get('list_parcels')?.annotations).toEqual({ readOnlyHint: true, untrustedContentHint: true });
    expect(tools.get('get_parcel')?.annotations).toEqual({ readOnlyHint: true, untrustedContentHint: true });
    expect(tools.get('open_parcel')?.annotations).toBeUndefined();
    expect(tools.get('add_parcel')?.annotations).toBeUndefined();
    expect(registerTool).toHaveBeenCalledWith(expect.anything(), { signal: registration.signal });
    registration.abort();
    expect(tools.size).toBe(0);
  });

  it('registers on navigator.modelContext too, and nothing in a browser without WebMCP', async () => {
    const registration = new AbortController();
    registerPageTools(() => source(), words, registration.signal);
    const context = fakeModelContext('navigator');
    registerPageTools(() => source(), words, registration.signal);
    await vi.waitFor(() => expect(context.tools.size).toBe(4));
    expect(context.registerTool).toHaveBeenCalledTimes(4);
    registration.abort();
  });

  it('registers nothing once the page has gone, and lets the next page take the names', async () => {
    const context = fakeModelContext();
    const gone = new AbortController();
    registerPageTools(() => source(), words, gone.signal);
    gone.abort();
    const next = new AbortController();
    registerPageTools(() => source(), words, next.signal);
    await vi.waitFor(() => expect(context.tools.size).toBe(4));
    expect(context.registerTool).toHaveBeenCalledTimes(4);
    next.abort();
  });

  it('lists the parcels on their way by expected day, twenty at most, as the list does', async () => {
    const { call } = await registered();
    const listed = await call('list_parcels', {}) as { parcels: Record<string, unknown>[]; total: number };
    expect(ids(listed)).toEqual([TODAY, SOON, PICKUP]);
    expect(listed.total).toBe(3);
    expect(listed.parcels[1]).toEqual({
      id: SOON,
      name: 'Running shoes',
      carrier: carrierInfo('ups', 'en').name,
      trackingNumber: '1ZDEMO202600000001',
      status: 'in_transit',
      statusText: 'Scan 2',
      needsAttention: null,
      sentBack: false,
      toPickupPoint: false,
      expectedDelivery: '2026-12-12',
      deliveredAt: null,
      lastUpdateAt: '2026-12-10T08:00:00.000Z',
      lastUpdateLocation: 'Köln',
      pickupPoint: null,
      lastDayToCollect: null,
      archived: false,
    });
    expect(listed.parcels[2]).toMatchObject({
      name: null, carrier: carrierInfo('dpd', 'en').name, status: 'ready_for_pickup', needsAttention: 'ready_for_pickup', pickupPoint: 'Kiosk Central',
    });
    expect(tracked).toHaveBeenCalledWith('app-function', 'success', 'list-parcels');
  });

  it('says a round goes to a pickup point while the parcel is out on it', async () => {
    const list = [
      parcel(TODAY, { roundToPickupPoint: true }, [['out_for_delivery', '2026-12-10T08:00:00.000Z']]),
      parcel(PICKUP, { roundToPickupPoint: true }, [['ready_for_pickup', '2026-12-10T08:00:00.000Z']]),
    ];
    const { call } = await registered(source({ parcels: () => list }));
    const { parcels } = await call('list_parcels', {}) as { parcels: { id: string; toPickupPoint: boolean }[] };
    expect(Object.fromEntries(parcels.map(({ id, toPickupPoint }) => [id, toPickupPoint]))).toEqual({ [TODAY]: true, [PICKUP]: false });
  });

  it('gives an expected day and a last day to collect only while the parcel\'s page shows them', async () => {
    const scan = (stage: Stage): [Stage, string][] => [[stage, '2026-12-10T08:00:00.000Z']];
    const list = [
      parcel(SOON, { expectedDelivery: '2026-12-10' }, scan('in_transit')),
      parcel(TODAY, { expectedDelivery: '2026-12-14' }, scan('failed_attempt')),
      parcel(PICKUP, { expectedDelivery: '2026-12-14', pickupDeadline: '2026-12-15' }, scan('ready_for_pickup')),
      parcel(DELIVERED, { pickupDeadline: '2026-12-10' }, scan('ready_for_pickup')),
      parcel(ARCHIVED, { expectedDelivery: '2026-12-11', pickupDeadline: '2026-12-15' }, scan('out_for_delivery')),
    ];
    const { call } = await registered(source({ parcels: () => list }));
    const { parcels: given } = await call('list_parcels', { status: 'all' }) as { parcels: Record<string, unknown>[] };
    expect(Object.fromEntries(given.map((summary) => [summary.id, [summary.expectedDelivery, summary.lastDayToCollect]]))).toEqual({
      [SOON]: [null, null], [TODAY]: [null, null], [PICKUP]: [null, '2026-12-15'], [DELIVERED]: [null, null], [ARCHIVED]: ['2026-12-11', null],
    });
  });

  it('gives the day alone of a status seen at a check, whose time is not the scan\'s', async () => {
    const seen = parcel(SOON, {}, [['in_transit', '2026-12-09T08:00:00.000Z'], ['delivered', '2026-12-10T15:10:40.000Z']]);
    seen.events[1]!.observed = true;
    const { call } = await registered(source({ parcels: () => [seen] }));
    expect(await call('get_parcel', { parcelId: SOON })).toMatchObject({
      parcel: { deliveredAt: '2026-12-10', lastUpdateAt: '2026-12-10' }, scans: [{ time: '2026-12-10' }, { time: '2026-12-09T08:00:00.000Z' }],
    });
  });

  it('lists by status, the others by their latest news', async () => {
    const { call } = await registered();
    expect(ids(await call('list_parcels', { status: 'attention' }))).toEqual([PICKUP]);
    expect(ids(await call('list_parcels', { status: 'today' }))).toEqual([TODAY]);
    const delivered = await call('list_parcels', { status: 'delivered' }) as { parcels: Record<string, unknown>[] };
    expect(ids(delivered)).toEqual([DELIVERED]);
    expect(delivered.parcels[0]).toMatchObject({ status: 'delivered', deliveredAt: '2026-12-09T10:00:00.000Z', archived: false });
    expect(ids(await call('list_parcels', { status: 'archived' }))).toEqual([ARCHIVED]);
    expect(ids(await call('list_parcels', { status: 'all' }))).toEqual([TODAY, PICKUP, SOON, DELIVERED, ARCHIVED]);
  });

  it('searches every parcel unless a status is given, and counts every match beyond the limit', async () => {
    const { call } = await registered();
    expect(ids(await call('list_parcels', { searchText: 'lamp' }))).toEqual([DELIVERED]);
    expect(ids(await call('list_parcels', { searchText: 'lamp', status: 'active' }))).toEqual([]);
    expect(ids(await call('list_parcels', { searchText: ' LX 123 456 789 CN ' }))).toEqual([TODAY]);
    expect(ids(await call('list_parcels', { searchText: 'Köln' }))).toEqual([SOON]);
    expect(await call('list_parcels', { status: 'all', limit: 2 })).toMatchObject({ total: 5, parcels: [{ id: TODAY }, { id: PICKUP }] });
    expect(await call('list_parcels', { limit: 50 })).toMatchObject({ total: 3 });
  });

  it('never gives nor searches the reader\'s notes, their files, the sender or what the reader gave a carrier', async () => {
    const { call } = await registered();
    for (const searchText of ['Anneliese', 'invoice-private', 'Sender Shopkeeper', 'Rosalind', '80331', '4321']) {
      expect(await call('list_parcels', { searchText })).toEqual({ parcels: [], total: 0 });
    }
    const answers = JSON.stringify([
      await call('list_parcels', { status: 'all', limit: 50 }),
      await call('get_parcel', { parcelId: SOON }),
    ]);
    for (const secret of ['Anneliese', 'invoice-private', 'files.example', 'Shopkeeper', 'Rosalind', '80331', '4321']) {
      expect(answers).not.toContain(secret);
    }
  });

  it('gets a parcel with its scans, newest first, fifty at most', async () => {
    const many = parcel(SOON, { label: 'Many scans' }, Array.from({ length: 60 }, (_, index) => [
      'in_transit', new Date(Date.parse('2026-11-01T00:00:00.000Z') + index * 3_600_000).toISOString(), index % 2 ? 'Basel' : undefined,
    ] as [Stage, string, string?]));
    const { call } = await registered(source({ parcels: () => [many] }));
    const got = await call('get_parcel', { parcelId: SOON }) as {
      parcel: { id: string; name: string }; scans: { time: string; status: string; description: string; location: string | null }[];
    };
    expect(got.parcel).toMatchObject({ id: SOON, name: 'Many scans', statusText: 'Scan 60' });
    expect(got.scans).toHaveLength(50);
    expect(got.scans[0]).toEqual({ time: '2026-11-03T11:00:00.000Z', status: 'in_transit', description: 'Scan 60', location: 'Basel' });
    expect(got.scans[1]).toMatchObject({ description: 'Scan 59', location: null });
    expect(got.scans.at(-1)).toMatchObject({ description: 'Scan 11' });
    expect(tracked).toHaveBeenCalledWith('app-function', 'success', 'get-parcel');
  });

  it('lists a scan once, as the journal does, with the other words told under it', async () => {
    const told = parcel(SOON, {}, [
      ['accepted', '2026-12-08T08:00:00.000Z'], ['in_transit', '2026-12-08T10:00:00.000Z', 'Basel'], ['in_transit', '2026-12-08T10:02:00.000Z', 'Basel'],
      ['in_transit', '2026-12-08T10:03:00.000Z'], ['in_transit', '2026-12-10T09:00:00.000Z'],
    ]);
    const scan = `${SOON}-1`;
    // Another carrier's copy in the same words, one in other words, and a notice of two days later.
    const texts = ['Scan 1', 'At the hub', 'At the hub', 'Arrived at the partner', 'Kept at the hub'];
    const { call } = await registered(source({ parcels: () => [{
      ...told, events: told.events.map((event, at) => ({ ...event, description: texts[at]!, ...at > 1 ? { relayOf: scan } : {} })),
    }] }));
    expect(await call('get_parcel', { parcelId: SOON })).toMatchObject({ scans: [
      { time: '2026-12-08T10:00:00.000Z', description: 'At the hub', location: 'Basel', also: ['Arrived at the partner', 'Kept at the hub (2026-12-10)'] },
      { description: 'Scan 1' },
    ] });
    const { scans } = await call('get_parcel', { parcelId: SOON }) as { scans: object[] };
    expect(scans).toHaveLength(2);
    expect(scans[1]).not.toHaveProperty('also');
  });

  it('lists as expected today only a parcel it gives today\'s expected day for, or one on today\'s round', async () => {
    const list = [
      parcel(SOON, { expectedDelivery: '2026-12-11' }, [['in_transit', '2026-12-10T08:00:00.000Z']]),
      parcel(TODAY, { expectedDelivery: '2026-12-11' }, [['failed_attempt', '2026-12-11T08:00:00.000Z']]),
      parcel(PICKUP, { expectedDelivery: '2026-12-11' }, [['ready_for_pickup', '2026-12-11T08:00:00.000Z']]),
      parcel(DELIVERED, { expectedDelivery: '2026-12-10' }, [['out_for_delivery', '2026-12-11T07:00:00.000Z']]),
      // Midnight in Bern is the evening before in UTC, this reader's clock.
      parcel(ARCHIVED, { expectedDelivery: '2026-12-12T00:30:00+01:00' }, [['in_transit', '2026-12-09T08:00:00.000Z']]),
    ];
    const { call } = await registered(source({ parcels: () => list }));
    const { parcels: given, total } = await call('list_parcels', { status: 'today' }) as { parcels: { id: string }[]; total: number };
    expect(given.map(({ id }) => id).sort()).toEqual([SOON, DELIVERED, ARCHIVED].sort());
    expect(total).toBe(3);
  });

  it('says who marked a parcel as delivered, and the stage of a step without words, never the carrier\'s older line', async () => {
    const marked = withDeliveryMark(parcel(SOON, { lastStatusText: 'Scan 1' }, [['in_transit', '2026-12-10T08:00:00.000Z']]), '2026-12-11T09:00:00.000Z');
    const base = parcel(TODAY, { lastStatusText: 'Scan 1' }, [['accepted', '2026-12-10T08:00:00.000Z'], ['out_for_delivery', '2026-12-11T07:00:00.000Z']]);
    const unworded = { ...base, events: base.events.map((event) => event.stage === 'out_for_delivery' ? { ...event, description: '' } : event) };
    const { call } = await registered(source({ parcels: () => [marked, unworded] }));
    const words = 'Marked as delivered by the user';
    expect(await call('list_parcels', { status: 'all' })).toMatchObject({ parcels: expect.arrayContaining([
      expect.objectContaining({ id: SOON, status: 'delivered', statusText: words }),
      expect.objectContaining({ id: TODAY, status: 'out_for_delivery', statusText: 'Out for delivery' }),
    ]) });
    expect(await call('get_parcel', { parcelId: SOON })).toMatchObject({ scans: [{ description: words }, { description: 'Scan 1' }] });
    expect(await call('get_parcel', { parcelId: TODAY })).toMatchObject({ scans: [{ description: 'Out for delivery' }, { description: 'Scan 1' }] });
  });

  it.each([
    ['list_parcels', { status: 'shipped' }, 'status is one of active, attention, today, delivered, archived, all.'],
    ['list_parcels', { status: 3 }, 'status is one of active, attention, today, delivered, archived, all.'],
    ['list_parcels', { searchText: ['lamp'] }, 'searchText is words to search for.'],
    ['list_parcels', { limit: 0 }, 'limit is from 1 to 50.'],
    ['list_parcels', { limit: 51 }, 'limit is from 1 to 50.'],
    ['list_parcels', { limit: 2.5 }, 'limit is from 1 to 50.'],
    ['list_parcels', { limit: '5' }, 'limit is from 1 to 50.'],
    ['get_parcel', {}, 'parcelId is a parcel\'s id, as list_parcels gives it.'],
    ['get_parcel', { parcelId: 'parcel-1' }, 'parcelId is a parcel\'s id, as list_parcels gives it.'],
    ['open_parcel', { parcelId: 42 }, 'parcelId is a parcel\'s id, as list_parcels gives it.'],
    ['add_parcel', {}, 'trackingNumber is a tracking number or link of 1 to 2048 characters.'],
    ['add_parcel', { trackingNumber: '   ' }, 'trackingNumber is a tracking number or link of 1 to 2048 characters.'],
    ['add_parcel', { trackingNumber: 'x'.repeat(2049) }, 'trackingNumber is a tracking number or link of 1 to 2048 characters.'],
    ['add_parcel', { trackingNumber: 1234 }, 'trackingNumber is a tracking number or link of 1 to 2048 characters.'],
  ])('%s refuses %j and counts why', async (name, input, message) => {
    const { call, given } = await registered();
    await expect(call(name, input)).rejects.toMatchObject({ name: 'PageToolError', reason: 'invalid', message });
    expect(tracked).toHaveBeenCalledWith('app-function', 'error', name.replace('_', '-'), 'invalid');
    expect(given.open).not.toHaveBeenCalled();
    expect(given.add).not.toHaveBeenCalled();
  });

  it('takes no arguments as the defaults', async () => {
    const { call } = await registered();
    expect(ids(await call('list_parcels', null))).toEqual([TODAY, SOON, PICKUP]);
    expect(ids(await call('list_parcels', { status: null, searchText: null, limit: null }))).toEqual([TODAY, SOON, PICKUP]);
  });

  it('knows no parcel the list does not hold', async () => {
    const { call, given } = await registered();
    const unknown = '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7aff';
    await expect(call('get_parcel', { parcelId: unknown })).rejects.toMatchObject({ reason: 'not-found', message: 'The user has no parcel with this id in Peek.' });
    await expect(call('open_parcel', { parcelId: unknown })).rejects.toMatchObject({ reason: 'not-found' });
    expect(given.open).not.toHaveBeenCalled();
    expect(tracked).toHaveBeenCalledWith('app-function', 'error', 'get-parcel', 'not-found');
    expect(tracked).toHaveBeenCalledWith('app-function', 'error', 'open-parcel', 'not-found');
  });

  it('opens a parcel\'s page and Add with the number, which adds nothing itself', async () => {
    const { call, given } = await registered();
    await expect(call('open_parcel', { parcelId: ` ${PICKUP} ` })).resolves.toBe('Peek shows the parcel\'s page.');
    expect(given.open).toHaveBeenCalledWith(PICKUP);
    await expect(call('add_parcel', { trackingNumber: '  LX123456789CN \n' })).resolves.toMatch(/once the user confirms it/);
    expect(given.add).toHaveBeenCalledWith('LX123456789CN');
    expect(tracked).toHaveBeenCalledWith('app-function', 'success', 'open-parcel');
    expect(tracked).toHaveBeenCalledWith('app-function', 'success', 'add-parcel');
  });

  it('reads none of the demo\'s parcels, and still opens Add', async () => {
    const { call, given } = await registered(source({ demo: true }));
    const demo = { reason: 'demo', message: 'Peek is showing its demo, which holds none of the user\'s parcels.' };
    await expect(call('list_parcels', {})).rejects.toMatchObject(demo);
    await expect(call('get_parcel', { parcelId: SOON })).rejects.toMatchObject(demo);
    await expect(call('open_parcel', { parcelId: SOON })).rejects.toMatchObject(demo);
    expect(given.open).not.toHaveBeenCalled();
    expect(given.reread).not.toHaveBeenCalled();
    await call('add_parcel', { trackingNumber: '1ZDEMO202600000001' });
    expect(given.add).toHaveBeenCalledWith('1ZDEMO202600000001');
    expect(tracked).toHaveBeenCalledWith('app-function', 'error', 'list-parcels', 'demo');
  });

  it('answers a failure of its own with no detail, counted as failed', async () => {
    const { call } = await registered(source({ parcels: () => { throw new TypeError('storage of 80331 broke'); } }));
    await expect(call('list_parcels', {})).rejects.toThrow(new Error('Peek could not read its parcels.'));
    expect(tracked).toHaveBeenCalledWith('app-function', 'error', 'list-parcels', 'failed');
  });

  describe('a list read a while ago', () => {
    it('is read again first, and answers with what it reads', async () => {
      let list = parcels().slice(0, 1);
      const given = source({
        readAt: () => new Date(NOW - 61_000).toISOString(),
        parcels: () => list,
        reread: vi.fn(async () => { list = parcels(); }),
      });
      const { call } = await registered(given);
      expect(ids(await call('list_parcels', { status: 'all' }))).toHaveLength(5);
      expect(given.reread).toHaveBeenCalledTimes(1);
    });

    it('is read when it never was, and not when it is fresh', async () => {
      const never = source({ readAt: () => null });
      await (await registered(never)).call('list_parcels', {});
      expect(never.reread).toHaveBeenCalledTimes(1);
      const fresh = source({ readAt: () => new Date(NOW - 59_000).toISOString() });
      const { call, registration } = await registered(fresh);
      await call('get_parcel', { parcelId: SOON });
      expect(fresh.reread).not.toHaveBeenCalled();
      registration.abort();
    });

    it('answers with what the list holds after eight seconds, or when the reading fails', async () => {
      let reading: AbortSignal | undefined;
      const slow = source({ readAt: () => null, reread: vi.fn((signal: AbortSignal) => { reading = signal; return new Promise(() => undefined); }) });
      const { call, registration } = await registered(slow);
      vi.useFakeTimers({ now: NOW });
      const answer = call('list_parcels', {});
      await vi.advanceTimersByTimeAsync(7_999);
      expect(reading?.aborted).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(ids(await answer)).toEqual([TODAY, SOON, PICKUP]);
      expect(reading?.aborted).toBe(true);
      vi.useRealTimers();
      vi.setSystemTime(NOW);
      registration.abort();

      const failing = source({ readAt: () => null, reread: vi.fn(async () => { throw new Error('offline'); }) });
      expect(ids(await (await registered(failing)).call('list_parcels', {}))).toEqual([TODAY, SOON, PICKUP]);
    });

    it('counts nothing of a call the agent gave up on', async () => {
      const slow = source({ readAt: () => null, reread: vi.fn(() => new Promise(() => undefined)) });
      const { call } = await registered(slow);
      const cancel = new AbortController();
      const answer = call('list_parcels', {}, cancel.signal);
      cancel.abort();
      await expect(answer).rejects.toMatchObject({ name: 'AbortError' });
      expect(tracked).not.toHaveBeenCalled();
    });
  });
});

describe('an account\'s list', () => {
  it('reads the list\'s latest parcels, reads it again by retrying, and takes a parcel\'s id in any case', async () => {
    let list = parcels().slice(0, 2);
    const retryLoad = vi.fn(async () => { list = parcels(); });
    const open = vi.fn();
    const shown = listedSource({ mode: 'api', readAt: null, retryLoad, currentParcels: () => list }, { open, add: vi.fn() });
    const [listTool, , openTool] = pageTools(() => shown, words);
    expect(await listTool!.execute({ status: 'all' })).toMatchObject({ total: 5 });
    expect(retryLoad).toHaveBeenCalledTimes(1);
    expect(shown.isId(SOON.toUpperCase())).toBe(true);
    expect(shown.isId('k7Qm2xHd9RtW')).toBe(false);
    await openTool!.execute({ parcelId: SOON });
    expect(open).toHaveBeenCalledWith(SOON);
    expect(listedSource({ mode: 'demo', readAt: null, retryLoad, currentParcels: () => list }, { open, add: vi.fn() }).demo).toBe(true);
  });

  it('is given while the page shows it, and taken back when it goes', async () => {
    const context = fakeModelContext();
    let shown = source({ parcels: () => parcels().slice(0, 1) });
    function Page({ given }: { given: PageToolSource | null }) {
      usePageTools(given);
      return null;
    }
    const page = render(createElement(Page, { given: shown }));
    await vi.waitFor(() => expect(context.tools.size).toBe(4));
    // A new source each render: the tools stay, and read the latest.
    shown = source();
    page.rerender(createElement(Page, { given: shown }));
    expect(context.registerTool).toHaveBeenCalledTimes(4);
    expect(ids(await context.call('list_parcels', {}))).toEqual([TODAY, SOON, PICKUP]);
    page.rerender(createElement(Page, { given: null }));
    expect(context.tools.size).toBe(0);
    page.rerender(createElement(Page, { given: shown }));
    await vi.waitFor(() => expect(context.tools.size).toBe(4));
    page.unmount();
    expect(context.tools.size).toBe(0);
  });
});
