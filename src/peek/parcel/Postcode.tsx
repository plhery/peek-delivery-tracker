import { useEffect, useId, useState, type FormEvent } from 'react';
import { PostcodeCountry } from '../../components/PostcodeCountry';
import { useI18n, type MessageKey } from '../../i18n';
import { localizedClockTime } from '../../lib/format';
import { trackAction, type PostcodeAskReason } from '../../lib/analytics';
import { carrierInfo, carrierRequirements, type CarrierInputRequirement } from '../../lib/carriers';
import { useDevicePostcode, type DevicePostcode } from '../../lib/devicePostcode';
import type { Translate } from '../../lib/messages';
import { providerRequestText } from '../../lib/parcelStatus';
import { ANY_POSTCODE, countryOfPostcode, initialPostcodeCountry, postcodeCountries, printedPostcode, sentPostcodeCountry } from '../../lib/postcodeCountry';
import { deviceCountry } from '../../lib/postcodeExample';
import { rememberedPostcode, rememberPostcode, usePostcodeMemory, type GivenPostcode, type RememberedPostcode } from '../../lib/postcodeMemory';
import type { CarrierId, ParcelWithEvents } from '../../types';
import { addParcelPostcode, ParcelLinkError, parcelLinkErrorKey, type ParcelLinkView } from '../links';
import { Sheet } from './Sheet';

/** The longest postcode a carrier is sent. */
const MAX_POSTCODE_LENGTH = 32;

/**
 * Why the postcode is asked for: another carrier holds the parcel (`other`), its own carrier can't find it without one
 * (`own`), a carrier the number points to may have it and can't be asked without one (`suggested`), its own carrier
 * refused the one it holds (`refused`) or could not check it (`unverified`), or a tracking service asks for it
 * (`provider`). Sent as the `reason` of the prompt's events.
 */
export type PostcodeAsk = PostcodeAskReason;

/** A postcode the owner of a lookup is asked for: the carrier it goes to, why, and the one given already, if any. */
export interface PostcodeRequest {
  carrier: CarrierId;
  ask: PostcodeAsk;
  /** The postcode the parcel holds, which was refused or could not be checked: the sheet doesn't offer it again. */
  given?: string;
}

/**
 * What the owner of a lookup is asked to give a postcode for, as an account's parcel page asks: the postcode another
 * carrier, its own or one the number points to asks for (`asked`), else a tracking service's ask, else the postcode the
 * parcel's own carrier refused or could not check.
 */
export function postcodeRequest(
  parcel: ParcelWithEvents,
  asked: { carrier: CarrierId; ask: 'other' | 'own' | 'suggested' } | null,
): PostcodeRequest | null {
  if (asked) return asked;
  const provider = parcel.providerInputNeeded;
  if (provider) return { carrier: parcel.carrier, ask: 'provider', ...provider.refusedPostcode ? { given: provider.refusedPostcode } : {} };
  if (!parcel.dpdPostcode?.trim() || (!parcel.postcodeRefused && parcel.dpdPostcodeVerified !== false)) return null;
  return { carrier: parcel.carrier, ask: parcel.postcodeRefused ? 'refused' : 'unverified', given: parcel.dpdPostcode };
}

/** The words asking for the postcode, as an account's parcel page says them. */
function askedWords({ ask, given }: PostcodeRequest, provider: ParcelWithEvents['providerInputNeeded'], t: Translate, name: string): string {
  if (ask === 'provider' && provider) return providerRequestText(provider, t);
  if (ask === 'refused' || ask === 'unverified') {
    return t(ask === 'refused' ? 'detail.postcodeRefused' : 'detail.postcodeNotVerified', { carrier: name, postcode: given ?? '' });
  }
  return t(ask === 'suggested' ? 'detail.inputSuggested' : ask === 'other' ? 'detail.inputNeeded' : 'detail.carrierInputNeeded', { carrier: name });
}

/** The button that opens the sheet, and its title: another postcode for one given already. */
function actionKey({ given }: PostcodeRequest): MessageKey {
  return given ? 'detail.editPostcode' : 'detail.inputNeededAction';
}

/**
 * A carrier or a tracking service asks the owner for the postcode, may have the parcel with it, or refused the one
 * given, as a parcel in the deliveries says. Counted once as it shows for a link and ask.
 */
export function PostcodeAsked({ request, provider, onAdd }: {
  request: PostcodeRequest;
  provider?: ParcelWithEvents['providerInputNeeded'];
  onAdd: () => void;
}) {
  const { t, locale } = useI18n();
  const { ask } = request;
  useEffect(() => { trackAction('parcel-link-postcode-shown', undefined, undefined, ask); }, [ask]);
  return <div className="detail__input-needed peekp-asked" role="status">
    <p>{askedWords(request, provider, t, carrierInfo(request.carrier, locale).name)}</p>
    <button type="button" className="text-button" onClick={onAdd}>{t(actionKey(request))}</button>
  </div>;
}

/**
 * A carrier the number points to may have the parcel, and shows it only with the last 4 digits of the recipient's or
 * sender's phone (J&T China's JT numbers).
 */
export function PhoneDigitsSuggested({ carrier, onAdd }: { carrier: CarrierId; onAdd: () => void }) {
  const { t, locale } = useI18n();
  return <div className="detail__input-needed peekp-asked" role="status">
    <p>{t('detail.phoneDigitsSuggested', { carrier: carrierInfo(carrier, locale).name })}</p>
    <button type="button" className="text-button" onClick={onAdd}>{t('detail.phoneDigitsAction')}</button>
  </div>;
}

