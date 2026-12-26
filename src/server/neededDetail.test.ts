import { describe, expect, it } from 'vitest';
import type { ApiParcelAlerts, ApiPublicPackage } from '../generated/apiContract';
import { attentionNotice, cardFlag } from '../lib/cardFlag';
import { parcelAttention } from '../lib/parcelPriority';
import { parcelDisplayStatus, parcelStatusLabel } from '../lib/parcelStatus';
import { toParcel } from '../store/apiRepo';
import { withEventPlaces } from './eventPlaces';
import { postcodeFindsNothing } from './neededDetail';
import { publicParcelResponse } from './publicParcels';
import { messagesFor } from './requestLocale';
import type { JsonObject } from './types';

const NOW = Date.parse('2026-12-20T12:00:00Z');
const CREATED = '2026-12-15T10:00:00Z';

/** A parcel its lookup found nothing for, with the error, routing and details given. */
const parcel = (carrier: string, number: string, { sync_error = 'carrier:input_required', routing = {}, ...fields }: JsonObject = {}): JsonObject => ({
  id: 'p1', tracking_number: number, label: null, carrier, created_at: CREATED, current_stage: 'pending', one_off: true,
  sync_status: sync_error ? 'error' : 'waiting', sync_error, last_synced_at: '2026-12-20T11:00:00Z', expected_delivery: null,
  dpd_postcode: null, phone_digits: null, archived_at: null, carrier_data: { routing: routing as JsonObject }, tracking_events: [], ...fields,
});
const PACKAGE = 'TESTPACKAGE0001';
const asks = (carrier: string) => ({ input_needed: { carrier, field: 'dpdPostcode' } });
const needs = (row: JsonObject) => withEventPlaces(row).needs_detail;

const english = messagesFor('en');
const t = (key: keyof typeof english) => english[key]!;
/** What a card says of the row: its status and its chip. */
const card = (row: JsonObject) => {
  const read = toParcel(withEventPlaces(row) as never);
  return [parcelStatusLabel(read, t), cardFlag(read, attentionNotice(read, parcelAttention(read, NOW), t, 'en', NOW), t)?.text];
};

describe('what a carrier needs from the owner before a first scan', () => {
  it('is the postcode its own carrier, or another one holding the parcel, asked for', () => {
    expect(needs(parcel('paack', PACKAGE, { routing: asks('paack') }))).toBe('postcode');
    expect(needs(parcel('paack', PACKAGE, { routing: asks('paack'), sync_error: null }))).toBe('postcode');
    expect(needs(parcel('unknown', PACKAGE, { routing: asks('postnl'), sync_error: null }))).toBe('postcode');
    // Given, its own carrier has it to ask with; another one's is still to be confirmed.
    expect(needs(parcel('paack', PACKAGE, { routing: asks('paack'), dpd_postcode: '28001' }))).toBeUndefined();
    expect(needs(parcel('unknown', PACKAGE, { routing: asks('postnl'), dpd_postcode: '28001', sync_error: null }))).toBe('postcode');
    // Nobody asked, or for a link.
    expect(needs(parcel('paack', PACKAGE))).toBeUndefined();
    expect(needs(parcel('paack', PACKAGE, { routing: { input_needed: { carrier: 'paack', field: 'trackingUrl' } } }))).toBeUndefined();
  });

  it('is the phone digits a carrier shows a parcel only with, whether its check failed for them or waits', () => {
    for (const sync_error of ['carrier:input_required', 'carrier:transport', null]) {
      expect(needs(parcel('j-and-t-cn', 'JT0000000000001', { sync_error }))).toBe('phone_digits');
      expect(needs(parcel('jd-logistics', 'JD0000000000001', { sync_error }))).toBe('phone_digits');
    }
    expect(needs(parcel('j-and-t-cn', 'JT0000000000001', { phone_digits: '0472' }))).toBeUndefined();
    // JD's numbers abroad are shown without.
    expect(needs(parcel('jd-logistics', PACKAGE, { sync_error: null }))).toBeUndefined();
    expect(needs(parcel('swiss-post', '993412345699999980'))).toBeUndefined();
  });

  it('is nothing before the first check, for a number to check, an archived parcel, one marked as delivered or with a scan', () => {
    const scan = { id: 's1', package_id: 'p1', stage: 'in_transit', description: 'Departed', location: null, occurred_at: '2026-12-19T10:00:00Z', provider_event_id: 'j-and-t-cn:1' };
    for (const fields of [{ last_synced_at: null }, { sync_status: 'syncing' }, { sync_status: 'pending' }, { sync_error: 'carrier:refused_number' },
      { sync_error: 'carrier:number_unknown' }, { archived_at: '2026-12-19T10:00:00Z' }, { marked_delivered_at: '2026-12-19T10:00:00Z' },
      { current_stage: 'in_transit', tracking_events: [scan] }]) {
      expect(needs(parcel('j-and-t-cn', 'JT0000000000001', fields)), JSON.stringify(fields)).toBeUndefined();
    }
    // An account's read names the parcel's stage `saved_stage`.
    expect(needs(parcel('j-and-t-cn', 'JT0000000000001', { current_stage: undefined, saved_stage: 'pending' }))).toBe('phone_digits');
  });

  it('stands as the status, with no chip saying that an update failed or never came', () => {
    expect(card(parcel('paack', PACKAGE, { routing: asks('paack') }))).toEqual(['Delivery postcode needed', undefined]);
    expect(card(parcel('j-and-t-mx', 'JMX000000000001'))).toEqual(['Phone digits needed', undefined]);
    expect(card(parcel('jd-logistics', 'JD0000000000001', { sync_error: null }))).toEqual(['Phone digits needed', undefined]);
    expect(parcelDisplayStatus(toParcel(withEventPlaces(parcel('jd-logistics', 'JD0000000000001', { sync_error: null })) as never)))
      .toEqual({ label: 'Phone digits needed', tone: 'warn', syncing: false });
    // Digits given that its carrier refused are to be checked, and a parcel nothing is asked of keeps its words.
    expect(card(parcel('j-and-t-cn', 'JT0000000000001', { phone_digits: '0472', routing: { phone_digits_refused: { carrier: 'j-and-t-cn' } } }))[0])
      .toBe('Not found with these phone digits');
    expect(card(parcel('dhl', PACKAGE))).toEqual(['Update unavailable', 'Couldn’t get the latest update']);
  });

  it('is told to the owner of a lookup alone', () => {
    const alerts: ApiParcelAlerts = { available: false, vapidPublicKey: null };
    const shown = (link: JsonObject, row = parcel('j-and-t-cn', 'JT0000000000001')) => (publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: CREATED, forget_at: null, ...link }, package: row,
    }, alerts).package as ApiPublicPackage).needs_detail;
    expect(shown({ owner: true })).toBe('phone_digits');
    expect(shown({ owner: true }, parcel('paack', PACKAGE, { routing: asks('paack') }))).toBe('postcode');
    expect(shown({})).toBeUndefined();
    expect(shown({ gift: true })).toBeUndefined();
    // An account's own link asks for nothing: its parcel's page does.
    expect(shown({ owner: true }, parcel('j-and-t-cn', 'JT0000000000001', { one_off: false }))).toBeUndefined();
  });
});

