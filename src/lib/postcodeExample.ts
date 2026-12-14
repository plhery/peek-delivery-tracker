import { timeZoneCountry } from 'universal-parcel-scraper';
import postcodes from '../../shared/postcode-examples.json';
import { carrierInfo, type CarrierInputRequirement } from './carriers';
import type { CarrierId } from '../types';
import { US_TIME_ZONE } from './units';

const EXAMPLES: Readonly<Record<string, string>> = postcodes.examples;
const TIME_ZONES: Readonly<Record<string, string>> = postcodes.timeZones;

/**
 * The country this device is set up for: its clock's when one country keeps
 * that time, otherwise the first region its languages name ("en-US").
 */
export function deviceCountry(
  timeZone: string | undefined = Intl.DateTimeFormat().resolvedOptions().timeZone,
  languages: readonly string[] = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language],
): string | null {
  if (timeZone && Object.hasOwn(TIME_ZONES, timeZone)) return TIME_ZONES[timeZone]!;
  for (const language of languages) {
    const region = languageRegion(language);
    if (region && Object.hasOwn(EXAMPLES, region)) return region;
  }
  return null;
}

/** The names browsers give, after CLDR's, to zones the tz database has renamed since. */
const RENAMED_ZONES: Readonly<Record<string, string>> = {
  'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Rangoon': 'Asia/Yangon',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Atlantic/Faeroe': 'Atlantic/Faroe', 'Europe/Kiev': 'Europe/Kyiv',
};

/**
 * The country of this browser's clock, when the zone is one country's: a country that keeps one civil time, or one of
 * the United States' zones. None for UTC, an offset, or a zone of a country with several (the IP country then stands
 * in). Sent as the lookup country, as the apps send their region.
 */
export function timeZoneRegion(timeZone: string | undefined = Intl.DateTimeFormat().resolvedOptions().timeZone): string | null {
  if (!timeZone) return null;
  const zone = RENAMED_ZONES[timeZone] ?? timeZone;
  return timeZoneCountry(zone) ?? (US_TIME_ZONE.test(zone) ? 'US' : null);
}

/**
 * The country this device is set up for, whichever it is, where the reader dials a phone number: its clock's when one
 * country keeps that time (`timeZoneRegion`), otherwise the first region its languages name.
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
  requirement: Pick<CarrierInputRequirement, 'field' | 'placeholder'>,
  country: string | null = deviceCountry(),
): string | undefined {
  if (requirement.field !== 'dpdPostcode' || requirement.placeholder !== undefined) return requirement.placeholder || undefined;
  return [country, ...carrierInfo(carrierId).countries]
    .map((code) => (code && Object.hasOwn(EXAMPLES, code) ? EXAMPLES[code] : undefined))
    .find(Boolean);
}

/** A postcode field that takes letters: shown in capitals, as carriers print them. */
export function lettersPostcode(requirement: Pick<CarrierInputRequirement, 'field' | 'inputMode'>): boolean {
  return requirement.field === 'dpdPostcode' && requirement.inputMode !== 'numeric';
}

/** A country's postcode, as its own examples write one; none for a country without postcodes. */
export function countryPostcodeExample(country: string | null | undefined): string | undefined {
  return country && Object.hasOwn(EXAMPLES, country) ? EXAMPLES[country] : undefined;
}
