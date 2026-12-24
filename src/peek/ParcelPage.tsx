import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CarrierQuestion } from '../components/CarrierQuestion';
import { EstimatesNote } from '../components/EstimatesNote';
import { AndroidTestRow } from '../components/AndroidTest';
import { ShopStoppedNotice } from '../components/ShopStoppedNotice';
import { Icon, ParcelIllustration } from '../components/Icon';
import { ToastRegion } from '../components/ToastRegion';
import { GuestSettings } from '../components/GuestSettings';
import { ParcelMapSheet, useParcelRoute } from '../components/ParcelMap';
import type { Rect } from '../components/map/WorldMap';
import type { CarrierId } from '../types';
// The journal and the pickup card keep their styles with the deliveries' detail.
import { PeekLockup } from '../components/PeekMark';
import { PeekAiCard, useParcelPeekAi, usePeekAiDoubt } from '../components/PeekAi';
import { PickupPointCard } from '../components/PickupPointCard';
import { stampOrigin } from '../components/ParcelStamp';
import { TrackingJournal } from '../components/TrackingJournal';
import { localizedDeliveryWindow, localizedScanWording, stageLabel, trackingFailureMessage, useI18n, type MessageKey } from '../i18n';
import { trackAction, trackScreen } from '../lib/analytics';
import { useFirstResult, useParcelCheck, useSweepInStep } from '../lib/parcelCheck';
import { useCollectByShown } from '../lib/collectByShown';
import { useRefusalShown, useReturningShown } from '../lib/returningShown';
import { useRoundOverShown } from '../lib/roundOverShown';
import { useWrittenAheadShown } from '../lib/writtenAheadShown';
import { carrierBrand } from '../lib/carrierBrand';
import { carrierTrouble, carrierTroubleWords, linksBesideTrouble } from '../lib/carrierTrouble';
import { activeTrackingCarrierId, addressForm, carrierInfo, carrierRequirements, deliveringCarrierId, deliveryLineKey, displayedCarrierId, formatTrackingNumber, normalizeTrackingNumber, scheduledDelivery, tracksAutomatically, writtenDelivery } from '../lib/carriers';
import { writeCarrierHandoff } from '../lib/carrierHandoff';
import { LANDING_PATH } from '../lib/experience';
import { numberToCheck, REFUSED_NUMBER, stoppedWaiting } from '../lib/messages';
import { useShowPeekAi } from '../lib/peekAi';
import { localizedCalendarDate } from '../lib/format';
import { markableStage } from '../lib/markedDelivery';
import { captureCardOrigin } from '../lib/cardTransition';
import { useCardDialog } from '../lib/cardDialog';
import { settleCarrierPick } from '../lib/carrierAsk';
import { sentCodeSheet } from '../lib/codeFirst';
import { focusClickedButton } from '../lib/modal';
import { parcelCollectBy, parcelDeliveryEstimate, parcelHasCarrierUpdate, parcelIsUnannounced, parcelPassedEstimate, parcelRoundOver, unfoundForAWeek, writtenAheadLine, writtenAheadOnly, writtenAheadPlanLine, writtenAheadStep } from '../lib/parcelStatus';
import { pickupPoint } from '../lib/pickupPoint';
import { awaitingHandover, currentEvent, heldReturn, isFinal, linkAlertsOver, returnInProgress, sortEventsDesc, wasSentBack } from '../lib/stages';
import { useTabTitle } from '../lib/tabTitle';
import { deviceAlert } from './alerts';
import { linkNote, noteLink, useLinkNote } from './deviceNotes';
import { changeParcelCarrier, collapseGiftRows, isWrappedGift, maskedNumber, ParcelLinkError, parcelLinkErrorKey, sendLinkFeedback, type ParcelLinkView } from './links';
import { Actions, type PingAction } from './parcel/Actions';
import { AlertsSheet } from './parcel/AlertsSheet';
import { deliveryCalendar, deliverySlot, downloadCalendar } from './parcel/calendar';
import { CardBell, LinkCard } from './parcel/Card';
import { useShopShown } from '../lib/shopShown';
import { carrierHelp, carrierLinks, FreshnessLine, Notes, NumberSection, ShipmentFacts } from './parcel/Details';
import { FeedbackOverlays, FeedbackQuestion, useParcelFeedback } from './parcel/Feedback';
import { missingStep, updateIdentity } from './parcel/feedbackModel';
import { linkFeedbackNotes } from './parcel/feedbackNotes';
import { ForgetDialog, ForgetFooter, forgetParcel, removeFrozenParcel, removeSharedParcel } from './parcel/Forget';
import { GiftNote, GiftSurprise } from './parcel/Gift';
import { Glyph } from './parcel/glyphs';
import { MaintenanceStrip, maintenanceText } from '../components/MaintenanceStrip';
import { useNow, useOffline, useWideLayout } from './parcel/hooks';
import { AccountRow, AddToDeliveries, AlreadyFollowed, KeepSheet, PassportTeaser, SharedWithYou } from './parcel/Keep';
import { OtherParcels } from './parcel/OtherParcels';
import { PhoneDigitsSuggested, PostcodeAsked, PostcodeSheet, postcodeRequest } from './parcel/Postcode';
import { RouteMap } from './parcel/RouteMap';
import { SampleInvitation, SampleNote } from './parcel/Sample';
import { copyText, shareParcelLink } from './parcel/share';
import { LinkShareSheet } from './parcel/ShareSheet';
import {
  capitalized,
  forgetDate,
  giftArrival,
  giftDelivered,
  journeyEndedBefore,
  momentLabel,
  parcelDetail,
  parcelFlag,
  parcelFreshness,
  parcelHeadline,
  parcelStage,
  parcelTabTitle,
  previousEstimateLine,
} from './parcel/summary';
import { announceNotice, Toast } from './parcel/Toast';
import { announceKeepOutcome, onKeepOutcome, usePendingKeep, type KeepOutcome } from './pending';
import { archiveRecent, markRecentDelivered, recentFor, renameParcel } from './recents';
import { deviceNoteFilesOf, useAllDeviceNoteFiles } from './noteFiles';
import { GuestNote } from './parcel/GuestNote';
import { nonTrackingNote, unansweredShape } from './lookup/reading';
import { closeParcelLink, forgetParcelLinkOpener, leaveParcelLink, openLanding, parcelLinkOpener, parcelLinkURL, PIP_TRANSITION_NAME } from './route';
import { SAMPLE_LINK_ID } from './sample';
import { usePeekSession } from './session';
import { useSite } from '../SiteContext';
import { useParcelLink, type ParcelLinkState } from './useParcelLink';

/** How long a word at the edge of the screen stays. */
const TOAST_MS = 4_000;
const OWN_LINK_AFTER_MS = 1_400;
const OWN_LINK_MS = 10_000;
const NEWS_MS = 7_000;

/** The way back to the front door: closing, for a page that lies over it. */
const Leave = createContext<() => void>(leaveParcelLink);

