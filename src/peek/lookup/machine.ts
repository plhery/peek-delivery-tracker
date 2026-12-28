import type { MessageKey } from '../../i18n';
import { isAmazonTrackingNumber, requiresAmazonAccount } from '../../lib/amazon';
import type { VerificationReason } from '../../lib/analytics';
import { isDemoBuild } from '../../lib/buildMode';
import { canAskCarrier, carrierCheck, type CarrierCheck } from '../../lib/carrierPicker';
import {
  addressForm,
  type AddressForm,
  carrierRequirements,
  carrierTrackingNumber,
  houseNumberCandidate,
  isPickupCode,
  normalizeTrackingNumber,
  notTrackingNumber,
  phoneDigitsCandidate,
  requirementSatisfied,
  typedInputsKey,
  type CarrierInputField,
  type FormField,
  type FormRequirement,
  type TrackingInputMatch,
} from '../../lib/carriers';
import { askedPostcodeField, countryOfPostcode, initialPostcodeCountry, postcodeCountries, postcodeFieldFor, sentPostcodeCountry } from '../../lib/postcodeCountry';
import { linkedPostcode, rememberedPostcode, type GivenPostcode, type RememberedPostcode } from '../../lib/postcodeMemory';
import type { CarrierFrom, CarrierId } from '../../types';
import type { CarrierAnswer, ParcelLookupInput } from '../linkModel';
import { checkDigitTrouble, readText, type CheckDigitTrouble, type NumberInText, type OrderShop, type Reading } from './reading';

export { countdown, initialLookup, RESTING_SURVEY, secondsLeft } from './resting';

/**
 * The front door's lookup, as a state and the events that move it. Nothing
 * here touches the network or a clock: the hook around it asks the carriers,
 * sends the lookup and counts down, and reports back with events.
 */

/** A parcel this device already follows, by its number. */
export interface DeviceParcel {
  id: string;
  /** Without spaces, dots or dashes. */
  number: string;
  carrier: CarrierId;
}

/** Whether a number is the start of a longer one the device follows: most likely that number typed again. */
export function startsDeviceParcel(number: string, device: readonly DeviceParcel[]): boolean {
  return device.some((parcel) => parcel.number.length > number.length && parcel.number.startsWith(number));
}

export type LookupTrouble =
  /** Too many lookups in a minute; `until` is when the next one may go. */
  | { kind: 'burst'; until: number }
  /** No lookups are left today without an account. */
  | { kind: 'daily' }
  | { kind: 'offline' }
  /** No answer came, though the device says it is online. */
  | { kind: 'unanswered' }
  | { kind: 'server' }
  /** The browser check failed; `reason` says why. `job` is the lookup it stopped, which goes on by itself if the check passes late. */
  | { kind: 'verification'; reason?: VerificationReason; job?: LookupJob }
  /** The server, or the form, refused an input. */
  | { kind: 'validation'; message: MessageKey };

/** What the door does once nothing stands in the way. */
export type LookupJob =
  | { type: 'lookup'; input: ParcelLookupInput; carrier: CarrierId; /** It carries a typed house number, for usage counts only. */ houseNumber?: true }
  /** The device already follows the number: its own link opens, and no lookup is spent. */
  | { type: 'open'; id: string };

