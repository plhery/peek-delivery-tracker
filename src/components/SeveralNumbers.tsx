import { useI18n } from '../i18n';
import { carrierInfo, formatTrackingNumber } from '../lib/carriers';
import { isPicked, type SeveralChoices } from '../lib/severalNumbers';
import type { NumberInText } from '../peek/lookup/reading';
import type { CarrierId } from '../types';
import { CarrierTruck } from './CarrierMark';
import { Icon } from './Icon';

/** Why a number can't be picked: the reader follows it already, or this Add added it before a later one failed. */
export type SeveralStanding = 'held' | 'added';

/**
 * The numbers of a text that names several parcels, all to be added unless the reader leaves one out, as an email adds
 * them all, but a number printed in two halves goes whole or as its halves. One the reader follows already, or just
 * added, says so and can't be picked.
 */
export function SeveralNumbers({ numbers, standing, carrierGiven, choices, disabled, onChange }: {
  numbers: readonly NumberInText[];
  standing: (number: string) => SeveralStanding | undefined;
  /** The carrier it goes to by what the reader gave for it alone, ahead of its format's. */
  carrierGiven: (number: string) => CarrierId | undefined;
  choices: SeveralChoices;
  disabled: boolean;
  onChange: (number: NumberInText, checked: boolean) => void;
}) {
  const { t, locale } = useI18n();
  return <fieldset className="add-several" disabled={disabled}>
    <legend>{t('door.several.title.many', { count: numbers.length })}</legend>
    {numbers.map((number) => {
      const { normalized, match } = number;
      const given = carrierGiven(normalized);
      const carrier = given ?? match.carrier;
      const known = carrier !== 'unknown' && (given !== undefined || match.confidence !== 'low');
      const info = carrierInfo(carrier, locale);
      const settled = standing(normalized);
      return <label key={normalized} className="add-several__row">
        <input type="checkbox" checked={!settled && isPicked(number, choices)} disabled={Boolean(settled)}
          onChange={(event) => onChange(number, event.target.checked)} />
        {known ? <CarrierTruck carrier={info} /> : <span className="add-parcel-carrier__detect"><Icon name="detect" /></span>}
        <span className="add-several__text">
          <strong>{formatTrackingNumber(match.trackingNumber, carrier)}</strong>
          <small>{settled ? t(settled === 'added' ? 'add.several.added' : 'add.alreadyExists') : known ? info.name : t('add.detect')}</small>
        </span>
      </label>;
    })}
  </fieldset>;
}
