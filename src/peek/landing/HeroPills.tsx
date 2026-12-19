import { useRef } from 'react';
import { useI18n } from '../../i18n';
import { appStoreLink } from '../../lib/appStore';
import { useAppStore, useSite } from '../../SiteContext';
import { followed, useShown } from './counts';
import { LandingIcon } from './glyphs';
import { Stars, useRating } from './Reviews';

/**
 * Above the title on a first visit, what Peek is in a few words: open source, with its carriers; and the iPhone app's
 * rating, where the site states one, counted as it is shown and as it is followed.
 */
export function HeroPills() {
  const { t } = useI18n();
  const { source } = useSite();
  const appStore = useAppStore();
  const rating = useRating();
  // A link where the page offers the app, words where it holds the app back.
  const rated = useRef<HTMLAnchorElement & HTMLSpanElement>(null);
  useShown(rated, 'pill-rating');
  const stars = rating && <><Stars value={rating.value} />{t('landing.pill.rating', { rating: rating.text })}</>;
  return <div className="door-pills">
    <a className="door-pill" href={source} target="_blank" rel="noopener noreferrer">
      {/* The spaces are for a screen reader: the dot between the two says nothing. */}
      <LandingIcon name="github" />{t('link.source')}{' '}<span className="door-pill__dot" aria-hidden="true" />{' '}{t('landing.pill.carriers')}
    </a>
    {/* The rating leads to the App Store where the page offers the app; where it holds the app back, it is only said. */}
    {stars && (appStore
      ? <a ref={rated} className="door-pill door-pill--rating" href={appStoreLink(appStore, 'web-rating')} target="_blank" rel="noopener noreferrer" suppressHydrationWarning
        onClick={() => followed('pill-rating')}>{stars}</a>
      : <span ref={rated} className="door-pill door-pill--rating" suppressHydrationWarning>{stars}</span>)}
  </div>;
}
