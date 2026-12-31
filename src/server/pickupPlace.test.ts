import { afterEach, describe, expect, it, vi } from 'vitest';
import * as places from 'universal-parcel-scraper/places';
vi.mock('universal-parcel-scraper/places', { spy: true });
import type { ApiPackageRow } from '../generated/apiContract';
import { routeFromEvents } from '../components/map/route';
import { toParcel } from '../store/apiRepo';
import { withEventPlaces } from './eventPlaces';
import * as observability from './observability';

type Scan = [stage: string, location: string | null, extra?: Record<string, unknown>];
const POINT = 'TABAC EXEMPLE\n1 RUE EXEMPLE\n63300 THIERS';

/** An invented parcel, its scans newest first, an hour apart. */
const row = (scans: Scan[], data: Record<string, unknown> = {}, carrier = 'mondial-relay') => ({
  id: 'parcel', carrier, tracking_number: '41902735', current_stage: scans[0]![0], carrier_data: { pickup_point: POINT, ...data },
  tracking_events: scans.map(([stage, location, extra], index) => ({
    id: `scan-${index}`, package_id: 'parcel', stage, description: `${stage} ${index}`, location, source: carrier,
    occurred_at: new Date(Date.UTC(2026, 11, 20, 12 - index)).toISOString(), ...extra,
  })),
});
const towns = (parcel: ReturnType<typeof row>, options?: Parameters<typeof withEventPlaces>[1]) =>
  (withEventPlaces(parcel, options).tracking_events as { id: string; place: { name: string; precision: string } | null }[])
    .sort((a, b) => a.id.localeCompare(b.id)).map(({ place }) => place && (place.precision === 'city' ? place.name : 'country'));

