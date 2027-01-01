import 'server-only';

import { activeTrackingCarrierId, carrierRequirements, detectCarrierMatch, displayedCarrierId, requirementSatisfied } from '../../lib/carriers';
import { withoutGeneratedScans } from '../../lib/generatedTrack';
import { liveEstimateDay } from '../../lib/parcelStatus';
import { currentStage, goesToPickupPoint, sortEventsDesc, withoutScansPastDelivery, withRelays } from '../../lib/stages';
import type { RouteScan } from '../../developers/types';
import type { CarrierId, ParcelWithEvents, Stage, TrackingEvent } from '../../types';
import { neededDetail } from '../neededDetail';
import { asParcel, locationWords, postcodeAsk, stepWords } from '../redactedParcel';
import { isRecord, type JsonObject } from '../types';

/**
 * A shop's parcel as the API gives it, in an answer and in a call to its server alike (docs/SHOP_API.md). It never holds
 * the recipient's name, address or signature, nor a photo of the delivery: `asParcel` leaves them out, as it does for an
 * assistant.
 */

/** What a carrier wants before it shows a parcel. `carrier`: nobody knows whose number it is. */
export type Need = 'postcode' | 'phone_last4' | 'carrier';
export type Ended = 'delivered' | 'returned' | 'not_found' | 'silent';
export type TestParcel = 'journey' | 'pickup' | 'postcode' | 'nothing';

export interface ShopScan {
  /** The time with its offset where the carrier's own clock is known, in UTC where it is not, or the day alone. */
  at: string;
  place: string | null;
  status: Stage;
  text: string;
}

/** What the last check found, as `api_parcels.state` keeps it. */
export interface ShopParcelState {
  status: Stage;
  carrier: string | null;
  carriers: string[];
  needs: Need[];
  expected: string | null;
  expected_from: string | null;
  pickup_point: string | null;
  pickup_until: string | null;
  scans: ShopScan[];
}

/** A row of `api_parcels`. */
export interface ShopParcelRow {
  id: string;
  customer_id: string;
  package_id: string | null;
  tracking_number: string;
  number_key: string;
  carrier: string | null;
  reference: string | null;
  label: string | null;
  postcode: string | null;
  phone_last4: string | null;
  country: string | null;
  shipped_at: string | null;
  input_changed: boolean;
  first_in_line: boolean;
  credit: 'held' | 'spent' | 'returned' | 'none';
  state: Partial<ShopParcelState>;
  version: number;
  created_at: string;
  updated_at: string;
  last_checked_at: string | null;
  last_answer_at: string | null;
  next_check_at: string | null;
  ended: Ended | null;
  ended_at: string | null;
  test: TestParcel | null;
}

export interface ShopParcel extends Omit<ShopParcelState, 'scans'> {
  id: string;
  number: string;
  reference: string | null;
  label: string | null;
  /** The newest of `scans`. */
  scan: ShopScan | null;
  /** Newest first. */
  scans: ShopScan[];
  /** Why Peek stopped looking, null while it looks. */
  ended: Ended | null;
  /** Goes up with every change: a call that arrives late has a lower one than the parcel the shop holds. */
  version: number;
  test: boolean;
  created_at: string;
  updated_at: string;
  last_checked_at: string | null;
  last_answer_at: string | null;
}

export const NEW_STATE: ShopParcelState = {
  status: 'pending', carrier: null, carriers: [], needs: [], expected: null, expected_from: null, pickup_point: null, pickup_until: null, scans: [],
};

/** PostgREST writes an instant as `2027-01-14T06:44:52.12+00:00`. */
export const instant = (value: string | null): string | null => (value ? new Date(value).toISOString().replace(/\.\d{3}Z$/, 'Z') : null);

export function shopParcel(row: ShopParcelRow): ShopParcel {
  const { scans: kept, status, carrier, carriers, needs, expected, expected_from, pickup_point, pickup_until } = { ...NEW_STATE, ...row.state };
  // The database gives an object's keys back in an order of its own.
  const scans = kept.map(({ at, place, status: step, text }) => ({ at, place, status: step, text }));
  return {
    id: row.id, number: row.tracking_number, reference: row.reference, label: row.label, status, carrier, carriers, needs,
    expected, expected_from, pickup_point, pickup_until, scan: scans[0] ?? null, scans, ended: row.ended, version: row.version,
    test: row.test !== null, created_at: instant(row.created_at)!, updated_at: instant(row.updated_at)!,
    last_checked_at: instant(row.last_checked_at), last_answer_at: instant(row.last_answer_at),
  };
}

