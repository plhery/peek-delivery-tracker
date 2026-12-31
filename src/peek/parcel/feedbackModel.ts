import type { ApiParcelFeedbackPageSaid, ApiParcelFeedbackReason, ApiParcelFeedbackRequest } from '../../generated/apiContract';
import { activeTrackingCarrierId, carrierInfo, type CardCarrier } from '../../lib/carrierAnswers';
import { carrierPages } from '../../lib/carrierPages';
import { scheduledDelivery, writtenDelivery } from '../../lib/deliveringCarrier';
import type { Locale } from '../../lib/locale';
import { localizedCarrierUrl } from '../../lib/parcelAnswers';
import { expectedDeliveryDay } from '../../lib/parcelPriority';
import { currentEvent } from '../../lib/stages';
import type { ParcelWithEvents, Stage, TrackingEvent } from '../../types';
import type { FeedbackMemory } from './feedbackMemory';

/**
 * What a reader says of a parcel: that what is shown is right, what is off, or
 * that it hasn't come. The question stands on
 * the page whenever there is something to judge, until its reader answers it: then it waits
 * for the parcel's next update (`sameUpdate`), and the reader opens it again only by choice.
 * The one asked on the way back from the carrier's site keeps quiet about what was answered.
 */

/** An answer as the page words it; sending adds the app and the language. */
export type ParcelFeedback = Omit<ApiParcelFeedbackRequest, 'app' | 'locale' | 'answer'> & { answer: Exclude<ApiParcelFeedbackRequest['answer'], 'found_elsewhere'> };
export type SendParcelFeedback = (feedback: ApiParcelFeedbackRequest) => Promise<void>;

export const FEEDBACK_REASONS: readonly ApiParcelFeedbackReason[] = ['arrived', 'status', 'steps', 'time_place', 'estimate', 'carrier', 'other'];

/**
 * The reasons offered: before the carrier's first scan, the page's only row is the app's own, with no time or place of
 * the carrier's to be wrong; a wrong estimate only for a parcel given one, the carrier's date or Peek AI's.
 */
export function feedbackReasons(scanned: boolean, estimated = false): readonly ApiParcelFeedbackReason[] {
  return FEEDBACK_REASONS.filter((reason) => (scanned || reason !== 'time_place') && (estimated || reason !== 'estimate'));
}

/** What the page said of a parcel its reader hasn't received. */
export type FeedbackPage = ApiParcelFeedbackPageSaid;

/** The next step for a reader who hasn't received the parcel. */
export interface MissingStep {
  /** What the page says of the parcel, sent with the answer. */
  page: FeedbackPage;
  /** The carrier the step names. */
  carrier: string;
  /** The help page of the carrier that has the parcel, else of the one it is filed under. */
  help?: { carrier: string; href: string };
  /**
   * For a parcel a scan says delivered, the carriers whose own page for a claim or complaint the step links, the first
   * that has one (`useCarrierClaim`): the carrier that has the parcel, then the one it is filed under.
   */
  claimants?: { id: string; name: string }[];
}

/**
 * What the page says of the parcel for a reader who hasn't received it: delivered by its carrier's scan; delivered or
 * on its way by steps its carrier writes in advance (a delivery on a schedule, or a route written ahead); or not
 * delivered yet. The step names the carrier that writes the steps, else the one whose help page it links.
 */
