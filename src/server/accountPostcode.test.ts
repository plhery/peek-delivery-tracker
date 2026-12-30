import { describe, expect, it } from 'vitest';
import { IndeterminateError, TransportError } from 'universal-parcel-scraper';
import type { StepRecord } from 'universal-parcel-scraper/node';
import {
  accountPostcodeFor, accountPostcodeWrite, askedPostcodeCarrier, askedPostcodeWrite, devicePostcodes, handoffPostcodeFound, handoffPostcodeMark, handoffPostcodeMissed, nextHandoffPostcodeMark,
  postcodeCleared, postcodeGiver, refusedPostcodeWrite, settingsPostcodeChosen, typedHandoffPostcode, waitsForPickupPostcode, wantsAccountPostcode,
  wantsHandoffPostcode,
} from './accountPostcode';
import { carrierRequirements } from '../lib/carriers';
import type { JsonObject } from './types';

const parcel = (values: JsonObject = {}): JsonObject => ({
  id: 'parcel', user_id: 'owner', carrier: 'dpd', tracking_number: '06080000000001', current_stage: 'in_transit',
  dpd_postcode: null, archived_at: null, carrier_data: {}, tracking_generation: 'generation', ...values,
});

describe('account postcode', () => {
  it('is given to an open account parcel whose carrier shows more with it', () => {
    expect(wantsAccountPostcode(parcel(), 'dpd')).toBe(true);
    expect(wantsAccountPostcode(parcel({ carrier: 'unknown' }), 'dpd')).toBe(true);
    // A carrier that needs it for some parcels only asks for those.
    expect(wantsAccountPostcode(parcel({ carrier: 'dhl', tracking_number: '000000000012' }), 'dhl')).toBe(false);
    expect(wantsAccountPostcode(parcel(), 'unknown')).toBe(false);
    expect(wantsAccountPostcode(parcel({ user_id: null }), 'dpd')).toBe(false);
    expect(wantsAccountPostcode(parcel({ one_off: true }), 'dpd')).toBe(false);
    expect(wantsAccountPostcode(parcel({ archived_at: '2026-10-01T00:00:00Z' }), 'dpd')).toBe(false);
    expect(wantsAccountPostcode(parcel({ current_stage: 'delivered' }), 'dpd')).toBe(false);
    expect(wantsAccountPostcode(parcel({ dpd_postcode: '8000' }), 'dpd')).toBe(false);
    // Once given, a postcode the owner cleared stays cleared.
    expect(wantsAccountPostcode(parcel({ carrier_data: { account_postcode: true } }), 'dpd')).toBe(false);
    // So does one the owner typed and cleared, which the database marks.
    expect(wantsAccountPostcode(parcel({ carrier_data: { account_postcode: false } }), 'dpd')).toBe(false);
    expect(postcodeCleared(parcel({ carrier_data: { account_postcode: false } }))).toBe(true);
    expect(postcodeCleared(parcel({ carrier_data: { account_postcode: true } }))).toBe(false);
    expect(postcodeCleared(parcel())).toBe(false);
  });

  it('is given to a guest\'s lookup from their device, never to a one-off parcel of an account\'s', () => {
    const lookup = (values: JsonObject = {}) => parcel({ user_id: null, one_off: true, ...values });
    expect(postcodeGiver(parcel())).toBe('account');
    expect(postcodeGiver(lookup())).toBe('device');
    expect(postcodeGiver(parcel({ one_off: true }))).toBeNull();
    expect(postcodeGiver(parcel({ user_id: null }))).toBeNull();
    expect(wantsAccountPostcode(lookup(), 'dpd')).toBe(true);
    expect(wantsAccountPostcode(lookup({ current_stage: 'delivered' }), 'dpd')).toBe(false);
    expect(wantsAccountPostcode(lookup({ dpd_postcode: '8000' }), 'dpd')).toBe(false);
    expect(wantsAccountPostcode(lookup({ carrier_data: { account_postcode: true } }), 'dpd')).toBe(false);
    // The device's postcode reads as the one saved in Settings: given to a carrier that serves its country.
    const kept = devicePostcodes({ postcode: '8001', country: 'CH' });
    expect(devicePostcodes(null)).toEqual([]);
    expect(accountPostcodeWrite(lookup(), kept)).toEqual({ dpd_postcode: '8001', last_synced_at: null, sync_status: 'pending',
      sync_error: null, carrier_data: { account_postcode: true } });
    expect(accountPostcodeWrite(lookup({ carrier: 'dpd-de' }), kept)).toBeNull();
    const routing = { version: 1, input_needed: { carrier: 'gls-de', field: 'dpdPostcode' } };
    const asked = lookup({ carrier: 'unknown', tracking_number: '123459999981', current_stage: 'pending', carrier_data: { routing } });
    expect(askedPostcodeCarrier(asked)).toBe('gls-de');
    expect(askedPostcodeWrite(asked, devicePostcodes({ postcode: '10117', country: 'DE' })))
      .toMatchObject({ carrier: 'gls-de', dpd_postcode: '10117', carrier_data: { account_postcode: true } });
  });

  it('wants one for a carrier whose form asks for it, when its lookup without one shows less', () => {
    const number = '123459999981';
    expect(wantsAccountPostcode(parcel({ carrier: 'gls-de', tracking_number: number }), 'gls-de'))
      .toBe(carrierRequirements('gls-de', number).some(({ showsMore }) => showsMore === true));
  });

  it('gives the latest postcode given the same carrier, else the latest the carrier takes', () => {
    const given = [
      { carrier: 'colis-prive', dpd_postcode: '75001' },
      { carrier: 'dpd', dpd_postcode: '8000' },
    ];
    expect(accountPostcodeWrite(parcel({ carrier_data: { routing: { confirmed_carrier: 'dpd', last_success_at: 'x' } } }), given))
      .toEqual({
        dpd_postcode: '8000', last_synced_at: null, sync_status: 'pending', sync_error: null,
        carrier_data: { account_postcode: true, routing: { confirmed_carrier: 'dpd', last_success_at: 'x', confirmed_postcode: '8000' } },
      });
    // Another carrier's postcode, from France: DPD Switzerland takes any country's, and reads the postcode alone.
    expect(accountPostcodeWrite(parcel(), given.slice(0, 1))).toEqual({
      dpd_postcode: '75001', last_synced_at: null, sync_status: 'pending', sync_error: null, carrier_data: { account_postcode: true },
    });
    // DPD Germany takes German postcodes only.
    expect(accountPostcodeWrite(parcel({ carrier: 'dpd-de' }), given)).toBeNull();
    expect(accountPostcodeWrite(parcel({ carrier: 'dpd-de' }), [...given, {
      carrier: 'dpd', dpd_postcode: '10115', postcode_country: { postcode: '10115', country: 'DE' },
    }])).toMatchObject({ dpd_postcode: '10115', carrier_data: { account_postcode: true } });
  });

  it('finds the same carrier\'s postcode behind many other parcels', () => {
    // Thirty newer parcels at another carrier, all at one French address, then the one given DPD.
    const given = [...Array.from({ length: 30 }, () => ({ carrier: 'colis-prive', dpd_postcode: '75001' })),
      { carrier: 'dpd', dpd_postcode: '8000' }];
    expect(accountPostcodeFor('dpd', '06080000000001', given)).toEqual({ postcode: '8000', country: null });
  });

  it('leaves out a postcode a carrier refused', () => {
    expect(accountPostcodeWrite(parcel(), [
      { carrier: 'dpd', dpd_postcode: '8000', dpd_postcode_verified: false },
      { carrier: 'spring-gds', dpd_postcode: '1011 AB', postcode_refused: { carrier: 'spring-gds' } },
    ])).toBeNull();
    expect(accountPostcodeWrite(parcel({ current_stage: 'delivered' }), [{ carrier: 'dpd', dpd_postcode: '8000' }])).toBeNull();
  });

  it('files a parcel a carrier asks the postcode for under it, with the one the account gave that carrier', () => {
    const routing = { version: 1, input_needed: { carrier: 'gls-de', field: 'dpdPostcode' } };
    const asked = (values: JsonObject = {}) => parcel({ carrier: 'unknown', tracking_number: '123459999981', current_stage: 'pending',
      carrier_data: { routing }, ...values });
    const given = [{ carrier: 'dpd', dpd_postcode: '8000' }, { carrier: 'gls-de', dpd_postcode: '10115' }];
    expect(askedPostcodeCarrier(asked())).toBe('gls-de');
    expect(askedPostcodeWrite(asked({ carrier_data: { routing, active_tracking_carrier: 'dhl' } }), given)).toEqual({
      carrier: 'gls-de', dpd_postcode: '10115', last_synced_at: null, sync_status: 'pending', sync_error: null,
      carrier_data: { account_postcode: true, routing },
    });
    // Filed under the asking carrier already, it keeps its carrier.
    expect(askedPostcodeWrite(asked({ carrier: 'gls-de' }), given)).toEqual({
      dpd_postcode: '10115', last_synced_at: null, sync_status: 'pending', sync_error: null, carrier_data: { account_postcode: true, routing },
    });
    // Never another carrier's postcode: it may be another address.
    expect(askedPostcodeWrite(asked(), given.slice(0, 1))).toBeNull();
    expect(askedPostcodeWrite(asked(), [{ carrier: 'gls-de', dpd_postcode: '10115', dpd_postcode_verified: false }])).toBeNull();
    // Nothing asked, or not the postcode.
    expect(askedPostcodeCarrier(parcel({ carrier: 'unknown' }))).toBeNull();
    expect(askedPostcodeCarrier(asked({ carrier_data: { routing: { input_needed: { carrier: 'gls-de', field: 'trackingUrl' } } } }))).toBeNull();
    // Filed by its owner under another carrier, or holding their link or phone digits.
    expect(askedPostcodeCarrier(asked({ carrier: 'dhl' }))).toBeNull();
    expect(askedPostcodeCarrier(asked({ tracking_url: 'https://example.com/track' }))).toBeNull();
    expect(askedPostcodeCarrier(asked({ phone_digits: '1234' }))).toBeNull();
    // A lookup's, an archived or delivered one, one with a postcode, and one given or cleared before.
    expect(askedPostcodeCarrier(asked({ user_id: null }))).toBeNull();
    expect(askedPostcodeCarrier(asked({ one_off: true }))).toBeNull();
    expect(askedPostcodeCarrier(asked({ archived_at: '2026-10-01T00:00:00Z' }))).toBeNull();
    expect(askedPostcodeCarrier(asked({ current_stage: 'delivered' }))).toBeNull();
    expect(askedPostcodeCarrier(asked({ dpd_postcode: '10115' }))).toBeNull();
    expect(askedPostcodeCarrier(asked({ carrier_data: { routing, account_postcode: true } }))).toBeNull();
    expect(askedPostcodeCarrier(asked({ carrier_data: { routing, account_postcode: false } }))).toBeNull();
  });

  it('offers PostNL the postcode given it last, else the latest Dutch one', () => {
    // A Dutch postcode is from PostNL's home: it keeps no country.
    const number = '3SABCD000000001';
    expect(accountPostcodeFor('spring-gds', number, [
      { carrier: 'dpd', dpd_postcode: '8000' },
      { carrier: 'gls-nl', dpd_postcode: '1011 AB', postcode_country: { postcode: '1011 AB', country: 'NL' } },
      { carrier: 'spring-gds', dpd_postcode: '2511 CV' },
    ])).toEqual({ postcode: '2511 CV', country: null });
    expect(accountPostcodeFor('spring-gds', number, [{ carrier: 'spring-gds', dpd_postcode: '1011 AB' }]))
      .toEqual({ postcode: '1011 AB', country: null });
    expect(accountPostcodeFor('spring-gds', number, [{ carrier: 'spring-gds', dpd_postcode: '1011 AB', postcode_refused: { carrier: 'spring-gds' } }]))
      .toBeNull();
    expect(accountPostcodeFor('spring-gds', number, [{ carrier: 'dpd', dpd_postcode: '10115', postcode_country: { postcode: '10115', country: 'DE' } }]))
      .toEqual({ postcode: '10115', country: 'DE' });
  });

  it('gives a carrier that reads the country only a postcode whose country is known', () => {
    const number = '3SABCD000000001';
    // DPD Switzerland, DHL Germany and GLS Netherlands take any country's postcode: a French one given them is not
    // Swiss, German or Dutch.
    for (const carrier of ['dpd', 'dhl', 'gls-nl']) {
      expect(accountPostcodeFor('spring-gds', number, [{ carrier, dpd_postcode: '75001' }])).toBeNull();
      expect(accountPostcodeFor('mondial-relay', '40283715', [{ carrier, dpd_postcode: '75001' }])).toBeNull();
    }
    // DPD Germany takes German postcodes only.
    expect(accountPostcodeFor('spring-gds', number, [{ carrier: 'dpd-de', dpd_postcode: '10115' }])).toEqual({ postcode: '10115', country: 'DE' });
    // A carrier that reads the postcode alone still takes it by its shape.
    expect(accountPostcodeFor('gls-ch', '999999999916', [{ carrier: 'dpd', dpd_postcode: '8000' }])).toEqual({ postcode: '8000', country: null });
  });

  it('gives the delivery postcode saved in Settings first, to any carrier that serves its country and takes its shape', () => {
    const settings = (postcode: string, country: string) => ({ settings: true, dpd_postcode: postcode, postcode_country: country });
    const given = [{ carrier: 'dpd', dpd_postcode: '8000' }];
    // Ahead of the one given the same carrier.
    expect(accountPostcodeFor('dpd', '06080000000001', [settings('8001', 'CH'), ...given])).toEqual({ postcode: '8001', country: null, settings: true });
    expect(settingsPostcodeChosen('dpd', '06080000000001', [settings('8001', 'CH'), ...given])).toBe(true);
    expect(accountPostcodeWrite(parcel(), [settings('8001', 'CH'), ...given])).toMatchObject({ dpd_postcode: '8001', carrier_data: { account_postcode: true } });
    // DPD Switzerland reads the postcode alone and takes any country's.
    expect(accountPostcodeFor('dpd', '06080000000001', [settings('75001', 'FR'), ...given])).toMatchObject({ postcode: '75001', settings: true });
    // DPD Germany takes German postcodes only: a Swiss one is not its shape, and a French one, though it has five
    // digits, is not from its country. The parcels' postcodes come next.
    const german = [{ carrier: 'dpd', dpd_postcode: '10115', postcode_country: { postcode: '10115', country: 'DE' } }];
    expect(accountPostcodeFor('dpd-de', '06080000000001', [settings('8001', 'CH'), ...german])).toEqual({ postcode: '10115', country: null });
    expect(accountPostcodeFor('dpd-de', '06080000000001', [settings('75001', 'FR'), ...german])).toEqual({ postcode: '10115', country: null });
    expect(settingsPostcodeChosen('dpd-de', '06080000000001', [settings('75001', 'FR'), ...german])).toBe(false);
    expect(accountPostcodeFor('dpd-de', '06080000000001', [settings('10117', 'DE'), ...german])).toMatchObject({ postcode: '10117', settings: true });
    // A carrier that reads the country takes it with its country, from one it serves.
    expect(accountPostcodeFor('spring-gds', '3SABCD000000001', [settings('10115', 'DE')])).toEqual({ postcode: '10115', country: 'DE', settings: true });
    expect(accountPostcodeFor('spring-gds', '3SABCD000000001', [settings('1011 AB', 'NL')])).toEqual({ postcode: '1011 AB', country: null, settings: true });
  });

  it('files a parcel a carrier asks the postcode for with the one saved in Settings, before the one given that carrier', () => {
    const routing = { version: 1, input_needed: { carrier: 'gls-de', field: 'dpdPostcode' } };
    const asked = parcel({ carrier: 'unknown', tracking_number: '123459999981', current_stage: 'pending', carrier_data: { routing } });
    expect(askedPostcodeWrite(asked, [
      { settings: true, dpd_postcode: '10117', postcode_country: 'DE' },
      { carrier: 'dpd', dpd_postcode: '8000' },
      { carrier: 'gls-de', dpd_postcode: '10115' },
    ])).toMatchObject({ carrier: 'gls-de', dpd_postcode: '10117', carrier_data: { account_postcode: true } });
    // GLS Germany takes any country's postcode: a Swiss one goes too.
    expect(askedPostcodeWrite(asked, [
      { settings: true, dpd_postcode: '8001', postcode_country: 'CH' },
      { carrier: 'gls-de', dpd_postcode: '10115' },
    ])).toMatchObject({ dpd_postcode: '8001' });
  });

  it('gives none of several to a carrier that does not say when one is wrong, but the one saved in Settings', () => {
    const asked = (carrier: string, number: string) => parcel({ carrier, tracking_number: number, current_stage: 'pending',
      carrier_data: { routing: { version: 1, input_needed: { carrier, field: 'dpdPostcode' } } } });
    // Mondial Relay finds no parcel with a wrong postcode. The one it is given is noted.
    const relay = asked('mondial-relay', '40283715');
    const france = (postcode: string, more: JsonObject = {}) => ({ carrier: 'mondial-relay', dpd_postcode: postcode, ...more });
    const others = [{ carrier: 'dpd', dpd_postcode: '8000' }, { carrier: 'gls-de', dpd_postcode: '10115' }];
    expect(askedPostcodeWrite(relay, [...others, france('75001'), france('75001')])).toMatchObject({ dpd_postcode: '75001',
      carrier_data: { account_postcode: true, routing: { given_postcode: { carrier: 'mondial-relay', postcode: '75001' } } } });
    expect(askedPostcodeWrite(relay, [france('75001'), france('69001')])).toBeNull();
    // One it refused was given it all the same: it may only not have known that parcel yet.
    expect(askedPostcodeWrite(relay, [france('75001'), france('69001', { postcode_refused: { carrier: 'mondial-relay' } })])).toBeNull();
    const settings = { settings: true, dpd_postcode: '13001', postcode_country: 'FR' };
    expect(askedPostcodeWrite(relay, [settings, france('75001'), france('69001')])).toMatchObject({ dpd_postcode: '13001',
      carrier_data: { routing: { given_postcode: { postcode: '13001' } } } });
    // GLS Germany says so: it is given the last one, as before, and nothing is noted.
    const german = askedPostcodeWrite(asked('gls-de', '123459999981'), [{ carrier: 'gls-de', dpd_postcode: '10115' }, { carrier: 'gls-de', dpd_postcode: '20095' }]);
    expect(german).toMatchObject({ dpd_postcode: '10115' });
    expect((german!.carrier_data as JsonObject).routing).not.toHaveProperty('given_postcode');
  });

  it('leaves out a postcode that cannot be from the country stored with it', () => {
    const stored = (postcode: string, country: string, carrier = 'spring-gds') => (
      { carrier, dpd_postcode: postcode, postcode_country: { postcode, country } });
    const number = '3SABCD000000001';
    // Four digits are no German postcode: its field had started on Germany.
    expect(accountPostcodeFor('spring-gds', number, [stored('0150', 'DE')])).toBeNull();
    expect(accountPostcodeFor('dpd', '06080000000001', [stored('0150', 'DE')])).toBeNull();
    expect(accountPostcodeFor('spring-gds', number, [stored('0150', 'DE'), stored('0150', 'NO')])).toEqual({ postcode: '0150', country: 'NO' });
    // PostNL's own without a country is Dutch.
    expect(accountPostcodeFor('spring-gds', number, [{ carrier: 'spring-gds', dpd_postcode: '10115' }])).toBeNull();
    expect(accountPostcodeFor('spring-gds', number, [{ carrier: 'spring-gds', dpd_postcode: '1011' }])).toEqual({ postcode: '1011', country: null });
    // Heppner reads the postcode alone, French or Swiss, and Paack a Spanish or Portuguese one: each is given its own
    // again, and PostNL only the one whose form names its country.
    expect(accountPostcodeFor('heppner', '40283715', [{ carrier: 'heppner', dpd_postcode: '8000' }])).toMatchObject({ postcode: '8000' });
    expect(accountPostcodeFor('spring-gds', number, [{ carrier: 'heppner', dpd_postcode: '8000' }])).toBeNull();
    expect(accountPostcodeFor('spring-gds', number, [{ carrier: 'paack', dpd_postcode: '1000-001' }])).toEqual({ postcode: '1000-001', country: 'PT' });
  });

  it('leaves out the postcode of a parcel that goes to another country', () => {
    const to = (country: string | null) => parcel(country ? { carrier_data: { destination_country: country } } : {});
    const given = [{ carrier: 'dpd', dpd_postcode: '8000', destination_country: 'CH' }, { carrier: 'dpd', dpd_postcode: '1010', destination_country: 'AT' }];
    expect(accountPostcodeWrite(to('CH'), given)).toMatchObject({ dpd_postcode: '8000' });
    expect(accountPostcodeWrite(to('AT'), given)).toMatchObject({ dpd_postcode: '1010' });
    expect(accountPostcodeWrite(to('DE'), given)).toBeNull();
    // Either country unknown, nothing speaks against it.
    expect(accountPostcodeWrite(to(null), given)).toMatchObject({ dpd_postcode: '8000' });
    expect(accountPostcodeWrite(to('DE'), [{ carrier: 'dpd', dpd_postcode: '8000', destination_country: null }])).toMatchObject({ dpd_postcode: '8000' });
    // The one saved in Settings is no parcel's.
    expect(accountPostcodeWrite(to('DE'), [{ settings: true, dpd_postcode: '8001', postcode_country: 'CH' }, ...given])).toMatchObject({ dpd_postcode: '8001' });
  });
});

