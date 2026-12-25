import { useI18n } from '../../i18n';
import { carrierInfo } from '../../lib/carrierAnswers';
import { useDigitsAskShown } from '../../lib/phoneDigitsAsk';
import type { ParcelWithEvents } from '../../types';

/**
 * The parcel's carrier shows its scans only with the phone digits it was looked up without, as a parcel in the
 * deliveries says. It is drawn with the page, which doesn't wait for the catalog here: only its form does (PhoneDigits.tsx).
 */
export function PhoneDigitsMore({ parcel, onAdd }: { parcel: ParcelWithEvents; onAdd: () => void }) {
  const { t, locale } = useI18n();
  useDigitsAskShown('more', parcel.id, true);
  return <div className="detail__input-needed peekp-asked" role="status">
    <p>{t('detail.phoneDigitsShowsMore', { carrier: carrierInfo(parcel.carrier, locale).name })}</p>
    <button type="button" className="text-button" onClick={onAdd}>{t('detail.phoneDigitsAction')}</button>
  </div>;
}
