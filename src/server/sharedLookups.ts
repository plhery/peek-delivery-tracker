import 'server-only';
import { normalizeTrackingNumber } from '../lib/carriers';
import { storedPostcodeCountry } from '../lib/postcodeCountry';
import { normalizedLookupCountry } from './lookupCountry';
import { isRecord, type JsonObject } from './types';

/**
 * Routing that describes the number rather than the parcel: which provider
 * answers it, cooldowns, the carrier recognised or confirmed for it and what
 * its carriers still need. The parcel keeps its own carrier choice, check
 * streak, freshness watermark and next check.
 */
const NUMBER_ROUTING = ['preferred_provider', 'preferred_number', 'confirmed_carrier', 'confirmed_number',
  'confirmed_tracking_url', 'confirmed_postcode', 'cleared_confirmation', 'discovered_carrier', 'direct_retry_at',
  'last_probe_at', 'candidate_probes', 'letter_asks', 'paced_asks', 'input_needed', 'provider_input_needed', 'probe_cursor', 'discovery_cursor',
  'failures', 'reported_carriers_seen'];
/** When a delivery partner of the number, or its earlier carrier after a handoff, was last asked. */
const NUMBER_DATA = ['delivery_probe', 'earlier_checked_at'];

const text = (value: unknown): string | null => typeof value === 'string' && value ? value : null;
const number = (value: unknown): string => normalizeTrackingNumber(String(value ?? ''));

/**
 * Everything a check of the parcel sends upstream: its carrier, number,
 * inputs and its postcode's country, delivery leg and lookup country. Copies with the same identity make
 * the same lookups. None when the parcel's routing still holds the inputs of
 * an earlier configuration, which another copy must never receive.
 */
function lookupIdentity(parcel: JsonObject): string | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const routing = isRecord(data.routing) ? data.routing : {};
  const url = text(parcel.tracking_url);
  const postcode = text(parcel.dpd_postcode);
  const digits = text(parcel.phone_digits);
  if (![null, url].includes(text(routing.confirmed_tracking_url))
    || ![null, postcode].includes(text(routing.confirmed_postcode))) return null;
  const input = isRecord(data.universal_input) ? [text(data.universal_input.number), text(data.universal_input.postcode)] : null;
  return JSON.stringify([String(parcel.carrier ?? ''), number(parcel.tracking_number), url, postcode, digits, input,
    text(data.original_carrier), text(data.active_tracking_carrier), text(data.active_tracking_number),
    data.swiss_post_ready === true, normalizedLookupCountry(data.lookup_country_hint), storedPostcodeCountry(data, postcode) ?? null]);
}

function pick(source: JsonObject, keys: readonly string[]): JsonObject {
  return structuredClone(Object.fromEntries(keys.filter((key) => source[key] !== undefined).map((key) => [key, source[key]])));
}

/**
 * A run's own entries, then those of the run that stopped for another check before it, until
 * that run's time is up (`until`, on performance.now()), as they would have lasted in it.
 */
class Carried<V> extends Map<string, V> {
  #earlier: Map<string, V> | null;

  constructor(earlier: Map<string, V>, private readonly until: number) {
    super();
    this.#earlier = earlier;
  }

  #fresh(): Map<string, V> | null {
    if (this.#earlier && performance.now() >= this.until) this.#earlier = null;
    return this.#earlier;
  }

  override get(key: string): V | undefined {
    return super.has(key) ? super.get(key) : this.#fresh()?.get(key);
  }

  override has(key: string): boolean {
    return super.has(key) || (this.#fresh()?.has(key) ?? false);
  }
}

/**
 * The lookups of one scheduled run. Several accounts, or a lookup without
 * one, can follow the same number: each copy is checked and saved on its own,
 * but the copies share every carrier and provider answer, keyed by what was
 * sent upstream, and the routing of the copy checked last before the run.
 * Only what the lookup sent and the answers it got are shared, never a
 * parcel's name, notes or other inputs.
 */
export class SharedLookups {
  readonly #answers: Map<string, Promise<unknown>>;
  readonly #outages: Map<string, unknown>;
  readonly #routing = new Map<string, { routing: JsonObject; data: JsonObject }>();

