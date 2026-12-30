import 'server-only';

import type { CarrierId } from 'universal-parcel-scraper';
import { activeTrackingCarrierId, parcelTrackingLinks, type TrackedParcel } from 'universal-parcel-scraper/app';
import { numberToCheck, REFUSED_NUMBER } from '../lib/messages';
import { waitsForPickupPostcode } from './accountPostcode';
import { errorType, logOperationalEvent } from './observability';
import type { SupabaseServiceClient } from './supabase';
import { isRecord, type JsonObject } from './types';

/** How long the lists are read again after. */
const FRESH_MS = 60_000;
/** Lists that could not be read again are kept this long, then taken for none. */
const KEPT_MS = 10 * 60_000;
/** The first read of a server waits this long at most before serving parcels without it. */
const FIRST_READ_MS = 2_000;

/** A parcel whose own carrier keeps refusing its checks says so once this long has passed since the last answer it got. */
const REFUSED_MS = 3 * 60 * 60 * 1_000;
/** One not checked for this long no longer does: nobody follows it. */
const UNCHECKED_MS = 48 * 60 * 60 * 1_000;
/** The hold the scraper's DHL adapter saves while DHL's page refuses the server's browser (`scraper_holds`). */
const DHL_POINT_REFUSED = 'dhl-point-refused/page';

type Client = Pick<SupabaseServiceClient, 'carrierOutages' | 'carrierRefusals' | 'adapterHoldRuns'>;

/** A list's carriers, each with the time it began. */
type Carriers = ReadonlyMap<string, string>;

let known: { at: number; outages: Carriers; refusals: Carriers; pickupPlaces: boolean } | undefined;
let reading: Promise<void> | undefined;

/**
 * Reads which carriers' sites are down (`carrier_outages`) and which refuse every check of Peek's (`carrier_refusals`),
 * and whether DHL can be asked where a parcel waits, at most once a minute per server, so the parcels served next say so
 * (`servedCarrierOutage`, `servedCarrierRefusal`, `servedPickupAsk`). A list a minute old is served while the next is read;
 * a server's first read is waited for two seconds at most. Never throws: parcels are served without it.
 */
export async function loadCarrierOutages(client: Client, now = Date.now()): Promise<void> {
  if (known && now - known.at < FRESH_MS) return;
  reading ??= Promise.all([client.carrierOutages(), client.carrierRefusals(), readsPickupPlaces(client)]).then(
    ([outages, refusals, pickupPlaces]) => { known = { at: now, outages, refusals, pickupPlaces }; },
    (error: unknown) => {
      logOperationalEvent('carrier_outages_unread', { error_type: errorType(error) }, 'warning');
      if (known && now - known.at >= KEPT_MS) known = undefined;
    },
  ).finally(() => { reading = undefined; });
  if (known) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([reading, new Promise<void>((resolve) => { timer = setTimeout(resolve, FIRST_READ_MS); })]);
  clearTimeout(timer);
}

/**
 * Whether a carrier's site is down or refuses every check of Peek's now: an extra ask of it waits. Unlike the served
 * parcels, which take the lists as they stand, it waits for lists older than a minute to be read again. True while they
 * can't be read.
 */
export async function carrierUnavailable(client: Client, carrier: string): Promise<boolean> {
  try {
    const now = Date.now();
    await loadCarrierOutages(client, now);
    if (known && now - known.at >= FRESH_MS) await reading;
    return !known || now - known.at >= KEPT_MS || known.outages.has(carrier) || known.refusals.has(carrier);
  } catch {
    return true;
  }
}

/** Whether the server has a browser to ask DHL's page where a parcel waits, which the page isn't refusing now. */
async function readsPickupPlaces(client: Client): Promise<boolean> {
  return Boolean(process.env.DHL_DEVTOOLS_WS_ENDPOINT?.trim()) && !await client.adapterHoldRuns(DHL_POINT_REFUSED);
}

/** Forgets the lists read, for tests. */
export function forgetCarrierOutages(): void {
  known = undefined;
  reading = undefined;
}

/**
 * Whether a served parcel's page asks for the delivery postcode (`pickup_postcode_asked`): it waits at a place its carrier
 * names only with one (DHL's branch or Packstation), it holds none, and the server can ask for the place now. Nobody is
 * asked while a postcode would bring nothing, nor beside an ask of the carrier's own.
 */
export function servedPickupAsk(row: JsonObject): boolean {
  return known?.pickupPlaces === true && row.last_synced_at != null && !String(row.dpd_postcode ?? '').trim()
    && row.sync_error !== REFUSED_NUMBER && row.sync_error !== 'carrier:input_required' && waitsForPickupPostcode(row, String(row.carrier));
}

interface Served { storedLink?: boolean }

