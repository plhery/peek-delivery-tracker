import type { ReactNode } from 'react';
import { CarrierMark, CarrierTruck } from '../../components/CarrierMark';
import { PostcodeCountry } from '../../components/PostcodeCountry';
import { AppOffer } from '../../components/AppOffer';
import { ShopImportOffer } from '../../components/ShopImportOffer';
import { Icon } from '../../components/Icon';
import { useI18n, type MessageKey } from '../../i18n';
import { useGuideHref } from '../../guides/GuideLinks';
import { useGuidePages } from '../../guides/GuidePagesContext';
import { assistantsPath } from '../../assistants/paths';
import { amazonOrdersUrl } from '../../lib/amazon';
import { trackAction, type VerificationReason } from '../../lib/analytics';
import { onIPad } from '../../lib/appStore';
import { carrierBrand } from '../../lib/carrierBrand';
import { carrierInfo, carrierTrackingHintKey, formatTrackingNumber, requirementHelpKey, tracksAutomatically, typedRequirementValue } from '../../lib/carriers';
import { sentences } from '../../lib/format';
import { useHouseNumberShown } from '../../lib/houseNumberAsk';
import { useNumberRefusal } from '../../lib/numberRefusal';
import { devicePostcode, saveDevicePostcode } from '../../lib/devicePostcode';
import { forgetPostcode } from '../../lib/postcodeMemory';
import { PHONE_APP_CHECK_SOURCE, phoneAppLink } from '../../lib/phoneApp';
import { lettersPostcode, postcodeExample } from '../../lib/postcodeExample';
import { useAppStore, useSite } from '../../SiteContext';
import type { CarrierId } from '../../types';
import { usePeekSession } from '../session';
import { DoorNote } from './DoorNote';
import { FoundNumber } from './FoundNumber';
import type { Lookup } from './useLookup';
import type { UnlockReason } from '../Unlock';

/** The four shapes most visitors hold in their hands, shown when the text has no number. */
const SHAPES: readonly (readonly [CarrierId, MessageKey])[] = [
  ['ups', 'door.shapes.ups'], ['dhl', 'door.shapes.dhl'], ['swiss-post', 'door.shapes.swissPost'], ['dpd', 'door.shapes.dpd'],
];

/** A sentence around the value it names, so the value can be set in its own type. */
function around(sentence: (value: string) => string): [string, string] {
  const [before = '', after = ''] = sentence('\u0000').split('\u0000');
  return [before, after];
}

/**
 * Everything the door says back about what the field holds: the number it
 * read, the carrier, the choices and inputs it needs, and what went wrong.
 * The carrier's line keeps its place and height from the moment a number is
 * read, whatever the carriers answer.
 */
