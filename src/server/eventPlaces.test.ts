import { afterEach, describe, expect, it, vi } from 'vitest';
import * as observability from './observability';
import * as places from 'universal-parcel-scraper/places';
vi.mock('universal-parcel-scraper/places', { spy: true });
import * as metrics from './metrics';
vi.mock('./metrics', { spy: true });
import { currentEvent, withRelays } from '../lib/stages';
import type { Stage, TrackingEvent } from '../types';
import { servedMark, shownStage, withEventPlaces, withoutEventSources } from './eventPlaces';

it('keeps addition-only query context out of client package data', () => {
  const row = { carrier_data: { add_recognition_pending: true, lookup_country_hint: 'CH' } };
  expect(withEventPlaces(row)).toEqual({ carrier_data: { lookup_country_hint: 'CH' } });
  expect(row.carrier_data.add_recognition_pending).toBe(true);
});

describe('the town the parcel is addressed to', () => {
  const scan = (country: string, name: string, latitude: number, longitude: number, occurred_at: string) => ({
    id: `${name}-${occurred_at}`, package_id: 'parcel', stage: 'in_transit', description: 'Sorted', location: `${name}, ${country}`,
    occurred_at, point: { latitude, longitude },
  });
  const served = (data: Record<string, unknown>, extra: Record<string, unknown> = {}, destination = true) => withEventPlaces({
    id: 'parcel', carrier: 'la-poste', carrier_data: data,
    tracking_events: [scan('FR', 'Paris', 48.853, 2.349, '2026-11-20T08:00:00Z')], ...extra,
  }, { destination }) as { destination_place?: Record<string, unknown> };

  it('is placed from the last line of the carrier\'s address, in the country the parcel is going to, for the owner\'s routes', () => {
    const address = { receiver_address: '1 Sample Street\n69001 Lyon', destination_country: 'FR' };
    expect(served(address).destination_place).toEqual({ latitude: expect.any(Number), longitude: expect.any(Number),
      precision: 'city', country: 'FR', name: 'Lyon' });
    // No one else's serving asks for it.
    expect(served(address, {}, false)).not.toHaveProperty('destination_place');
  });

  it('takes the newest placed scan\'s country when the carrier names none, and places no town of that name elsewhere', () => {
    expect(served({ receiver_address: 'Lyon' }).destination_place).toMatchObject({ country: 'FR', name: 'Lyon' });
    expect(served({ receiver_address: 'Lyon', destination_country: 'US' })).not.toHaveProperty('destination_place');
    expect(served({ receiver_address: 'Lyon' }, { tracking_events: [scan('CH', 'Bern', 46.948, 7.447, '2026-11-20T08:00:00Z')] }))
      .not.toHaveProperty('destination_place');
  });

  it('is left out without a town, and once the parcel waits at a pickup point, is delivered or goes back by its scans', () => {
    expect(served({ receiver_address: '69001', destination_country: 'FR' })).not.toHaveProperty('destination_place');
    expect(served({ destination_country: 'FR' })).not.toHaveProperty('destination_place');
    for (const stage of ['ready_for_pickup', 'delivered', 'returned']) {
      const newest = { ...scan('FR', 'Paris', 48.853, 2.349, '2026-11-21T08:00:00Z'), id: 'newest', stage };
      expect(served({ receiver_address: 'Lyon', destination_country: 'FR' }, {
        tracking_events: [scan('FR', 'Paris', 48.853, 2.349, '2026-11-20T08:00:00Z'), newest],
      })).not.toHaveProperty('destination_place');
    }
    // The stage the parcel's row stores is not read: the account's routes don't select it, and the apps go by the scans.
    expect(served({ receiver_address: 'Lyon', destination_country: 'FR' }, { current_stage: 'delivered' }).destination_place)
      .toMatchObject({ name: 'Lyon' });
  });

  it('is that of the pickup point the parcel is on its way to, until it gets there', () => {
    const point = { pickup_point: 'EXAMPLE RELAY\n1 EXAMPLE STREET\n69100 VILLEURBANNE', destination_country: 'FR' };
    expect(served(point).destination_place).toMatchObject({ precision: 'city', country: 'FR', name: 'Villeurbanne' });
    expect(served({ ...point, receiver_address: '1 Sample Street\n13001 Marseille' }).destination_place).toMatchObject({ name: 'Villeurbanne' });
    expect(served(point, {}, false)).not.toHaveProperty('destination_place');
    // A point that names no town leaves the address's.
    expect(served({ ...point, pickup_point: 'EXAMPLE RELAY' })).not.toHaveProperty('destination_place');
    expect(served({ ...point, pickup_point: 'EXAMPLE RELAY', receiver_address: 'Lyon' }).destination_place).toMatchObject({ name: 'Lyon' });
    const arrived = { ...scan('FR', 'Lyon', 45.76, 4.84, '2026-11-21T08:00:00Z'), stage: 'ready_for_pickup' };
    expect(served(point, { tracking_events: [arrived] })).not.toHaveProperty('destination_place');
  });

  it('is left out when the gazetteer fails, reported once', () => {
    const capture = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    vi.mocked(places.locatePlace).mockImplementation(() => { throw new Error('gazetteer down'); });
    try {
      expect(served({ receiver_address: 'Lyon', destination_country: 'FR' })).not.toHaveProperty('destination_place');
      served({ receiver_address: 'Lyon', destination_country: 'FR' });
      expect(capture).toHaveBeenCalledTimes(1);
      expect(capture).toHaveBeenCalledWith(expect.any(Error), { component: 'api', operation: 'locate_destination_place' });
    } finally {
      vi.mocked(places.locatePlace).mockRestore();
      capture.mockRestore();
    }
  });
});

it('says when the named delivering carrier lists the parcel without a scan of its own, until it is handed over', () => {
  const probe = { at: '2026-11-05T10:00:00Z', origin_update: null, carrier: 'dhl', number: 'TESTPARTNER001', listed: true };
  const served = (data: Record<string, unknown>) => (withEventPlaces({ carrier_data: data }) as { carrier_data: Record<string, unknown> }).carrier_data;
  expect(served({ delivery_carrier: 'dhl', delivery_probe: probe })).toMatchObject({ delivery_announced: true });
  // Found nothing, another partner, or the parcel is followed there now: the line names who delivers.
  for (const data of [
    { delivery_carrier: 'dhl', delivery_probe: { ...probe, listed: undefined } },
    { delivery_carrier: 'dhl', delivery_probe: { ...probe, carrier: 'swiss-post' } },
    { delivery_probe: probe },
    { delivery_carrier: 'dhl', delivery_probe: probe, original_carrier: 'jrt', active_tracking_carrier: 'dhl' },
  ]) expect(served(data)).not.toHaveProperty('delivery_announced');
  // A parcel the earlier carrier delivered or returned is not waiting for the partner.
  for (const current_stage of ['delivered', 'returned']) {
    expect((withEventPlaces({ current_stage, carrier_data: { delivery_carrier: 'dhl', delivery_probe: probe } }) as
      { carrier_data: Record<string, unknown> }).carrier_data).not.toHaveProperty('delivery_announced');
  }
  // The account's rows have no stage: their scans tell it, as the apps read them.
  const scans = (stage: string) => [
    { id: 'e1', stage: 'in_transit', description: 'In transit', occurred_at: '2026-11-04T09:00:00Z', provider_event_id: 'dhl:1' },
    { id: 'e2', stage, description: 'Last scan', occurred_at: '2026-11-06T09:00:00Z', provider_event_id: 'dhl:2' },
  ];
  const account = (carrier: string, stage: string) => (withEventPlaces({ carrier, tracking_number: 'TESTPARCEL0001',
    carrier_data: { delivery_carrier: 'dhl', delivery_probe: probe }, tracking_events: scans(stage) }) as
    { carrier_data: Record<string, unknown> }).carrier_data;
  for (const stage of ['delivered', 'returned']) expect(account('cainiao', stage)).not.toHaveProperty('delivery_announced');
  expect(account('cainiao', 'out_for_delivery')).toMatchObject({ delivery_announced: true });
  // A carrier that writes the delivered step on a schedule delivers nothing itself: the partner still only has it announced.
  expect(account('gzyl', 'delivered')).toMatchObject({ delivery_announced: true });
  expect((withEventPlaces({ carrier: 'gzyl', current_stage: 'delivered', carrier_data: { delivery_carrier: 'dhl', delivery_probe: probe } }) as
    { carrier_data: Record<string, unknown> }).carrier_data).toMatchObject({ delivery_announced: true });
  // The check itself, with the partner's number, stays on the server.
  expect(served({ delivery_carrier: 'dhl', delivery_probe: probe })).not.toHaveProperty('delivery_probe');
  expect(served({ delivery_probe: { ...probe, listed: undefined } })).toEqual({});
  expect(withoutEventSources({ carrier_data: { delivery_probe: probe } })).toEqual({ carrier_data: {} });
});

it('shows the import charges a partner asks for before its first scan, until the parcel is delivered or returned', () => {
  const charges = { currency: 'EUR', customs: 12.4, carrier_fee: 9.5 };
  const probe = { at: '2026-11-05T10:00:00Z', origin_update: null, carrier: 'poste-italiane', number: 'TESTPARTNER001', listed: true, held: true,
    import_charges: charges };
  const served = (data: Record<string, unknown>, current_stage?: string) =>
    (withEventPlaces({ current_stage, carrier_data: data }) as { carrier_data: Record<string, unknown> }).carrier_data;
  expect(served({ delivery_probe: probe })).toEqual({ delivery_carrier: 'poste-italiane', delivery_tracking_number: 'TESTPARTNER001',
    delivery_announced: true, import_charges: charges });
  for (const stage of ['delivered', 'returned']) expect(served({ delivery_probe: probe }, stage)).not.toHaveProperty('import_charges');
  // The followed carrier's own charges stay, and another partner's are not the named one's.
  const own = { currency: 'EUR', customs: 3 };
  expect(served({ delivery_probe: probe, import_charges: own })).toMatchObject({ import_charges: own });
  expect(served({ delivery_probe: probe, delivery_carrier: 'dpd' })).not.toHaveProperty('import_charges');
});

it('says when the named delivering carrier did not know the number, until it is handed over, delivered or returned', () => {
  const probe = { at: '2026-11-05T10:00:00Z', origin_update: null, carrier: 'colis-prive', number: 'TESTPARTNER001', unlisted: true };
  const served = (data: Record<string, unknown>, row: Record<string, unknown> = {}) =>
    (withEventPlaces({ ...row, carrier_data: data }) as { carrier_data: Record<string, unknown> }).carrier_data;
  const named = { delivery_carrier: 'colis-prive', delivery_tracking_number: 'TESTPARTNER001', delivery_probe: probe };
  expect(served(named)).toEqual({ delivery_carrier: 'colis-prive', delivery_tracking_number: 'TESTPARTNER001', delivery_unlisted: true });
  // It answered something else, another partner was asked, or the parcel is followed there now.
  for (const data of [
    { ...named, delivery_probe: { ...probe, unlisted: undefined } },
    { ...named, delivery_probe: { ...probe, carrier: 'dhl' } },
    { ...named, original_carrier: 'amazon-order', active_tracking_carrier: 'colis-prive' },
  ]) expect(served(data)).not.toHaveProperty('delivery_unlisted');
  // Nothing is waited for at the partner once the parcel arrived or went back, a scheduled delivery's among them.
  for (const current_stage of ['delivered', 'returned']) expect(served(named, { current_stage })).not.toHaveProperty('delivery_unlisted');
  expect(served(named, { carrier: 'gzyl', current_stage: 'delivered' })).not.toHaveProperty('delivery_unlisted');
});

it('names the partner the hand-off check found holding the parcel when the followed carrier names none', () => {
  const probe = { at: '2026-11-05T10:00:00Z', origin_update: null, carrier: 'dhl', number: 'TESTPARTNER001', held: true };
  const served = (data: Record<string, unknown>, current_stage?: string) =>
    (withEventPlaces({ current_stage, carrier_data: data }) as { carrier_data: Record<string, unknown> }).carrier_data;
  // Scanned there: "Delivery with DHL", with the number it was asked with, delivered or not.
  for (const stage of [undefined, 'delivered']) {
    expect(served({ active_tracking_carrier: 'india-post', delivery_probe: probe }, stage))
      .toEqual({ active_tracking_carrier: 'india-post', delivery_carrier: 'dhl', delivery_tracking_number: 'TESTPARTNER001' });
  }
  // Only told of it: "Announced to DHL, not received yet".
  expect(served({ delivery_probe: { ...probe, listed: true } }))
    .toEqual({ delivery_carrier: 'dhl', delivery_tracking_number: 'TESTPARTNER001', delivery_announced: true });
  // The carrier's own partner and number stay; a partner followed now, or a check that found nothing, names none.
  expect(served({ delivery_carrier: 'dpd', delivery_tracking_number: 'TESTPARTNER002', delivery_probe: probe }))
    .toEqual({ delivery_carrier: 'dpd', delivery_tracking_number: 'TESTPARTNER002' });
  expect(served({ original_carrier: 'india-post', active_tracking_carrier: 'dhl', delivery_probe: probe }))
    .toEqual({ original_carrier: 'india-post', active_tracking_carrier: 'dhl' });
  expect(served({ delivery_probe: { ...probe, held: undefined } })).toEqual({});
});

const event = (id: string, location: string | null, occurredAt: string) => ({
  id, package_id: 'parcel', stage: 'in_transit', description: 'Scan', location, occurred_at: occurredAt,
});

afterEach(() => vi.restoreAllMocks());

