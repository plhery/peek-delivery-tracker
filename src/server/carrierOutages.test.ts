import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { carrierUnavailable, forgetCarrierOutages, loadCarrierOutages } from './carrierOutages';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse } from './publicParcels';
import type { JsonObject } from './types';

const SINCE = '2026-11-19T12:20:41.000Z';
const NOW = Date.parse('2026-11-19T18:00:00Z');
const client = (outages: Record<string, string>, refusals: Record<string, string> = {}, holds: readonly string[] = []) => ({
  carrierOutages: vi.fn(async () => new Map(Object.entries(outages))), carrierRefusals: vi.fn(async () => new Map(Object.entries(refusals))),
  adapterHoldRuns: vi.fn(async (key: string) => holds.includes(key)),
});

function parcel(overrides: JsonObject = {}): JsonObject {
  return {
    id: 'parcel', tracking_number: 'TESTCP00001', carrier: 'colis-prive', sync_status: 'error', sync_error: 'carrier:transport',
    created_at: '2026-11-18T08:00:00Z', carrier_data: { routing: { last_success_at: '2026-11-19T11:20:00Z' } },
    tracking_events: [{ id: 'scan', stage: 'in_transit', description: 'Colis en transit', location: null,
      occurred_at: '2026-11-19T07:00:00Z', created_at: '2026-11-19T07:05:00Z' }],
    ...overrides,
  };
}

