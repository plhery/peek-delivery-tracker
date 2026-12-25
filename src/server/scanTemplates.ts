import { scanTemplate } from 'universal-parcel-scraper/app';
import { UNWORDED_STEP } from './eventIdentity';
import { remembered } from './remembered';
import type { JsonObject } from './types';

/** The words a scan was stored with, beside the plainer ones it is shown in (`plainlyWorded`, eventPlaces.ts). The API returns none of them. */
export const STORED_WORDS = 'stored_words';

const templateOf = remembered((source: string, providerCode: string | null, description: string, stage: string) => {
  const scan = { providerCode, description, stage };
  return scanTemplate(source, scan);
});

/**
 * The template of a carrier's scan whose status record names one for its code or words (`scanTemplate`), with the
 * language of those words: the apps show the template's text to a reader of another language. Peek's own rows take
 * none, and a universal provider's copy of the carrier's scan is read by its words alone, since its code is the
 * provider's. So is a row stored under no carrier (`unknown:`: before the parcel's was known, or a provider's row of a
 * third carrier or in other words), as a scan of the carrier the parcel has now (`parcelCarrier`): without one it takes none.
 * The scan's stage goes with it: carriers use the same words for a parcel they only heard of, or for one on its way back to
 * its sender, and the text says that step.
 */
export function servedTemplate(event: JsonObject, parcelCarrier?: unknown): { id: string; language: string } | undefined {
  const stored = typeof event.provider_event_id === 'string' ? event.provider_event_id.split(':')[0]! : '';
  const early = stored === 'unknown' && typeof parcelCarrier === 'string';
  const source = early ? parcelCarrier : stored;
  const description = typeof event.description === 'string' ? event.description : '';
  if (['', 'app', 'unknown'].includes(source) || !description || description === UNWORDED_STEP) return undefined;
  const relayed = early || (typeof event.universal_provider === 'string' && event.universal_provider !== '');
  const providerCode = !relayed && typeof event.provider_code === 'string' ? event.provider_code : null;
  const stage = typeof event.stage === 'string' ? event.stage : '';
  const template = templateOf(source, providerCode, description, stage)
    ?? (typeof event[STORED_WORDS] === 'string' ? templateOf(source, providerCode, event[STORED_WORDS], stage) : undefined);
  return template ? { id: template.id, language: template.language } : undefined;
}
