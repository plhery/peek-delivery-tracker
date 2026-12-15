import { useId } from 'react';
import { CarrierMark } from '../../components/CarrierMark';
import { ShopBadge } from '../../components/ShopBadge';
import { ParcelIllustration } from '../../components/Icon';
import { useI18n } from '../../i18n';
import { carrierBrand } from '../../lib/carrierBrand';
import { carrierInfo, deliveringCarrierId, displayedCarrierId, formatTrackingNumber } from '../../lib/carriers';
import { likelyCarrier, parcelHasCarrierUpdate } from '../../lib/parcelStatus';
import { fromShop } from '../../lib/shops';
import type { ParcelWithEvents } from '../../types';
import { maskedNumber, numberEnds } from '../links';
import { giftArrival, giftDelivered, parcelDetail, parcelHeadline, parcelStage } from './summary';

/**
 * The share sheet's preview: what the link shows, as a small card. The
 * switches under it change it, so none of them needs a sentence. A gift on
 * its way is the wrapped parcel, with no number and no name.
 */
export function SharePreview({ parcel, name, shop = null, showNumber, gift, early }: {
  parcel: ParcelWithEvents;
  /** The name the link carries, when it carries one. */
  name: string | null;
  /** The shop the link names, when it names one: its badge stands under the carrier's marks, as on the page. */
  shop?: string | null;
  showNumber: boolean;
  gift: boolean;
  /** A gift's note and who it is from, shown before it is delivered. */
  early?: { note: string | null; from: string | null };
}) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const caption = useId();
  const wording = { t, languageTag, locale, use24HourTime };
  const delivered = parcelStage(parcel) === 'delivered';
  const wrapped = gift && !delivered;
  const carrier = carrierInfo(displayedCarrierId(parcel), locale);
  // No carrier has been found for the number yet: the card stays neutral, as the page does.
  const known = parcel.carrier !== 'unknown' || parcelHasCarrierUpdate(parcel);
  const likely = likelyCarrier(parcel);
  // Handed from one carrier to another, or about to be, it carries both marks, as the page does.
  const deliveringId = known ? deliveringCarrierId(parcel) : null;
  const delivery = deliveringId ? carrierInfo(deliveringId, locale) : null;
  const headline = wrapped ? t('share.gift.headline') : gift ? t('share.gift.here') : parcelHeadline(parcel, t, languageTag);
  const detail = wrapped ? giftArrival(parcel, wording) : (gift ? giftDelivered(parcel, wording) : null) ?? parcelDetail(parcel, wording);
  // A gift on its way keeps its shop, as its name, for the delivery.
  const badge = shop && !wrapped ? fromShop(shop) : null;
  const number = showNumber ? formatTrackingNumber(parcel.trackingNumber, parcel.carrier) : maskedNumber(numberEnds(parcel.trackingNumber));

  return <div role="group" aria-labelledby={caption}>
    <p className="peeks-preview__caption" id={caption}>{t(wrapped ? 'share.preview.wrapped' : 'share.preview.title')}</p>
    <div className="peeks-preview" style={known ? carrierBrand(carrier).style : undefined} data-gift={gift || undefined}>
      <div className="peeks-preview__text">
        {!known ? <span className="peeks-preview__nocarrier">
          {likely ? t('link.likely.carrier', { carrier: carrierInfo(likely.carrier, locale).name }) : t('link.unknown.carrier')}</span>
          : delivery || badge ? <span className="peeks-preview__marks">
            <CarrierMark carrier={carrier} />
            {delivery && <span className="peeks-preview__delivery" style={carrierBrand(delivery).style}><CarrierMark carrier={delivery} /></span>}
            <ShopBadge shop={badge} />
          </span>
          : <CarrierMark carrier={carrier} />}
        {name && !wrapped && <span className="peeks-preview__name">{gift ? `${t('share.gift.inside')} ${name}` : name}</span>}
        <strong>{headline}</strong>
        {detail && <span className="peeks-preview__detail">{detail}</span>}
        {!wrapped && <span className="peeks-preview__number">{number}</span>}
        {wrapped && early && (early.note || early.from) && <span className="peeks-preview__note">
          {early.note && <span>{early.note}</span>}
          {early.from && <span className="peeks-preview__from">— {early.from}</span>}
        </span>}
      </div>
      <span className={`peeks-preview__pip${delivered ? ' peeks-preview__pip--open' : ''}`}>
        <ParcelIllustration label={known && !gift ? { carrier, number } : undefined} ribbon={gift} />
      </span>
    </div>
  </div>;
}