export function LookupFeedback({ lookup, verifying = false, pointer, onUnlock, onPickCarrier, onSuggestion, onKeepOrder }: {
  lookup: Lookup;
  /** The number has waited for the browser's check long enough to say so. */
  verifying?: boolean;
  /** How this visitor points, which decides how pasting by hand is explained. */
  pointer: 'touch' | 'keys';
  /** A visitor asked for what signing in unlocks: following several numbers together, or more lookups today. */
  onUnlock: (reason: UnlockReason) => void;
  onPickCarrier: () => void;
  /** Takes the suggested number instead of the typed one. */
  onSuggestion: (number: string) => void;
  /** Keeps what was typed as the name of an order waiting for its number, when it can be one. */
  onKeepOrder?: () => void;
}) {
  const { t, locale } = useI18n();
  const { account, openDeliveries } = usePeekSession();
  // Someone signed in is not asked to sign in: what an account is for is in their deliveries.
  const mine = account === 'signed-in' && openDeliveries;
  const { state, found, send } = lookup;
  const { match, check, typo, several } = found;
  const opening = state.job?.type === 'lookup';
  const carrier = carrierInfo(found.carrier, locale);
  const validation = state.trouble?.kind === 'validation' ? state.trouble.message : null;
  // What a carrier asked for is corrected beside its own field.
  const inputTrouble = validation && found.fields.length > 0 && ['error.postcode', 'error.trackingLink', 'error.houseNumber'].includes(validation);
  const message = validation && !inputTrouble ? t(validation) : found.nothing ? t('add.notFound') : null;
  useHouseNumberShown(found.fields.some(({ field }) => field === 'houseNumber'), 'door');
  // A carrier picked by hand that issues no number of this shape is pointed out before tracking starts.
  const refused = useNumberRefusal(match && found.source === 'chosen' ? found.carrier : null, found.normalized);

  let line: ReactNode = null;
  if (match && !typo && several.length === 0) {
    const truck = <CarrierTruck carrier={carrier} />;
    const detect = (busy = false) => <span className={`door-line__detect${busy ? ' is-busy' : ''}`}><Icon name="detect" /></span>;
    const rested = state.settled === state.text || state.asked === found.normalized;
    const said: { mark: ReactNode; strong: string; detail: string; attention?: boolean } | null =
      found.source === 'device' ? { mark: truck, strong: carrier.name, detail: t('door.line.onDevice') }
        : found.amazon ? { mark: truck, strong: carrier.name, detail: t('add.detectedCarrier') }
          : check.status === 'asking' ? { mark: detect(true), strong: t(verifying ? 'door.verification.wait' : 'add.checkingServices'), detail: '' }
            : check.status === 'several' ? { mark: detect(), strong: t('door.line.several.many', { count: check.carriers.length }), detail: t('door.line.chooseYours'), attention: true }
              : refused ? { mark: truck, strong: carrier.name, detail: t('add.line.refused'), attention: true }
                : found.source !== 'none' ? { mark: truck, strong: carrier.name, detail: t(found.source === 'chosen' ? 'add.line.chosen' : found.source === 'found' ? 'add.line.found' : 'add.detectedCarrier') }
                  : rested ? { mark: detect(), strong: t('add.carrier'), detail: found.pickup || found.placeholder ? '' : t(check.status === 'none' ? 'add.line.none' : 'door.line.later') }
                    : null;
    // The way to the picker stays put while the carriers are asked: leaving the field starts the asking, and a
    // button that left with it would take the click along.
    const changeable = !state.job && found.source !== 'device' && !found.amazon && check.status !== 'several' && Boolean(said);
    line = <div className="door-line">
      {said && <>
        {said.mark}
        <span className="door-line__text">
          <strong>{said.strong}</strong>{' '}
          <small className={said.attention ? 'is-attention' : undefined}>{said.detail}</small>
          {opening && <small className="door-line__opening" aria-hidden="true">· {t('door.line.opening')}</small>}
        </span>
        {changeable && <button type="button" className="door-line__change" aria-haspopup="dialog" onClick={onPickCarrier}>{t('add.line.change')}</button>}
      </>}
    </div>;
  }

  const picked = several.find((number) => number.normalized === state.pick) ?? several[0];
  const [beforeSuggestion, afterSuggestion] = around((number) => t('door.typo.suggest', { number }));
  const answer = state.answer?.trackingNumber === found.normalized ? state.answer : null;
  const trouble = state.trouble && state.trouble.kind !== 'validation' ? state.trouble.kind : null;
  const failedCheck = state.trouble?.kind === 'verification' ? state.trouble.reason : undefined;

  const typoMessage = typo && sentences(t('door.typo.check'), t(typo.suggestion ? 'door.typo.letter' : 'door.typo.compare'));
  // What sending raised is said at once.
  const say = (words: string) => <p id="door-message" className="door-message" role={state.raised ? 'alert' : undefined}>{words}</p>;

  return <div className="door-feedback">
    {state.raised && message && say(message)}
    {/* What typing brings is read out as it settles: this part is on the page before it, as a screen reader may say
        nothing of one that arrives together with its words. */}
    <div className="door-said" aria-live="polite" aria-busy={!verifying && (check.status === 'asking' || found.account === 'checking')}>
      {!state.raised && message && say(message)}
      {match && several.length === 0 && match.source !== 'number'
        && <FoundNumber className="door-found" number={formatTrackingNumber(match.trackingNumber, found.carrier)} source={match.source === 'link' ? 'link' : 'text'} />}
      {line}
      {verifying && opening && <p className="door-line door-verifying">
        <span className="door-line__detect is-busy"><Icon name="detect" /></span><strong>{t('door.verification.wait')}</strong>
      </p>}
      {!state.raised && typoMessage && say(typoMessage)}
      {several.length > 0 && <p className="sr-only">{t('door.several.title.many', { count: several.length })}</p>}
    </div>

    {typo && <div className="door-typo">
      {state.raised && typoMessage && say(typoMessage)}
      {typo.suggestion && <button type="button" className="door-suggestion" onClick={() => onSuggestion(typo.suggestion!)}>
        {beforeSuggestion}
        <span className="door-suggestion__number">{[...typo.suggestion].map((character, index) =>
          character === found.normalized[index] ? character : <mark key={index}>{character}</mark>)}</span>
        {afterSuggestion}
      </button>}
      <button type="button" className="door-as-typed" onClick={() => send({ type: 'asTyped' })}>{t('door.typo.asTyped')}</button>
    </div>}

    {several.length > 0 && <fieldset className="door-numbers">
      <legend>{t('door.several.title.many', { count: several.length })}</legend>
      {several.map(({ normalized, match: number }) => {
        const info = carrierInfo(number.carrier, locale);
        return <label key={normalized} className="door-number" data-checked={picked.normalized === normalized || undefined}>
          <input type="radio" name="door-number" checked={picked.normalized === normalized} disabled={Boolean(state.job)}
            onChange={() => send({ type: 'pick', number: normalized })} />
          <CarrierTruck carrier={info} />
          <span className="door-number__text"><strong>{info.name}</strong><span>{formatTrackingNumber(number.trackingNumber, number.carrier)}</span></span>
        </label>;
      })}
      {!mine && <p className="door-aside">{t('door.several.question')} <button type="button" className="door-link" onClick={() => onUnlock('several')}>{t('door.several.signIn')}</button></p>}
    </fieldset>}

    {check.status === 'several' && line && <fieldset className="door-carriers">
      <legend className="sr-only">{t('door.line.several.many', { count: check.carriers.length })}</legend>
      {check.carriers.map((id) => {
        const info = carrierInfo(id, locale);
        return <label key={id} className="door-carrier" style={carrierBrand(info).style} data-checked={state.carrier === id || undefined}>
          <input type="radio" className="sr-only" name="door-carrier" checked={state.carrier === id} disabled={Boolean(state.job)}
            onChange={() => send({ type: 'choose', carrier: id })} />
          <CarrierMark carrier={info} />
          <span>{t('picker.tag.knows')}</span>
        </label>;
      })}
      <p className="door-aside">{t('door.ambiguous.hint')}</p>
    </fieldset>}

    {line && found.amazon && found.source === 'found'
      && <p className="door-aside">{t(answer?.amazonShippingStatus === 'expired' ? 'add.amazonHistoryExpired' : 'add.amazonShippingConfirmed')}</p>}
    {/* A carrier only an Amazon account follows says so in its note below instead. */}
    {line && !found.amazon && found.source !== 'none' && found.source !== 'device' && !tracksAutomatically(found.carrier)
      && found.account !== 'required' && <p className="door-aside">{t(carrierTrackingHintKey(found.carrier), { carrier: carrier.name })}</p>}

    {found.fields.map((requirement) => {
      const id = `door-${requirement.field}`;
      // A suggested carrier's field speaks for that carrier, which may have the parcel.
      const fieldCarrier = found.suggested ? carrierInfo(found.suggested, locale) : carrier;
      const postcode = requirement.field === 'dpdPostcode';
      const value = found.input(requirement.field);
      const help = found.suggested && postcode && !requirement.together ? 'detail.inputSuggested' : requirementHelpKey(fieldCarrier.id, requirement);
      // The postcode this device gave before: an empty optional field offers it, and a field holding it can forget it.
      const remembered = postcode ? found.remembered : null;
      const holdsRemembered = remembered !== null && value.trim().toUpperCase().replace(/\s+/g, ' ') === remembered.postcode;
      return <div key={requirement.field} className="door-input">
        <label htmlFor={id}>
          {locale === 'en' ? requirement.label : t(`add.requirement.${requirement.field}`)}
          {requirement.optional && <> <small>{t('add.optional')}</small></>}
        </label>
        <PostcodeCountry carrier={found.inputCarrier} countries={postcode ? found.postcodeCountries : []} value={found.postcodeCountry}
          disabled={Boolean(state.job)} onChange={(country) => send({ type: 'country', carrier: found.inputCarrier, country })}>
          <input id={id} className={`door-input__field${lettersPostcode(requirement) ? ' door-input__field--postcode' : ''}`}
            type={requirement.type} inputMode={requirement.inputMode} autoComplete={requirement.autoComplete}
            value={value} placeholder={postcodeExample(found.inputCarrier, requirement, requirement.readsCountry ? found.postcodeCountry : state.region)} pattern={requirement.pattern}
            maxLength={requirement.maxLength} readOnly={Boolean(state.job)} required={!requirement.optional}
            aria-describedby={`${help ? id : 'door-houseNumber'}-help`}
            aria-invalid={inputTrouble && found.missing?.field === requirement.field ? true : undefined}
            autoCapitalize={requirement.type === 'url' ? 'none' : lettersPostcode(requirement) ? 'characters' : undefined} autoCorrect="off" spellCheck={false}
            onChange={(event) => send({
              type: 'fill',
              carrier: found.inputCarrier,
              field: requirement.field,
              value: typedRequirementValue(requirement, event.target.value),
            })} />
        </PostcodeCountry>
        {remembered && !value && requirement.optional && <button type="button" className="door-suggestion" disabled={Boolean(state.job)}
          onClick={(event) => {
            send({ type: 'fill', carrier: found.inputCarrier, field: requirement.field, value: remembered.postcode });
            // The postcode goes with the country it was given from.
            if (remembered.country) send({ type: 'country', carrier: found.inputCarrier, country: remembered.country });
            // The button goes with its offer: a keyboard that pressed it stays with the field it filled. A tap opens none.
            if (event.detail === 0) document.getElementById(id)?.focus();
          }}>
          {t('add.usePostcode', { postcode: remembered.postcode })}
        </button>}
        {holdsRemembered && <button type="button" className="door-input__forget" disabled={Boolean(state.job)}
          onClick={() => {
            forgetPostcode(remembered.postcode);
            // The one kept in this device's Settings too: forgotten here, it is forgotten there.
            if (devicePostcode()?.postcode === remembered.postcode) saveDevicePostcode(null);
            send({ type: 'fill', carrier: found.inputCarrier, field: requirement.field, value: '' });
            // The button goes with the postcode: the focus stays with the field it emptied.
            document.getElementById(id)?.focus();
          }}>
          {t('add.forgetPostcode')}
        </button>}
        {inputTrouble && found.missing?.field === requirement.field && <p className="door-message" role="alert">{t(validation)}</p>}
        {/* A postcode asked together with a house number leaves both lines to that field. Phone digits and a house
            number go to their carrier alone, as their help says. */}
        {help && <>
          <p id={`${id}-help`} className="door-aside">{t(help, { carrier: fieldCarrier.name })}</p>
          <p className="door-private"><Icon name="lock" />
            {t(['phoneDigits', 'houseNumber'].includes(requirement.field) ? 'door.phoneDigits.private' : 'door.postcode.private', { carrier: fieldCarrier.name })}</p>
        </>}
      </div>;
    })}

    {(found.account === 'required' || found.account === 'unavailable') && <DoorNote icon="receipt" tone="warm" urgent={state.raised}>
      <p>{t(found.account === 'required' ? 'add.amazonAccountOnly' : 'add.amazonCheckUnavailable')}</p>
      {/* Amazon's app shares a parcel it delivers itself as a link Peek follows without the account. */}
      {found.account === 'required' && <p>{t('add.amazonShare')}</p>}
      {/* The apps import the reader's Amazon orders, this parcel's among them. */}
      {found.account === 'required' && <ShopImportOffer className="door-note__app" shop="amazon" spot="account" number={found.normalized} />}
      {found.account === 'unavailable' && <button type="button" className="door-note__action" onClick={() => send({ type: 'recheck' })}>{t('add.amazonRetry')}</button>}
      <a className="door-note__action" href={amazonOrdersUrl(found.normalized)} target="_blank" rel="noopener noreferrer">{t('add.openAmazonOrders')}<Icon name="arrow" /></a>
    </DoorNote>}

    {found.order && <DoorNote icon="receipt" tone="warm" title={t(`door.order.${found.order}.title`)} urgent={state.raised}>
      <p>{t(`door.order.${found.order}.body`)}</p>
      {/* Where the apps import the shop's orders, they find this one's parcels. */}
      <ShopImportOffer className="door-note__app" shop={found.order} spot="order" number={state.text.trim()} />
      {/* Only Amazon has an orders page to link to: for Shein, Shopee and Temu the note says where to tap instead. */}
      {found.order === 'amazon'
        && <a className="door-note__action" href={amazonOrdersUrl('')} target="_blank" rel="noopener noreferrer">{t('add.openAmazonOrders')}<Icon name="arrow" /></a>}
      {found.order === 'amazon' && <AmazonGuideLink />}
    </DoorNote>}

    {found.pickup && <DoorNote icon="lock" tone="warm" title={t('add.pickupCode.title')} urgent={state.raised}>
      <p>{t('add.pickupCode.body')}</p>
    </DoorNote>}

    {found.placeholder && <DoorNote icon="receipt" tone="warm" urgent={state.raised}>
      <p>{t('tracking.failure.placeholderNumber')}</p>
    </DoorNote>}

    {/* Words without a number can name an order, whose number comes when the shop sends it. */}
    {found.nothing && onKeepOrder && <DoorNote icon="hourglass">
      <p>{t('order.hint')}</p>
      <button type="button" className="door-note__action" onClick={onKeepOrder}>{t('order.keep')}</button>
    </DoorNote>}

    {found.nothing && <section className="door-shapes" aria-labelledby="door-shapes-title">
      <h2 id="door-shapes-title">{t('door.shapes.title')}</h2>
      <ul>{SHAPES.map(([id, key]) => {
        const info = carrierInfo(id, locale);
        return <li key={id}><CarrierTruck carrier={info} /><strong>{info.name}</strong><span>{t(key)}</span></li>;
      })}</ul>
    </section>}

    {trouble === 'burst' && <DoorNote icon="hourglass" tone="warm" title={t('door.burst.title')} urgent><p>{t('door.burst.body')}</p></DoorNote>}
    {trouble === 'daily' && <DoorNote icon="hourglass" tone="warm" title={t('door.daily.title')} urgent>
      <p>{t(mine ? 'door.daily.account' : 'door.daily.body')}</p>
      <button type="button" className="door-note__action" onClick={mine ? () => mine() : () => onUnlock('daily')}>{t(mine ? 'landing.mine' : 'arrival.signInTitle')}</button>
    </DoorNote>}
    {trouble === 'offline' && <DoorNote icon="offline" title={t('offline.title')} urgent><p>{t('door.offline.body')}</p></DoorNote>}
    {trouble === 'unanswered' && <DoorNote icon="offline" title={t('door.trouble.title')} urgent><p>{t('error.connection')}</p></DoorNote>}
    {trouble === 'server' && <DoorNote icon="refresh" tone="warm" title={t('door.trouble.title')} urgent><p>{t('door.trouble.body')}</p></DoorNote>}
    {trouble === 'verification' && <DoorNote icon="refresh" tone="warm" title={t('door.verification.title')} urgent>
      <p>{t(checkAdvice(failedCheck))}</p>
      <CheckFreeApp />
      <AssistantsWayIn />
    </DoorNote>}
    {state.paste && <DoorNote icon="clipboard" title={t('door.paste.blocked.title')} urgent>
      <p>{t(state.paste === 'empty' ? 'door.paste.empty' : state.paste === 'share-failed' ? 'add.shareFailed'
        : state.paste === 'share-too-large' ? 'add.shareTooLarge' : pointer === 'touch' ? 'door.paste.blocked.touch' : 'door.paste.blocked.keys')}</p>
    </DoorNote>}
  </div>;
}

