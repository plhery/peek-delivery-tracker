import type { ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { useI18n } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import { Glyph } from './glyphs';

/** The parcel is in the reader's deliveries already. */
export function AlreadyFollowed({ name, onOpen }: { name: string; onOpen: () => void }) {
  const { t } = useI18n();
  return <div className="peekp-already" role="note">
    <span aria-hidden="true"><Icon name="parcel" /></span>
    <div>
      <strong>{t('link.already.title')}</strong>
      <p>{t('link.already.body', { name })}</p>
      <button type="button" className="peekp-textlink" onClick={() => { trackAction('parcel-link-open-existing'); onOpen(); }}>{t('link.open')}<Icon name="chevron" /></button>
    </div>
  </div>;
}

/**
 * Above the card of a parcel someone else shared. A visitor is told that
 * following it needs no account; once the journey is over, `until` is the day
 * the link stops working.
 */
export function SharedWithYou({ visitor = false, until = null }: { visitor?: boolean; until?: string | null }) {
  const { t } = useI18n();
  return <SharedLine>{until ? t('share.withYouUntil', { date: until }) : t(visitor ? 'share.withYou' : 'link.shared')}</SharedLine>;
}

export function SharedLine({ children }: { children: ReactNode }) {
  return <p className="peekp-shared"><Glyph name="link" />{children}</p>;
}
