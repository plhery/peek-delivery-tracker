import { trackingLocationCountry, trackingPlace, type TrackingPlace } from 'universal-parcel-scraper/app';
import type { Locale } from './locale';
import type { EventPlace, WrittenPlace } from '../types';

/** A final two-letter field, as in "Haiger, DE" or "Haiger (DE)". */
const FINAL_CODE = /^(.*\S)\s*[,;|(]\s*([A-Z]{2})\)?$/;

/**
 * The final code of a location, with what comes before it, when it is the country the server placed the scan in. A
 * code that is also a state, province or canton ("Haiger, DE", "Wilmington, DE", "Toronto, CA", "Los Angeles, CA")
 * is not read as a country on its own; where the scan was placed settles it.
 */
function placedCode(location: string, placed: string | null | undefined): { country: string; place: string } | null {
  const code = placed ? FINAL_CODE.exec(location.trim()) : null;
  return code && code[2] === placed ? { country: placed, place: code[1] } : null;
}

/** The script a reader of each language reads besides Latin: a Russian or Ukrainian reader's Cyrillic, a Chinese reader's characters. */
const OWN_SCRIPT: Partial<Record<Locale, string>> = { ru: '\\p{Script=Cyrillic}', uk: '\\p{Script=Cyrillic}', zh: '\\p{Script=Han}' };
const foreignLetters = new Map<Locale | undefined, RegExp>();

/** CTT's site code and office ahead of its place ("1234567 - (CDP) 3045 - Coimbra 3045"). */
const CTT_SITE = /^\d{6,7} - \(/;

/**
 * Whether a location is shown by its town's name, as the server's place lookup gives it, rather than as written: it
 * has a letter in a script other than Latin and the one the reader's language is written in ("深圳市" for all but a
 * Chinese reader, "東京都 ちよだ" for every one, "Москва" for all but a Russian reader), or it starts with CTT's site
 * code. The stored scan keeps its words.
 */
export function romanisesPlace(location: string, locale?: Locale): boolean {
  let foreign = foreignLetters.get(locale);
  if (!foreign) {
    foreign = new RegExp(`(?![\\p{Script=Latin}${(locale && OWN_SCRIPT[locale]) ?? ''}])\\p{L}`, 'u');
    foreignLetters.set(locale, foreign);
  }
  return foreign.test(location) || CTT_SITE.test(location);
}

/**
 * A scan's location for display: the country it names, and the rest of it, as the server read its words against the
 * scan's place and the parcel's countries (`written_place`), or as read here for a row without that. One written
 * in a script the reader may not read, or behind CTT's site code (`romanisesPlace`), is named by the town the server
 * placed it in ("深圳市" is Shenzhen), or by the country alone where the server placed it no closer, and kept as
 * written where it placed it nowhere.
 */
export function scanPlace(location: string, placed?: Pick<EventPlace, 'country' | 'name' | 'precision'> | null, locale?: Locale,
  written?: Pick<WrittenPlace, 'country' | 'name'> | null): TrackingPlace {
  if (placed && romanisesPlace(location, locale)) return { country: placed.country, place: placed.precision === 'city' ? placed.name : '' };
  if (written) return { country: written.country ?? null, place: written.name };
  const read = trackingPlace(location);
  return read.country ? read : placedCode(location, placed?.country) ?? read;
}

/**
 * Whether a scan's place is a country its carrier wrote no word for: an end of the journey the server drew for the map
 * (countryLine.ts). It says which country the parcel was in, not which of its clocks the scan was written by.
 */
export const drawnEnd = (scan: { location?: string | null; place?: Pick<EventPlace, 'precision'> | null }): boolean =>
  scan.place?.precision === 'country' && !scan.location?.trim();

/**
 * The country a scan's location names, as the passport counts it: a final field or a region's code, never one guessed
 * from a town. The server's reading (`passport_country`) when it read the words; else its final field, or a code that
 * is also a state counting once the scan was placed in that country.
 */
export function scanCountry(location: string | undefined, placed?: string | null, written?: WrittenPlace | null): string | null {
  if (written) return written.passport_country ?? null;
  return trackingLocationCountry(location) ?? (location ? placedCode(location, placed)?.country ?? null : null);
}