afterEach(() => {
  forgetCarrierOutages();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('carrier outages', () => {
  it('tells a waiting parcel its carrier is down, with the carrier\'s page for the number, until the carrier answers again', async () => {
    const down = client({ 'colis-prive': SINCE });
    await loadCarrierOutages(down, NOW);
    expect(withEventPlaces(parcel()).carrier_outage).toEqual({
      carrier: 'colis-prive', since: SINCE,
      // The catalog's page for the number, on whichever host Colis Privé serves it from.
      tracking_url: expect.stringMatching(/^https:\/\/(?:www\.)?colisprive\.com\/moncolis\/pages\/DetailColis\.aspx\?numColis=TESTCP00001&lang=fr$/),
    });
    // Read once a minute: the list a minute old stands until then.
    await loadCarrierOutages(down, NOW + 30_000);
    expect(down.carrierOutages).toHaveBeenCalledTimes(1);

    const back = client({});
    await loadCarrierOutages(back, NOW + 60_000);
    await vi.waitFor(() => expect(withEventPlaces(parcel())).not.toHaveProperty('carrier_outage'));
    expect(back.carrierOutages).toHaveBeenCalledTimes(1);
  });

  it('says nothing for a parcel whose own check failed while its carrier answers others', async () => {
    await loadCarrierOutages(client({ nacex: SINCE }), NOW);
    expect(withEventPlaces(parcel())).not.toHaveProperty('carrier_outage');
    expect(withEventPlaces(parcel({ carrier: 'nacex', tracking_number: 'TESTNX00001' })).carrier_outage).toMatchObject({ carrier: 'nacex' });
    // Another source answered for it since the site went down: it is not waiting for the carrier.
    expect(withEventPlaces(parcel({ carrier: 'nacex', tracking_number: 'TESTNX00001',
      carrier_data: { routing: { last_success_at: '2026-11-19T13:00:00Z' } } }))).not.toHaveProperty('carrier_outage');
  });

  it('says nothing once the parcel is delivered or returned', async () => {
    await loadCarrierOutages(client({ 'colis-prive': SINCE }), NOW);
    for (const stage of ['delivered', 'returned']) {
      const ended = parcel({ tracking_events: [...parcel().tracking_events as JsonObject[], { id: 'end', stage, description: 'Fin',
        location: null, occurred_at: '2026-11-19T10:00:00Z', created_at: '2026-11-19T10:05:00Z' }] });
      expect(withEventPlaces(ended)).not.toHaveProperty('carrier_outage');
    }
  });

  it('says nothing, nor of a refusal, once its owner marked the parcel as delivered, until a scan overtakes the mark', async () => {
    for (const carriers of [client({ 'colis-prive': SINCE }), client({}, { 'colis-prive': SINCE })]) {
      forgetCarrierOutages();
      await loadCarrierOutages(carriers, NOW);
      const waiting = (mark?: string) => withEventPlaces(parcel({ last_synced_at: '2026-11-19T15:00:00Z', ...mark ? { marked_delivered_at: mark } : {},
        carrier_data: { routing: { last_success_at: '2026-11-19T11:20:00Z', consecutive_failures: 2 } } }));
      const said = (row: JsonObject) => ['carrier_outage', 'carrier_refusal'].filter((key) => key in row);
      expect(said(waiting())).toHaveLength(1);
      expect(said(waiting('2026-11-19T16:00:00Z'))).toEqual([]);
      expect(said(waiting('2026-11-19T06:00:00Z'))).toHaveLength(1);
    }
  });

  it('serves parcels without it when the list cannot be read, and keeps a list read lately', async () => {
    const failing = { ...client({}), carrierOutages: vi.fn(async () => { throw new Error('down'); }) };
    await loadCarrierOutages(failing, NOW);
    expect(withEventPlaces(parcel())).not.toHaveProperty('carrier_outage');
    await loadCarrierOutages(client({ 'colis-prive': SINCE }), NOW + 1);
    await loadCarrierOutages(failing, NOW + 120_000);
    await vi.waitFor(() => expect(failing.carrierOutages).toHaveBeenCalledTimes(2));
    expect(withEventPlaces(parcel()).carrier_outage).toBeDefined();
  });

  it('leaves the carrier\'s page out for a link\'s viewer not shown the number, and says nothing on a wrapped gift', async () => {
    await loadCarrierOutages(client({ 'colis-prive': SINCE }), NOW);
    const alerts = { available: true, vapidPublicKey: `B${'A'.repeat(86)}` };
    const shown = (link: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-11-18T08:00:00Z', forget_at: null, ...link }, package: parcel(),
    } as Parameters<typeof publicParcelResponse>[0], alerts).package;
    expect(shown({ owner: true }).carrier_outage?.tracking_url).toContain('TESTCP00001');
    expect(shown({ owner: false, show_number: true }).carrier_outage?.tracking_url).toContain('TESTCP00001');
    expect(shown({ owner: false }).carrier_outage).toEqual({ carrier: 'colis-prive', since: SINCE });
    expect(JSON.stringify(shown({ owner: false }))).not.toContain('TESTCP00001');
    expect(shown({ owner: false, gift: true, show_number: true })).not.toHaveProperty('carrier_outage');
  });

  it('never passes on the link the parcel was given to those its own link is shared with', async () => {
    await loadCarrierOutages(client({ 'trans-o-flex': SINCE, 'colis-prive': SINCE }), NOW);
    // Made up: the carrier's own link with a delivery postcode and house number, and one with a key.
    const address = 'https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=9000000001&type=ref&zip=10115&streetno=12a';
    const given = parcel({ carrier: 'trans-o-flex', tracking_number: '9000000001', tracking_url: address });
    const handed = parcel({ carrier: 'planzer', tracking_number: 'TESTPL00001', tracking_url: address,
      carrier_data: { active_tracking_carrier: 'colis-prive', active_tracking_number: 'TESTCP00001', original_carrier: 'planzer',
        original_tracking_number: 'TESTPL00001', original_tracking_url: address } });
    const alerts = { available: true, vapidPublicKey: `B${'A'.repeat(86)}` };
    for (const [stored, carrier] of [[given, 'trans-o-flex'], [handed, 'colis-prive']] as const) {
      expect(withEventPlaces(stored).carrier_outage).toMatchObject({ carrier });
      for (const link of [{ owner: true }, { owner: false, show_number: true }, { owner: false }]) {
        const answer = publicParcelResponse({ link: { id: 'k7Qm2xHd9RtW', created_at: '2026-11-18T08:00:00Z', forget_at: null, ...link },
          package: stored } as unknown as Parameters<typeof publicParcelResponse>[0], alerts);
        expect(answer.package.carrier_outage).toMatchObject({ carrier, since: SINCE });
        expect(JSON.stringify(answer)).not.toMatch(/10115|12a/);
      }
    }
    // The account that holds the parcel keeps its own link.
    expect((withEventPlaces(given).carrier_outage as JsonObject).tracking_url).toBe(address);
  });
});

describe('carriers that refuse every check', () => {
  // Checked twice since Speedy began to refuse, after an answer the day before.
  const refused = (overrides: JsonObject = {}, routing: JsonObject = {}) => parcel({
    carrier: 'speedy', tracking_number: '00000000001', sync_error: 'carrier:challenge', last_synced_at: '2026-11-19T15:00:00Z',
    carrier_data: { routing: { last_success_at: '2026-11-18T11:20:00Z', consecutive_failures: 2, ...routing } }, ...overrides,
  });

  it('tells a parcel nobody else could tell of, with the carrier\'s page for the number', async () => {
    await loadCarrierOutages(client({}, { speedy: SINCE }), NOW);
    expect(withEventPlaces(refused())).toMatchObject({ carrier_refusal: { carrier: 'speedy', since: SINCE, tracking_url: expect.stringContaining('00000000001') } });
    expect(withEventPlaces(refused())).not.toHaveProperty('carrier_outage');
    // Never one: no answer was ever stored.
    expect(withEventPlaces(refused({}, { last_success_at: undefined })).carrier_refusal).toBeDefined();
  });

  it.each([
    ['another carrier\'s parcel', { carrier: 'nacex', tracking_number: 'TESTNX00001' }, {}],
    ['one someone answered for since', {}, { last_success_at: '2026-11-19T13:00:00Z', consecutive_failures: 0 }],
    ['one not checked since', { last_synced_at: '2026-11-19T11:00:00Z' }, {}],
    ['one never checked', { last_synced_at: null }, {}],
    ['one whose last check found an answer', {}, { consecutive_failures: 0 }],
    ['one whose number its carrier doesn\'t know', { sync_error: 'carrier:refused_number' }, {}],
  ])('says nothing on %s', async (_, overrides, routing) => {
    await loadCarrierOutages(client({}, { speedy: SINCE }), NOW);
    expect(withEventPlaces(refused(overrides, routing))).not.toHaveProperty('carrier_refusal');
  });

  it('says nothing once the parcel is delivered, and leaves the word to an outage', async () => {
    await loadCarrierOutages(client({}, { speedy: SINCE }), NOW);
    const events = [{ id: 'end', stage: 'delivered', description: 'Delivered', location: null, occurred_at: '2026-11-19T10:00:00Z', created_at: '2026-11-19T10:05:00Z' }];
    expect(withEventPlaces(refused({ tracking_events: events }))).not.toHaveProperty('carrier_refusal');
    forgetCarrierOutages();
    await loadCarrierOutages(client({ speedy: SINCE }, { speedy: SINCE }), NOW);
    expect(withEventPlaces(refused()).carrier_outage).toBeDefined();
    expect(withEventPlaces(refused())).not.toHaveProperty('carrier_refusal');
  });

  it('goes with the carrier\'s first answer', async () => {
    await loadCarrierOutages(client({}, { speedy: SINCE }), NOW);
    await loadCarrierOutages(client({}), NOW + 60_000);
    await vi.waitFor(() => expect(withEventPlaces(refused())).not.toHaveProperty('carrier_refusal'));
  });

  it('leaves the carrier\'s page out for a viewer not shown the number, and says nothing on a wrapped gift', async () => {
    await loadCarrierOutages(client({}, { speedy: SINCE }), NOW);
    const shown = (link: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-11-18T08:00:00Z', forget_at: null, ...link }, package: refused(),
    } as Parameters<typeof publicParcelResponse>[0], { available: true, vapidPublicKey: `B${'A'.repeat(86)}` }).package;
    expect(shown({ owner: true }).carrier_refusal?.tracking_url).toContain('00000000001');
    expect(shown({ owner: false }).carrier_refusal).toEqual({ carrier: 'speedy', since: SINCE });
    expect(shown({ owner: false, gift: true, show_number: true })).not.toHaveProperty('carrier_refusal');
  });
});