export interface LookupState {
  /** What the field holds. */
  text: string;
  /** The text as it stood when typing last paused, or right after a paste. */
  settled: string;
  /**
   * Whether the visitor wants to go on: `paste` goes on after carrier recognition,
   * including an unknown answer, when nothing else is needed. `track` (the button,
   * Enter) goes on unless something has to be asked first.
   */
  intent: 'none' | 'paste' | 'track';
  /** The number chosen among several in one text. */
  pick: string | null;
  /** A carrier chosen by hand. */
  carrier: CarrierId | 'auto';
  /** The followed parcel whose own page asks its carrier for more: its number with that carrier is looked up again, not opened. */
  completing: { id: string; carrier: CarrierId } | null;
  /**
   * The carrier whose own page handed the text over: asked first about a number its shape leaves to several
   * carriers, and asked alone about one no carrier's shape takes.
   */
  hint: CarrierId | null;
  /** What the carriers asked for, kept apart (`typedInputsKey`) so a postcode typed for one never goes to another. */
  inputs: Partial<Record<string, Partial<Record<FormField, string>>>>;
  /** The country each carrier's postcode is from, when the visitor named one. */
  countries: Partial<Record<CarrierId, string>>;
  /** The device's country, which a postcode is from unless the visitor names another. */
  region: string | null;
  /** The device's country, whichever it is: a mobile number as dialled there is no tracking number. */
  dialling: string | null;
  /** The number whose carriers may be asked: set by a paste, by leaving the field and by Track, never by a keystroke. */
  asked: string | null;
  answer: CarrierAnswer | null;
  /** The number to track as typed although its check digit does not add up. */
  asTyped: string | null;
  /** Track was pressed: what is wrong with the input shows without waiting for a pause. */
  raised: boolean;
  /** The carrier and number whose inputs the visitor has had in front of them. */
  offered: string | null;
  job: LookupJob | null;
  trouble: LookupTrouble | null;
  /** Why the Paste button could not paste, or why nothing came of a share to the installed app. */
  paste: PasteFailure | null;
  /** Counts the times going on stopped at something the visitor has to settle, so the screen can lead them to it. */
  halted: number;
}

export type LookupEvent =
  /** `sent`: Track was pressed before the text could be read, here or on a carrier's page. None of its questions was in view then: it is read as a paste, and what stops it is said at once. */
  | { type: 'edit'; text: string; via: 'typing' | 'paste' | 'sent' }
  | { type: 'pause'; text: string }
  | { type: 'blur' }
  | { type: 'submit' }
  | { type: 'answer'; answer: CarrierAnswer }
  | { type: 'pick'; number: string }
  | { type: 'choose'; carrier: CarrierId | 'auto'; completing?: string }
  | { type: 'hint'; carrier: CarrierId }
  | { type: 'fill'; carrier: CarrierId; field: FormField; value: string }
  | { type: 'country'; carrier: CarrierId; country: string }
  | { type: 'asTyped' }
  | { type: 'recheck' }
  | { type: 'failed'; trouble: LookupTrouble }
  /** The browser check passed after its notice had shown. */
  | { type: 'checked' }
  | { type: 'done' }
  | { type: 'cooled' }
  | { type: 'online' }
  | { type: 'pasteFailed'; reason: PasteFailure };

/**
 * Why nothing was pasted: the browser kept the clipboard (`blocked`), the
 * clipboard was empty, or a share to the installed app brought too much
 * (`share-too-large`) or nothing (`share-failed`).
 */
export type PasteFailure = 'blocked' | 'empty' | 'share-too-large' | 'share-failed';

/** Everything the screen and the next step need to know about the state. */
export interface Survey {
  reading: Reading;
  /** The numbers to choose from when the text names several. */
  several: NumberInText[];
  /** The number in play, as written; null when there is none to track. */
  match: TrackingInputMatch | null;
  normalized: string;
  /** Say that the text holds no tracking number. */
  nothing: boolean;
  /** Say that this is a shop's order number, and whose. */
  order: OrderShop | null;
  /** Ask about the check digit. */
  typo: CheckDigitTrouble | null;
  /** Say that six digits are a pickup code, and ask for the parcel's tracking number. */
  pickup: boolean;
  /** Say that the number is a placeholder, such as the app's demo number, which no lookup takes. */
  placeholder: boolean;
  onDevice: DeviceParcel | null;
  amazon: boolean;
  /** An Amazon number: still being checked, tracked in the Amazon account only, or the check gave no answer. */
  account: 'checking' | 'required' | 'unavailable' | null;
  check: CarrierCheck;
  /** The carrier the lookup would name; `unknown` leaves it to the server. */
  carrier: CarrierId;
  /** Where the carrier comes from. */
  source: 'device' | 'chosen' | 'found' | 'shape' | 'none';
  /** The carrier was selected by its shape, recognition or the visitor. */
  certain: boolean;
  /**
   * Nobody answered for the number, and its shape points to this carrier,
   * which cannot be asked without the delivery postcode, or shows it only with
   * the last 4 digits of a phone (J&T China) or the house number of the
   * delivery address (trans-o-flex's barcodes): that field is offered, and the
   * lookup names the carrier only once it is filled in.
   */
  suggested: CarrierId | null;
  /** Who suggested it: the server's check of the carriers (`found`), or the number's shape. */
  suggestedBy: 'found' | 'shape' | null;
  /** The carrier the inputs are for: the lookup's, or the suggested one. */
  inputCarrier: CarrierId;
  /** The inputs to show for the carrier. */
  fields: FormRequirement[];
  /** The pasted link holds all they ask for, so the lookup goes without a stop. */
  answered: boolean;
  /** The country the postcode is from, and the ones it can be from. */
  postcodeCountry: string | null;
  postcodeCountries: readonly string[];
  /** The first input that is required and not filled in properly. */
  missing: FormRequirement | null;
  input(field: FormField): string;
  /** Where what is typed in them is kept (`typedInputsKey`). */
  inputsKey: string;
  /** What takes the address to a carrier that needs its house number; null when the carrier asks for none (`addressForm`). */
  address: ReturnType<AddressForm['details']> | null;
  /**
   * The postcode this device gave before that the carrier's field takes: a
   * required field starts from it, an optional one offers it.
   */
  remembered: RememberedPostcode | null;
  /** The number whose carriers should be asked now. */
  ask: string | null;
  /** That number as typed: its dashes and spaces tell some carriers' numbers apart. */
  askTyped: string | null;
  /** The first thing the visitor has to settle before a lookup can go. */
  need: 'number' | 'order' | 'typo' | 'code' | 'carrier' | 'account' | 'input' | 'wait' | null;
}