describe('a parcel that waits at a pickup point', () => {
  afterEach(() => { vi.mocked(places.pointPlace).mockReset(); vi.restoreAllMocks(); });

  it('is in the town of its point, whether its scan names the depot, the country or nothing', () => {
    for (const location of ['Clermont-Ferrand', 'FR', null]) {
      expect(towns(row([['ready_for_pickup', location], ['in_transit', 'Lyon, FR']])), String(location)).toEqual(['Thiers', 'Lyon']);
    }
    const parcel = toParcel(withEventPlaces(row([['ready_for_pickup', null], ['in_transit', 'Lyon, FR']])) as unknown as ApiPackageRow);
    expect(routeFromEvents(parcel.events)).toMatchObject({ latestLocated: true, current: { place: { name: 'Thiers', precision: 'city' } } });
  });

  it('is not in the next town, where its branch is', () => {
    const gliwice = { pickup_point: 'Automat Przykład\nPrzykładowa 8 44-121 Gliwice', destination_country: 'PL' };
    expect(towns(row([['delivered', 'Zabrze'], ['ready_for_pickup', 'Zabrze'], ['in_transit', 'Zabrze']], gliwice, 'dhl-ecommerce-pl'))).toEqual(['Gliwice', 'Gliwice', 'Zabrze']);
    // Collected in a third town near both; a quarter of the point's own town, whose depot is elsewhere.
    expect(towns(row([['delivered', 'Ruda Śląska'], ['ready_for_pickup', 'Zabrze'], ['in_transit', 'Zabrze']], gliwice, 'dhl-ecommerce-pl'))).toEqual(['Ruda Śląska', 'Gliwice', 'Zabrze']);
    const berlin = { pickup_point: 'Kiosk Muster\nMusterstr. 1\n12043 Berlin', destination_country: 'DE' };
    expect(towns(row([['ready_for_pickup', 'Neukölln'], ['in_transit', 'Hannover']], berlin, 'hermes-de'))).toEqual(['Neukölln', 'Hannover']);
  });

  it('keeps the scans before it where they were, and each scan\'s own words', () => {
    const parcel = row([['ready_for_pickup', 'Clermont-Ferrand'], ['ready_for_pickup', 'Clermont-Ferrand'], ['in_transit', 'Clermont-Ferrand'], ['in_transit', 'Lyon, FR']]);
    expect(towns(parcel)).toEqual(['Thiers', 'Thiers', 'Clermont-Ferrand', 'Lyon']);
    expect((withEventPlaces(parcel).tracking_events as { location: string }[]).map(({ location }) => location).sort())
      .toEqual(['Clermont-Ferrand', 'Clermont-Ferrand', 'Clermont-Ferrand', 'Lyon, FR']);
  });

  it('was collected there', () => {
    expect(towns(row([['delivered', 'Clermont-Ferrand'], ['ready_for_pickup', 'Clermont-Ferrand'], ['in_transit', 'Lyon, FR']]))).toEqual(['Thiers', 'Thiers', 'Lyon']);
    expect(towns(row([['pending', null], ['delivered', null], ['ready_for_pickup', null], ['in_transit', 'Lyon, FR']]))).toEqual([null, 'Thiers', 'Thiers', 'Lyon']);
    // Of two rows of the wait, as DPD Germany writes it, the later names a site no gazetteer has.
    expect(towns(row([['delivered', 'Clermont-Ferrand'], ['ready_for_pickup', 'Relais 123'], ['ready_for_pickup', 'Clermont-Ferrand'], ['in_transit', 'Lyon, FR']])))
      .toEqual(['Thiers', 'Thiers', 'Thiers', 'Lyon']);
  });

  it('is where a scan that names another town says it is', () => {
    // Delivered elsewhere, taken out again or back at the depot: the wait stays where it was too, without a leg there and back.
    expect(towns(row([['delivered', 'Vichy'], ['ready_for_pickup', 'Clermont-Ferrand'], ['in_transit', 'Lyon, FR']]))).toEqual(['Vichy', 'Thiers', 'Lyon']);
    expect(towns(row([['delivered', 'Vichy'], ['out_for_delivery', 'Clermont-Ferrand'], ['ready_for_pickup', 'Clermont-Ferrand']])))
      .toEqual(['Vichy', 'Clermont-Ferrand', 'Clermont-Ferrand']);
    expect(towns(row([['exception', 'Clermont-Ferrand'], ['ready_for_pickup', 'Clermont-Ferrand'], ['in_transit', 'Lyon, FR']])))
      .toEqual(['Clermont-Ferrand', 'Clermont-Ferrand', 'Lyon']);
    expect(towns(row([['delivered', 'Vichy'], ['ready_for_pickup', null], ['in_transit', 'Lyon, FR']]))).toEqual(['Vichy', 'Thiers', 'Lyon']);
    // First held at another shop.
    expect(towns(row([['ready_for_pickup', 'Clermont-Ferrand'], ['ready_for_pickup', 'Vichy'], ['in_transit', 'Lyon, FR']]))).toEqual(['Thiers', 'Vichy', 'Lyon']);
    // Delivered in another country, or back in the town it came from by a wait that names none.
    expect(towns(row([['delivered', 'DE'], ['ready_for_pickup', 'FR'], ['in_transit', 'Lyon, FR']]))).toEqual(['country', 'Thiers', 'Lyon']);
    expect(towns(row([['delivered', 'Lyon, FR'], ['ready_for_pickup', null], ['in_transit', 'Lyon, FR'], ['in_transit', 'Paris, FR']]))).toEqual(['Lyon', null, 'Lyon', 'Paris']);
    expect(towns(row([['delivered', 'Lyon, FR'], ['ready_for_pickup', null], ['in_transit', 'Lyon, FR']], { pickup_point: 'Tabac\n1 Rue Exemple\n69100 Villeurbanne' }))).toEqual(['Lyon', null, 'Lyon']);
    // Its delivery told twice, once without the town.
    for (const location of [null, 'FR']) {
      expect(towns(row([['delivered', location], ['delivered', 'Vichy'], ['ready_for_pickup', null], ['in_transit', 'Lyon, FR']]))).toEqual([location && 'country', 'Vichy', 'Thiers', 'Lyon']);
    }
    // Delivered and ready in the same minute.
    const together = row([['ready_for_pickup', null], ['delivered', 'Lyon, FR'], ['in_transit', 'Lyon, FR']]);
    together.tracking_events[0]!.occurred_at = together.tracking_events[1]!.occurred_at;
    expect(towns(together)).toEqual([null, 'Lyon', 'Lyon']);
  });

  it('is there from its first day, whenever its carrier reminds the recipient', () => {
    const parcel = row([['ready_for_pickup', 'Clermont-Ferrand'], ['ready_for_pickup', 'Clermont-Ferrand'], ['in_transit', 'Lyon, FR']]);
    parcel.tracking_events[0]!.occurred_at = new Date(Date.UTC(2026, 11, 24)).toISOString();
    expect(towns(parcel)).toEqual(['Thiers', 'Thiers', 'Lyon']);
  });

  it('takes the messages told since along, and none told before', () => {
    expect(towns(row([['pending', 'Clermont-Ferrand'], ['ready_for_pickup', 'Clermont-Ferrand'], ['pending', 'Clermont-Ferrand'], ['in_transit', 'Lyon, FR']])))
      .toEqual(['Thiers', 'Thiers', 'Clermont-Ferrand', 'Lyon']);
    // The town of a message is none the parcel waits in, but the one it came from.
    expect(towns(row([['pending', 'Lyon, FR'], ['ready_for_pickup', null], ['in_transit', 'Lyon, FR']]))).toEqual(['Thiers', 'Thiers', 'Lyon']);
    expect(towns(row([['delivered', 'Vichy'], ['pending', 'Vichy'], ['ready_for_pickup', null], ['in_transit', 'Lyon, FR']]))).toEqual(['Vichy', 'Vichy', 'Thiers', 'Lyon']);
  });

  it('is in the country it is sent to before the one it was scanned in', () => {
    expect(towns(row([['ready_for_pickup', 'Praha, CZ']], { pickup_point: 'Obchod\nPríkladná 1\n917 01 Trnava', destination_country: 'sk' }))).toEqual(['Trnava']);
    expect(towns(row([['ready_for_pickup', 'FR']], { pickup_point: 'Tabac\n1 Rue Exemple\n97400 Saint-Denis', destination_country: 'RE' }))).toEqual(['Saint-Denis']);
    // Prades is in France too, where 43364 is another village's.
    const prades = { pickup_point: 'Tienda\nCalle Ejemplo 1\n43364 PRADES' };
    expect(towns(row([['ready_for_pickup', 'FR']], { ...prades, destination_country: 'ES' }))).toEqual(['country']);
    expect(towns(row([['ready_for_pickup', 'ES']], prades))).toEqual(['country']);
    // Mölsheim's postcode in Germany, Molsheim's in France, for a parcel that waits by the border.
    const molsheim = { pickup_point: 'Tabac\n1 Rue Exemple\n67120 MOLSHEIM' };
    expect(towns(row([['ready_for_pickup', 'Kehl, DE'], ['in_transit', 'Strasbourg, FR']], molsheim))).toEqual(['Kehl', 'Strasbourg']);
    expect(towns(row([['ready_for_pickup', 'Kehl, DE'], ['in_transit', 'Strasbourg, FR']], { ...molsheim, destination_country: 'FR' }))).toEqual(['Molsheim', 'Strasbourg']);
  });

  it('keeps a scan in its own place there, or where its carrier says the point is', () => {
    const own = withEventPlaces(row([['ready_for_pickup', 'Agence de Thiers'], ['in_transit', 'Lyon, FR']]));
    expect(own.tracking_events).toEqual(withEventPlaces({ ...row([['ready_for_pickup', 'Agence de Thiers'], ['in_transit', 'Lyon, FR']], { pickup_point: null }) }).tracking_events);
    expect(towns(row([['ready_for_pickup', 'Lyon, FR', { point: { latitude: 45.76, longitude: 4.84 } }]]))).toEqual(['Lyon']);
  });

  it('keeps the place a scan is shown by the name of', () => {
    for (const [location, point, country, name] of [
      ['Пловдив', 'Магазин\nПримерна 1\n4230 Асеновград', 'BG', 'Plovdiv'],
      ['ΑΘΗΝΑ', 'Κατάστημα\nΟδός 1\n19009 Ραφήνα', 'GR', 'Athens'],
      ['1012 AB', 'Winkel\nVoorbeeldstraat 1\n2011 AB Haarlem', 'NL', null],
      // A street of that name.
      ['Пловдив', 'Магазин\nбул. Пловдив 12\n4230 Асеновград', 'BG', 'Plovdiv'],
      // The point's own postcode.
      ['5400', 'Abholstation\nMusterplatz 1\n5400 Hallein', 'AT', 'Hallein'],
    ] as const) expect(towns(row([['ready_for_pickup', location]], { pickup_point: point, destination_country: country })), location).toEqual([name]);
  });

  it('stays where its scans are without a town that is certain, on its way back, and inside a wrapped gift', () => {
    const scans: Scan[] = [['ready_for_pickup', 'Lyon, FR'], ['in_transit', 'Paris, FR']];
    expect(towns(row(scans, { pickup_point: 'TABAC EXEMPLE' }))).toEqual(['Lyon', 'Paris']);
    expect(towns(row(scans, { pickup_point: 'TABAC EXEMPLE\n1 RUE EXEMPLE\nVILLENEUVE' }))).toEqual(['Lyon', 'Paris']);
    expect(towns(row([['exception', 'Paris, FR', { return_state: 'under_way' }], ...scans]))).toEqual(['Paris', 'Lyon', 'Paris']);
    expect(towns(row(scans), { pickupPlace: false })).toEqual(['Lyon', 'Paris']);
    expect(towns(row([['in_transit', 'Lyon, FR'], ['in_transit', 'Paris, FR']]))).toEqual(['Lyon', 'Paris']);
  });

  it('looks a point up once, however often its parcel is served', () => {
    const parcel = row([['ready_for_pickup', null], ['in_transit', 'Lyon, FR']], { pickup_point: `ENCORE ${POINT}`, destination_country: 'FR' });
    vi.mocked(places.pointPlace).mockClear();
    expect([towns(parcel), towns(parcel), towns({ ...parcel, id: 'other' })]).toEqual([['Thiers', 'Lyon'], ['Thiers', 'Lyon'], ['Thiers', 'Lyon']]);
    expect(places.pointPlace).toHaveBeenCalledOnce();
  });

  it('loads without the gazetteer, reported once', () => {
    const capture = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    vi.mocked(places.pointPlace).mockImplementation(() => { throw new Error('gazetteer down'); });
    const parcel = row([['ready_for_pickup', 'Lyon, FR'], ['in_transit', 'Paris, FR']], { pickup_point: `AUTRE ${POINT}` });
    expect([towns(parcel), towns(parcel)]).toEqual([['Lyon', 'Paris'], ['Lyon', 'Paris']]);
    expect(capture).toHaveBeenCalledOnce();
  });
});