describe('withEventPlaces', () => {
  it('locates each scan, in its own order, with the carrier and neighbouring scans as hints', () => {
    const row = {
      id: 'parcel',
      carrier: 'swiss-post',
      carrier_data: { destination_country: 'CH' },
      // Newest first, as the database may return them.
      tracking_events: [
        event('3', 'Dintikon', '2026-09-28T07:00:00+00:00'),
        event('2', null, '2026-09-27T12:00:00+00:00'),
        event('1', 'KOELN, DE', '2026-09-26T09:00:00+00:00'),
      ],
    };
    const located = withEventPlaces(row) as { tracking_events: { id: string; place: places.EventPlace | null }[] };
    expect(located.tracking_events.map((scan) => scan.id)).toEqual(['3', '2', '1']);
    expect(located.tracking_events[0].place).toMatchObject({ country: 'CH', name: 'Dintikon', precision: 'city' });
    expect(located.tracking_events[1].place).toBeNull();
    expect(located.tracking_events[2].place).toMatchObject({ country: 'DE', name: 'Köln' });
  });

  it('serves how each location\'s words read, against its place and the parcel\'s countries, with the passport\'s country', () => {
    const row = {
      id: 'parcel',
      carrier: 'poste-italiane',
      carrier_data: { destination_country: 'IT' },
      tracking_events: [
        event('1', 'BENTIVOGLIO (BO)', '2026-09-26T09:00:00+00:00'),
        event('2', 'EXAMPLE TOWN [France]', '2026-09-27T12:00:00+00:00'),
        event('3', 'Wilmington, DE', '2026-09-28T07:00:00+00:00'),
        event('4', 'SCARBOROUGH - ON - CANADA', '2026-09-29T07:00:00+00:00'),
        event('5', null, '2026-09-30T07:00:00+00:00'),
      ],
    };
    const served = withEventPlaces(row) as { tracking_events: Record<string, unknown>[] };
    expect(served.tracking_events.map((scan) => scan.written_place)).toEqual([
      // An Italian province, not Bolivia: it keeps its code.
      { country: 'IT', name: 'BENTIVOGLIO (BO)', passport_country: 'IT' },
      // Square brackets set a field apart.
      { country: 'FR', name: 'EXAMPLE TOWN', passport_country: 'FR' },
      // A state's code reads as the country the town was placed in, and stays with the town.
      { country: 'US', name: 'Wilmington, DE', passport_country: 'US' },
      // A country after a dash shows; the passport counts only a final field or a region's code.
      { country: 'CA', name: 'SCARBOROUGH - ON' },
      undefined,
    ]);
  });

  it('names a place written as a code alone by the town it was placed in, and leaves one it placed in no town as written', () => {
    const row = {
      id: 'parcel',
      carrier: 'shouwu',
      carrier_data: { destination_country: 'NL' },
      tracking_events: [
        event('1', 'SH', '2026-12-07T09:00:00+00:00'),
        event('2', 'AMS', '2026-12-09T12:00:00+00:00'),
        event('3', 'NL', '2026-12-10T07:00:00+00:00'),
        // With its country, a code reads the same: DHL Express writes "ORD, US" beside its "CHICAGO, US".
        event('4', 'AMS, NL', '2026-12-09T13:00:00+00:00'),
        event('5', 'SH, CN', '2026-12-07T10:00:00+00:00'),
        // A depot's code no town is known by stays as written, and a town's own capitals do.
        event('6', 'QZX, NL', '2026-12-10T08:00:00+00:00'),
        event('7', 'UTRECHT, NL', '2026-12-10T09:00:00+00:00'),
      ],
    };
    const served = withEventPlaces(row) as { tracking_events: Record<string, unknown>[] };
    expect(served.tracking_events.map((scan) => scan.written_place)).toEqual([
      expect.objectContaining({ country: 'CN', name: 'Shanghai' }),
      expect.objectContaining({ country: 'NL', name: 'Amsterdam' }),
      expect.objectContaining({ country: 'NL', name: '' }),
      expect.objectContaining({ country: 'NL', name: 'Amsterdam' }),
      expect.objectContaining({ country: 'CN', name: 'Shanghai' }),
      expect.objectContaining({ country: 'NL', name: 'QZX' }),
      expect.objectContaining({ country: 'NL', name: 'UTRECHT' }),
    ]);
  });

  it('counts once, by the carrier whose words they are, a scan naming a country the parcel could not have reached', () => {
    const counted = vi.mocked(metrics.recordPlaceCountryImplausible);
    counted.mockClear();
    const row = {
      id: 'parcel',
      carrier: 'poste-italiane',
      carrier_data: { destination_country: 'IT' },
      tracking_events: [
        { ...event('implausible-1', 'Milano, IT', '2026-09-26T09:00:00+00:00'), provider_event_id: 'poste-italiane:1' },
        // Bolivia an hour after Milan and an hour before Rome: Bologna's province, written after a comma.
        { ...event('implausible-2', 'EXAMPLE TOWN, BO', '2026-09-26T10:00:00+00:00'), provider_event_id: 'unknown:2' },
        { ...event('implausible-3', 'Roma, IT', '2026-09-26T11:00:00+00:00'), provider_event_id: 'poste-italiane:3' },
      ],
    };
    const served = withEventPlaces(row) as { tracking_events: Record<string, unknown>[] };
    expect(served.tracking_events[1].written_place).toEqual({ country: 'BO', name: 'EXAMPLE TOWN' });
    withEventPlaces(row);
    expect(counted.mock.calls).toEqual([['poste-italiane']]);
  });

  it('knows a carrier\'s country from the catalog, whatever clock its scans keep', () => {
    const row = {
      id: 'parcel',
      carrier: 'royal-mail',
      carrier_data: { active_tracking_carrier: 'la-poste' },
      tracking_events: [
        event('1', 'Norwich MC', '2026-09-26T09:00:00+00:00'),
        event('2', 'LANGLEY', '2026-09-27T12:00:00+00:00'),
        event('3', 'ROISSY', '2026-09-28T07:00:00+00:00'),
      ],
    };
    const located = withEventPlaces(row) as { tracking_events: { place: places.EventPlace | null }[] };
    // A mail centre in England, not Monaco; Langley by Heathrow, not the one in Canada.
    expect(located.tracking_events.map((scan) => scan.place && `${scan.place.name}, ${scan.place.country}`))
      .toEqual(['Norwich, GB', 'Langley, GB', 'Roissy-en-France, FR']);
  });

  it('moves a scan to the carrier\'s own point near its town, and never returns the point', () => {
    const row = {
      id: 'parcel',
      carrier: 'dpd-fr',
      tracking_events: [
        // A depot 6 km from Strasbourg's centre.
        { ...event('1', 'Agence DPD de Strasbourg (67)', '2026-09-18T05:40:00+00:00'), point: { latitude: 48.6305, longitude: 7.7682 } },
        // A point that disagrees with the town is ignored.
        { ...event('2', 'Agence DPD de Strasbourg (67)', '2026-09-18T05:42:00+00:00'), point: { latitude: 43.1512, longitude: 6.0712 } },
      ],
    };
    const [depot, elsewhere] = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(depot.place).toMatchObject({ name: 'Strasbourg', latitude: 48.6305, longitude: 7.7682 });
    expect(elsewhere.place).toMatchObject({ name: 'Strasbourg', latitude: expect.closeTo(48.58, 1) });
    expect(depot).not.toHaveProperty('point');
    expect(elsewhere).not.toHaveProperty('point');
  });

  it('keeps a customs clearance filed at the destination off the map, and its text in the timeline', () => {
    const hongKong = 'HONG KONG - HONG KONG SAR, CHINA';
    const row = {
      id: 'parcel',
      carrier: 'dhl-express',
      tracking_events: [
        event('1', hongKong, '2026-01-05T11:47:00+00:00'),
        // Cleared in Basel while the parcel is still sorted in Hong Kong.
        { ...event('2', 'BASEL - SWITZERLAND', '2026-01-05T15:53:00+00:00'), stage: 'customs' },
        event('3', hongKong, '2026-01-05T16:18:00+00:00'),
      ],
    };
    const located = (withEventPlaces(row) as { tracking_events: { location: string; place: places.EventPlace | null }[] }).tracking_events;
    expect(located.map((scan) => scan.place?.country ?? null)).toEqual(['HK', null, 'HK']);
    expect(located[1].location).toBe('BASEL - SWITZERLAND');
  });

  it('serves what a customs scan asks the recipient to do, as stored or, for an older row, as its words say', () => {
    const row = {
      id: 'parcel',
      carrier: 'ups',
      tracking_events: [
        // Flagged by the carrier's code, in words the list of wordings does not hold.
        { ...event('1', null, '2026-01-05T11:47:00+00:00'), stage: 'customs', description: 'Held: duties are due', recipient_action: 'duties' },
        // Stored before the flag, or read through a link's view without it.
        { ...event('2', null, '2026-01-06T09:00:00+00:00'), stage: 'customs', description: 'Need to inform recipient\'s CPF/CNPJ.', recipient_action: null },
        { ...event('3', null, '2026-01-07T09:00:00+00:00'), recipient_action: 'unknown' },
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map((scan) => scan.recipient_action)).toEqual(['duties', 'tax_id', undefined]);
    expect('recipient_action' in served[2]!).toBe(false);
  });

  it('reads an arrival "in the destination country" as one on the way where the parcel only passes through', () => {
    const served = (destination: string | undefined, location: string | null, description: string, stage = 'in_transit') => {
      const row = { id: 'parcel', carrier: 'shouwu', carrier_data: destination ? { destination_country: destination } : {}, tracking_events: [
        { ...event('origin', 'Shenzhen, CN', '2026-01-02T09:14:21+00:00'), provider_event_id: 'shouwu:origin', description: 'Example words' },
        { ...event('arrival', location, '2026-01-04T07:31:46+00:00'), provider_event_id: 'shouwu:arrival', description, stage },
      ] };
      return (withEventPlaces(row) as { tracking_events: { id: string; description: string; template?: { id: string } }[] })
        .tracking_events.find(({ id }) => id === 'arrival')!;
    };
    const country = 'Shipment arrived in the destination country';
    const airport = 'Arrived at airport of Destination';
    expect(served('FR', 'Amsterdam, NL', country)).toMatchObject({ description: country, template: { id: 'arrived_transit_country', language: 'en' } });
    expect(served('FR', 'Amsterdam, NL', airport).template?.id).toBe('arrived_transit_airport');
    // There, in a place or for a destination nobody named, and in a territory of the country, the words hold.
    expect(served('NL', 'Amsterdam, NL', country).template?.id).toBe('arrived_destination_country');
    expect(served('FR', null, country).template?.id).toBe('arrived_destination_country');
    expect(served(undefined, 'Amsterdam, NL', country).template?.id).toBe('arrived_destination_country');
    expect(served('PR', 'Miami, FL, US', airport).template?.id).toBe('arrived_destination_airport');
    // A carrier's own code for a place, which is no country's, and the one many write for the United Kingdom.
    expect(served('XM', 'Madeira, PT', country).template?.id).toBe('arrived_destination_country');
    expect(served('UK', 'London, GB', country).template?.id).toBe('arrived_destination_country');
    // No other step is touched.
    expect(served('FR', 'Amsterdam, NL', 'Shipment completed the customs clearance process at destination').template?.id).toBe('import_customs_cleared');
  });

  it('keeps the words of an arrival elsewhere once the parcel stood in its destination\'s country: it goes back, or was never bound there', () => {
    const scan = (id: string, day: string, location: string, description: string, stage = 'in_transit') => ({
      ...event(id, location, `2026-01-${day}T09:00:00+00:00`), provider_event_id: `correios-br:${id}`, description, stage });
    const back = scan('back', '20', 'Curitiba, PR, BR', 'Objeto recebido pelos Correios do Brasil');
    const read = (...before: ReturnType<typeof scan>[]) => (withEventPlaces({ id: 'parcel', carrier: 'correios-br', carrier_data: { destination_country: 'DE' },
      tracking_events: [...before, back] }) as { tracking_events: { id: string; template?: { id: string } }[] }).tracking_events.find(({ id }) => id === 'back')!.template?.id;
    expect(read(scan('out', '02', 'Curitiba, PR, BR', 'Example words'), scan('there', '09', 'Berlin, DE', 'Example words'))).toBe('arrived_destination_country');
    // Announced there, it hasn't been there.
    expect(read(scan('told', '02', 'Berlin, DE', 'Example words', 'registered'))).toBe('arrived_transit_country');
  });

  it('serves the template of a common scan its carrier worded, and none for a scan of another', () => {
    const scan = (id: string, source: string, description: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, `2026-01-0${id}T09:00:00+00:00`), provider_event_id: `${source}:${id}`, description, ...extra,
    });
    const row = {
      id: 'parcel',
      carrier: 'js-express',
      tracking_events: [
        scan('1', 'js-express', 'Item has been collected'),
        scan('2', 'ups', 'Scan noted at Facility 7', { provider_code: 'AR' }),
        // A universal provider's copy is read by its words alone: the code is the provider's.
        scan('3', 'ups', 'Scan noted at Facility 7', { provider_code: 'AR', universal_provider: 'Ordertracker' }),
        // Peek's own row, which carrier scans leave unserved.
        scan('4', 'app', 'Tracking added'),
        // Stored before the carrier was known: read as the parcel's carrier's, by its words.
        scan('5', 'unknown', 'Item has been collected'),
        scan('6', 'js-express', 'Fixture step in words no record tells'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    const templates = Object.fromEntries(served.map((event) => [event.id, event.template]));
    expect(templates).toMatchObject({ 1: { id: 'picked_up', language: 'en' }, 2: { id: 'arrived_facility', language: 'en' }, 5: { id: 'picked_up', language: 'en' } });
    expect(Object.keys(templates)).toEqual(['1', '2', '3', '5', '6']);
    expect([templates[3], templates[6]]).toEqual([undefined, undefined]);
    expect(served.every((event) => !('provider_code' in event) && !('provider_event_id' in event))).toBe(true);
  });

  it('names the language of a carrier\'s own words on a scan without a template alone, and never of Peek\'s row', () => {
    const scan = (id: string, source: string, description: string) => ({ ...event(id, null, `2026-01-0${id}T09:00:00+00:00`), provider_event_id: `${source}:${id}`, description });
    const languages = (...events: ReturnType<typeof scan>[]) => Object.fromEntries((withEventPlaces({ id: 'parcel', carrier: 'js-express', tracking_events: events }) as {
      tracking_events: { id: string; wording_language?: string; template?: object }[] }).tracking_events.map((row) => [row.id, [row.wording_language, Boolean(row.template)]]));
    expect(languages(scan('1', 'js-express', 'Item has been collected'), scan('2', 'js-express', '示例快件已到达示例仓库'), scan('3', 'js-express', 'The sample parcel waits for its fixture'),
      scan('4', 'js-express', 'Los Angeles'))).toEqual({ 1: [undefined, true], 2: ['zh', false], 3: ['en', false], 4: [undefined, false] });
    expect(languages(scan('1', 'app', 'Tracking added'))).toEqual({ 1: [undefined, false] });
  });

  it('names no language on a notice that keeps the stage of the scan before it, whose step the apps would name above it', () => {
    const scan = (id: string, stage: string, description: string, more = {}) => ({ ...event(id, null, `2026-01-0${id}T09:00:00+00:00`), stage,
      provider_event_id: `wanbexpress:${id}`, description, ...more });
    const served = (withEventPlaces({ id: 'parcel', carrier: 'wanbexpress', tracking_events: [scan('1', 'failed_attempt', 'The sample round found nobody at the address'),
      scan('2', 'failed_attempt', 'The sample address has been updated', { stage_source: 'none', kept_stage: true })] }) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map((row) => [row.id, row.wording_language]))).toEqual({ 1: 'en', 2: undefined });
  });

  it("serves a scan's place among those its source dated alike, and nothing else in its stead", () => {
    const at = '2026-01-05T11:47:00+00:00';
    const row = {
      id: 'parcel',
      carrier: 'ups',
      tracking_events: [
        { ...event('1', null, at), description: 'Arrived', tie_order: 0 },
        { ...event('2', null, at), description: 'Departed', tie_order: 1 },
        { ...event('3', null, '2026-01-06T09:00:00+00:00'), tie_order: null },
        { ...event('4', null, '2026-01-07T09:00:00+00:00'), tie_order: 1.5 },
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map((scan) => [scan.id, scan.tie_order])).toEqual([['1', 0], ['2', 1], ['3', undefined], ['4', undefined]]);
    expect(served.filter((scan) => 'tie_order' in scan)).toHaveLength(2);
  });

  it('serves the mark of a position posted on a timer, and nothing else in its stead', () => {
    const marks = [true, null, 'true', undefined];
    const row = { id: 'parcel', carrier: 'sf-express', tracking_events: marks.map((timed_position, index) => (
      { ...event(String(index), null, `2026-01-0${index + 1}T09:00:00+00:00`), description: 'Near a city', timed_position })) };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.filter((scan) => 'timed_position' in scan)).toEqual([expect.objectContaining({ id: '0', timed_position: true })]);
  });

  it('dates the parcel\'s news by when its latest scan was first stored, and serves no row with that time (#72)', () => {
    const stored = (id: string, occurredAt: string, storedAt: string, source = `swiss-post:${id}`) => ({
      ...event(id, null, occurredAt), provider_event_id: source, stored_at: storedAt,
    });
    const news = (events: object[]) => (withEventPlaces({ id: 'parcel', carrier: 'swiss-post', tracking_events: events }) as { news_at?: string }).news_at;
    // Each scan in its own words: the same update told again later joins the run of the first (repeatFolds).
    const first = { ...stored('1', '2026-11-10T08:00:00+00:00', '2026-11-10T09:00:00+00:00'), description: 'Posted' };
    const latest = stored('2', '2026-11-12T08:00:00+00:00', '2026-11-12T08:30:00+00:00');
    expect(news([first, latest])).toBe('2026-11-12T08:30:00+00:00');
    // History filled in later is no news: the latest scan is the one the carrier dates last.
    expect(news([first, latest, { ...stored('3', '2026-11-11T08:00:00+00:00', '2026-11-13T10:00:00+00:00'), description: 'Sorted' }])).toBe('2026-11-12T08:30:00+00:00');
    // Nor is a second row telling the latest scan's moment: the first one stored counts.
    expect(news([first, latest, stored('4', '2026-11-12T08:00:00+00:00', '2026-11-13T10:00:00+00:00')])).toBe('2026-11-12T08:30:00+00:00');
    // A later scan is.
    expect(news([first, latest, { ...stored('5', '2026-11-13T07:00:00+00:00', '2026-11-13T07:10:00+00:00'), description: 'Out for delivery' }])).toBe('2026-11-13T07:10:00+00:00');
    // Peek's own rows are no scans, and a parcel without one has no news.
    const own = stored('6', '2026-11-14T08:00:00+00:00', '2026-11-14T08:00:00+00:00', 'app:created');
    expect(news([first, own])).toBe('2026-11-10T09:00:00+00:00');
    expect(withEventPlaces({ id: 'parcel', carrier: 'swiss-post', tracking_events: [own] })).not.toHaveProperty('news_at');
    const served = withEventPlaces({ id: 'parcel', carrier: 'swiss-post', seen_at: '2026-11-12T09:00:00+00:00', tracking_events: [first, latest] }) as
      { seen_at: string; tracking_events: object[] };
    expect(served.seen_at).toBe('2026-11-12T09:00:00+00:00');
    for (const row of served.tracking_events) expect(row).not.toHaveProperty('stored_at');
    expect(JSON.stringify(withoutEventSources({ id: 'parcel', tracking_events: [first] }))).not.toContain('stored_at');
  });

  it('dates the news of a scan a provider told before its carrier did by the provider\'s copy, which the timeline leaves out (#72)', () => {
    const scan = (id: string, source: string, occurredAt: string, storedAt: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, occurredAt), provider_event_id: `${source}:${id}`, stored_at: storedAt, ...extra,
    });
    const posted = scan('posted', 'correos-chile', '2026-09-11T13:43:00+00:00', '2026-09-11T14:00:00+00:00', { description: 'Posted' });
    // 17TRACK told the arrival while the carrier could not be asked; the carrier told it the next morning.
    const copy = scan('arrived-copy', 'unknown', '2026-09-29T11:05:14+00:00', '2026-09-29T12:00:00+00:00', { universal_provider: '17TRACK' });
    const arrived = scan('arrived', 'correos-chile', '2026-09-29T11:05:00+00:00', '2026-09-30T08:00:00+00:00');
    const row = { id: 'parcel', carrier: 'correos-chile', carrier_data: { routing: { confirmed_carrier: 'correos-chile' } } };
    const served = withEventPlaces({ ...row, tracking_events: [posted, copy, arrived] }) as { news_at?: string; tracking_events: { id: string }[] };
    expect(served.tracking_events.map(({ id }) => id)).toEqual(['posted', 'arrived']);
    expect(served.news_at).toBe('2026-09-29T12:00:00+00:00');
    // Before the carrier told it, the provider's row was the news.
    expect((withEventPlaces({ ...row, tracking_events: [posted, copy] }) as { news_at?: string }).news_at).toBe('2026-09-29T12:00:00+00:00');
  });

  it('counts a scan of the latest moment in another stage or other words as news when it arrives (#72)', () => {
    const scan = (id: string, stage: string, description: string, occurredAt: string, storedAt: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, 'Härkingen', occurredAt), stage, description, provider_event_id: `swiss-post:${id}`, stored_at: storedAt, ...extra,
    });
    const news = (events: object[]) => (withEventPlaces({ id: 'parcel', carrier: 'swiss-post', tracking_events: events }) as
      { news_at?: string; tracking_events: { id: string }[] });
    // A carrier that dates its scans by the day alone tells the delivery at the instant of the round before it.
    const out = scan('out', 'out_for_delivery', 'Out for delivery', '2026-11-14T23:00:00+00:00', '2026-11-15T07:00:00+00:00', { time: '2026-11-15' });
    const delivered = scan('delivered', 'delivered', 'Delivered', '2026-11-14T23:00:00+00:00', '2026-11-15T15:00:00+00:00', { time: '2026-11-15' });
    const served = news([out, delivered]);
    expect(served.tracking_events.map(({ id }) => id).sort()).toEqual(['delivered', 'out']);
    expect(served.news_at).toBe('2026-11-15T15:00:00+00:00');
    // Two steps on one minute, the second told at a later check.
    const arrived = scan('arrived', 'in_transit', 'Arrived at the sorting centre', '2026-11-15T06:40:00+00:00', '2026-11-15T07:00:00+00:00');
    const leaving = scan('leaving', 'in_transit', 'Left the sorting centre', '2026-11-15T06:40:00+00:00', '2026-11-15T09:30:00+00:00');
    expect(news([arrived, leaving]).news_at).toBe('2026-11-15T09:30:00+00:00');
    // Another source's copy of that moment in the same stage is no news.
    const copy = { ...scan('copy', 'in_transit', 'Ankunft im Sortierzentrum', '2026-11-15T06:40:00+00:00', '2026-11-15T09:30:00+00:00'),
      provider_event_id: 'post-ch:copy' };
    expect(news([arrived, copy]).news_at).toBe('2026-11-15T07:00:00+00:00');
  });

  it('tells a delivery one carrier dates by its day alone with the hour another gives it', () => {
    // The sync dates the delivery known by its day a second after the timed one (synthetic scans).
    const scan = (id: string, source: string, occurredAt: string, extra: Record<string, unknown>) => ({
      ...event(id, '', occurredAt), location: null, stage: 'delivered', provider_event_id: `${source}:${id}`, stored_at: occurredAt, ...extra,
    });
    const timed = scan('timed', 'js-express', '2026-11-18T13:12:00+00:00', { description: 'Delivered', time: '2026-11-18T14:12:00+01:00' });
    const day = scan('day', 'colis-prive', '2026-11-18T13:12:01+00:00', { description: 'Votre colis est livré', local_time: '2026-11-18' });
    const served = (events: object[]) => Object.fromEntries((withEventPlaces({ id: 'parcel', carrier: 'colis-prive', current_stage: 'delivered',
      carrier_data: { original_carrier: 'js-express', active_tracking_carrier: 'colis-prive' }, tracking_events: events }) as
      { tracking_events: { id: string; relay_of?: string }[] }).tracking_events.map(({ id, relay_of }) => [id, relay_of ?? null]));
    expect(served([timed, day])).toEqual({ timed: null, day: 'timed' });
    // Two clocks: the delivery carrier's stays on top, as does the only one that says where it was.
    expect(served([timed, { ...day, local_time: undefined, time: '2026-11-18T14:12:01+01:00' }])).toEqual({ timed: 'day', day: null });
    expect(served([timed, { ...day, location: 'Lyon' }])).toEqual({ timed: 'day', day: null });
  });

  it('dates the news of a step by its first row stored, whatever the timeline shows under it (#72)', () => {
    const scan = (id: string, source: string, stage: string, description: string, occurredAt: string, storedAt: string) => ({
      ...event(id, 'Lyon', occurredAt), stage, description, provider_event_id: `${source}:${id}`, stored_at: storedAt,
    });
    const transit = scan('transit', 'dpd', 'in_transit', 'In transit', '2026-11-15T06:00:00+00:00', '2026-11-15T06:10:00+00:00');
    const delivered = scan('delivered', 'dpd', 'delivered', 'Delivered', '2026-11-15T14:00:37+00:00', '2026-11-15T14:05:00+00:00');
    type Served = { news_at?: string; tracking_events: { id: string; relay_of?: string }[] };
    // Handed over from Chronopost to DPD: Chronopost, asked again, tells DPD's delivery 23 s later at a later check.
    const handed = (events: object[]) => withEventPlaces({ id: 'parcel', carrier: 'dpd', current_stage: 'delivered',
      carrier_data: { original_carrier: 'chronopost', active_tracking_carrier: 'dpd' }, tracking_events: events }) as Served;
    for (const at of ['2026-11-15T14:01:00+00:00', '2026-11-15T14:00:00+00:00']) {
      const copy = scan('livre', 'chronopost', 'delivered', 'Livré', at, '2026-11-15T18:00:00+00:00');
      const served = handed([transit, delivered, copy]);
      expect(served.tracking_events.find(({ id }) => id === 'livre')?.relay_of).toBe('delivered');
      expect(served.news_at).toBe('2026-11-15T14:05:00+00:00');
    }
    // A carrier's repeat of its own scan two minutes later, told at a later check, is shown as one step.
    const failed = scan('failed', 'dpd', 'failed_attempt', 'Delivery attempt failed', '2026-11-15T10:00:00+00:00', '2026-11-15T10:05:00+00:00');
    const again = scan('again', 'dpd', 'failed_attempt', 'Delivery attempt failed', '2026-11-15T10:02:00+00:00', '2026-11-15T16:00:00+00:00');
    const served = withEventPlaces({ id: 'parcel', carrier: 'dpd', tracking_events: [transit, failed, again] }) as Served;
    expect(served.tracking_events.some(({ relay_of }) => relay_of !== undefined)).toBe(true);
    expect(served.news_at).toBe('2026-11-15T10:05:00+00:00');
  });

  it('serves a delivery stored over an hour before its own time in no stage, unless its carrier re-dated it', () => {
    const stored = (id: string, stage: string, occurredAt: string, extra: object = {}) => ({ ...event(id, null, occurredAt), stage,
      description: stage === 'in_transit' ? 'Scan' : 'Delivered', provider_event_id: `quick-fort:${id}`, stored_at: '2026-11-19T12:38:00+00:00', ...extra });
    const serve = (events: object[]) => (withEventPlaces({ id: 'parcel', carrier: 'quick-fort', current_stage: 'in_transit', tracking_events: events }) as
      { tracking_events: { id: string; stage: string; description: string }[] }).tracking_events;
    const stages = (events: object[]) => Object.fromEntries(serve(events).map(({ id, stage }) => [id, stage]));
    const moving = stored('1', 'in_transit', '2026-11-19T08:00:00+00:00');
    // A carrier's script of the journey, its "Delivered" two days ahead: in its words, in no stage, once its time
    // has passed too, as the parcel's stage never took it.
    const scripted = stored('2', 'delivered', '2026-11-21T14:00:00+00:00');
    expect(stages([moving, scripted])).toEqual({ 1: 'in_transit', 2: 'pending' });
    expect(serve([moving, scripted]).find(({ id }) => id === '2')?.description).toBe('Delivered');
    expect(stages([moving, stored('3', 'returned', '2026-11-21T14:00:00+00:00')])).toEqual({ 1: 'in_transit', 3: 'pending' });
    // A delivery 22 minutes ahead is a clock running fast, and one its carrier re-dated keeps its stage.
    expect(stages([moving, stored('4', 'delivered', '2026-11-19T13:00:00+00:00')])).toEqual({ 1: 'in_transit', 4: 'delivered' });
    const retimed = stored('5', 'delivered', '2026-11-21T14:00:00+00:00', { retimed_from: '2026-11-19 10:00' });
    expect(stages([moving, retimed])).toEqual({ 1: 'in_transit', 5: 'delivered' });
    expect(JSON.stringify(serve([moving, retimed]))).not.toContain('retimed_from');
    expect(JSON.stringify(withoutEventSources({ id: 'parcel', tracking_events: [retimed] }))).not.toContain('retimed_from');
    // Nor does one its provider dated before the check that stored it, its wall clock read again in another zone.
    const misread = stored('6', 'delivered', '2026-11-19T21:00:00+00:00', { provider_time_iso: '2026-11-19T16:00:00+08:00' });
    expect(stages([moving, misread])).toEqual({ 1: 'in_transit', 6: 'delivered' });
    expect(stages([moving, { ...misread, provider_time_iso: '2026-11-20T16:00:00+08:00' }])).toEqual({ 1: 'in_transit', 6: 'pending' });
    expect(JSON.stringify(serve([moving, misread]))).not.toContain('provider_time_iso');
    expect(JSON.stringify(withoutEventSources({ id: 'parcel', tracking_events: [misread] }))).not.toContain('provider_time_iso');
  });

  it('serves any scan stored over an hour before its own time in no stage, once its time has passed too', () => {
    const stored = (id: string, stage: string, occurredAt: string, extra: object = {}) => ({ ...event(id, null, occurredAt), stage,
      provider_event_id: `la-poste:${id}`, stored_at: '2026-11-19T12:38:00+00:00', ...extra });
    const serve = (events: object[]) => (withEventPlaces({ id: 'parcel', carrier: 'la-poste', current_stage: 'accepted', tracking_events: events }) as
      { tracking_events: { id: string; stage: string }[] }).tracking_events;
    const stages = (events: object[]) => Object.fromEntries(serve(events).map(({ id, stage }) => [id, stage]));
    const accepted = stored('1', 'accepted', '2026-11-19T08:00:00+00:00');
    // A scan in transit dated two hours after it was stored never took the parcel's stage: the apps don't headline it.
    expect(stages([accepted, stored('2', 'in_transit', '2026-11-19T14:40:00+00:00')])).toEqual({ 1: 'accepted', 2: 'pending' });
    // A clock 22 minutes fast, and a scan its carrier re-dated, keep their stage.
    expect(stages([accepted, stored('3', 'in_transit', '2026-11-19T13:00:00+00:00')])).toEqual({ 1: 'accepted', 3: 'in_transit' });
    expect(stages([accepted, stored('4', 'in_transit', '2026-11-19T14:40:00+00:00', { retimed_from: '2026-11-19 10:00' })]))
      .toEqual({ 1: 'accepted', 4: 'in_transit' });
  });

  it('heads with the stored stage when the newest scan has none and the scans in a stage tell another', () => {
    const scan = (id: string, stage: string, occurredAt: string, extra: object = {}) => ({ ...event(id, null, occurredAt), stage,
      provider_event_id: `ups:${id}`, stored_at: '2026-11-18T20:05:00+00:00', ...extra });
    // An account's read names the stored stage `saved_stage`, a link's has it as `current_stage`: both show the same.
    const stages = (current: string | null, events: object[]) => {
      const [link, account] = ['current_stage', 'saved_stage'].map((name) => Object.fromEntries((withEventPlaces({ id: 'parcel', carrier: 'ups',
        [name]: current, tracking_events: events }) as { tracking_events: { id: string; stage: string }[] }).tracking_events
        .map(({ id, stage }) => [id, stage])));
      expect(account).toEqual(link);
      return link;
    };
    // UPS's "receiver asked for another day", not mapped yet, after a problem: the answer's summary put the parcel in transit.
    const problem = scan('1', 'exception', '2026-11-18T18:50:00+00:00');
    const asked = scan('2', 'pending', '2026-11-18T20:00:00+00:00');
    expect(stages('in_transit', [problem, asked])).toEqual({ 1: 'exception', 2: 'in_transit' });
    // Not when the scans in a stage tell the stored stage, without one, or over a delivery.
    expect(stages('exception', [problem, asked])).toEqual({ 1: 'exception', 2: 'pending' });
    expect(stages(null, [problem, asked])).toEqual({ 1: 'exception', 2: 'pending' });
    expect(stages('in_transit', [scan('3', 'delivered', '2026-11-18T18:50:00+00:00'), asked])).toEqual({ 3: 'delivered', 2: 'pending' });
    // Nor on a scan stored ahead of its time, or on an older scan without a stage.
    expect(stages('in_transit', [problem, scan('4', 'pending', '2026-11-18T23:00:00+00:00')])).toEqual({ 1: 'exception', 4: 'pending' });
    expect(stages('in_transit', [scan('5', 'pending', '2026-11-18T17:00:00+00:00'), problem])).toEqual({ 5: 'pending', 1: 'exception' });
  });

  it('leaves packages without scans untouched', () => {
    const row = { id: 'parcel', carrier: 'swiss-post', tracking_events: [] };
    expect(withEventPlaces(row)).toBe(row);
    expect(withEventPlaces({ id: 'parcel' })).toEqual({ id: 'parcel' });
  });

  it('opens the timeline with Peek\'s own row only until the carrier\'s scans reach back to it', () => {
    const added = { ...event('added', null, '2026-09-27T10:00:00+00:00'), stage: 'pending', description: 'Tracking added', provider_event_id: 'app:pending' };
    const scan = (id: string, occurredAt: string) => ({ ...event(id, null, occurredAt), provider_event_id: `swiss-post:${id}` });
    const served = (events: Record<string, unknown>[]) => (withEventPlaces({ id: 'parcel', carrier: 'swiss-post', tracking_events: events }) as {
      tracking_events: Record<string, unknown>[];
    }).tracking_events;

    // Only the row, or only later scans: it starts the journey.
    expect(served([added]).map((row) => row.id)).toEqual(['added']);
    expect(served([scan('later', '2026-09-27T12:00:00+00:00'), added]).map((row) => row.id)).toEqual(['later', 'added']);
    // Added mid-journey or after the delivery: the carrier's scans tell the story alone.
    const delivered = { ...scan('delivered', '2026-09-26T15:00:00+00:00'), stage: 'delivered' };
    expect(served([added, delivered, scan('earlier', '2026-09-25T08:00:00+00:00')]).map((row) => row.id)).toEqual(['delivered', 'earlier']);
    expect(served([added, scan('same', '2026-09-27T10:00:00+00:00')]).map((row) => row.id)).toEqual(['same']);
    // A carrier change waiting for its first answer is Peek's row too.
    expect(served([{ ...added, description: 'Carrier changed; waiting for tracking' }, scan('earlier', '2026-09-25T08:00:00+00:00')])
      .map((row) => row.id)).toEqual(['earlier']);
    // Without a source, as from a link read before its database said it, every row stays.
    const unsourced = { ...added, provider_event_id: undefined };
    expect(served([unsourced, scan('earlier', '2026-09-25T08:00:00+00:00')]).map((row) => row.id)).toEqual(['added', 'earlier']);
    // The source is never served.
    expect(served([added, scan('later', '2026-09-27T12:00:00+00:00')]).every((row) => !('provider_event_id' in row))).toBe(true);
  });

  it('serves a placeholder number\'s parcel for its owner to correct, without what was stored from it', () => {
    const added = { ...event('added', null, '2026-09-27T10:00:00+00:00'), stage: 'pending', description: 'Tracking added', provider_event_id: 'app:pending' };
    const merged = (id: string, occurredAt: string) => ({ ...event(id, 'Lyon', occurredAt), stage: 'delivered', provider_event_id: `unknown:${id}` });
    const row = {
      id: 'parcel', carrier: 'unknown', tracking_number: '1234567890', sync_status: 'ok', sync_error: null,
      last_status_text: 'Delivered', expected_delivery: '2026-09-28', current_stage: 'delivered',
      carrier_data: { destination_country: 'FR', pickup_point: 'Relay', receiver_name: 'Someone', tracking_provider: 'ship24' },
      tracking_events: [merged('other', '2026-09-28T09:00:00+00:00'), merged('earlier', '2026-09-26T09:00:00+00:00'), added],
    };
    const served = withEventPlaces(row) as Record<string, unknown> & { tracking_events: Record<string, unknown>[] };
    // Other people's scans go, so Peek's own row opens the timeline again.
    expect(served.tracking_events.map((scan) => scan.id)).toEqual(['added']);
    expect(served).toMatchObject({
      sync_status: 'error', sync_error: 'carrier:placeholder_number', last_status_text: null, expected_delivery: null, carrier_data: {},
    });
    // The stored row and its stage are left as they are.
    expect(row.tracking_events).toHaveLength(3);
    expect(served.current_stage).toBe('delivered');
    // A parcel's own number is served as stored.
    expect((withEventPlaces({ ...row, tracking_number: 'TEST1234' }) as typeof served).tracking_events.map((scan) => scan.id))
      .toEqual(['other', 'earlier']);
  });

  it('serves an earlier carrier\'s relay copy with the scan it repeats, and keeps both rows', () => {
    const scan = (id: string, source: string, stage: string, occurredAt: string, description: string) => ({
      ...event(id, null, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'dhl', carrier_data: { original_carrier: 'dhl', active_tracking_carrier: 'swiss-post' }, tracking_events: [
        scan('arrived', 'swiss-post', 'in_transit', '2026-09-09T14:16:51+00:00', 'Arrival in destination country'),
        scan('copy', 'dhl', 'in_transit', '2026-09-09T14:16:00+00:00', 'The shipment has arrived in the destination country'),
        // Two scans of their own at the same stage would pair too: both stay, words and all.
        scan('sorted', 'swiss-post', 'in_transit', '2026-09-09T15:40:38+00:00', 'Sorted'),
        scan('loaded', 'dhl', 'in_transit', '2026-09-09T15:40:00+00:00', 'Loaded onto a vehicle'),
        scan('customs', 'dhl', 'customs', '2026-09-09T14:18:00+00:00', 'Customs clearance'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, description }) => [id, relay_of, description])).toEqual([
      ['arrived', undefined, 'Arrival in destination country'],
      ['copy', 'arrived', 'The shipment has arrived in the destination country'],
      ['sorted', undefined, 'Sorted'],
      ['loaded', 'sorted', 'Loaded onto a vehicle'],
      ['customs', undefined, 'Customs clearance'],
    ]);
    expect(served.every((scan) => !('provider_event_id' in scan))).toBe(true);
    // A parcel of one carrier's scans has none.
    const own = row.tracking_events.filter((stored) => stored.provider_event_id.startsWith('dhl:'));
    expect((withEventPlaces({ ...row, carrier_data: {}, tracking_events: own }) as { tracking_events: Record<string, unknown>[] }).tracking_events
      .some((scan) => 'relay_of' in scan)).toBe(false);
  });

  it('names the carrier that told each scan where a parcel has scans of more than one', () => {
    const scan = (id: string, source: string, stage: string, occurredAt: string, description: string) => ({
      ...event(id, null, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const tellers = (row: Record<string, unknown>) => (withEventPlaces({ id: 'parcel', carrier: 'yanwen', carrier_data: {}, ...row }) as
      { tracking_events: Record<string, unknown>[] }).tracking_events.map(({ id, carrier }) => [id, carrier]);
    const left = scan('left', 'yanwen', 'in_transit', '2026-09-02T09:00:00+00:00', 'Departed from the sorting centre');
    const missed = scan('missed', 'ywe', 'failed_attempt', '2026-09-09T14:20:00+00:00', 'No safe place to leave the parcel');
    const provider = scan('relayed', 'unknown', 'in_transit', '2026-09-08T08:00:00+00:00', 'Arrived at the local depot');
    expect(tellers({ tracking_events: [missed, provider, left] })).toEqual([['missed', 'ywe'], ['relayed', undefined], ['left', 'yanwen']]);
    // The page names both of a parcel handed over: whose scan it is still matters when one of them told every scan.
    expect(tellers({ carrier_data: { original_carrier: 'yanwen', active_tracking_carrier: 'ywe' }, tracking_events: [missed] })).toEqual([['missed', 'ywe']]);
    // Its own carrier's alone, beside a service that names nobody.
    expect(tellers({ tracking_events: [provider, left] })).toEqual([['relayed', undefined], ['left', undefined]]);
    expect(tellers({ carrier: 'unknown', tracking_events: [provider] })).toEqual([['relayed', undefined]]);
    // A row served in the words of the scan it stands under is that scan's carrier's.
    const [chinese, english] = [scan('zh', 'yanwen', 'in_transit', '2026-09-08T10:00:00+00:00', '到达派送站点'), scan('en', 'ywe', 'in_transit', '2026-09-08T10:00:00+00:00', 'Arrived at the delivery station')];
    expect(tellers({ tracking_events: [chinese, english] }).map(([, carrier]) => carrier)).toEqual(['ywe', 'ywe']);
  });

  it('puts no stop where the next carrier says it has the data, told in transit while the parcel is elsewhere', () => {
    const scan = (id: string, location: string, occurredAt: string, description: string) =>
      ({ ...event(id, location, occurredAt), stage: 'in_transit', description, provider_event_id: `jcex:${id}` });
    const towns = (...events: readonly object[]) => Object.fromEntries((withEventPlaces({ carrier: 'jcex',
      carrier_data: { destination_country: 'AU' }, tracking_events: events } as never) as { tracking_events: { id: string; place: places.EventPlace | null }[] })
      .tracking_events.map(({ id, place }) => [id, place?.name ?? null]));
    const left = scan('left', 'SHENZHEN', '2026-12-04T12:33:00+00:00', 'Departed Facility in SHENZHEN');
    const data = scan('data', 'SUNSHINE WEST VIC', '2026-12-07T08:00:44+00:00', 'Shipping information received by Australia Post');
    const landed = scan('landed', 'MELBOURNE VIC', '2026-12-09T13:30:00+00:00', 'Flight arrival');
    expect(towns(left, data)).toEqual({ left: 'Shenzhen', data: null });
    // The parcel was handled there: the same words in a town of its way stay where they are.
    expect(towns(left, landed, { ...data, occurred_at: '2026-12-10T08:00:44+00:00' })).toMatchObject({ landed: 'Melbourne', data: 'Sunshine West' });
    expect(towns(left, scan('data', 'SUNSHINE WEST VIC', '2026-12-07T08:00:44+00:00', 'Item processed at sorting facility'))).toMatchObject({ data: 'Sunshine West' });
  });

  it('places an earlier carrier\'s copy folded under the partner\'s scan in that scan\'s stage', () => {
    // SXW's copy of Australia Post's pre-advice, stored in transit at Melbourne while the parcel is still in China,
    // would place the pre-advice there and send the route to Melbourne and back.
    const scan = (id: string, source: string, stage: string, location: string, occurredAt: string) => ({
      ...event(id, location, occurredAt), stage, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'sxw-express',
      carrier_data: { original_carrier: 'sxw-express', active_tracking_carrier: 'australia-post', destination_country: 'AU' },
      tracking_events: [
        scan('departed', 'sxw-express', 'in_transit', 'GUANGZHOU', '2026-11-01T09:00:00+00:00'),
        scan('notice', 'australia-post', 'registered', 'MELBOURNE VIC', '2026-11-01T05:00:00+00:00'),
        scan('copy', 'sxw-express', 'in_transit', 'MELBOURNE VIC', '2026-11-01T05:00:00+00:00'),
        scan('sorted', 'sxw-express', 'in_transit', 'SHENZHEN', '2026-11-01T02:00:00+00:00'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: { id: string; relay_of?: string; place: places.EventPlace | null }[] })
      .tracking_events;
    expect(served.find(({ id }) => id === 'copy')?.relay_of).toBe('notice');
    expect(served.map(({ id, place }) => [id, place?.country ?? null])).toEqual([
      ['departed', 'CN'], ['notice', null], ['copy', null], ['sorted', 'CN'],
    ]);
  });

  it('serves a relay pair under the row that says where the scan was', () => {
    const scan = (id: string, source: string, occurredAt: string, location: string | null, description = 'Scan') => ({
      ...event(id, location, occurredAt), description, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'yunexpress', carrier_data: { original_carrier: 'yunexpress', active_tracking_carrier: 'ecoscooting' },
      tracking_events: [
        // The earlier carrier alone names the town: the delivery carrier's scan goes under its copy.
        scan('arrived', 'ecoscooting', '2026-10-21T08:00:00+00:00', null, 'Arrived at the delivery station'),
        scan('arrived-copy', 'yunexpress', '2026-10-21T08:00:00+00:00', 'Salamanca', 'Arrived at the delivery station'),
        // Both or neither name a place: the copy goes under the scan.
        scan('sorted', 'ecoscooting', '2026-10-21T10:00:00+00:00', 'Salamanca'),
        scan('sorted-copy', 'yunexpress', '2026-10-21T10:00:00+00:00', 'Salamanca'),
        scan('out', 'ecoscooting', '2026-10-22T07:00:00+00:00', null),
        scan('out-copy', 'yunexpress', '2026-10-22T07:00:00+00:00', null),
        // Nor does a copy that names none go over a scan that does.
        scan('left', 'ecoscooting', '2026-10-22T09:00:00+00:00', 'Salamanca'),
        scan('left-copy', 'yunexpress', '2026-10-22T09:00:00+00:00', null),
        // Unless the copy alone tells a problem: the parcel held as damaged goes over "on its way", a failed delivery
        // over a customs scan or the delivery round.
        { ...scan('moving', 'ecoscooting', '2026-10-23T09:00:12+00:00', 'Salamanca'), stage: 'in_transit' },
        { ...scan('held', 'yunexpress', '2026-10-23T09:00:12+00:00', null), stage: 'exception' },
        { ...scan('cleared', 'ecoscooting', '2026-10-23T11:00:12+00:00', 'Salamanca'), stage: 'customs' },
        { ...scan('missed', 'yunexpress', '2026-10-23T11:00:12+00:00', null), stage: 'failed_attempt' },
        { ...scan('rounds', 'ecoscooting', '2026-10-23T15:00:12+00:00', 'Salamanca'), stage: 'out_for_delivery' },
        { ...scan('absent', 'yunexpress', '2026-10-23T15:00:12+00:00', null), stage: 'failed_attempt' },
        // A copy behind a scan past transit goes under it, place and all: Royal Mail's row in transit beside An Post's
        // out for delivery. One behind a scan in transit still leads: Poczta Polska's posting beside PostNord's first row.
        { ...scan('round', 'ecoscooting', '2026-10-24T07:13:21+00:00', null), stage: 'out_for_delivery' },
        scan('round-copy', 'yunexpress', '2026-10-24T07:13:21+00:00', 'Salamanca'),
        scan('flown', 'ecoscooting', '2026-10-24T15:28:21+00:00', null),
        { ...scan('flown-copy', 'yunexpress', '2026-10-24T15:28:21+00:00', 'Salamanca'), stage: 'accepted' },
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of }) => [id, relay_of])).toEqual([
      ['arrived', 'arrived-copy'], ['arrived-copy', undefined],
      ['sorted', undefined], ['sorted-copy', 'sorted'],
      ['out', undefined], ['out-copy', 'out'],
      ['left', undefined], ['left-copy', 'left'],
      ['moving', 'held'], ['held', undefined],
      ['cleared', 'missed'], ['missed', undefined],
      ['rounds', 'absent'], ['absent', undefined],
      ['round', undefined], ['round-copy', 'round'],
      ['flown', 'flown-copy'], ['flown-copy', undefined],
    ]);
  });

  it('gives the upper row of a relay pair that names no place the place of the row under it', () => {
    const scan = (id: string, source: string, stage: string, occurredAt: string, location: string | null) => ({
      ...event(id, location, occurredAt), stage, provider_event_id: `${source}:${id}`,
    });
    const served = (withEventPlaces({
      id: 'parcel', carrier: 'topyou',
      carrier_data: { original_carrier: 'topyou', active_tracking_carrier: 'gofo-fr', destination_country: 'FR' },
      tracking_events: [
        // TopYou's "in transit" heads GOFO's acceptance at its sorting centre, which alone says where that was.
        { ...scan('received', 'gofo-fr', 'accepted', '2026-10-21T08:00:12+00:00', 'Lyon'), description: 'Taken in at the sorting centre' },
        { ...scan('received-copy', 'topyou', 'in_transit', '2026-10-21T08:00:12+00:00', null), description: 'On its way' },
        // A row that names a place keeps its own, and one on its own has none to take.
        scan('sorted', 'gofo-fr', 'in_transit', '2026-10-21T18:00:12+00:00', 'Paris'),
        scan('sorted-copy', 'topyou', 'in_transit', '2026-10-21T18:00:12+00:00', null),
        scan('left', 'gofo-fr', 'in_transit', '2026-10-21T21:00:12+00:00', null),
      ],
    }) as { tracking_events: { id: string; relay_of?: string; location: string | null; place: places.EventPlace | null }[] }).tracking_events;
    expect(served.map(({ id, relay_of, location, place }) => [id, relay_of, location, place?.name])).toEqual([
      ['received', 'received-copy', 'Lyon', 'Lyon'], ['received-copy', undefined, 'Lyon', 'Lyon'],
      ['sorted', undefined, 'Paris', 'Paris'], ['sorted-copy', 'sorted', null, undefined],
      ['left', undefined, null, undefined],
    ]);
  });

  it('leaves the earlier carrier\'s notice after a missed delivery under the scan the new carrier tells beside it', () => {
    const scan = (id: string, source: string, stage: string, occurredAt: string, stageSource?: string) => ({
      ...event(id, 'Austin, TX', occurredAt), stage, provider_event_id: `${source}:${id}`, ...stageSource ? { stage_source: stageSource } : {},
    });
    const relayOf = (rows: object[]) => (withEventPlaces({
      id: 'parcel', carrier: 'js-express', carrier_data: { original_carrier: 'js-express', active_tracking_carrier: 'speedx' }, tracking_events: rows,
    }) as { tracking_events: Record<string, unknown>[] }).tracking_events.map(({ id, relay_of }) => [id, relay_of]);
    // "Delivery address corrected" keeps the missed delivery's stage and tells no other one.
    expect(relayOf([scan('missed', 'speedx', 'failed_attempt', '2026-10-21T17:00:12+00:00'),
      scan('corrected', 'speedx', 'in_transit', '2026-10-22T09:00:12+00:00'),
      scan('corrected-copy', 'js-express', 'failed_attempt', '2026-10-22T09:00:12+00:00', 'none')]))
      .toEqual([['missed', undefined], ['corrected', undefined], ['corrected-copy', 'corrected']]);
    expect(relayOf([scan('moving', 'speedx', 'in_transit', '2026-10-22T09:00:12+00:00'),
      scan('missed-copy', 'js-express', 'failed_attempt', '2026-10-22T09:00:12+00:00', 'code')]))
      .toEqual([['moving', 'missed-copy'], ['missed-copy', undefined]]);
  });

  it('shows the problem the filed carrier tells to the minute over the tracked carrier\'s scan of that minute', () => {
    const scan = (id: string, source: string, stage: string, occurredAt: string, location: string | null) => ({
      ...event(id, location, occurredAt), stage, provider_event_id: `${source}:${id}`,
    });
    // Filed under DPD France, tracked at DPD Germany, no handoff recorded.
    const served = (withEventPlaces({
      id: 'parcel', carrier: 'dpd-fr', carrier_data: { active_tracking_carrier: 'dpd-de' }, tracking_events: [
        scan('depot', 'dpd-de', 'in_transit', '2026-10-13T10:54:59+00:00', null),
        scan('appointment', 'dpd-fr', 'exception', '2026-10-13T10:54:00+00:00', 'Lyon'),
      ],
    }) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of }) => [id, relay_of])).toEqual([['depot', 'appointment'], ['appointment', undefined]]);
  });

  it('serves two providers\' rows of one scan, with no carrier\'s scan beside them, as one step', () => {
    const copy = (id: string, provider: string, stage: string, occurredAt: string, location: string | null, description: string) => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `unknown:${id}`, universal_provider: provider,
      stored_at: id.endsWith('late') ? '2026-10-28T00:00:00Z' : '2026-10-27T20:00:00Z',
    });
    const row = {
      id: 'parcel', carrier: 'china-post', carrier_data: {}, tracking_events: [
        // One names the country, the other the town in it: the town's row is the step.
        copy('posted', 'Ordertracker', 'accepted', '2026-10-27T12:14:00Z', 'China', 'Posted'),
        copy('posted-late', 'Ship24', 'accepted', '2026-10-27T12:14:00Z', 'Shenzhen, China', 'Item accepted'),
        // The same place: the row stored first is the step.
        copy('sorted', '17TRACK', 'in_transit', '2026-10-27T15:00:00Z', 'Shenzhen', 'Sorted'),
        copy('sorted-late', 'Ordertracker', 'in_transit', '2026-10-27T15:00:00Z', 'Shenzhen', 'Sorted'),
        // A copy to the minute of the one row of that minute to the second: Ordertracker's minute of 17TRACK's second.
        copy('cleared', '17TRACK', 'in_transit', '2026-10-27T16:32:56Z', 'Shenzhen', 'Released'),
        copy('cleared-late', 'Ordertracker', 'in_transit', '2026-10-27T16:32:00Z', 'Shenzhen', 'Export cleared'),
        // Two towns, two stages, a minute apart, two seconds of one minute, or a provider's two rows of that instant:
        // each its own step.
        copy('left', '17TRACK', 'in_transit', '2026-10-27T18:00:00Z', 'Shenzhen', 'Departed'),
        copy('left-late', 'Ordertracker', 'in_transit', '2026-10-27T18:00:00Z', 'Guangzhou', 'Departed'),
        copy('export', '17TRACK', 'customs', '2026-10-27T19:00:00Z', 'Shenzhen', 'Export'),
        copy('export-late', 'Ordertracker', 'in_transit', '2026-10-27T19:00:00Z', 'Shenzhen', 'Export'),
        copy('flown', '17TRACK', 'in_transit', '2026-10-27T20:00:00Z', 'Shenzhen', 'Flown'),
        copy('flown-late', 'Ordertracker', 'in_transit', '2026-10-27T20:01:00Z', 'Shenzhen', 'Flown'),
        copy('hub', '17TRACK', 'in_transit', '2026-10-27T20:30:07Z', 'Shenzhen', 'At the hub'),
        copy('hub-late', 'Ordertracker', 'in_transit', '2026-10-27T20:30:00Z', 'Shenzhen', 'At the hub'),
        copy('hub-other', 'Ship24', 'in_transit', '2026-10-27T20:30:45Z', 'Shenzhen', 'Left the hub'),
        // A provider's two rows of one minute leave each instant its own group: the rows of one instant still pair.
        copy('bagged', '17TRACK', 'in_transit', '2026-10-27T20:40:00Z', 'Shenzhen', 'Bagged'),
        copy('bagged-late', 'Ordertracker', 'in_transit', '2026-10-27T20:40:00Z', 'Shenzhen', 'Bagged'),
        copy('scanned', '17TRACK', 'in_transit', '2026-10-27T20:40:20Z', 'Shenzhen', 'Scanned'),
        copy('landed', '17TRACK', 'in_transit', '2026-10-27T21:00:00Z', 'Shenzhen', 'Landed'),
        copy('landed-late', 'Ordertracker', 'in_transit', '2026-10-27T21:00:00Z', 'Shenzhen', 'Landed'),
        copy('unloaded-late', 'Ordertracker', 'in_transit', '2026-10-27T21:00:00Z', 'Shenzhen', 'Unloaded'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, relay_of }) => [id, relay_of ?? null]))).toEqual({
      posted: 'posted-late', 'posted-late': null,
      sorted: null, 'sorted-late': 'sorted',
      cleared: null, 'cleared-late': 'cleared',
      left: null, 'left-late': null, export: null, 'export-late': null, flown: null, 'flown-late': null,
      hub: null, 'hub-late': null, 'hub-other': null, bagged: null, 'bagged-late': 'bagged', scanned: null,
      landed: null, 'landed-late': null, 'unloaded-late': null,
    });
  });

  it('serves a scan stored before the scraper read its wording in the words it has today, and in the template its stored words name', () => {
    const row = (id: string, source: string, stage: string, occurredAt: string, location: string | null, description: string) => ({
      ...event(id, location, occurredAt), stage, description, stored_at: '2026-12-01T12:00:00Z', provider_event_id: `${source}:${id}`,
    });
    const tracking_events = [
      row('left', 'hywl', 'in_transit', '2026-12-01T08:00:00Z', 'Shenzhen', 'Departure from [Shenzhen]'),
      row('dashes', 'hywl', 'in_transit', '2026-12-01T08:10:00Z', 'EXAMPLE CITY, GB', 'NOA received----EXAMPLE CITY, GB'),
      // Without its place, the words are all that names it.
      row('unplaced', 'hywl', 'in_transit', '2026-12-01T08:20:00Z', null, 'NOA received----EXAMPLE CITY, GB'),
      row('both', 'hywl', 'in_transit', '2026-12-01T08:30:00Z', null, '到达中转中心 Arrived at transit center'),
      row('town', 'jrt', 'in_transit', '2026-12-01T08:40:00Z', null, 'Delivery, Your order has arrived at 【Example Town】'),
      row('plain', 'hywl', 'in_transit', '2026-12-01T08:50:00Z', null, 'Hub scan'),
    ];
    const stored = structuredClone(tracking_events);
    const served = (withEventPlaces({ id: 'parcel', carrier: 'hywl', carrier_data: {}, tracking_events }) as {
      tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, description }) => [id, description]))).toEqual({
      left: 'Departure from Shenzhen', dashes: 'NOA received', unplaced: 'NOA received----EXAMPLE CITY, GB',
      both: 'Arrived at transit center', town: 'Delivery, Your order has arrived at Example Town', plain: 'Hub scan',
    });
    expect(served.find(({ id }) => id === 'town')!.template).toEqual({ id: 'arrived_facility', language: 'en' });
    expect(served.some((scan) => 'stored_words' in scan)).toBe(false);
    expect(tracking_events).toEqual(stored);
  });

  it('serves a carrier\'s Chinese and English line as one step with its English row of the same second', () => {
    const row = (id: string, occurredAt: string, description: string) => ({
      ...event(id, null, occurredAt), description, stored_at: '2026-12-01T12:00:00Z', provider_event_id: `shengao:${id}`,
    });
    const served = (withEventPlaces({ id: 'parcel', carrier: 'shengao', carrier_data: {}, tracking_events: [
      row('landed-both', '2026-12-01T08:00:10Z', '航班已抵达（The flight has landed）'),
      row('landed', '2026-12-01T08:00:10Z', 'Arrived at the airport'),
      row('left-both', '2026-12-01T09:00:10Z', '已离开机场（The parcel has left the airport）'),
      row('left', '2026-12-01T09:00:10Z', 'Departed from the airport'),
    ] }) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, relay_of, description }) => [id, [relay_of ?? null, description]]))).toEqual({
      'landed-both': ['landed', 'Arrived at the airport'], landed: [null, 'Arrived at the airport'],
      'left-both': ['left', 'Departed from the airport'], left: [null, 'Departed from the airport'],
    });
  });

  it('serves one scan stored in Chinese and in English as one step, in the English words', () => {
    const row = (id: string, source: string, stage: string, occurredAt: string, location: string | null, description: string) => ({
      ...event(id, location, occurredAt), stage, description, stored_at: '2026-12-01T12:00:00Z',
      ...source.includes('/') ? { provider_event_id: `unknown:${id}`, universal_provider: source.split('/')[1] }
        : { provider_event_id: `${source}:${id}` },
    });
    const serve = (tracking_events: object[]) => Object.fromEntries((withEventPlaces({ id: 'parcel', carrier: 'jrt', carrier_data: {},
      tracking_events }) as { tracking_events: Record<string, unknown>[] }).tracking_events
      .map(({ id, relay_of, description }) => [id, [relay_of ?? null, description]]));
    expect(serve([
      // 17TRACK's Chinese and Ordertracker's English of one scan, beside Ordertracker's row there in no plain language: the
      // Chinese row goes under the English one, in its words.
      row('arrived-zh', 'unknown/17TRACK', 'in_transit', '2026-12-01T08:00:00Z', null, '快件已到达转运中心'),
      row('arrived-en', 'unknown/Ordertracker', 'in_transit', '2026-12-01T08:00:00Z', 'Shenzhen, China', 'Arrived at the transit center'),
      row('arrived-hub', 'unknown/Ordertracker', 'in_transit', '2026-12-01T08:00:00Z', null, 'Hub scan'),
      // Two Chinese rows of one instant, rows of one language, or rows a few seconds apart: each its own step.
      row('sorted-zh', 'unknown/17TRACK', 'in_transit', '2026-12-01T09:00:00Z', null, '快件已分拣'),
      row('weighed-zh', 'unknown/17TRACK', 'in_transit', '2026-12-01T09:00:00Z', null, '快件已称重'),
      row('sorted-en', 'unknown/Ordertracker', 'in_transit', '2026-12-01T09:00:00Z', null, 'Parcel sorted at the facility'),
      row('loaded-en', 'unknown/17TRACK', 'in_transit', '2026-12-01T09:30:00Z', null, 'Loaded onto the vehicle'),
      row('left-en', 'unknown/17TRACK', 'in_transit', '2026-12-01T09:30:00Z', null, 'Departed from the facility'),
      row('flown-zh', 'unknown/17TRACK', 'in_transit', '2026-12-01T10:00:10Z', null, '航班已起飞'),
      row('flown-en', 'unknown/Ordertracker', 'in_transit', '2026-12-01T10:00:30Z', null, 'The flight has departed'),
    ])).toEqual({
      'arrived-zh': ['arrived-en', 'Arrived at the transit center'], 'arrived-en': [null, 'Arrived at the transit center'],
      'arrived-hub': [null, 'Hub scan'],
      'sorted-zh': [null, '快件已分拣'], 'weighed-zh': [null, '快件已称重'], 'sorted-en': [null, 'Parcel sorted at the facility'],
      'loaded-en': [null, 'Loaded onto the vehicle'], 'left-en': [null, 'Departed from the facility'],
      'flown-zh': [null, '航班已起飞'], 'flown-en': [null, 'The flight has departed'],
    });
    // A carrier that writes the parcel's scans in both languages tells each twice; one that words some in Chinese and
    // others in English, at one second once, tells two scans.
    const bilingual = [
      row('picked-zh', 'jrt', 'in_transit', '2026-12-02T08:00:00Z', 'Shenzhen, China', '快件已揽收'),
      row('picked-en', 'jrt', 'in_transit', '2026-12-02T08:00:00Z', 'Shenzhen, China', 'Picked up by the courier'),
      row('handed-zh', 'jrt', 'customs', '2026-12-02T12:00:00Z', 'Shenzhen, China', '已交航空公司'),
      row('handed-en', 'jrt', 'customs', '2026-12-02T12:00:00Z', 'Shenzhen, China', 'Handed over to the airline'),
    ];
    expect(serve(bilingual)).toEqual({
      'picked-zh': ['picked-en', 'Picked up by the courier'], 'picked-en': [null, 'Picked up by the courier'],
      'handed-zh': ['handed-en', 'Handed over to the airline'], 'handed-en': [null, 'Handed over to the airline'],
    });
    expect(serve(bilingual.slice(0, 2))).toEqual({
      'picked-zh': [null, '快件已揽收'], 'picked-en': [null, 'Picked up by the courier'],
    });
    // One source that told a scan in Chinese, and in English at a later check, tells it once.
    expect(serve([
      { ...row('cleared-zh', 'unknown/Ordertracker', 'customs', '2026-12-04T08:40:00Z', null, '清关开始'), stored_at: '2026-12-04T09:00:00Z' },
      { ...row('cleared-en', 'unknown/Ordertracker', 'customs', '2026-12-04T08:40:00Z', 'Netherlands', 'Customs clearance begins'),
        stored_at: '2026-12-04T15:00:00Z' },
    ])).toEqual({
      'cleared-zh': ['cleared-en', 'Customs clearance begins'], 'cleared-en': [null, 'Customs clearance begins'],
    });
    // Two providers' rows of one scan already shown as one step, the Chinese one on top for naming the town: the step
    // reads in the English words.
    expect(serve([
      row('landed-zh', 'unknown/17TRACK', 'in_transit', '2026-12-03T08:00:00Z', 'Shenzhen, China', '航班已到达'),
      row('landed-en', 'unknown/Ordertracker', 'in_transit', '2026-12-03T08:00:00Z', 'China', 'The flight has arrived'),
    ])).toEqual({
      'landed-zh': [null, 'The flight has arrived'], 'landed-en': ['landed-zh', 'The flight has arrived'],
    });
  });

  it('serves a universal row stored without a provider\'s name and a named provider\'s row of that scan as one step', () => {
    const row = (id: string, provider: string | null, stage: string, occurredAt: string, location: string, description: string) => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `unknown:${id}`,
      ...provider ? { universal_provider: provider } : {}, stored_at: '2026-11-27T11:16:00Z',
    });
    const parcel = {
      id: 'parcel', carrier: 'china-post', carrier_data: {}, tracking_events: [
        // China Post's scan to the minute, stored without a provider's name, and 17TRACK's to the second: the town's row
        // is the step.
        row('cleared', null, 'customs', '2026-11-07T01:26:00Z', 'China', 'Handed over to customs'),
        row('cleared-copy', '17TRACK', 'customs', '2026-11-07T01:26:30Z', 'Shenzhen, China', 'Export customs'),
        // The next minute, or another stage: steps of their own.
        row('left', null, 'in_transit', '2026-11-07T02:26:00Z', 'China', 'Departed'),
        row('left-copy', '17TRACK', 'in_transit', '2026-11-07T02:27:10Z', 'Shenzhen, China', 'Departed'),
        row('flown', null, 'in_transit', '2026-11-07T03:26:00Z', 'China', 'Flown'),
        row('flown-copy', '17TRACK', 'customs', '2026-11-07T03:26:30Z', 'Shenzhen, China', 'Customs'),
      ],
    };
    const served = (withEventPlaces(parcel) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, relay_of }) => [id, relay_of ?? null]))).toEqual({
      cleared: 'cleared-copy', 'cleared-copy': null,
      left: null, 'left-copy': null, flown: null, 'flown-copy': null,
    });
  });

  it('serves a scan that only tells again a step its carrier told before under the copy that has come further', () => {
    const scan = (id: string, source: string, stage: string, occurredAt: string, description: string) => ({
      ...event(id, 'Helsinki', occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'posti', carrier_data: { original_carrier: 'posti', active_tracking_carrier: 'la-poste' }, tracking_events: [
        scan('posted', 'la-poste', 'accepted', '2026-11-11T14:08:00+00:00', 'Votre colis a été déposé'),
        scan('posted-copy', 'posti', 'accepted', '2026-11-11T14:08:13+00:00', 'Lähetys on vastaanotettu'),
        // La Poste tells its deposit again when Posti's data reaches it, at the minute of Posti's sort: the sort goes on top.
        scan('again', 'la-poste', 'accepted', '2026-11-12T02:41:00+00:00', 'Votre colis a été déposé'),
        scan('sorted', 'posti', 'in_transit', '2026-11-12T02:41:36+00:00', 'Lähetys on lajiteltu'),
        // A scan in other words, or the copy no further, stays on top; but La Poste's acceptance in other words goes
        // under Posti's row in transit, as at any hand-over: the stage wins.
        scan('left', 'la-poste', 'accepted', '2026-11-13T02:41:00+00:00', 'Votre colis est pris en charge'),
        scan('left-copy', 'posti', 'in_transit', '2026-11-13T02:41:36+00:00', 'Lähetys on lähtenyt'),
        scan('arrived', 'la-poste', 'in_transit', '2026-11-14T02:41:00+00:00', 'Votre colis a été déposé'),
        scan('arrived-copy', 'posti', 'accepted', '2026-11-14T02:41:36+00:00', 'Lähetys on saapunut'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, relay_of }) => [id, relay_of ?? null]))).toEqual({
      posted: null, 'posted-copy': 'posted',
      again: 'sorted', sorted: null,
      left: 'left-copy', 'left-copy': null,
      arrived: null, 'arrived-copy': 'arrived',
    });
  });

  it('shows once a scan La Poste lists twice at one instant, for "votre colis" and "votre Colissimo", and its copies', () => {
    const scan = (id: string, source: string, occurredAt: string, description: string, location: string | null, tie?: number) => ({
      ...event(id, location, occurredAt), description, provider_event_id: `${source}:${id}`, ...(tie === undefined ? {} : { tie_order: tie }),
    });
    const colis = 'Votre colis est en transit sur nos plateformes logistiques.';
    const colissimo = 'Votre Colissimo est en transit sur nos plateformes logistiques.';
    const row = {
      id: 'parcel', carrier: 'yunexpress', carrier_data: { active_tracking_carrier: 'la-poste', delivery_carrier: 'la-poste' }, tracking_events: [
        scan('next', 'la-poste', '2026-11-19T05:21:04+00:00', 'Votre Colissimo est arrivé sur son site de distribution.', 'Wissous'),
        // The later answer lists both wordings, the Colissimo one last; YunExpress copies both, one without a place.
        scan('lp-colissimo', 'la-poste', '2026-11-18T06:31:00+00:00', colissimo, 'Wissous', 1),
        scan('lp-colis', 'la-poste', '2026-11-18T06:31:00+00:00', colis, 'Wissous', 0),
        scan('first-colissimo', 'la-poste', '2026-11-16T06:33:25+00:00', colissimo, 'Wissous', 1),
        scan('first-colis', 'la-poste', '2026-11-16T06:33:25+00:00', colis, 'Wissous', 0),
        scan('copy-colissimo', 'yunexpress', '2026-11-16T06:33:25+00:00', colissimo, 'Wissous', 0),
        scan('copy-colis', 'yunexpress', '2026-11-16T06:33:25+00:00', colis, null, 1),
        // Other words at that instant, or the same pair an hour apart, are scans of their own.
        scan('other', 'la-poste', '2026-11-14T08:00:00+00:00', 'Votre colis a quitté son pays d\'expédition.', 'Wissous'),
        scan('other-colissimo', 'la-poste', '2026-11-14T08:00:00+00:00', colissimo, 'Wissous'),
        scan('apart-colis', 'la-poste', '2026-11-13T09:00:00+00:00', colis, 'Wissous'),
        scan('apart-colissimo', 'la-poste', '2026-11-13T08:00:00+00:00', colissimo, 'Wissous'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, relay_of }) => [id, relay_of ?? null]))).toEqual({
      next: null, 'lp-colissimo': null, 'first-colissimo': null, 'copy-colissimo': 'first-colissimo',
      other: null, 'other-colissimo': null, 'apart-colis': null, 'apart-colissimo': null,
    });
  });

  it('shows once La Poste\'s two wordings of a scan read in two stages, as first stored', () => {
    const scan = (id: string, stage: string, occurredAt: string, description: string, storedAt: string) => ({
      ...event(id, 'Wissous', occurredAt), stage, description, provider_event_id: `la-poste:${id}`, stored_at: storedAt,
    });
    const row = {
      id: 'parcel', carrier: 'la-poste', carrier_data: {}, tracking_events: [
        // The next check stores the other wording, read as the acceptance.
        scan('colis', 'accepted', '2026-11-21T05:22:22+00:00', 'Votre colis est en transit sur nos plateformes logistiques.', '2026-11-21T07:00:08Z'),
        scan('colissimo', 'in_transit', '2026-11-21T05:22:22+00:00', 'Votre Colissimo est en transit sur nos plateformes logistiques.', '2026-11-21T06:00:18Z'),
        // In other words, a scan of another stage at that instant is one of its own.
        scan('sorted', 'accepted', '2026-11-20T09:00:00+00:00', 'Votre colis a été déposé.', '2026-11-20T10:00:00Z'),
        scan('moving', 'in_transit', '2026-11-20T09:00:00+00:00', 'Votre colis est en transit sur nos plateformes logistiques.', '2026-11-20T10:00:00Z'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, stage }) => [id, stage]))).toEqual({ colissimo: 'in_transit', moving: 'in_transit', sorted: 'accepted' });
  });

  it('serves a scan that names only a country under the copy that names a town in it, unless the scan is the tracking carrier\'s', () => {
    const scan = (id: string, source: string, occurredAt: string, location: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, location, occurredAt), stage: 'in_transit', description: `Fixture ${id}`, provider_event_id: `${source}:${id}`, ...extra,
    });
    const universal = { universal_provider: 'Ordertracker' };
    const served = (row: Record<string, unknown>) => Object.fromEntries((withEventPlaces(row) as { tracking_events: Record<string, unknown>[] })
      .tracking_events.map(({ id, relay_of }) => [id, relay_of ?? null]));
    expect(served({
      id: 'parcel', carrier: 'royal-mail', carrier_data: { original_carrier: 'royal-mail', active_tracking_carrier: 'an-post' }, tracking_events: [
        // A universal provider names only the country of Royal Mail's sorting office: the office goes on top.
        scan('sorted', 'unknown', '2026-11-10T08:00:00Z', 'United Kingdom', universal),
        scan('sorted-copy', 'royal-mail', '2026-11-10T08:00:00Z', 'Leeds'),
        // In another stage it does not.
        scan('accepted', 'unknown', '2026-11-09T08:00:07Z', 'United Kingdom', { ...universal, stage: 'accepted' }),
        scan('accepted-copy', 'royal-mail', '2026-11-09T08:00:07Z', 'Leeds'),
        // Nor when the copy too names only the country.
        scan('posted', 'unknown', '2026-11-08T08:00:00Z', 'United Kingdom', universal),
        scan('posted-copy', 'royal-mail', '2026-11-08T08:00:00Z', 'United Kingdom'),
        // Nor over the tracking carrier's own scan.
        scan('arrived', 'an-post', '2026-11-12T08:00:00Z', 'Ireland'),
        scan('arrived-copy', 'royal-mail', '2026-11-12T08:00:00Z', 'Dublin'),
      ],
    })).toEqual({
      'arrived-copy': 'arrived', arrived: null, sorted: 'sorted-copy', 'sorted-copy': null, accepted: null, 'accepted-copy': 'accepted',
      posted: null, 'posted-copy': 'posted',
    });
    // Nor does a town written in another script, which the apps would show in it.
    expect(served({
      id: 'parcel', carrier: 'china-post', carrier_data: { original_carrier: 'china-post', active_tracking_carrier: 'an-post' }, tracking_events: [
        scan('sorted', 'unknown', '2026-11-10T08:00:00Z', 'China', universal),
        scan('sorted-copy', 'china-post', '2026-11-10T08:00:00Z', '广州'),
        scan('left', 'unknown', '2026-11-11T08:00:00Z', 'China', universal),
        scan('left-copy', 'china-post', '2026-11-11T08:00:00Z', 'Guangzhou'),
      ],
    })).toEqual({ 'left-copy': null, left: 'left-copy', sorted: null, 'sorted-copy': 'sorted' });
  });

  it('serves a scan that only registers the parcel under the earlier carrier\'s posting at its office, unless one tells the other\'s words', () => {
    const scan = (id: string, source: string, occurredAt: string, stage: string, location: string | null, description: string) => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const served = (...tracking_events: Record<string, unknown>[]) => Object.fromEntries((withEventPlaces({
      id: 'parcel', carrier: 'poczta-polska', carrier_data: { original_carrier: 'poczta-polska', active_tracking_carrier: 'bpost' }, tracking_events,
    }) as { tracking_events: Record<string, unknown>[] }).tracking_events.map(({ id, relay_of }) => [id, relay_of ?? null]));
    // bpost's notice that it has the data, at the minute of the posting, names the country: the posting goes on top.
    const notice = scan('notice', 'bpost', '2026-10-23T08:12:00Z', 'registered', 'Example Country', 'Fixture data received');
    expect(served(notice, scan('posted', 'poczta-polska', '2026-10-23T08:12:27Z', 'accepted', 'Example Office', 'Fixture posted at the office')))
      .toEqual({ notice: 'posted', posted: null });
    // Not a posting that says nowhere.
    expect(served(notice, scan('posted', 'poczta-polska', '2026-10-23T08:12:27Z', 'accepted', null, 'Fixture posted at the office')))
      .toEqual({ notice: null, posted: 'notice' });
    // Nor a consolidator's copy of the notice, its words holding the notice's, or held by them.
    expect(served(notice, scan('copy', 'poczta-polska', '2026-10-23T08:12:27Z', 'in_transit', 'Example Hub', 'Fixture data received by bpost')))
      .toEqual({ notice: null, copy: 'notice' });
    expect(served(notice, scan('copy', 'poczta-polska', '2026-10-23T08:12:27Z', 'accepted', 'Example Hub', 'Fixture data')))
      .toEqual({ notice: null, copy: 'notice' });
    // Nor a row no further on.
    expect(served(notice, scan('label', 'poczta-polska', '2026-10-23T08:12:27Z', 'registered', 'Example Office', 'Fixture label printed')))
      .toEqual({ notice: null, label: 'notice' });
    // Beside the next carrier's acceptance, the earlier carrier's row in transit is on top: the stage wins.
    expect(served(scan('taken', 'bpost', '2026-10-23T08:12:00Z', 'accepted', 'Example Country', 'Fixture taken over'),
      scan('left', 'poczta-polska', '2026-10-23T08:12:27Z', 'in_transit', 'Example Office', 'Fixture left the office')))
      .toEqual({ taken: 'left', left: null });
  });

  it('serves the next carrier\'s row in transit under the earlier carrier\'s posting at its office when that is the first step', () => {
    const scan = (id: string, source: string, occurredAt: string, stage: string, location: string | null, description: string) => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const served = (...tracking_events: Record<string, unknown>[]) => Object.fromEntries((withEventPlaces({
      id: 'parcel', carrier: 'poczta-polska', carrier_data: { original_carrier: 'poczta-polska', active_tracking_carrier: 'dhl' }, tracking_events,
    }) as { tracking_events: Record<string, unknown>[] }).tracking_events.map(({ id, relay_of }) => [id, relay_of ?? null]));
    // DHL tells Poczta Polska's posting as an arrival at its origin centre, naming the country: the posting goes on top,
    // a label printed before it or not.
    const arrived = scan('arrived', 'dhl', '2026-10-23T08:17:00Z', 'in_transit', 'Example Country', 'Fixture arrived at the origin centre');
    const posted = (location: string | null = 'Example Office', description = 'Fixture posted at the office', stage = 'accepted') =>
      scan('posted', 'poczta-polska', '2026-10-23T08:17:29Z', stage, location, description);
    expect(served(arrived, posted())).toEqual({ arrived: 'posted', posted: null });
    expect(served(scan('label', 'poczta-polska', '2026-10-22T16:00:00Z', 'registered', 'Example Office', 'Fixture label printed'), arrived, posted()))
      .toEqual({ label: null, arrived: 'posted', posted: null });
    // Not after an earlier step on the way: a collection after the posting the day before.
    expect(served(scan('sorted', 'poczta-polska', '2026-10-22T16:00:00Z', 'in_transit', 'Example Hub', 'Fixture sorted'), arrived, posted()))
      .toEqual({ sorted: null, arrived: null, posted: 'arrived' });
    // Nor a posting that says nowhere, nor a row of the earlier carrier's in transit.
    expect(served(arrived, posted(null))).toEqual({ arrived: null, posted: 'arrived' });
    expect(served(arrived, posted('Example Office', 'Fixture left the office', 'in_transit'))).toEqual({ arrived: null, posted: 'arrived' });
    // Nor beside a row past transit.
    expect(served(scan('arrived', 'dhl', '2026-10-23T08:17:00Z', 'customs', 'Example Country', 'Fixture at customs'), posted()))
      .toEqual({ arrived: null, posted: 'arrived' });
    // Nor one row's words holding the other's.
    expect(served(arrived, posted('Example Office', 'Fixture arrived'))).toEqual({ arrived: null, posted: 'arrived' });
    expect(served(arrived, posted('Example Office', 'Fixture arrived at the origin centre of the post'))).toEqual({ arrived: null, posted: 'arrived' });
  });

  it('serves a relay row in the words of the row it goes under, spelt otherwise, in that row\'s spelling', () => {
    const scan = (id: string, source: string, occurredAt: string, location: string | null, description: string, stage = 'in_transit') => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'four-px', carrier_data: { original_carrier: 'four-px', active_tracking_carrier: 'speedx' },
      tracking_events: [
        // 4PX tells SpeedX's scan at its second, with the ZIP code: no more of the place, so SpeedX's row stays on top.
        scan('facility', 'speedx', '2026-11-07T20:01:49+00:00', 'Carteret, NJ', 'Processing at Designated Facility'),
        scan('facility-copy', 'four-px', '2026-11-07T20:01:49+00:00', 'Carteret,NJ, 7008', 'Processing at designated facility'),
        // A copy that names more of the place, in the same stage and words, goes on top.
        scan('hub', 'speedx', '2026-11-08T08:33:44+00:00', 'Newark', 'In transit to destination facility'),
        scan('hub-copy', 'four-px', '2026-11-08T08:33:44+00:00', 'Newark Airport', 'In transit to destination facility.'),
        // In another stage it does not.
        scan('out', 'speedx', '2026-11-09T07:10:05+00:00', 'Newark', 'Out for delivery', 'out_for_delivery'),
        scan('out-copy', 'four-px', '2026-11-09T07:10:05+00:00', 'Newark Airport', 'Out for delivery', 'in_transit'),
        // Other words keep their own.
        scan('sorted', 'speedx', '2026-11-09T09:00:12+00:00', 'Newark', 'Sorted'),
        scan('sorted-copy', 'four-px', '2026-11-09T09:00:12+00:00', 'Newark', 'Parcel sorted at hub'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, description, location }) => [id, relay_of, description, location])).toEqual([
      ['facility', undefined, 'Processing at Designated Facility', 'Carteret, NJ'],
      ['facility-copy', 'facility', 'Processing at Designated Facility', 'Carteret,NJ, 7008'],
      ['hub', 'hub-copy', 'In transit to destination facility.', 'Newark'],
      ['hub-copy', undefined, 'In transit to destination facility.', 'Newark Airport'],
      ['out', undefined, 'Out for delivery', 'Newark'],
      ['out-copy', 'out', 'Out for delivery', 'Newark Airport'],
      ['sorted', undefined, 'Sorted', 'Newark'],
      ['sorted-copy', 'sorted', 'Parcel sorted at hub', 'Newark'],
    ]);
    // The rows stay as stored, in the account's export too.
    expect(row.tracking_events[1].description).toBe('Processing at designated facility');
    expect((withoutEventSources(row) as { tracking_events: Record<string, unknown>[] }).tracking_events[1].description)
      .toBe('Processing at designated facility');
  });

  it('serves an earlier carrier\'s copy in words that read as a stage neither row is in, in the words of the scan it tells, but a problem\'s', () => {
    const scan = (id: string, source: string, occurredAt: string, location: string | null, description: string, stage = 'in_transit') => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'topyou', carrier_data: { original_carrier: 'topyou', active_tracking_carrier: 'gofo-it' },
      tracking_events: [
        // TopYou tells GOFO's transfer centre in a code it means as in transit, worded as out for delivery.
        scan('transfer', 'gofo-it', '2026-10-29T10:30:17+00:00', 'Milano', 'Registrato presso il centro di trasferimento'),
        scan('transfer-copy', 'topyou', '2026-10-29T10:30:17+00:00', null, 'Shipment is out for delivery'),
        // On top, as it alone names the place, it is served in the carrier's words too.
        scan('left', 'gofo-it', '2026-10-30T16:25:17+00:00', null, 'Il pacco ha lasciato il centro di smistamento'),
        scan('left-copy', 'topyou', '2026-10-30T16:25:17+00:00', 'Milano', 'Shipment is out for delivery'),
        // Words in the copy's stage, or in the scan's, keep their own ("Customs clearance" below), unless they say only
        // that the parcel is on its way; the hand-over's row in transit is on top, and the
        // acceptance under it, in another language a stage before, is served in its words: the step shows once.
        scan('sorted', 'gofo-it', '2026-10-31T06:49:14+00:00', 'Milano', 'Registrato presso il centro di smistamento'),
        scan('sorted-copy', 'topyou', '2026-10-31T06:49:00+00:00', null, 'In transit'),
        scan('handed', 'gofo-it', '2026-11-01T08:00:12+00:00', 'Milano', 'Presa in carico da GOFO', 'accepted'),
        scan('handed-copy', 'topyou', '2026-11-01T08:00:12+00:00', null, 'Parcel handed to GOFO'),
        scan('cleared', 'gofo-it', '2026-11-02T09:10:11+00:00', 'Milano', 'Arrivato al centro'),
        scan('cleared-copy', 'topyou', '2026-11-02T09:10:11+00:00', null, 'Customs clearance', 'customs'),
        // On top, as it alone tells a problem, it keeps the problem's words.
        scan('missed', 'gofo-it', '2026-11-03T16:25:17+00:00', 'Milano', 'Arrivato al centro'),
        scan('missed-copy', 'topyou', '2026-11-03T16:25:17+00:00', null, 'Delivery failed, recipient not available', 'exception'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, description }) => [id, relay_of, description])).toEqual([
      ['transfer', undefined, 'Registrato presso il centro di trasferimento'],
      ['transfer-copy', 'transfer', 'Registrato presso il centro di trasferimento'],
      ['left', 'left-copy', 'Il pacco ha lasciato il centro di smistamento'],
      ['left-copy', undefined, 'Il pacco ha lasciato il centro di smistamento'],
      ['sorted', undefined, 'Registrato presso il centro di smistamento'],
      ['sorted-copy', 'sorted', 'Registrato presso il centro di smistamento'],
      ['handed', 'handed-copy', 'Parcel handed to GOFO'],
      ['handed-copy', undefined, 'Parcel handed to GOFO'],
      ['cleared', undefined, 'Arrivato al centro'],
      ['cleared-copy', 'cleared', 'Customs clearance'],
      ['missed', 'missed-copy', 'Arrivato al centro'],
      ['missed-copy', undefined, 'Delivery failed, recipient not available'],
    ]);
    // The rows stay as stored, in the account's export too.
    expect(row.tracking_events[1].description).toBe('Shipment is out for delivery');
    expect((withoutEventSources(row) as { tracking_events: Record<string, unknown>[] }).tracking_events[1].description)
      .toBe('Shipment is out for delivery');
  });

  it('keeps the words of a problem\'s copy that sends the recipient to a message the scan doesn\'t name', () => {
    const scan = (id: string, source: string, occurredAt: string, description: string, stage: string) => ({
      ...event(id, null, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const form = 'Delivery failed, type: Incorrect address. Please check GOFO emails for a form to update recipient details.';
    const email = 'Your package has been back to the sorting center, type: Incorrect address. Please check the email sent by GOFO and '
      + 'complete the information update form as soon as possible.';
    const served = (withEventPlaces({
      id: 'parcel', carrier: 'topyou', carrier_data: { original_carrier: 'topyou', active_tracking_carrier: 'gofo-it' },
      tracking_events: [
        scan('back', 'gofo-it', '2026-11-05T12:20:41+00:00', 'Il Suo pacco è stato riportato al centro di smistamento, tipo: Indirizzo errato', 'exception'),
        scan('back-copy', 'topyou', '2026-11-05T12:20:41+00:00', email, 'exception'),
        // A template words both rows of this one, and says nothing of the form.
        scan('failed', 'gofo-it', '2026-11-04T16:25:17+00:00', 'Consegna fallita, tipo: Indirizzo errato', 'failed_attempt'),
        scan('failed-copy', 'topyou', '2026-11-04T16:25:17+00:00', form, 'failed_attempt'),
        // Nothing asked: one step, once.
        scan('absent', 'gofo-it', '2026-11-03T16:25:18+00:00', 'Consegna fallita, tipo: Altro', 'failed_attempt'),
        scan('absent-copy', 'topyou', '2026-11-03T16:25:18+00:00', 'Your parcel could not be handed over. We will arrange delivery again ASAP.', 'failed_attempt'),
        // Told in Chinese, it is served in its copy's English, the form included.
        scan('chinese', 'gofo-it', '2026-11-02T16:25:19+00:00', '派送失败，地址错误', 'failed_attempt'),
        scan('chinese-copy', 'topyou', '2026-11-02T16:25:19+00:00', form, 'failed_attempt'),
      ],
    }) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, description, template }) => [id, relay_of, description, (template as { id: string } | undefined)?.id])).toEqual([
      ['back', undefined, 'Il Suo pacco è stato riportato al centro di smistamento, tipo: Indirizzo errato', undefined],
      ['back-copy', 'back', email, undefined],
      ['failed', undefined, 'Consegna fallita, tipo: Indirizzo errato', 'wrong_address'],
      ['failed-copy', 'failed', form, undefined],
      ['absent', undefined, 'Consegna fallita, tipo: Altro', undefined],
      ['absent-copy', 'absent', 'Consegna fallita, tipo: Altro', undefined],
      ['chinese', undefined, form, undefined],
      ['chinese-copy', 'chinese', form, undefined],
    ]);
  });

  it('serves a copy that says only "in transit" in its scan\'s words, and leaves one that alone says how near the parcel is its own', () => {
    const scan = (id: string, source: string, occurredAt: string, description: string, stage = 'in_transit') => ({
      ...event(id, null, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const arrived = 'The shipment arrived in the region of recipient and will be transported to the delivery base in the next step.';
    const sorted = 'Die Sendung wurde im Briefzentrum bearbeitet.';
    const row = {
      id: 'parcel', carrier: 'huahan', carrier_data: { original_carrier: 'huahan', active_tracking_carrier: 'dhl' },
      tracking_events: [
        // Nothing but that it moves, in the scan's language and at a minute's first second.
        scan('depot', 'dhl', '2026-12-10T08:00:00+00:00', 'Shipment has arrived at the depot in Example Town'),
        scan('depot-copy', 'huahan', '2026-12-10T08:00:00+00:00', 'In Transit'),
        // A number or a place in its words is more than that.
        scan('road', 'dhl', '2026-12-11T08:00:00+00:00', 'Shipment is on the road'),
        scan('road-copy', 'huahan', '2026-12-11T08:00:00+00:00', 'Shipment in transit, 197 km to go'),
        // DHL says it sorted the parcel, the copy at its second that this was in the recipient's region.
        scan('sorted', 'dhl', '2026-12-12T09:14:27+00:00', sorted),
        scan('sorted-copy', 'huahan', '2026-12-12T09:14:27+00:00', arrived),
        // Beside a scan that tells an arrival too, the copy is that scan again.
        scan('near', 'dhl', '2026-12-13T09:14:27+00:00', 'Die Sendung ist in der Region des Empfängers angekommen'),
        scan('near-copy', 'huahan', '2026-12-13T09:14:27+00:00', arrived),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, description }) => [id, relay_of, description])).toEqual([
      ['depot', undefined, 'Shipment has arrived at the depot in Example Town'],
      ['depot-copy', 'depot', 'Shipment has arrived at the depot in Example Town'],
      ['road', undefined, 'Shipment is on the road'],
      ['road-copy', 'road', 'Shipment in transit, 197 km to go'],
      ['sorted', undefined, sorted],
      ['sorted-copy', 'sorted', arrived],
      ['near', undefined, 'Die Sendung ist in der Region des Empfängers angekommen'],
      ['near-copy', 'near', 'Die Sendung ist in der Region des Empfängers angekommen'],
    ]);
  });

  it('serves an earlier carrier\'s copy telling a scan\'s stage within its minute in words that share none in the scan\'s words', () => {
    const scan = (id: string, source: string, occurredAt: string, description: string, stage = 'in_transit', extra: Record<string, unknown> = {}) => ({
      ...event(id, 'Lyon', occurredAt), stage, description, provider_event_id: `${source}:${id}`, ...extra,
    });
    const row = {
      id: 'parcel', carrier: 'topyou', carrier_data: { original_carrier: 'topyou', active_tracking_carrier: 'gofo-fr' },
      tracking_events: [
        // TopYou tells GOFO France's French scans in English, at their second: the apps show the scan once.
        scan('left', 'gofo-fr', '2026-10-31T08:30:50+00:00', "Colis en cours d'acheminement"),
        scan('left-copy', 'topyou', '2026-10-31T08:30:50+00:00', 'The package left sorting center'),
        scan('delivered', 'gofo-fr', '2026-11-02T10:15:09+00:00', 'Livré', 'delivered'),
        scan('delivered-copy', 'topyou', '2026-11-02T10:15:09+00:00', 'Delivered by hand to recipient', 'delivered'),
        // A copy sharing a word may say more: it keeps its line.
        scan('out', 'gofo-fr', '2026-11-01T20:25:28+00:00', 'Out for delivery', 'out_for_delivery'),
        scan('out-copy', 'topyou', '2026-11-01T20:25:28+00:00', 'The driver is out for delivery', 'out_for_delivery'),
        // Within the minute, on a minute's first second too, it is the scan in the copy's language.
        scan('sorted', 'gofo-fr', '2026-10-30T17:51:05+00:00', 'Colis trié'),
        scan('sorted-copy', 'topyou', '2026-10-30T17:51:06+00:00', 'Arrived at the hub'),
        scan('hub', 'gofo-fr', '2026-10-29T09:12:00+00:00', 'Arrivé au centre'),
        scan('hub-copy', 'topyou', '2026-10-29T09:12:00+00:00', 'Parcel scanned'),
        scan('bagged', 'gofo-fr', '2026-10-29T07:40:37+00:00', 'Colis mis en sac'),
        scan('bagged-copy', 'topyou', '2026-10-29T07:40:00+00:00', 'Parcel bagged'),
        // Dated by its day, or hours away on another clock, it may be a scan of its own.
        scan('day', 'gofo-fr', '2026-10-28T09:12:07+00:00', 'Pris en charge'),
        scan('day-copy', 'topyou', '2026-10-28T09:12:07+00:00', 'Parcel scanned', 'in_transit', { time: '2026-10-28' }),
        scan('posted', 'gofo-fr', '2026-10-27T10:20:30+00:00', 'Déposé'),
        { ...scan('posted-copy', 'topyou', '2026-10-27T09:20:30+00:00', 'Shipment in transit'), location: null },
        // On top, as it alone names the place, the copy is served in the carrier's words too.
        { ...scan('arrived', 'gofo-fr', '2026-11-01T06:02:41+00:00', 'Arrivé au dépôt'), location: null },
        scan('arrived-copy', 'topyou', '2026-11-01T06:02:41+00:00', 'Parcel reached the depot'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, description }) => [id, relay_of, description])).toEqual([
      ['left', undefined, "Colis en cours d'acheminement"],
      ['left-copy', 'left', "Colis en cours d'acheminement"],
      ['delivered', undefined, 'Livré'],
      ['delivered-copy', 'delivered', 'Livré'],
      ['out', undefined, 'Out for delivery'],
      ['out-copy', 'out', 'The driver is out for delivery'],
      ['sorted', undefined, 'Colis trié'],
      ['sorted-copy', 'sorted', 'Colis trié'],
      ['hub', undefined, 'Arrivé au centre'],
      ['hub-copy', 'hub', 'Arrivé au centre'],
      ['bagged', undefined, 'Colis mis en sac'],
      ['bagged-copy', 'bagged', 'Colis mis en sac'],
      ['day', undefined, 'Pris en charge'],
      ['day-copy', 'day', 'Parcel scanned'],
      ['posted', undefined, 'Déposé'],
      ['posted-copy', 'posted', 'Shipment in transit'],
      ['arrived', 'arrived-copy', 'Arrivé au dépôt'],
      ['arrived-copy', undefined, 'Arrivé au dépôt'],
    ]);
    // The rows stay as stored, in the account's export too.
    expect(row.tracking_events[1].description).toBe('The package left sorting center');
    expect((withoutEventSources(row) as { tracking_events: Record<string, unknown>[] }).tracking_events[1].description)
      .toBe('The package left sorting center');
  });

  it('serves an earlier carrier\'s copy in another language in the words and template of its scan, unless from a place apart', () => {
    const scan = (id: string, source: string, occurredAt: string, description: string, stage = 'in_transit', location: string | null = null) => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'yunexpress', carrier_data: { original_carrier: 'yunexpress', active_tracking_carrier: 'j-and-t-de' },
      tracking_events: [
        // YunExpress tells J&T Germany's English scans in German at their second: one step for every reader, the
        // German one reading J&T's template in German rather than that line and J&T's English words under it.
        scan('hub', 'j-and-t-de', '2026-12-09T22:44:11+00:00',
          'The shipment arrives at the distribution center and is prepared for transport to the next destination.'),
        scan('hub-copy', 'yunexpress', '2026-12-09T22:44:11+00:00',
          'Die Sendung ist im Umschlagzentrum eingetroffen und wird für den Weitertransport vorbereitet'),
        scan('left', 'j-and-t-de', '2026-12-09T23:26:32+00:00', 'The shipment is dispatched from the transit center to the next destination'),
        scan('left-copy', 'yunexpress', '2026-12-09T23:26:32+00:00', 'Die Sendung wird vom Umschlagzentrum an den nächsten Bestimmungsort versandt'),
        // A stage apart, J&T's acceptance under the copy in transit tells the step once all the same, both rows in J&T's
        // words, which read in every language.
        scan('picked', 'j-and-t-de', '2026-12-09T17:11:54+00:00',
          'The shipment has been successfully picked up and is being prepared for transportation', 'accepted'),
        scan('picked-copy', 'yunexpress', '2026-12-09T17:11:54+00:00',
          'Die Sendung wurde heute beim Absender abgeholt und wird nun für den Transport vorbereitet'),
        // Plainly in two languages, it is the scan whatever word both use: a carrier's name, or one both languages have.
        scan('depot', 'j-and-t-de', '2026-12-10T05:12:40+00:00', 'The shipment was sorted at the J&T depot'),
        scan('depot-copy', 'yunexpress', '2026-12-10T05:12:40+00:00', 'Die Sendung wurde im J&T Depot sortiert'),
        // A country alone, its postcode's words aside, is the country of the other's town.
        scan('land', 'j-and-t-de', '2026-12-08T11:02:31+00:00', 'The shipment was sorted at the J&T depot', 'in_transit', 'Leipzig, DE'),
        scan('land-copy', 'yunexpress', '2026-12-08T11:02:00+00:00', 'Die Sendung wurde im J&T Depot sortiert', 'in_transit',
          'PLZ 04109 DE, Deutschland'),
        // From a place apart, it is a scan of its own.
        scan('far', 'j-and-t-de', '2026-12-08T09:30:21+00:00', 'The shipment is dispatched from the transit center to the next destination',
          'in_transit', 'Leipzig, DE'),
        scan('far-copy', 'yunexpress', '2026-12-08T09:30:00+00:00', 'Die Sendung wird vom Umschlagzentrum an den nächsten Bestimmungsort versandt',
          'in_transit', 'Hamburg, DE'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    const byId = Object.fromEntries(served.map((one) => [one.id, one]));
    expect(byId['hub']!.template).toEqual({ id: 'arrived_sorting_center', language: 'en' });
    expect(byId['hub-copy']).toMatchObject({ relay_of: 'hub', description: byId['hub']!.description, template: byId['hub']!.template });
    expect(byId['left']!.template).toEqual({ id: 'departed_facility', language: 'en' });
    expect(byId['left-copy']).toMatchObject({ relay_of: 'left', description: byId['left']!.description, template: byId['left']!.template });
    expect(byId['picked']).toMatchObject({ relay_of: 'picked-copy', template: { id: 'picked_up', language: 'en' } });
    expect(byId['picked-copy']).toMatchObject({ stage: 'in_transit', description: byId['picked']!.description,
      template: { id: 'picked_up', language: 'en' } });
    expect(byId['depot-copy']).toMatchObject({ relay_of: 'depot', description: 'The shipment was sorted at the J&T depot' });
    expect(byId['land-copy']).toMatchObject({ relay_of: 'land', description: 'The shipment was sorted at the J&T depot' });
    expect(byId['far-copy']).toMatchObject({ relay_of: 'far',
      description: 'Die Sendung wird vom Umschlagzentrum an den nächsten Bestimmungsort versandt' });
    expect(byId['far-copy']!.template).not.toEqual(byId['far']!.template);
  });

  it('reads a row stored before the carrier was known by its words alone, and by those every carrier means alike while none is known', () => {
    const early = (id: string, description: string, more: Record<string, unknown> = {}) => ({ id, stage: 'in_transit', description,
      provider_event_id: `unknown:${id}`, occurred_at: `2026-12-1${id}T09:00:00+00:00`, ...more });
    const templates = (carrier: string, event: Record<string, unknown>) => (withEventPlaces({ id: 'parcel', carrier, carrier_data: {},
      tracking_events: [event] }) as { tracking_events: Record<string, unknown>[] }).tracking_events[0]!.template;
    const words = early('1', 'Tu envío está en reparto.', { stage: 'out_for_delivery' });
    expect(templates('zeleris', words)).toEqual({ id: 'out_for_delivery', language: 'es' });
    // Not by its code, which may be another carrier's or a provider's.
    expect(templates('zeleris', { ...early('2', 'Una línea sin plantilla'), provider_code: '6' })).toBeUndefined();
    // While nobody knows the carrier, a wording that some carrier means another step by stays as written. Peek's own rows take none.
    expect(templates('unknown', words)).toEqual({ id: 'out_for_delivery', language: 'es' });
    expect(templates('unknown', { ...words, description: 'Out for delivery' })).toBeUndefined();
    expect(templates('zeleris', { ...words, provider_event_id: 'app:1' })).toBeUndefined();
  });

  it('serves a copy a stage before the scan it tells in another language in that scan\'s words, but customs or under a problem', () => {
    const scan = (id: string, source: string, occurredAt: string, description: string, stage = 'in_transit', location: string | null = null) => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'yunexpress', carrier_data: { original_carrier: 'yunexpress', active_tracking_carrier: 'dhl' },
      tracking_events: [
        // YunExpress tells DHL's loading onto the delivery van, which DHL calls out for delivery, in English as in transit.
        scan('van', 'dhl', '2026-12-10T07:59:07+00:00', 'Die Sendung wurde in das Zustellfahrzeug geladen', 'out_for_delivery'),
        scan('van-copy', 'yunexpress', '2026-12-10T07:59:07+00:00', 'Parcel loaded onto the delivery vehicle', 'in_transit', 'Hamburg, DE'),
        // A copy in customs says more than the scan in transit.
        scan('import', 'dhl', '2026-12-08T09:10:11+00:00', 'Die Sendung ist im Zielland angekommen', 'in_transit'),
        scan('import-copy', 'yunexpress', '2026-12-08T09:10:11+00:00', 'Import customs clearance started', 'customs'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    const byId = Object.fromEntries(served.map((one) => [one.id, one]));
    expect(byId['van-copy']).toMatchObject({ relay_of: 'van', stage: 'in_transit', description: 'Die Sendung wurde in das Zustellfahrzeug geladen' });
    expect(byId['van']).toMatchObject({ stage: 'out_for_delivery', description: 'Die Sendung wurde in das Zustellfahrzeug geladen' });
    expect([byId['import'], byId['import-copy']].map((one) => one!.description))
      .toEqual(['Die Sendung ist im Zielland angekommen', 'Import customs clearance started']);
  });

  it('serves an earlier carrier\'s copy in transit of the new carrier\'s acceptance at its second and place on top, in the new carrier\'s words', () => {
    const scan = (id: string, source: string, occurredAt: string, location: string | null, description: string, stage = 'in_transit') => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'yunexpress', carrier_data: { original_carrier: 'yunexpress', active_tracking_carrier: 'gofo-fr' },
      tracking_events: [
        scan('flown', 'yunexpress', '2026-11-10T13:55:05+00:00', null, 'Arrived at destination airport'),
        scan('handed', 'yunexpress', '2026-11-10T14:24:05+00:00', null, 'Handed over to the last-mile carrier'),
        // YunExpress tells GOFO France's acceptance at its sorting centre as an arrival there, at its second and place.
        scan('accepted', 'gofo-fr', '2026-11-19T09:53:45+00:00', 'Lyon', 'Colis pris en charge au centre de tri', 'accepted'),
        scan('accepted-copy', 'yunexpress', '2026-11-19T09:53:45+00:00', 'Lyon', 'Arrived at the sorting centre'),
        // Naming no place, or on a minute's first second, the copy is on top all the same, in its own words: the stage
        // wins. GOFO's acceptance under it, in another language a stage before, is served in those words too.
        scan('taken', 'gofo-fr', '2026-11-20T08:10:12+00:00', 'Lyon', 'Colis pris en charge', 'accepted'),
        scan('taken-copy', 'yunexpress', '2026-11-20T08:10:12+00:00', null, 'Arrived at the sorting centre'),
        scan('kept', 'gofo-fr', '2026-11-21T08:10:00+00:00', 'Lyon', 'Colis reçu au dépôt', 'accepted'),
        scan('kept-copy', 'yunexpress', '2026-11-21T08:10:00+00:00', 'Lyon', 'Arrived at the sorting centre'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, description }) => [id, relay_of, description])).toEqual([
      ['flown', undefined, 'Arrived at destination airport'],
      ['handed', undefined, 'Handed over to the last-mile carrier'],
      ['accepted', 'accepted-copy', 'Colis pris en charge au centre de tri'],
      ['accepted-copy', undefined, 'Colis pris en charge au centre de tri'],
      ['taken', 'taken-copy', 'Arrived at the sorting centre'],
      ['taken-copy', undefined, 'Arrived at the sorting centre'],
      ['kept', 'kept-copy', 'Arrived at the sorting centre'],
      ['kept-copy', undefined, 'Arrived at the sorting centre'],
    ]);
    // The apps' headline: the hand-over, in transit, not the scan before it.
    const parcelEvents: TrackingEvent[] = served.filter((event) => ['flown', 'handed', 'accepted', 'accepted-copy'].includes(String(event.id)))
      .map((event) => ({
        id: String(event.id), parcelId: 'parcel', stage: event.stage as Stage, description: String(event.description),
        occurredAt: String(event.occurred_at), ...(typeof event.relay_of === 'string' ? { relayOf: event.relay_of } : {}),
      }));
    expect(currentEvent(parcelEvents)).toMatchObject({ id: 'accepted-copy', stage: 'in_transit' });
    // The rows stay as stored.
    expect(row.tracking_events[3].description).toBe('Arrived at the sorting centre');
  });

  it('heads a hand-over with the earlier carrier\'s row in transit, placed or not, so the apps\' headline does not step back', () => {
    const scan = (id: string, source: string, occurredAt: string, location: string | null, description: string, stage = 'in_transit') => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const headline = (accepted: Record<string, unknown>, copy: Record<string, unknown>) => {
      const served = (withEventPlaces({
        id: 'parcel', carrier: 'yanwen', carrier_data: { original_carrier: 'yanwen', active_tracking_carrier: 'postnl' },
        tracking_events: [scan('departed', 'yanwen', '2026-11-10T08:00:00+00:00', 'Example Hub', 'Departed from the sorting centre'), accepted, copy],
      }) as { tracking_events: Record<string, unknown>[] }).tracking_events;
      const events: TrackingEvent[] = served.map((event) => ({
        id: String(event.id), parcelId: 'parcel', stage: event.stage as Stage, description: String(event.description),
        occurredAt: String(event.occurred_at), ...(typeof event.relay_of === 'string' ? { relayOf: event.relay_of } : {}),
      }));
      return { heads: Object.fromEntries(served.map(({ id, relay_of }) => [id, relay_of ?? null])), current: currentEvent(events) };
    };
    // Yanwen tells PostNL's acceptance as a scan in transit at its second: whichever row names no place, the row in
    // transit is on top, and the headline is the hand-over, not Yanwen's departure two days before.
    for (const [acceptedAt, copyAt] of [['Example Depot', null], [null, 'Example Depot'], [null, null]]) {
      const { heads, current } = headline(scan('accepted', 'postnl', '2026-11-12T17:05:17+00:00', acceptedAt, 'Zending ontvangen', 'accepted'),
        scan('accepted-copy', 'yanwen', '2026-11-12T17:05:17+00:00', copyAt, 'Arrived at the delivery partner'));
      expect(heads).toEqual({ departed: null, accepted: 'accepted-copy', 'accepted-copy': null });
      expect(current).toMatchObject({ id: 'accepted-copy', stage: 'in_transit', occurredAt: '2026-11-12T17:05:17+00:00' });
    }
    // So for the copy cut to the minute, and beside the next carrier's notice that it has the parcel's data.
    expect(headline(scan('accepted', 'postnl', '2026-11-12T17:05:17+00:00', 'Example Depot', 'Zending ontvangen', 'accepted'),
      scan('accepted-copy', 'yanwen', '2026-11-12T17:05:00+00:00', 'Example Depot', 'Arrived at the delivery partner')).current)
      .toMatchObject({ id: 'accepted-copy', stage: 'in_transit' });
    expect(headline(scan('accepted', 'postnl', '2026-11-12T17:05:17+00:00', null, 'Zending aangemeld', 'registered'),
      scan('accepted-copy', 'yanwen', '2026-11-12T17:05:17+00:00', null, 'Arrived at the delivery partner')).current)
      .toMatchObject({ id: 'accepted-copy', stage: 'in_transit' });
  });

  it('serves the next carrier\'s acceptance after another carrier\'s scan in transit in transit, so the headline is the hand-over', () => {
    const scan = (id: string, source: string, occurredAt: string, stage = 'in_transit', extra: Record<string, unknown> = {}) => ({
      ...event(id, null, occurredAt), stage, description: `Fixture ${id}`, provider_event_id: `${source}:${id}`, ...extra,
    });
    const serve = (rows: Record<string, unknown>[], data: Record<string, unknown> = {}) => {
      const served = (withEventPlaces({
        id: 'parcel', carrier: 'packeta', carrier_data: { original_carrier: 'packeta', active_tracking_carrier: 'hermes-de', ...data },
        tracking_events: rows,
      }) as { tracking_events: Record<string, unknown>[] }).tracking_events;
      const events: TrackingEvent[] = served.map((event) => ({
        id: String(event.id), parcelId: 'parcel', stage: event.stage as Stage, description: String(event.description),
        occurredAt: String(event.occurred_at), ...(typeof event.relay_of === 'string' ? { relayOf: event.relay_of } : {}),
      }));
      return { stages: Object.fromEntries(served.map(({ id, stage }) => [id, stage])), current: currentEvent(events)?.id };
    };
    const announced = scan('announced', 'hermes-de', '2026-12-02T21:27:09Z', 'registered');
    const depot = scan('depot', 'packeta', '2026-12-04T00:35:58Z');
    const taken = scan('taken', 'hermes-de', '2026-12-04T12:14:58Z', 'accepted');
    // Hermes takes over the parcel Packeta carried: the hand-over on the way, the headline until Hermes scans again.
    expect(serve([scan('posted', 'packeta', '2026-12-02T21:26:29Z', 'accepted'), announced, depot, taken])).toEqual({
      stages: { posted: 'accepted', announced: 'registered', depot: 'in_transit', taken: 'in_transit' }, current: 'taken',
    });
    expect(serve([depot, taken, scan('round', 'hermes-de', '2026-12-05T10:20:29Z', 'out_for_delivery')]).stages.taken).toBe('in_transit');
    // So after a universal provider's row on the way, which tells a leg Hermes does not.
    expect(serve([announced, scan('told', 'unknown', '2026-12-04T00:35:58Z', 'in_transit', { universal_provider: 'Ordertracker' }), taken]))
      .toEqual({ stages: { announced: 'registered', told: 'in_transit', taken: 'in_transit' }, current: 'taken' });
    // Its copy of Hermes's own scan, which it reads on the way, is left out, and comes before nothing.
    const copy = scan('copy', 'unknown', '2026-12-04T12:14:00Z', 'in_transit', { universal_provider: 'Ordertracker', description: 'Fixture taken' });
    expect(serve([announced, copy, taken], { routing: { confirmed_carrier: 'hermes-de' } }))
      .toEqual({ stages: { announced: 'registered', taken: 'accepted' }, current: 'taken' });
    // Not after customs, whose stage the parcel keeps, nor after Hermes's own scan on the way: that acceptance only
    // tells again what came before.
    expect(serve([scan('customs', 'packeta', '2026-12-04T00:35:58Z', 'customs'), taken])).toEqual({
      stages: { customs: 'customs', taken: 'accepted' }, current: 'customs',
    });
    expect(serve([depot, scan('own', 'hermes-de', '2026-12-04T08:00:00Z'), taken])).toEqual({
      stages: { depot: 'in_transit', own: 'in_transit', taken: 'accepted' }, current: 'own',
    });
  });

  it('serves an earlier carrier\'s copy telling a scan\'s second and stage in no word beyond the scan\'s words and place in the scan\'s words', () => {
    const scan = (id: string, source: string, occurredAt: string, location: string | null, description: string, stage = 'in_transit') => ({
      ...event(id, location, occurredAt), stage, description, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'four-px', carrier_data: { original_carrier: 'four-px', active_tracking_carrier: 'imile' },
      tracking_events: [
        // 4PX tells iMile's scans cut short, at their second: the apps show the scan once.
        scan('arrived', 'imile', '2026-11-03T03:17:59+00:00', 'Varese Hub', 'Your order has arrived at Varese Hub'),
        scan('arrived-copy', 'four-px', '2026-11-03T03:17:59+00:00', 'Varese Hub', '【varese hub】arrived.'),
        scan('received', 'imile', '2026-11-02T14:55:33+00:00', 'Varese Hub', 'Your order has been received.'),
        scan('received-copy', 'four-px', '2026-11-02T14:55:33+00:00', 'Varese Hub', '【varese hub】received.'),
        // A copy that adds a word, the station it is shipped to, keeps its line.
        scan('shipped', 'imile', '2026-11-03T03:32:34+00:00', 'Varese Hub', 'Your order has been shipped from Varese Hub'),
        scan('shipped-copy', 'four-px', '2026-11-03T03:32:34+00:00', 'Varese Hub', '【varese hub】parcel shipped to【station 01】.'),
        // In the scan's very words, it keeps the upper row's spelling.
        scan('sorted', 'imile', '2026-11-04T08:10:11+00:00', 'Varese Hub', 'SORTED AT HUB'),
        scan('sorted-copy', 'four-px', '2026-11-04T08:10:11+00:00', null, 'Sorted at hub'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, description }) => [id, relay_of, description])).toEqual([
      ['arrived', undefined, 'Your order has arrived at Varese Hub'],
      ['arrived-copy', 'arrived', 'Your order has arrived at Varese Hub'],
      ['received', undefined, 'Your order has been received.'],
      ['received-copy', 'received', 'Your order has been received.'],
      ['shipped', undefined, 'Your order has been shipped from Varese Hub'],
      ['shipped-copy', 'shipped', '【varese hub】parcel shipped to【station 01】.'],
      ['sorted', undefined, 'SORTED AT HUB'],
      ['sorted-copy', 'sorted', 'SORTED AT HUB'],
    ]);
    // The rows stay as stored, in the account's export too.
    expect(row.tracking_events[1].description).toBe('【varese hub】arrived.');
    expect((withoutEventSources(row) as { tracking_events: Record<string, unknown>[] }).tracking_events[1].description)
      .toBe('【varese hub】arrived.');
  });

  it('keeps a copy on another clock under the scan it tells', () => {
    const scan = (id: string, source: string, stage: string, occurredAt: string, location: string | null = null) => ({
      ...event(id, location, occurredAt), stage, description: `Fixture ${stage}`, provider_event_id: `${source}:${id}`,
    });
    // WanB Express tells J&T Australia's failed delivery two hours early, placed; J&T's own rows name no place.
    const row = {
      id: 'parcel', carrier: 'wanbexpress', carrier_data: { original_carrier: 'wanbexpress', active_tracking_carrier: 'j-and-t-au' },
      tracking_events: [
        scan('round', 'j-and-t-au', 'out_for_delivery', '2026-11-18T19:39:32Z'),
        scan('missed-early', 'wanbexpress', 'failed_attempt', '2026-11-18T18:12:28Z', 'VIC, AU'),
        scan('missed', 'j-and-t-au', 'failed_attempt', '2026-11-18T20:12:28Z'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    // The failed delivery is dated by J&T's row, and stays the parcel's current step.
    expect(served.find((item) => item.id === 'missed-early')?.relay_of).toBe('missed');
    expect(served.find((item) => item.id === 'missed')?.relay_of).toBeUndefined();
    expect(currentEvent(served.map((item) => ({ id: String(item.id), stage: item.stage as Stage, occurredAt: String(item.occurred_at),
      relayOf: item.relay_of as string | undefined, description: String(item.description) })) as TrackingEvent[])?.id).toBe('missed');
  });

  it('serves a carrier\'s repeats of one scan under the newest of them', () => {
    const scan = (id: string, occurredAt: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, occurredAt), stage: 'failed_attempt', description: 'Address details incorrect',
      provider_event_id: `j-and-t-au:${id}`, ...extra,
    });
    const row = {
      id: 'parcel', carrier: 'j-and-t-au', tracking_events: [
        // Told three times in three minutes: one step.
        scan('first', '2026-10-26T12:29:09Z'), scan('again', '2026-10-26T12:29:33Z'), scan('last', '2026-10-26T12:32:44Z'),
        // A failed delivery told again more than an hour after the first: another attempt.
        scan('later', '2026-10-26T13:35:00Z'),
        // Elsewhere, in another stage, from a provider, or after another scan: steps of their own.
        scan('elsewhere', '2026-10-26T13:36:00Z', { location: 'Other Town' }),
        scan('held', '2026-10-26T13:37:00Z', { location: 'Other Town', stage: 'exception' }),
        scan('copy', '2026-10-26T13:38:00Z', { location: 'Other Town', stage: 'exception', universal_provider: '17TRACK' }),
        scan('back', '2026-10-26T13:39:00Z', { location: 'Other Town' }),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of }) => [id, relay_of])).toEqual([
      ['first', 'last'], ['again', 'last'], ['last', undefined], ['later', undefined],
      ['elsewhere', undefined], ['held', undefined], ['copy', undefined], ['back', undefined],
    ]);
    // A run within its hour says nothing of how long the parcel sat.
    expect(served.filter((item) => item.first_of_run)).toEqual([]);
  });

  it('serves a carrier\'s very same update told again while the parcel sits under the newest, which names the first', () => {
    // Synthetic rows: a carrier tells one in-transit update over days, in the same words and place, then moves the
    // parcel between places it names in the same words, and goes out for delivery on two days.
    const scan = (id: string, occurredAt: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, occurredAt), stage: 'in_transit', description: 'In transit', location: 'SAMPLE HUB',
      provider_event_id: `correos:${id}`, ...extra,
    });
    const row = {
      id: 'parcel', carrier: 'correos', tracking_events: [
        scan('sits', '2026-12-01T09:00:00Z'), scan('sits-2', '2026-12-02T09:00:00Z'), scan('sits-3', '2026-12-03T09:10:00Z'),
        // The same words at another named place: it moved.
        scan('moved', '2026-12-04T09:00:00Z', { location: 'OTHER HUB' }),
        // Another update comes between: the same words told after it are news.
        scan('sorted', '2026-12-04T15:00:00Z', { description: 'Sorted', location: 'OTHER HUB' }),
        scan('again', '2026-12-05T09:00:00Z', { location: 'OTHER HUB' }),
        // Out for delivery on two days in the same words: two rounds.
        scan('round', '2026-12-06T07:00:00Z', { stage: 'out_for_delivery', description: 'Out for delivery' }),
        scan('round-2', '2026-12-07T07:00:00Z', { stage: 'out_for_delivery', description: 'Out for delivery' }),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, relay_of, first_of_run }) => [id, [relay_of ?? null, first_of_run ?? null]]))).toEqual({
      sits: ['sits-3', null], 'sits-2': ['sits-3', null], 'sits-3': [null, 'sits'], moved: [null, null], sorted: [null, null],
      again: [null, null], round: [null, null], 'round-2': [null, null],
    });
  });

  it('serves a carrier\'s repeat under its scan that took a provider\'s row over', () => {
    // Synthetic USPS rows: 17TRACK's copy of an arrival, which USPS's answer took over (held), and USPS's own row of
    // that arrival two minutes later, both in the same words and place.
    const arrival = { stage: 'in_transit', description: 'Arrived at USPS Regional Facility', location: 'SAMPLE TOWN, ST' };
    const row = {
      id: 'parcel', carrier: 'usps',
      carrier_data: { routing: { confirmed_carrier: 'usps' }, direct_history: {
        from: '2026-11-20T10:00:00Z', to: '2026-11-20T14:00:00Z', held: ['unknown:taken'] } },
      tracking_events: [
        { ...event('taken', null, '2026-11-20T13:21:00Z'), ...arrival, provider_event_id: 'unknown:taken' },
        { ...event('own', null, '2026-11-20T13:23:00Z'), ...arrival, provider_event_id: 'usps:own' },
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of }) => [id, relay_of])).toEqual([['taken', 'own'], ['own', undefined]]);
    // Held by no answer, the provider's row is not the carrier's: both rows are steps.
    const loose = { ...row, carrier_data: { routing: { confirmed_carrier: 'usps' } } };
    const apart = (withEventPlaces(loose) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(apart.map(({ id, relay_of }) => [id, relay_of])).toEqual([['taken', undefined], ['own', undefined]]);
  });

  it('serves a USPS departure stored before USPS re-dated it under the re-dated one', () => {
    // Synthetic rows: USPS re-dates a departure four hours on and lists only the new time; the row stored before stays.
    const scan = (id: string, occurredAt: string, source: string, description: string) => ({
      ...event(id, null, occurredAt), stage: 'in_transit', description, location: 'SAMPLE TOWN, ST', provider_event_id: `${source}:${id}`,
    });
    const tracking_events = [
      scan('before', '2026-11-20T13:23:00Z', 'usps', 'Departed USPS Regional Facility'),
      scan('redated', '2026-11-20T17:25:00Z', 'usps', 'Departed USPS Regional Facility'),
      // An arrival told again hours on with nothing between, or another carrier's departure: the parcel sat.
      scan('arrived', '2026-11-21T08:00:00Z', 'usps', 'Arrived at USPS Regional Facility'),
      scan('again', '2026-11-21T12:00:00Z', 'usps', 'Arrived at USPS Regional Facility'),
      scan('left', '2026-11-22T08:00:00Z', 'ups', 'Departed from Facility'),
      scan('left-again', '2026-11-22T12:00:00Z', 'ups', 'Departed from Facility'),
    ];
    const served = (withEventPlaces({ id: 'parcel', carrier: 'usps', tracking_events }) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, first_of_run }) => [id, relay_of, first_of_run])).toEqual([
      ['before', 'redated', undefined], ['redated', undefined, undefined], ['arrived', 'again', undefined], ['again', undefined, 'arrived'],
      ['left', 'left-again', undefined], ['left-again', undefined, 'left'],
    ]);
  });

  it('serves a BRT departure stored before BRT re-dated it a day on under the re-dated one', () => {
    // Synthetic rows: BRT re-dates a parcel's departure from its first depot a day on and lists only the new time.
    const scan = (id: string, occurredAt: string, description: string) => ({
      ...event(id, null, occurredAt), stage: 'in_transit', description, location: 'EXAMPLE DEPOT', provider_event_id: `brt:${id}`,
    });
    const tracking_events = [
      scan('before', '2026-12-01T20:00:00Z', 'PARTITA'),
      scan('redated', '2026-12-02T20:00:00Z', 'PARTITA'),
      // Its arrival told again a day on with nothing between: the parcel sat.
      scan('arrived', '2026-12-03T08:00:00Z', 'ARRIVATA'),
      scan('again', '2026-12-04T08:00:00Z', 'ARRIVATA'),
    ];
    const served = (withEventPlaces({ id: 'parcel', carrier: 'brt', tracking_events }) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of, first_of_run }) => [id, relay_of, first_of_run])).toEqual([
      ['before', 'redated', undefined], ['redated', undefined, undefined], ['arrived', 'again', undefined], ['again', undefined, 'arrived'],
    ]);
  });

  it('runs a carrier\'s repeats on past its other rows of their instant', () => {
    const scan = (id: string, occurredAt: string, description: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, occurredAt), stage: 'out_for_delivery', description, provider_event_id: `fan-courier:${id}`, ...extra,
    });
    const row = {
      id: 'parcel', carrier: 'fan-courier', tracking_events: [
        // Synthetic FAN Courier rows: a delivery round under two codes at one second, the first code told again later.
        scan('first', '2026-11-13T05:55:05Z', 'Fixture round', { tie_order: 1 }),
        scan('other', '2026-11-13T05:55:05Z', 'Fixture other code', { tie_order: 0 }),
        scan('repeat', '2026-11-13T06:49:23Z', 'Fixture round'),
        // A notice told again two minutes later, a scan in another stage at the first one's instant.
        scan('notice', '2026-11-17T05:47:00Z', 'Fixture delay', { stage: 'pending' }),
        scan('depot', '2026-11-17T05:47:00Z', 'Fixture depot', { stage: 'in_transit' }),
        scan('notice-again', '2026-11-17T05:49:00Z', 'Fixture delay', { stage: 'pending' }),
        // A scan of a later instant comes between: the round told after it is news.
        scan('round', '2026-11-18T06:00:00Z', 'Fixture round'),
        scan('sorted', '2026-11-18T06:10:00Z', 'Fixture sorted', { stage: 'in_transit' }),
        scan('round-again', '2026-11-18T06:20:00Z', 'Fixture round'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, relay_of }) => [id, relay_of ?? null]))).toEqual({
      first: 'repeat', other: null, repeat: null, notice: 'notice-again', depot: null, 'notice-again': null,
      round: null, sorted: null, 'round-again': null,
    });
  });

  it('serves a delivery round told at one instant in words that open alike as one step, under its fullest words', () => {
    // Synthetic rows: a forwarder keeps each wording USPS gives a round as its delivery window moves.
    const scan = (id: string, occurredAt: string, description: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, occurredAt), stage: 'out_for_delivery', description, location: 'EXAMPLE TOWN, US', provider_event_id: `jcex:${id}`, ...extra,
    });
    const row = {
      id: 'parcel', carrier: 'jcex', tracking_events: [
        scan('window', '2026-12-15T13:10:00Z', 'Out for Delivery, Expected Delivery by 9:00pm'),
        scan('round', '2026-12-15T13:10:00Z', 'Out for Delivery'),
        scan('placeless', '2026-12-15T13:10:00Z', 'Out for delivery, expected by 6:00pm', { location: null }),
        // Other opening words, another place, another source or another stage: their own rows.
        scan('loaded', '2026-12-15T13:10:00Z', 'Loaded on the van'),
        scan('elsewhere', '2026-12-15T13:10:00Z', 'Out for Delivery, Van 2', { location: 'OTHER TOWN, US' }),
        scan('relayed', '2026-12-15T13:10:00Z', 'Out for Delivery, Today', { provider_event_id: 'unknown:relayed', universal_provider: 'Ordertracker' }),
        scan('failed', '2026-12-15T18:00:00Z', 'No access', { stage: 'failed_attempt' }),
        // A second round of the day is news.
        scan('second', '2026-12-15T19:00:00Z', 'Out for Delivery'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, relay_of }) => [id, relay_of ?? null]))).toEqual({
      window: null, round: 'window', placeless: 'window', loaded: null, elsewhere: null, relayed: null, failed: null, second: null,
    });
  });

  it('serves a carrier\'s notice in the stage of its scan before it under that scan, so the headline stays on the scan', () => {
    // Synthetic DPD Poland rows: a notice its adapter left in the stage of the scan before it (`stage_source` `none`).
    const scan = (id: string, stage: string, occurredAt: string, stageSource: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, occurredAt), stage, description: `Fixture ${id}`, provider_event_id: `dpd-pl:${id}`, stage_source: stageSource, ...extra,
    });
    const row = {
      id: 'parcel', carrier: 'dpd-pl', tracking_events: [
        scan('collected', 'accepted', '2026-11-06T22:58:05Z', 'carrier_map'),
        scan('notice', 'accepted', '2026-11-07T00:18:44Z', 'none'),
        // A scan no rule reads is in transit in `none` too: news that the parcel moves, a row of its own.
        scan('depot', 'in_transit', '2026-11-07T05:23:59Z', 'carrier_map'),
        scan('unread', 'in_transit', '2026-11-07T06:00:00Z', 'none'),
        // Unless it is stored as a notice its carrier's map says keeps the stage (keptNotices), which says nothing new.
        scan('kept', 'in_transit', '2026-11-07T06:30:00Z', 'none', { kept_stage: true }),
        scan('point', 'ready_for_pickup', '2026-11-07T09:19:13Z', 'carrier_map'),
        // A mail notice and a text message of one instant both go under the scan.
        scan('mail', 'ready_for_pickup', '2026-11-07T09:23:08Z', 'none'),
        scan('text', 'ready_for_pickup', '2026-11-07T09:23:08Z', 'none'),
        // A provider's row is no notice of the carrier's scan, nor a stage of its own the carrier gave.
        scan('provider', 'ready_for_pickup', '2026-11-07T09:30:00Z', 'none', { provider_event_id: 'unknown:provider', universal_provider: '17TRACK' }),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of }) => [id, relay_of])).toEqual([
      ['collected', undefined], ['notice', 'collected'], ['depot', undefined], ['unread', undefined], ['kept', 'unread'],
      ['point', undefined], ['mail', 'point'], ['text', 'point'], ['provider', undefined],
    ]);
    expect(served.some((event) => 'stage_source' in event || 'kept_stage' in event)).toBe(false);
    // The apps' headline: the pickup point's scan, not the notices after it.
    const parcelEvents: TrackingEvent[] = served.filter((event) => event.id !== 'provider').map((event) => ({
      id: String(event.id), parcelId: 'parcel', stage: event.stage as Stage, description: String(event.description),
      occurredAt: String(event.occurred_at), ...(typeof event.relay_of === 'string' ? { relayOf: event.relay_of } : {}),
    }));
    expect(currentEvent(parcelEvents)?.id).toBe('point');
    expect((withoutEventSources(row).tracking_events as Record<string, unknown>[]).some((event) => 'stage_source' in event)).toBe(false);
    // The scan before a notice may be the answer stored when the parcel was added, before its carrier was known: the
    // carrier's own row of that scan joined it. A universal provider's row is no such scan.
    const added = (provider?: string) => ({
      id: 'parcel', carrier: 'dpd-fr', tracking_events: [
        scan('depot', 'in_transit', '2026-11-16T21:20:00Z', 'carrier_map'),
        scan('round', 'out_for_delivery', '2026-11-17T07:28:00Z', 'carrier_map',
          { provider_event_id: 'unknown:round', ...(provider ? { universal_provider: provider } : {}) }),
        scan('text', 'out_for_delivery', '2026-11-17T07:33:00Z', 'none', { kept_stage: true }),
      ],
    });
    const notices = (served: Record<string, unknown>[]) => served.map(({ id, relay_of }) => [id, relay_of]);
    expect(notices((withEventPlaces(added()) as { tracking_events: Record<string, unknown>[] }).tracking_events)).toEqual([
      ['depot', undefined], ['round', undefined], ['text', 'round'],
    ]);
    expect(notices((withEventPlaces(added('17TRACK')) as { tracking_events: Record<string, unknown>[] }).tracking_events)).toEqual([
      ['depot', undefined], ['round', undefined], ['text', undefined],
    ]);
  });

  it('serves a marked scan to its owner in its own words, without the marks', () => {
    // Which of its texts someone the parcel is shared with never reads (privateDetails.ts) is the server's to know.
    const row = { id: 'parcel', carrier: 'dhl', tracking_events: [{ id: 'round', stage: 'out_for_delivery', description: 'On its way with Ben Sample',
      location: 'Example Town', occurred_at: '2026-11-07T09:30:00Z', provider_event_id: 'dhl:round', private_words: true, private_place: true }] };
    for (const served of [withEventPlaces(row), withoutEventSources(row)]) {
      expect((served as typeof row).tracking_events[0]).toMatchObject({ description: 'On its way with Ben Sample', location: 'Example Town' });
      expect(JSON.stringify(served)).not.toContain('private_');
    }
  });

  it('serves a carrier\'s notices that keep the stage after a delivery, stored pending, under the delivery', () => {
    // Synthetic RAM rows: the proof of delivery returned and captured hours after the delivery. The carrier's map says
    // they keep the stage (keptNotices); after a delivery the sync stores them pending (scanStages).
    const scan = (id: string, stage: string, occurredAt: string, stageSource: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, occurredAt), stage, description: `Fixture ${id}`, provider_event_id: `ram-hand-to-hand:${id}`,
      stage_source: stageSource, ...extra,
    });
    const row = (end: string) => ({
      id: 'parcel', carrier: 'ram-hand-to-hand', tracking_events: [
        scan('round', 'out_for_delivery', '2026-12-15T05:32:00Z', 'carrier_map'),
        scan('end', end, '2026-12-15T10:20:00Z', 'carrier_map'),
        { ...event('added', null, '2026-12-15T13:02:36Z'), stage: 'pending', description: 'Tracking added', provider_event_id: 'app:pending' },
        scan('returned-pod', 'pending', '2026-12-15T13:41:00Z', 'none', { kept_stage: true }),
        scan('captured-pod', 'pending', '2026-12-15T18:55:00Z', 'none', { kept_stage: true }),
        // A scan no rule reads after the delivery, stored pending, is the carrier's news: a step of its own.
        scan('unread', 'pending', '2026-12-15T19:00:00Z', 'none'),
      ],
    });
    const relays = (end: string) => (withEventPlaces(row(end)) as { tracking_events: Record<string, unknown>[] }).tracking_events
      .map(({ id, relay_of }) => [id, relay_of]);
    // Peek's own row is not served.
    const expected = [['round', undefined], ['end', undefined], ['returned-pod', 'end'], ['captured-pod', 'end'], ['unread', undefined]];
    expect(relays('delivered')).toEqual(expected);
    expect(relays('returned')).toEqual(expected);
    // Before the end, a notice stored pending follows no scan it keeps the stage of: it stays a step.
    expect(relays('out_for_delivery')).toEqual([['round', undefined], ['end', undefined], ['returned-pod', undefined],
      ['captured-pod', undefined], ['unread', undefined]]);
  });

  it('serves a notice its carrier sent twice as one step, headed by the newer row', () => {
    // Synthetic DPD Germany rows: the first step, a stage-less notice, sent again in the same words 19 minutes later.
    const scan = (id: string, stage: string, occurredAt: string, stageSource: string) => ({
      ...event(id, null, occurredAt), stage, description: 'Fixture data exchanged', provider_event_id: `dpd-de:${id}`, stage_source: stageSource,
    });
    const row = {
      id: 'parcel', carrier: 'dpd-de', tracking_events: [
        scan('first', 'registered', '2026-11-16T15:07:21Z', 'none'),
        scan('again', 'registered', '2026-11-16T15:26:29Z', 'none'),
        scan('collected', 'accepted', '2026-11-17T18:51:13Z', 'carrier_map'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of }) => [id, relay_of])).toEqual([['first', 'again'], ['again', undefined], ['collected', undefined]]);
    const listed = withRelays(served.map((event) => ({
      id: String(event.id), ...(typeof event.relay_of === 'string' ? { relayOf: event.relay_of } : {}),
    }))).listed.map(({ id }) => id);
    expect(listed).toEqual(['again', 'collected']);
  });

  it('serves a notice after a relay copy under the step that copy is part of, not an older scan of its carrier', () => {
    // Synthetic rows: the earlier carrier tells each failed delivery of the new one, and a notice of its own after each.
    const scan = (id: string, source: string, occurredAt: string, stageSource = 'carrier_map') => ({
      ...event(id, null, occurredAt), stage: 'failed_attempt', description: `Fixture ${id}`, provider_event_id: `${source}:${id}`,
      stage_source: stageSource,
    });
    const row = {
      id: 'parcel', carrier: 'dhl', carrier_data: { original_carrier: 'dhl', active_tracking_carrier: 'swiss-post' }, tracking_events: [
        scan('first', 'swiss-post', '2026-11-04T12:11:40Z'),
        scan('first-copy', 'dhl', '2026-11-04T12:11:00Z'),
        scan('first-notice', 'dhl', '2026-11-04T17:41:36Z', 'none'),
        scan('second', 'swiss-post', '2026-11-05T11:25:08Z'),
        scan('second-copy', 'dhl', '2026-11-05T11:25:00Z'),
        scan('second-notice', 'dhl', '2026-11-05T18:44:55Z', 'none'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of }) => [id, relay_of])).toEqual([
      ['first', undefined], ['first-copy', 'first'], ['first-notice', 'first'],
      ['second', undefined], ['second-copy', 'second'], ['second-notice', 'second'],
    ]);
  });

  it('serves every row of a scan told several times under the one row on top, and no row under a row that is under another', () => {
    // Synthetic rows: EMS carries on a Parcelforce parcel and Australia Post tells EMS's scan too. Parcelforce's copy
    // alone names the place, and a universal provider stored that copy again.
    const scan = (id: string, source: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, '2026-11-13T13:13:00Z'), stage: 'accepted', description: `Fixture ${id}`, provider_event_id: `${source}:${id}`, ...extra,
    });
    const row = {
      id: 'parcel', carrier: 'parcelforce', carrier_data: { original_carrier: 'parcelforce', active_tracking_carrier: 'ems' }, tracking_events: [
        scan('accepted', 'ems'),
        scan('accepted-post', 'australia-post'),
        scan('accepted-copy', 'parcelforce', { occurred_at: '2026-11-13T13:13:33Z', location: 'Example Town' }),
        scan('accepted-provider', 'unknown', {
          occurred_at: '2026-11-13T13:13:33Z', location: 'Example Town', description: 'Fixture accepted-copy', universal_provider: 'Ordertracker',
        }),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(Object.fromEntries(served.map(({ id, relay_of }) => [id, relay_of ?? null]))).toEqual({
      'accepted-copy': null, accepted: 'accepted-copy', 'accepted-post': 'accepted-copy', 'accepted-provider': 'accepted-copy',
    });
  });

  it('leaves out a provider\'s copy of a confirmed carrier\'s scan, and pairs relay copies without it', () => {
    const scan = (id: string, source: string, occurredAt: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, null, occurredAt), provider_event_id: `${source}:${id}`, ...extra,
    });
    const history = { from: '2026-10-20T09:00:00.000Z', to: '2026-10-20T10:00:30.000Z', held: [] };
    const row = {
      id: 'parcel', carrier: 'royal-mail', carrier_data: {
        original_carrier: 'royal-mail', active_tracking_carrier: 'ctt', routing: { confirmed_carrier: 'ctt' }, direct_history: history,
      },
      tracking_events: [
        scan('departed', 'ctt', '2026-10-20T10:00:30+00:00'),
        scan('relay', 'royal-mail', '2026-10-20T10:00:00+00:00'),
        // The provider's copy at the carrier's minute would be the relay's closer pair.
        scan('copy', 'unknown', '2026-10-20T10:00:00+00:00', { universal_provider: 'Ordertracker', description: 'Item departed' }),
        scan('accepted', 'unknown', '2026-10-19T08:00:00+00:00', { universal_provider: 'Ordertracker', stage: 'accepted' }),
      ],
    };
    const served = withEventPlaces(row) as { carrier_data: Record<string, unknown>; tracking_events: Record<string, unknown>[] };
    expect(served.tracking_events.map(({ id, relay_of }) => [id, relay_of])).toEqual([
      ['departed', undefined], ['relay', 'departed'], ['accepted', undefined],
    ]);
    expect(served.tracking_events.every((scan) => !('universal_provider' in scan))).toBe(true);
    expect(served.carrier_data).not.toHaveProperty('direct_history');
    // The export keeps every row, without the provider or the carrier's history.
    const exported = withoutEventSources(row) as typeof served;
    expect(exported.tracking_events.map((scan) => scan.id)).toEqual(['departed', 'relay', 'copy', 'accepted']);
    expect(exported.tracking_events.every((scan) => !('universal_provider' in scan))).toBe(true);
    expect(exported.carrier_data).not.toHaveProperty('direct_history');
  });

  it('places a carrier\'s scan that names only its office where the best left-out copy of it says, and no other scan', () => {
    const scan = (id: string, source: string, occurredAt: string, location: string, extra: Record<string, unknown> = {}) => ({
      ...event(id, location, occurredAt), provider_event_id: `${source}:${id}`, ...extra,
    });
    const row = {
      id: 'parcel', carrier: 'correos-chile', carrier_data: { destination_country: 'BR', routing: { confirmed_carrier: 'correos-chile' } },
      tracking_events: [
        scan('posted', 'correos-chile', '2026-09-11T13:43:00+00:00', 'SANTIAGO'),
        scan('arrived', 'correos-chile', '2026-09-29T11:05:00+00:00', 'OFICINA INTERNACIONAL'),
        // 17TRACK at the scan's minute, Ordertracker three hours early: the copy at the minute places it.
        scan('arrived-copy', 'unknown', '2026-09-29T11:05:14+00:00', 'Curitiba', { universal_provider: '17TRACK' }),
        scan('arrived-early', 'unknown', '2026-09-29T08:05:00+00:00', 'Sao Paulo, Brazil', { universal_provider: 'Ordertracker' }),
        // A copy never moves a scan the carrier placed itself.
        scan('posted-copy', 'unknown', '2026-09-11T13:43:00+00:00', 'Valparaiso', { universal_provider: 'Ordertracker', stage: 'accepted' }),
      ],
    };
    const located = (parcel: typeof row) => Object.fromEntries((withEventPlaces(parcel) as { tracking_events: Record<string, unknown>[] })
      .tracking_events.map(({ id, location, place }) => [id, [location, (place as places.EventPlace | null)?.name ?? null]]));
    expect(located(row)).toEqual({ posted: ['SANTIAGO', 'Santiago'], arrived: ['OFICINA INTERNACIONAL', 'Curitiba'] });
    // A copy that repeats two of the carrier's scans places neither; the copy of one alone still places it.
    const customs = scan('customs', 'correos-chile', '2026-09-29T11:05:30+00:00', 'OFICINA INTERNACIONAL', { stage: 'customs' });
    expect(located({ ...row, tracking_events: [...row.tracking_events, customs] })).toEqual({
      posted: ['SANTIAGO', 'Santiago'], arrived: ['OFICINA INTERNACIONAL', 'Sao Paulo'], customs: ['OFICINA INTERNACIONAL', null],
    });
    // Nor does a copy place a scan in a country the parcel is not going to, its carrier does not deliver in and no scan shows.
    expect(located({ ...row, carrier_data: { routing: { confirmed_carrier: 'correos-chile' } } as typeof row.carrier_data }))
      .toEqual({ posted: ['SANTIAGO', 'Santiago'], arrived: ['OFICINA INTERNACIONAL', null] });
    // Nor does one that dates it hours later: it names where its source read the scan.
    const later = scan('arrived-later', 'unknown', '2026-09-29T15:25:00+00:00', 'Curitiba', { universal_provider: 'Ordertracker' });
    const read = { ...row, tracking_events: [...row.tracking_events.slice(0, 2), later, ...['10', '11', '12'].flatMap((day) => [
      scan(`c${day}`, 'correos-chile', `2026-09-${day}T10:00:00+00:00`, 'SANTIAGO'),
      scan(`u${day}`, 'unknown', `2026-09-${day}T14:25:00+00:00`, 'Curitiba', { universal_provider: 'Ordertracker' }),
    ])] };
    expect(located(read)).toEqual({
      posted: ['SANTIAGO', 'Santiago'], arrived: ['OFICINA INTERNACIONAL', null],
      ...Object.fromEntries(['10', '11', '12'].map((day) => [`c${day}`, ['SANTIAGO', 'Santiago']])),
    });
  });

  it('keeps a provider row the new carrier\'s answer took over, with the earlier carrier\'s scan of it as its relay', () => {
    // CTT tells Royal Mail's scans to the minute; its answer took over the provider's copies of them, which it holds.
    const scan = (id: string, source: string, stage: string, occurredAt: string) => ({
      ...event(id, null, occurredAt), stage, provider_event_id: `${source}:${id}`,
    });
    const row = {
      id: 'parcel', carrier: 'royal-mail', carrier_data: {
        original_carrier: 'royal-mail', active_tracking_carrier: 'ctt', routing: { confirmed_carrier: 'royal-mail' },
        direct_history: { from: '2026-10-15T00:17:12.000Z', to: '2026-10-20T04:11:14.000Z', held: ['unknown:accepted', 'unknown:forwarded'] },
      },
      tracking_events: [
        scan('accepted', 'unknown', 'accepted', '2026-10-16T17:24:00+00:00'),
        scan('received', 'royal-mail', 'accepted', '2026-10-16T17:24:43+00:00'),
        scan('forwarded', 'unknown', 'in_transit', '2026-10-20T04:11:00+00:00'),
        scan('leaving', 'royal-mail', 'in_transit', '2026-10-20T04:11:14+00:00'),
      ],
    };
    const served = (withEventPlaces(row) as { tracking_events: Record<string, unknown>[] }).tracking_events;
    expect(served.map(({ id, relay_of }) => [id, relay_of])).toEqual([
      ['accepted', undefined], ['received', 'accepted'], ['forwarded', undefined], ['leaving', 'forwarded'],
    ]);
  });

  it('serves the parcel without places when the gazetteer fails, and reports it once', () => {
    vi.spyOn(places, 'placesForEvents').mockImplementation(() => {
      throw new Error('missing gazetteer');
    });
    const capture = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    const row = { id: 'parcel', carrier: 'not-a-carrier', tracking_events: [event('1', 'Zürich', '2026-09-26T09:00:00+00:00')] };
    expect(withEventPlaces(row)).toEqual(row);
    expect(withEventPlaces(row)).toEqual(row);
    expect(capture).toHaveBeenCalledTimes(1);
    expect(capture).toHaveBeenCalledWith(expect.any(Error), { component: 'api', operation: 'locate_event_places' });
  });
});

