import 'server-only';

import { withoutGeneratedScans } from '../lib/generatedTrack';
import type { Stage } from '../types';
import { NOT_MOVING } from './countryLine';
import { recordParcelMapServed, recordScanPlaceServed } from './metrics';
import { isRecord, type JsonObject } from './types';

/** What counts is news: a parcel that moved within this, and its scans since. */
const RECENT_MS = 7 * 24 * 60 * 60_000;

/** The parcels counted today and the scans counted, by id; a list left open asks for its parcels every 30 seconds. */
const parcels = new Map<string, string>();
const scans = new Set<string>();
const COUNTED = 50_000;

/**
 * Counts what the map of a parcel that moved in the last week has to draw, once a day: a town, a country alone or
 * nothing, in which case its card and page have no map (`hasPlace`). Each of that week's scans with a line of its own
 * counts once too, by where it is drawn: a town, a country, nowhere though it names a place (`unread`), or nowhere as
 * it names none. `served` has the places as they are served, `stored` the scans as stored, which say who made each.
 */
export function countPlaces(row: JsonObject, served: JsonObject, stored: readonly JsonObject[]): void {
  const since = Date.now() - RECENT_MS;
  const events = Array.isArray(served.tracking_events) ? served.tracking_events.filter(isRecord) : [];
  const recent = events.filter((event) => !NOT_MOVING.has(event.stage) && Date.parse(String(event.occurred_at)) >= since);
  if (!recent.length) return;

  const day = new Date().toISOString().slice(0, 10);
  const parcel = String(row.id ?? '');
  if (parcel && parcels.get(parcel) !== day) {
    parcels.delete(parcel);
    parcels.set(parcel, day);
    if (parcels.size > COUNTED) parcels.delete(parcels.keys().next().value!);
    const drawn = withoutGeneratedScans(events.map((event) => ({
      stage: event.stage as Stage, occurredAt: String(event.occurred_at), place: event.place,
      ...typeof event.location === 'string' ? { location: event.location } : {}, ...event.timed_position === true ? { timedPosition: true as const } : {},
    }))).map(precision);
    recordParcelMapServed(drawn.includes('town') ? 'town' : drawn.includes('country') ? 'country' : 'none', deliveringCarrier(row));
  }

  let makers: Map<unknown, JsonObject> | null = null;
  for (const event of recent) {
    const id = String(event.id ?? '');
    if (!id || typeof event.relay_of === 'string' || scans.has(id)) continue;
    scans.add(id);
    if (scans.size > COUNTED) scans.delete(scans.values().next().value!);
    makers ??= new Map(stored.map((scan) => [scan.id, scan]));
    recordScanPlaceServed(precision(event) ?? (typeof event.location === 'string' && event.location.trim() ? 'unread' : 'none'),
      scanCarrier(row, makers.get(event.id)));
  }
}

function precision({ place }: { place?: unknown }): 'town' | 'country' | null {
  return !isRecord(place) ? null : place.precision === 'country' ? 'country' : 'town';
}

function deliveringCarrier({ carrier, carrier_data: data }: JsonObject): string {
  const by = (isRecord(data) ? data.active_tracking_carrier : null) ?? carrier;
  return typeof by === 'string' ? by : 'unknown';
}

/** Whose words a stored scan is in: its source, or the parcel's carrier for a universal provider's copy or Peek's own row. */
export function scanCarrier(row: JsonObject, scan: JsonObject | undefined): string {
  const source = typeof scan?.provider_event_id === 'string' ? scan.provider_event_id.split(':')[0] : '';
  return source && source !== 'unknown' && source !== 'app' ? source : typeof row.carrier === 'string' ? row.carrier : 'unknown';
}