  /**
   * `earlier`: the lookups of a run that stopped for another check and was queued again as this one.
   * Its answers and the carriers it found down hold until `until`, when that run's time is up.
   */
  constructor(parcels: readonly JsonObject[] = [], earlier?: { lookups: SharedLookups; until: number }) {
    this.#answers = earlier ? new Carried(earlier.lookups.#answers, earlier.until) : new Map();
    this.#outages = earlier ? new Carried(earlier.lookups.#outages, earlier.until) : new Map();
    const copies = new Map<string, JsonObject[]>();
    for (const parcel of parcels) {
      const identity = lookupIdentity(parcel);
      if (identity) copies.set(identity, [...copies.get(identity) ?? [], parcel]);
    }
    for (const [identity, group] of copies) {
      if (group.length < 2) continue;
      const synced = (parcel: JsonObject) => Date.parse(String(parcel.last_synced_at ?? '')) || 0;
      const latest = group.reduce((best, parcel) => synced(parcel) > synced(best) ? parcel : best);
      const data = isRecord(latest.carrier_data) ? latest.carrier_data : {};
      const routing = isRecord(data.routing) && data.routing.version === 1 ? data.routing : {};
      this.#routing.set(identity, { routing: pick(routing, NUMBER_ROUTING), data: pick(data, NUMBER_DATA) });
    }
  }

  /** The lookups of one parcel's check. */
  for(parcel: JsonObject): ParcelLookups {
    const identity = lookupIdentity(parcel);
    const shared = identity ? this.#routing.get(identity) : undefined;
    return new ParcelLookups(this.#answers, shared ? follow(parcel, shared) : parcel, this.#outages);
  }
}

/**
 * The parcel as its check sees it: the number's shared routing in place of
 * its own, its own carrier choice, streak, watermark and next check kept.
 */
function follow(parcel: JsonObject, shared: { routing: JsonObject; data: JsonObject }): JsonObject {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const own = isRecord(data.routing) && data.routing.version === 1 ? data.routing : {};
  const routing: JsonObject = { ...own, version: 1, configured_carrier: own.configured_carrier ?? parcel.carrier };
  for (const key of NUMBER_ROUTING) delete routing[key];
  const followed: JsonObject = { ...data };
  for (const key of NUMBER_DATA) delete followed[key];
  return { ...parcel, carrier_data: { ...followed, ...structuredClone(shared.data),
    routing: { ...routing, ...structuredClone(shared.routing) } } };
}

export class ParcelLookups {
  /** Answers this check took from another copy's lookup, or outages from another check, instead of asking again. */
  shared = 0;

  constructor(private readonly answers: Map<string, Promise<unknown>>, readonly parcel: JsonObject,
    private readonly outages = new Map<string, unknown>()) {}

  /** The failure a carrier that fails every lookup alike gave earlier in the run, which later checks take instead of asking. */
  outage(carrier: string): unknown {
    const outage = this.outages.get(carrier);
    if (outage) this.shared++;
    return outage;
  }

  /** The carrier is down for the rest of the run. */
  down(carrier: string, error: unknown): void {
    if (!this.outages.has(carrier)) this.outages.set(carrier, error);
  }

  /** The answer another check of this run already got or awaits for the key: a copy of it, or the same failure. */
  reuse<T>(key: readonly unknown[]): Promise<T> | undefined {
    const answer = this.answers.get(JSON.stringify(key)) as Promise<T> | undefined;
    if (!answer) return undefined;
    this.shared++;
    return answer.then((value) => structuredClone(value));
  }

  /** One upstream call per key and run. */
  async once<T>(key: readonly unknown[], fetch: () => Promise<T>): Promise<T> {
    const reused = this.reuse<T>(key);
    if (reused) return await reused;
    const answer = (async () => await fetch())();
    this.answers.set(JSON.stringify(key), answer);
    // A failure belongs to each check that awaits it, not to the cache.
    answer.catch(() => undefined);
    return structuredClone(await answer);
  }
}

/**
 * What a carrier lookup sends: the carrier, the number, the user's inputs for it and the owner's
 * language, so copies whose owners read different languages never take each other's wording.
 */
export function carrierLookupKey(carrier: string, trackingNumber: string, trackingUrl: string | null, postcode?: string | null,
  language?: string | null, postcodeCountry?: string | null, phoneDigits?: string | null): unknown[] {
  return ['carrier', carrier, number(trackingNumber), text(trackingUrl), text(postcode), text(language), text(postcodeCountry), text(phoneDigits)];
}

/** What a universal provider lookup sends, the carrier it may ask about included. */
export function universalLookupKey(source: string, trackingNumber: string, postcode: string | null, timezone: string | null, carrier: string | null): unknown[] {
  return ['universal', source, number(trackingNumber), text(postcode), text(timezone), text(carrier)];
}

/** A carrier's check of whether it knows a number, over HTTP or in a browser. */
export function recognitionKey(kind: 'http' | 'browser', carrier: string, trackingNumber: string): unknown[] {
  return ['recognition', kind, carrier, number(trackingNumber)];
}