const offer = (carrier: CarrierId, normalized: string) => `${carrier}:${normalized}`;

export function survey(state: LookupState, device: readonly DeviceParcel[] = [], postcodes: readonly GivenPostcode[] = []): Survey {
  const reading = readText(state.text);
  const calm = state.raised ? reading : readText(state.settled);
  const several = reading.numbers;
  const picked = several.find((number) => number.normalized === state.pick) ?? several[0];
  const order = picked ? null : reading.order;
  const match = picked?.match ?? (!order && reading.match.trackingNumber ? reading.match : null);
  const normalized = match ? normalizeTrackingNumber(match.trackingNumber) : '';
  const written = Boolean(state.text.trim());
  // Half-typed input is not a mistake: these notices wait until the text has rested and still says the same.
  const nothing = written && !match && !order && Boolean(state.settled.trim() || state.raised)
    && !calm.match.trackingNumber && !calm.order && calm.numbers.length === 0;
  const completed = state.completing?.carrier === state.carrier ? state.completing.id : null;
  const onDevice = match
    ? device.find((parcel) => parcel.number === normalized && parcel.id !== completed && (state.carrier === 'auto' || parcel.carrier === state.carrier)) ?? null
    : null;
  const settledNumber = normalizeTrackingNumber(calm.match.trackingNumber);
  // A number the device follows was accepted once already; nobody is asked about its check digit again.
  const flaw = match && !picked && !onDevice && state.asTyped !== normalized ? checkDigitTrouble(normalized) : null;
  const typo = flaw && (state.raised || checkDigitTrouble(settledNumber)) ? flaw : null;
  // Six digits are a pickup code unless a carrier picked by hand takes them as its number. The start of a longer
  // number is still being typed: its notice waits for the text to rest.
  const code = Boolean(match) && !onDevice && state.carrier === 'auto' && isPickupCode(normalized);
  // A placeholder or a phone number is held back in the same way, whichever the carrier: no carrier issues either. A
  // demo build looks nothing up and tells its samples' stories by their numbers.
  const placeholder = !isDemoBuild && Boolean(match) && !onDevice && !code && notTrackingNumber(normalized, state.dialling);

  const amazon = Boolean(match) && isAmazonTrackingNumber(normalized);
  const answer = match && state.answer?.trackingNumber === normalized ? state.answer : undefined;
  const settledForAsking = Boolean(match) && state.asked === normalized;
  // A number no carrier's shape takes is asked about only when a carrier's page handed it over: that carrier may know it.
  const recognizable = Boolean(match) && !amazon && (canAskCarrier(match!, normalized, state.dialling)
    || (state.hint !== null && match!.carrier === 'unknown' && !notTrackingNumber(normalized, state.dialling)));
  // A carrier chosen by hand needs no asking; an answer that came before the choice still shows who knows the number.
  const check = carrierCheck({
    applies: recognizable && (state.carrier === 'auto' || answer !== undefined),
    settled: settledForAsking,
    answer,
    failed: answer?.checkFailed,
  });

  const shipping = amazon && answer?.carrier === 'amazon-shipping'
    && ['available', 'expired'].includes(answer.amazonShippingStatus ?? '');
  const account: Survey['account'] = !match || onDevice ? null
    : amazon ? shipping ? null : !answer ? settledForAsking && !placeholder ? 'checking' : null
      : answer.amazonShippingStatus === 'unavailable' ? 'unavailable' : 'required'
      : state.carrier !== 'auto' && requiresAmazonAccount(state.carrier) ? 'required' : null;

  const shape = match && match.confidence === 'high' && match.carrier !== 'unknown' ? match.carrier : null;
  const [carrier, source]: [CarrierId, Survey['source']] = !match ? ['unknown', 'none']
    : onDevice ? [onDevice.carrier, 'device']
      : amazon ? [shipping ? 'amazon-shipping' : 'amazon-logistics', shipping ? 'found' : 'shape']
        : state.carrier !== 'auto' ? [state.carrier, 'chosen']
          : check.status === 'found' ? [check.carrier, 'found']
            : shape ? [shape, 'shape'] : ['unknown', 'none'];
  const certain = source !== 'none' && carrier !== 'intl-post' && !(amazon && !shipping);

  const nobodyKnew = match && source === 'none' && state.carrier === 'auto' && ['none', 'unasked', 'failed'].includes(check.status);
  const postcodeSuggested = nobodyKnew && answer?.inputSuggested?.field === 'dpdPostcode' ? answer.inputSuggested.carrier : null;
  // The carrier that shows the number only with the phone digits: the server's, or the one the shape points to when
  // the server was not asked.
  const phoneSuggested = !nobodyKnew ? null : answer?.inputSuggested?.field === 'phoneDigits' ? answer.inputSuggested.carrier
    : phoneDigitsCandidate(match.candidates, match.trackingNumber) ?? null;
  // Or only with the house number of the delivery address, which the server does not suggest.
  const houseSuggested = !nobodyKnew ? null : houseNumberCandidate(match.candidates, match.trackingNumber) ?? null;
  const suggested = postcodeSuggested ?? phoneSuggested ?? houseSuggested;
  const suggestedBy = !suggested ? null : answer?.inputSuggested?.carrier === suggested ? 'found' : 'shape';
  const inputCarrier = suggested ?? carrier;
  const pastedUrl = match && match.carrier === inputCarrier ? match.trackingUrl : undefined;
  const inputsKey = match ? typedInputsKey(inputCarrier, match.trackingNumber, pastedUrl) : inputCarrier;
  const typed = state.inputs[inputsKey];
  // The postcode and house number a carrier needs together go with the lookup in its own link; a pasted link that
  // carries both asks for nothing.
  const address = match && !onDevice && !postcodeSuggested ? addressForm(inputCarrier, match.trackingNumber, pastedUrl,
    { postcode: typed?.dpdPostcode, houseNumber: typed?.houseNumber }) : null;
  const carrierFields: FormRequirement[] = !match || onDevice ? []
    : address ? address.given ? [] : address.requirements
    : postcodeSuggested ? [askedPostcodeField(postcodeSuggested, match.trackingNumber)]
      .flatMap((requirement) => requirement ? [{ ...requirement, optional: true }] : [])
      : suggested ? carrierRequirements(suggested, match.trackingNumber)
        : carrier !== 'unknown' ? carrierRequirements(carrier, match.trackingNumber, pastedUrl) : [];
  const chosenCountry = state.countries[inputCarrier];
  // The postcode the pasted link holds fills the field until one is typed in it. Otherwise a required postcode starts
  // from one given before, with its country; an optional one is only offered.
  const postcodeField = carrierFields.find((requirement) => requirement.field === 'dpdPostcode');
  const remembered = (match && postcodeField && rememberedPostcode(inputCarrier, match.trackingNumber, postcodeField, postcodes, chosenCountry)) || null;
  const linked = match && !address ? linkedPostcode(match, inputCarrier, postcodeField) : undefined;
  const givenPostcode = address ? address.postcode : typed?.dpdPostcode ?? linked;
  const filled = givenPostcode === undefined && !postcodeField?.optional ? remembered : null;
  const postcodeCountry = match ? countryOfPostcode(inputCarrier, match.trackingNumber, givenPostcode ?? filled?.postcode,
    chosenCountry ?? initialPostcodeCountry(inputCarrier, match.trackingNumber, [filled?.country, state.region])) : null;
  const requirements = carrierFields.map((requirement) => postcodeFieldFor(requirement, inputCarrier, match!.trackingNumber, postcodeCountry));
  const input = (field: FormField) => field === 'trackingUrl' && pastedUrl ? pastedUrl
    : field === 'dpdPostcode' ? givenPostcode ?? filled?.postcode ?? ''
      : field === 'houseNumber' ? address?.houseNumber ?? '' : typed?.[field] ?? '';
  // A link that came with the paste needs no field of its own.
  const fields = requirements.filter((requirement) =>
    !(requirement.field === 'trackingUrl' && pastedUrl && requirementSatisfied(requirement, pastedUrl)));
  const missing = requirements.find((requirement) => !requirementSatisfied(requirement, input(requirement.field))) ?? null;
  const answered = linked !== undefined && typed?.dpdPostcode === undefined && fields.every(({ field }) => field === 'dpdPostcode');

  // Amazon's tracker is no exception: a placeholder is asked about nowhere.
  const ask = match && !onDevice && !state.job && settledForAsking && !answer
    && ((amazon && !placeholder) || (recognizable && state.carrier === 'auto')) ? normalized : null;
  const askTyped = ask && match ? match.trackingNumber : null;
  const need: Survey['need'] = order ? 'order' : !match ? 'number' : typo ? 'typo' : onDevice ? null : code || placeholder ? 'code'
    : account === 'checking' || check.status === 'asking' ? 'wait'
      : account ? 'account'
        : check.status === 'several' && state.carrier === 'auto' ? 'carrier'
          : missing ? 'input' : null;

  return {
    reading, several, match, normalized, nothing, order: order && (state.raised || calm.order) ? order : null, typo,
    pickup: code && (state.raised || settledNumber === normalized),
    placeholder: placeholder && (state.raised || settledNumber === normalized), onDevice, amazon, account,
    check, carrier, source, certain, suggested, suggestedBy, inputCarrier, fields, answered, missing, input, inputsKey,
    address: address && address.details(input('dpdPostcode')), remembered, ask, askTyped, need, postcodeCountry,
    postcodeCountries: match && postcodeField ? postcodeCountries(inputCarrier, match.trackingNumber) : [],
  };
}