describe('a carrier that refuses one parcel\'s checks', () => {
  // Refused since the check after its last answer, while the carrier answers for others.
  const failure = (overrides: JsonObject = {}) => ({ kind: 'verification', count: 2, user_error: 'carrier:challenge', retry_at: '2026-11-19T17:00:00.000Z',
    refused_since: SINCE, ...overrides });
  const alone = (overrides: JsonObject = {}, routing: JsonObject = {}) => parcel({
    carrier: 'speedy', tracking_number: '00000000001', sync_error: 'carrier:challenge', last_synced_at: '2026-11-19T17:00:00Z',
    carrier_data: { routing: { last_success_at: '2026-11-19T11:20:00.000Z', consecutive_failures: 2, failures: { speedy: failure() }, ...routing } }, ...overrides,
  });
  beforeEach(() => { vi.useFakeTimers({ now: NOW, toFake: ['Date'] }); });
  afterEach(() => { vi.useRealTimers(); });

  it('says so as one that refuses every parcel\'s, whether or not the lists were read', async () => {
    const refusal = { carrier: 'speedy', since: SINCE, tracking_url: expect.stringContaining('00000000001') };
    expect(withEventPlaces(alone()).carrier_refusal).toEqual(refusal);
    await loadCarrierOutages(client({}), NOW);
    expect(withEventPlaces(alone()).carrier_refusal).toEqual(refusal);
    // Never answered for at all.
    expect(withEventPlaces(alone({}, { last_success_at: undefined })).carrier_refusal).toEqual(refusal);
    // One it refuses with every other parcel is waiting since the refusals of all began.
    forgetCarrierOutages();
    await loadCarrierOutages(client({}, { speedy: '2026-11-19T12:00:00.000Z' }), NOW);
    expect(withEventPlaces(alone()).carrier_refusal).toMatchObject({ since: '2026-11-19T12:00:00.000Z' });
  });

  it('counts from the last answer another source gave', () => {
    expect(withEventPlaces(alone({}, { last_success_at: '2026-11-19T13:30:00.000Z' })).carrier_refusal).toMatchObject({ since: '2026-11-19T13:30:00.000Z' });
    expect(withEventPlaces(alone({}, { last_success_at: '2026-11-19T14:30:00.000Z' }))).not.toHaveProperty('carrier_refusal');
  });

  it.each([
    ['one refused for less than three hours', { last_synced_at: '2026-11-19T15:00:00Z' }, {}],
    ['one whose last check found an answer', {}, { consecutive_failures: 0 }],
    ['one that missed a single check', {}, { consecutive_failures: 1 }],
    ['one whose carrier did not answer rather than refuse', {}, { failures: { speedy: failure({ kind: 'transport', refused_since: undefined }) } }],
    ['one another carrier refuses', {}, { failures: { econt: failure() } }],
    ['one no longer checked', { last_synced_at: '2026-11-17T17:00:00Z' }, { last_success_at: '2026-11-16T11:20:00.000Z',
      failures: { speedy: failure({ refused_since: '2026-11-16T12:20:00.000Z' }) } }],
    ['one never checked', { last_synced_at: null }, {}],
    ['one whose number its carrier doesn\'t know', { sync_error: 'carrier:number_unknown' }, {}],
    ['one marked as delivered', { marked_delivered_at: '2026-11-19T16:00:00Z' }, {}],
  ])('says nothing on %s', (_, overrides, routing) => {
    expect(withEventPlaces(alone(overrides, routing))).not.toHaveProperty('carrier_refusal');
  });
});

