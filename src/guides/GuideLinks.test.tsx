import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { GUIDE_LINKS } from '../generated/guides';
import { I18nProvider, LanguageControl, useI18n } from '../i18n';
import { guideLanguage } from '../lib/locale';
import { GuideLinksProvider, guideLinksFor, useGuideHref, useGuideLinks, type GuideLinkSets } from './GuideLinks';

/** Every language the page was drawn in, with whether the guides' links it showed were that language's. */
const drawn: [string, boolean][] = [];

function Probe() {
  const { locale } = useI18n();
  const { links } = useGuideLinks();
  const href = useGuideHref('amazon-orders');
  const own = GUIDE_LINKS[guideLanguage(locale)];
  drawn.push([locale, links === own || (links.length === own.length && links.every((link, index) => link.slug === own[index].slug))]);
  return <p data-testid="guide">{links[0]?.title}|{href}</p>;
}

it('waits for nothing in a language the page was given, nor on a site without guides', () => {
  expect(guideLinksFor({ en: GUIDE_LINKS.en, fr: GUIDE_LINKS.fr }, 'fr')).toBeNull();
  expect(guideLinksFor({ en: GUIDE_LINKS.en }, 'ru')).toBeNull();
  expect(guideLinksFor(undefined, 'de')).toBeNull();
});

it('shows the links of the page\'s language from the page, and switches language only once the new one\'s are here', async () => {
  const user = userEvent.setup();
  const given: GuideLinkSets = { en: GUIDE_LINKS.en };
  render(<I18nProvider along={(locale) => guideLinksFor(given, locale)}>
    <GuideLinksProvider links={given}><LanguageControl /><Probe /></GuideLinksProvider>
  </I18nProvider>);
  expect(screen.getByTestId('guide')).toHaveTextContent(GUIDE_LINKS.en[0].title);

  await user.selectOptions(screen.getByRole('combobox'), 'de');
  expect(await screen.findByText(new RegExp(GUIDE_LINKS.de[0].title.slice(0, 20)))).toBeInTheDocument();
  const amazon = GUIDE_LINKS.de.find(({ id }) => id === 'amazon-orders')!;
  expect(screen.getByTestId('guide')).toHaveTextContent(`/de/guides/${amazon.slug}`);
  // Brazil's readers read the guides in European Portuguese, which came with every other language's.
  await user.selectOptions(screen.getByRole('combobox'), 'pt-br');
  expect(await screen.findByText(new RegExp(GUIDE_LINKS.pt[0].title.slice(0, 20)))).toBeInTheDocument();
  expect(drawn.map(([locale]) => locale)).toEqual(expect.arrayContaining(['en', 'de', 'pt-br']));
  expect(drawn.filter(([, own]) => !own)).toEqual([]);
});
