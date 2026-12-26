import { Suspense, useCallback, useContext, useDeferredValue, useEffect, useState, type ReactNode } from 'react';
import { ParcelIllustration } from '../components/Icon';
import { maintenanceText } from '../components/MaintenanceStrip';
import { useI18n } from '../i18n';
import { trackScreen } from '../lib/analytics';
import { CARD_CARRIERS } from '../generated/cardCarriers';
import { activeTrackingCarrierId, CatalogNeeded, displayedCarrierId, fetchCatalogWith } from '../lib/carrierAnswers';
import { useCarrierPages } from '../lib/carrierPagesCode';
import { catalogCode } from '../lib/catalogCode';
import { openingShown, openingWorks } from '../lib/openingTimes';
import { currentEvent } from '../lib/stages';
import type { CarrierId, ParcelWithEvents } from '../types';
import { parcelLinkErrorKey, type ParcelLinkView } from './links';
import { EarlyParcel } from './parcel/EarlyParcel';
import { Gone, Leave, Shell } from './parcel/Frame';
import { SentPage } from './parcel/SentPage';
import { asksReader, catalogParts, goOn, parcelCode } from './parcelCode';
import { PIP_TRANSITION_NAME } from './route';
import { SAMPLE_LINK_ID } from './sample';
import { useSentCard } from './SentCardProvider';
import { usePeekSession } from './session';
import { useParcelLink } from './useParcelLink';

// A page only the whole carrier catalog can draw waits for it.
fetchCatalogWith(catalogCode.insist);

/**
 * One parcel at its own address, for anyone with the link. `entrance="reveal"`
 * is the hand-over from the front door, with the lookup's answer as `initial`;
 * a link opened directly loads on its own. The sample parcel is shown the same
 * way, as its owner would see it: it says that it is a sample, and leads to a
 * parcel of one's own instead of being kept or forgotten. `over` says the
 * front door is still there underneath.
 *
 * It is all a parcel's address starts with: it reads the link, and draws the
 * card while the rest of the page (`parcelCode`) is on its way.
 */
export function ParcelEntry({ over = false, ...page }: {
  linkId: string;
  entrance?: 'reveal' | 'direct';
  initial?: ParcelLinkView;
  over?: boolean;
}) {
  // `PeekRoot` fetches it, and puts a page over the front door once it is here.
  const whole = parcelCode.useCode(false);
  if (!over) return <Page {...page} />;
  return whole ? <whole.OverDoor linkId={page.linkId}><Page {...page} /></whole.OverDoor> : null;
}

/** The carriers whose words the page quotes, or that take the parcel back (Details.tsx): of a request's scan, of a return's, and of the scan on top while it waits on the reader. */
function quotedCarriers({ events, returnHeld, returnScan, deliveryRequest }: ParcelWithEvents): (CarrierId | undefined)[] {
  const top = currentEvent(events, returnHeld);
  const named = top?.recipientAction || top?.stage === 'exception' || top?.stage === 'failed_attempt' || top?.stage === 'returned';
  return events.filter(({ id }) => id === returnScan || id === deliveryRequest?.scan || (named && id === top?.id)).map(({ carrier }) => carrier);
}

/**
 * The carriers whose own search and help pages the parcel's page links (Details.tsx, EstimatesNote.tsx, feedbackModel.ts)
 * and those it names, or null while only the catalog can tell.
 */
function linkedCarriers(parcel: ParcelWithEvents): CarrierId[] | null {
  try {
    return [displayedCarrierId(parcel), activeTrackingCarrierId(parcel), parcel.writtenAheadBy, parcel.deliveryRequest?.carrier, ...quotedCarriers(parcel)]
      .filter((id) => id !== undefined);
  } catch (reason) {
    if (reason instanceof CatalogNeeded) return null;
    throw reason;
  }
}