it('names the day of a scan the carrier dated without a clock time, flags a status seen at a check, and serves none of its stored times', () => {
  const stored = (id: string, times: Record<string, unknown>) => ({ ...event(id, null, '2026-10-19T00:00:00+00:00'), ...times });
  const row = { id: 'parcel', carrier: 'nacex', tracking_events: [
    stored('local-day', { local_time: '2026-10-19' }),
    stored('day', { time: '18/10/2026' }),
    stored('clock', { time: '2026-10-18T09:30:00Z' }),
    stored('clock-and-day', { time: '2026-10-18T09:30:00Z', local_time: '2026-10-18' }),
    stored('local-clock', { local_time: '2026-10-17T09:30:00', observed: true }),
    stored('observed', { local_time: '2026-10-17', observed: true }),
    // A wall clock in no zone (YunExpress's) dates its scan by its day; with an instant, the instant dates it.
    stored('wall-clock', { local_time: '2026-10-16T18:20:00' }),
    stored('wall-clock-and-time', { time: '2026-10-16T18:20:00+08:00', local_time: '2026-10-16T18:20:00' }),
  ] };
  const days = (served: { tracking_events: Array<Record<string, unknown>> }) => served.tracking_events.map((scan) => [scan.id, scan.day]);
  const expected = [['local-day', '2026-10-19'], ['day', '2026-10-18'], ['clock', undefined], ['clock-and-day', undefined], ['local-clock', undefined], ['observed', '2026-10-17'],
    ['wall-clock', '2026-10-16'], ['wall-clock-and-time', undefined]];
  const served = withEventPlaces(row) as { tracking_events: Array<Record<string, unknown>> };
  expect(days(served)).toEqual(expected);
  expect(days(withoutEventSources(row) as typeof served)).toEqual(expected);
  expect(served.tracking_events.some((scan) => 'local_time' in scan || 'time' in scan)).toBe(false);
  // Its time is the check's, not the carrier's: the apps show the day alone, the carrier's when it named one.
  expect(served.tracking_events.filter((scan) => 'observed' in scan).map((scan) => [scan.id, scan.observed]))
    .toEqual([['local-clock', true]]);
});

