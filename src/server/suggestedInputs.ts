import 'server-only';
import type { ApiCarrierDetectionResponse, ApiCarrierId } from '../generated/apiContract';
import { detectCarrierMatch, phoneDigitsCandidate } from '../lib/carriers';
import { carrierQuestion, carrierRows, mayAskReader } from './carrierQuestion';
import { AUTOMATIC_CARRIER_IDS } from './carriers';
import { suggestedInput, type RoutingState } from './trackingRouting';
import { isRecord, type JsonObject } from './types';

/** What the app sending a request can ask a reader for, beyond the delivery postcode: phone digits, and who delivers the parcel. */
export type ClientInputs = { phoneDigits: boolean; carrierQuestion?: boolean };

/**
 * The inputs the app names in its `X-Peek-Inputs` header (comma-separated). An input that may find a parcel is
 * suggested only to an app that names it: apps from before it reject a parcel or an answer whose input they don't know.
 */
export function clientInputs(request: Request): ClientInputs {
  const named = (request.headers.get('x-peek-inputs') ?? '').split(',').map((name) => name.trim());
  return { phoneDigits: named.includes('phoneDigits'), carrierQuestion: named.includes('carrierQuestion') };
}

/** The one carrier that shows a number of this shape only with the last 4 digits of a phone (J&T China's JT numbers). */
function phoneDigitsCarrier(number: string): ApiCarrierId | undefined {
  const carrier = phoneDigitsCandidate(detectCarrierMatch(number).candidates, number);
  return carrier && AUTOMATIC_CARRIER_IDS.has(carrier) ? carrier as ApiCarrierId : undefined;
}

/**
 * A stored parcel with the carrier its number points to that needs a postcode (`routing.input_suggested`), which a check
 * writes as it ends: named already while a first check still runs, once its reader may be asked (carrierQuestion.ts).
 */
export function withEarlySuggestion(row: JsonObject, now = Date.now()): JsonObject {
  if (row.last_synced_at != null || !mayAskReader(row, now)) return row;
  const metadata = isRecord(row.carrier_data) ? row.carrier_data : {};
  const routing = isRecord(metadata.routing) ? metadata.routing : {};
  const suggested = suggestedInput(row, routing as unknown as RoutingState);
  return suggested ? { ...row, carrier_data: { ...metadata, routing: { ...routing, input_suggested: suggested } } } : row;
}

/**
 * For a parcel filed under no carrier that a check found no carrier or provider to answer for, the carrier its number
 * points to that shows it only with the last 4 digits of the recipient's or sender's phone, which its owner may give.
 * Nothing says that carrier has the parcel. A postcode already asked or suggested (`input_needed`, `input_suggested`)
 * comes first. It reads the stored row: the served one no longer tells Peek's own rows apart.
 */
export function suggestedPhoneDigits(row: JsonObject, now = Date.now()): { carrier: ApiCarrierId; field: 'phoneDigits' } | undefined {
  const metadata = isRecord(row.carrier_data) ? row.carrier_data : {};
  const routing = isRecord(metadata.routing) ? metadata.routing : {};
  if (row.carrier !== 'unknown' || !mayAskReader(row, now) || ['delivered', 'returned'].includes(String(row.current_stage))
    || carrierRows(row) || metadata.original_carrier
    || routing.last_event_at || routing.confirmed_carrier || routing.discovered_carrier || routing.input_needed
    || routing.input_suggested) return undefined;
  const carrier = phoneDigitsCarrier(String(row.tracking_number ?? ''));
  return carrier ? { carrier, field: 'phoneDigits' } : undefined;
}

/**
 * An owner's stored parcel with what the app can ask for it, to be placed for serving: the phone digits it may give
 * (`routing.input_suggested`), and who delivers it (`routing.carrier_question`, carrierQuestion.ts).
 */
export function withSuggestedInputs(stored: JsonObject, inputs: ClientInputs): JsonObject {
  const row = withEarlySuggestion(stored);
  const suggested = inputs.phoneDigits ? suggestedPhoneDigits(row) : undefined;
  const question = inputs.carrierQuestion ? carrierQuestion(row, suggested?.carrier) : undefined;
  if (!suggested && !question) return row;
  const metadata = isRecord(row.carrier_data) ? row.carrier_data : {};
  const routing = isRecord(metadata.routing) ? metadata.routing : {};
  return { ...row, carrier_data: { ...metadata, routing: {
    ...routing, ...(suggested ? { input_suggested: suggested } : {}), ...(question ? { carrier_question: question } : {}),
  } } };
}

/**
 * A carrier check's answer for a number nobody knew, with the carrier that shows it only with the phone digits when the
 * app asks for them; a postcode suggestion comes first.
 */
export function detectionWithInputs(answer: ApiCarrierDetectionResponse, inputs: ClientInputs): ApiCarrierDetectionResponse {
  if (!inputs.phoneDigits || answer.carrier !== 'unknown' || answer.recognized || answer.trackingFound || answer.inputSuggested) return answer;
  const carrier = phoneDigitsCarrier(answer.trackingNumber);
  return carrier ? { ...answer, inputSuggested: { carrier, field: 'phoneDigits' } } : answer;
}
