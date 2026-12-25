import { describe, expect, it } from 'vitest';
import type { ApiParcelAlerts, ApiPublicPackage } from '../generated/apiContract';
import { attentionNotice, cardFlag } from '../lib/cardFlag';
import { parcelAttention } from '../lib/parcelPriority';
import { parcelDisplayStatus, parcelStatusLabel } from '../lib/parcelStatus';
import { toParcel } from '../store/apiRepo';
import { withEventPlaces } from './eventPlaces';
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
