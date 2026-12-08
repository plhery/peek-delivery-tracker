import { useRef, type MouseEvent } from 'react';
import { PeekAiSparkle } from '../../components/PeekAiParts';
import { useI18n } from '../../i18n';
import { appStoreLink } from '../../lib/appStore';
import { useAppStore, useSite } from '../../SiteContext';
import { AUTO_ID } from './Auto';
import { followed, useShown } from './counts';
import { LandingIcon } from './glyphs';
import { Stars, useRating } from './Reviews';
import { useReducedMotion } from './useLive';

/**
 * Above the title on a first visit, what Peek is in a few words: open source, with its carriers; the iPhone app's
 * rating, where the site states one; and "AI-ready" where every account may connect an assistant, which leads down the
 * page to the section that says how. Each of the two counts as it is shown and as it is followed.
 */
export function HeroPills() {
  const { t } = useI18n();
  const { source, assistantsForAll } = useSite();
  const appStore = useAppStore();
  const rating = useRating();
  const still = useReducedMotion();
  // A link where the page offers the app, words where it holds the app back.
  const rated = useRef<HTMLAnchorElement & HTMLSpanElement>(null);
  const ready = useRef<HTMLAnchorElement>(null);
  useShown(rated, 'pill-rating');
  useShown(ready, 'pill-ai');
  const stars = rating && <><Stars value={rating.value} />{t('landing.pill.rating', { rating: rating.text })}</>;
  // The section is on this page: a plain click scrolls to it and hands it the focus, so the keyboard goes on from there.
  const toSection = (event: MouseEvent<HTMLAnchorElement>) => {
    followed('pill-ai');
    const section = document.getElementById(AUTO_ID);
    if (!section || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    section.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    section.focus({ preventScroll: true });
  };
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
    {assistantsForAll && <a ref={ready} className="door-pill door-pill--ai" href={`#${AUTO_ID}`} onClick={toSection}><PeekAiSparkle />{t('landing.pill.ai')}</a>}
  </div>;
}
