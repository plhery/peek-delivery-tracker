import type { ShopParcelRow } from './parcel';

/** A row of `api_parcels` for the tests: a parcel just added, with what a test changes of it. */
export function parcelRow(changes: Partial<ShopParcelRow> = {}): ShopParcelRow {
  return {
    id: 'pcl_0000000000000001', customer_id: 'c1', package_id: 'p1', tracking_number: 'JVGL9999999980', number_key: 'JVGL9999999980', carrier: null,
    reference: 'order-1042', label: null, postcode: null, phone_last4: null, country: null, shipped_at: null, input_changed: false, first_in_line: false,
    credit: 'held', state: {}, version: 1, created_at: '2027-01-10T08:00:00+00:00', updated_at: '2027-01-10T08:00:00+00:00', last_checked_at: null,
    last_answer_at: null, next_check_at: null, ended: null, ended_at: null, test: null, ...changes,
  };
}