/** A field for a postcode from any country, for a tracking service's ask under a carrier that takes none. */
const ANY_POSTCODE_FIELD: CarrierInputRequirement = { field: 'dpdPostcode', label: 'Delivery postcode', type: 'text', pattern: ANY_POSTCODE };

/**
 * The postcode the sheet starts from, as an account's form starts from the one saved in Settings: the one this device
 * keeps in its Settings when the carrier takes it, else the one given before that fits, never the one refused.
 */
export function startingPostcode(carrier: CarrierId, trackingNumber: string, kept: DevicePostcode | null,
  given: readonly GivenPostcode[], refused?: string): RememberedPostcode | undefined {
  let requirement = ANY_POSTCODE_FIELD;
  try {
    requirement = carrierRequirements(carrier, trackingNumber).find(({ field }) => field === 'dpdPostcode') ?? ANY_POSTCODE_FIELD;
  } catch { /* A carrier the catalog doesn't know takes any postcode. */ }
  const avoided = refused ? printedPostcode(refused) : null;
  const offered = [...kept ? [{ carrier: null, postcode: kept.postcode, country: kept.country }] : [], ...given]
    .filter(({ postcode }) => !avoided || !postcode || printedPostcode(postcode) !== avoided);
  return rememberedPostcode(carrier, trackingNumber, { ...requirement, optional: false }, offered);
}

/**
 * The owner adds the postcode, and the country it is from: the one it was
 * given before from, else the parcel's destination when known, else the
 * device's. The server asks the carrier first: a postcode it accepts files the
 * parcel under that carrier and checks it at once, and the page shows the
 * answer; one it refuses shows nothing of the parcel. A tracking service's ask
 * is answered without asking a carrier. A postcode taken is kept on this
 * device for the next lookup, as one given at the front door is.
 */
export function PostcodeSheet({ linkId, ownerKey, request, provider, trackingNumber, destination, onAdded, onClose }: {
  linkId: string;
  ownerKey: string;
  request: PostcodeRequest;
  provider?: ParcelWithEvents['providerInputNeeded'];
  /** The parcel's number, which the carrier is asked about. */
  trackingNumber: string;
  destination?: string;
  onAdded: (view: ParcelLinkView) => void;
  onClose: () => void;
}) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const field = useId();
  const { carrier, ask } = request;
  const name = carrierInfo(carrier, locale).name;
  const kept = useDevicePostcode();
  const given = usePostcodeMemory();
  const [start] = useState(() => startingPostcode(carrier, trackingNumber, kept, given, request.given));
  const [postcode, setPostcode] = useState(start?.postcode ?? '');
  const [chosenCountry, setCountry] = useState(() => start?.country
    ?? initialPostcodeCountry(carrier, trackingNumber, [destination, deviceCountry()]));
  const country = countryOfPostcode(carrier, trackingNumber, postcode, chosenCountry);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function refusal(reason: unknown, now: Date): string {
    if (reason instanceof ParcelLinkError && reason.kind === 'refused') return t('link.postcode.refused', { carrier: name });
    if (reason instanceof ParcelLinkError && reason.kind === 'burst') {
      const until = new Date(now.getTime() + (reason.retryAfterSeconds ?? 60) * 1_000);
      return t('link.postcode.tries', { time: localizedClockTime(until, languageTag, use24HourTime) });
    }
    // The carrier could not be asked, or the service is in trouble: either way, later.
    if (reason instanceof ParcelLinkError && reason.kind === 'server') return t('link.postcode.unreachable', { carrier: name });
    const key: MessageKey = parcelLinkErrorKey(reason);
    return t(key === 'error.trackingNumber' ? 'error.postcode' : key);
  }

  async function add(event: FormEvent, dismiss: () => void) {
    event.preventDefault();
    if (working) return;
    if (!postcode.trim()) {
      setError(t('error.postcode'));
      return;
    }
    setWorking(true);
    setError(null);
    try {
      const sent = sentPostcodeCountry(carrier, country);
      const view = await addParcelPostcode(linkId, ownerKey, carrier, postcode.trim(), sent);
      trackAction('parcel-link-postcode', 'success', undefined, ask);
      rememberPostcode(carrier, postcode.trim(), sent);
      onAdded(view);
      dismiss();
    } catch (reason) {
      trackAction('parcel-link-postcode', 'error', undefined, ask);
      setError(refusal(reason, new Date()));
      setWorking(false);
    }
  }

  return <Sheet title={t(actionKey(request))} intro={askedWords(request, provider, t, name)} onClose={onClose}>
    {(dismiss) => <form onSubmit={(event) => void add(event, dismiss)} noValidate>
      <div className="peeks-gift">
        <label htmlFor={field}>{t('add.requirement.dpdPostcode')}</label>
        <PostcodeCountry carrier={carrier} countries={postcodeCountries(carrier, trackingNumber)} value={country} disabled={working}
          onChange={setCountry}>
          <input id={field} type="text" inputMode="text" autoComplete="postal-code" autoCapitalize="characters" spellCheck={false}
            maxLength={MAX_POSTCODE_LENGTH} value={postcode} disabled={working} aria-describedby={`${field}-private`}
            aria-invalid={error ? true : undefined} onChange={(event) => setPostcode(event.target.value)} />
        </PostcodeCountry>
        <small id={`${field}-private`}>{t('door.postcode.private', { carrier: name })}</small>
      </div>
      {error && <p className="sheet__error" role="alert">{error}</p>}
      <div className="peeks__actions">
        <button type="submit" className="button button--primary" disabled={working} aria-busy={working || undefined}>
          {t(working ? 'link.postcode.checking' : actionKey(request), { carrier: name })}
        </button>
      </div>
    </form>}
  </Sheet>;
}
