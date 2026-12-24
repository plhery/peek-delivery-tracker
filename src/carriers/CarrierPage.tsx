import type { CarrierLink } from '../generated/carriers';
import type { GuideLink } from '../generated/guides';
import { GuideCta, GuideMeta, GuideText } from '../guides/GuidePage';
import type { CarrierText } from '../guides/markdown';
import { carrierInfo } from '../lib/carriers';
import { documentLanguage, type Locale, type PageLanguage } from '../lib/locale';
import type { Translate } from '../lib/messages';
import type { CarrierId } from '../types';
import { CarrierCard } from './CarrierIndex';
import { CarrierTracker } from './CarrierTracker';
import { carrierPath } from './paths';
import { callsNumbers } from './phones';
import { SectionReads } from './SectionReads';

/** The second address of a carrier page's status section, beside its heading's own (`statusHeading`). */
const STATUS_ANCHOR = 'statuses';

/**
 * One carrier's page: its title, the tracker for its parcels right below, its
 * text, the way to the tracker again, and the language's other carriers. It
 * has no picture: the tracker stands where a guide's picture does. A page in
 * a language with pages alone has its title and text in that language, and
 * everything around them in `locale`. Its status section has a second address, which released apps link,
 * the same in every language (`STATUS_ANCHOR`), and the parts of the page that are read are counted (`SectionReads`).
 * On a phone, a tap on a phone number in the text calls it (`callsNumbers`). Under the tracker it says that Peek is not
 * the carrier, and that it shows what the carrier's own tracking publishes, except for a carrier Peek only links to.
 */
export function CarrierPage({ text, carrier, locale, language = locale, t, guides, others, statuses }: {
  text: CarrierText;
  carrier: CarrierLink;
  locale: Locale;
  /** The language of the page's title and text, when it is not `locale`. */
  language?: PageLanguage;
  t: Translate;
  /** The guides in the language `locale` reads them in (`guideLanguage`), which its text may link. */
  guides: readonly GuideLink[];
  /** The other carriers with a page in this language, with what each answers, and its language when it is not `locale`. */
  others: readonly { link: CarrierLink; description: string; language?: PageLanguage }[];
  /** The address of the heading that opens the page's status section (`statusHeading`), where it has one. */
  statuses?: string;
}) {
  const independent = carrierInfo(carrier.id as CarrierId).capabilities.tracking.mode === 'link-only' ? 'carriers.independentOnly' : 'carriers.independent';
  return <>
    <article className="guide">
      <header className="guide__header">
        <a className="guide__crumb" href={carrierPath(locale)}>{t('carriers.title')}</a>
        <h1 lang={language === locale ? undefined : documentLanguage(language)}>{text.title}</h1>
        <GuideMeta updated={text.updated} blocks={text.blocks} locale={locale} t={t} />
      </header>
      <CarrierTracker locale={locale} carrier={carrier.id} color={carrier.color} label={t('carriers.track.label', { carrier: carrier.name })}
        placeholder={t('add.trackingPlaceholder')} action={t('sample.yours.action')} note={t(independent, { carrier: carrier.name })} />
      <GuideText blocks={text.blocks} locale={locale} language={language} t={t} links={guides}
        anchors={statuses ? { [statuses]: STATUS_ANCHOR } : undefined} calls={callsNumbers(carrier.id, language)} />
      <GuideCta locale={locale} t={t} />
      <SectionReads page={carrier.id} language={language} />
    </article>
    {others.length > 0 && <nav className="guide-more" aria-labelledby="guide-more">
      <h2 id="guide-more">{t('carriers.more')}</h2>
      <ul className="guide-cards">{others.map((other) => <CarrierCard key={other.link.id} link={other.link} description={other.description} locale={other.language ?? locale} />)}</ul>
    </nav>}
  </>;
}
