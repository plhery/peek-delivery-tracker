import {
  certainNumbers, linkedNumbersOnce, numberAlone, SHORTEST_BETWEEN_SPACES, wholeOfHalves, withListedNumbers, type NumberInText,
} from '../peek/lookup/reading';
import type { CarrierFrom, CarrierId, NewParcelInput } from '../types';
import { isAmazonTrackingNumber, requiresAmazonAccount } from './amazon';
import { carrierRequirements, isPickupCode, normalizeTrackingNumber, notTrackingNumber, readTrackingInput, requirementSatisfied, standInLink } from './carriers';
import { countryOfPostcode, initialPostcodeCountry, postcodeFieldFor, sentPostcodeCountry } from './postcodeCountry';
import { linkedPostcode, rememberedPostcodeField, type GivenPostcode } from './postcodeMemory';

/** The most numbers Add offers at once, as many as an email adds. */
const MOST_NUMBERS = 10;

/** One number an email or a narrow label broke over its lines: whole, it names its carrier, and no line of it does. */
function brokenOverLines(text: string, lines: readonly (NumberInText | null)[]): boolean {
  return !/[,;\t]/.test(text) && lines.every((line) => line?.match.confidence !== 'high')
    && numberAlone(text.replace(/\s+/g, ' '))?.match.confidence === 'high';
}

/** The numbers of a list with nothing else in it, one per line or parted by commas, whatever carrier their shapes fit. */
function listed(text: string): NumberInText[] | null {
  const parts = text.split(/[\r\n,;\t]+/).map((part) => part.trim()).filter(Boolean);
  const words = parts.length === 1 ? parts[0]!.split(/\s+/) : [];
  const numbers = (words.length > 1 && words.every((word) => word.length >= SHORTEST_BETWEEN_SPACES) ? words : parts).map((part) => numberAlone(part));
  return numbers.length > 1 && numbers.every((number) => number !== null) && !brokenOverLines(text, numbers) ? numbers : null;
}

/** Every parcel's number a text names, once each, past the most Add offers at once too. */
function everyNumber(text: string, country: string | null): NumberInText[] {
  if (!text.trim()) return [];
  const numbers = listed(text) ?? linkedNumbersOnce(withListedNumbers(certainNumbers(text), text));
  const each = new Map((wholeOfHalves(text, numbers) ?? numbers)
    .filter(({ normalized, match }) => !isAmazonTrackingNumber(normalized) && !requiresAmazonAccount(match.carrier)
      && !isPickupCode(normalized) && !notTrackingNumber(normalized, country))
    .map((number) => [number.normalized, number]));
  return [...each.values()];
}

/**
 * The parcels' numbers a text pasted in Add names, when there are several: a list of numbers, or those a message names,
 * read as an email's, or that one of its tracking labels lists, or one printed in two halves and those halves. One that
 * Add adds only with more, or never, is left out: Amazon's own, a pickup code, a phone's.
 */
export function severalNumbers(text: string, country: string | null): NumberInText[] {
  const every = everyNumber(text, country);
  return every.length > 1 ? every.slice(0, MOST_NUMBERS) : [];
}

/** What Add reads as one number, whole where the text prints it in two halves that a carrier claims together. */
export function readNumber(text: string): ReturnType<typeof readTrackingInput> {
  const [whole, ...halves] = wholeOfHalves(text, []) ?? [];
  return whole && !halves.length ? whole.match : readTrackingInput(text);
}

/** What the reader ticked (`true`) and left out among the numbers Add offers, by normalized number. */
export type SeveralChoices = ReadonlyMap<string, boolean>;

/** Whether a number is ticked: all are at first, but a whole number and its halves only where they are the likelier. */
export const isPicked = ({ normalized, either }: NumberInText, choices: SeveralChoices): boolean => choices.get(normalized) ?? either?.likely ?? true;

/** The reader's choices once they tick a number or leave it out: a whole number ticked leaves out its halves, and a half the whole. */
export function withChoice(choices: SeveralChoices, { normalized, either }: NumberInText, picked: boolean): SeveralChoices {
  const next = new Map(choices);
  if (picked) either?.not.forEach((other) => next.set(other, false));
  return next.set(normalized, picked);
}

/**
 * What stays in Add's field once the numbers it offered are added: the text past them, as typed, from the line after the
 * last of them, or from right behind it where the next one shares its line. Where that text names one of them again, or
 * loses the label that told the others, the others stay alone, one per line. Empty where the text names no more.
 */
export function textPastOffered(text: string, country: string | null): string {
  const every = everyNumber(text, country);
  const offered = every.slice(0, MOST_NUMBERS), left = every.slice(MOST_NUMBERS);
  if (!left.length) return '';
  const past = text.slice(Math.max(0, ...offered.map(({ match: { trackingNumber } }) => {
    const index = text.lastIndexOf(trackingNumber);
    return index < 0 ? 0 : index + trackingNumber.length;
  })));
  const namesTheOthers = (rest: string) => {
    const named = everyNumber(rest, country).map(({ normalized }) => normalized);
    // One alone is read as if typed.
    if (!named.length) named.push(normalizeTrackingNumber(readNumber(rest).trackingNumber));
    return left.every(({ normalized }, index) => named[index] === normalized)
      && !offered.some(({ normalized }) => named.includes(normalized));
  };
  return [past.replace(/^[^\r\n]*/, ''), past.replace(/^[^\s,;]*/, '')]
    .map((rest) => rest.replace(/^[\s,;]+/, '').trimEnd()).find(namesTheOthers)
    ?? left.map(({ match }) => match.trackingNumber).join('\n');
}

/**
 * One of several numbers as Add sends it: with the carrier its format names, and the postcode its own link holds where
 * that carrier takes one, or the one given before where it needs one. Without what its carrier needs it goes under
 * none, and the parcel's page asks, as for an email's.
 */
export function oneOfSeveral({ normalized, match }: NumberInText, postcodes: readonly GivenPostcode[], region: string | null):
Pick<NewParcelInput, 'trackingNumber' | 'trackingUrl' | 'dpdPostcode' | 'dpdPostcodeCountry'> & { carrier: CarrierId; carrierFrom: CarrierFrom } {
  const trackingNumber = match.trackingNumber.trim();
  const { carrier } = match;
  const unnamed = { trackingNumber, carrier: 'unknown', carrierFrom: 'none' } as const;
  if (carrier === 'unknown' || match.confidence === 'low') return unnamed;
  const fields = carrierRequirements(carrier, normalized, match.trackingUrl);
  const postcodeField = fields.find(({ field }) => field === 'dpdPostcode');
  const { value, country } = rememberedPostcodeField(carrier, normalized, postcodeField,
    linkedPostcode(match, carrier, postcodeField), postcodes);
  const from = countryOfPostcode(carrier, normalized, value, initialPostcodeCountry(carrier, normalized, [country, region]));
  const given = { dpdPostcode: value.trim().toUpperCase(), trackingUrl: match.trackingUrl ?? '', phoneDigits: '' };
  if (!fields.every((field) => requirementSatisfied(postcodeFieldFor(field, carrier, normalized, from), given[field.field]))) return unnamed;
  const trackingUrl = fields.some(({ field }) => field === 'trackingUrl') ? given.trackingUrl : standInLink(carrier, normalized, match.trackingUrl);
  return {
    trackingNumber, carrier, carrierFrom: 'format',
    ...trackingUrl ? { trackingUrl } : {},
    ...given.dpdPostcode ? { dpdPostcode: given.dpdPostcode, dpdPostcodeCountry: sentPostcodeCountry(carrier, from) } : {},
  };
}
