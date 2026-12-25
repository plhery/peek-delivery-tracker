import { describe, expect, it } from 'vitest';
import type { CarrierResult } from 'universal-parcel-scraper';
import { firstAnswer, holdsPostcode, sameShop } from './firstAnswer';
import type { JsonObject } from './types';

const EMAIL_AT = '2026-12-01T08:00:00.000Z';
const marked = (context: JsonObject = {}): JsonObject => ({
  id: 'parcel', verify_until: '2026-12-08T08:00:00.000Z', verify_context: { email_at: EMAIL_AT, ...context },
});
const scan = (occurredAt: string, stage = 'in_transit', id = `example:${occurredAt}`): JsonObject => ({
  provider_event_id: id, stage, description: 'Parcel sorted', occurred_at: occurredAt, raw_data: {},
});
const answer = (fields: Partial<CarrierResult> = {}): CarrierResult => ({ status: 'in_transit', ...fields }) as CarrierResult;

describe('the first answer for a parcel an email added from a doubtful code', () => {
  it('says nothing of a parcel without the mark, or of an answer without a scan', () => {
    expect(firstAnswer({ id: 'parcel', verify_until: null }, answer(), [scan('2026-12-02T09:00:00Z')])).toBeNull();
    expect(firstAnswer(marked(), answer(), [])).toBeNull();
    // Peek's own row, and a stage change seen without the carrier's time, are no scans.
    expect(firstAnswer(marked(), answer(), [
      scan('2026-12-02T09:00:00Z', 'pending', 'app:registered'),
      { ...scan('2026-12-02T10:00:00Z'), raw_data: { observed_without_provider_timestamp: true } },
    ])).toBeNull();
  });

  it('confirms a parcel whose scans follow the email', () => {
    expect(firstAnswer(marked(), answer(), [scan('2026-11-30T17:00:00Z', 'accepted'), scan('2026-12-02T09:00:00Z')]))
      .toEqual({ verdict: 'confirmed' });
  });

  it('finds another shipment in scans all more than 30 days older than the email', () => {
    expect(firstAnswer(marked(), answer(), [scan('2026-10-01T09:00:00Z'), scan('2026-10-25T09:00:00Z')]))
      .toEqual({ verdict: 'contradicted', reason: 'old_scans' });
    expect(firstAnswer(marked(), answer(), [scan('2026-10-01T09:00:00Z'), scan('2026-11-02T09:00:00Z')]))
      .toEqual({ verdict: 'confirmed' });
  });

  it('finds another shipment in one delivered before the email came, beyond a day for clocks and late emails', () => {
    expect(firstAnswer(marked(), answer(), [scan('2026-11-20T09:00:00Z'), scan('2026-11-22T09:00:00Z', 'delivered')]))
      .toEqual({ verdict: 'contradicted', reason: 'delivered_before' });
    expect(firstAnswer(marked(), answer({ delivered_at: '2026-11-22T09:00:00Z' }), [scan('2026-11-21T09:00:00Z')]))
      .toEqual({ verdict: 'contradicted', reason: 'delivered_before' });
    expect(firstAnswer(marked(), answer(), [scan('2026-11-30T20:00:00Z', 'delivered')])).toEqual({ verdict: 'confirmed' });
    expect(firstAnswer(marked(), answer(), [scan('2026-12-03T09:00:00Z', 'delivered')])).toEqual({ verdict: 'confirmed' });
  });

  it('skips the date tests without the email\'s time', () => {
    expect(firstAnswer({ id: 'parcel', verify_until: '2026-12-08T08:00:00Z', verify_context: {} }, answer(),
      [scan('2026-01-01T09:00:00Z', 'delivered')])).toEqual({ verdict: 'confirmed' });
  });

  it('finds another shipment going to another country, only when both say one', () => {
    const scans = [scan('2026-12-02T09:00:00Z')];
    expect(firstAnswer(marked({ postcode: '75011', country: 'FR' }), answer({ destination_country: 'DE' }), scans))
      .toEqual({ verdict: 'contradicted', reason: 'destination_country' });
    expect(firstAnswer(marked({ postcode: '75011', country: 'FR' }), answer({ destination_country: 'fr' }), scans))
      .toEqual({ verdict: 'confirmed' });
    expect(firstAnswer(marked({ postcode: '75011' }), answer({ destination_country: 'DE' }), scans)).toEqual({ verdict: 'confirmed' });
    expect(firstAnswer(marked({ country: 'FR' }), answer({ destination_country_name: 'Germany' }), scans)).toEqual({ verdict: 'confirmed' });
  });

  it('finds another shipment addressed to another postcode, only when the carrier shows one', () => {
    const scans = [scan('2026-12-02T09:00:00Z')];
    const to = (receiver_address: string) => firstAnswer(marked({ postcode: '75011', country: 'FR' }), answer({ receiver_address }), scans);
    expect(to('12 Rue Example\n69002 Lyon')).toEqual({ verdict: 'contradicted', reason: 'destination_postcode' });
    expect(to('12 Rue Example\n75011 Paris')).toEqual({ verdict: 'confirmed' });
    expect(to('75***')).toEqual({ verdict: 'confirmed' });
  });

  it('tells nothing by the address of a parcel sent to a pickup point, which may be the point\'s', () => {
    expect(firstAnswer(marked({ postcode: '75011', country: 'FR' }), answer({
      receiver_address: 'Example Relay\n12 Rue Example\n69002 Lyon', pickup_point: 'Example Relay, 12 Rue Example, 69002 Lyon',
    }), [scan('2026-12-02T09:00:00Z')])).toEqual({ verdict: 'confirmed' });
  });

  it('confirms a parcel another sender sends, as a marketplace\'s seller or a warehouse, and says so', () => {
    const scans = [scan('2026-12-02T09:00:00Z')];
    const from = (sender_name?: string | null) => firstAnswer(marked({ shop: 'Example Shop' }), answer({ sender_name }), scans);
    expect(from('Other Retail GmbH')).toEqual({ verdict: 'confirmed', otherSender: true });
    expect(from('EXAMPLE SHOP B.V.')).toEqual({ verdict: 'confirmed' });
    expect(from(undefined)).toEqual({ verdict: 'confirmed' });
    expect(from(null)).toEqual({ verdict: 'confirmed' });
    // The other tests hold whoever sends it.
    expect(firstAnswer(marked({ shop: 'Example Shop' }), answer({ sender_name: 'Other Retail GmbH' }), [scan('2026-10-01T09:00:00Z')]))
      .toEqual({ verdict: 'contradicted', reason: 'old_scans' });
  });
});