export function missingStep(parcel: ParcelWithEvents, stage: Stage | null | undefined, displayed: CardCarrier, locale: Locale): MissingStep {
  const active = carrierInfo(activeTrackingCarrierId(parcel), locale);
  const helper = [active, displayed].map((candidate) => ({ candidate, url: carrierPages(candidate.id).helpUrl })).find(({ url }) => url);
  const help = helper?.url ? { carrier: helper.candidate.name, href: localizedCarrierUrl(helper.candidate.id, helper.url, locale) } : undefined;
  const written = scheduledDelivery(parcel, stage) || writtenDelivery(parcel, stage) || (stage !== 'delivered' && !!parcel.writtenAheadBy);
  const writer = written && parcel.writtenAheadBy ? carrierInfo(parcel.writtenAheadBy, locale).name : null;
  const page = written ? 'written_ahead' : stage === 'delivered' ? 'delivered' : 'in_transit';
  const claimants = [active, displayed].filter((candidate, index, all) => all.findIndex(({ id }) => id === candidate.id) === index)
    .map(({ id, name }) => ({ id, name }));
  return {
    page,
    carrier: writer ?? help?.carrier ?? displayed.name,
    ...help ? { help } : {},
    ...page === 'delivered' ? { claimants } : {},
  };
}

/**
 * Who to ask after "Something else", which may be about the parcel rather than about Peek: the same step as for a parcel
 * not received, or, where that isn't offered, the carrier to contact, else the one the page names.
 */
export function askStep(missing: MissingStep | undefined, carrier: string, contact: MissingStep['help'] | null): MissingStep {
  return missing ?? { page: 'in_transit', carrier: contact?.carrier ?? carrier, ...contact ? { help: contact } : {} };
}

const QUIET_MS = 24 * 60 * 60 * 1_000;
/** No scan to ask about: a parcel no carrier was found for, or one not scanned yet. */
const NO_SCAN = 'none';

/** What the page ends on: its newest scan, and how many it has. The reader's own mark of delivery is no scan. */
export function scanIdentity(parcel: Pick<ParcelWithEvents, 'events' | 'returnHeld'>): string {
  const scans = carrierSteps(parcel.events);
  const newest = currentEvent(scans, parcel.returnHeld);
  return newest ? `${scans.length}:${newest.occurredAt}` : NO_SCAN;
}

/**
 * What the parcel's page tells its reader, for the question to know when something is new: the scan it ends on, that
 * scan's stage, and the day its carrier expects it (`scan|stage|day`). Peek AI's estimate is left out, as it moves
 * with the clock rather than with the carrier, and so is the reader's own mark of delivery, which is no update.
 */
export function updateIdentity(parcel: Pick<ParcelWithEvents, 'events' | 'returnHeld' | 'expectedDelivery'>): string {
  const stage = currentEvent(carrierSteps(parcel.events), parcel.returnHeld)?.stage ?? '';
  return [scanIdentity(parcel), stage, expectedDeliveryDay(parcel.expectedDelivery) ?? ''].join('|');
}

const carrierSteps = (events: TrackingEvent[]) => events.some((event) => event.marked) ? events.filter((event) => !event.marked) : events;

/**
 * Whether the page still shows the update remembered: the same scan and stage, and no other day named. A day the
 * carrier stops naming, as a check drops a passed one, is no update; one remembered as a scan alone, from before
 * stages and days were remembered, is matched on its scan.
 */
export function sameUpdate(remembered: string | undefined, update: string): boolean {
  if (remembered === undefined) return false;
  const [scan, stage, day] = update.split('|');
  if (!remembered.includes('|')) return remembered === scan;
  const [wasScan, wasStage, wasDay] = remembered.split('|');
  return wasScan === scan && wasStage === stage && (!day || day === wasDay);
}

/** Its reader answered about the update the page shows: the question waits for the next one. */
export function heldBack(memory: FeedbackMemory, update: string): boolean {
  return !!memory.at && sameUpdate(memory.scan, update);
}

/**
 * Whether the question is asked on the way back from the carrier's site: once per update, not about one already
 * answered for, and not within a day of an answer.
 */
export function asksOnReturn(memory: FeedbackMemory, update: string, now = Date.now()): boolean {
  if (sameUpdate(memory.back, update)) return false;
  return !memory.at || (!sameUpdate(memory.scan, update) && !(now - Date.parse(memory.at) < QUIET_MS));
}

export { feedbackMemory, type FeedbackMemory, type FeedbackNotes } from './feedbackMemory';