it('serves a scan or stage change seen without the carrier\'s words without Peek\'s stand-in, so the apps name the stage', () => {
  const row = { id: 'parcel', carrier: 'aliexpress', tracking_events: [
    { ...event('seen', null, '2026-10-20T22:25:08+00:00'), stage: 'registered', description: 'Tracking update', observed: true },
    { ...event('scan', null, '2026-10-20T20:00:00+00:00'), stage: 'in_transit', description: 'Tracking update' },
  ] };
  const served = withEventPlaces(row) as { tracking_events: Array<Record<string, unknown>> };
  expect(served.tracking_events.map((scan) => [scan.id, scan.description])).toEqual([['seen', ''], ['scan', '']]);
  expect((withoutEventSources(row) as typeof served).tracking_events[0].description).toBe('Tracking update');
});

it('names the stage of a step of a shared Amazon link whose words only promise a day, and keeps the words that tell what happened', () => {
  const step = (id: string, stage: string, occurredAt: string, description: string, source = 'amazon-order') => ({
    ...event(id, null, occurredAt), provider_event_id: `${source}:${id}`, stage, description, observed: true,
  });
  const row = { id: 'parcel', carrier: 'amazon-order', last_status_text: 'Delivered today', tracking_events: [
    step('registered', 'registered', '2026-12-20T08:00:00+00:00', 'Arriving 1 January'),
    step('on-its-way', 'in_transit', '2026-12-22T08:00:00+00:00', 'Arriving 1 January'),
    // A template of its own would name the day in the reader's language.
    step('round', 'out_for_delivery', '2026-12-23T08:00:00+00:00', 'Arriving today'),
    step('delivered', 'delivered', '2026-12-23T15:00:00+00:00', 'Delivered today'),
  ] };
  type Served = { last_status_text: string; tracking_events: Array<Record<string, unknown>> };
  const served = withEventPlaces(row) as Served;
  expect(served.tracking_events.map((scan) => [scan.id, scan.stage, scan.description])).toEqual([
    ['registered', 'registered', ''], ['on-its-way', 'in_transit', ''], ['round', 'out_for_delivery', ''], ['delivered', 'delivered', 'Delivered today'],
  ]);
  // Each is a step of its own, and the delivery keeps its template.
  expect(served.tracking_events.filter((scan) => 'relay_of' in scan)).toEqual([]);
  expect(served.tracking_events.map((scan) => 'template' in scan)).toEqual([false, false, false, true]);
  // The account's export has the words as Amazon wrote them.
  expect((withoutEventSources(row) as Served).tracking_events.map((scan) => scan.description))
    .toEqual(['Arriving 1 January', 'Arriving 1 January', 'Arriving today', 'Delivered today']);
  const words = (...steps: object[]) => (withEventPlaces({ ...row, tracking_events: steps }) as Served).tracking_events.map((scan) => scan.description);
  expect(words(step('supposed', 'in_transit', '2026-12-26T08:00:00+00:00', 'Likely delivered 23 December'))).toEqual(['Likely delivered 23 December']);
  expect(words(step('waits', 'ready_for_pickup', '2026-12-26T08:00:00+00:00', 'Ready for pickup'))).toEqual(['Ready for pickup']);
  // The carrier that took the parcel over tells its own scans.
  expect(words(step('scan', 'in_transit', '2026-12-22T08:00:00+00:00', 'Arriving tomorrow', 'colis-prive'))).toEqual(['Arriving tomorrow']);
});

