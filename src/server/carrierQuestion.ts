import 'server-only';
import { CARRIER_DEFINITIONS, isPlaceholderNumber, recognitionCandidates } from 'universal-parcel-scraper';
import type { ApiCarrierId, ApiCarrierQuestion } from '../generated/apiContract';
import { detectCarrierMatch, normalizeTrackingNumber, selectableCarriers } from '../lib/carriers';
import { ASKED_WHILE_CHECKING_MS } from '../lib/parcelCheckTimes';
import { unansweredShape } from '../peek/lookup/reading';
import { guessedCarrier } from './likelyCarrier';
import { normalizedLookupCountry } from './lookupCountry';
import { isRecord, type JsonObject } from './types';

/** Whether its reader can be asked about a parcel nobody answered for: a check has ended, or its first has run for a while. */
export function mayAskReader(row: JsonObject, now = Date.now()): boolean {
  return row.last_synced_at != null || ((row.sync_status === 'pending' || row.sync_status === 'syncing')
    && now - Date.parse(String(row.created_at)) >= ASKED_WHILE_CHECKING_MS);
}

/** The most names the question offers: the right one is among the first three for most numbers, and a fourth rarely helps. */
const MOST_CHOICES = 3;

/**
 * The name readers know for carriers the catalog lists by country or service. GLS US and GLS Canada run systems of
 * their own and keep theirs.
 */
const SHARED_NAMES: readonly (readonly [prefix: string, name: string])[] = [
  ['dhl', 'DHL'], ['dpd', 'DPD'], ['gls', 'GLS'], ['hermes', 'Hermes'], ['evri', 'Evri'], ['gofo', 'GOFO'],
  ['jumppoint', 'Jumppoint'], ['j-and-t', 'J&T Express'],
];
const OWN_NAME: ReadonlySet<string> = new Set(['gls-us', 'gls-ca']);

const sharedName = (carrier: string): string | undefined => OWN_NAME.has(carrier) ? undefined
  : SHARED_NAMES.find(([prefix]) => carrier === prefix || carrier.startsWith(`${prefix}-`))?.[1];

const countriesOf = (carrier: string): readonly string[] => CARRIER_DEFINITIONS[carrier as ApiCarrierId]?.countries ?? [];
const selectable: ReadonlySet<string> = new Set(selectableCarriers().map(({ id }) => id));

/**
 * The carriers a number may be from, likeliest first: the one its own format points to, the one that would show it with
 * a postcode or phone digits, the ones a rule prefers, then the ones Peek asks, in the order it asks them, and last the
 * ones it cannot ask, the reader's country first.
 */
function carriersByLikelihood(number: string, country: string | null, first: readonly unknown[]): string[] {
  const detected = detectCarrierMatch(number);
  const asked = recognitionCandidates(number, { countryHint: country });
  const opened = recognitionCandidates(number, { countryHint: country, phase: 'browser' });
  const names = ({ carrier }: { carrier: string }) => carrier;
  const near = (carrier: string) => {
    const countries = countriesOf(carrier);
    return !country ? 0 : countries[0] === country ? 2 : countries.includes(country) ? 1 : 0;
  };
  const ordered = [
    ...first,
    ...(detected.confidence === 'high' ? [detected.carrier] : []),
    ...detected.preferred,
    ...[...asked, ...opened].filter(({ preferred }) => preferred).map(names),
    ...[...asked, ...opened].filter(({ lastResort }) => !lastResort).map(names),
    ...[...asked, ...opened].map(names),
    ...[...detected.candidates].sort((a, b) => near(b) - near(a)),
  ];
  return [...new Set(ordered)].filter((carrier): carrier is string => typeof carrier === 'string' && selectable.has(carrier));
}

/** Whether a carrier wrote any of the parcel's rows: Peek's own (`app:` source), such as "Tracking added", don't count. */
export function carrierRows(row: JsonObject): boolean {
  return Array.isArray(row.tracking_events) && row.tracking_events.some((event) =>
    !(isRecord(event) && typeof event.provider_event_id === 'string' && event.provider_event_id.startsWith('app:')));
}

/**
 * The carriers by the name a reader would tap, each name once: of several companies, the one that would show the number
 * with the input it takes stands alone, else the one at home in the reader's country.
 */
function choicesOf(carriers: readonly string[], country: string | null, input: unknown): ApiCarrierQuestion['choices'] {
  const groups = new Map<string, string[]>();
  for (const carrier of carriers) {
    const key = sharedName(carrier) ?? carrier;
    groups.set(key, [...groups.get(key) ?? [], carrier]);
  }
  return [...groups].slice(0, MOST_CHOICES).map(([name, group]) => {
    const own = group.filter((carrier) => carrier === input);
    const home = own.length ? own : group.filter((carrier) => country && countriesOf(carrier)[0] === country);
    const offered = (home.length === 1 ? home : group) as ApiCarrierId[];
    return offered.length > 1 ? { name, carriers: offered } : { carriers: offered };
  });
}

/**
 * "Do you know who delivers it?", for a parcel filed under no carrier that a check found nobody to answer for, or whose
 * first check still runs after ASKED_WHILE_CHECKING_MS: up to three names to tap, likeliest first, or none when no
 * carrier's numbers look like this one. Until that check ends the names come from the number alone, so they don't move. One that said it knows the
 * number, without a scan or a label that would file the parcel under it, comes first. Nothing says any of them has the
 * parcel. Not asked while a carrier that has it asks for a postcode, nor when the number is of `suggested`'s alone, the
 * carrier that shows it only with phone digits (JD Logistics): those are asked for instead. Nor about a number that is no
 * tracking number, whose note says what to look for. It reads the stored row: the served one no longer tells Peek's own rows apart.
 */
export function carrierQuestion(row: JsonObject, suggested?: string, now = Date.now()): ApiCarrierQuestion | undefined {
  const metadata = isRecord(row.carrier_data) ? row.carrier_data : {};
  const routing = isRecord(metadata.routing) ? metadata.routing : {};
  if (row.carrier !== 'unknown' || !mayAskReader(row, now) || ['delivered', 'returned'].includes(String(row.current_stage))
    || carrierRows(row) || metadata.original_carrier
    || routing.last_event_at || routing.confirmed_carrier || routing.discovered_carrier || routing.input_needed) return undefined;
  const number = String(row.tracking_number ?? '');
  const known = Object.entries(isRecord(routing.candidate_probes) ? routing.candidate_probes : {})
    .filter(([, probe]) => isRecord(probe) && probe.known === true).map(([carrier]) => carrier);
  const guess = known.length === 1 ? known[0] : isRecord(routing.likely_carrier) ? routing.likely_carrier.carrier : guessedCarrier(number);
  if (suggested && detectCarrierMatch(number).carrier === suggested) return undefined;
  if (!number || isPlaceholderNumber(number) || (!guess && !known.length && unansweredShape(normalizeTrackingNumber(number)))) return undefined;
  const country = normalizedLookupCountry(metadata.lookup_country_hint);
  const input = suggested ?? (isRecord(routing.input_suggested) ? routing.input_suggested.carrier : undefined);
  const choices = choicesOf(carriersByLikelihood(number, country, [...known, guess, input]), country, input);
  return { kind: !choices.length ? 'none' : guess ? 'guess' : 'several', choices };
}