/** Who named the carrier, as the server keeps it to count how often Peek does. */
const NAMED_BY: Record<Exclude<Survey['source'], 'device'>, CarrierFrom> = {
  chosen: 'reader', found: 'recognized', shape: 'format', none: 'none',
};

/**
 * What the lookup sends: the number, the carrier when one is known, who named
 * it, and the inputs that carrier asked for. A suggested carrier goes only with
 * its field filled in.
 */
function lookupInput(found: Survey): ParcelLookupInput {
  const suggested = found.suggested && found.fields.some(({ field }) => found.input(field).trim()) ? found.suggested : null;
  const carrier = suggested ?? found.carrier;
  // A carrier the check found and the visitor then took is the check's, as in Add.
  const carrierFrom = suggested ? found.suggestedBy === 'found' ? 'recognized' : 'format'
    : found.source === 'device' ? undefined
      : found.source === 'chosen' && found.check.status === 'found' && found.check.carrier === carrier ? 'recognized'
        : NAMED_BY[found.source];
  const pastedUrl = found.match?.carrier === carrier ? found.match.trackingUrl : undefined;
  const wanted = (field: CarrierInputField) =>
    carrierRequirements(carrier, found.match!.trackingNumber, pastedUrl).some((requirement) => requirement.field === field);
  const trackingUrl = found.address ? found.address.trackingUrl : wanted('trackingUrl') ? found.input('trackingUrl').trim() : pastedUrl;
  const dpdPostcode = wanted('dpdPostcode') || (suggested && found.fields.some(({ field }) => field === 'dpdPostcode')) ? found.input('dpdPostcode').trim() : undefined;
  const dpdPostcodeCountry = dpdPostcode ? sentPostcodeCountry(carrier, found.postcodeCountry) : undefined;
  const phoneDigits = wanted('phoneDigits') ? found.input('phoneDigits').trim() : undefined;
  return {
    // As the carrier knows it: a Tiui folio and a JRS Express reference keep their hyphens.
    trackingNumber: found.match ? carrierTrackingNumber(found.match.trackingNumber, carrier) : found.normalized,
    ...(carrier !== 'unknown' ? { carrier } : {}),
    ...(trackingUrl ? { trackingUrl } : {}),
    ...(found.address?.deliveryAddress ? { deliveryAddress: found.address.deliveryAddress } : {}),
    ...(dpdPostcode ? { dpdPostcode } : {}),
    ...(dpdPostcodeCountry ? { dpdPostcodeCountry } : {}),
    ...(phoneDigits ? { phoneDigits } : {}),
    ...(carrierFrom ? { carrierFrom } : {}),
  };
}

