import { GUIDE_LINKS } from '../generated/guides';
import type { GuideLinkSets } from '../guides/GuideLinks';
import { guideLanguage, type Locale } from '../lib/locale';
import { guidePagesOn } from './guideSettings';

/**
 * The guides' links an app page hands its client: in the language the page is written in, and in English, which a
 * choice saved in the browser may show the page in before it is drawn. The page fetches the others' when the reader
 * switches to one. None on a site that serves no guides.
 */
export function appGuideLinks(locale: Locale, env: NodeJS.ProcessEnv = process.env): GuideLinkSets | undefined {
  if (!guidePagesOn(env)) return undefined;
  const language = guideLanguage(locale);
  return { en: GUIDE_LINKS.en, [language]: GUIDE_LINKS[language] };
}