it('leaves out a sighting a scan of its source tells in another stage, once the parcel has moved on', () => {
  const at = (id: string, source: string, stage: string, occurredAt: string, description: string, extra: Record<string, unknown> = {}) => ({
    ...event(id, null, occurredAt), provider_event_id: `${source}:${id}`, stage, description, ...extra,
  });
  const words = 'Held at the post office for collection';
  // The summary read the scan as a missed delivery while its code had no stage; its words made it ready for pickup.
  const scan = at('held', 'swiss-post', 'ready_for_pickup', '2026-10-22T14:34:29+00:00', words);
  const sighting = at('seen', 'swiss-post', 'failed_attempt', '2026-10-22T15:54:00+00:00', words, { observed: true });
  const delivered = at('delivered', 'swiss-post', 'delivered', '2026-10-22T16:11:37+00:00', 'Delivered over counter');
  const shown = (tracking_events: object[]) => (withEventPlaces({ id: 'parcel', carrier: 'swiss-post', tracking_events }) as {
    tracking_events: Array<Record<string, unknown>>;
  }).tracking_events.map((row) => row.id);
  expect(shown([scan, sighting, delivered])).toEqual(['held', 'delivered']);
  // While it is the newest row its stage is the parcel's news; in the scan's stage the sync dates it, and the scan
  // must be no later, from its source, in its words. Peek's stand-in words name no scan.
  expect(shown([scan, sighting])).toEqual(['held', 'seen']);
  expect(shown([{ ...scan, stage: 'failed_attempt' }, sighting, delivered])).toEqual(['held', 'seen', 'delivered']);
  expect(shown([{ ...scan, occurred_at: '2026-10-22T15:55:00+00:00' }, sighting, delivered])).toEqual(['held', 'seen', 'delivered']);
  expect(shown([{ ...scan, provider_event_id: 'unknown:held' }, sighting, delivered])).toEqual(['held', 'seen', 'delivered']);
  expect(shown([{ ...scan, description: 'Arrived at the post office' }, sighting, delivered])).toEqual(['held', 'seen', 'delivered']);
  expect(shown([{ ...scan, description: 'Tracking update' }, { ...sighting, description: 'Tracking update' }, delivered]))
    .toEqual(['held', 'seen', 'delivered']);
  // The account's export keeps it.
  const exported = withoutEventSources({ id: 'parcel', tracking_events: [scan, sighting, delivered] }) as { tracking_events: unknown[] };
  expect(exported.tracking_events).toHaveLength(3);
});

