import { useId, useState } from 'react';
import type { ApiFriendCard, ApiFriendStamp } from '../generated/apiContract';
import { useI18n } from '../i18n';
import { friendStamps } from '../lib/friends';
import { Icon } from './Icon';
import { StampBubble } from './StampBubble';
import { StampName } from './StampName';

/** Friends only exposes these shared milestones; never infer private tracking history. */
export function FriendStampCollection({ stats }: { stats: NonNullable<ApiFriendCard['stats']> }) {
  const { t } = useI18n();
  const prefix = useId();
  const [showAll, setShowAll] = useState(false);
  const collection = Object.keys(friendStamps) as ApiFriendStamp[];
  const upcoming = collection.filter((key) => !stats.stamps.includes(key)).slice(0, 3);
  const visible = showAll ? collection : collection.filter((key) => stats.stamps.includes(key) || upcoming.includes(key));
  const hasMore = collection.some((key) => !stats.stamps.includes(key) && !upcoming.includes(key));
  return <section className="passport-stamps friend-stamps"><h2>{t('passport.stamps')}</h2><div className="passport-stamps__grid" id={`${prefix}-collection`}>{visible.map((key) => {
    const stamp = friendStamps[key], earned = stats.stamps.includes(key);
    const progress = earned ? '' : key === 'first' || key === 'ten' || key === 'theRegular' ? `${Math.min(stats.deliveredCount, key === 'first' ? 1 : key === 'ten' ? 10 : 25)} / ${key === 'first' ? 1 : key === 'ten' ? 10 : 25}` : key === 'express' ? t('passport.underTwoDays') : '';
    return <div key={key}><StampBubble title={t(stamp.title)} explanation={t(stamp.explanation)} progress={progress} className={`tone-${stamp.tone}${earned ? ' stamp-card--earned' : ''}`}>
      <span className={`passport-seal${earned ? '' : ' passport-seal--locked'}`} aria-hidden="true"><span className="passport-seal__frame">{stamp.icon === 'stamp' ? <span className="passport-seal__ten">{stamp.numeral ?? '10'}</span> : <Icon name={stamp.icon} />}</span></span><StampName title={t(stamp.title)} />
    </StampBubble></div>;
  })}</div>{hasMore && <button type="button" className="passport-collection-toggle" aria-expanded={showAll} aria-controls={`${prefix}-collection`} onClick={() => setShowAll((value) => !value)}>{t(showAll ? 'passport.showLess' : 'passport.showAll')}</button>}</section>;
}
