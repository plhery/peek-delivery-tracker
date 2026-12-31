import { AMAZON_HISTORY_EXPIRED } from '../lib/amazon';
import { useGuidePages } from '../guides/GuidePagesContext';
import { guideHref } from '../guides/guideLookup';
import { EstimatesNote } from './EstimatesNote';
import { AutoCarrierNotice } from './AutoCarrierNotice';
import { SameParcelNotice } from './SameParcelNotice';
import { ShopStoppedNotice } from './ShopStoppedNotice';
import { trackAction } from '../lib/analytics';
import { useCollectByShown } from '../lib/collectByShown';
import { deliveryFacts, useDeliveryFactsShown } from '../lib/deliveryFactsShown';
import { useHouseNumberShown } from '../lib/houseNumberAsk';
import { announcedLong, goneQuiet, notScannedLine } from '../lib/notScanned';
import { useNotScannedShown } from '../lib/notScannedShown';
import { useDigitsAskShown } from '../lib/phoneDigitsAsk';
import { numberLabel, type TrackingNumberRow } from '../lib/trackingRows';
import { useLocalNameShown, useLongWaitShown, useRefusalShown, useReturningShown, useReturnReasonShown } from '../lib/returningShown';
import { usePostcodeRefusedShown } from '../lib/postcodeRefusedShown';
import { returnReason } from '../lib/returnReason';
import { useRoundOverShown } from '../lib/roundOverShown';
import { useWrittenAheadShown } from '../lib/writtenAheadShown';
import { userErrorMessage } from '../lib/userMessages';
import { carrierHasWebsite } from '../lib/carrierWebsite';
import { Fragment, useEffect, useMemo, useState, useRef, type FormEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { carrierTrouble, carrierTroubleWords, linksBesideTrouble } from '../lib/carrierTrouble';
import {
  activeTrackingCarrierId,
  displayedCarrierId,
  carrierInfo,
  carrierClaimingNumber,
  addressForm,
  carrierRequirements,
  carrierTrackingHintKey,
  deliveringCarrierId,
  deliveryLineKey,
  formatTrackingNumber,
  latinName,
  normalizeTrackingNumber,
  parcelTrackingLinks,
  parcelTrackingNumbers,
  scheduledDelivery,
  trackingLinkNote,
  trackingLinksByNumber,
  tracksAutomatically,
  writtenDelivery,
  type ParcelTrackingLink,
} from '../lib/carriers';
import {
  trackingFailureMessage,
  localizedDatePhrase,
  localizedRelativeTime,
  localizedScanAge,
  useI18n,
} from '../i18n';
import { localizedCalendarDate, localizedCalendarDateTime } from '../lib/format';
import { estimateDay, estimateDays, type MessageKey, namelessParcel, numberToCheck, REFUSED_NUMBER, stoppedWaiting } from '../lib/messages';
import { useDateTitle } from '../lib/dateTitle';
import { formatDimensions, formatWeight } from '../lib/units';
import { settleCarrierPick } from '../lib/carrierAsk';
import { useShowPeekAi } from '../lib/peekAi';
import {
  awaitedCarrier,
  localizedParcelCompletionDate,
  ownCarrierRefusedDigits,
  parcelCompletionScan,
  parcelCollectBy,
  parcelDeliveryEstimate,
  parcelPassedEstimate,
  parcelDisplayStatus,
  parcelStatusLabel,
  parcelRoundOver,
  parcelHasCarrierUpdate,
  providerRequestText,
  unfoundForAWeek,
  writtenAheadLine,
  writtenAheadOnly,
  writtenAheadStep,
} from '../lib/parcelStatus';
import { returnShop } from '../lib/shopReturn';
import { currentEvent, goesToPickupPoint, heldReturn, isFinal, lookStage, returnInProgress, returnStart, returnTold, wasSentBack } from '../lib/stages';
import { parcelAttention } from '../lib/parcelPriority';
import { isBackSwipe, type TouchPoint } from '../lib/swipe';
import { useCardDialog } from '../lib/cardDialog';
import { useFocusBack } from '../lib/focusBack';
import { closeMenu } from '../lib/modal';
import { RefreshTimeoutError, type CarrierId, type ParcelCarrierInput, type ParcelWithEvents, type SameParcelAnswer } from '../types';
import { ChangeCarrierSheet } from './ChangeCarrierSheet';
import { DeleteDialog } from './DeleteDialog';
import { TrackingJournal } from './TrackingJournal';
import { CarrierMark } from './CarrierMark';
import { CarrierQuestion } from './CarrierQuestion';
import { ShopBadge, useShopUnder } from './ShopBadge';
import { openShopPage, shopPageReason, shopStageShown } from '../lib/shopPage';
import { useShopShown, useShopStageShown } from '../lib/shopShown';
import { shopPageUrl } from '../lib/shopWaitsApi';
import { carrierBrand } from '../lib/carrierBrand';
import { Icon } from './Icon';
import { ParcelStamp } from './ParcelStamp';
import { parcelTone } from '../lib/parcelDesign';
import { coveredBoth, useCoveredBox } from './coveredBox';
import { HANDOVER_ROOM, ParcelMapSheet, RouteEngraving, SHOP_ROOM, useParcelRoute } from './ParcelMap';
import { ProgressTrack } from './ProgressTrack';
import { PickupPointCard } from './PickupPointCard';
import { PeekAiCard, useParcelPeekAi, usePeekAiDoubt } from './PeekAi';
import { pickupPoint } from '../lib/pickupPoint';
import { parcelRequirements, waitsForPickupPostcode } from '../lib/pickupPostcode';
import { usePickupPostcodeAskShown } from '../lib/pickupPostcodeAsk';
import { scanCarrier } from '../lib/carrierAnswers';
import { askingScan, openDeliveryRequest } from '../lib/deliveryRequest';
import { useDeliveryRequestShown, usePaymentPageShown } from '../lib/deliveryRequestShown';
import { importChargesLine, paymentPage } from '../lib/importCharges';
import type { CardOrigin } from '../lib/cardTransition';
import { useRefreshAnimation } from '../lib/useRefreshAnimation';
import { useFirstResult, useParcelCheck, useSweepInStep } from '../lib/parcelCheck';
import type { ApiAuth } from '../lib/apiClient';
import type { GivenPostcode } from '../lib/postcodeMemory';
import { createAccountFeedback, createAccountShare, demoAccountShare } from '../peek/links';
import { nonTrackingNote, unansweredParcelShape } from '../peek/lookup/reading';
import { FeedbackOverlays, FeedbackQuestion, useParcelFeedback } from '../peek/parcel/Feedback';
import { carrierHelp, NoteCard, quietNote, requestNote } from '../peek/parcel/Details';
import { markable } from '../lib/markedDelivery';
import { missingStep, updateIdentity } from '../peek/parcel/feedbackModel';
import { parcelFeedbackNotes } from '../peek/parcel/feedbackNotes';
import { Glyph } from '../peek/parcel/glyphs';
import { AccountShareSheet } from '../peek/parcel/ShareSheet';
import { capitalized, estimateLine, longWaitLine, returningSince } from '../peek/parcel/summary';
import { returnReasonLine } from '../peek/parcel/returnReasonLine';
import { useDeliveryEmail, useNotificationPreferences } from '../store/notificationPreferences';
import { EmailOffer } from './EmailOffer';
import { noteFilesOf, ParcelNote, type NoteStore } from './note/ParcelNote';
import { noteDraft } from '../lib/noteDraft';
import { hasNote } from '../lib/parcelNote';
import { presetTitleKey } from './NotificationControl';
import { ParcelAlertsSheet } from './ParcelAlertsSheet';

export function ParcelDetail({
  parcel,
  onBack: onDismissed,
  onRename,
  onChangeCarrier,
  onSetNotificationsMuted,
  onSetEmailMuted,
  onRefresh,
  onRestore,
  onArchive,
  onMarkDelivered,
  onDelete,
  onSaveNote,
  onAddNoteFile,
  onRemoveNoteFile,
  onRereadNote,
  onRemoveEmailNote,
  onAnswerSameParcel,
  sameParcel,
  onTrackSuggested,
  onExitDemo,
  openingOrigin,
  usedCarriers,
  postcodes,
  apiAuth,
  accountEmail,
}: {
  parcel: ParcelWithEvents;
  /** The signed-in account, which can share the parcel through a link. Without one, only a build without an API can: its links stay in the browser. */
  apiAuth?: ApiAuth;
  /** The address the account signs in with, where its delivery email goes. */
  accountEmail?: string;
  /** The carriers of the latest parcels, offered first when changing the carrier. */
  usedCarriers?: readonly CarrierId[];
  /** The postcodes given for earlier parcels, newest first, which changing the carrier suggests. */
  postcodes?: readonly GivenPostcode[];
  openingOrigin?: CardOrigin | null;
  onExitDemo?: () => void;
  onBack: () => void;
  onRename: (parcel: ParcelWithEvents, label: string) => Promise<unknown>;
  onChangeCarrier: (
    parcel: ParcelWithEvents,
    input: ParcelCarrierInput,
  ) => Promise<unknown>;
  onSetNotificationsMuted: (
    parcel: ParcelWithEvents,
    muted: boolean,
  ) => Promise<unknown>;
  /** Turns the delivery email off or back on for this parcel; only an account has it. */
  onSetEmailMuted?: (
    parcel: ParcelWithEvents,
    muted: boolean,
  ) => Promise<unknown>;
  /** Resolves true when the check brought new tracking. */
  onRefresh: (parcel: ParcelWithEvents) => Promise<boolean>;
  onRestore: (parcel: ParcelWithEvents) => Promise<unknown>;
  onArchive: (parcel: ParcelWithEvents) => Promise<unknown>;
  /** Marks the parcel as delivered by the reader's word, or takes the mark back. Without it, the page offers neither. */
  onMarkDelivered?: (parcel: ParcelWithEvents, delivered: boolean) => Promise<unknown>;
  onDelete: (parcel: ParcelWithEvents) => Promise<unknown>;
  /** The parcel's private note: its text (null deletes it) and its files. Without these, the page offers no note. */
  onSaveNote?: (parcel: ParcelWithEvents, note: string | null, keepalive?: boolean) => Promise<unknown>;
  onAddNoteFile?: (parcel: ParcelWithEvents, file: Blob, name: string, onProgress: (sent: number) => void, signal: AbortSignal) => Promise<unknown>;
  onRemoveNoteFile?: (parcel: ParcelWithEvents, fileId: string, keepalive: boolean) => Promise<unknown>;
  /** Reads the parcel again, for file addresses that have expired. */
  onRereadNote?: (parcel: ParcelWithEvents) => Promise<unknown>;
  /** Removes what the emails said; with `note`, keeps it as the parcel's note in the same change. */
  onRemoveEmailNote?: (parcel: ParcelWithEvents, note?: string) => Promise<unknown>;
  /** The owner's answer about one parcel under two numbers: Merge or Keep both, or Undo or close a merge. */
  onAnswerSameParcel?: (parcel: ParcelWithEvents, answer: SameParcelAnswer) => Promise<unknown>;
  /** The account's open parcel whose scans match this one's. */
  sameParcel?: ParcelWithEvents;
  /** Adds the number the note suggests for a mistyped one. Without it, the note only names the number. */
  onTrackSuggested?: (parcel: ParcelWithEvents, number: string) => void;
}) {
  const { locale, languageTag, t, use24HourTime, weightUnit } = useI18n();
  const carrier = carrierInfo(activeTrackingCarrierId(parcel), locale);
  const displayedCarrier = carrierInfo(displayedCarrierId(parcel), locale);
  // Handed from one carrier to another, or about to be, the card carries both marks and says who delivers, as its card in the list does.
  const deliveryId = deliveringCarrierId(parcel);
  const delivery = deliveryId ? carrierInfo(deliveryId, locale) : null;
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const deliveryLabel = delivery ? t(deliveryLineKey(parcel, current?.stage), { carrier: delivery.name }) : null;
  const amazonHistoryExpired = carrier.id === 'amazon-shipping' && parcel.syncError === AMAZON_HISTORY_EXPIRED;
  const automaticTracking = tracksAutomatically(carrier.id) && !amazonHistoryExpired;
  // A parcel only the buyer's Amazon account tracks links the guide to finding the number its carrier tracks instead.
  const amazonGuide = useGuidePages() ? guideHref(locale, 'amazon-orders') : null;
  // The carrier's site is down, or it refuses every check: the parcel waits for it, whatever its own last check said.
  const outage = ['delivered', 'returned'].includes(current?.stage ?? '') ? undefined : carrierTrouble(parcel);
  // While the parcel waits, its pickup point gets a card; afterwards it is a plain fact.
  const waitingAt = current?.stage === 'ready_for_pickup' ? pickupPoint(parcel.pickupPoint) : null;
  // A return in progress names the day it started and quotes the words that started it, which say why.
  const returning = returnInProgress(parcel);
  // After a missed delivery or a problem, or while it or customs asks the reader for something, the carrier waits on the
  // reader: the page says so and quotes it.
  const request = openDeliveryRequest(parcel);
  useDeliveryRequestShown(parcel.id, request);
  const carrierWaits = !parcel.archivedAt && !returning
    && (current?.recipientAction || request || current?.stage === 'failed_attempt' || current?.stage === 'exception') ? current : null;
  const quoted = parcel.archivedAt ? null : returning ? returnStart(parcel) : (request && askingScan(parcel, request)) ?? carrierWaits;
  const carrierSays = quoted?.description.trim();
  // A carrier known: without one, Peek is still finding who has the parcel, as its status says. A label waiting for its
  // handover has not gone quiet on the way, as its stage note says, until three weeks have passed.
  const stalled = !parcel.archivedAt && displayedCarrier.id !== 'unknown' && parcelAttention(parcel) === 'stalled' && goneQuiet(parcel);
  // The reader may say the parcel arrived when its carrier never did (markedDelivery.ts), from the ••• menu, the quiet note
  // and Pip's "It has arrived".
  const canMark = !!onMarkDelivered && markable(parcel);
  const [marking, setMarking] = useState(false);
  const quiet = stalled ? quietNote(parcel, displayedCarrier, t, locale, canMark && !parcel.markedDeliveredAt
    ? { label: t('link.quietHaveIt'), busy: marking, run: () => void markDelivered(true, 'parcel-mark-delivered-quiet') } : undefined) : null;
  const quietMark = !!quiet?.action;
  useEffect(() => { if (quietMark) trackAction('parcel-mark-delivered-quiet-shown'); }, [quietMark, parcel.id]);
  // The ••• menu's way to the carrier's support: its help page, as the quiet note links it, and none without one.
  const help = displayedCarrier.id === 'unknown' ? null : carrierHelp(parcel, displayedCarrier, locale);
  const pickupFact = waitingAt ? undefined : parcel.pickupPoint?.trim();
  // A label a day old or more: the sender still has the parcel, and the carrier can tell nothing until they hand it over,
  // or at a carrier that gets its parcels after a flight, it was announced there from the first day (`notScannedLine`);
  // unless the carrier wrote the rest of its timeline ahead, whose line in the history says the rest are predictions.
  // A delivery its carrier writes on a schedule, or wrote in advance and its site now shows: those are estimates, and the
  // seller or the carrier is who to ask. A return the carrier still scans on its way back stays returned, and Peek keeps
  // following it. One in progress sends the reader to the sender. A carrier that wrote its route
  // ahead, past the scans or with nothing confirmed past the order's registration: a line says it posts a schedule. The
  // note then says only who to ask, once that route holds the delivery.
  const writtenOnly = writtenAheadOnly(parcel);
  const writtenStep = writtenAheadStep(parcel);
  useWrittenAheadShown(parcel.id, writtenStep ? 'step' : writtenOnly ? 'timeline' : null);
  const unscanned = parcel.archivedAt ? null : notScannedLine(parcel);
  const waiting = unscanned?.reason === 'sender' || unscanned?.reason === 'flight' ? unscanned : null;
  const stageNote = returning ? (parcel.archivedAt || returnShop(parcel) !== null ? null : t('link.returning', { carrier: scanCarrier(returnTold(parcel), displayedCarrier, locale).name }))
    : writtenOnly || writtenStep ? (writtenDelivery(parcel, current?.stage) ? <EstimatesNote carrier={parcel.writtenAheadBy!} askOnly /> : null)
    : !parcel.archivedAt && writtenDelivery(parcel, current?.stage)
    ? <EstimatesNote carrier={parcel.writtenAheadBy!} />
    : waiting ? t(waiting.key, { carrier: displayedCarrier.name })
    : scheduledDelivery(parcel, current?.stage) ? <EstimatesNote carrier={displayedCarrier.id} />
      : !parcel.archivedAt && heldReturn(parcel, current?.stage) ? t('parcel.returnUnderWay', { carrier: scanCarrier(returnTold(parcel), displayedCarrier, locale).name }) : null;
  useNotScannedShown(parcel.id, waiting?.reason ?? null);
  useNotScannedShown(parcel.id, quiet && announcedLong(parcel) ? 'seller' : null);
  const { placed, route } = useParcelRoute(parcel, languageTag);
  const [mapOpen, setMapOpen] = useState(false);
  // Recognition found the carrier, but it needs the postcode before it can track. Or the parcel's own carrier
  // needs it to find the parcel, which other sources track meanwhile; with nothing tracking it, the error asks.
  const ownCarrierAsks = parcel.inputNeeded?.carrier === parcel.carrier;
  const inputNeeded = parcel.inputNeeded?.field === 'dpdPostcode'
    && (!ownCarrierAsks || (!parcel.dpdPostcode && parcel.syncError !== 'carrier:input_required'))
    && !parcel.archivedAt && !['delivered', 'returned'].includes(current?.stage ?? '') ? parcel.inputNeeded : undefined;
  // Or nobody has answered for the number yet: its owner may say who delivers it, and that carrier is asked at once.
  const question = !inputNeeded && !parcel.providerInputNeeded && parcel.carrier === 'unknown' && !parcel.archivedAt
    && !parcelHasCarrierUpdate(parcel) ? parcel.carrierQuestion : undefined;
  // Without the question, a number whose shape points to a carrier that cannot be asked without the postcode, or shows
  // it only with the last 4 digits of a phone (J&T China's JT numbers), asks for that.
  const inputSuggested = !inputNeeded && !question && ['dpdPostcode', 'phoneDigits'].includes(parcel.inputSuggested?.field ?? '')
    && parcel.carrier === 'unknown' && !parcel.archivedAt && !current ? parcel.inputSuggested : undefined;
  const inputPrompt = inputNeeded ?? inputSuggested;
  // Or its carrier shows more with the delivery postcode it was saved without. An account's own postcode is given at
  // the next check (docs/ROUTING.md), so this asks those who gave none, once the parcel has been checked, and not about a
  // number the carrier refuses. DHL names with it the place where the parcel waits, and nothing before: the server says
  // when it can ask DHL for that.
  const postcodeNamesPickup = waitsForPickupPostcode(parcel);
  const postcodeShowsMore = !inputPrompt && !parcel.dpdPostcode && !parcel.archivedAt && Boolean(parcel.lastSyncedAt)
    && parcel.syncError !== REFUSED_NUMBER && !['delivered', 'returned'].includes(current?.stage ?? '')
    && (postcodeNamesPickup || carrierRequirements(parcel.carrier, parcel.trackingNumber).some(({ field, showsMore }) => field === 'dpdPostcode' && showsMore));
  usePickupPostcodeAskShown(parcel.id, postcodeShowsMore && postcodeNamesPickup);
  // Or its carrier shows its own scans only with the phone digits it was saved without (J&T Express Mexico and China),
  // unless the sync error already asks for them, or says that the carrier refuses the number itself.
  const phoneDigitsShowsMore = !inputPrompt && !postcodeShowsMore && !parcel.phoneDigits && !parcel.archivedAt
    && Boolean(parcel.lastSyncedAt) && parcel.syncError !== 'carrier:input_required' && parcel.syncError !== REFUSED_NUMBER && !['delivered', 'returned'].includes(current?.stage ?? '')
    && carrierRequirements(parcel.carrier, parcel.trackingNumber).some(({ field }) => field === 'phoneDigits');
  useDigitsAskShown('more', parcel.id, phoneDigitsShowsMore);
  // What the buttons under these asks say, which the sheet they open is called.
  const promptAsks = inputPrompt?.field === 'phoneDigits' ? 'detail.phoneDigitsAction' : 'detail.inputNeededAction';
  const showsMoreAsks = postcodeShowsMore ? 'detail.inputNeededAction' : 'detail.phoneDigitsAction';
  const providerAsks = parcel.providerInputNeeded?.refusedPostcode ? 'detail.editPostcode' : 'detail.inputNeededAction';
  // Or its carrier shows it only with the house number of the delivery address, which the parcel's link lacks (trans-o-flex).
  const houseNumberAsked = !parcel.archivedAt && Boolean(parcel.lastSyncedAt) && !['delivered', 'returned'].includes(current?.stage ?? '')
    && addressForm(parcel.carrier, parcel.trackingNumber, parcel.trackingUrl ?? undefined, {})?.given === false;
  useHouseNumberShown(houseNumberAsked, 'page');
  usePostcodeRefusedShown(parcel.id, parcel.postcodeRefused === true && !!parcel.dpdPostcode);
  // Or its carrier refused the phone digits it was given.
  const digitsRefused = ownCarrierRefusedDigits(parcel) && !parcel.archivedAt && !['delivered', 'returned'].includes(current?.stage ?? '');
  useDigitsAskShown('refused', parcel.id, digitsRefused);
  // Or a number no carrier answered for that looks like a shop's order number or a shipping container's, or is shorter
  // than tracking numbers are: its owner is told where the tracking number is, and may choose the carrier. So is one filed
  // under the shop its order number is from. Only the "Tracking added" event every saved parcel starts with is no answer.
  const shape = !inputPrompt && !question && !parcel.likelyCarrier && !parcel.providerInputNeeded && !parcel.archivedAt
    && !parcelHasCarrierUpdate(parcel) && !numberToCheck(parcel.syncError)
    ? unansweredParcelShape(normalizeTrackingNumber(parcel.trackingNumber), parcel.carrier, Boolean(parcel.lastSyncedAt)) : null;
  // A shop's order number's note, a Shein package number's and an order reference's are counted once as they show for
  // the parcel, by shop, never with the number.
  const hint = shape?.kind === 'sheinPackage' ? 'parcel-shein-package-hint'
    : shape?.kind === 'orderReference' ? 'parcel-order-reference-hint'
      : shape?.kind === 'order' ? `parcel-order-hint-${shape.shop}` : null;
  useEffect(() => {
    if (hint) trackAction(hint);
  }, [hint, parcel.id]);
  // A number the parcel's carrier refuses, whose shape and check digit name one other carrier: the warning names it.
  const claimingCarrier = parcel.syncError === REFUSED_NUMBER ? carrierClaimingNumber(parcel.trackingNumber, parcel.carrier) : null;
  // A carrier that could not be reached for a parcel with no scans yet: Peek keeps trying.
  const awaited = awaitedCarrier(parcel);
  const status = parcelDisplayStatus(parcel);
  const statusLabel = parcelStatusLabel(parcel, t, locale, languageTag);
  const firstResult = useFirstResult(status.syncing, statusLabel);
  // While the first check of a number without a carrier runs, the page says that nothing is found yet, as the lookup page
  // does, unless a note says more: what the number looks like, what a carrier asks for, or the one above the question.
  const notFoundYet = status.syncing && !parcel.lastSyncedAt && parcel.carrier === 'unknown' && !parcel.archivedAt
    && !inputPrompt && !shape && question?.kind !== 'none' && !unfoundForAWeek(parcel);
  const roundOver = parcelRoundOver(parcel);
  useRoundOverShown(parcel.id, roundOver);
  const completionDate = localizedParcelCompletionDate(parcel, languageTag, t);
  const estimate = parcelDeliveryEstimate(parcel);
  const collectBy = parcelCollectBy(parcel, t, languageTag);
  useCollectByShown(parcel.id, collectBy !== null);
  const longWait = longWaitLine(parcel, { t, languageTag });
  useLongWaitShown(parcel.id, longWait !== null);
  useReturningShown(parcel);
  useRefusalShown(parcel.id, outage?.refused === true);
  const reason = returnReason(parcel);
  useReturnReasonShown(parcel.id, reason !== null);
  useLocalNameShown(parcel.id, !!latinName(displayedCarrier.id, locale));
  const backSince = returning ? returningSince(parcel, { t, languageTag }) : null;
  // Peek AI's doubt on the carrier's date: a "?" after it here, and its card under this one says how often.
  const doubt = usePeekAiDoubt(parcel.id, useParcelPeekAi(parcel), !completionDate && !!estimate);
  // An estimate whose day passed in the last week still says when the parcel was due, muted, on this page alone.
  // Not beside a delivery round that is over, which says the day and that no delivery was recorded.
  const passedDay = completionDate || roundOver ? null : parcelPassedEstimate(parcel);
  // Each date in full on hovering it, on a desktop.
  const dateTitle = useDateTitle();
  const estimatedDays = estimate ? estimateDays(parcel.expectedDeliveryFrom, estimate) : null;
  const arrivalTitle = completionDate ? dateTitle(parcelCompletionScan(parcel))
    : dateTitle(estimatedDays && { date: estimatedDays.first, until: estimatedDays.last });
  const { numbers: trackingNumbers, loose: looseLinks } = trackingLinksByNumber(parcelTrackingNumbers(parcel), linksBesideTrouble(parcelTrackingLinks(parcel, locale), outage));
  // Each carrier names its own number once there are several; the one the carrier tracks the parcel by says so.
  // A number merged in as the same parcel is the other number.
  const severalNumbers = trackingNumbers.filter((entry) => !entry.tracksAs && !entry.merged).length > 1;
  const labelOf = (entry: TrackingNumberRow) => numberLabel(entry, severalNumbers, t, locale);
  // When the carrier last answered: a check no source answered is no news of the parcel.
  const checkedAt = parcel.checkedAt ?? parcel.lastSyncedAt;
  const lastChecked = checkedAt
    ? localizedRelativeTime(checkedAt, t, languageTag)
    : null;
  const lastUpdate = current && current.stage !== 'pending'
    ? localizedScanAge(current, t, languageTag)
    : null;
  const swipeStart = useRef<TouchPoint | null>(null);
  const backdropPress = useRef(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const titleButton = useFocusBack<HTMLButtonElement>(editingTitle);
  const [editingCarrier, setEditingCarrier] = useState(false);
  // The carrier sheet opens on a recognized carrier when the prompt below asks for its input.
  const [carrierSheetInitial, setCarrierSheetInitial] = useState<CarrierId>();
  // What the button that opened it says, where it asks for a detail rather than another carrier.
  const [carrierSheetAsked, setCarrierSheetAsked] = useState<MessageKey>();
  const [title, setTitle] = useState(parcel.label);
  // The name the field holds unchanged: the one it opened with, then the one it saved. After a save that failed, null:
  // it may have been written, its answer alone lost.
  const [keptTitle, setKeptTitle] = useState<string | null>(parcel.label);
  const titleField = useRef<HTMLInputElement>(null);
  const [savingTitle, setSavingTitle] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const { icon: refreshIcon, busy: refreshAnimating, run: animateRefresh } = useRefreshAnimation();
  const [checkError, setCheckError] = useState<string | null>(null);
  const [checkNotice, setCheckNotice] = useState<string | null>(null);
  /** The check before the one a refresh stopped waiting for, or '' for none: its notice stands until that one ends. */
  const [stillAfter, setStillAfter] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [notificationsAnimated, setNotificationsAnimated] = useState(false);
  const [notificationError, setNotificationError] = useState<string | null>(null);
  const [switchingCarrier, setSwitchingCarrier] = useState(false);
  const delivered = current?.stage === 'delivered';
  const { receivedBy, deliveryAddress } = deliveryFacts(parcel, delivered, t);
  useDeliveryFactsShown(parcel.id, { receivedBy: Boolean(receivedBy), deliveryAddress: Boolean(deliveryAddress) });
  const importCharges = importChargesLine(parcel.importCharges, delivered, t, languageTag);
  const payment = importCharges && !parcel.archivedAt && !(current && isFinal(current.stage)) ? paymentPage(parcel.importCharges) : null;
  usePaymentPageShown(parcel.id, !!payment);
  // While the account's delivery email is on, a parcel still on its way has two alerts: the bell opens them. A held
  // return is still on its way back, and keeps both, as the server keeps sending them.
  const preferences = useNotificationPreferences(apiAuth);
  const deliveryEmail = useDeliveryEmail(apiAuth, accountEmail);
  const twoAlerts = deliveryEmail?.choice === true && !!onSetEmailMuted && !delivered
    && (current?.stage !== 'returned' || heldReturn(parcel, current.stage));
  const [alertsOpen, setAlertsOpen] = useState(false);
  const shareClient = useMemo(() => apiAuth ? createAccountShare(apiAuth) : demoAccountShare, [apiAuth]);
  const canShare = !!shareClient && !parcel.archivedAt;
  const [sharing, setSharing] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const [noteBusy, setNoteBusy] = useState(false);
  const actionsSummary = useRef<HTMLElement>(null);
  const noteStore = useMemo<NoteStore | null>(() => onSaveNote && onAddNoteFile && onRemoveNoteFile ? {
    saveText: async (text, keepalive) => { await onSaveNote(parcel, text, keepalive); },
    addFile: async (file, onProgress, signal) => { await onAddNoteFile(parcel, file.blob, file.name, onProgress, signal); },
    removeFile: async (id, keepalive) => { await onRemoveNoteFile(parcel, id, keepalive); },
    ...(onRereadNote ? { reread: async () => { await onRereadNote(parcel); } } : {}),
    ...(onRemoveEmailNote ? { removeEmailNote: async (note) => { await onRemoveEmailNote(parcel, note); } } : {}),
  } : null, [parcel, onSaveNote, onAddNoteFile, onRemoveNoteFile, onRereadNote, onRemoveEmailNote]);
  const noteFiles = useMemo(() => noteFilesOf(parcel.files), [parcel.files]);
  const reader = apiAuth?.userId;
  const unsavedNote = useMemo(() => reader ? noteDraft(reader, parcel.id) : undefined, [reader, parcel.id]);
  // An email added the parcel from a code no carrier has confirmed yet: the note's card says so, counted once as it
  // shows for the parcel, and again as its reader archives, restores or deletes it from here.
  const toVerify = Boolean(parcel.toVerify && noteStore);
  useEffect(() => { if (toVerify) trackAction('parcel-to-verify-shown'); }, [toVerify, parcel.id]);
  // The reader is asked whether the page is right: not about a parcel no carrier was found for, not about an
  // archived parcel, not before a first check, and not in the demo, whose parcels are stories.
  const feedbackNotes = useMemo(() => parcelFeedbackNotes(parcel.id), [parcel.id]);
  const sendFeedback = useMemo(() => apiAuth ? createAccountFeedback(apiAuth) : null, [apiAuth]);
  const moving = parcelHasCarrierUpdate(parcel);
  // Whether the carrier the reader named for it turned out to have it, counted once its scans are here.
  const answeredBy = moving ? parcel.carrier : null;
  useEffect(() => { if (answeredBy && answeredBy !== 'unknown') settleCarrierPick(parcel.id, answeredBy); }, [answeredBy, parcel.id]);
  const showPeekAi = useShowPeekAi();
  // Re-checked on opening: the stage and date shimmer, the history holds a place for the news, the page says so from
  // 10 s, and Pip asks once the check has answered (parcelCheck.ts).
  const rechecking = useParcelCheck(parcel);
  const sweeping = rechecking === 'checking' || rechecking === 'slow';
  const sweep = sweeping ? ' check-sweep' : '';
  const feedback = useParcelFeedback({
    kind: !sendFeedback || parcel.archivedAt || !parcel.lastSyncedAt || sweeping ? null
      : (parcel.carrier !== 'unknown' && automaticTracking) || moving ? 'found' : null,
    update: updateIdentity(parcel),
    scanned: moving,
    estimated: !!parcel.expectedDelivery || (showPeekAi && !!parcel.peekAi),
    // A parcel its reader marked as delivered is in their hands.
    missing: parcel.markedDeliveredAt ? undefined : missingStep(parcel, current?.stage, displayedCarrier, locale),
    carrier: displayedCarrier.name,
    busy: sharing || alertsOpen || editingCarrier || confirmingDelete || mapOpen || noteBusy,
    // The ••• menu's way to the carrier's support, which the quiet note on a stalled parcel links already.
    contact: help && { carrier: help.name, href: help.href },
    helpShown: !!quiet?.link,
    notes: feedbackNotes,
    send: async (answer) => { await sendFeedback?.(parcel.id, answer); },
    delivery: canMark ? { marked: !!parcel.markedDeliveredAt, set: (delivered) => saveMark(delivered) } : undefined,
  });
  const actionsMenu = useRef<HTMLDetailsElement>(null);
  const header = useRef<HTMLElement>(null);
  const hero = useRef<HTMLElement>(null);
  // The second mark, and the shop's badge under the marks, stand over the map, which keeps clear of them.
  const [deliveryMark, deliveryMarkBox] = useCoveredBox<HTMLSpanElement>(hero, placed && !!deliveryLabel);
  const shop = parcel.fromShop ?? null;
  useShopShown('shop-badge-page-shown', parcel.id, shop);
  // The shop's order page Peek keeps for the parcel, which the ••• menu opens, and the shop's word for where it stands.
  const shopPage = parcel.shopPage && apiAuth ? apiAuth : null;
  const shopSays = shopStageShown(parcel.shopStage, current?.stage);
  useShopStageShown(parcel.id, !!shopSays, shop);
  const [shopMark, shopMarkBox] = useCoveredBox<HTMLSpanElement>(hero, placed && !!shop);
  // The pill stands beside the carrier where it has room, and only under it does it add a line to the card.
  const marks = useRef<HTMLSpanElement>(null);
  const shopUnder = useShopUnder(marks, !!shop);
  const shopRow = !!shop && shopUnder;
  // The page opens out of its card and goes back into it: the hero is the card's counterpart.
  // The page itself takes the focus: a back button focused on a cold start, as from a notification, would wear its focus ring.
  const [dialog, onBack] = useCardDialog<HTMLDivElement>(onDismissed, undefined, {
    origin: openingOrigin,
    findCard: () => document.querySelector<HTMLElement>(`.parcel-card-swipe[data-parcel-id="${CSS.escape(parcel.id)}"] .parcel-card`),
    anchor: () => hero.current,
    header: () => header.current,
    canPull: () => !editingCarrier && !confirmingDelete && !noteBusy,
  });
  useSweepInStep(dialog, sweeping);

  function openMap() {
    if (!route) return;
    trackAction('parcel-map-open');
    setMapOpen(true);
  }

  function beginTitleEdit() {
    setTitle(parcel.label);
    setKeptTitle((kept) => kept === null ? null : parcel.label);
    setTitleError(null);
    setEditingTitle(true);
  }

  function cancelTitleEdit() {
    setEditingTitle(false);
    setTitleError(null);
  }

  async function handleTitleSubmit(event: FormEvent) {
    event.preventDefault();
    if (savingTitle) return;
    const nextTitle = title.trim();
    // As the field opened with it: a name another window or device gave meanwhile stays.
    if (keptTitle !== null && (nextTitle === parcel.label || nextTitle === keptTitle)) {
      cancelTitleEdit();
      return;
    }
    setSavingTitle(true);
    setTitleError(null);
    try {
      await onRename(parcel, nextTitle);
      // What was typed while it was saved is not saved yet: the field stays with it.
      setKeptTitle(nextTitle);
      if (!titleField.current || titleField.current.value === title) setEditingTitle(false);
    } catch (error) {
      setKeptTitle(null);
      setTitleError(userErrorMessage(error, t, 'detail.renameFailed'));
    } finally {
      setSavingTitle(false);
    }
  }

  async function checkNow() {
    if (checking) return;
    setChecking(true);
    setCheckError(null);
    setStillAfter(null);
    setCheckNotice(t('app.refreshing'));
    try {
      setCheckNotice(t(await onRefresh(parcel) ? 'app.refreshComplete' : 'app.refreshUnchanged'));
    } catch (error) {
      const stillChecking = error instanceof RefreshTimeoutError;
      setCheckNotice(stillChecking ? t('app.refreshTimeout') : null);
      if (stillChecking) setStillAfter(parcel.lastSyncedAt ?? '');
      if (!stillChecking) setCheckError(userErrorMessage(error, t, 'detail.checkFailed'));
    } finally {
      setChecking(false);
    }
  }

  // One tap moves the parcel to the carrier its number names; one that needs the postcode opens the sheet on it.
  /** The carrier the reader says delivers it. It rejects with the words to show. */
  async function askCarrier(id: CarrierId) {
    try {
      await onChangeCarrier(parcel, { carrier: id });
    } catch (error) {
      throw new Error(userErrorMessage(error, t, 'detail.changeCarrierFailed'));
    }
  }

  function addDetail(asked: MessageKey, carrier?: CarrierId) {
    setCarrierSheetInitial(carrier);
    setCarrierSheetAsked(asked);
    setEditingCarrier(true);
  }

  async function switchCarrier(id: CarrierId) {
    if (carrierRequirements(id, parcel.trackingNumber).length > 0) {
      setCarrierSheetInitial(id);
      setEditingCarrier(true);
      return;
    }
    if (switchingCarrier) return;
    setSwitchingCarrier(true);
    setCheckError(null);
    try {
      await onChangeCarrier(parcel, { carrier: id });
    } catch (error) {
      setCheckError(userErrorMessage(error, t, 'detail.changeCarrierFailed'));
    } finally {
      setSwitchingCarrier(false);
    }
  }

  async function restoreNow() {
    if (restoring) return;
    setRestoring(true);
    setCheckError(null);
    try {
      await onRestore(parcel);
      if (toVerify) trackAction('parcel-to-verify-acted');
    } catch (error) {
      setCheckError(userErrorMessage(error, t, 'detail.restoreFailed'));
      setRestoring(false);
    }
  }

  async function archiveNow() {
    if (archiving) return;
    setArchiving(true);
    setCheckError(null);
    try {
      await onArchive(parcel);
      if (toVerify) trackAction('parcel-to-verify-acted');
    } catch (error) {
      setCheckError(userErrorMessage(error, t, 'detail.archiveFailed'));
      setArchiving(false);
    }
  }

  /** Saves the reader's mark of delivery, or takes it back; resolves false when that failed, which the page then says. */
  async function saveMark(delivered: boolean): Promise<boolean> {
    if (!onMarkDelivered) return false;
    setMarking(true);
    setCheckError(null);
    try {
      await onMarkDelivered(parcel, delivered);
      return true;
    } catch (error) {
      setCheckError(userErrorMessage(error, t, 'parcel.markFailed'));
      return false;
    } finally {
      setMarking(false);
    }
  }

  async function markDelivered(delivered: boolean, action: 'parcel-mark-delivered-menu' | 'parcel-mark-delivered-quiet' | 'parcel-mark-delivered-undo') {
    if (marking) return;
    trackAction(action, await saveMark(delivered) ? 'success' : 'error');
  }

  async function deleteNow() {
    if (deleting) return;
    setDeleting(true);
    setCheckError(null);
    try {
      await onDelete(parcel);
      if (toVerify) trackAction('parcel-to-verify-acted');
    } catch (error) {
      setCheckError(userErrorMessage(error, t, 'detail.deleteFailed'));
      setDeleting(false);
    }
  }

  async function copyTrackingNumber(number: string, numberCarrier: CarrierId) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(numberCarrier === 'postlogistics'
        ? formatTrackingNumber(number, numberCarrier) : number);
      trackAction('parcel-copy-tracking', 'success');
      setCopiedNumber(number);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  }

  async function toggleNotifications() {
    if (savingNotifications) return;
    setSavingNotifications(true);
    setNotificationError(null);
    try {
      await onSetNotificationsMuted(parcel, !parcel.notificationsMuted);
      setNotificationsAnimated(true);
    } catch (error) {
      setNotificationError(
        userErrorMessage(error, t, 'detail.notificationFailed'),
      );
    } finally {
      setSavingNotifications(false);
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // A finger carries the page off itself, from anywhere on it; this is the edge swipe of other pointers.
    if (event.isPrimary === false || event.pointerType === 'touch') {
      swipeStart.current = null;
      return;
    }
    const detailBounds = event.currentTarget.getBoundingClientRect();
    swipeStart.current = {
      x: event.clientX - detailBounds.left,
      y: event.clientY,
    };
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (confirmingDelete) return;
    const detailBounds = event.currentTarget.getBoundingClientRect();
    if (start && isBackSwipe(start, {
      x: event.clientX - detailBounds.left,
      y: event.clientY,
    })) {
      onBack();
    }
  }

  /** The carriers' own pages, each with what it is to this parcel where that needs saying (`trackingLinkNote`). */
  const carrierLinks = (links: readonly ParcelTrackingLink[], own: boolean) => links.length > 0 && (
    <div className="detail__carrier-links">
      {links.map((link) => {
        const note = trackingLinkNote(link, parcel, own);
        const role = note && t(note);
        const website = t('detail.carrierWebsite', { carrier: link.name });
        return <a
          key={`${link.role}:${link.url}`}
          className={`detail__carrier-link detail__carrier-link--${link.role}`}
          aria-label={role ? `${website} — ${role}` : undefined}
          href={link.url} onClick={() => { trackAction('parcel-carrier-link'); feedback.visited(link.name); }}
          target="_blank" rel="noopener noreferrer"
        >
          <span>{website}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12" /></svg>
          {role && <small>{role}</small>}
        </a>;
      })}
    </div>
  );

  return createPortal(
    <div
      className="sheet-backdrop detail-backdrop"
      onPointerDown={(event) => {
        backdropPress.current = event.target === event.currentTarget && event.button === 0 && event.isPrimary !== false;
      }}
      onPointerUp={(event) => {
        if (event.target !== event.currentTarget) backdropPress.current = false;
      }}
      onPointerCancel={() => { backdropPress.current = false; }}
      onClick={(event) => {
        const outside = backdropPress.current && event.target === event.currentTarget;
        backdropPress.current = false;
        if (outside && !editingCarrier && !confirmingDelete && !noteBusy && !dialog.current?.hasAttribute('inert')) onBack();
      }}
    >
    <div
      ref={dialog}
      style={carrierBrand(displayedCarrier).style}
      className={`detail detail--postcard tone-${parcelTone(lookStage(parcel))}${openingOrigin ? ' detail--from-card' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={parcel.label || t('common.parcel')}
      tabIndex={-1}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { swipeStart.current = null; }}
    >
      <header ref={header} className="detail__header">
        <button type="button" className="detail__back" onClick={onBack}>
          <svg aria-hidden="true" viewBox="0 0 20 20"><path d="m13 4-6 6 6 6" /></svg>
          {t('detail.back')}
        </button>
        <span>{t('detail.label')}</span>
        <details className="detail__actions-menu" data-menu ref={actionsMenu} onToggle={(event) => {
          // Counted each time the menu opens offering the mark.
          if (event.currentTarget.open && canMark && !parcel.markedDeliveredAt) trackAction('parcel-mark-delivered-menu-shown');
          if (event.currentTarget.open && shopPage) trackAction('shop-page-shown', undefined, 'parcel', shopPageReason(shop));
        }}>
          <summary ref={actionsSummary} aria-label={t('detail.parcelActions')}>
            <span aria-hidden="true">•••</span>
          </summary>
          <div>
            <button type="button" onClick={() => {
              closeMenu(actionsMenu.current);
              beginTitleEdit();
            }}>{t('detail.editTitle')}</button>
            {noteStore && <button type="button" onClick={() => {
              closeMenu(actionsMenu.current);
              setEditingNote(true);
            }}>{t(hasNote(parcel) ? 'note.edit' : 'note.add')}</button>}
            {canShare && <button type="button" onClick={() => {
              closeMenu(actionsMenu.current);
              setSharing(true);
            }}>{t('link.share')}</button>}
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                closeMenu(actionsMenu.current);
                setEditingCarrier(true);
              }}
            >
              {t('detail.changeCarrier')}
            </button>
            {help && <a href={help.href} target="_blank" rel="noopener noreferrer" onClick={() => {
              closeMenu(actionsMenu.current);
              trackAction('parcel-carrier-help');
            }}>{t('detail.contactCarrier', { carrier: help.name })}</a>}
            {shopPage && <button type="button" onClick={() => {
              closeMenu(actionsMenu.current);
              setCheckError(null);
              void openShopPage(() => shopPageUrl({ packageId: parcel.id }, shopPage), 'parcel', shop)
                .catch(() => setCheckError(t('shopPage.failed')));
            }}>{shop ? t('shopPage.open', { shop: shop.name }) : t('shopPage.openPlain')}</button>}
            {/* The question its reader answered waits for the next update: here it can be opened again. */}
            {feedback.held && <button type="button" onClick={() => {
              closeMenu(actionsMenu.current);
              feedback.reopen();
            }}>{t('feedback.report')}</button>}
            {canMark && <button type="button" disabled={marking || deleting} onClick={() => {
              closeMenu(actionsMenu.current);
              void (parcel.markedDeliveredAt ? markDelivered(false, 'parcel-mark-delivered-undo') : markDelivered(true, 'parcel-mark-delivered-menu'));
            }}>{t(parcel.markedDeliveredAt ? 'parcel.unmarkDelivered' : 'parcel.markDelivered')}</button>}
            {!parcel.archivedAt && (
              <button
                type="button"
                disabled={archiving || deleting}
                onClick={() => {
                  closeMenu(actionsMenu.current);
                  void archiveNow();
                }}
              >
                {archiving ? t('detail.archiving') : t('detail.archive')}
              </button>
            )}
            {!parcel.archivedAt && (
              <button
                type="button"
                className="detail__actions-menu-danger"
                disabled={archiving || deleting}
                onClick={() => {
                  closeMenu(actionsMenu.current);
                  setCheckError(null);
                  setConfirmingDelete(true);
                }}
              >
                {t('detail.delete')}
              </button>
            )}
          </div>
        </details>
      </header>

      {onExitDemo && <div className="demo-banner demo-banner--detail"><span>{t('app.demo')}</span><button type="button" onClick={onExitDemo}>{t('native.exitDemo')}<Icon name="close" /></button></div>}
      <section ref={hero} className={`detail__hero${placed ? ' detail__hero--map' : ''}${deliveryLabel || shopRow ? ' detail__hero--stacked' : ''}${deliveryLabel && shopRow ? ' detail__hero--stacked-twice' : ''}`}>
        {placed && <RouteEngraving route={route} stage={current?.stage} onOpen={openMap} covered={coveredBoth(deliveryMarkBox, shopMarkBox)}
          room={(deliveryLabel || shopRow ? HANDOVER_ROOM : 0) + (deliveryLabel && shopRow ? SHOP_ROOM : 0)} />}
        <div className="detail__hero-meta">
          <span ref={marks} className={`detail__marks${shop && !shopRow ? ' detail__marks--beside' : ''}`}>
          <button
            type="button"
            className="detail__carrier detail__carrier--editable"
            onClick={() => setEditingCarrier(true)}
            aria-label={[t('detail.changeCarrierFrom', { carrier: displayedCarrier.name }), deliveryLabel].filter(Boolean).join('. ')}
          >
            <CarrierMark carrier={displayedCarrier} />
            {delivery && <span ref={deliveryMark} className="detail__delivery-mark" style={carrierBrand(delivery).style}><CarrierMark carrier={delivery} /></span>}
          </button>
          <ShopBadge ref={shopMark} shop={shop} className="detail__shop" />
          </span>
          <span className="detail__hero-actions">
          {placed && <button type="button" className="detail__map-button" disabled={!route} onClick={openMap} aria-label={t('map.open')}>
            <Icon name="globe" />
          </button>}
          {canShare && <button type="button" className="detail__share-button" onClick={() => setSharing(true)} aria-label={t('link.shareAria')}>
            <Icon name="share" />
          </button>}
          <button type="button" className="detail__notification" disabled={savingNotifications}
            data-animated={notificationsAnimated || undefined}
            {...(twoAlerts ? {
              // The bell reads as off only when both alerts are off for this parcel.
              'aria-label': t('email.parcel.open'), 'aria-haspopup': 'dialog',
              'data-muted': (parcel.notificationsMuted && parcel.emailMuted) || undefined,
              onClick: () => setAlertsOpen(true),
            } : {
              'aria-label': parcel.notificationsMuted ? t('detail.unmute') : t('detail.mute'),
              'aria-pressed': !!parcel.notificationsMuted, onClick: () => void toggleNotifications(),
            })}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <g className="parcel-bell__body">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path className="parcel-bell__clapper" d="M10 21h4" />
              </g>
              <path className="parcel-bell__slash" pathLength="1" d="m3 3 18 18" />
              <g className="parcel-bell__waves"><path d="M1 6a10 10 0 0 0 0 8M23 6a10 10 0 0 1 0 8" /></g>
            </svg>
          </button>
          </span>
        </div>
        <AutoCarrierNotice parcel={parcel} className="detail__sender" />
        <SameParcelNotice parcel={parcel} suggested={sameParcel}
          onAnswer={onAnswerSameParcel ? (answer) => onAnswerSameParcel(parcel, answer) : undefined} />
        {parcel.providerInputNeeded && !parcel.archivedAt && <div className="detail__input-needed" role="status">
          <p>{providerRequestText(parcel.providerInputNeeded, t)}</p>
          <button type="button" className="text-button" onClick={() => addDetail(providerAsks, parcel.carrier)}>{t(providerAsks)}</button>
        </div>}
        {inputPrompt && (
          <div className="detail__input-needed" role="status">
            <p>{t(!inputNeeded ? inputPrompt.field === 'phoneDigits' ? 'detail.phoneDigitsSuggested' : 'detail.inputSuggested'
              : ownCarrierAsks ? 'detail.carrierInputNeeded' : 'detail.inputNeeded', { carrier: carrierInfo(inputPrompt.carrier, locale).name })}</p>
            <button type="button" className="text-button" onClick={() => addDetail(promptAsks, inputPrompt.carrier)}>{t(promptAsks)}</button>
          </div>
        )}
        {shape && (
          <div className="detail__input-needed" role="status">
            <p>{nonTrackingNote(shape, t, locale)}</p>
            {shape.kind === 'mistyped' && shape.suggestion && onTrackSuggested && <button type="button" className="text-button"
              onClick={() => onTrackSuggested(parcel, shape.suggestion!)}>{t('link.notTracking.trackSuggested', { number: shape.suggestion })}</button>}
            <button type="button" className="text-button" onClick={() => setEditingCarrier(true)}>{t('link.chooseCarrier')}</button>
          </div>
        )}
        {editingTitle ? (
          <form className="detail__title-form" data-escape="own" onSubmit={handleTitleSubmit}
            onKeyDown={(event) => { if (event.key === 'Escape' && !savingTitle) cancelTitleEdit(); }}>
            <input
              ref={titleField}
              className="detail__title-input"
              type="text"
              aria-label={t('detail.titleAria')}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t('common.parcel')}
              maxLength={80}
              autoFocus
            />
            {titleError && (
              <p className="detail__title-error" role="alert">{titleError}</p>
            )}
            <div className="detail__title-actions">
              <button
                type="button"
                className="button button--secondary"
                onClick={cancelTitleEdit}
                disabled={savingTitle}
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="button button--primary"
                disabled={savingTitle}
              >
                {savingTitle ? t('detail.saving') : t('detail.saveTitle')}
              </button>
            </div>
          </form>
        ) : (
          <div className="detail__title-row">
            {/* The name is pressed to change it, as the ••• menu's item does. */}
            <h1 className="detail__title"><button ref={titleButton} type="button" className="detail__title-button" title={t('detail.editTitle')} onClick={beginTitleEdit}>
              {parcel.label || t('common.parcel')}
            </button></h1>
            <ParcelStamp parcel={parcel} />
          </div>
        )}
        {parcel.senderName?.trim() && <p className="detail__sender">{t('parcel.sender', { sender: parcel.senderName.trim() })}</p>}
        {deliveryLabel && <p className="detail__sender detail__delivery">{deliveryLabel}</p>}
        {parcel.dpdPostcode && (parcel.postcodeRefused || parcel.dpdPostcodeVerified === false) && (
          <p className="detail__postcode-note">
            {t(parcel.postcodeRefused ? 'detail.postcodeRefused' : 'detail.postcodeNotVerified', { carrier: carrier.name, postcode: parcel.dpdPostcode })}{' '}
            {!parcel.archivedAt && (
              <button type="button" className="detail__postcode-edit" onClick={() => addDetail('detail.editPostcode')}>
                {t('detail.editPostcode')}
              </button>
            )}
          </p>
        )}
        {digitsRefused && (
          <p className="detail__postcode-note">
            {t('detail.phoneDigitsRefused', { carrier: carrierInfo(parcel.carrier, locale).name, digits: parcel.phoneDigits! })}{' '}
            <button type="button" className="detail__postcode-edit" onClick={() => addDetail('detail.editPhoneDigits')}>{t('detail.editPhoneDigits')}</button>
          </p>
        )}
        {(postcodeShowsMore || phoneDigitsShowsMore) && (
          <p className="detail__postcode-note">
            {t(!postcodeShowsMore ? 'detail.phoneDigitsShowsMore' : postcodeNamesPickup ? 'detail.postcodeNamesPickup' : 'detail.postcodeShowsMore', { carrier: carrierInfo(parcel.carrier, locale).name })}{' '}
            <button type="button" className="detail__postcode-edit" onClick={() => addDetail(showsMoreAsks)}>{t(showsMoreAsks)}</button>
          </p>
        )}
        {houseNumberAsked && (
          <p className="detail__postcode-note">
            {t('detail.houseNumberAsked', { carrier: carrierInfo(parcel.carrier, locale).name })}{' '}
            <button type="button" className="detail__postcode-edit" onClick={() => addDetail('detail.houseNumberAction')}>{t('detail.houseNumberAction')}</button>
          </p>
        )}
        <p className={`detail__state${sweep}`}>{statusLabel}</p>
        {notFoundYet && <p className="detail__arrival detail__arrival--passed detail__not-found">{t('link.unknown.body', { number: formatTrackingNumber(parcel.trackingNumber, parcel.carrier) })}</p>}
        {shopSays && <p className="detail__sender detail__shop-stage">
          {shop ? t('shopStage.says', { shop: shop.name, stage: t(`shopStage.${shopSays}`) }) : t('shopStage.saysPlain', { stage: t(`shopStage.${shopSays}`) })}
        </p>}
        {rechecking === 'slow' && <p className="detail__check-line" aria-hidden="true">{t('check.still', { carrier: displayedCarrier.name })}</p>}
        <p className="sr-only" role="status">{rechecking === 'none' ? firstResult
          : t(rechecking === 'failed' ? 'check.noAnswer' : rechecking === 'slow' ? 'check.still' : 'check.with', { carrier: displayedCarrier.name })}</p>
        {roundOver && <p className="detail__arrival detail__arrival--passed">{t('attention.noDeliveryYet')}</p>}
        {(writtenStep || writtenOnly) && <p className="detail__arrival detail__arrival--passed">{writtenAheadLine(parcel, t, locale)}</p>}
        {writtenStep && parcel.checksStoppedAt && <p className="detail__arrival detail__arrival--passed">{t('detail.checksStopped')}</p>}
        {backSince && <p className="detail__arrival">{backSince}</p>}
        {stageNote && <p className="detail__handover">{stageNote}</p>}
        {carrierWaits && <p className="parcel-card__notice detail__flag"><Glyph name="warning" />{t(carrierWaits.recipientAction ? `attention.customs_${carrierWaits.recipientAction}` : request ? `attention.${request.kind}`
          : carrierWaits.stage === 'failed_attempt' ? 'attention.failed_attempt' : 'attention.exception')}</p>}
        {(completionDate || estimate) && (
          <p className={`detail__arrival${sweep}`} title={arrivalTitle}>
            {completionDate
              ? localizedDatePhrase(completionDate, t)
              : <>{estimateLine(parcel, estimate!, { t, languageTag, use24HourTime }, true)}{doubt.mark}</>}
          </p>
        )}
        {reason && <p className="detail__arrival">{returnReasonLine(reason, { t, locale, languageTag })}</p>}
        {collectBy && <p className={`detail__arrival${sweep}`} title={dateTitle({ date: estimateDay(parcel.pickupDeadline!)! })}>{capitalized(collectBy, languageTag)}</p>}
        {longWait && <p className="detail__arrival">{longWait}</p>}
        {passedDay && <p className="detail__arrival detail__arrival--passed" title={dateTitle({ date: passedDay })}>{t('parcel.wasExpected', { date: localizedCalendarDate(passedDay, languageTag) })}</p>}
        <div className="detail__progress"><ProgressTrack stage={current?.stage ?? null} written={writtenStep?.stage} returning={returning} sentBack={wasSentBack(parcel)} toPoint={goesToPickupPoint(parcel)} /></div>
      </section>
      {question && <div className="detail__quiet"><CarrierQuestion question={question} early={!parcel.lastSyncedAt} parcelId={parcel.id} trackingNumber={parcel.trackingNumber}
        note={question.kind === 'none' ? t('link.unknown.noFit') : unfoundForAWeek(parcel) ? t('link.unknown.week') : undefined}
        used={usedCarriers} inputFor={parcel.inputSuggested?.carrier} onAsk={askCarrier}
        onInput={(id) => { setCarrierSheetInitial(id); setEditingCarrier(true); }} /></div>}
      <ShopStoppedNotice parcel={parcel} className="detail__quiet" />
      <PeekAiCard parcel={parcel} auth={apiAuth} className="detail__quiet" />
      {waitingAt && <PickupPointCard parcel={parcel} point={waitingAt} />}
      {request && <div className="detail__quiet"><NoteCard note={requestNote(request, true, t, locale)} /></div>}
      {carrierSays && <div className="peekp-note peekp-note--paper detail__carrier-says" role="note">
        <span className="peekp-note__icon" aria-hidden="true"><Glyph name="info" /></span>
        <div><strong>{t('link.carrierSays', { carrier: (returning && returnShop(parcel)) || scanCarrier(quoted, carrier, locale).name })}</strong><blockquote>{carrierSays}</blockquote></div>
      </div>}
      {quiet && <div className="detail__quiet"><NoteCard note={quiet} /></div>}
      {noteStore && <ParcelNote
        text={parcel.note ?? ''}
        files={noteFiles}
        emailNote={noteStore.removeEmailNote ? parcel.emailNote : undefined}
        toVerify={toVerify}
        store={noteStore}
        draft={unsavedNote}
        name={parcel.label || t('common.parcel')}
        editing={editingNote}
        onEditing={setEditingNote}
        fallbackFocus={actionsSummary}
        onBusy={setNoteBusy}
      />}
      {delivered && apiAuth && accountEmail && <EmailOffer apiAuth={apiAuth} email={accountEmail} />}
      <section className="detail__information">
        {(importCharges || pickupFact || receivedBy || parcel.receiverName || deliveryAddress || parcel.dimensionsText || (Number.isFinite(parcel.weightKg) && parcel.weightKg! > 0)) && (
          <dl className="detail__shipment-facts">
            {importCharges && <div><dt>{t('detail.importCharges')}</dt><dd>{importCharges.text}{payment && <> <a className="detail__outage-link" href={payment.url}
              target="_blank" rel="noopener noreferrer" onClick={() => trackAction('parcel-import-charges-open')}>
              <span>{t('detail.importChargesPay', { carrier: carrierInfo(payment.carrier, locale).name })}</span>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12" /></svg>
            </a></>}</dd></div>}
            {pickupFact && <div><dt>{t(current?.stage === 'delivered' ? 'detail.collectedAt' : 'detail.pickupPoint')}</dt><dd>{pickupFact}</dd></div>}
            {receivedBy && <div><dt>{t('detail.receivedBy')}</dt><dd>{receivedBy}</dd></div>}
            {parcel.receiverName && <div><dt>{t('detail.recipient')}</dt><dd>{parcel.receiverName}</dd></div>}
            {deliveryAddress && <div><dt>{t('detail.deliveryAddress')}</dt><dd>{deliveryAddress}</dd></div>}
            {Number.isFinite(parcel.weightKg) && parcel.weightKg! > 0 && <div><dt>{t('detail.weight')}</dt><dd>{formatWeight(parcel.weightKg!, weightUnit, languageTag)}</dd></div>}
            {parcel.dimensionsText && <div><dt>{t('detail.dimensions')}</dt><dd>{formatDimensions(parcel.dimensionsText, weightUnit, languageTag)}</dd></div>}
          </dl>
        )}
        <div className="detail__shipment">
          {trackingNumbers.map((entry) => { const { carrier: numberCarrier, number, links } = entry; return <Fragment key={number}>
            <div className="detail__tracking-ticket">
              <span className="detail__tracking-label">{labelOf(entry)}</span>
              <strong>{formatTrackingNumber(number, numberCarrier)}</strong>
              <button
                type="button"
                className="detail__tracking-copy"
                onClick={() => void copyTrackingNumber(number, numberCarrier)}
                aria-label={trackingNumbers.length > 1 ? `${t('detail.copyTracking')} — ${labelOf(entry)}` : t('detail.copyTracking')}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d={copyStatus === 'copied' && copiedNumber === number ? 'm5 12 4 4L19 6' : 'M9 9h11v12H9V9ZM5 15H3V3h12v2'} /></svg>
                <span className="sr-only" aria-live="polite">{copyStatus === 'copied' && copiedNumber === number ? t('detail.copied') : ''}</span>
              </button>
            </div>
            {carrierLinks(links, true)}
          </Fragment>; })}
          {carrierLinks(looseLinks, false)}
        </div>
        {copyStatus === 'error' && (
          <p className="detail__copy-error" role="alert">
            {t('detail.copyUnavailable')}
          </p>
        )}
        {!automaticTracking && (
          <div className="detail__tracking-help" role="note">
            <p>{t(amazonHistoryExpired ? 'add.amazonHistoryExpired' : carrierTrackingHintKey(carrier.id), { carrier: carrier.name })}</p>
            {carrier.id === 'amazon-logistics' && amazonGuide && (
              <a className="detail__outage-link" href={amazonGuide} target="_blank" rel="noopener" onClick={() => trackAction('guides-open')}>
                <span>{t('add.amazonGuide')}</span>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12" /></svg>
              </a>
            )}
            {carrier.id !== 'amazon-logistics' && !amazonHistoryExpired && (
              <button
                type="button"
                className="button button--secondary"
                onClick={() => setEditingCarrier(true)}
              >
                {t('detail.changeCarrier')}
              </button>
            )}
          </div>
        )}
        {automaticTracking && parcel.servedElsewhere && (
          <div className="detail__tracking-help" role="note">
            <p>{t('detail.pickedCarrierSilent', { picked: carrier.name, carrier: carrierInfo(parcel.servedElsewhere, locale).name })}</p>
          </div>
        )}
        {outage ? (
          <div className="detail__outage" role="status">
            <p>{carrierTroubleWords(outage, t, locale).note}</p>
            {outage.trackingUrl && (
              <a className="detail__outage-link" href={outage.trackingUrl} target="_blank" rel="noopener noreferrer"
                onClick={() => outage.refused ? trackAction('parcel-carrier-link', undefined, undefined, 'refusal') : trackAction('parcel-carrier-link')}>
                <span>{t('parcel.carrierOutageLink', { carrier: carrierInfo(outage.carrier, locale).name })}</span>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12" /></svg>
              </a>
            )}
          </div>
        ) : automaticTracking && parcel.syncError && !((houseNumberAsked || digitsRefused) && parcel.syncError === 'carrier:input_required') && (
          <div className="detail__sync-error" role="status">
            <p>{claimingCarrier ? t('detail.refusedNumberLooksLike', { carrier: carrierInfo(claimingCarrier, locale).name })
              : awaited ? t('detail.waitingForCarrier', { carrier: carrierInfo(awaited, locale).name })
                : trackingFailureMessage(parcel.syncError, t, carrierHasWebsite(activeTrackingCarrierId(parcel)))}</p>
            {(parcel.syncError === 'carrier:input_required' || parcel.syncError === 'carrier:invalid_input') && carrier.id === parcel.carrier
              && parcelRequirements(parcel, parcel.carrier).length > 0 && (
              <button type="button" className="button button--secondary" onClick={() => addDetail('detail.updateTrackingDetails')}>{t('detail.updateTrackingDetails')}</button>
            )}
            {claimingCarrier && (
              <button type="button" className="button button--secondary" disabled={switchingCarrier} onClick={() => void switchCarrier(claimingCarrier)}>
                {t('detail.switchCarrier', { carrier: carrierInfo(claimingCarrier, locale).name })}
              </button>
            )}
            {(parcel.syncError === REFUSED_NUMBER || stoppedWaiting(parcel.syncError)) && (
              <button type="button" className={claimingCarrier ? 'text-button' : 'button button--secondary'} onClick={() => setEditingCarrier(true)}>{t('detail.changeCarrier')}</button>
            )}
            {stoppedWaiting(parcel.syncError) && (
              <button type="button" className="text-button" disabled={deleting} onClick={() => { setCheckError(null); setConfirmingDelete(true); }}>
                {t('detail.delete')}
              </button>
            )}
          </div>
        )}

        {checkError && <p className="detail__check-error" role="alert">{checkError}</p>}
        {checkNotice && (stillAfter === null || stillAfter === (parcel.lastSyncedAt ?? '')) && <p className="detail__check-notice" role="status">{checkNotice}</p>}
        {notificationError && (
          <p className="detail__check-error" role="alert">{notificationError}</p>
        )}
      </section>

      {(automaticTracking || parcelHasCarrierUpdate(parcel)) && (
        <section className="detail__timeline">
          <TrackingJournal events={parcel.events} planned={parcel.plannedEvents} written={parcel.writtenAheadEvents}
            writtenAheadBy={parcel.writtenAheadBy ? carrierInfo(parcel.writtenAheadBy, locale).name : undefined} planOpen={writtenOnly || !!writtenStep} syncing={status.syncing}
            returnHeld={parcel.returnHeld} sentBack={wasSentBack(parcel)} checkingWith={sweeping ? displayedCarrier.name : undefined} />
        </section>
      )}

      <div className="detail__sync">
        <div className="detail__freshness">
          <div className="detail__freshness-times">
            {rechecking === 'failed' && <span className="detail__no-answer">{t('check.noAnswer', { carrier: displayedCarrier.name })}</span>}
            {parcel.nextCheckAt && !parcel.archivedAt && <span>{t('detail.nextCheckAfter', { date: localizedCalendarDateTime(new Date(parcel.nextCheckAt), languageTag, use24HourTime) })}</span>}
            {lastChecked && <span>{t('detail.lastChecked', { date: lastChecked })}</span>}
            {lastUpdate && <span>{t('detail.lastUpdate', { date: lastUpdate })}</span>}
          </div>
          {!parcel.archivedAt && automaticTracking && (
            <button
              type="button"
              className="detail__refresh"
              onClick={() => void animateRefresh(checkNow)}
              disabled={checking || refreshAnimating}
              aria-busy={checking || refreshAnimating}
              data-refreshing={refreshAnimating || undefined}
              aria-label={checking ? t('app.refreshing') : t('detail.checkNow')}
            >
              <span ref={refreshIcon} className="refresh-glyph"><Icon name="refresh" /></span>
            </button>
          )}
        </div>
      </div>

      <FeedbackQuestion feedback={feedback} menu />

      {parcel.archivedAt && (
        <footer className="detail__footer detail__footer--archived">
          <button
            type="button"
            className="detail__restore"
            onClick={() => void restoreNow()}
            disabled={restoring}
          >
            {restoring ? t('common.restoring') : t('detail.restore')}
          </button>
          <button
            type="button"
            className="detail__delete"
            onClick={() => {
              setCheckError(null);
              setConfirmingDelete(true);
            }}
            disabled={restoring || deleting}
          >
            {t('detail.delete')}
          </button>
        </footer>
      )}

      {editingCarrier && (
        <ChangeCarrierSheet
          parcel={parcel}
          initialCarrier={carrierSheetInitial}
          asked={carrierSheetAsked}
          usedCarriers={usedCarriers}
          postcodes={postcodes}
          onChange={(input) => onChangeCarrier(parcel, input)}
          onClose={() => { setEditingCarrier(false); setCarrierSheetInitial(undefined); setCarrierSheetAsked(undefined); }}
        />
      )}

      {confirmingDelete && (
        <DeleteDialog
          kind="parcel"
          name={parcel.label || namelessParcel(t, languageTag)}
          deleting={deleting}
          error={checkError}
          onCancel={() => {
            setConfirmingDelete(false);
            setCheckError(null);
          }}
          onDelete={() => void deleteNow()}
        />
      )}

      {mapOpen && route && (
        <ParcelMapSheet route={route} stage={current?.stage} brand={carrierBrand(displayedCarrier).style} onClose={() => setMapOpen(false)} />
      )}

      {sharing && shareClient && <AccountShareSheet parcel={parcel} client={shareClient} onClose={() => setSharing(false)} />}

      <FeedbackOverlays feedback={feedback} />

      {alertsOpen && deliveryEmail && preferences && onSetEmailMuted && <ParcelAlertsSheet
        parcel={parcel}
        email={deliveryEmail.address}
        preset={t(presetTitleKey(preferences.enabledStages))}
        onSetNotificationsMuted={(muted) => onSetNotificationsMuted(parcel, muted)}
        onSetEmailMuted={(muted) => onSetEmailMuted(parcel, muted)}
        onClose={() => setAlertsOpen(false)}
      />}
    </div>
    </div>,
    document.body,
  );
}