describe('an address the carrier shows, against the email\'s postcode', () => {
  it('holds it wherever it stands, with or without its space', () => {
    expect(holdsPostcode('Example Street 1\n1012 AB Amsterdam', '1012AB')).toBe(true);
    expect(holdsPostcode('1012AB AMSTERDAM', '1012 AB')).toBe(true);
    expect(holdsPostcode('Paris 75011', '75011')).toBe(true);
    expect(holdsPostcode('Example Street 1\nB-1000 Brussel', '1000')).toBe(true);
    expect(holdsPostcode('Rua Exemplo 1\n1000-001 Lisboa', '1000-001')).toBe(true);
  });

  it('holds another where an address puts a postcode', () => {
    expect(holdsPostcode('Example Street 1\n2000 Antwerpen', '1000')).toBe(false);
    expect(holdsPostcode('Rue Exemple 16, 2000 Antwerpen', '1000')).toBe(false);
    expect(holdsPostcode('80331', '10115')).toBe(false);
    expect(holdsPostcode('Example Street 1\nD-80331 München', '10115')).toBe(false);
  });

  it('tells nothing of a masked address, a street\'s number or a postcode of another shape', () => {
    expect(holdsPostcode('Example Street 1\n80*** München', '10115')).toBeNull();
    expect(holdsPostcode('Example Street 1\n80XXX', '10115')).toBeNull();
    // On one line, a number after the street's name may be its house's.
    expect(holdsPostcode('Rue Exemple 2000', '1000')).toBeNull();
    expect(holdsPostcode('Example Street 2000\nBrussel', '1000')).toBeNull();
    expect(holdsPostcode('Example Street 1\n1012 Amsterdam', '1012 AB')).toBeNull();
    expect(holdsPostcode('Paris', '75011')).toBeNull();
  });
});

describe('the sender the carrier names, against the email\'s shop', () => {
  it('is the shop under its legal form, in other capitals or accents, or by a word they share', () => {
    expect(sameShop('Example Shop GmbH', 'Example Shop')).toBe(true);
    expect(sameShop('EXAMPLE-SHOP.COM', 'example shop')).toBe(true);
    expect(sameShop('Exämple Retail SE', 'Example')).toBe(true);
    expect(sameShop('Example Logistics Centre', 'Example Fashion')).toBe(true);
  });

  it('is another shop when they share nothing', () => {
    expect(sameShop('Other Retail Ltd', 'Example Shop')).toBe(false);
  });

  it('tells nothing of a masked sender or a name too short', () => {
    expect(sameShop('E***** S***', 'Example Shop')).toBeNull();
    expect(sameShop('AB', 'Example Shop')).toBeNull();
    expect(sameShop('GmbH', 'Example Shop')).toBeNull();
  });
});
