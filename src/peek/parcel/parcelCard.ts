import { carrierInfo, displayedCarrierId, formatTrackingNumber, scanCarrier } from '../../lib/carrierAnswers';
import { carrierTrouble, carrierTroubleWords } from '../../lib/carrierTrouble';
import { deliveringCarrierId, deliveryLineKey, scheduledDelivery, writtenDelivery } from '../../lib/deliveringCarrier';
import { openDeliveryRequest } from '../../lib/deliveryRequest';
import { localizedCalendarDate } from '../../lib/format';
import { hasPlace } from '../../lib/generatedTrack';
import { numberToCheck, trackingFailureMessage, type Translate } from '../../lib/messages';
import { notScannedLine } from '../../lib/notScanned';
import type { ParcelCheck } from '../../lib/parcelCheck';
import {
  awaitedDetail, parcelHasCarrierUpdate, parcelIsUnannounced, parcelPassedEstimate, parcelRoundOver, writtenAheadLine, writtenAheadOnly, writtenAheadStep,
} from '../../lib/parcelStatus';
import { currentEvent, heldReturn, isFinal, returnInProgress, returnTold } from '../../lib/stages';
import type { CarrierId, TrackingEvent } from '../../types';
import { returnReason } from '../../lib/returnReason';
import { isWrappedGift, maskedNumber, type ParcelLinkView } from '../linkModel';
import type { ParcelLinkState } from '../useParcelLink';
import { forgetDate, giftArrival, giftDelivered, journeyEndedBefore, longWaitLine, parcelDetail, parcelFlag, parcelHeadline, parcelStage, previousEstimateLine, type Wording } from './summary';

/** The words of a page open in a browser, which knows the reader's language, clock and time. */
export type PageWording = Wording & { locale: string; now: number };

/**
 * What the parcel's card shows, worked out alike for the whole page (`ParcelPage`) and for the card drawn while the
 * page's code is on its way (`EarlyParcel`).
 */
