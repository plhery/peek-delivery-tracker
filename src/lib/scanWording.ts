import scanTemplates from 'universal-parcel-scraper/data/scan-templates.json';
import type { TrackingEvent } from '../types';
import type { Locale } from './locale';
import { localizedEventDescription, type Translate } from './messages';

// The common scans' texts in every language, apart from the app's other words: only what lists a parcel's scans needs
// them, and no page starts with it (landingScripts.test.ts).

const templateTexts: Record<string, Record<string, string>> = Object.fromEntries(
  Object.entries(scanTemplates.templates).map(([id, template]) => [id, template.text]),
);
const baseLanguage = (language: string) => language.split('-')[0];

/**
 * A scan's words for the reader. A common scan the carrier worded in another language than the reader's names its
 * template (the scraper's data/scan-templates.json), whose words in the reader's language it reads in; the rest read
 * as `localizedEventDescription` reads them. The reader's own mark of delivery says it is theirs.
 */
export function localizedScanWording(event: Pick<TrackingEvent, 'description' | 'template' | 'marked'>, t: Translate, locale: Locale): string {
  if (event.marked) return t('parcel.markedByYou');
  const { template } = event;
  const texts = template && baseLanguage(template.language) !== baseLanguage(locale) && Object.hasOwn(templateTexts, template.id)
    ? templateTexts[template.id] : undefined;
  return texts?.[locale] ?? texts?.en ?? localizedEventDescription(event.description, t);
}
