import 'server-only';

import { locatePlace, type EventPlace } from 'universal-parcel-scraper/places';
import type { ApiEventPlace, ApiPackageRow } from '../generated/apiContract';
import { currentEvent } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import { captureOperationalError } from './observability';
import { townOfPoint } from './pickupPlace';
import { isRecord, type JsonObject } from './types';

/** The stages of a parcel still on its way to the address: not one waiting at a pickup point, delivered or going back. */
export const ON_ITS_WAY: ReadonlySet<string> = new Set(['pending', 'registered', 'accepted', 'in_transit', 'customs', 'exception',
  'out_for_delivery', 'failed_attempt']);

let reported = false;

/**
 * The town the parcel goes to (`destination_place`), for the owner's map: that of the pickup point its carrier names
 * while the parcel is on its way there, else the one it is addressed to. The route reads
 * "To <town>, N km to go" until the newest scan is within 15 km of it (src/components/map/route.ts, and the apps'
 * ParcelRoute). Null when the carrier gives no town (`addressTown`), and once the parcel stops being on its way by the
 * scans the apps show (`served`, the row as withEventPlaces serves it, read by the apps' own `currentEvent`); the route
 * keeps the destination's country.
 */
export function destinationPlace(row: JsonObject, served: JsonObject): ApiEventPlace | null {
  const point = given(row, 'pickup_point');
  if (!point && !given(row, 'receiver_address')) return null;
  const parcel = toParcel(served as unknown as ApiPackageRow);
  if (!ON_ITS_WAY.has(currentEvent(parcel.events, parcel.returnHeld)?.stage ?? '')) return null;
  return (point ? townIn(row, served, (country) => townOfPoint(point, [country])) : null) ?? addressTown(row, served);
}

/**
 * The town of the address the carrier gives (`receiver_address`: the street first, the postcode and town last). The
 * address is the owner's (privateDetails.ts), so only the owner's routes ask for it. Only a town in
 * the country the parcel is going to, or, when the carrier names none, in the country of its newest placed scan: a town
 * of the same name elsewhere is no dot at all. Null too without the gazetteer.
 */
export function addressTown(row: JsonObject, served: JsonObject): ApiEventPlace | null {
  const town = given(row, 'receiver_address')?.split('\n').map((line) => line.trim()).filter(Boolean).at(-1);
  if (!town) return null;
  const carriers = [isRecord(row.carrier_data) ? row.carrier_data.active_tracking_carrier : null, row.carrier]
    .filter((carrier): carrier is string => typeof carrier === 'string');
  return townIn(row, served, (country) => locatePlace(town, { countries: [country], carriers }));
}

/** The town that `find` places in the country the parcel goes to, or the one it was last seen in; null when it finds none there. */
function townIn(row: JsonObject, served: JsonObject, find: (country: string) => EventPlace | null): ApiEventPlace | null {
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const events = Array.isArray(served.tracking_events) ? served.tracking_events.filter(isRecord) : [];
  const country = typeof data.destination_country === 'string' && /^[A-Za-z]{2}$/.test(data.destination_country)
    ? data.destination_country.toUpperCase() : newestCountry(events);
  if (!country) return null;
  try {
    const place = find(country);
    if (place?.precision !== 'city' || place.country !== country) return null;
    return { latitude: place.latitude, longitude: place.longitude, precision: 'city', country, name: place.name };
  } catch (error) {
    if (!reported) captureOperationalError(error, { component: 'api', operation: 'locate_destination_place' });
    reported = true;
    return null;
  }
}

function given(row: JsonObject, field: 'pickup_point' | 'receiver_address'): string | null {
  const text = isRecord(row.carrier_data) ? row.carrier_data[field] : null;
  return typeof text === 'string' && text.trim() ? text : null;
}

/** The country of the newest scan placed in a town, or null. */
function newestCountry(events: readonly JsonObject[]): string | null {
  let newest: { at: string; country: string } | null = null;
  for (const event of events) {
    const place = isRecord(event.place) ? event.place : null;
    if (place?.precision !== 'city' || typeof place.country !== 'string' || typeof event.occurred_at !== 'string') continue;
    if (!newest || event.occurred_at > newest.at) newest = { at: event.occurred_at, country: place.country };
  }
  return newest?.country ?? null;
}