/**
 * A page opened from the front door lies over it, as a parcel's page lies over
 * the deliveries: it grows out of the card it was opened with, or of Pip for
 * his sample, closes back into it, and can be pulled down from its top.
 */
function OverDoor({ linkId, children }: { linkId: string; children: ReactNode }) {
  const { t } = useI18n();
  // Measured once, where the card stands as the page opens.
  const [origin] = useState(() => captureCardOrigin(parcelLinkOpener(linkId) ?? undefined));
  useEffect(forgetParcelLinkOpener, []);
  const [dialog, leave] = useCardDialog<HTMLDivElement>(closeParcelLink, undefined, {
    origin,
    findCard: () => linkId === SAMPLE_LINK_ID ? document.querySelector<HTMLElement>('.door-pip')
      : document.querySelector<HTMLElement>(`[data-parcel-link="${CSS.escape(linkId)}"]`),
    // On a wide screen the page writes beside its map, as the door's cards do: both land on the card.
    anchor: (page) => page.querySelector<HTMLElement>('.peekp-columns[data-beside], .peekp-card'),
    worded: (page) => page.querySelector<HTMLElement>('.peekp-card'),
  });
  return createPortal(<div className="sheet-backdrop peekp-backdrop">
    <div ref={dialog} className={`peekp-over${origin ? ' peekp-over--from-card' : ''}`} role="dialog" aria-modal="true" aria-label={t('detail.label')} tabIndex={-1}>
      <Leave.Provider value={leave}>{children}</Leave.Provider>
    </div>
  </div>, document.body);
}

/**
 * One parcel at its own address, for anyone with the link. `entrance="reveal"`
 * is the hand-over from the front door, with the lookup's answer as `initial`;
 * a link opened directly loads on its own. The sample parcel is shown the same
 * way, as its owner would see it: it says that it is a sample, and leads to a
 * parcel of one's own instead of being kept or forgotten. `over` says the
 * front door is still there underneath.
 */
export function ParcelPage({ over = false, ...page }: {
  linkId: string;
  entrance?: 'reveal' | 'direct';
  initial?: ParcelLinkView;
  over?: boolean;
}) {
  return over ? <OverDoor linkId={page.linkId}><Page {...page} /></OverDoor> : <Page {...page} />;
}

function Page({ linkId, entrance = 'direct', initial }: {
  linkId: string;
  entrance?: 'reveal' | 'direct';
  initial?: ParcelLinkView;
}) {
  const { t, languageTag, use24HourTime } = useI18n();
  const session = usePeekSession();
  const state = useParcelLink(linkId, initial);
  const signedIn = session.account === 'signed-in';
  const sample = linkId === SAMPLE_LINK_ID;
  useEffect(() => { trackScreen('parcel-link', sample ? 'demo' : signedIn ? 'account' : 'anonymous'); }, [sample, signedIn]);

  // Someone signed in goes back to their deliveries; a visitor to the front door.
  const openDeliveries = session.openDeliveries;
  const leave = useContext(Leave);
  const home = useCallback(() => { if (openDeliveries) openDeliveries(); else leave(); }, [openDeliveries, leave]);

  if (state.status === 'unavailable') return <Gone onHome={home} />;
  if (state.status === 'stopped') return <Gone stopped onHome={home} />;
  if (!state.view) {
    return <Shell onHome={home} title={`${t('status.syncing')} · ${t('app.title')}`} entrance={entrance}>
      <div className="peekp-waiting">
        <div className="peekp-pip peekp-pip--hero" style={{ viewTransitionName: PIP_TRANSITION_NAME }}><ParcelIllustration /></div>
        {/* The server down for maintenance: the page asks again by itself. */}
        {state.trouble?.down ? <p role="status">{maintenanceText(state.trouble.down, null, 'parcel', { t, languageTag, use24HourTime })}</p>
          : state.trouble ? <>
            <p role="alert">{t(parcelLinkErrorKey(state.trouble))}</p>
            <button type="button" className="button button--secondary" disabled={state.refreshing} onClick={() => void state.refresh()}>{t('app.tryAgain')}</button>
          </> : <p role="status">{t('status.syncing')}</p>}
      </div>
    </Shell>;
  }
  return <Parcel linkId={linkId} entrance={entrance} state={state} view={state.view} onHome={home} />;
}

/** The page's frame: the name that leads home, the page's own controls, and the tab's title. */
function Shell({ title, onHome, controls, banner, brand, entrance, live, news, children }: {
  title: string;
  onHome: () => void;
  controls?: ReactNode;
  banner?: ReactNode;
  brand?: CSSProperties;
  entrance: 'reveal' | 'direct';
  live?: boolean;
  news?: boolean;
  children: ReactNode;
}) {
  const { t } = useI18n();
  // When the page closes the tab is the app's: the title the page was loaded with was the parcel's.
  useTabTitle(title, `${t('app.title')} — ${t('app.tagline')}`);
  // A sheet hands the focus back to the button that opened it, in Safari too.
  return <div className="peekp" style={brand} onClickCapture={focusClickedButton}>
    {banner}
    <header className="peekp-header">
      <button type="button" className="peekp-home" aria-label={t('app.title')} onClick={onHome}><PeekLockup /></button>
      {controls && <div className="peekp-header__controls">{controls}</div>}
    </header>
    <main className="peekp-main" data-entrance={entrance} data-live={live || undefined} data-news={news || undefined}>{children}</main>
  </div>;
}

/**
 * A link that leads nowhere. Forgotten, expired and never made all look the
 * same; a link whose owner `stopped` sharing it says so, and that the parcel
 * can be followed again by its number.
 */
function Gone({ stopped = false, onHome }: { stopped?: boolean; onHome: () => void }) {
  const { t } = useI18n();
  const title = t(stopped ? 'share.stopped.title' : 'link.gone.title');
  return <Shell onHome={onHome} title={`${title} · ${t('app.title')}`} entrance="direct">
    <div className="peekp-gone" data-reason={stopped ? 'stopped' : 'gone'}>
      <div className="peekp-gone__pip" aria-hidden="true"><ParcelIllustration /></div>
      <h1>{title}</h1>
      <p>{t(stopped ? 'share.stopped.body' : 'link.gone.body')}</p>
      <button type="button" className="button button--primary" onClick={onHome}>{t('peek.title')}</button>
      {!stopped && <p className="peekp-gone__same">{t('link.gone.same')}</p>}
    </div>
  </Shell>;
}

type Word = { kind: 'own-link' | 'copied' | 'copy-failed' | 'calendar' | 'calendar-failed' | 'remove-failed' };

/** Hands the front door the number a parcel's note suggests, to look it up asking its carrier first. */
function handSuggestion(number: string, carrier: CarrierId): void {
  trackAction('parcel-track-suggested');
  writeCarrierHandoff(number, Date.now(), { carrier });
}