/**
 * What a served parcel says of its carrier's outage (`carrier_outage`): the carrier tracking it now, whose site is down
 * (`loadCarrierOutages`), since when, and that carrier's own page for the number, where the reader can see it. It ends
 * with the outage, on the next list read.
 */
export function servedCarrierOutage(row: JsonObject, events: readonly JsonObject[], options: Served = {}): JsonObject | null {
  return waitingFor(known?.outages, row, events, options);
}

/**
 * What a served parcel says of a carrier that refuses every check (`carrier_refusal`), as `servedCarrierOutage` does of
 * one whose site is down: here the reader's own visit to the carrier's page works. The carrier refuses every parcel's
 * (`loadCarrierOutages`), or this one's alone (`refusedAlone`). Only for a parcel checked since the refusals began, and
 * not one whose number its carrier doesn't know, which the reader can check.
 */
export function servedCarrierRefusal(row: JsonObject, events: readonly JsonObject[], options: Served = {}): JsonObject | null {
  if (numberToCheck(typeof row.sync_error === 'string' ? row.sync_error : null)) return null;
  const refusal = waitingFor(known?.refusals, row, events, options);
  const { consecutive_failures: failures } = routingOf(row);
  if (refusal && Number(failures) > 0 && Date.parse(String(row.last_synced_at ?? '')) > Date.parse(String(refusal.since))) return refusal;
  return waitingFor(refusedAlone(row), row, events, options);
}

/**
 * The carriers that refused this parcel's reads (`refused_since`, trackingRouting.ts) while they answer for others, once
 * two checks in a row found nothing anywhere, the last of them three hours or more after the refusals began and after
 * the parcel's last answer: each with the later of the two.
 */
function refusedAlone(row: JsonObject): Carriers {
  const { consecutive_failures: failures, failures: sources, last_success_at: answered } = routingOf(row);
  const checked = Date.parse(String(row.last_synced_at ?? ''));
  if (!(Number(failures) >= 2) || !isRecord(sources) || !(Date.now() - checked < UNCHECKED_MS)) return new Map();
  return new Map(Object.entries(sources).flatMap(([carrier, failure]): [string, string][] => {
    const refused = isRecord(failure) ? Date.parse(String(failure.refused_since ?? '')) : NaN;
    const since = Math.max(refused, Date.parse(String(answered ?? '')) || 0);
    return checked - since >= REFUSED_MS ? [[carrier, new Date(since).toISOString()]] : [];
  }));
}

const routingOf = (row: JsonObject): JsonObject => isRecord(row.carrier_data) && isRecord(row.carrier_data.routing) ? row.carrier_data.routing : {};

/**
 * The carrier in `carriers` a parcel waits for, since when, and its page for the number. None once the parcel is
 * delivered or returned (`events` as served), nor when it got an answer since then, from another source: it is not
 * waiting for that carrier. A link the parcel was given opens the page with the postcode or key it carries: a shared
 * parcel's page (`storedLink: false`) is the carrier's public one for the number instead.
 */
function waitingFor(carriers: Carriers | undefined, row: JsonObject, events: readonly JsonObject[], { storedLink = true }: Served): JsonObject | null {
  if (!carriers?.size || typeof row.carrier !== 'string' || typeof row.tracking_number !== 'string') return null;
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const text = (value: unknown) => typeof value === 'string' && value ? value : undefined;
  const parcel: TrackedParcel = {
    carrier: row.carrier as CarrierId,
    trackingNumber: row.tracking_number,
    trackingUrl: storedLink ? text(row.tracking_url) : undefined,
    trackingSource: text(data.active_tracking_carrier) as CarrierId | undefined,
    trackingProvider: text(data.tracking_provider),
    carrierAnswered: data.carrier_answered === true ? true : undefined,
    activeTrackingNumber: text(data.active_tracking_number),
    swissPostReady: data.swiss_post_ready === true ? true : undefined,
    originalCarrier: text(data.original_carrier) as CarrierId | undefined,
    originalTrackingNumber: text(data.original_tracking_number),
    originalTrackingUrl: storedLink ? text(data.original_tracking_url) : undefined,
    destinationCountry: text(data.destination_country),
  };
  const carrier = activeTrackingCarrierId(parcel);
  const since = carriers.get(carrier);
  if (!since) return null;
  if (events.some((event) => event.stage === 'delivered' || event.stage === 'returned')) return null;
  if (Date.parse(String(routingOf(row).last_success_at ?? '')) > Date.parse(since)) return null;
  const links = parcelTrackingLinks(parcel).filter((link) => link.carrier.id === carrier);
  const link = links.find((candidate) => candidate.active) ?? links[0];
  return { carrier, since, ...(link ? { tracking_url: link.url } : {}) };
}