/** What a field that lacks its value says; the others ask for the postcode. */
const MISSING: Partial<Record<FormField, MessageKey>> = { trackingUrl: 'error.trackingLink', houseNumber: 'error.houseNumber' };

/** Goes on with what the visitor asked for, as far as the state allows: waits, stops to ask, or starts the job. */
function advance(state: LookupState, device: readonly DeviceParcel[], postcodes: readonly GivenPostcode[]): LookupState {
  if (state.job || state.intent === 'none') return state;
  const found = survey(state, device, postcodes);
  const track = state.intent === 'track';
  const stop = (changes: Partial<LookupState> = {}): LookupState => ({ ...state, intent: 'none', halted: state.halted + 1, ...changes });
  if (!found.match || found.typo || state.trouble?.kind === 'burst') return stop();
  if (found.onDevice) return { ...state, intent: 'none', trouble: null, job: { type: 'open', id: found.onDevice.id } };
  // Several numbers, or several carriers, are the visitor's choice: a paste never makes it for them.
  if (found.several.length && !track) return stop();
  if (found.need === 'wait') return state;
  if (found.need === 'code' || found.need === 'account' || found.need === 'carrier') return stop();
  if ((found.fields.length && !found.answered) || found.missing) {
    const offered = offer(found.inputCarrier, found.normalized);
    if (!track) return stop({ offered });
    if (found.missing) {
      return stop({ offered, trouble: { kind: 'validation', message: MISSING[found.missing.field] ?? 'error.postcode' } });
    }
    // The carrier only just turned out to want something: the visitor gets to see the field before the lookup goes.
    if (state.offered !== offered) return stop({ offered });
  }
  const input = lookupInput(found);
  return { ...state, intent: 'none', trouble: null, job: { type: 'lookup', input, carrier: input.carrier ?? found.carrier,
    ...(input.deliveryAddress ? { houseNumber: true } : {}) } };
}