function Parcel({ linkId, entrance, state, view, onHome }: {
  linkId: string;
  entrance: 'reveal' | 'direct';
  state: ParcelLinkState;
  view: ParcelLinkView;
  onHome: () => void;
}) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const session = usePeekSession();
  const site = useSite();
  const leave = useContext(Leave);
  const { trouble, checking, catchingUp, live, refreshing, seenAt, news, unseen, previousEstimate, refresh, dismissNews, adopt, frozen } = state;
  const { parcel, numberHint, link } = view;
  // Checked with its carrier as the link opened: the headline and date shimmer, the history holds a place for the news,
  // and the card says so from 10 s and when the carrier didn't answer, as an account's parcel page does (parcelCheck.ts).
  const rechecking = useParcelCheck(parcel);
  const sweeping = rechecking === 'checking' || rechecking === 'slow';
  const columns = useRef<HTMLDivElement>(null);
  useSweepInStep(columns, sweeping);
  // A lookup the service forgot is this device's copy alone: nothing on it can be shared, alerted or kept any more.
  const canKeep = link.canKeep && !frozen;
  const now = useNow();
  const wide = useWideLayout();
  const wording = { t, languageTag, locale, now, use24HourTime };

  const stage = parcelStage(parcel);
  const delivered = stage === 'delivered';
  const owner = link.role === 'owner';
  const sample = linkId === SAMPLE_LINK_ID;
  // The sample comes with a name; another one lasts as long as the page.
  const [renamed, setRenamed] = useState<{ name: string | null } | null>(null);
  // A gift, as its recipient sees it: wrapped while it is on its way, opened once it is delivered.
  const wrapped = isWrappedGift(view);
  const opened = link.gift === true && !owner && delivered;
  const present = wrapped || opened;
  // The recipient of a gift reads its name as what is inside, and only once it is there.
  const name = present ? null : sample ? (renamed ? renamed.name : parcel.label || null) : state.name;
  // The shop it came from, in a badge under the carrier: a gift's once it is delivered.
  const shop = wrapped ? null : state.shop;
  useShopShown('shop-badge-page-shown', linkId, shop);
  const displayed = carrierInfo(displayedCarrierId(parcel), locale);
  const moving = parcelHasCarrierUpdate(parcel);
  // No carrier has been found for the number yet: the card stays neutral.
  const carrierKnown = parcel.carrier !== 'unknown' || moving;
  // A placeholder number, such as 123456789, or one the chosen carrier does not issue: no carrier will answer for it, so
  // the page asks for the right number or carrier instead.
  const placeholder = numberToCheck(parcel.syncError);
  const number = parcel.trackingNumber ? formatTrackingNumber(parcel.trackingNumber, parcel.carrier)
    : numberHint ? maskedNumber(numberHint) : null;
  const headline = wrapped ? t('share.gift.headline') : opened ? t('share.gift.here') : parcelHeadline(parcel, t, languageTag, now);
  // The page gives a window of days whole, where cards and previews give the day it ends. An estimate whose day passed in
  // the last week still says when the parcel was due, muted, on the page alone.
  // A delivery round that is over names its day in the headline, and the flag says no delivery was recorded: that is
  // enough without the estimate it passed.
  const roundOver = !present && parcelRoundOver(parcel, now);
  useRoundOverShown(parcel.id, roundOver);
  // Until when it can be collected is the line under the headline while it waits at a pickup point (`parcelDetail`).
  useCollectByShown(parcel.id, !present && parcelCollectBy(parcel, t, languageTag, now) !== null);
  useReturningShown(parcel);
  const passedDay = present || roundOver ? null : parcelPassedEstimate(parcel, now);
  const detail = wrapped ? giftArrival(parcel, wording) : (opened ? giftDelivered(parcel, wording) : null)
    ?? (passedDay ? t('parcel.wasExpected', { date: localizedCalendarDate(passedDay, languageTag) }) : parcelDetail(parcel, wording, true, true));
  // Peek AI's doubt on the carrier's date: a "?" after it on the card, and its own card under this one says how often.
  const doubt = usePeekAiDoubt(parcel.id, useParcelPeekAi(parcel), !present && !!parcelDeliveryEstimate(parcel, now));
  const offline = useOffline() || trouble?.kind === 'offline';
  // The server down for maintenance is not the parcel's trouble: the page keeps it as it was, and says so.
  const down = !offline ? trouble?.down ?? null : null;
  const failing = trouble && !offline && !down ? trouble : null;
  // A number no carrier knows yet says so in its headline already.
  const flag = (carrierKnown && !placeholder ? parcelFlag(parcel, now) : null) ?? (failing ? 'sync_error' : null);
  const freshness = parcelFreshness({ parcel, checking, offline, trouble: !!failing, seenAt }, wording);
  const scan = currentEvent(parcel.events, parcel.returnHeld);
  // The carrier's own site down for every parcel it tracks, or its refusing every check: the page says so in place of a
  // failed check, unless the carrier waits on the reader, and links the carrier's page for the number.
  const outage = carrierKnown && !placeholder && !present && stage !== 'delivered' && stage !== 'returned' ? carrierTrouble(parcel) : undefined;
  // The carrier's own page would tell a gift's recipient where it comes from.
  const links = wrapped ? [] : linksBesideTrouble(carrierLinks(view, locale), outage);
  const outageFlag = outage && (returnInProgress(parcel) || (!scan?.recipientAction && stage !== 'failed_attempt' && stage !== 'exception'))
    ? carrierTroubleWords(outage, t, locale).chip : null;
  useRefusalShown(parcel.id, outage?.refused === true);
  // A carrier that wrote its route ahead past the scans: the card's flag names how far it goes, as no real scan, when the
  // parcel is flagged and the carrier's site is up, a note on the card otherwise, its progress runs on dashed, and the
  // history shows the pre-written steps open. With no such step and nothing confirmed past the order's registration,
  // the line says the timeline is pre-written.
  const writtenShown = carrierKnown && !placeholder && !present && !wrapped;
  const writtenOnly = writtenShown && writtenAheadOnly(parcel);
  const writtenStep = writtenShown ? writtenAheadStep(parcel) : null;
  const flagSaysWritten = (writtenOnly || !!writtenStep) && !outageFlag && (flag === 'stalled' || flag === 'not_announced');
  useWrittenAheadShown(parcel.id, writtenStep ? 'step' : writtenOnly ? 'timeline' : null);

  const afterwards = journeyEndedBefore(parcel, now);
  // Later, a phone's card has no map: the page winds down.
  const { placed, route } = useParcelRoute(parcel, languageTag, !present && (wide || !afterwards));
  const beside = wide && placed && !present;
  const figure = present ? 'hero' : !wide && placed ? 'map' : delivered && !afterwards ? 'hero' : beside && !afterwards ? 'none' : 'kraft';
  const [mapOpen, setMapOpen] = useState(false);
  const openMap = () => { if (route) { trackAction('parcel-map-open'); setMapOpen(true); } };

  const activeCarrier = carrierInfo(activeTrackingCarrierId(parcel), locale);
  // Handed from one carrier to another, or about to be, the card carries both marks and says who delivers, as a parcel's
  // own card does. So does a gift's: its journey tells the country it comes from anyway, and the one who rings is news.
  const deliveringId = deliveringCarrierId(parcel);
  const delivering = carrierKnown && deliveringId ? carrierInfo(deliveringId, locale) : null;
  const deliveryNote = delivering ? t(deliveryLineKey(parcel, stage), { carrier: delivering.name }) : null;
  // Forgetting and changing what the link shows are the owner's alone: they need the key this device holds.
  const key = owner ? recentFor(linkId)?.key ?? null : null;
  // The owner may take the number to another carrier: from the ••• menu at any time, and with a button of its own when
  // the page says to, as for a number its carrier refuses, still doesn't know after two days or doesn't show.
  const canChooseCarrier = owner && !sample && !frozen && !present && !!parcel.trackingNumber;
  // No carrier was found for the number yet: its owner may say who delivers it, and that carrier is asked at once.
  const question = !carrierKnown && !placeholder && canChooseCarrier && key && !offline && !afterwards ? parcel.carrierQuestion : undefined;
  // Or a number that looks like a shop's order number or a shipping container's, or is shorter than tracking numbers
  // are: its owner, who looked it up, is told where the tracking number is, and may choose the carrier.
  const shape = !carrierKnown && !placeholder && !present && !parcel.likelyCarrier && !parcel.carrierQuestion && parcel.trackingNumber
    ? unansweredShape(normalizeTrackingNumber(parcel.trackingNumber)) : null;
  const chooseAnother = canChooseCarrier && (parcel.syncError === REFUSED_NUMBER || stoppedWaiting(parcel.syncError));
  const choosing = (!!shape && canChooseCarrier) || chooseAnother;
  const waitedAWeek = !carrierKnown && unfoundForAWeek(parcel, now);
  const unknownNote = shape ? nonTrackingNote(shape, t, locale) : question?.kind === 'none' ? t('link.unknown.noFit')
    : waitedAWeek ? t('link.unknown.week') : number ? t('link.unknown.body', { number }) : t('link.unknown.bodyNoNumber');
  const notes = present ? (deliveryNote ? [deliveryNote] : []) : placeholder ? [trackingFailureMessage(parcel.syncError, t)] : !carrierKnown ? [unknownNote] : [
    previousEstimateLine(previousEstimate, parcel, wording),
    deliveryNote,
    // A label a day old or more: the sender still has the parcel, and the carrier can tell nothing until they hand it over;
    // unless the carrier wrote the rest of its timeline ahead, whose line in the history says the rest are predictions.
    // A delivery its carrier writes on a schedule, or wrote in advance and its site now shows: those are estimates, and
    // the seller or the carrier is who to ask. A return the carrier still scans on its way back stays returned, and Peek
    // keeps following it.
    flagSaysWritten ? null : writtenStep ? writtenAheadPlanLine(parcel, writtenStep, t, languageTag) : writtenOnly ? writtenAheadLine(parcel, t) : null,
    // Once Peek stopped checking it on its own, the card's flag says so too.
    !flagSaysWritten && writtenStep && parcel.checksStoppedAt ? t('detail.checksStopped') : null,
    // On its way back, none of what a parcel on its way to its reader waits for.
    returnInProgress(parcel) ? null
      : writtenOnly || writtenStep ? (writtenDelivery(parcel, stage) ? <EstimatesNote key="estimates" carrier={parcel.writtenAheadBy!} askOnly /> : null)
      : checking ? null : !wrapped && writtenDelivery(parcel, stage)
      ? <EstimatesNote key="estimates" carrier={parcel.writtenAheadBy!} />
      : awaitingHandover(parcel.events, now) ? (parcel.writtenAheadBy ? null : t('parcel.awaitingHandover', { carrier: displayed.name }))
      // A carrier that gave no answer yet said nothing about the parcel: Peek only says it asks again.
      : parcelIsUnannounced(parcel) && parcel.carrierUnanswered ? t('link.notAnswered', { carrier: displayed.name })
      : parcelIsUnannounced(parcel) || stage === 'registered' ? t('link.notScanned', { carrier: displayed.name })
        : scheduledDelivery(parcel, stage) ? <EstimatesNote key="estimates" carrier={displayed.id} />
          : heldReturn(parcel, stage) ? t('parcel.returnUnderWay', { carrier: displayed.name }) : null,
  ].filter((note): note is string | ReactElement => !!note);

  // The reveal's last beat: the parcel's own link, offered once the card has settled.
  const [word, setWord] = useState<Word | null>(null);
  useEffect(() => {
    if (entrance !== 'reveal' || sample) return;
    const timer = setTimeout(() => setWord({ kind: 'own-link' }), OWN_LINK_AFTER_MS);
    return () => clearTimeout(timer);
  }, [entrance, sample]);
  useEffect(() => {
    if (!word) return;
    const timer = setTimeout(() => setWord((current) => current === word ? null : current), word.kind === 'own-link' ? OWN_LINK_MS : TOAST_MS);
    return () => clearTimeout(timer);
  }, [word]);
  useEffect(() => {
    if (!news) return;
    const timer = setTimeout(dismissNews, NEWS_MS);
    return () => clearTimeout(timer);
  }, [news, dismissNews]);
  // A shop's order number's note, a Shein package number's and an order reference's are counted once as they show for
  // the parcel, by shop, never with the number.
  const hint = shape?.kind === 'sheinPackage' ? 'parcel-shein-package-hint'
    : shape?.kind === 'orderReference' ? 'parcel-order-reference-hint'
      : shape?.kind === 'order' ? `parcel-order-hint-${shape.shop}` : null;
  useEffect(() => {
    if (hint) trackAction(hint);
  }, [hint, linkId]);

  const address = parcelLinkURL(linkId);
  const [sharing, setSharing] = useState(false);
  async function share() {
    // The owner chooses what the link shows; anyone else passes on the plain link.
    if (key) {
      setSharing(true);
      return;
    }
    const outcome = await shareParcelLink(address);
    if (outcome === 'copied') setWord({ kind: 'copied' });
    if (outcome === 'failed') setWord({ kind: 'copy-failed' });
  }
  async function copyLink() {
    const copied = await copyText(address);
    trackAction('parcel-link-share', copied ? 'success' : 'error');
    setWord({ kind: copied ? 'copied' : 'copy-failed' });
  }

  // What a manual check found, for a reader who cannot see the card change.
  const [checked, setChecked] = useState<MessageKey | null>(null);
  async function check() {
    setChecked('app.refreshing');
    const found = await refresh();
    setChecked(found instanceof ParcelLinkError ? parcelLinkErrorKey(found)
      : found === 'pending' ? 'app.refreshTimeout' : found ? 'app.refreshComplete' : 'app.refreshUnchanged');
  }

  // Keeping: a visitor signs in first; someone signed in adds the parcel with one tap.
  const signedIn = session.account === 'signed-in';
  const pendingId = usePendingKeep();
  // `email` when signing in was asked for the delivery email, which is then switched on with the parcel.
  const [keepSheet, setKeepSheet] = useState<'keep' | 'email' | null>(null);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<MessageKey | null>(null);
  const followed = signedIn && parcel.trackingNumber
    ? session.deliveries?.find((own) => own.trackingNumber === parcel.trackingNumber) : undefined;

  function signInFor(email: boolean) {
    trackAction('parcel-link-sign-in');
    // The email row of "Notify me" is counted apart from every other way to sign in.
    if (email) trackAction('parcel-link-email');
    if (canKeep && session.signInWith?.configured) setKeepSheet(email ? 'email' : 'keep');
    else session.signIn(canKeep ? linkId : undefined, email);
  }
  const signInToKeep = () => signInFor(false);
  // The page loaded again while the reader read an emailed code: the sheet that asked for it opens with the code's field.
  const canSignInHere = session.account === 'visitor' && canKeep && !!session.signInWith?.configured;
  const reopened = useRef(false);
  useEffect(() => {
    if (!canSignInHere || reopened.current) return;
    reopened.current = true;
    setKeepSheet((open) => open ?? sentCodeSheet());
  }, [canSignInHere]);

  const stopListening = useRef<() => void>(() => undefined);
  const openDeliveries = session.openDeliveries;
  const settle = useCallback((outcome: KeepOutcome) => {
    setAdding(false);
    if (outcome.outcome !== 'kept' && outcome.outcome !== 'already') {
      setAddError(outcome.outcome === 'quota' ? 'linkapp.full' : outcome.outcome === 'unavailable' ? 'link.gone.title' : 'add.failed');
      return;
    }
    // The deliveries say how it ended: this page stops listening, so the word reaches them.
    stopListening.current();
    openDeliveries?.(outcome.outcome === 'already' ? outcome.packageId : undefined);
    announceKeepOutcome(outcome);
  }, [openDeliveries]);
  useEffect(() => {
    if (!signedIn) return;
    // A parcel noted before signing in is kept by the app's entry point; its outcome arrives here.
    const stop = onKeepOutcome((outcome) => queueMicrotask(() => settle(outcome)));
    stopListening.current = stop;
    return stop;
  }, [signedIn, settle]);

  async function add() {
    if (!session.keep || adding) return;
    setAdding(true);
    setAddError(null);
    try {
      settle(await session.keep(linkId));
    } catch {
      settle({ id: linkId, outcome: 'failed', name });
    }
  }

  // Forgetting: the owner's alone, asked once.
  const [forgetting, setForgetting] = useState<false | 'asked' | 'arrived'>(false);
  async function forget() {
    if (!key) return;
    await forgetParcel(linkId, key);
    announceNotice('link.forget.done');
    leave();
  }
  const askToForget = key ? () => setForgetting('asked') : undefined;
  // Someone the parcel was shared with takes it off this device's list; the link keeps working, so nothing is asked.
  const [removing, setRemoving] = useState(false);
  async function remove() {
    setRemoving(true);
    try {
      await removeSharedParcel(linkId);
    } catch {
      setRemoving(false);
      setWord({ kind: 'remove-failed' });
      return;
    }
    announceNotice('link.remove.done');
    leave();
  }
  const offerRemove = !owner && !sample && !removing && !!recentFor(linkId) ? () => void remove() : undefined;
  // A copy no longer updated has nothing left on the server: it leaves the device at once.
  function removeFrozen() {
    leave();
    removeFrozenParcel(linkId);
    announceNotice('link.remove.done');
  }

  // A lookup of this device's own has a private note, kept here until the parcel is kept in an account.
  const notable = state.onDevice && !sample && !present && (owner || frozen);
  const [editingNote, setEditingNote] = useState(false);
  const noteButton = useRef<HTMLButtonElement>(null);
  const deviceFiles = useAllDeviceNoteFiles();
  const noted = Boolean(state.note?.trim()) || deviceNoteFilesOf(deviceFiles, linkId).length > 0;

  // Archiving puts the device's copy away: the list folds it at its end, and the page offers it back.
  const archivable = state.onDevice && !sample && !present;
  const shownName = () => name ?? t('common.parcel');
  function archive() {
    archiveRecent(linkId, true);
    trackAction('parcel-archive', 'success');
    announceNotice('app.archivedToast', { name: shownName() }, 'archive');
    leave();
  }
  function restore() {
    archiveRecent(linkId, false);
    trackAction('parcel-restore', 'success');
    announceNotice('app.restoredAnnouncement', { name: shownName() });
  }

  // The reader of their own parcel may say it arrived when its carrier never did (markedDelivery.ts): the mark stays on
  // this device, from the ••• menu, the quiet note and Pip's "It has arrived".
  const marked = !!parcel.markedDeliveredAt;
  const canMark = owner && state.onDevice && !sample && !present && !frozen && !state.archived && markableStage(parcel);
  function markFrom(action: 'parcel-mark-delivered-menu' | 'parcel-mark-delivered-quiet' | 'parcel-mark-delivered-undo', delivered: boolean) {
    markRecentDelivered(linkId, delivered);
    trackAction(action, 'success');
  }
  const mark = canMark ? {
    marked, run: () => marked ? markFrom('parcel-mark-delivered-undo', false) : markFrom('parcel-mark-delivered-menu', true),
  } : undefined;

  // The postcode another carrier holding the parcel asks for, or its own, or the one a carrier the number points to may
  // have it with, once its owner says it delivers the parcel: the owner's to add, with the key.
  const [saidCarrier, setSaidCarrier] = useState<CarrierId | null>(null);
  const suggestedInput = link.inputNeeded ? undefined : link.inputSuggested;
  const asked = key ? link.inputNeeded ?? (suggestedInput?.field === 'dpdPostcode' && (!question || saidCarrier === suggestedInput.carrier) ? suggestedInput : null) : null;
  // Or the carrier the number points to that shows it only with the last 4 digits of a phone: the front door takes the
  // number with that carrier chosen, its field ready, and moves this link to it.
  const digitsSuggested = key && !question && suggestedInput?.field === 'phoneDigits' ? suggestedInput.carrier : null;
  // Or its own carrier shows the parcel only with the house number of the delivery address, and got none: the front door
  // asks for it in the same way.
  const houseNumberAsked = !!key && !frozen && parcel.syncError === 'carrier:input_required'
    && !!parcel.trackingNumber && addressForm(parcel.carrier, parcel.trackingNumber, undefined, {}) !== null;
  // Else a tracking service's ask, or the postcode its own carrier refused or could not check: the owner gives another.
  const requested = key ? postcodeRequest(parcel, asked && {
    carrier: asked.carrier, ask: !link.inputNeeded ? 'suggested' : asked.carrier === parcel.carrier ? 'own' : 'other',
  }) : null;
  // Or its own carrier asks for a detail it takes, or refuses the one given (J&T's phone digits): the front door opens
  // on its field, as an account's page opens the carrier change. A postcode asked for has its own prompt.
  const detailAsked = !!key && !frozen && !houseNumberAsked && !requested && !!parcel.trackingNumber
    && (parcel.syncError === 'carrier:input_required' || parcel.syncError === 'carrier:invalid_input')
    && displayed.id === parcel.carrier && carrierRequirements(parcel.carrier, parcel.trackingNumber).length > 0;
  const [addingPostcode, setAddingPostcode] = useState(false);

  const final = !!stage && isFinal(stage);
  // Archive is among the page's actions once the journey is over; before then, and once they are gone, at its foot.
  const archiveInRow = !afterwards && (final || frozen);

  // Alerts and the calendar: for anyone with the link, until the journey is over. A held return's is not: the
  // carrier still scans it on its way back, and the server keeps its alerts on. Nor is a return still followed, or a
  // delivery only a tracking service reported, which the carrier may still dispute.
  const over = linkAlertsOver(parcel, stage, now);
  const alert = useLinkNote(linkId).alert;
  const [alerting, setAlerting] = useState(false);
  const openAlerts = () => { trackAction('parcel-link-alerts-open'); setAlerting(true); };
  useEffect(() => {
    // A browser that withdrew its permission has no alert, whatever it noted; a parcel that arrived has none left.
    if (!over && !frozen) void deviceAlert(linkId);
    else if (linkNote(linkId).alert) noteLink(linkId, { alert: null });
  }, [linkId, over, frozen]);
  const estimate = parcelDeliveryEstimate(parcel, now);
  const slot = deliverySlot(parcel, now);
  const calendarWindow = slot && estimate ? capitalized(localizedDeliveryWindow(parcel.expectedDeliveryFrom, estimate, t, languageTag, now, use24HourTime), languageTag) : null;
  function calendarFile(): boolean {
    return !!slot && downloadCalendar(deliveryCalendar({
      product: site.name, slot, title: name ?? headline, description: t('link.preview.follow'), url: address, uid: `${linkId}@peek`,
    }));
  }
  function addToCalendar() {
    const done = calendarFile();
    trackAction('parcel-link-calendar', done ? 'success' : 'error');
    setWord({ kind: done ? 'calendar' : 'calendar-failed' });
  }
  // Nothing scanned yet: being told is the one next step, and every scan is worth telling.
  const early = !moving || stage === 'registered';
  const canPing = !over && !checking && !placeholder && !frozen;
  // A wrapped gift says little, and keeps its one button in its card; any other parcel has it among its actions.
  const ping: PingAction | undefined = canPing && !wrapped ? {
    label: t(alert ? 'alerts.action.on' : !carrierKnown ? 'alerts.action.found' : early ? 'alerts.action.moves' : 'alerts.action.ping'),
    long: !alert && owner && !early ? t('alerts.title') : undefined,
    prominent: !alert && early && !question,
    onOpen: openAlerts,
  } : undefined;
  const bell = canPing && wrapped && <CardBell label={t(alert ? 'alerts.action.on' : 'alerts.action.ping')} on={!!alert} onOpen={openAlerts} />;
  const forgetOn = forgetDate(link.forgetAt, languageTag);
  const forgetLine = forgetOn ? t('link.forget.on', { date: forgetOn }) : null;
  // Someone the link was shared with reads above the card how long it works; the owner reads the date at the foot.
  const worksUntil = !owner && !present && final ? forgetOn : null;
  // Nothing of the sample is stored, so there is nothing to promise to forget.
  const promise = sample || worksUntil ? null : final ? forgetLine : link.kind === 'lookup' ? t('link.forget.promise') : null;

  const visitor = session.account === 'visitor';
  const visitorCanKeep = visitor && canKeep;
  const placedScans = sortEventsDesc(parcel.events).filter((event) => event.place);
  const origin = stampOrigin(parcel);
  // The journey ended in another country than the one it was first scanned in.
  const abroad = delivered && origin && placedScans[0]?.place?.country !== origin ? origin : null;

  const waitingAt = stage === 'ready_for_pickup' ? pickupPoint(parcel.pickupPoint) : null;
  const automatic = tracksAutomatically(activeCarrier.id);
  const brand = carrierBrand(displayed).style;
  const summary = [headline, detail].filter(Boolean).join(' · ');
  const firstResult = useFirstResult(checking, summary);

  // The reader is asked whether the page is right. Not the one a gift is for, who is shown little of it; not about the
  // sample; not before a carrier is found and a first answer is on the page; and not while the check opening the link
  // queued is on its way, as the page may still show the parcel as it stood weeks ago.
  const feedbackNotes = useMemo(() => linkFeedbackNotes(linkId), [linkId]);
  const showPeekAi = useShowPeekAi();
  const contactHelp = carrierKnown ? carrierHelp(parcel, displayed, locale) : null;
  // The carrier's support, in the actions' ••• menu, as an account's parcel page has it; not for a gift's recipient.
  const supportHelp = present || sample ? null : contactHelp;
  const feedback = useParcelFeedback({
    kind: sample || present || checking || catchingUp || offline || afterwards || placeholder || frozen || !carrierKnown ? null
      : automatic || moving ? 'found' : null,
    update: updateIdentity(parcel),
    scanned: moving,
    estimated: !!parcel.expectedDelivery || (showPeekAi && !!parcel.peekAi),
    // A parcel its reader marked as delivered is in their hands.
    missing: marked ? undefined : missingStep(parcel, stage, displayed, locale),
    carrier: displayed.name,
    busy: !!word || sharing || alerting || !!keepSheet || !!forgetting || mapOpen || addingPostcode,
    // Where to ask the carrier, as the quiet note on a stalled parcel links it (`Notes`), and not twice.
    contact: contactHelp && { carrier: contactHelp.name, href: contactHelp.href },
    helpShown: carrierKnown && flag === 'stalled' && !awaitingHandover(parcel.events),
    notes: feedbackNotes,
    send: (answer) => sendLinkFeedback(linkId, answer, key),
    delivery: canMark ? { marked, set: async (delivered) => { markRecentDelivered(linkId, delivered); return true; } } : undefined,
  });

  const teaser = abroad && !afterwards && !present && visitor && <PassportTeaser parcel={parcel} origin={abroad} onStart={signInToKeep} />;
  // The sample's way back to the landing: at its own address for someone signed in, whose `/` is their deliveries.
  const landingPath = signedIn ? LANDING_PATH : '/';
  const toLanding = () => { if (signedIn) openLanding(); else leave(); };
  // The front door takes the number with its carrier picker open, or with `carrier` chosen, and moves this link to
  // the carrier chosen.
  const chooseCarrier = (carrier?: CarrierId) => {
    trackAction('parcel-link-choose-carrier');
    writeCarrierHandoff(parcel.trackingNumber, Date.now(), { pick: true, link: linkId, ...(carrier ? { carrier } : {}) });
    toLanding();
  };
  // The carrier its owner says delivers it: this link moves to it and it is asked at once, on this page.
  const askCarrier = async (carrier: CarrierId) => {
    if (!key) return;
    try {
      const { view: next } = await changeParcelCarrier(linkId, key, { trackingNumber: parcel.trackingNumber, carrier });
      trackAction('parcel-link-choose-carrier', 'success');
      adopt(next);
    } catch (reason) {
      trackAction('parcel-link-choose-carrier', 'error');
      throw new Error(t(parcelLinkErrorKey(reason)));
    }
  };
  // One that can't be asked without a postcode, phone digits or a link has its field opened instead.
  const giveInput = (carrier: CarrierId) => {
    if (suggestedInput?.carrier === carrier && suggestedInput.field === 'dpdPostcode') {
      setSaidCarrier(carrier);
      setAddingPostcode(true);
    } else chooseCarrier(carrier);
  };
  // Whether the carrier the owner named turned out to have it, counted once its scans are here.
  const answeredBy = owner && moving && carrierKnown ? parcel.carrier : null;
  useEffect(() => { if (answeredBy && answeredBy !== 'unknown') settleCarrierPick(linkId, answeredBy); }, [answeredBy, linkId]);
  // The number its note suggests, with a digit typed twice taken out: the front door looks it up.
  const suggested = shape?.kind === 'mistyped' && shape.suggestion && !sample ? { number: shape.suggestion, carrier: shape.carrier } : null;
  const invitation = sample && <SampleInvitation carrier={displayed} onTrack={onHome} onSignIn={visitor ? signInToKeep : undefined} />;
  const map = (shape: 'card' | 'tile', covered?: Rect | null, room?: number) =>
    <RouteMap route={route} parcel={parcel} stage={stage} shape={shape} pip={figure === 'map' || figure === 'none'} covered={covered} room={room} onOpen={openMap} />;

  return <Shell
    onHome={onHome}
    title={present ? `${unseen > 0 ? `(${unseen}) ` : ''}${headline} · ${t('app.title')}` : parcelTabTitle({ parcel, name, checking, unseen }, wording)}
    brand={brand}
    entrance={entrance}
    live={live}
    news={!!news}
    banner={frozen ? <p className="peekp-offline" role="status"><Glyph name="info" />{t('link.frozen.banner', { time: momentLabel(parcel.checkedAt ?? parcel.lastSyncedAt ?? seenAt ?? '', wording) })}</p>
      : offline ? <p className="peekp-offline" role="status"><Glyph name="offline" />{t('link.offline', { time: momentLabel(scan ?? seenAt ?? '', wording) })}</p>
      : down && <MaintenanceStrip notice={down} at={scan ?? seenAt ?? null} kind="parcel" className="peekp-offline peekp-maintenance" />}
    controls={present ? undefined : <>
      <button type="button" className="icon-button" aria-label={t('app.trackAnother')} onClick={onHome}><Icon name="search" /></button>
      {!frozen && <button type="button" className="icon-button peekp-header__share" aria-label={t('link.shareAria')} onClick={() => void share()}><Icon name="share" /><span>{t('link.share')}</span></button>}
      {/* The sample has its own invitation, at its foot. */}
      {visitor && <GuestSettings language />}
      {visitor && !sample && <button type="button" className="peekp-header__signin" onClick={signInToKeep}>{t('arrival.signInTitle')}</button>}
    </>}
  >
    <div ref={columns} className="peekp-columns" data-beside={beside || undefined}>
      <div className="peekp-column">
        {followed && <AlreadyFollowed name={followed.label || t('common.parcel')} onOpen={() => { trackAction('parcel-link-open-existing'); openDeliveries?.(followed.id); }} />}
        {sample ? <SampleNote landingPath={landingPath} onLanding={toLanding} /> : !owner && !present && <SharedWithYou visitor={!signedIn} until={worksUntil} />}
        <LinkCard parcel={parcel} stage={stage} written={writtenStep?.stage} carrier={carrierKnown ? displayed : null} delivery={delivering}
          headline={headline} name={name} shop={shop} detail={detail} detailMark={doubt.mark} detailMuted={!!passedDay} notes={notes} flag={outageFlag ? null : flag} outage={outageFlag} figure={figure} number={number} settled={entrance === 'reveal' && !checking}
          sweep={sweeping} check={rechecking === 'slow' ? { words: t('check.still', { carrier: displayed.name }) }
            : rechecking === 'failed' ? { words: t('check.noAnswer', { carrier: displayed.name }), failed: true } : null}
          gift={wrapped ? 'wrapped' : opened ? 'opened' : link.gift ? 'own' : undefined}
          map={figure === 'map' ? (covered, room) => map('card', covered, room) : undefined}
          bell={bell} />
        {owner && !sample && <ShopStoppedNotice parcel={parcel} />}
        <PeekAiCard parcel={parcel} />
        {/* A check still to come says so until it lands: its scan has a line of its own. */}
        <p className="sr-only" role="status">{checked && (checked !== 'app.refreshTimeout' || catchingUp) ? t(checked) : ''}</p>
        <p className="sr-only" role="status">{rechecking === 'none' ? firstResult
          : t(rechecking === 'failed' ? 'check.noAnswer' : rechecking === 'slow' ? 'check.still' : 'check.with', { carrier: displayed.name })}</p>
        {wrapped && state.words.early && <GiftNote note={state.words.note} from={state.words.from} inside={null} />}
        {wrapped && <GiftSurprise early={!!state.words.early} />}
        {opened && <GiftNote note={state.words.note} from={state.words.from} inside={state.words.name ?? state.name} />}
        {requested && !question && <PostcodeAsked request={requested} provider={parcel.providerInputNeeded} onAdd={() => setAddingPostcode(true)} />}
        {digitsSuggested && <PhoneDigitsSuggested carrier={digitsSuggested} onAdd={() => chooseCarrier(digitsSuggested)} />}
        {owner && link.shared === false && <p className="peekp-shared"><Glyph name="info" />{t('share.stopped.owner')}</p>}
        {question && <CarrierQuestion question={question} parcelId={linkId} trackingNumber={parcel.trackingNumber}
          inputFor={suggestedInput?.carrier} onAsk={askCarrier} onInput={giveInput} />}
        {/* Opening the page asks the carriers again, and an alert keeps Peek asking. After a week, its words ask to check
            the number instead; no carrier will answer for an order number, or one of a kind Peek does not know. */}
        {!carrierKnown && !placeholder && !present && !shape && !waitedAWeek && question?.kind !== 'none'
          && <p className="peekp-keeppage">{t(alert ? 'link.unknown.keepAlerts' : 'link.unknown.keep')}</p>}
        {suggested && <button type="button" className="button button--primary peekp-choose" onClick={() => {
          handSuggestion(suggested.number, suggested.carrier);
          toLanding();
        }}>
          {t('link.notTracking.trackSuggested', { number: suggested.number })}</button>}
        {choosing && <button type="button" className="button button--secondary peekp-choose" onClick={() => chooseCarrier()}>
          {t(chooseAnother ? 'link.likely.choose' : 'link.chooseCarrier')}</button>}
        {signedIn && !followed && canKeep && <AddToDeliveries busy={adding || pendingId === linkId} error={addError && t(addError)} onAdd={() => void add()} />}
        {/* Once the journey is over, the row keeps its ••• menu alone: an account's parcel page keeps it too. */}
        {!afterwards ? <Actions name={name} ping={ping}
          onHave={key && delivered && link.kind === 'lookup' ? () => setForgetting('arrived') : undefined}
          onCalendar={!owner && slot ? addToCalendar : undefined}
          onShare={owner && !frozen ? () => void share() : undefined}
          onRename={present ? undefined : sample ? (next) => setRenamed({ name: next }) : state.onDevice ? (next) => {
            renameParcel(linkId, next);
            trackAction('parcel-rename', 'success');
          } : undefined}
          onNote={notable ? () => setEditingNote(true) : undefined} noted={noted} noteButton={noteButton}
          onArchive={archivable && !state.archived && archiveInRow ? archive : undefined}
          onRestore={archivable && state.archived ? restore : undefined}
          onChangeCarrier={canChooseCarrier ? () => chooseCarrier() : undefined} help={supportHelp} mark={mark}
          compactName={!owner} />
          : <Actions name={name} onChangeCarrier={canChooseCarrier ? () => chooseCarrier() : undefined} help={supportHelp} mark={mark} />}
        <AndroidTestRow />
        {carrierKnown && <Notes view={view} stage={stage} flag={flag} trouble={failing} carrier={displayed} outage={outage}
          onAddHouseNumber={houseNumberAsked ? () => chooseCarrier(parcel.carrier) : undefined}
          onUpdateDetails={detailAsked ? () => chooseCarrier(parcel.carrier) : undefined}
          onMarkDelivered={canMark && !marked ? () => markFrom('parcel-mark-delivered-quiet', true) : undefined} />}
        {waitingAt && <PickupPointCard point={waitingAt} />}
        {notable && <GuestNote linkId={linkId} name={name ?? t('common.parcel')} text={state.note ?? ''}
          editing={editingNote} onEditing={setEditingNote} fallbackFocus={noteButton} />}
        {!beside && teaser}
        {/* One invitation at a time: the passport's, on the day a parcel from abroad arrives, else the account's. */}
        {visitorCanKeep && !teaser && <AccountRow carrier={displayed} onSignIn={signInToKeep} />}
        {!wrapped && <NumberSection view={view} links={links} onVisit={(link) => feedback.visited(link.name)} />}
        <ShipmentFacts parcel={parcel} stage={stage} />
        {carrierKnown && (automatic || moving) && <section className="peekp-journal">
          <TrackingJournal events={wrapped ? collapseGiftRows(parcel.events) : parcel.events} planned={wrapped ? undefined : parcel.plannedEvents}
            written={wrapped ? undefined : parcel.writtenAheadEvents} writtenAheadBy={wrapped || !parcel.writtenAheadBy ? undefined : carrierInfo(parcel.writtenAheadBy, locale).name} planOpen={writtenOnly || !!writtenStep} syncing={checking} fold
            returnHeld={parcel.returnHeld} sentBack={wasSentBack(parcel)} checkingWith={sweeping ? displayed.name : undefined} />
        </section>}
        {!final && !frozen && freshness.kind !== 'live' && <FreshnessLine freshness={freshness} busy={refreshing} onCheck={() => void check()} />}
        <FeedbackQuestion feedback={feedback} />
        {/* The sample ends on the way to a parcel of one's own; any other page on the device's other parcels. */}
        {sample ? !beside && invitation
          : <OtherParcels linkId={linkId} visitor={visitor} over={afterwards} onTrackAnother={onHome} onSignIn={signInToKeep} />}
      </div>
      {beside && <div className="peekp-column">
        {map('tile')}
        {teaser}
        {invitation}
      </div>}
    </div>
    <ForgetFooter promise={frozen ? null : promise} onForget={askToForget} onRemove={frozen ? removeFrozen : offerRemove}
      onArchive={archivable && !state.archived && !archiveInRow ? archive : undefined}
      onRestore={archivable && state.archived && afterwards ? restore : undefined} />

    <ToastRegion>
      {news && <Toast place="top" tone mark={<Icon name="truck" />}>
        <strong>{t('link.updateToast')}</strong> · {localizedScanWording(news, t, locale) || (news.stage === 'returned' && wasSentBack(parcel) ? t('stage.sent_back') : stageLabel(t, news.stage))}
      </Toast>}
      {word?.kind === 'own-link' && <Toast tone mark={<Glyph name="link" />} action={<button type="button" onClick={() => void copyLink()}>{t('detail.copy')}</button>}>
        {t('link.own')}<small>{address.replace(/^https?:\/\//, '')}</small>
      </Toast>}
      {word?.kind === 'copied' && <Toast>{t('link.copied')}</Toast>}
      {word?.kind === 'copy-failed' && <Toast mark={<Glyph name="info" />}>{t('link.shareFailed')}</Toast>}
      {word?.kind === 'remove-failed' && <Toast mark={<Glyph name="info" />}>{t('link.remove.failed')}</Toast>}
      {word?.kind === 'calendar' && <Toast>{t('alerts.calendar.done')}</Toast>}
      {word?.kind === 'calendar-failed' && <Toast mark={<Glyph name="info" />}>{t('alerts.calendar.failed')}</Toast>}
    </ToastRegion>
    {keepSheet && session.signInWith && <KeepSheet linkId={linkId} carrier={displayed} title={name ?? number ?? t('common.parcel')} summary={summary}
      email={keepSheet === 'email'} methods={session.signInWith} onClose={() => setKeepSheet(null)} />}
    {sharing && key && <LinkShareSheet linkId={linkId} ownerKey={key} view={view} name={name} shop={state.shop} onChanged={adopt}
      worksUntil={final ? forgetOn : null} onAccount={visitor ? signInToKeep : undefined} onClose={() => setSharing(false)} />}
    {alerting && <AlertsSheet linkId={linkId} ownerKey={key} name={name} alerts={link.alerts} initialPreset={early ? 'all' : 'important'}
      calendar={calendarWindow} onCalendar={calendarFile}
      onSignIn={session.account === 'visitor' && !sample ? signInFor : undefined} everyParcel={session.account === 'visitor' && !sample}
      onClose={() => setAlerting(false)} />}
    {addingPostcode && requested && key && <PostcodeSheet linkId={linkId} ownerKey={key} request={requested}
      provider={parcel.providerInputNeeded} trackingNumber={parcel.trackingNumber} destination={parcel.destinationCountry}
      onAdded={adopt} onClose={() => { setAddingPostcode(false); setSaidCarrier(null); }} />}
    {forgetting && <ForgetDialog arrived={forgetting === 'arrived' ? { forgetLine } : undefined} onForget={forget} onCancel={() => setForgetting(false)} />}
    {mapOpen && route && <ParcelMapSheet route={route} stage={stage ?? undefined} brand={brand} onClose={() => setMapOpen(false)} />}
    <FeedbackOverlays feedback={feedback} />
  </Shell>;
}