/** The carriers a number may be from, the surest first, for an answer given before anyone is asked. */
const MOST_CARRIERS = 5;

export function possibleCarriers(number: string): string[] {
  const { carrier, candidates = [] } = detectCarrierMatch(number);
  return [...new Set([carrier, ...candidates])].filter((id) => id !== 'unknown').slice(0, MOST_CARRIERS);
}

/** What `carrier` needs besides the number and was not given: it shows nothing without it. */
export function missingInputs(carrier: string, number: string, given: { postcode?: string | null; phone_last4?: string | null }): Need[] {
  return carrierRequirements(carrier as CarrierId, number).flatMap((requirement): Need[] => {
    if (requirement.optional) return [];
    if (requirement.field === 'dpdPostcode') return requirementSatisfied(requirement, given.postcode ?? '') ? [] : ['postcode'];
    return requirement.field === 'phoneDigits' && !given.phone_last4 ? ['phone_last4'] : [];
  });
}

const DAY_MS = 24 * 60 * 60_000;
/** A number nobody knows is asked about once its carrier has had this long to hear of it. */
const CARRIER_ASKED_AFTER_MS = DAY_MS;
/** Scans from before this long ahead of the day it shipped are another parcel's, which had the number first. */
const EARLIER_PARCEL_MS = 30 * DAY_MS;
/** The scans kept in an answer: a parcel stuck in a loop has hundreds. */
const MOST_SCANS = 100;

/** A time as the carrier's clock read it, `2027-01-14T07:41:00+01:00`: the stored instant with the clock time beside it. */
function clockTime(occurredAt: string, localTime: unknown): string {
  const at = Date.parse(occurredAt);
  const utc = `${new Date(at).toISOString().slice(0, 19)}Z`;
  const written = typeof localTime === 'string' ? /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(:\d{2})?/.exec(localTime) : null;
  if (!written) return utc;
  const local = `${written[1]}T${written[2]}${written[3] ?? ':00'}`;
  const minutes = Math.round((Date.parse(`${local}Z`) - at) / 60_000);
  if (!Number.isFinite(minutes) || minutes % 15 || Math.abs(minutes) > 14 * 60) return utc;
  const two = (value: number) => String(value).padStart(2, '0');
  return `${local}${minutes < 0 ? '-' : '+'}${two(Math.floor(Math.abs(minutes) / 60))}:${two(Math.abs(minutes) % 60)}`;
}

function scanOf(event: TrackingEvent, localTimes: ReadonlyMap<string, unknown>): ShopScan {
  return {
    at: event.day ?? (event.observed ? event.occurredAt.slice(0, 10) : clockTime(event.occurredAt, localTimes.get(event.id))),
    place: locationWords(event), status: event.stage, text: stepWords(event),
  };
}

function needsOf(row: JsonObject, read: ParcelWithEvents, status: Stage, now: number): Need[] {
  if (status === 'delivered' || status === 'returned') return [];
  const detail = neededDetail(row, row.saved_stage);
  const needs: Need[] = [];
  if (detail === 'postcode' || read.pickupPostcodeAsked || postcodeAsk(read)) needs.push('postcode');
  if (detail === 'phone_digits') needs.push('phone_last4');
  // Nothing is known yet of one whose carrier shows nothing without it.
  if (!needs.length && status === 'pending' && read.carrier !== 'unknown') {
    needs.push(...missingInputs(read.carrier, read.trackingNumber, { postcode: row.dpd_postcode as string | null, phone_last4: row.phone_digits as string | null }));
  }
  if (!needs.length && read.carrier === 'unknown' && status === 'pending'
    && (now - Date.parse(String(row.created_at)) >= CARRIER_ASKED_AFTER_MS || !possibleCarriers(read.trackingNumber).length)) needs.push('carrier');
  return needs;
}