/** A limit outlasts an edit: the countdown and the day's refusal are about the network, not about the text. */
const lasting = (trouble: LookupTrouble | null) => trouble?.kind === 'burst' || trouble?.kind === 'daily' ? trouble : null;

export function lookupStep(
  state: LookupState,
  event: LookupEvent,
  device: readonly DeviceParcel[] = [],
  postcodes: readonly GivenPostcode[] = [],
): LookupState {
  switch (event.type) {
    case 'edit': {
      if (state.job) return state;
      const before = survey(state, device, postcodes).normalized;
      let next: LookupState = { ...state, text: event.text, intent: 'none', raised: event.via === 'sent', paste: null, trouble: lasting(state.trouble) };
      const after = survey(next, device, postcodes);
      if (!after.several.some((number) => number.normalized === next.pick)) next = { ...next, pick: null };
      // A carrier chosen by hand was chosen for the number it stood beside.
      if (after.normalized !== before) next = { ...next, carrier: 'auto' };
      if (event.via === 'typing') return next;
      return advance({ ...next, settled: event.text, asked: after.normalized || null, intent: 'paste' }, device, postcodes);
    }
    case 'pause':
      return event.text === state.text && state.settled !== state.text ? { ...state, settled: state.text } : state;
    case 'blur': {
      const { normalized } = survey(state, device, postcodes);
      return normalized && state.asked !== normalized ? { ...state, asked: normalized } : state;
    }
    case 'submit': {
      if (state.job || state.trouble?.kind === 'burst') return state;
      const before = survey(state, device, postcodes);
      return advance({
        ...state,
        settled: state.text,
        raised: true,
        intent: 'track',
        paste: null,
        trouble: null,
        asked: before.normalized || state.asked,
        // Pressing Track with the question about the check digit in view answers it: track it as typed.
        asTyped: before.typo ? before.normalized : state.asTyped,
        offered: before.fields.length ? offer(before.inputCarrier, before.normalized) : state.offered,
      }, device, postcodes);
    }
    case 'asTyped': {
      if (state.job) return state;
      const { normalized } = survey(state, device, postcodes);
      return advance({ ...state, settled: state.text, raised: true, intent: 'track', trouble: lasting(state.trouble), asked: normalized || state.asked, asTyped: normalized }, device, postcodes);
    }
    case 'answer':
      return event.answer.trackingNumber === state.asked ? advance({ ...state, answer: event.answer }, device, postcodes) : state;
    case 'recheck':
      return state.answer ? { ...state, answer: null } : state;
    case 'pick':
      return state.job ? state : { ...state, pick: event.number, carrier: 'auto', asked: event.number, intent: 'none', trouble: lasting(state.trouble) };
    case 'choose': {
      if (state.job) return state;
      const completing = event.completing && event.carrier !== 'auto' ? { id: event.completing, carrier: event.carrier } : state.completing;
      return { ...state, carrier: event.carrier, completing, intent: 'none', trouble: lasting(state.trouble) };
    }
    case 'hint':
      return state.hint === event.carrier ? state : { ...state, hint: event.carrier };
    case 'fill': {
      if (state.job) return state;
      const { inputCarrier, inputsKey } = survey(state, device, postcodes);
      const key = event.carrier === inputCarrier ? inputsKey : event.carrier;
      return {
        ...state,
        inputs: { ...state.inputs, [key]: { ...state.inputs[key], [event.field]: event.value } },
        trouble: state.trouble?.kind === 'validation' ? null : state.trouble,
      };
    }
    case 'country':
      return state.job ? state : {
        ...state,
        countries: { ...state.countries, [event.carrier]: event.country },
        trouble: state.trouble?.kind === 'validation' ? null : state.trouble,
      };
    case 'failed': {
      const stopped = event.trouble.kind === 'verification' && state.job ? { ...event.trouble, job: state.job } : event.trouble;
      return { ...state, job: null, intent: 'none', trouble: stopped };
    }
    case 'checked': {
      // The lookup goes on only as it was stopped: the same number, carrier and inputs, with its notice still in view.
      const stopped = state.trouble?.kind === 'verification' ? state.trouble.job : undefined;
      if (state.job || stopped?.type !== 'lookup') return state;
      const found = survey(state, device, postcodes);
      if (found.need || found.onDevice || JSON.stringify(lookupInput(found)) !== JSON.stringify(stopped.input)) return state;
      return { ...state, intent: 'none', trouble: null, job: stopped };
    }
    case 'done':
      return state.job ? { ...state, job: null, intent: 'none' } : state;
    case 'cooled':
      return state.trouble?.kind === 'burst' ? { ...state, trouble: null } : state;
    case 'online':
      return state.trouble?.kind === 'offline' || state.trouble?.kind === 'unanswered' ? { ...state, trouble: null } : state;
    case 'pasteFailed':
      return { ...state, paste: event.reason };
  }
}

/**
 * What stands in for the carriers' answer when none came: the number stays a
 * suggestion, the lookup still works, and the first check asks again.
 */
export function unanswered(number: string): CarrierAnswer {
  if (isAmazonTrackingNumber(number)) return { trackingNumber: number, carrier: 'amazon-logistics', amazonShippingStatus: 'unavailable' };
  return { trackingNumber: number, carrier: 'unknown', checkFailed: true };
}
