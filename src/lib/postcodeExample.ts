import postcodes from '../../shared/postcode-examples.json';
import { carrierInfo, type FormRequirement } from './carriers';
import type { CarrierId } from '../types';
import { zoneCountry } from './zoneCountries';

const EXAMPLES: Readonly<Record<string, string>> = postcodes.examples;

/**
 * The country this device is set up for, among those whose postcodes the app knows: its clock's, otherwise the first
 * region its languages name ("en-US"). A clock on another country's time names none, whatever the language: Chrome's
 * English is en-US wherever it runs.
 */
export function deviceCountry(
  timeZone: string | undefined = Intl.DateTimeFormat().resolvedOptions().timeZone,
  languages: readonly string[] = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language],
): string | null {
  const country = timeZoneRegion(timeZone);
  if (country) return Object.hasOwn(EXAMPLES, country) ? country : null;
  for (const language of languages) {
    const region = languageRegion(language);
    if (region && Object.hasOwn(EXAMPLES, region)) return region;
  }
  return null;
}

/**
 * The country of this browser's clock (`zoneCountry`). None for UTC or an offset: the IP country then stands in. Sent
 * as the lookup country, as the apps send their region.
 */
export function timeZoneRegion(timeZone: string | undefined = Intl.DateTimeFormat().resolvedOptions().timeZone): string | null {
  return timeZone ? zoneCountry(timeZone) : null;
}

/**
 * The country this device is set up for, whichever it is, where the reader dials a phone number: its clock's
 * (`timeZoneRegion`), otherwise the first region its languages name.
 */
export function deviceRegion(
  timeZone: string | undefined = Intl.DateTimeFormat().resolvedOptions().timeZone,
  languages: readonly string[] = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language],
): string | null {
  return timeZoneRegion(timeZone) ?? languages.map(languageRegion).find(Boolean) ?? null;
}

/** The region a language names ("en-US"). */
function languageRegion(language: string): string | undefined {
  return /[-_]([A-Za-z]{2})(?:[-_]|$)/.exec(language)?.[1]?.toUpperCase();
}

/**
 * The example shown in a carrier's field. A national carrier states its own
 * postcode, and a field for another country's postcode that country's, or
 * none (an empty placeholder). One that takes any country's leaves it out and
 * shows the country named beside the field (the reader's where the carrier
 * reads the postcode alone and none is named), or the carrier's own when the
 * device does not tell.
 */
export function postcodeExample(
  carrierId: CarrierId,
  requirement: Pick<FormRequirement, 'field' | 'placeholder'>,
  country: string | null = deviceCountry(),
): string | undefined {
  if (requirement.field !== 'dpdPostcode' || requirement.placeholder !== undefined) return requirement.placeholder || undefined;
  return [country, ...carrierInfo(carrierId).countries]
    .map((code) => (code && Object.hasOwn(EXAMPLES, code) ? EXAMPLES[code] : undefined))
    .find(Boolean);
}

/** A postcode field that takes letters: shown in capitals, as carriers print them. */
export function lettersPostcode(requirement: Pick<FormRequirement, 'field' | 'inputMode'>): boolean {
  return requirement.field === 'dpdPostcode' && requirement.inputMode !== 'numeric';
}

/** A country's postcode, as its own examples write one; none for a country without postcodes. */
export function countryPostcodeExample(country: string | null | undefined): string | undefined {
  return country && Object.hasOwn(EXAMPLES, country) ? EXAMPLES[country] : undefined;
}