/** A package as the apps read one (`PACKAGE_SELECT`), without the scans of an earlier parcel. */
function readOf(stored: JsonObject, { shipped_at }: Pick<ShopParcelRow, 'shipped_at'>) {
  const from = shipped_at ? Date.parse(shipped_at) - EARLIER_PARCEL_MS : -Infinity;
  const events = (Array.isArray(stored.tracking_events) ? stored.tracking_events : [])
    .filter((event): event is JsonObject => isRecord(event) && !(Date.parse(String(event.occurred_at)) < from));
  const row = { ...stored, tracking_events: events };
  return { row, events, read: asParcel(row as unknown as Parameters<typeof asParcel>[0]) };
}

/** The scans whose place is known, oldest first, as the app's map takes them (`routeFromEvents`). */
export function routeOf(stored: JsonObject, parcel: Pick<ShopParcelRow, 'shipped_at'>): RouteScan[] {
  return [...withoutScansPastDelivery(sortEventsDesc(withoutGeneratedScans(readOf(stored, parcel).read.events)))].reverse()
    .flatMap((event) => (event.place ? [{ at: event.occurredAt, status: event.stage, text: stepWords(event), place: event.place }] : []));
}

/** What a check left of the parcel, from its package. */
export function checkedState(stored: JsonObject, parcel: Pick<ShopParcelRow, 'shipped_at'>, now: number): ShopParcelState {
  const { row, events, read } = readOf(stored, parcel);
  const status = currentStage(read.events, read.returnHeld) ?? 'pending';
  const localTimes = new Map(events.map((event) => [String(event.id), event.local_time]));
  const scans = sortEventsDesc(withRelays(read.events).listed.filter((event) => event.stage !== 'pending'));
  const known = read.carrier !== 'unknown';
  const expected = liveEstimateDay(read, now);
  const waits = status === 'ready_for_pickup' || goesToPickupPoint(read);
  return {
    status,
    carrier: known ? displayedCarrierId(read) : null,
    carriers: known ? [...new Set([displayedCarrierId(read), activeTrackingCarrierId(read)])] : possibleCarriers(read.trackingNumber),
    needs: needsOf(row, read, status, now),
    expected,
    expected_from: expected && read.expectedDeliveryFrom ? read.expectedDeliveryFrom.slice(0, 10) : null,
    pickup_point: waits && read.pickupPoint || null,
    pickup_until: status === 'ready_for_pickup' && read.pickupDeadline ? read.pickupDeadline.slice(0, 10) : null,
    scans: scans.slice(0, MOST_SCANS).map((event) => scanOf(event, localTimes)),
  };
}

export type CallbackType = 'parcel.updated' | 'parcel.needs_input' | 'parcel.ended';

/**
 * The call a change makes: none for one a shop has nothing to do with, such as an older scan reworded or the carrier
 * found behind a number. A day that only passed is no news either.
 */
export function callbackFor(before: Partial<ShopParcelState>, after: ShopParcelState, ended: Ended | null): CallbackType | null {
  if (ended) return 'parcel.ended';
  const was = { ...NEW_STATE, ...before };
  if (after.needs.some((need) => !was.needs.includes(need))) return 'parcel.needs_input';
  const [newest] = after.scans, [known] = was.scans;
  const scanned = newest !== undefined && (newest.at !== known?.at || newest.status !== known.status || newest.place !== known.place);
  return after.status !== was.status || scanned || (after.expected !== null && after.expected !== was.expected)
    || (after.pickup_point !== null && after.pickup_point !== was.pickup_point) ? 'parcel.updated' : null;
}

export interface CallbackPayload {
  type: CallbackType;
  timestamp: string;
  data: ShopParcel;
}

/** A kept call's body as it was made, its keys back in the order the docs give them. */
export function payloadInOrder({ type, timestamp, data }: CallbackPayload): CallbackPayload {
  const { id, number, reference, label, status, carrier, carriers, needs, expected, expected_from, pickup_point, pickup_until, scans, ended, version, test,
    created_at, updated_at, last_checked_at, last_answer_at } = data;
  const inOrder = scans.map(({ at, place, status: step, text }) => ({ at, place, status: step, text }));
  return { type, timestamp, data: {
    id, number, reference, label, status, carrier, carriers, needs, expected, expected_from, pickup_point, pickup_until, scan: inOrder[0] ?? null, scans: inOrder,
    ended, version, test, created_at, updated_at, last_checked_at, last_answer_at,
  } };
}
