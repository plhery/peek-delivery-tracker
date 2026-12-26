import 'server-only';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { GuideFrame } from '../guides/GuideFrame';
import { GuideIndex } from '../guides/GuideIndex';
import { GuidePage } from '../guides/GuidePage';
import { frenchSpacing } from '../guides/markdown';
import { CARRIER_HANDOFF_BOOTSTRAP } from '../lib/carrierHandoffConfig';
import { hrefLanguage, hrefLanguages, interfaceLanguage, isPageOnlyLanguage, PAGE_ONLY_LANGUAGES, SUPPORTED_LOCALES, type GuideLanguage, type Locale, type PageLanguage } from '../lib/locale';
import type { Translate } from '../lib/messages';
import { guide, guideAddresses, guideAlternates, guideLinkBySlug, guideLinks, guideSummaries } from './guides';
import { guidePagesOn } from './guideSettings';
import { landingAddress } from './landingMetadata';
import { jsonForScript, peekOrganization } from './landingStructuredData';
import { messagesFor } from './requestLocale';
import { requestOrigin, siteOrigin } from './requestOrigin';
import { PREVIEW_LOCALES, sitePicture, wordsIn } from './sitePreview';
import { siteName, siteSettings } from './siteSettings';

/** How many other guides a guide offers below its text. */
const READ_ON = 3;

/** The words of a guides page, and of a carrier's. French sets its punctuation there as its guides do. */
export function guideWords(locale: Locale): Translate {
  const t = wordsIn(locale);
  return locale === 'fr' ? (key, variables) => frenchSpacing(t(key, variables)) : t;
}

/** Each language's name, written in that language, for the foot of a guides page: the site's own, and those with pages alone. */
export const languageNames = () => Object.fromEntries([
  ...SUPPORTED_LOCALES.map((locale) => [locale, messagesFor(locale)[`language.${locale}`]]),
  ...Object.entries(PAGE_ONLY_LANGUAGES).map(([language, { name }]) => [language, name]),
]) as Record<PageLanguage, string>;

/**
 * A guides page's metadata, or a carrier's page's: its title with the site's name, its address in each
 * language it is written in on the site's canonical origin, each language named as hreflang names it, and
 * Peek's own picture in the page's language, or for a language with pages alone, in the language around its text.
 */
export async function pageMetadata(locale: PageLanguage, alternates: (site: URL) => Partial<Record<PageLanguage | 'x-default', string>>, title: string, description: string, article?: { published: string; updated: string }): Promise<Metadata> {
  const origin = await requestOrigin();
  const languages = alternates(await siteOrigin());
  const address = languages[locale];
  const picture = sitePicture(origin, interfaceLanguage(locale));
  return {
    metadataBase: origin,
    title: `${title} — ${siteName()}`,
    description,
    alternates: { canonical: address, languages: hrefLanguages(languages) },
    openGraph: {
      ...(article ? { type: 'article', publishedTime: article.published, modifiedTime: article.updated } : { type: 'website' }),
      url: address,
      siteName: siteName(),
      locale: isPageOnlyLanguage(locale) ? PAGE_ONLY_LANGUAGES[locale].preview : PREVIEW_LOCALES[locale],
      title,
      description,
      images: [picture],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [picture.url],
    },
  };
}

/** The guides page's metadata, or none on a site that serves no guides (`GUIDE_PAGES`), whose page is the 404 page. */
export async function guideIndexMetadata(locale: GuideLanguage): Promise<Metadata> {
  if (!guidePagesOn()) return {};
  const t = guideWords(locale);
  return pageMetadata(locale, (site) => guideAlternates(site), t('guides.heading'), t('guides.lead'));
}

/** A guide's metadata, or none of its own for a slug without a guide or on a site that serves none, which the page answers with a 404. */
export async function guideMetadata(locale: GuideLanguage, slug: string): Promise<Metadata> {
  const link = guidePagesOn() && guideLinkBySlug(locale, slug);
  if (!link) return {};
  const { title, description, published, updated } = guide(locale, link.id);
  return pageMetadata(locale, (site) => guideAlternates(site, link.id), title, description, { published, updated });
}

/** The guides of a language, each with what it says of itself. */
async function described(locale: GuideLanguage) {
  const summaries = await guideSummaries(locale);
  return guideLinks(locale).map((link) => ({ link, description: summaries.get(link.id)!.description }));
}

/** The guides of a language, all on one page, on a site that serves them. */
export async function GuideIndexRoute({ locale }: { locale: GuideLanguage }) {
  await connection();
  if (!guidePagesOn()) notFound();
  const t = guideWords(locale);
  return <GuideFrame locale={locale} t={t} addresses={guideAddresses()} languageNames={languageNames()} screen={`guides/${locale}`} site={siteSettings()}>
    <GuideIndex locale={locale} t={t} guides={await described(locale)} />
  </GuideFrame>;
}

/**
 * One guide, in the language of its address. The proxy sends an address without a guide, and every guide on a
 * site that serves none, to the site's 404 page before it gets here; reached anyway, such an address is still a 404.
 */
export async function GuideRoute({ locale, slug }: { locale: GuideLanguage; slug: string }) {
  await connection();
  if (!guidePagesOn()) notFound();
  const links = guideLinks(locale);
  const at = links.findIndex((link) => link.slug === slug);
  if (at < 0) notFound();
  const link = links[at];
  const text = guide(locale, link.id);
  const t = guideWords(locale);
  const site = await siteOrigin();
  const alternates = guideAlternates(site, link.id);
  const url = alternates[locale];
  const peek = peekOrganization(site);
  // The guides that follow this one in the list, around its end.
  const others = (await described(locale)).filter((other) => other.link.id !== link.id);
  const next = [...others.slice(at), ...others.slice(0, at)].slice(0, READ_ON);
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article', headline: text.title, description: text.description, inLanguage: hrefLanguage(locale),
        datePublished: text.published, dateModified: text.updated, mainEntityOfPage: url,
        image: sitePicture(site, locale).url, author: peek, publisher: peek,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: siteName(), item: landingAddress(site, locale) },
          { '@type': 'ListItem', position: 2, name: t('guides.title'), item: guideAlternates(site)[locale] },
          { '@type': 'ListItem', position: 3, name: text.title, item: url },
        ],
      },
    ],
  };
  return <GuideFrame locale={locale} t={t} addresses={guideAddresses(link.id)} languageNames={languageNames()} screen={`guides/${locale}/${link.id}`} site={siteSettings()}>
    {/* Data, not a script: the browser runs nothing of it, so the page's script policy does not apply. */}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForScript(data) }} />
    {text.blocks.some((block) => block.type === 'checker') && <script dangerouslySetInnerHTML={{ __html: CARRIER_HANDOFF_BOOTSTRAP }} />}
    <GuidePage guide={text} id={link.id} locale={locale} t={t} links={links} others={next} />
  </GuideFrame>;
}