/**
 * What a failed browser check asks of the reader, by why it failed: its script blocked (by an ad or privacy blocker, or
 * a network that stops challenges.cloudflare.com), the check judging the browser automated after its box was ticked
 * (Turnstile's 600xxx, which a VPN or a privacy extension also brings), or anything else.
 */
function checkAdvice(reason: VerificationReason | undefined): MessageKey {
  if (reason === 'script') return 'door.verification.blocked';
  return reason?.startsWith('widget-600') ? 'door.verification.unrecognized' : 'door.verification.body';
}

/**
 * Under a failed browser check, the way in for an assistant, which needs none: the automated browsers whose check fails
 * read it. Only where assistants can connect.
 */
function AssistantsWayIn() {
  const { t, locale } = useI18n();
  if (!useSite().assistants) return null;
  return <p className="door-note__agents">{t('door.verification.agents')} <a href={assistantsPath(locale)}>{t('assistants.page.title')}</a></p>;
}

/** A phone or tablet, by what its browser says: one the site's apps run on. */
function onPhone(): boolean {
  return typeof navigator !== 'undefined' && (/\b(?:iPhone|iPad|iPod|Android)\b/.test(navigator.userAgent) || onIPad());
}

/**
 * Under a failed browser check, a phone or tablet is offered the app, which proves itself without one. It goes through
 * `/app`, which sends each phone to its own app; a site without an iPhone app has no `/app` and offers none.
 */
function CheckFreeApp() {
  const { t } = useI18n();
  const appStore = useAppStore();
  if (!appStore || !onPhone()) return null;
  return <AppOffer className="door-note__app" title={t('door.verification.app.title')} body={t('door.verification.app.body')}>
    <a href={phoneAppLink(PHONE_APP_CHECK_SOURCE)} onClick={() => trackAction('door-verification-app')}>{t('alerts.app.get')}</a>
  </AppOffer>;
}

/**
 * The Amazon guide, under a note that Amazon tracks a parcel itself or that a number is Amazon's order number: an Amazon
 * order's carrier and its tracking number are in the reader's Amazon account, and the guide shows where.
 */
function AmazonGuideLink() {
  const { t } = useI18n();
  const guide = useGuideHref('amazon-orders');
  const href = useGuidePages() ? guide : null;
  return href && <a className="door-note__action" href={href} target="_blank" rel="noopener">{t('add.amazonGuide')}<Icon name="arrow" /></a>;
}
