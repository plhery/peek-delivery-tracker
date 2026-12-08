'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { GuideLink } from '../generated/guides';
import { useI18n } from '../i18n';
import { guideLanguage, type GuideLanguage, type Locale } from '../lib/locale';
import { guidePath } from './paths';

/** The guides' links in some of the languages they are written in, as a page hands them to its client. */
export type GuideLinkSets = Partial<Record<GuideLanguage, readonly GuideLink[]>>;

const GuideLinksContext = createContext<GuideLinkSets | undefined>(undefined);
/** Every language's links, once the page has switched to a language it was not given. */
let everyLanguage: GuideLinkSets | undefined;
let fetching: Promise<void> | undefined;

/**
 * Holds the guides' links the page was given, for the screens below to read in the page's language. The server gives
 * the page's language's and English's, never every language's, so the landing's first scripts carry none of them.
 */
export function GuideLinksProvider({ links, children }: { links: GuideLinkSets | undefined; children: ReactNode }) {
  return <GuideLinksContext value={links}>{children}</GuideLinksContext>;
}

/**
 * What showing the page in `locale` waits for besides its messages: every language's links, fetched once, when the
 * page was given some but not that language's. Null when nothing is missing, and on a site that serves no guides.
 */
export function guideLinksFor(given: GuideLinkSets | undefined, locale: Locale): Promise<void> | null {
  if (!given || given[guideLanguage(locale)] || everyLanguage) return null;
  fetching ??= import('../generated/guides').then(({ GUIDE_LINKS }) => { everyLanguage = GUIDE_LINKS; }, (error: unknown) => {
    fetching = undefined;
    throw error;
  });
  return fetching;
}

/** The guides' links in the language the reader reads them in: the page's, or the nearest one they are written in. */
export function useGuideLinks(): { language: GuideLanguage; links: readonly GuideLink[] } {
  const { locale } = useI18n();
  const given = useContext(GuideLinksContext);
  const language = guideLanguage(locale);
  return { language, links: given?.[language] ?? everyLanguage?.[language] ?? [] };
}

/** A guide's address in the reader's language, or the nearest one it is written in; null for an id with no guide. */
export function useGuideHref(id: string): string | null {
  const { language, links } = useGuideLinks();
  const guide = links.find((link) => link.id === id);
  return guide ? guidePath(language, guide.slug) : null;
}
