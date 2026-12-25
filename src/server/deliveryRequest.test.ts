import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiDeliveryRequest } from '../generated/apiContract';
import { withEventPlaces } from './eventPlaces';
import type { JsonObject } from './types';

const WRONG = 'Wrong address';
const HOUR = 3_600_000;
/** The moment of the scan that asks: 10:00 in Paris. */
const ASKED = Date.parse('2026-12-08T09:00:00Z');

let scans = 0;
/** A stored scan, so many hours after the one that asks. */
const scan = (hours: number, stage: string, description: string, location: string | null = null, fields: JsonObject = {}): JsonObject => ({
  id: `e${(scans += 1)}`, package_id: 'p1', stage, description, location,
  occurred_at: new Date(ASKED + hours * HOUR).toISOString(), provider_event_id: `test:${scans}`, ...fields,
});
const onItsWay = () => scan(-24, 'in_transit', 'Arrived at the sorting centre', 'Sampleville');
const wrong = (location: string | null = 'Exampleton', stage = 'failed_attempt') => scan(0, stage, WRONG, location, { id: 'asks' });

const row = (carrier: string, events: JsonObject[], fields: JsonObject = {}): JsonObject => ({
  id: 'p1', carrier, tracking_number: 'TEST00000001', expected_delivery: null, archived_at: null,
  carrier_data: {}, tracking_events: events, ...fields,
});
const request = (parcel: JsonObject) => withEventPlaces(parcel).delivery_request as ApiDeliveryRequest | undefined;
const asks = (carrier: string, ...later: JsonObject[]) => request(row(carrier, [onItsWay(), wrong(), ...later]));

beforeEach(() => { vi.useFakeTimers({ now: ASKED + HOUR, toFake: ['Date'] }); });
afterEach(() => { vi.useRealTimers(); });