export function parcelCard({ view, trouble, name: named, shop: from, offline: disconnected, wide }: {
  view: ParcelLinkView;
  trouble: ParcelLinkState['trouble'];
  /** What the reader calls the parcel, and the shop it came from: a gift keeps them to itself. */
  name: string | null;
  shop: ParcelLinkState['shop'];
  /** The browser says it has no connection. */
  offline: boolean;
  /** The page has room for two columns. */
  wide: boolean;
}, wording: PageWording) {
  const { t, locale, languageTag, now } = wording;
  const { parcel, numberHint, link } = view;
  const stage = parcelStage(parcel);
  const delivered = stage === 'delivered';
  const owner = link.role === 'owner';
  // A gift, as its recipient sees it: wrapped while it is on its way, opened once it is delivered.
  const wrapped = isWrappedGift(view);
  const opened = link.gift === true && !owner && delivered;
  const present = wrapped || opened;
  // The recipient of a gift reads its name as what is inside, and only once it is there.
  const name = present ? null : named;
  // The shop it came from, in a badge under the carrier: a gift's once it is delivered.
  const shop = wrapped ? null : from;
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
  const passedDay = present || roundOver ? null : parcelPassedEstimate(parcel, now);
  const detail = wrapped ? giftArrival(parcel, wording) : (opened ? giftDelivered(parcel, wording) : null)
    ?? (passedDay ? t('parcel.wasExpected', { date: localizedCalendarDate(passedDay, languageTag) }) : longWaitLine(parcel, wording) ?? parcelDetail(parcel, wording, true, true));
  const offline = disconnected || trouble?.kind === 'offline';
  // The server down for maintenance is not the parcel's trouble: the page keeps it as it was, and says so.
  const down = !offline ? trouble?.down ?? null : null;
  const failing = trouble && !offline && !down ? trouble : null;
  // A number no carrier knows yet says so in its headline already.
  const flag = (carrierKnown && !placeholder ? parcelFlag(parcel, now) : null) ?? (failing ? 'sync_error' as const : null);
  const scan = currentEvent(parcel.events, parcel.returnHeld);
  // The carrier's own site down for every parcel it tracks, or its refusing every check: the page says so in place of a
  // failed check, unless the carrier waits on the reader, and links the carrier's page for the number.
  const outage = carrierKnown && !placeholder && !present && stage !== 'delivered' && stage !== 'returned' ? carrierTrouble(parcel) : undefined;
  const outageFlag = outage && (returnInProgress(parcel) || (!scan?.recipientAction && !openDeliveryRequest(parcel, now) && stage !== 'failed_attempt' && stage !== 'exception'))
    ? carrierTroubleWords(outage, t, locale).chip : null;
  // A carrier that wrote its route ahead, past the scans or with nothing confirmed past the order's registration: the
  // card's flag says it posts a schedule when the parcel is flagged and the carrier's site is up, a note on the card
  // otherwise; the history shows the pre-written steps open, and the progress runs on dashed to one past the scans.
  const writtenShown = carrierKnown && !placeholder && !present && !wrapped;
  const writtenOnly = writtenShown && writtenAheadOnly(parcel);
  const writtenStep = writtenShown ? writtenAheadStep(parcel) : null;
  const flagSaysWritten = (writtenOnly || !!writtenStep) && !outageFlag && (flag === 'stalled' || flag === 'not_announced');

  const final = !!stage && isFinal(stage);
  const afterwards = journeyEndedBefore(parcel, now);
  const layoutOn = (wide: boolean) => {
    // Later, a phone's card has no map: the page winds down.
    const mapped = !present && (wide || !afterwards);
    const placed = mapped && hasPlace(parcel.events);
    const beside = wide && placed && !present;
    const figure: 'map' | 'kraft' | 'hero' | 'none' = present ? 'hero' : !wide && placed ? 'map' : delivered && !afterwards ? 'hero' : beside && !afterwards ? 'none' : 'kraft';
    return { mapped, beside, figure };
  };

  // Handed from one carrier to another, or about to be, the card carries both marks and says who delivers, as a parcel's
  // own card does. So does a gift's: its journey tells the country it comes from anyway, and the one who rings is news.
  const deliveringId = deliveringCarrierId(parcel);
  const delivering = carrierKnown && deliveringId ? carrierInfo(deliveringId, locale) : null;
  const deliveryNote = delivering ? t(deliveryLineKey(parcel, stage), { carrier: delivering.name }) : null;
  // Someone the link was shared with reads above the card how long it works; the owner reads the date at the foot.
  const worksUntil = !owner && !present && final ? forgetDate(link.forgetAt, languageTag) : null;
  return {
    stage, final, delivered, owner, wrapped, opened, present, name, shop, displayed, moving, carrierKnown, placeholder, number, headline, roundOver, passedDay, detail,
    offline, down, failing, flag, scan, outage, outageFlag, writtenOnly, writtenStep, flagSaysWritten, afterwards, ...layoutOn(wide), layoutOn, delivering, deliveryNote, worksUntil,
  };
}

export type ParcelCard = ReturnType<typeof parcelCard>;

/** A line that names a carrier with a link to its help page (`EstimatesNote`). */
export interface EstimatesLine {
  estimates: CarrierId;
  askOnly?: boolean;
}

/**
 * Whether the parcel waits under AliExpress, a shop too, with as many digits as its order numbers have: its page reads
 * whether it is one (`unansweredParcelShape`).
 */
export function mayBeShopOrder(parcel: ParcelLinkView['parcel']): boolean {
  return parcel.carrier === 'aliexpress' && parcelIsUnannounced(parcel) && /^[0-9]{16}$/.test(parcel.trackingNumber);
}

/** The line that says why a parcel goes back: its scan, whose words in the reader's language the page's start doesn't have
 * (`returnReasonLine`). */
export interface ReasonLine {
  reason: TrackingEvent;
}

/**
 * The lines under the card's status. `unknownNote` is the one for a number no carrier was found for yet, and `orderNote`
 * the one for a shop's order number filed under the shop itself, which no scan will come for.
 */
