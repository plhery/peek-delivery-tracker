import { normalizeDeliveryPostcode } from 'universal-parcel-scraper';
import { isAmazonTrackingNumber } from '../lib/amazon';
import { userErrorMessage } from '../lib/userMessages';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  addressForm,
  carrierInfo,
  carrierTrackingHintKey,
  detectCarrierMatch,
  type FormField,
  formatTrackingNumber,
  requirementSatisfied,
  typedRequirementValue,
} from '../lib/carriers';
import { inReaderCountryFirst } from '../lib/carrierPicker';
import { countHouseNumberGiven, useHouseNumberShown } from '../lib/houseNumberAsk';
import { useHouseNumberCheck } from '../lib/houseNumberCheck';
import { countDigitsGiven } from '../lib/phoneDigitsAsk';
import { countPickupPostcodeGiven } from '../lib/pickupPostcodeAsk';
import { deviceCountry, deviceRegion, lettersPostcode, postcodeExample } from '../lib/postcodeExample';
import { countryOfPostcode, initialPostcodeCountry, postcodeCountries, postcodeFieldFor, sentPostcodeCountry } from '../lib/postcodeCountry';
import { parcelRequirements, waitsForPickupPostcode } from '../lib/pickupPostcode';
import { rememberedPostcodeField, type GivenPostcode } from '../lib/postcodeMemory';
import { type MessageKey, useI18n } from '../i18n';
import { focusFilledField, useSheetDialog } from '../lib/modal';
import { useNumberRefusal } from '../lib/numberRefusal';
import { ownCarrierRefusedDigits, providerRequestText } from '../lib/parcelStatus';
import type {
  CarrierId,
  ParcelCarrierInput,
  ParcelWithEvents,
} from '../types';
import { CarrierTruck } from './CarrierMark';
import { CarrierPickerSheet, type CarrierPickerSection } from './CarrierPickerSheet';
import { Icon } from './Icon';
import { PostcodeCountry } from './PostcodeCountry';
import { RequirementHelp } from './RequirementHelp';

