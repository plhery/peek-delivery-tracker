import { useRef } from 'react';
import { useI18n } from '../../i18n';
import type { LandingPart } from '../../lib/analytics';
import { appStoreLink, type AppStoreCampaign } from '../../lib/appStore';
import { useAppStore, useSite } from '../../SiteContext';
import { PlatformLogo } from './glyphs';
import { REVIEWED_APP, reviewsFor, type Review } from './appReviews';
import { followed, useShown } from './counts';
import { useRise } from './useLive';
import './Reviews.css';

const STAR = 'M12 2.4l2.95 6.05 6.65.9-4.85 4.65 1.2 6.6L12 17.45 6.05 20.6l1.2-6.6L2.4 9.35l6.65-.9z';

/**
 * Five stars, filled as far as `value` goes out of 5. With a `label` they are a picture that says it; without one the
 * words beside them do.
 */
export function Stars({ value = 5, label }: { value?: number; label?: string }) {
  const row = [0, 1, 2, 3, 4].map((index) => <svg key={index} viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>);
  return <span className="landing-stars" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
    <span className="landing-stars__off">{row}</span>
    <span className="landing-stars__on" style={{ width: `${(value / 5) * 100}%` }}>{row}</span>
  </span>;
}

/**
 * The iPhone app's rating on the App Store as the reader writes numbers, "4.8" or "4,8": null where the site states
 * none. The engine writes the number, and a browser may write it differently from the server (Safari gives Swiss
 * French a point, the server a comma): the element that holds it takes `suppressHydrationWarning`.
 */
export function useRating(): { value: number; text: string } | null {
  const { appStoreRating } = useSite();
  const { languageTag } = useI18n();
  if (appStoreRating === undefined) return null;
  return { value: appStoreRating, text: appStoreRating.toLocaleString(languageTag, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) };
}

/**
 * The rating as a quiet line that leads to the app's page: nothing where the site states none or the page does not
 * offer the app. `part` is the name it is counted under.
 */
export function RatingLine({ campaign, part, className = '' }: { campaign: AppStoreCampaign; part: LandingPart; className?: string }) {
  const { t } = useI18n();
  const appStore = useAppStore();
  const rating = useRating();
  const line = useRef<HTMLAnchorElement>(null);
  useShown(line, part);
  if (!appStore || !rating) return null;
  return <a ref={line} className={`landing-rating ${className}`} href={appStoreLink(appStore, campaign)} target="_blank" rel="noopener noreferrer" suppressHydrationWarning
    onClick={() => followed(part)}>
    <Stars value={rating.value} />{t('landing.pill.rating', { rating: rating.text })}
  </a>;
}

/** Whether the reviews the page holds are about the app this site offers. */
export function useReviewed(): boolean {
  return useSite().appStore?.id === REVIEWED_APP;
}

/** One review in its author's words, in the language they wrote it in. */
function ReviewCard({ review, title = true }: { review: Review; title?: boolean }) {
  const { t, languageTag, locale } = useI18n();
  const card = useRef<HTMLElement>(null);
  const rise = useRise(card);
  const lang = review.lang === locale.slice(0, 2) ? undefined : review.lang;
  return <figure ref={card} className="landing-review landing-rise" data-rise={rise}>
    <Stars label={t('landing.reviews.stars', { rating: 5 })} />
    {title && <strong lang={lang}>{review.title}</strong>}
    <blockquote lang={lang}>{review.text}</blockquote>
    {/* The country's name is the engine's own (Intl.DisplayNames): a browser may write it differently from the server. */}
    <figcaption suppressHydrationWarning>{review.by} · {new Intl.DisplayNames(languageTag, { type: 'region' }).of(review.country)}</figcaption>
  </figure>;
}

/**
 * "Is it any good?": the App Store's rating, where the site states one, and three reviews in their authors' words.
 * Only on a site whose iPhone app is the one they were written about.
 */
export function Reviews() {
  const { t, locale } = useI18n();
  const appStore = useAppStore();
  const rating = useRating();
  const line = useRef<HTMLParagraphElement>(null);
  const rise = useRise(line);
  const title = useRef<HTMLHeadingElement>(null);
  useShown(title, 'reviews');
  if (!useReviewed()) return null;
  return <section className="landing-section landing-reviews" aria-labelledby="landing-reviews-title">
    <div className="landing-reviews__intro">
      <h2 ref={title} id="landing-reviews-title">{t('landing.reviews.title')}</h2>
      {rating && <p ref={line} className="landing-reviews__rating" data-rise={rise} suppressHydrationWarning>
        <Stars value={rating.value} />{t('landing.reviews.rating', { rating: rating.text })}
      </p>}
    </div>
    <div className="landing-reviews__list">
      {reviewsFor(locale).slice(0, 3).map((review) => <ReviewCard key={review.by} review={review} />)}
    </div>
    {appStore && <a className="button button--secondary landing-reviews__more" href={appStoreLink(appStore, 'web-reviews')} target="_blank" rel="noopener noreferrer"
      onClick={() => followed('reviews')}>
      <PlatformLogo name="apple" />{t('landing.reviews.more')}
    </a>}
  </section>;
}

/** Inside "Who's behind Peek?": the three reviews after those the page showed above. */
export function WhoReviews() {
  const { locale } = useI18n();
  if (!useReviewed()) return null;
  return <div className="landing-who__quotes">
    {reviewsFor(locale).slice(3, 6).map((review) => <ReviewCard key={review.by} review={review} title={false} />)}
  </div>;
}