function Page({ linkId, entrance = 'direct', initial }: {
  linkId: string;
  entrance?: 'reveal' | 'direct';
  initial?: ParcelLinkView;
}) {
  const { t, languageTag, use24HourTime } = useI18n();
  const session = usePeekSession();
  const state = useParcelLink(linkId, initial);
  const whole = parcelCode.useCode(false);
  const [linkless, setLinkless] = useState(false);
  const [entered, setEntered] = useState(false);
  // What the server sent with the page stands until the whole page does, wherever the page's first part can't tell more.
  const sent = useSentCard(linkId, entered || (state.status !== 'loading' && !state.view));
  const carriers = state.view ? linkedCarriers(state.view.parcel) : [];
  const linked = useCarrierPages(carriers ?? [], useCallback(() => setLinkless(true), []));
  // What the whole page may be held back for, it comes with.
  const catalog = catalogCode.useCode(!carriers || carriers.some((id) => !Object.hasOwn(CARD_CARRIERS, id)));
  catalogParts.useCode(!!state.view && asksReader(state.view), entered ? goOn : undefined);
  // The page the reader has open stays as it is while an answer that only the catalog can draw waits for it.
  const drawable = useDeferredValue(entered && !catalog ? state : null);
  const shown = (!catalog && drawable) || state;
  const signedIn = session.account === 'signed-in';
  const sample = linkId === SAMPLE_LINK_ID;
  useEffect(() => { trackScreen('parcel-link', sample ? 'demo' : signedIn ? 'account' : 'anonymous'); }, [sample, signedIn]);

  // How long this took is measured for some openings: until the parcel's card stood, or word that there is none, and the page worked.
  const none = state.status === 'unavailable' || state.status === 'stopped';
  const early = !!sent?.reader;
  const answered = early || none || !!state.view;
  useEffect(() => { if (answered) openingShown('parcel', early); }, [answered, early]);
  useEffect(() => { if (entered || none) openingWorks('parcel'); }, [entered, none]);

  // Someone signed in goes back to their deliveries; a visitor to the front door.
  const openDeliveries = session.openDeliveries;
  const leave = useContext(Leave);
  const home = useCallback(() => { if (openDeliveries) openDeliveries(); else leave(); }, [openDeliveries, leave]);

  if (state.status === 'unavailable') return <Gone onHome={home} />;
  if (state.status === 'stopped') return <Gone stopped onHome={home} />;
  const pip = <div className="peekp-pip peekp-pip--hero" style={{ viewTransitionName: PIP_TRANSITION_NAME }}><ParcelIllustration /></div>;
  const syncing = <p role="status">{t('status.syncing')}</p>;
  const waiting = sent && !state.trouble ? <SentPage {...sent} onHome={home} instead={<div className="peekp-waiting">{pip}{syncing}</div>} />
    : <Shell onHome={home} title={`${t('status.syncing')} · ${t('app.title')}`} entrance={entrance}>
    <div className="peekp-waiting">
      {pip}
      {/* The server down for maintenance: the page asks again by itself. */}
      {state.view ? syncing
        : state.trouble?.down ? <p role="status">{maintenanceText(state.trouble.down, null, 'parcel', { t, languageTag, use24HourTime })}</p>
        : state.trouble ? <>
          <p role="alert">{t(parcelLinkErrorKey(state.trouble))}</p>
          <button type="button" className="button button--secondary" disabled={state.refreshing} onClick={() => void state.refresh()}>{t('app.tryAgain')}</button>
        </> : syncing}
    </div>
  </Shell>;
  if (!state.view) return waiting;
  // Once the whole page is here it stays, with what the reader has open on it. A carrier that only comes later may have
  // its links a moment after its name.
  const enter = !!whole && ((!!carriers && (linked || linkless)) || entered);
  return <Whole enter={enter} onEntered={setEntered} early={<EarlyParcel linkId={linkId} state={state} view={state.view} onHome={home} waiting={waiting} />}>
    {whole && <whole.ParcelPage linkId={linkId} entrance={entrance} standing={entered} state={shown} view={shown.view ?? state.view} onHome={home} />}
  </Whole>;
}

/** The whole page, once it may `enter` and everything it can't be drawn without is here: `early` stands until then. */
function Whole({ enter, onEntered, early, children }: { enter: boolean; onEntered: (entered: true) => void; early: ReactNode; children: ReactNode }) {
  // Drawn aside first: while it is held back, what stands is not touched.
  const entered = useDeferredValue(enter);
  return <Suspense fallback={early}>{entered ? <Entered onEntered={onEntered}>{children}</Entered> : early}</Suspense>;
}

/** Says that the page stands: no effect runs while it is held back. */
function Entered({ onEntered, children }: { onEntered: (entered: true) => void; children: ReactNode }) {
  useEffect(() => { onEntered(true); }, [onEntered]);
  return children;
}
