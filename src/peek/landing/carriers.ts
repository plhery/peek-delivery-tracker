import { LANDING_CARRIERS, type LandingCarrierId } from '../../generated/landingCarriers';
import type { CarrierInfo } from '../../lib/carriers';
import { nameList } from '../../lib/format';
import { catalogLanguage, tagLocale, type Locale } from '../../lib/locale';

export type { LandingCarrierId };

/** What the landing shows of a carrier: its name and its colour. */
export type LandingCarrier = Pick<CarrierInfo, 'id' | 'name' | 'color'>;

/**
 * A carrier the landing shows, as `carrierInfo` gives it, from the landing's own few carriers: the landing renders
 * without the whole catalog, which the field loads once the page is live.
 */
export function landingCarrier(id: LandingCarrierId, locale?: string): LandingCarrier {
  const { color, names } = LANDING_CARRIERS[id];
  const language = (locale && tagLocale(locale)) || 'en';
  const named: Partial<Record<Locale, string>> = names;
  return { id, name: named[language] ?? named[catalogLanguage(language)] ?? names.en, color };
}

/** Carriers' names as a list in the reader's language: "DHL, UPS and Swiss Post". */
export function landingCarrierList(
  ids: readonly LandingCarrierId[], locale: string, languageTag: string, type: 'conjunction' | 'disjunction' = 'conjunction',
): string {
  return nameList(ids.map((id) => landingCarrier(id, locale).name), languageTag, type);
}
