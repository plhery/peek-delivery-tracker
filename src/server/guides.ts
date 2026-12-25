import 'server-only';
import path from 'node:path';
import { GUIDE_LINKS, type GuideLink } from '../generated/guides';
import { parseGuide } from '../guides/markdown';
import { guidePath } from '../guides/paths';
import { GUIDE_LANGUAGES, type GuideLanguage } from '../lib/locale';
import { pageFiles } from './pageFiles';

const files = pageFiles((language, id) => path.join(/* turbopackIgnore: true */ process.cwd(), 'content', 'guides', id, `${language}.md`), parseGuide);

/** The guides of a language, in the order the site shows them. */
export function guideLinks(locale: GuideLanguage): readonly GuideLink[] {
  return GUIDE_LINKS[locale];
}

/** The guide an address names, in the address's language. */
export function guideLinkBySlug(locale: GuideLanguage, slug: string): GuideLink | undefined {
  return GUIDE_LINKS[locale].find((link) => link.slug === slug);
}

/** A guide's text, set as its language sets it, dated no later than the build. */
export const guide = files.text;

/** The description of each guide of a language and the day its facts were last checked, by the guide's id, without reading the guides' texts. */
export const guideSummaries = (locale: GuideLanguage) => files.summaries(locale, GUIDE_LINKS[locale].map(({ id }) => id));

/** Where one guide lives in every language it is written in, or the guides' own page when no guide is named. */
export function guideAddresses(id?: string): Record<GuideLanguage, string> {
  return Object.fromEntries(GUIDE_LANGUAGES.map((locale) => [
    locale,
    guidePath(locale, id && GUIDE_LINKS[locale].find((link) => link.id === id)?.slug),
  ])) as Record<GuideLanguage, string>;
}

/**
 * A guide, or the guides' own page, in every language as search engines are told: each language's
 * address on `origin`, and the English one for a reader of none of them.
 */
export function guideAlternates(origin: URL, id?: string): Record<GuideLanguage | 'x-default', string> {
  const addresses = guideAddresses(id);
  return {
    ...Object.fromEntries(GUIDE_LANGUAGES.map((locale) => [locale, new URL(addresses[locale], origin).href])) as Record<GuideLanguage, string>,
    'x-default': new URL(addresses.en, origin).href,
  };
}