describe('a parcel its carrier finds nothing for with the postcode given', () => {
  const answer = (carrier: string, failure: JsonObject = { kind: 'not_found' }) => ({ configured_carrier: carrier, failures: { [carrier]: failure } });
  /** A parcel with a postcode, added so many days before now, that its carrier doesn't know. */
  const unfound = (carrier = 'mondial-relay', number = '00000001', fields: JsonObject = {}, days = 3) => parcel(carrier, number, {
    sync_error: null, dpd_postcode: '75001', routing: answer(carrier), created_at: new Date(Date.now() - days * 86_400_000).toISOString(), ...fields });
  const read = (row: JsonObject) => toParcel(withEventPlaces(row) as never);

  it('names the postcode too, two days after it was added, at a carrier that answers a wrong one as an unknown number', () => {
    for (const [carrier, number] of [['mondial-relay', '00000001'], ['gls-es', '00000000000001'], ['paack', PACKAGE]] as const) {
      expect(read(unfound(carrier, number)).postcodeRefused, carrier).toBe(true);
      expect(read(unfound(carrier, number, {}, 1.9)).postcodeRefused, carrier).toBeUndefined();
    }
    expect(card(unfound())[0]).toBe('Not found with your postcode');
    // A number given up on asks to check the number first, and its page names the postcode beside it.
    const unknown = unfound('mondial-relay', '00000001', { sync_status: 'error', sync_error: 'carrier:number_unknown' });
    expect(card(unknown)[0]).toBe('Check the tracking number');
    expect(read(unknown).postcodeRefused).toBe(true);
  });

  it('says nothing of the postcode where it can\'t be the reason', () => {
    const quiet = (row: JsonObject, why: string) => expect(read(row).postcodeRefused, why).toBeUndefined();
    quiet(unfound('mondial-relay', '0000000001'), 'a number that needs none');
    quiet(unfound('mondial-relay', '00000001', { dpd_postcode: null }), 'none given');
    quiet(unfound('dhl', '00340000000000000001'), 'a carrier that finds the parcel without');
    quiet(unfound('mondial-relay', '00000001', { routing: answer('mondial-relay', { kind: 'transport' }) }), 'no answer');
    quiet(unfound('mondial-relay', '00000001', { routing: answer('mondial-relay', { kind: 'no_history', listed: true }) }), 'an order without a scan');
    quiet(unfound('mondial-relay', '00000001', { routing: { failures: { ship24: { kind: 'not_found' } } } }), 'another source');
    quiet(unfound('mondial-relay', '00000001', { archived_at: '2026-12-19T10:00:00Z' }), 'an archived parcel');
    quiet(unfound('mondial-relay', '00000001', { marked_delivered_at: '2026-12-19T10:00:00Z' }), 'a parcel its owner has');
    quiet(unfound('mondial-relay', '00000001', { last_synced_at: null }), 'a postcode just changed');
    quiet(unfound('mondial-relay', '00000001', { current_stage: 'in_transit', tracking_events: [{ id: 's1', package_id: 'p1', stage: 'in_transit',
      description: 'Sorted', location: null, occurred_at: '2026-12-19T10:00:00Z', provider_event_id: 'mondial-relay:1' }] }), 'a parcel on its way');
  });

  it('is worked out as the parcel is served: the stored row, which sets its checks, keeps no refusal', () => {
    const row = unfound();
    withEventPlaces(row);
    expect(postcodeFindsNothing(row)).toBe(true);
    expect((row.carrier_data as JsonObject).routing).toEqual(answer('mondial-relay'));
  });

  it('tells a lookup\'s owner alone', () => {
    const alerts: ApiParcelAlerts = { available: false, vapidPublicKey: null };
    const shown = (owner: boolean) => publicParcelResponse({ link: { id: 'k7Qm2xHd9RtW', owner, created_at: CREATED, forget_at: null }, package: unfound() }, alerts);
    expect(shown(true).link.postcode).toEqual({ postcode: '75001', refused: true });
    expect(shown(false).link.postcode).toBeUndefined();
    expect(JSON.stringify(shown(false))).not.toMatch(/75001|refused/);
  });
});
