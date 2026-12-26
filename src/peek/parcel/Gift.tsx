import { Icon } from '../../components/Icon';
import { useI18n } from '../../i18n';
import { aroundValue } from '../../lib/messages';

/** Under a gift on its way: why the page says so little. With its note shown early, only what is inside waits. */
export function GiftSurprise({ early = false }: { early?: boolean }) {
  const { t } = useI18n();
  return <p className="peekp-surprise"><Icon name="gift" />{t(early ? 'share.gift.surpriseInside' : 'share.gift.surprise')}</p>;
}

/**
 * What a gift's link carried all along and shows once the parcel is
 * delivered: the sender's note, who it is from, and what is inside.
 */
export function GiftNote({ note, from, inside }: { note: string | null; from: string | null; inside: string | null }) {
  const { locale, t } = useI18n();
  if (!note && !from && !inside) return null;
  const [before, after] = aroundValue(locale, t('share.gift.inside'), 'name', inside ?? '');
  return <section className="peekp-giftnote">
    {note && <p className="peekp-giftnote__text">{note}</p>}
    {from && <p className="peekp-giftnote__from">— {from}</p>}
    {inside && <p className="peekp-giftnote__inside"><Icon name="gift" /><span>{before}<strong>{inside}</strong>{after}</span></p>}
  </section>;
}
