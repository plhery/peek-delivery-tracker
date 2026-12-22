import { useI18n } from '../i18n';
import { carrierInfo, formatTrackingNumber } from '../lib/carriers';
import type { NumberInText } from '../peek/lookup/reading';
import { CarrierTruck } from './CarrierMark';
import { Icon } from './Icon';

/**
 * The numbers of a text that names several parcels, all to be added unless the reader leaves one out, as an email adds
 * them all. One the reader follows already says so and can't be picked.
 */
export function SeveralNumbers({ numbers, held, leftOut, disabled, onChange }: {
  numbers: readonly NumberInText[];
  held: (number: string) => boolean;
  leftOut: ReadonlySet<string>;
  disabled: boolean;
  onChange: (number: string, checked: boolean) => void;
}) {
  const { t, locale } = useI18n();
  return <fieldset className="add-several" disabled={disabled}>
    <legend>{t('door.several.title.many', { count: numbers.length })}</legend>
    {numbers.map(({ normalized, match }) => {
      const known = match.carrier !== 'unknown' && match.confidence !== 'low';
      const info = carrierInfo(match.carrier, locale);
      const followed = held(normalized);
      return <label key={normalized} className="add-several__row">
        <input type="checkbox" checked={!followed && !leftOut.has(normalized)} disabled={followed}
          onChange={(event) => onChange(normalized, event.target.checked)} />
        {known ? <CarrierTruck carrier={info} /> : <span className="add-parcel-carrier__detect"><Icon name="detect" /></span>}
        <span className="add-several__text">
          <strong>{formatTrackingNumber(match.trackingNumber, match.carrier)}</strong>
          <small>{followed ? t('add.alreadyExists') : known ? info.name : t('add.detect')}</small>
        </span>
      </label>;
    })}
  </fieldset>;
}
