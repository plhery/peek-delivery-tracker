import { useEffect } from 'react';
import { useI18n, type MessageKey } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import { carrierInfo } from '../../lib/carrierAnswers';
import { useDigitsAskShown } from '../../lib/phoneDigitsAsk';
import type { ParcelWithEvents } from '../../types';

/*
 * The parcel's carrier shows more with the postcode or the phone digits it was looked up without, as a parcel in the
 * deliveries says. Both asks are drawn with the page, which doesn't wait for the catalog here: only their forms do
 * (Postcode.tsx, PhoneDigits.tsx).
 */

interface Props { parcel: ParcelWithEvents; onAdd: () => void }

function ShowsMore({ parcel, onAdd, words, action }: Props & { words: MessageKey; action: MessageKey }) {
  const { t, locale } = useI18n();
  return <div className="detail__input-needed peekp-asked" role="status">
    <p>{t(words, { carrier: carrierInfo(parcel.carrier, locale).name })}</p>
    <button type="button" className="text-button" onClick={onAdd}>{t(action)}</button>
  </div>;
}

/** Counted once per parcel as it shows, among the postcode asks (`more`, or `pickup` for the place where the parcel waits). */
export function PostcodeMore({ parcel, ask, onAdd }: Props & { ask: 'more' | 'pickup' }) {
  useEffect(() => { trackAction('parcel-link-postcode-shown', undefined, undefined, ask); }, [parcel.id, ask]);
  return <ShowsMore parcel={parcel} onAdd={onAdd} words={ask === 'pickup' ? 'detail.postcodeNamesPickup' : 'detail.postcodeShowsMore'} action="detail.inputNeededAction" />;
}

export function PhoneDigitsMore({ parcel, onAdd }: Props) {
  useDigitsAskShown('more', parcel.id, true);
  return <ShowsMore parcel={parcel} onAdd={onAdd} words="detail.phoneDigitsShowsMore" action="detail.phoneDigitsAction" />;
}