describe('the postcode that names where a DHL parcel waits', () => {
  const waiting = (overrides: JsonObject = {}, data: JsonObject = {}) => parcel({
    carrier: 'dhl', tracking_number: '00340434161094000001', sync_status: 'ok', sync_error: null, last_synced_at: '2026-11-19T15:00:00Z',
    current_stage: 'ready_for_pickup', dpd_postcode: null, carrier_data: data,
    tracking_events: [{ id: 'waits', stage: 'ready_for_pickup', description: 'Ready for pickup', location: null,
      occurred_at: '2026-11-19T10:00:00Z', created_at: '2026-11-19T10:05:00Z' }], ...overrides,
  });
  const withBrowser = () => vi.stubEnv('DHL_DEVTOOLS_WS_ENDPOINT', 'ws://browser.invalid/devtools');

  it('is asked while the server can ask DHL with it', async () => {
    withBrowser();
    await loadCarrierOutages(client({}), NOW);
    expect(withEventPlaces(waiting()).pickup_postcode_asked).toBe(true);
  });

  it.each([
    ['one given', { dpd_postcode: '10115' }, {}],
    ['a place named', {}, { pickup_point: 'Packstation 101' }],
    ['a parcel DHL handed to PostNord', {}, { original_carrier: 'dhl', active_tracking_carrier: 'postnord' }],
    ['a parcel that goes abroad', {}, { destination_country: 'PL' }],
    ['a parcel on its way', { current_stage: 'in_transit' }, {}],
    ['a parcel never checked', { last_synced_at: null }, {}],
    ['a carrier that asked for it itself', { sync_error: 'carrier:input_required' }, {}],
    ['a carrier that refuses the number', { sync_error: 'carrier:refused_number' }, {}],
    ['another carrier', { carrier: 'nacex', tracking_number: 'TESTNX00001' }, {}],
    ['a parcel marked as delivered', { marked_delivered_at: '2026-11-19T16:00:00Z' }, {}],
  ])('is not asked with %s', async (_, overrides, data) => {
    withBrowser();
    await loadCarrierOutages(client({}), NOW);
    expect(withEventPlaces(waiting(overrides, data))).not.toHaveProperty('pickup_postcode_asked');
  });

  it('is not asked by a server without the browser, which reads no hold, nor while DHL refuses it', async () => {
    const without = client({});
    await loadCarrierOutages(without, NOW);
    expect(withEventPlaces(waiting())).not.toHaveProperty('pickup_postcode_asked');
    expect(without.adapterHoldRuns).not.toHaveBeenCalled();

    withBrowser();
    forgetCarrierOutages();
    await loadCarrierOutages(client({}, {}, ['dhl-point-refused/page']), NOW);
    expect(withEventPlaces(waiting())).not.toHaveProperty('pickup_postcode_asked');
    // Asked again once DHL's page is no longer left alone.
    await loadCarrierOutages(client({}), NOW + 60_000);
    await vi.waitFor(() => expect(withEventPlaces(waiting()).pickup_postcode_asked).toBe(true));
  });

  it('is asked of a lookup\'s owner alone', async () => {
    withBrowser();
    await loadCarrierOutages(client({}), NOW);
    const shown = (link: JsonObject, row: JsonObject = { one_off: true }) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-11-18T08:00:00Z', forget_at: null, ...link }, package: waiting(row),
    } as Parameters<typeof publicParcelResponse>[0], { available: true, vapidPublicKey: `B${'A'.repeat(86)}` });
    expect(shown({ owner: true })).toMatchObject({ link: { postcodeShowsMore: true }, package: { pickup_postcode_asked: true } });
    for (const answer of [shown({ owner: false }), shown({ owner: true }, { one_off: false }), shown({ owner: true }, { one_off: true, dpd_postcode: '10115' })]) {
      expect(answer.link).not.toHaveProperty('postcodeShowsMore');
      expect(answer.package).not.toHaveProperty('pickup_postcode_asked');
    }
  });
});

describe('an extra ask of a carrier', () => {
  it('waits for a carrier on either list, and for lists older than a minute to be read again', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(NOW);
    const lists = client({ 'colis-prive': SINCE }, { posti: SINCE });
    expect(await carrierUnavailable(lists, 'colis-prive')).toBe(true);
    expect(await carrierUnavailable(lists, 'posti')).toBe(true);
    expect(await carrierUnavailable(lists, 'la-poste')).toBe(false);
    expect(lists.carrierRefusals).toHaveBeenCalledTimes(1);
    vi.mocked(Date.now).mockReturnValue(NOW + 3_600_000);
    expect(await carrierUnavailable(client({}, { 'la-poste': SINCE }), 'la-poste')).toBe(true);
    expect(await carrierUnavailable(client({}), 'posti')).toBe(false);
  });

  it('waits while the lists cannot be read', async () => {
    const failing = { ...client({}), carrierRefusals: vi.fn(async () => { throw new Error('down'); }) };
    expect(await carrierUnavailable(failing, 'la-poste')).toBe(true);
  });
});
