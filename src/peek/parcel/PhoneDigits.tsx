import { useId, useState, type FormEvent } from 'react';
import { Icon } from '../../components/Icon';
import { useI18n } from '../../i18n';
import { carrierInfo, carrierRequirements, requirementHelpKey, requirementSatisfied, typedRequirementValue, type CarrierInputRequirement } from '../../lib/carriers';
import { countDigitsGiven, useDigitsAskShown } from '../../lib/phoneDigitsAsk';
import type { ParcelWithEvents } from '../../types';
import { changeParcelCarrier, parcelLinkErrorKey, type ParcelLinkView } from '../links';
import { Sheet } from './Sheet';

/** The carrier's own field for the digits, or none once the catalog asks it for no digits. */
export function phoneDigitsField(parcel: Pick<ParcelWithEvents, 'carrier' | 'trackingNumber'>): CarrierInputRequirement | null {
  return carrierRequirements(parcel.carrier, parcel.trackingNumber).find(({ field }) => field === 'phoneDigits') ?? null;
}

/** The parcel's carrier refused the phone digits its owner gave, as a parcel in the deliveries says. */
export function PhoneDigitsRefused({ parcel, onEdit }: { parcel: ParcelWithEvents; onEdit: () => void }) {
  const { t, locale } = useI18n();
  useDigitsAskShown('refused', parcel.id, true);
  return <div className="detail__input-needed peekp-asked" role="status">
    <p>{t('detail.phoneDigitsRefused', { carrier: carrierInfo(parcel.carrier, locale).name, digits: parcel.phoneDigits ?? '' })}</p>
    <button type="button" className="text-button" onClick={onEdit}>{t('detail.editPhoneDigits')}</button>
  </div>;
}

/**
 * The owner gives the digits, or others for those refused: the lookup is asked about again with them, under the same
 * carrier, on this page.
 */
export function PhoneDigitsSheet({ linkId, ownerKey, parcel, requirement, onChanged, onClose }: {
  linkId: string;
  ownerKey: string;
  parcel: ParcelWithEvents;
  requirement: CarrierInputRequirement;
  onChanged: (view: ParcelLinkView) => void;
  onClose: () => void;
}) {
  const { t, locale } = useI18n();
  const field = useId();
  const name = carrierInfo(parcel.carrier, locale).name;
  const help = requirementHelpKey(parcel.carrier, requirement);
  const ask = parcel.phoneDigits ? 'refused' : 'more';
  const title = t(ask === 'refused' ? 'detail.editPhoneDigits' : 'detail.phoneDigitsAction');
  const [digits, setDigits] = useState('');
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The digits it refused already would be refused again.
  const ready = requirementSatisfied({ ...requirement, optional: false }, digits) && digits !== parcel.phoneDigits;

  async function send(event: FormEvent, dismiss: () => void) {
    event.preventDefault();
    if (working || !ready) return;
    setWorking(true);
    setError(null);
    try {
      const { view } = await changeParcelCarrier(linkId, ownerKey, { trackingNumber: parcel.trackingNumber, carrier: parcel.carrier, phoneDigits: digits });
      countDigitsGiven(ask, 'success');
      onChanged(view);
      dismiss();
    } catch (reason) {
      countDigitsGiven(ask, 'error');
      setError(t(parcelLinkErrorKey(reason)));
      setWorking(false);
    }
  }

  return <Sheet title={title} onClose={onClose}
    intro={ask === 'refused' ? t('detail.phoneDigitsRefused', { carrier: name, digits: parcel.phoneDigits! }) : t('detail.phoneDigitsShowsMore', { carrier: name })}>
    {(dismiss) => <form onSubmit={(event) => void send(event, dismiss)} noValidate>
      <div className="peeks-gift">
        <label htmlFor={field}>{locale === 'en' ? requirement.label : t('add.requirement.phoneDigits')}</label>
        <input id={field} type="text" inputMode={requirement.inputMode} autoComplete="off" autoCorrect="off" spellCheck={false}
          maxLength={requirement.maxLength} value={digits} disabled={working} aria-describedby={`${field}-help`} aria-invalid={error ? true : undefined}
          onChange={(event) => setDigits(typedRequirementValue(requirement, event.target.value))} />
        <small id={`${field}-help`}>{help && t(help, { carrier: name })}</small>
        <p className="door-private"><Icon name="lock" />{t('door.phoneDigits.private')}</p>
      </div>
      {error && <p className="sheet__error" role="alert">{error}</p>}
      <div className="peeks__actions">
        <button type="submit" className="button button--primary" disabled={working || !ready} aria-busy={working || undefined}>
          {working ? t('link.postcode.checking', { carrier: name }) : title}
        </button>
      </div>
    </form>}
  </Sheet>;
}