describe('who can give the carrier the right address', () => {
  it('is the recipient, on the carrier\'s own page', () => {
    expect(asks('hermes-de')).toEqual({ kind: 'address', scan: 'asks', who: 'recipient', carrier: 'hermes-de',
      url: 'https://www.myhermes.de/service/fragen/empfangen/warum-kann-meine-sendung-nicht-zugestellt-werden.html' });
  });

  it('is the sender alone for a carrier that takes it from nobody else', () => {
    expect(asks('austrian-post')).toEqual({ kind: 'address', scan: 'asks', who: 'sender', carrier: 'austrian-post' });
  });

  it('is the sender alone for a carrier that asks the sender about a wrong address, whatever else the recipient may change there', () => {
    expect(asks('dpd-de')).toEqual({ kind: 'address', scan: 'asks', who: 'sender', carrier: 'dpd-de' });
    expect(request(row('imile', [onItsWay(), wrong()], { carrier_data: { active_tracking_carrier: 'poste-italiane', destination_country: 'IT' } })))
      .toEqual({ kind: 'address', scan: 'asks', who: 'sender', carrier: 'poste-italiane' });
  });

  it('is the carrier or the shop where no carrier\'s page says who, with its customer service where it names one for it', () => {
    expect(asks('swiss-post')).toEqual({ kind: 'address', scan: 'asks', who: 'contact', carrier: 'swiss-post' });
    expect(asks('gofo')).toEqual({ kind: 'address', scan: 'asks', who: 'contact', carrier: 'gofo', url: 'https://www.gofo.com/us/customer-service' });
  });

  it('names no carrier that only passes scans on, none unknown, and none that delivers in China alone for a parcel going abroad', () => {
    expect(asks('yanwen')).toEqual({ kind: 'address', scan: 'asks', who: 'contact' });
    expect(asks('unknown')).toEqual({ kind: 'address', scan: 'asks', who: 'contact' });
    expect(request(row('sto', [onItsWay(), wrong()], { carrier_data: { destination_country: 'FR' } })))
      .toEqual({ kind: 'address', scan: 'asks', who: 'contact' });
  });

  it('is the carrier that delivers, not the one that sent the parcel off', () => {
    expect(request(row('yanwen', [onItsWay(), wrong()], { carrier_data: { active_tracking_carrier: 'royal-mail' } })))
      .toEqual({ kind: 'address', scan: 'asks', who: 'sender', carrier: 'royal-mail' });
  });

  it('is the GLS of the country the parcel is bound for, and none where that country has none', () => {
    const bound = (destination?: string, carrier = 'gls-de') => request(row(carrier, [onItsWay(),
      scan(0, 'exception', 'The parcel is stored in the parcel center. It cannot be delivered as further address information is needed.', 'Sampleville', { id: 'asks' })],
    { carrier_data: { active_tracking_carrier: carrier, ...destination ? { destination_country: destination } : {} } }));
    expect(bound('ES')).toEqual({ kind: 'address', scan: 'asks', who: 'contact', carrier: 'gls-es' });
    expect(bound('DE')).toEqual({ kind: 'address', scan: 'asks', who: 'contact', carrier: 'gls-de' });
    // A GLS that serves its neighbour too.
    expect(bound('PT', 'gls-es')).toEqual({ kind: 'address', scan: 'asks', who: 'contact', carrier: 'gls-es' });
    expect(bound('LI')).toEqual({ kind: 'address', scan: 'asks', who: 'contact', carrier: 'gls-ch' });
    expect(bound('BE')).toEqual({ kind: 'address', scan: 'asks', who: 'contact' });
    expect(bound()).toEqual({ kind: 'address', scan: 'asks', who: 'contact', carrier: 'gls-de' });
  });

  it('is the recipient for as long as the carrier\'s own page says, then its customer service or the shop', () => {
    const who = (carrier: string, moment: string) => {
      vi.setSystemTime(new Date(moment));
      return asks(carrier)?.who;
    };
    // La Poste until midnight in Paris on the day it asks, which the apps say.
    vi.setSystemTime(new Date('2026-12-08T22:59:00Z'));
    expect(asks('la-poste')).toEqual({ kind: 'address', scan: 'asks', who: 'recipient', carrier: 'la-poste',
      url: 'https://www.laposte.fr/conseils-pratiques/erreur-adresse-incomplete', until: '2026-12-08T22:59:59.999Z' });
    vi.setSystemTime(new Date('2026-12-08T23:00:00Z'));
    expect(asks('la-poste')).toEqual({ kind: 'address', scan: 'asks', who: 'contact', carrier: 'la-poste' });
    // It asks on a Tuesday: three working days end on Friday, seven on the next Wednesday, Sunday aside.
    expect([who('ecoscooting', '2026-12-11T22:00:00Z'), who('ecoscooting', '2026-12-11T23:30:00Z')]).toEqual(['recipient', 'contact']);
    expect([who('hermes-de', '2026-12-16T22:00:00Z'), who('hermes-de', '2026-12-16T23:30:00Z')]).toEqual(['recipient', 'contact']);
    // Where no page gives a limit, three weeks without a scan are one.
    expect([who('uniuni', '2026-12-28T09:00:00Z'), who('uniuni', '2026-12-29T09:00:00Z')]).toEqual(['recipient', 'contact']);
  });

  it('is the carrier or the shop for a parcel bound for a country the carrier\'s page doesn\'t serve', () => {
    const bound = (carrier: string, destination: string) => request(row(carrier, [onItsWay(), wrong()], { carrier_data: { destination_country: destination } }));
    for (const [carrier, home, abroad] of [['la-poste', 'FR', 'NL'], ['la-poste', 'RE', 'ES'], ['correos-spain', 'ES', 'PT'], ['ctt-express', 'ES', 'PT'],
      ['intelcom', 'CA', 'AU']] as const) {
      expect(bound(carrier, home)?.who, `${carrier} in ${home}`).toBe('recipient');
      expect(bound(carrier, abroad), `${carrier} to ${abroad}`).toEqual({ kind: 'address', scan: 'asks', who: 'contact', carrier });
    }
  });
});