export function cardNotes(view: ParcelLinkView, card: ParcelCard, { checking, previousEstimate, unknownNote, orderNote }: {
  checking: boolean;
  previousEstimate: string | null;
  unknownNote: () => string;
  orderNote?: string | null;
}, wording: PageWording): (string | EstimatesLine | ReasonLine)[] {
  const { parcel } = view;
  const { t, locale, now } = wording;
  const { stage, wrapped, present, displayed, carrierKnown, placeholder, writtenOnly, writtenStep, flagSaysWritten, deliveryNote } = card;
  if (present) return deliveryNote ? [deliveryNote] : [];
  if (placeholder) return [trackingFailureMessage(parcel.syncError, t)];
  if (!carrierKnown) return [unknownNote()];
  // No scan yet: when the first one comes, or that the sender still has it, that it was announced or not found. A
  // carrier that wrote the rest of its timeline ahead has a line in the history that says the rest are predictions.
  const unscanned = notScannedLine(parcel, now);
  const reason = returnReason(parcel);
  return [
    reason && { reason },
    previousEstimateLine(previousEstimate, parcel, wording),
    deliveryNote,
    // A delivery its carrier writes on a schedule, or wrote in advance and its site now shows: those are estimates, and
    // the seller or the carrier is who to ask. A return the carrier still scans on its way back stays returned, and Peek
    // keeps following it.
    !flagSaysWritten && (writtenStep || writtenOnly) ? writtenAheadLine(parcel, t, locale) : null,
    // Once Peek stopped checking it on its own, the card's flag says so too.
    !flagSaysWritten && writtenStep && parcel.checksStoppedAt ? t('detail.checksStopped') : null,
    // On its way back, none of what a parcel on its way to its reader waits for.
    returnInProgress(parcel) ? null
      : writtenOnly || writtenStep ? (writtenDelivery(parcel, stage) ? { estimates: parcel.writtenAheadBy!, askOnly: true } : null)
      : checking ? null : !wrapped && writtenDelivery(parcel, stage)
      ? { estimates: parcel.writtenAheadBy! }
      : orderNote ? orderNote
      // Its carrier waits for a postcode or phone digits, as the headline says: no scan comes until it has them.
      : awaitedDetail(parcel) ? null
      // A carrier that gave no answer yet said nothing about the parcel: Peek only says it asks again.
      : parcelIsUnannounced(parcel) && parcel.carrierUnanswered ? t('link.notAnswered', { carrier: displayed.name })
      : unscanned ? t(unscanned.key, { carrier: displayed.name })
        : scheduledDelivery(parcel, stage) ? { estimates: displayed.id }
          : heldReturn(parcel, stage) ? t('parcel.returnUnderWay', { carrier: scanCarrier(returnTold(parcel), displayed, locale).name }) : null,
  ].filter((note) => !!note) as (string | EstimatesLine | ReasonLine)[];
}

/**
 * The card where all its lines are text, for whoever draws it with less than the whole page: the page's first part
 * (`EarlyParcel`), and the server (`sentCard`). Null for one that needs more: a gift, a number without a carrier or that
 * may be a shop's order number, a line with a carrier's help page in it, and why a parcel goes back where the caller has
 * no words for its scan (`reasonLine`).
 */
export function plainCard(page: Parameters<typeof parcelCard>[0], { checking, previousEstimate }: Pick<ParcelLinkState, 'checking' | 'previousEstimate'>, wording: PageWording,
  reasonLine?: (scan: TrackingEvent) => string) {
  const card = parcelCard(page, wording);
  if (card.present || !card.carrierKnown || mayBeShopOrder(page.view.parcel)) return null;
  const notes = cardNotes(page.view, card, { checking, previousEstimate, unknownNote: () => '' }, wording)
    .map((note) => typeof note === 'object' && 'reason' in note && reasonLine ? reasonLine(note.reason) : note);
  const lines = notes.filter((note) => typeof note === 'string');
  return lines.length === notes.length ? { ...card, notes: lines } : null;
}

/** What the card says of a check with the carrier: still at it from 10 s, or that the carrier didn't answer. */
export function cardCheck(check: ParcelCheck, carrier: string, t: Translate): { words: string; failed?: boolean } | null {
  return check === 'slow' ? { words: t('check.still', { carrier }) } : check === 'failed' ? { words: t('check.noAnswer', { carrier }), failed: true } : null;
}
