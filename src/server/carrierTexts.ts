import 'server-only';
import path from 'node:path';
import { carrierPath, hasCarrierPages } from '../carriers/paths';
import { CARRIER_LINKS, type CarrierLink } from '../generated/carriers';
import { parseCarrierText } from '../guides/markdown';
import { isLocale, PAGE_LANGUAGES, SUPPORTED_LOCALES, type PageAddresses, type PageLanguage } from '../lib/locale';
import { pageFiles } from './pageFiles';

// `./carriers` is the scraper's list of every carrier Peek tracks; this is the few with a page of their own.
const files = pageFiles((language, id) => path.join(/* turbopackIgnore: true */ process.cwd(), 'content', 'carriers', id, `${language}.md`), parseCarrierText);

/** The carriers with a page in a language, in the order the site shows them. */
export function carrierLinks(locale: PageLanguage): readonly CarrierLink[] {
  return CARRIER_LINKS[locale];
}

/** The carrier's page an address names, in the address's language. */
export function carrierLinkBySlug(locale: PageLanguage, slug: string): CarrierLink | undefined {
  return CARRIER_LINKS[locale].find((link) => link.slug === slug);
}

/** The languages a carrier's page is written in, the site's own first, in its order, then those with pages alone. */
export function carrierLanguages(id: string): PageLanguage[] {
  return PAGE_LANGUAGES.filter((locale) => CARRIER_LINKS[locale].some((link) => link.id === id));
}

/** A carrier's page, set as its language sets it, dated no later than the build. */
export const carrierText = files.text;

/** The description of each carrier's page of a language and the day it was last checked, by the carrier's id, without reading the pages' texts. */
export const carrierSummaries = (locale: PageLanguage) => files.summaries(locale, CARRIER_LINKS[locale].map(({ id }) => id));

/**
 * Where a carrier's page lives in the languages of the site with carriers' pages (`hasCarrierPages`): its own
 * page in a language it is written in, the carriers' own page of any other. A language of the site no
 * carrier's page is written in yet has no address, so no link leads to its empty carriers' page; nor has a
 * language with pages alone, but where the carrier is written in it. With no carrier named, the carriers' own page.
 */
export function carrierAddresses(id?: string): PageAddresses {
  const slug = (language: PageLanguage) => CARRIER_LINKS[language].find((link) => link.id === id)?.slug;
  return Object.fromEntries([
    ...SUPPORTED_LOCALES.filter(hasCarrierPages).map((locale) => [locale, carrierPath(locale, slug(locale))]),
    ...(id ? carrierLanguages(id) : []).filter((language) => !isLocale(language)).map((language) => [language, carrierPath(language, slug(language))]),
  ]) as PageAddresses;
}

/**
 * A carrier's page, or the carriers' own page, in the languages it is written in, as search engines are
 * told: each language's address on `origin`, and the English one for a reader of none of them. A
 * carrier's page names only its own languages; the carriers' own page those of the site with carriers' pages.
 */
export function carrierAlternates(origin: URL, id?: string): Partial<Record<PageLanguage, string>> & Record<'x-default', string> {
  const addresses = carrierAddresses(id);
  return {
    ...Object.fromEntries((id ? carrierLanguages(id) : SUPPORTED_LOCALES.filter(hasCarrierPages)).map((locale) => [locale, new URL(addresses[locale]!, origin).href])),
    'x-default': new URL(addresses.en, origin).href,
  };
}
