import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CarrierTruck } from '../../components/CarrierMark';
import { Icon } from '../../components/Icon';
import { ParcelStamp } from '../../components/ParcelStamp';
import { SignInScreen } from '../../components/SignInScreen';
import { useI18n } from '../../i18n';
import { useSite } from '../../SiteContext';
import { carrierBrand } from '../../lib/carrierBrand';
import { carrierInfo, type CardCarrier } from '../../lib/carrierAnswers';
import { closeSentCodeSheet } from '../../lib/codeFirst';
import { useSheetDialog } from '../../lib/modal';
import { signInsFor } from '../../lib/signInWish';
import { countryName } from 'universal-parcel-scraper/app';
import type { ParcelWithEvents } from '../../types';
import { closeAccountInvitation, showAccountInvitation } from '../accountInvitation';
import { clearPendingKeep, rememberPendingKeep } from '../pending';
import type { SignInMethods } from '../session';

/** The parcel among other parcels: three little cards, the front one in its carrier's colours. */
export function CardStack({ carrier }: { carrier: CardCarrier }) {
  return <span className="peekp-stack" aria-hidden="true">
    <span><CarrierTruck carrier={carrierInfo('gls-de')} /></span>
    <span><CarrierTruck carrier={carrierInfo('swiss-post')} /></span>
    <span><CarrierTruck carrier={carrier} /></span>
  </span>;
}

/**
 * The invitation to an account, under the card: the whole row leads to signing in. Where the site reminds visitors of
 * accounts, it can be closed for a while after a few visits; elsewhere at once, for good (`accountInvitation`). What
 * this visit shows is settled when it first appears.
 */
export function AccountRow({ carrier, onSignIn }: { carrier: CardCarrier; onSignIn: () => void }) {
  const { t } = useI18n();
  const reminds = useSite().accountReminders === true;
  const [visit, setVisit] = useState(() => showAccountInvitation(reminds));
  if (!visit.shows) return null;
  return <div className="peekp-account-row">
    <button type="button" className="peekp-account" onClick={onSignIn}>
      <CardStack carrier={carrier} />
      <span>
        <strong>{t('link.account.title')}</strong>
        <span className="peekp-textlink">{t('link.account.action')}<Icon name="chevron" /></span>
      </span>
    </button>
    {visit.closable && <button type="button" className="peekp-account__hide" aria-label={t('link.account.hide')} onClick={() => {
      closeAccountInvitation();
      setVisit({ shows: false, closable: false });
    }}><Icon name="close" /></button>}
  </div>;
}

/**
 * "Sign in to keep it": the parcel's line, what keeping does, and the ways to
 * sign in. The parcel is noted before a sign-in leaves the page or completes,
 * so it joins the account as soon as there is one.
 */
export function KeepSheet({ linkId, carrier, title, summary, email = false, methods, onClose }: {
  linkId: string;
  carrier: CardCarrier;
  /** The parcel's name, or its number. */
  title: string;
  /** Its status and estimate, on one line. */
  summary: string;
  /** Signing in was asked for the delivery email: the sheet promises it, and it is switched on with the parcel. */
  email?: boolean;
  methods: SignInMethods;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const what = t(email ? 'link.keep.sheetEmail' : 'link.keep.sheet');
  const close = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLElement>(null);
  const [dialog, dismiss] = useSheetDialog<HTMLDivElement>(true, () => {
    // Closing the sheet takes the wish back: a later sign-in keeps nothing by surprise.
    clearPendingKeep(linkId);
    closeSentCodeSheet();
    onClose();
  }, first);
  // Open again for a code sent before the page loaded, the sheet starts in the code's field.
  useLayoutEffect(() => { first.current = dialog.current?.querySelector<HTMLElement>('#sign-in-code') ?? close.current; }, [dialog]);

  return createPortal(<div className="sheet-backdrop" onClick={dismiss}>
    <div ref={dialog} className="sheet peekp-keepsheet" role="dialog" aria-modal="true" aria-labelledby="peekp-keepsheet-title" tabIndex={-1} onClick={(event) => event.stopPropagation()}>
      <div className="sheet__grabber" aria-hidden="true" />
      <div className="sheet__heading">
        <h2 className="sheet__title" id="peekp-keepsheet-title">{t('link.keep.action')}</h2>
        <button ref={close} className="sheet__close" type="button" onClick={dismiss} aria-label={t('common.close')}><Icon name="close" /></button>
      </div>
      <div className="peekp-keepsheet__parcel" style={carrierBrand(carrier).style}>
        <CarrierTruck carrier={carrier} />
        <span><strong>{title}</strong><small>{summary}</small></span>
      </div>
      <p className="peekp-keepsheet__what">{what}</p>
      <SignInScreen {...signInsFor(methods, () => rememberPendingKeep(linkId, { email }))} card title={t('link.keep.action')} subtitle={what}
        codeSheet={email ? 'email' : 'keep'} />
    </div>
  </div>, document.body);
}

/** Someone signed in opened a link: one tap adds the parcel to their deliveries. */
export function AddToDeliveries({ busy, error, onAdd }: { busy: boolean; error: string | null; onAdd: () => void }) {
  const { t } = useI18n();
  return <div className="peekp-add">
    <button type="button" className="button button--primary" disabled={busy} aria-busy={busy} onClick={onAdd}><Icon name="plus" />{t('link.add')}</button>
    {error ? <p className="peekp-add__error" role="alert">{error}</p> : <p>{t('link.addHint')}</p>}
  </div>;
}

/** A parcel that crossed a border earns a stamp: the way into the passport. */
export function PassportTeaser({ parcel, origin, onStart }: { parcel: ParcelWithEvents; origin: string; onStart: () => void }) {
  const { t, languageTag } = useI18n();
  return <section className="peekp-passport" aria-labelledby="peekp-passport-title">
    <span className="peekp-passport__stamp tone-blue" aria-hidden="true"><ParcelStamp parcel={parcel} /></span>
    <div>
      <h2 id="peekp-passport-title">{t('link.passport.title')}</h2>
      <p>{t('link.passport.body', { country: countryName(origin, languageTag) })}</p>
      <button type="button" className="peekp-textlink" onClick={onStart}>{t('link.passport.action')}<Icon name="chevron" /></button>
    </div>
  </section>;
}