describe('postcode that names where a parcel waits', () => {
  /** DHL's parcel at a branch or Packstation it has not named. */
  const waiting = (values: JsonObject = {}): JsonObject => parcel({ carrier: 'dhl', tracking_number: '00340434161094000001',
    current_stage: 'ready_for_pickup', ...values });

  it('is wanted only while the parcel waits at a place its carrier has not named', () => {
    expect(waitsForPickupPostcode(waiting(), 'dhl')).toBe(true);
    expect(wantsAccountPostcode(waiting(), 'dhl')).toBe(true);
    // A twelve-digit number too, which DHL can ask the postcode of for another reason.
    expect(wantsAccountPostcode(waiting({ tracking_number: '000000000012' }), 'dhl')).toBe(true);
    for (const current_stage of ['pending', 'in_transit', 'out_for_delivery', 'delivered', 'returned']) {
      expect(wantsAccountPostcode(waiting({ current_stage }), 'dhl'), current_stage).toBe(false);
    }
    expect(wantsAccountPostcode(waiting({ carrier_data: { pickup_point: 'Packstation 101\nBeispielstr. 1\n10115 Berlin' } }), 'dhl')).toBe(false);
    expect(wantsAccountPostcode(waiting({ carrier_data: { pickup_point: ' ' } }), 'dhl')).toBe(true);
    // Given or cleared before, or a parcel that waits at a carrier which names no place with it.
    expect(wantsAccountPostcode(waiting({ dpd_postcode: '10115' }), 'dhl')).toBe(false);
    expect(wantsAccountPostcode(waiting({ carrier_data: { account_postcode: false } }), 'dhl')).toBe(false);
    expect(waitsForPickupPostcode(waiting({ carrier: 'ups' }), 'ups')).toBe(false);
    expect(waitsForPickupPostcode(waiting(), 'unknown')).toBe(false);
  });

  it('is not wanted for a place of another carrier\'s, of which it would tell DHL nothing', () => {
    const wanted = (carrier_data: JsonObject) => wantsAccountPostcode(waiting({ carrier_data }), 'dhl');
    // Handed to PostNord, which has it at its own counter, or going abroad, where a partner has it before Peek follows it there.
    expect(wanted({ original_carrier: 'dhl', active_tracking_carrier: 'postnord' })).toBe(false);
    expect(wanted({ destination_country: 'PL' })).toBe(false);
    // DHL's own, one an earlier leg answered for last, and one another carrier handed to DHL.
    expect(wanted({ original_carrier: 'dhl', active_tracking_carrier: 'dhl', destination_country: 'DE' })).toBe(true);
    expect(wanted({ active_tracking_carrier: 'cainiao' })).toBe(true);
    expect(wanted({ original_carrier: 'cainiao', active_tracking_carrier: 'dhl' })).toBe(true);
  });

  it('comes from the carrier\'s own country, or was given that carrier before', () => {
    const chosen = (given: JsonObject[], values: JsonObject = {}) => accountPostcodeWrite(waiting(values), given)?.dpd_postcode;
    expect(accountPostcodeWrite(waiting(), [{ settings: true, dpd_postcode: '10115', postcode_country: 'DE' }])).toEqual({
      dpd_postcode: '10115', last_synced_at: null, sync_status: 'pending', sync_error: null, carrier_data: { account_postcode: true } });
    expect(chosen([{ carrier: 'dpd-de', dpd_postcode: '20095' }])).toBe('20095');
    expect(chosen([{ carrier: 'dhl', dpd_postcode: '50667' }])).toBe('50667');
    // Five digits from France, a Swiss postcode, one whose country nobody knows, and one DHL refused.
    expect(chosen([{ settings: true, dpd_postcode: '75001', postcode_country: 'FR' }])).toBeUndefined();
    expect(chosen([{ carrier: 'colis-prive', dpd_postcode: '75001' }])).toBeUndefined();
    expect(chosen([{ settings: true, dpd_postcode: '8001', postcode_country: 'CH' }])).toBeUndefined();
    expect(chosen([{ carrier: 'unknown', dpd_postcode: '10115' }])).toBeUndefined();
    expect(chosen([{ carrier: 'dhl', dpd_postcode: '10115', dpd_postcode_verified: false }])).toBeUndefined();
    // The German one behind another.
    expect(chosen([{ settings: true, dpd_postcode: '8001', postcode_country: 'CH' }, { carrier: 'dpd-de', dpd_postcode: '20095' }])).toBe('20095');
    // Its device's, for a guest's lookup.
    expect(chosen(devicePostcodes({ postcode: '10115', country: 'DE' }), { user_id: null, one_off: true })).toBe('10115');
    expect(chosen(devicePostcodes({ postcode: '75001', country: 'FR' }), { user_id: null, one_off: true })).toBeUndefined();
  });

  it('is taken back once refused, when nobody typed it for this parcel', () => {
    const refused = (values: JsonObject = {}, data: JsonObject = {}): JsonObject => waiting({ dpd_postcode: '10115',
      carrier_data: { account_postcode: true, dpd_postcode_verified: false, current: 'kept',
        routing: { confirmed_carrier: 'dhl', confirmed_postcode: '10115' }, ...data }, ...values });
    expect(refusedPostcodeWrite(refused())).toEqual({ dpd_postcode: null,
      carrier_data: { account_postcode: true, current: 'kept', routing: { confirmed_carrier: 'dhl' } } });
    // Accepted, not checked yet, typed by the owner, or a guest's own, which their page shows and lets them correct.
    expect(refusedPostcodeWrite(refused({}, { dpd_postcode_verified: true }))).toBeNull();
    expect(refusedPostcodeWrite(refused({}, { dpd_postcode_verified: null }))).toBeNull();
    expect(refusedPostcodeWrite(refused({}, { account_postcode: null }))).toBeNull();
    expect(refusedPostcodeWrite(refused({ user_id: null, one_off: true }))).toBeNull();
    // Handed over since: taken back all the same.
    expect(refusedPostcodeWrite(refused({}, { original_carrier: 'dhl', active_tracking_carrier: 'postnord' }))).toMatchObject({ dpd_postcode: null });
    // DPD's stays: its page says that it was refused.
    expect(refusedPostcodeWrite(refused({ carrier: 'dpd', tracking_number: '06080000000001' }))).toBeNull();
    expect(refusedPostcodeWrite(waiting())).toBeNull();
  });
});