export function ChangeCarrierSheet({
  parcel,
  initialCarrier = parcel.carrier,
  asked,
  usedCarriers = [],
  postcodes = [],
  onChange,
  onClose: onDismissed,
}: {
  parcel: ParcelWithEvents;
  /** Preselected carrier, such as one that recognized the number and needs a postcode. */
  initialCarrier?: CarrierId;
  /** What the button that opened it says, where it asks for a detail, such as "Add postcode": the title, as long as that
   * carrier stays chosen. */
  asked?: MessageKey;
  /** The carriers of the latest parcels, offered first in the picker. */
  usedCarriers?: readonly CarrierId[];
  /** The postcodes given for earlier parcels, newest first. */
  postcodes?: readonly GivenPostcode[];
  onChange: (input: ParcelCarrierInput) => Promise<unknown>;
  onClose: () => void;
}) {
  const { locale, t } = useI18n();
  const detected = detectCarrierMatch(parcel.trackingNumber);
  // Automatic detection files the parcel as adding it would: under the carrier its number's
  // shape names, else under none, and Peek looks for it. A parcel filed under none already is.
  // An Amazon number is tracked through Amazon Shipping alone.
  const unfiled = parcel.carrier === 'unknown' || parcel.carrier === 'intl-post';
  const automaticCarrier: CarrierId | null = isAmazonTrackingNumber(parcel.trackingNumber) ? null
    : unfiled ? parcel.carrier : detected.confidence === 'high' ? detected.carrier : 'unknown';
  const [selectedCarrier, setSelectedCarrier] = useState<CarrierId | 'auto'>(
    automaticCarrier && unfiled && initialCarrier === parcel.carrier ? 'auto' : initialCarrier);
  const automatic = selectedCarrier === 'auto';
  const chosenCarrier = selectedCarrier === 'auto' ? automaticCarrier ?? parcel.carrier : selectedCarrier;
  const askedNow = chosenCarrier === initialCarrier ? asked : undefined;
  const number = formatTrackingNumber(parcel.trackingNumber, parcel.carrier);
  const [trackingUrl, setTrackingUrl] = useState(initialCarrier === parcel.carrier ? parcel.trackingUrl ?? '' : '');
  // The parcel's postcode for its own carrier, then what the reader types; until then the field starts from the
  // postcodes given before.
  const [dpdPostcode, setDpdPostcode] = useState(initialCarrier === parcel.carrier ? parcel.dpdPostcode || undefined : undefined);
  const [phoneDigits, setPhoneDigits] = useState(initialCarrier === parcel.carrier ? parcel.phoneDigits ?? '' : '');
  // What the reader typed of the address a carrier needs in its link; until then the fields show the link's own.
  const [houseNumber, setHouseNumber] = useState<string>();
  // The country of the parcel's postcode, the home country when it was given without one or the carrier reads the
  // postcode alone; for a carrier without a postcode yet, the parcel's destination or the device's country when the
  // carrier takes it.
  const startingCountry = (id: CarrierId) => id === parcel.carrier && parcel.dpdPostcode
    ? initialPostcodeCountry(id, parcel.trackingNumber, [parcel.dpdPostcodeCountry])
    : initialPostcodeCountry(id, parcel.trackingNumber, [parcel.destinationCountry, deviceCountry()]);
  // The country the reader names; until then the postcode's own, as is that of a postcode only one country writes so.
  const [chosenCountry, setChosenCountry] = useState<string>();
  const [providerPostcode, setProviderPostcode] = useState('');
  const [saving, setSaving] = useState(false);
  // Why the save failed, and whether only the provider's postcode was left to send.
  const [error, setError] = useState<{ message: string; provider: boolean } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const carrierButton = useRef<HTMLButtonElement>(null);
  const fieldId = useId();
  const [dialog, onClose] = useSheetDialog<HTMLDivElement>(true, onDismissed, carrierButton);
  const carrier = carrierInfo(chosenCarrier, locale);
  const autoDescription = automaticCarrier && !['unknown', 'intl-post'].includes(automaticCarrier)
    ? t('picker.auto.detected', { carrier: carrierInfo(automaticCarrier, locale).name }) : t('picker.auto.change');
  // A carrier that issues no number of this shape is pointed out before the change is saved.
  const refused = useNumberRefusal(automatic ? null : chosenCarrier, parcel.trackingNumber);
  // The picker leads with automatic detection, then the parcel's own carrier unless it is filed automatically or
  // among the carriers its number fits, which come next (the reader's country's first), then the ones used before. So the carrier it has is in view
  // without scrolling, and one no longer offered is there at all.
  const fitting = inReaderCountryFirst((detected.confidence === 'high' ? [detected.carrier] : detected.candidates)
    .filter((id) => carrierInfo(id).capabilities.selectable), deviceRegion());
  const own: CarrierId[] = (automaticCarrier && unfiled) || fitting.includes(parcel.carrier) ? [] : [parcel.carrier];
  const pickerSections: CarrierPickerSection[] = [
    { key: 'current', title: t('picker.section.current'), carriers: own },
    { key: 'fits', title: t(detected.confidence === 'high' ? 'picker.section.detected' : 'picker.section.fits'), carriers: fitting },
    { key: 'used', title: t('picker.section.used'), carriers: usedCarriers.filter((id) => !fitting.includes(id) && !own.includes(id)) },
  ].filter((section) => section.carriers.length > 0);
  const providerAsks = Boolean(parcel.providerInputNeeded && chosenCarrier === parcel.carrier);
  // A provider asking for the delivery postcode is answered in the carrier's own postcode field when it has
  // one (PostNL's for a 3S parcel): every provider receives that postcode. Otherwise it gets a field of its own.
  // The postcode and house number a carrier needs together are read from the parcel's link, and kept in it: a provider
  // is sent that postcode apart, and wants no house number. The link is the parcel's as it is now, so an address saved
  // just before the provider's postcode failed is not sent, or counted, again.
  const address = addressForm(chosenCarrier, parcel.trackingNumber, (chosenCarrier === parcel.carrier && parcel.trackingUrl) || undefined,
    { postcode: dpdPostcode, houseNumber });
  const carrierFields = address ? address.requirements : parcelRequirements(parcel, chosenCarrier);
  const ownField = carrierFields.find(({ field }) => field === 'dpdPostcode');
  const ownPostcode = Boolean(ownField);
  // A required postcode starts from one given before, with its country; an optional one is only offered.
  const postcodeField = rememberedPostcodeField(chosenCarrier, parcel.trackingNumber,
    ownField && providerAsks ? { ...ownField, optional: false } : ownField, address ? address.postcode : dpdPostcode, postcodes, chosenCountry);
  const postcodeCountry = countryOfPostcode(chosenCarrier, parcel.trackingNumber, postcodeField.value,
    chosenCountry ?? postcodeField.country ?? startingCountry(chosenCarrier));
  const requirements = carrierFields
    .map((requirement) => postcodeFieldFor(requirement, chosenCarrier, parcel.trackingNumber, postcodeCountry))
    .map((requirement) => !providerAsks || !ownPostcode ? requirement : requirement.field === 'dpdPostcode' ? { ...requirement, optional: false }
      : requirement.field === 'houseNumber' ? { ...requirement, optional: true, together: undefined } : requirement);
  const needsProviderPostcode = providerAsks && !ownPostcode;
  const providerAnswer = needsProviderPostcode ? providerPostcode : providerAsks && address ? postcodeField.value : '';
  let normalizedProviderPostcode: string | undefined;
  if (providerAnswer.trim()) { try { normalizedProviderPostcode = normalizeDeliveryPostcode(providerAnswer); } catch { /* The field stays invalid until complete. */ } }
  const valueFor = (field: FormField) => field === 'trackingUrl' ? trackingUrl
    : field === 'phoneDigits' ? phoneDigits : field === 'houseNumber' ? address?.houseNumber ?? '' : postcodeField.value;
  const asksHouseNumber = requirements.some(({ field }) => field === 'houseNumber');
  // Asked for only while the parcel's link lacks it: until then the fields are there to correct.
  const lacksHouseNumber = asksHouseNumber && !address?.given;
  useHouseNumberShown(lacksHouseNumber, 'change');
  const houseNumberCheck = useHouseNumberCheck(requirements, address?.houseNumber ?? '');
  const addressDetails = address?.details(postcodeField.value);
  const nextTrackingUrl = addressDetails ? addressDetails.trackingUrl : requirements.some(({ field }) => field === 'trackingUrl')
    ? trackingUrl.trim()
    : undefined;
  const nextPostcode = !address && requirements.some(({ field }) => field === 'dpdPostcode')
    ? postcodeField.value.trim().toUpperCase()
    : undefined;
  const nextPostcodeCountry = nextPostcode ? sentPostcodeCountry(chosenCarrier, postcodeCountry) : undefined;
  const nextPhoneDigits = requirements.some(({ field }) => field === 'phoneDigits') ? phoneDigits.trim() : undefined;
  const detailsChanged = chosenCarrier !== parcel.carrier || Boolean(addressDetails?.deliveryAddress)
    || (nextTrackingUrl ?? '') !== (parcel.trackingUrl ?? '')
    || (nextPostcode ?? '') !== (parcel.dpdPostcode ?? '')
    || (nextPhoneDigits ?? '') !== (parcel.phoneDigits ?? '')
    || (Boolean(nextPostcode) && nextPostcodeCountry !== parcel.dpdPostcodeCountry);
  const changed = detailsChanged || Boolean(normalizedProviderPostcode);
  // A parcel given its carrier's address no longer needs the provider's postcode.
  const providerOptional = Boolean(address) && detailsChanged;
  const requirementsSatisfied = (!needsProviderPostcode || Boolean(normalizedProviderPostcode) || (providerOptional && !providerPostcode.trim()))
    && requirements.every((requirement) => requirementSatisfied(requirement, valueFor(requirement.field)));
  // The provider no longer asks for the postcode it missed, as when the check of the saved details found the parcel:
  // there is nothing to try again, and the sheet closes as after a save, unless the reader is changing something else.
  const settled = Boolean(error?.provider) && !parcel.providerInputNeeded;
  const leaves = settled && !changed && requirementsSatisfied;
  if (settled && !leaves) setError(null);
  useEffect(() => { if (leaves) onClose(); });

  function selectCarrier(value: CarrierId | 'auto') {
    const id = value === 'auto' ? automaticCarrier : value;
    setSelectedCarrier(value);
    setTrackingUrl(id === parcel.carrier ? parcel.trackingUrl ?? '' : '');
    setDpdPostcode(id === parcel.carrier ? parcel.dpdPostcode || undefined : undefined);
    setPhoneDigits(id === parcel.carrier ? parcel.phoneDigits ?? '' : '');
    setHouseNumber(undefined);
    setChosenCountry(undefined);
    setError(null);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!requirementsSatisfied || !changed || saving) return;
    setSaving(true);
    setError(null);
    let provider = false;
    // Digits the parcel's page asked for: others for those its carrier refused, or those it shows more with.
    const givesDigits = chosenCarrier === parcel.carrier && Boolean(nextPhoneDigits) && nextPhoneDigits !== parcel.phoneDigits;
    const digitsAsk = !givesDigits ? null : ownCarrierRefusedDigits(parcel) ? 'refused'
      : !parcel.phoneDigits && parcel.lastSyncedAt && parcel.syncError !== 'carrier:input_required' ? 'more' : null;
    const givesPickupPostcode = chosenCarrier === parcel.carrier && Boolean(nextPostcode) && waitsForPickupPostcode(parcel);
    try {
      const change = {
        carrier: chosenCarrier,
        providerPostcode: undefined,
        trackingUrl: nextTrackingUrl,
        deliveryAddress: addressDetails?.deliveryAddress,
        dpdPostcode: nextPostcode,
        dpdPostcodeCountry: nextPostcodeCountry,
        phoneDigits: nextPhoneDigits,
      };
      // The server takes a provider's postcode only for a parcel saved with what its carrier needs.
      if (detailsChanged) {
        await onChange(change);
        if (lacksHouseNumber && houseNumber?.trim()) countHouseNumberGiven('change');
        if (digitsAsk) countDigitsGiven(digitsAsk, 'success');
        if (givesPickupPostcode) countPickupPostcodeGiven('success');
      }
      provider = true;
      if (normalizedProviderPostcode) await onChange({ ...change, providerPostcode: normalizedProviderPostcode });
      onClose();
    } catch (reason) {
      if (digitsAsk && !provider) countDigitsGiven(digitsAsk, 'error');
      if (givesPickupPostcode && !provider) countPickupPostcodeGiven('error');
      setError({ message: userErrorMessage(reason, t, 'detail.changeCarrierFailed'), provider });
      setSaving(false);
    }
  }

  return <>{createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        ref={dialog}
        className="sheet change-carrier-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-carrier-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet__grabber" aria-hidden="true" />
        <div className="sheet__heading">
          <div>
            <p className="sheet__eyebrow">{t('detail.label')}</p>
            <h2 className="sheet__title" id="change-carrier-title">
              {t(askedNow ?? 'detail.changeCarrier')}
            </h2>
          </div>
          <button
            type="button"
            className="sheet__close"
            aria-label={t('common.close')}
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <p className="sheet__intro">{askedNow ? number : t('detail.changeCarrierDescription', { number })}</p>
        <form className="sheet__form" onSubmit={submit}>
          <div className="field">
            <span className="field__label" id={`${fieldId}-label`}>{t('add.carrier')}</span>
            <button
              ref={carrierButton}
              type="button"
              className="field__input carrier-field"
              aria-haspopup="dialog"
              aria-labelledby={`${fieldId}-label ${fieldId}-value`}
              aria-describedby={`${fieldId}-hint`}
              onClick={() => setPickerOpen(true)}
            >
              {automatic ? <span className="carrier-picker__detect"><Icon name="detect" /></span> : <CarrierTruck carrier={carrier} />}
              <span className="carrier-field__name" id={`${fieldId}-value`}>{automatic ? t('add.detect') : carrier.name}</span>
              <Icon name="chevron" />
            </button>
            <small className={`field__help${refused ? ' is-attention' : ''}`} id={`${fieldId}-hint`}>
              {refused ? `${carrier.name} ${t('add.line.refused')}` : automatic ? autoDescription
                : t(carrierTrackingHintKey(carrier.id), { carrier: carrier.name })}
            </small>
          </div>
          {requirements.map((requirement) => (
            <label className="field" key={requirement.field}>
              <span className="field__label">
                {locale === 'en'
                  ? requirement.label
                  : t(`add.requirement.${requirement.field}`)}
                {requirement.optional && <> <small>{t('add.optional')}</small></>}
              </span>
              <PostcodeCountry
                carrier={chosenCarrier}
                countries={requirement.field === 'dpdPostcode' ? postcodeCountries(chosenCarrier, parcel.trackingNumber) : []}
                value={postcodeCountry}
                onChange={setChosenCountry}
              >
                <input
                  className={`field__input${lettersPostcode(requirement) ? ' field__input--postcode' : ''}`}
                  type={requirement.type}
                  inputMode={requirement.inputMode}
                  autoComplete={requirement.autoComplete}
                  value={valueFor(requirement.field)}
                  placeholder={postcodeExample(chosenCarrier, requirement, requirement.readsCountry ? postcodeCountry : deviceCountry())}
                  pattern={requirement.pattern}
                  maxLength={requirement.maxLength}
                  onChange={(event) => {
                    const value = typedRequirementValue(requirement, event.target.value);
                    if (requirement.field === 'trackingUrl') setTrackingUrl(value);
                    else if (requirement.field === 'phoneDigits') setPhoneDigits(value);
                    else if (requirement.field === 'houseNumber') setHouseNumber(value);
                    else setDpdPostcode(value);
                  }}
                  aria-invalid={(requirement.field === 'houseNumber' && houseNumberCheck.wrong) || undefined}
                  onBlur={requirement.field === 'dpdPostcode' ? () => setDpdPostcode((value) => value?.trim())
                    : requirement.field === 'houseNumber' ? houseNumberCheck.onBlur : undefined}
                  autoCapitalize={requirement.type === 'url' ? 'none' : lettersPostcode(requirement) ? 'characters' : undefined}
                  autoCorrect="off"
                  spellCheck={false}
                  required={!requirement.optional}
                />
              </PostcodeCountry>
              {requirement.field === 'dpdPostcode' && postcodeField.offered && (
                <button type="button" className="field__suggestion" onClick={(event) => {
                  const offered = postcodeField.offered!;
                  setDpdPostcode(offered.postcode);
                  // The postcode goes with the country it was given from.
                  if (offered.country) setChosenCountry(offered.country);
                  focusFilledField(event);
                }}>
                  {t('add.usePostcode', { postcode: postcodeField.offered.postcode })}
                </button>
              )}
              {providerAsks && requirement.field === 'dpdPostcode' ? <small className="field__help">
                {providerRequestText(parcel.providerInputNeeded!, t)}
              </small> : <RequirementHelp carrier={chosenCarrier} requirement={requirement} wrong={houseNumberCheck.wrong} />}
            </label>
          ))}
          {needsProviderPostcode && <label className="field">
            <span className="field__label">{t('add.requirement.dpdPostcode')}{providerOptional && <> <small>{t('add.optional')}</small></>}</span>
            <input className="field__input" value={providerPostcode} maxLength={12} required={!providerOptional} autoComplete="postal-code"
              autoCapitalize="characters" autoCorrect="off" spellCheck={false}
              onChange={(event) => setProviderPostcode(event.target.value)} />
            <small className="field__help">{t('detail.providerInputNeeded', { provider: parcel.providerInputNeeded!.provider })}</small>
          </label>}
          {error && !settled && <p className="sheet__error" role="alert">{error.message}</p>}
          <div className="sheet__actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={onClose}
              disabled={saving}
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="button button--primary"
              disabled={!requirementsSatisfied || !changed || saving}
            >
              {t(saving ? 'detail.changingCarrier' : askedNow ? 'friends.save' : 'detail.saveCarrier')}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )}
  {/* Outside the backdrop: a click in the picker must not reach the sheet's dismiss handler. */}
  {pickerOpen && (
    <CarrierPickerSheet
      selected={selectedCarrier}
      auto={automaticCarrier ? { description: autoDescription, recommended: false, busy: false } : undefined}
      sections={pickerSections}
      onSelect={(choice) => {
        selectCarrier(choice);
        setPickerOpen(false);
      }}
      onClose={() => setPickerOpen(false)}
    />
  )}
  </>;
}