it("shows a delivery to the sender as the return of a parcel the server keeps returned", () => {
  const at = (id: string, stage: string, occurredAt: string, more: object = {}) => ({
    ...event(id, null, occurredAt), provider_event_id: `yto:${id}`, stage, description: `Fixture ${id}`, stored_at: '2026-12-15T14:31:07+00:00', ...more });
  const page = (row: Record<string, unknown>, ...tracking_events: object[]) => Object.fromEntries((withEventPlaces({
    id: 'parcel', carrier: 'yto', tracking_events, ...row }) as { tracking_events: Array<Record<string, unknown>> }).tracking_events.map((shown) => [shown.id, shown.stage]));
  const told = at('told', 'exception', '2026-12-11T07:00:00Z', { return_state: 'under_way' });
  const round = at('round', 'out_for_delivery', '2026-12-14T07:00:00Z');
  const door = at('door', 'delivered', '2026-12-14T09:00:00Z');
  for (const name of ['saved_stage', 'current_stage']) {
    // A return under way, then a delivery that names nobody: the sender's.
    expect(page({ [name]: 'returned' }, told, round, door), name).toEqual({ told: 'exception', round: 'out_for_delivery', door: 'returned' });
    // Another row of the delivery's instant says who has it.
    const sender = at('sender', 'returned', '2026-12-14T09:00:00Z', { provider_event_id: 'wanbexpress:sender' });
    expect(page({ [name]: 'returned' }, round, sender, door), name).toMatchObject({ sender: 'returned', door: 'returned' });
    // Its own source does, and tells the delivery after it: the return leads by its stage.
    const back = at('back', 'returned', '2026-12-14T09:00:00Z', { tie_order: 0 });
    expect(page({ [name]: 'returned' }, round, back, { ...door, tie_order: 1 }), name).toMatchObject({ back: 'returned', door: 'delivered' });
    // The return was called off, nothing tells of one, or the server keeps the parcel delivered.
    const off = at('off', 'exception', '2026-12-12T07:00:00Z', { return_state: 'called_off' });
    expect(page({ [name]: 'returned' }, told, off, round, door), name).toMatchObject({ door: 'delivered' });
    expect(page({ [name]: 'returned' }, round, door), name).toMatchObject({ door: 'delivered' });
    expect(page({ [name]: 'delivered' }, told, round, door), name).toMatchObject({ door: 'delivered' });
    // A scan after the delivery is the news.
    expect(page({ [name]: 'returned' }, told, door, at('later', 'exception', '2026-12-15T07:00:00Z')), name).toMatchObject({ door: 'delivered', later: 'exception' });
  }
});

