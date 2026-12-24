import { scanTemplate } from 'universal-parcel-scraper/app';
import { UNWORDED_STEP } from './eventIdentity';
import type { JsonObject } from './types';

/** The words a scan was stored with, beside the plainer ones it is shown in (`plainlyWorded`, eventPlaces.ts). The API returns none of them. */
export const STORED_WORDS = 'stored_words';

/**
 * The template of a carrier's scan whose status record names one for its code or words (`scanTemplate`), with the
 * language of those words: the apps show the template's text to a reader of another language. Peek's own rows and the
 * rows of no known carrier take none, and a universal provider's copy of the carrier's scan is read by its words
 * alone, since its code is the provider's.
 */
export function servedTemplate(event: JsonObject): { id: string; language: string } | undefined {
  const source = typeof event.provider_event_id === 'string' ? event.provider_event_id.split(':')[0]! : '';
  const description = typeof event.description === 'string' ? event.description : '';
  if (['', 'app', 'unknown'].includes(source) || !description || description === UNWORDED_STEP) return undefined;
  const relayed = typeof event.universal_provider === 'string' && event.universal_provider !== '';
  const providerCode = !relayed && typeof event.provider_code === 'string' ? event.provider_code : null;
  const template = scanTemplate(source, { providerCode, description })
    ?? (typeof event[STORED_WORDS] === 'string' ? scanTemplate(source, { providerCode, description: event[STORED_WORDS] }) : undefined);
  return template ? { id: template.id, language: template.language } : undefined;
}
