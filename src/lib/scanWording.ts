import scanTemplates from 'universal-parcel-scraper/data/scan-templates.json';
import type { TrackingEvent } from '../types';
import type { Locale } from './locale';
import { localizedEventDescription, stageLabel, type Translate } from './messages';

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

/** The language a scan's words are in when they show as the carrier wrote them, in another than the reader's. */
export function foreignWording(event: Pick<TrackingEvent, 'description' | 'template' | 'wordingLanguage' | 'marked'>, t: Translate, locale: Locale): string | undefined {
  const language = event.template?.language ?? event.wordingLanguage;
  return language && baseLanguage(language) !== baseLanguage(locale) && event.description && localizedScanWording(event, t, locale) === event.description
    ? language : undefined;
}

/** What a scan's stage is called in the history: "Sent back" for the return of a parcel that was (`wasSentBack`). */
export function scanStep(event: Pick<TrackingEvent, 'stage'>, t: Translate, sentBack: boolean): string {
  return sentBack && event.stage === 'returned' ? t('stage.sent_back') : stageLabel(t, event.stage);
}

/**
 * The step to name above a scan's words in another language than the reader's, by the scan's id, for one day's scans as
 * the history lists them (`events`). A step the line right above already says, or is itself under, isn't said again, and
 * a notice in no stage has none.
 */
export function stepsAbove(events: readonly TrackingEvent[], t: Translate, locale: Locale, sentBack = false): ReadonlyMap<string, string> {
  const steps = new Map<string, string>();
  const said = (words: string) => words.normalize('NFC').toLocaleLowerCase(locale);
  let above: string[] = [];
  for (const event of events) {
    const step = event.stage !== 'pending' && foreignWording(event, t, locale) ? scanStep(event, t, sentBack) : undefined;
    const words = localizedScanWording(event, t, locale) || scanStep(event, t, sentBack);
    if (step && said(step) !== said(words) && !above.includes(said(step))) steps.set(event.id, step);
    above = [words, ...step ? [step] : []].map(said);
  }
  return steps;
}