it('lists a scan dated after the end the server keeps the parcel at without its stage, so the page stays delivered', () => {
  const at = (id: string, stage: string, occurredAt: string, description = `Fixture ${id}`) => ({
    ...event(id, null, occurredAt), provider_event_id: `fedex:${id}`, stage, description, stored_at: '2026-12-15T14:31:07+00:00',
  });
  const round = at('round', 'out_for_delivery', '2026-12-14T07:00:00Z');
  const delivered = at('door', 'delivered', '2026-12-14T09:00:00Z');
  const late = at('hub', 'in_transit', '2026-12-14T19:18:00Z');
  const page = (row: Record<string, unknown>, ...tracking_events: object[]) => {
    const served = withEventPlaces({ id: 'parcel', carrier: 'fedex', tracking_events, ...row }) as { tracking_events: Array<Record<string, unknown>> };
    expect(served).not.toHaveProperty('saved_stage');
    return Object.fromEntries(served.tracking_events.map((shown) => [shown.id, shown.stage]));
  };
  // An account's read names the server's stage `saved_stage`, a link's has it as `current_stage`.
  for (const saved of [{ saved_stage: 'delivered' }, { current_stage: 'delivered' }]) {
    expect(page(saved, round, delivered, late)).toEqual({ round: 'out_for_delivery', door: 'delivered', hub: 'pending' });
    expect(shownStage({ id: 'parcel', carrier: 'fedex', tracking_events: [round, delivered, late], ...saved })).toBe('delivered');
    // Without words of its own nothing is left of it.
    expect(page(saved, round, delivered, { ...late, description: 'Tracking update' })).toEqual({ round: 'out_for_delivery', door: 'delivered' });
  }
  // A notice without a stage after it takes none from the parcel: the delivery stays the door's, not a second one.
  const notice = at('notice', 'pending', '2026-12-14T21:00:00Z');
  for (const saved of [{ saved_stage: 'delivered' }, { current_stage: 'delivered' }]) {
    expect(page(saved, round, delivered, late, notice)).toEqual({ round: 'out_for_delivery', door: 'delivered', hub: 'pending', notice: 'pending' });
  }
  // The server took the parcel back from its delivery, or what follows is a problem.
  expect(page({ saved_stage: 'in_transit' }, round, delivered, late)).toMatchObject({ hub: 'in_transit' });
  expect(page({ saved_stage: 'delivered' }, round, delivered, { ...late, stage: 'exception' })).toMatchObject({ hub: 'exception' });
  // So is a return that starts after the delivery: the page says it, as the notification does.
  const back = withEventPlaces({ id: 'parcel', carrier: 'fedex', saved_stage: 'delivered',
    tracking_events: [round, delivered, { ...late, return_state: 'under_way' }] });
  expect(back).toMatchObject({ return_scan: 'hub', tracking_events: [{}, { stage: 'delivered' }, { id: 'hub', stage: 'in_transit' }] });
  expect(withoutEventSources({ id: 'parcel', saved_stage: 'delivered', tracking_events: [delivered, late] })).toMatchObject({ tracking_events: [{ stage: 'delivered' }, { stage: 'in_transit' }] });
  expect(withoutEventSources({ id: 'parcel', saved_stage: 'delivered', tracking_events: [] })).not.toHaveProperty('saved_stage');
});

