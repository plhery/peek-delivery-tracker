import { scanTemplate } from 'universal-parcel-scraper/app';
import { UNWORDED_STEP } from './eventIdentity';
import { inCountry } from './mainland';
import { remembered } from './remembered';
import type { JsonObject } from './types';

/** The words a scan was stored with, beside the plainer ones it is shown in (`plainlyWorded`, eventPlaces.ts). The API returns none of them. */
export const STORED_WORDS = 'stored_words';

const templateOf = remembered((source: string | null, providerCode: string | null, description: string, stage: string) => {
  const scan = { providerCode, description, stage };
  return scanTemplate(source, scan);
});

/**
 * The template of a carrier's scan whose status record names one for its code or words (`scanTemplate`), with the
 * language of those words: the apps show the template's text to a reader of another language. Peek's own rows take
 * none, and a universal provider's copy of the carrier's scan is read by its words alone, since its code is the
 * provider's. So is a row stored under no carrier (`unknown:`: before the parcel's was known, or a provider's row of a
 * third carrier or in other words), as a scan of the carrier the parcel has now (`parcelCarrier`): without one it takes none.
 * On a parcel nobody knows the carrier of, it takes the text of a wording every carrier means alike; one that some carrier
 * means another step by stays in the carrier's words.
 * The scan's stage goes with it: carriers use the same words for a parcel they only heard of, or for one on its way back to
 * its sender, and the text says that step.
 */
export function servedTemplate(event: JsonObject, parcelCarrier?: unknown): { id: string; language: string } | undefined {
  const stored = typeof event.provider_event_id === 'string' ? event.provider_event_id.split(':')[0]! : '';
  const early = stored === 'unknown' && typeof parcelCarrier === 'string';
  const source = early ? parcelCarrier : stored;
  const description = typeof event.description === 'string' ? event.description : '';
  if (['', 'app'].includes(source) || (stored === 'unknown' && !early) || !description || description === UNWORDED_STEP) return undefined;
  const carrier = source === 'unknown' ? null : source;
  const relayed = early || (typeof event.universal_provider === 'string' && event.universal_provider !== '');
  const providerCode = !relayed && typeof event.provider_code === 'string' ? event.provider_code : null;
  const stage = typeof event.stage === 'string' ? event.stage : '';
  const template = templateOf(carrier, providerCode, description, stage)
    ?? (typeof event[STORED_WORDS] === 'string' ? templateOf(carrier, providerCode, event[STORED_WORDS], stage) : undefined);
  return template ? { id: template.id, language: template.language } : undefined;
}

/** What an arrival at the destination is in a country the parcel only passes through. */
const ON_THE_WAY: Readonly<Record<string, string>> = {
  arrived_destination_country: 'arrived_transit_country', arrived_destination_airport: 'arrived_transit_airport',
};

/**
 * A served scan's template where the scan stood, in `country`. Forwarders call the airport a line flies to the destination's
 * whatever country the parcel goes on to: such an arrival in another country than the parcel's `destination` is one on the way.
 */
export function templateInCountry<T extends { id: string }>(template: T, country: string | undefined, destination: string | null): T {
  const passed = Object.hasOwn(ON_THE_WAY, template.id) ? ON_THE_WAY[template.id]! : undefined;
  return passed && inCountry(country, destination) === false ? { ...template, id: passed } : template;
}