describe('handoff postcode', () => {
  const number = '3SABCD000000001';
  const step = (values: Partial<StepRecord>): StepRecord => ({ carrier: 'spring-gds', step: 'domestic', attempt: 1, outcome: 'ok',
    errorType: null, durationMs: 1, fallbackFrom: null, fallbackReason: null, fallbackErrorType: null, ...values });

  it('is wanted for an account\'s parcel, or a guest\'s lookup, at PostNL under a number its domestic tracker holds', () => {
    expect(wantsHandoffPostcode(parcel({ carrier: 'aliexpress' }), 'spring-gds', number)).toBe(true);
    expect(wantsHandoffPostcode(parcel({ carrier: 'aliexpress', user_id: null, one_off: true }), 'spring-gds', number)).toBe(true);
    // A parcel of no account, an account's one-off, a number PostNL takes no postcode for, a carrier that says nothing of one.
    expect(wantsHandoffPostcode(parcel({ carrier: 'aliexpress', user_id: null }), 'spring-gds', number)).toBe(false);
    expect(wantsHandoffPostcode(parcel({ carrier: 'aliexpress', one_off: true }), 'spring-gds', number)).toBe(false);
    expect(wantsHandoffPostcode(parcel({ carrier: 'aliexpress' }), 'spring-gds', '3SABCD0000000001')).toBe(false);
    expect(wantsHandoffPostcode(parcel({ carrier: 'dpd-be' }), 'dpd', '05200000000001')).toBe(false);
  });

  it('takes the postcode typed for that leg, else the parcel\'s own, when PostNL takes it', () => {
    const leg = { universal_input: { number: number.toLowerCase(), postcode: '2511 cv' } };
    expect(typedHandoffPostcode(parcel({ dpd_postcode: '1011 AB', carrier_data: leg }), 'spring-gds', number))
      .toEqual({ postcode: '2511 CV', country: null });
    expect(typedHandoffPostcode(parcel({ dpd_postcode: '1011 AB', carrier_data: { universal_input: { number: 'other', postcode: '2511 CV' } } }),
      'spring-gds', number)).toEqual({ postcode: '1011 AB', country: null });
    expect(typedHandoffPostcode(parcel({ dpd_postcode: '12/34' }), 'spring-gds', number)).toBeNull();
    expect(typedHandoffPostcode(parcel(), 'spring-gds', number)).toBeNull();
  });

  it('reads the mark for its carrier and number alone', () => {
    const mark = { carrier: 'spring-gds', number, postcode: '1011 AB', country: 'NL', found: false };
    expect(handoffPostcodeMark(parcel({ carrier_data: { handoff_postcode: mark } }), 'spring-gds', number.toLowerCase())).toEqual(mark);
    expect(handoffPostcodeMark(parcel({ carrier_data: { handoff_postcode: mark } }), 'spring-gds', '3SABCD000000002')).toBeNull();
    expect(handoffPostcodeMark(parcel({ carrier_data: { handoff_postcode: { ...mark, found: 'no' } } }), 'spring-gds', number)).toBeNull();
  });

  it('counts a postcode\'s misses in a row, and keeps it back until its one more try 6 h later', () => {
    const asked = { carrier: 'spring-gds', number, postcode: '1011 AB', country: null };
    const at = new Date('2026-11-18T09:00:00Z');
    const first = nextHandoffPostcodeMark(null, { ...asked, found: false }, at);
    expect(first).toEqual({ ...asked, found: false, at: '2026-11-18T09:00:00.000Z', misses: 1 });
    expect(handoffPostcodeMark(parcel({ carrier_data: { handoff_postcode: first } }), 'spring-gds', number)).toEqual(first);
    expect(handoffPostcodeMissed(first, '1011 AB', new Date('2026-11-18T14:59:59Z'))).toBe(true);
    expect(handoffPostcodeMissed(first, '1011 AB', new Date('2026-11-18T15:00:00Z'))).toBe(false);
    expect(handoffPostcodeMissed(first, '2511 CV', at)).toBe(false);
    const second = nextHandoffPostcodeMark(first, { ...asked, found: false }, new Date('2026-11-18T15:00:00Z'));
    expect(second.misses).toBe(2);
    expect(handoffPostcodeMissed(second, '1011 AB', new Date('2026-11-25T09:00:00Z'))).toBe(true);
    // Another postcode's miss counts on its own; a find ends the count.
    expect(nextHandoffPostcodeMark(second, { ...asked, postcode: '2511 CV', found: false }, at).misses).toBe(1);
    const found = nextHandoffPostcodeMark(second, { ...asked, found: true }, at);
    expect(found).toEqual({ ...asked, found: true, at: '2026-11-18T09:00:00.000Z' });
    expect(handoffPostcodeMissed(found, '1011 AB', at)).toBe(false);
    // A miss kept before misses were counted is tried once more at once.
    expect(handoffPostcodeMissed({ ...asked, found: false }, '1011 AB', at)).toBe(false);
  });

  it('keeps saying a guest\'s device postcode was sent for that carrier and number', () => {
    const asked = { carrier: 'spring-gds', number, postcode: '1011 AB', country: null };
    const at = new Date('2026-11-18T09:00:00Z');
    const device = nextHandoffPostcodeMark(null, { ...asked, found: true, device: true }, at);
    expect(device).toEqual({ ...asked, found: true, device: true, at: '2026-11-18T09:00:00.000Z' });
    expect(handoffPostcodeMark(parcel({ carrier_data: { handoff_postcode: device } }), 'spring-gds', number)).toEqual(device);
    // A later lookup with the postcode the guest typed: its scans stay found with the device's.
    expect(nextHandoffPostcodeMark(device, { ...asked, postcode: '2511 CV', found: false }, at)).toMatchObject({ device: true, misses: 1 });
    expect(nextHandoffPostcodeMark(null, { ...asked, found: false }, at)).not.toHaveProperty('device');
  });

  it('says the postcode found the parcel, missed it while PostNL still answered, or neither', () => {
    const missed = new IndeterminateError('PostNL', 'PostNL found no parcel for that barcode and postcode', { reason: 'portal_not_found' });
    expect(handoffPostcodeFound('spring-gds', [step({})], true)).toBe(true);
    expect(handoffPostcodeFound('spring-gds', [step({ outcome: 'indeterminate', error: missed }), step({ step: 'direct' })], true)).toBe(false);
    // Nobody knew the number: the international tracker failed too, so the postcode is not to blame.
    expect(handoffPostcodeFound('spring-gds', [step({ outcome: 'indeterminate', error: missed })], false)).toBeNull();
    // The domestic tracker failed to answer, or was not asked.
    expect(handoffPostcodeFound('spring-gds', [step({ outcome: 'transport', error: new TransportError('PostNL', 'Down') })], true)).toBeNull();
    expect(handoffPostcodeFound('spring-gds', [step({ step: 'direct' })], true)).toBeNull();
    expect(handoffPostcodeFound('dpd', [step({ carrier: 'dpd' })], true)).toBeNull();
  });
});