describe('how long a request stands', () => {
  it('stays through the rest of the round that failed, and while the parcel lies where it was', () => {
    expect(asks('swiss-post', scan(3, 'exception', 'Back at the depot', 'Elsewhere'))?.scan).toBe('asks');
    expect(asks('swiss-post', scan(50, 'in_transit', 'Stored', 'Exampleton'))?.scan).toBe('asks');
    expect(asks('swiss-post', scan(50, 'exception', 'Held', ' EXAMPLETON '))?.scan).toBe('asks');
  });

  it('ends once the carrier moves on', () => {
    for (const later of [
      scan(3, 'out_for_delivery', 'With the courier', 'Exampleton'),
      scan(3, 'ready_for_pickup', 'At the pickup point', 'Exampleton'),
      scan(3, 'delivered', 'Delivered', 'Exampleton'),
      scan(3, 'in_transit', 'On its way', 'Elsewhere'),
      scan(3, 'in_transit', 'On its way'),
      scan(50, 'failed_attempt', 'Nobody was at home', 'Elsewhere'),
    ]) expect(asks('swiss-post', later), `${String(later.stage)} at ${String(later.location)}`).toBeUndefined();
    // A scan without a place says nothing of where the parcel lies.
    expect(request(row('swiss-post', [onItsWay(), wrong(null), scan(50, 'in_transit', 'On its way')]))).toBeUndefined();
  });

  it('ends where the parcel leaves the place it was at, or has a new round', () => {
    for (const words of ['Your order has been shipped from Exampleton01.', 'Your order has assigned delivery driver.']) {
      expect(asks('imile', scan(20, 'in_transit', words, 'Exampleton', { provider_event_id: 'imile:left' })), words).toBeUndefined();
    }
  });

  it('ends once the carrier has an instruction, however it words it', () => {
    expect(asks('chronopost', scan(1, 'failed_attempt', 'Instruction de livraison reçue', 'Exampleton', { provider_event_id: 'chronopost:told' }))).toBeUndefined();
  });

  it('ends once the recipient has answered, even at the same place, and stands again when the carrier asks again', () => {
    expect(asks('swiss-post', scan(3, 'exception', 'Address updated', 'Exampleton'))).toBeUndefined();
    expect(asks('swiss-post', scan(3, 'exception', 'Address updated', 'Exampleton'), scan(40, 'failed_attempt', WRONG, 'Exampleton', { id: 'again' }))?.scan)
      .toBe('again');
  });

  it('is none for a parcel archived, marked as delivered, or on its way back', () => {
    const events = () => [onItsWay(), wrong()];
    expect(request(row('swiss-post', events(), { archived_at: '2026-12-09T09:00:00Z' }))).toBeUndefined();
    expect(request(row('swiss-post', events(), { marked_delivered_at: '2026-12-09T09:00:00Z' }))).toBeUndefined();
    expect(asks('swiss-post', scan(3, 'exception', 'Returning to the sender', 'Exampleton', { return_state: 'under_way' }))).toBeUndefined();
    expect(request(row('swiss-post', [onItsWay(), { ...wrong(), return_state: 'under_way' }]))).toBeUndefined();
    // Listed under the failure of its own minute.
    expect(request(row('usps', [onItsWay(), scan(0, 'exception', 'Return to Sender Processed', 'Exampleton', { tie_order: 1, return_state: 'under_way' }),
      { ...wrong(), tie_order: 2 }]))).toBeUndefined();
  });

  it('is none for words that ask nothing', () => {
    expect(request(row('swiss-post', [onItsWay(), scan(0, 'failed_attempt', 'Nobody was at home', 'Exampleton')]))).toBeUndefined();
  });
});

describe('the page to pay a parcel\'s import charges', () => {
  const page = 'https://www.laposte.fr/frais-douane/TEST00000001';
  const served = (charges: JsonObject) => {
    const { carrier_data: data } = withEventPlaces(row('la-poste', [onItsWay()], { carrier_data: { import_charges: charges } }));
    return (data as JsonObject).import_charges;
  };

  it('is served on the carrier\'s own site while they are owed', () => {
    expect(served({ currency: 'EUR', customs: 12, payment_url: page })).toEqual({ currency: 'EUR', customs: 12, payment_url: page });
    expect(served({ currency: 'EUR', customs: 12, paid: true, payment_url: page })).toEqual({ currency: 'EUR', customs: 12, paid: true });
    expect(served({ currency: 'EUR', customs: 12, payment_url: 'https://www.laposte.fr.example.com/pay' })).toEqual({ currency: 'EUR', customs: 12 });
    expect(served({ currency: 'EUR', customs: 12 })).toEqual({ currency: 'EUR', customs: 12 });
  });

  it('is checked too where the carrier that will deliver asks for them before the parcel is with it', () => {
    const probed = (payment_url: string) => {
      const charges = { currency: 'EUR', customs: 12, payment_url };
      const { carrier_data: data } = withEventPlaces(row('china-post', [onItsWay()], {
        carrier_data: { delivery_carrier: 'la-poste', delivery_probe: { carrier: 'la-poste', listed: true, import_charges: charges } },
      }));
      return (data as JsonObject).import_charges;
    };
    expect(probed(page)).toEqual({ currency: 'EUR', customs: 12, payment_url: page });
    expect(probed('https://example.com/pay')).toEqual({ currency: 'EUR', customs: 12 });
  });
});