it('counts the scans after a delivery as the steps its page lists, a scan told twice once', () => {
  const at = (id: string, carrier: string, stage: string, occurredAt: string, extra: Record<string, unknown> = {}) => ({
    ...event(id, null, occurredAt), provider_event_id: `${carrier}:${id}`, stage, description: `Fixture ${id}`, stored_at: '2026-12-15T14:31:07+00:00', ...extra,
  });
  const door = at('door', 'la-poste', 'delivered', '2026-12-14T09:00:12Z');
  const hub = at('hub', 'la-poste', 'in_transit', '2026-12-14T19:18:20Z');
  const depot = at('depot', 'la-poste', 'in_transit', '2026-12-15T06:40:31Z');
  const stages = (...tracking_events: object[]) => Object.fromEntries((withEventPlaces({ id: 'parcel', carrier: 'india-post', saved_stage: 'delivered',
    carrier_data: { original_carrier: 'india-post', active_tracking_carrier: 'la-poste' }, tracking_events }) as { tracking_events: Array<Record<string, unknown>> })
    .tracking_events.map((row) => [row.id, row.relay_of ? `${String(row.stage)} under ${String(row.relay_of)}` : row.stage]));
  // The earlier carrier tells both scans too: four rows of two steps.
  const copies = [at('hub-copy', 'india-post', 'in_transit', '2026-12-14T19:18:00Z'), at('depot-copy', 'india-post', 'in_transit', '2026-12-15T06:40:00Z')];
  expect(stages(door, hub, depot, ...copies)).toEqual({
    door: 'delivered', hub: 'pending', 'hub-copy': 'pending under hub', depot: 'pending', 'depot-copy': 'pending under depot',
  });
  // Three steps are a trip that goes on, and so is a return only the copy tells of.
  expect(stages(door, hub, depot, at('out', 'la-poste', 'in_transit', '2026-12-15T09:05:44Z'))).toMatchObject({ out: 'in_transit' });
  expect(stages(door, hub, { ...copies[0]!, return_state: 'under_way' })).toMatchObject({ hub: 'in_transit' });
  // So is a problem only the copy tells, at the scan's own second: the page heads with it.
  expect(stages(door, hub, { ...copies[0]!, stage: 'exception', occurred_at: hub.occurred_at })).toMatchObject({ hub: 'in_transit under hub-copy', 'hub-copy': 'exception' });
  // The earlier carrier's copy of the delivery on a clock thirteen hours ahead is no delivery after the hub's scan.
  expect(stages(door, hub, at('door-copy', 'india-post', 'delivered', '2026-12-14T22:00:12Z', { description: 'Fixture door' })))
    .toEqual({ door: 'delivered', hub: 'pending', 'door-copy': 'delivered under door' });
});

it('shows a scan and the stage its check\'s summary gave in its words as one step, at the scan\'s time', () => {
  const at = (id: string, stage: string, occurredAt: string, extra: Record<string, unknown> = {}) => ({
    ...event(id, null, occurredAt), provider_event_id: `shouwu:${id}`, stage, description: 'Nobody home, new round tomorrow',
    stored_at: '2026-12-15T14:31:07.123456+00:00', ...extra,
  });
  const scan = at('scan', 'in_transit', '2026-12-14T22:53:00+00:00');
  const sighting = at('seen', 'failed_attempt', '2026-12-15T14:31:06+00:00', { observed: true, description: 'Nobody home,  new round tomorrow' });
  const earlier = at('earlier', 'in_transit', '2026-12-14T08:00:00+00:00', { description: 'Arrived at the depot' });
  const shown = (...tracking_events: object[]) => (withEventPlaces({ id: 'parcel', carrier: 'shouwu', tracking_events }) as {
    tracking_events: Array<Record<string, unknown>>;
  }).tracking_events.map((row) => [row.id, row.stage, row.occurred_at, 'observed' in row]);
  const step = [scan.id, 'failed_attempt', scan.occurred_at, false];
  expect(shown(sighting, scan, earlier)).toEqual([step, [earlier.id, 'in_transit', earlier.occurred_at, false]]);
  // A scan without a stage takes it, and one a later release reads in the summary's stage keeps it.
  expect(shown(sighting, { ...scan, stage: 'pending' })).toEqual([step]);
  expect(shown(sighting, { ...scan, stage: 'failed_attempt' })).toEqual([step]);
  // The parcel is in the stage its page gave before, and the stored rows stay.
  expect(shownStage({ id: 'parcel', carrier: 'shouwu', tracking_events: [sighting, scan, earlier] })).toBe('failed_attempt');
  // Once the parcel has moved on the scan tells the step in its own stage.
  const later = at('later', 'out_for_delivery', '2026-12-16T07:00:00+00:00', { description: 'Out for delivery', stored_at: '2026-12-16T07:20:00+00:00' });
  expect(shown(later, sighting, scan).map((row) => row.slice(0, 2))).toEqual([['later', 'out_for_delivery'], ['scan', 'in_transit']]);
  // A summary that changed at a later check, other words, another source, a scan between them, Peek's stand-in words
  // and a delivery the scan tells stay two steps.
  const two = (...rows: object[]) => expect(shown(...rows)).toHaveLength(rows.length);
  two(sighting, { ...scan, stored_at: '2026-12-14T23:10:00+00:00' });
  two(sighting, { ...scan, description: 'Nobody home' });
  two(sighting, { ...scan, provider_event_id: 'unknown:scan' });
  two(sighting, at('between', 'in_transit', '2026-12-15T09:00:00+00:00', { description: 'Back at the depot' }), scan);
  two({ ...sighting, description: 'Tracking update' }, { ...scan, description: 'Tracking update' });
  two(sighting, { ...scan, stage: 'delivered' });
});

it('leaves out an early sighting its source\'s own scans show the parcel past, once the parcel has moved on', () => {
  const at = (id: string, source: string, stage: string, occurredAt: string, extra: Record<string, unknown> = {}) => ({
    ...event(id, null, occurredAt), provider_event_id: `${source}:${id}`, stage, description: `Step ${id}`, ...extra,
  });
  // AliExpress's summary still awaited the seller's dispatch at the add, and listed the acceptance of the day before later.
  const accepted = at('accepted', 'aliexpress', 'accepted', '2026-11-22T04:45:00+00:00');
  const sighting = at('seen', 'aliexpress', 'registered', '2026-11-23T00:45:00+00:00', { observed: true });
  const moved = at('moved', 'aliexpress', 'in_transit', '2026-11-23T07:50:00+00:00');
  const shown = (tracking_events: object[]) => (withEventPlaces({ id: 'parcel', carrier: 'aliexpress', tracking_events }) as {
    tracking_events: Array<Record<string, unknown>>;
  }).tracking_events.map((row) => row.id);
  expect(shown([accepted, sighting, moved])).toEqual(['accepted', 'moved']);
  // The newest row stays the parcel's news; another source's scan says nothing of this one's summary, and a new label
  // after a problem, a return or a delivery starts over.
  expect(shown([accepted, sighting])).toEqual(['accepted', 'seen']);
  expect(shown([{ ...accepted, provider_event_id: 'unknown:accepted' }, sighting, moved])).toEqual(['accepted', 'seen', 'moved']);
  expect(shown([{ ...accepted, stage: 'returned' }, sighting, moved])).toEqual(['accepted', 'seen', 'moved']);
  // Nor does a scan after it.
  expect(shown([{ ...accepted, occurred_at: '2026-11-23T01:00:00+00:00' }, sighting, moved])).toEqual(['accepted', 'seen', 'moved']);
});

describe('withoutEventSources', () => {
  it('keeps every stored row, Peek\'s own included, without its source', () => {
    const row = { id: 'parcel', tracking_events: [
      { ...event('added', null, '2026-09-27T10:00:00+00:00'), provider_event_id: 'app:pending' },
      { ...event('scan', null, '2026-09-25T08:00:00+00:00'), provider_event_id: 'swiss-post:scan' },
    ] };
    expect(withoutEventSources(row)).toEqual({ id: 'parcel', tracking_events: [
      event('added', null, '2026-09-27T10:00:00+00:00'),
      event('scan', null, '2026-09-25T08:00:00+00:00'),
    ] });
    expect(row.tracking_events[0]).toHaveProperty('provider_event_id');
    expect(withoutEventSources({ id: 'parcel' })).toEqual({ id: 'parcel' });
  });
});

describe('a parcel its owner marked as delivered', () => {
  const MARK = '2026-12-10T12:00:00+00:00';
  const scan = (id: string, stage: string, occurredAt: string, source = `ups:${id}`) =>
    ({ ...event(id, null, occurredAt), stage, provider_event_id: source });
  const served = (events: object[]) => withEventPlaces({ id: 'parcel', carrier: 'ups', tracking_number: 'TESTPARCEL0001',
    marked_delivered_at: MARK, expected_delivery: '2026-12-08', tracking_events: events }) as Record<string, unknown>;

  it('keeps the mark while its carrier says nothing newer, and serves no passed estimate for it', () => {
    const row = served([scan('1', 'in_transit', '2026-12-05T08:00:00+00:00')]);
    expect(row.marked_delivered_at).toBe(MARK);
    expect(row).not.toHaveProperty('expected_delivery_passed');
    expect(row).not.toHaveProperty('peek_ai');
    // Peek's own rows say nothing about the parcel.
    expect(servedMark({ marked_delivered_at: MARK }, [scan('1', 'in_transit', '2026-12-05T08:00:00+00:00'),
      scan('added', 'pending', '2026-12-11T08:00:00+00:00', 'app:added')])).toBe(MARK);
  });

  it('leaves the mark out once its carrier delivers or returns the parcel, or scans it after the mark', () => {
    expect(served([scan('1', 'in_transit', '2026-12-05T08:00:00+00:00'), scan('2', 'out_for_delivery', '2026-12-11T08:00:00+00:00')]))
      .not.toHaveProperty('marked_delivered_at');
    for (const stage of ['delivered', 'returned']) {
      expect(served([scan('1', 'in_transit', '2026-12-05T08:00:00+00:00'), scan('2', stage, '2026-12-09T08:00:00+00:00')]))
        .not.toHaveProperty('marked_delivered_at');
    }
    // A delivery the carrier took back with a later scan leaves the mark.
    expect(servedMark({ marked_delivered_at: MARK }, [scan('1', 'delivered', '2026-12-05T08:00:00+00:00'),
      scan('2', 'exception', '2026-12-06T08:00:00+00:00')])).toBe(MARK);
    expect(servedMark({ marked_delivered_at: 'not a time' }, [])).toBeNull();
    expect(servedMark({}, [])).toBeNull();
  });

  it('keeps a mark made over a scan already stored that its carrier dates ahead, as the database does', () => {
    const ahead = (storedAt: string) => ({ ...scan('2', 'out_for_delivery', '2026-12-10T12:30:00+00:00'), stored_at: storedAt });
    expect(served([scan('1', 'in_transit', '2026-12-05T08:00:00+00:00'), ahead('2026-12-10T11:55:00+00:00')]).marked_delivered_at).toBe(MARK);
    // Stored after the mark, it is what its carrier said since.
    expect(served([ahead('2026-12-10T12:05:00+00:00')])).not.toHaveProperty('marked_delivered_at');
  });
});
