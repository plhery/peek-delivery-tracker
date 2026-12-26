import type { CarrierId, ParcelWithEvents } from '../types';
import type { NotScannedReason } from './analytics';
import { displayedCarrierId } from './carrierAnswers';
import type { MessageKey } from './messages';
import { parcelIsUnannounced, UNFOUND_WEEK_MS } from './parcelStatus';
import { announcedOnly, awaitingHandover, currentEvent } from './stages';

/**
 * Carriers that get a parcel after a flight another company made. The seller makes their label where the parcel starts,
 * and their first scan is the arrival at their own hub where it is delivered, half of them five days to a week and a half
 * later: until then the sender has often handed it over long ago, and nobody can say whether they have.
 */
export const RECEIVES_AFTER_FLIGHT: ReadonlySet<CarrierId> = new Set<CarrierId>([
  'gofo', 'gofo-fr', 'gofo-it', 'gofo-ca', 'gofo-nl', 'ywe', 'ctt-express', 'imile', 'poste-italiane', 'j-and-t-middle-east',
]);

/** How long a first scan "usually" takes: later, the page says what is known instead. */
const FIRST_SCAN_MS = 2 * 24 * 60 * 60_000;

/** A parcel this long without a scan may be lost: its note says to ask the seller. */
export const LONG_QUIET_MS = 21 * 24 * 60 * 60_000;

/**
 * The line of a parcel no carrier has scanned, on its card (`cardNotes`): its first scan comes within a day or two, while
 * that is likely. Later, the sender still has a parcel its carrier has the order of, labelled or listed there without a
 * scan (`carrierListed`); one the carrier doesn't know hasn't been found, and after a week its number is to be checked.
 * A carrier that gets its parcels after a flight (`RECEIVES_AFTER_FLIGHT`) had it announced, from the first day on.
 * None for a label made after other scans once it is two days old, nor for a timeline written ahead, which has its own.
 */
export function notScannedLine(parcel: ParcelWithEvents, now = Date.now()): { key: MessageKey; reason: NotScannedReason } | null {
  const unknown = parcelIsUnannounced(parcel);
  const scan = currentEvent(parcel.events, parcel.returnHeld);
  if (parcel.writtenAheadBy || (!unknown && scan?.stage !== 'registered')) return null;
  const ordered = unknown ? parcel.carrierListed === true : announcedOnly(parcel.events);
  if (ordered && RECEIVES_AFTER_FLIGHT.has(displayedCarrierId(parcel))) return { key: 'parcel.deliveryAnnounced', reason: 'flight' };
  const age = now - Date.parse(unknown ? parcel.createdAt : scan!.occurredAt);
  if (ordered && (unknown ? age >= FIRST_SCAN_MS : awaitingHandover(parcel.events, now))) return { key: 'parcel.awaitingHandover', reason: 'sender' };
  if (!(age >= FIRST_SCAN_MS)) return { key: 'link.notScanned', reason: 'new' };
  if (!unknown) return null;
  return age >= UNFOUND_WEEK_MS ? { key: 'link.unknown.week', reason: 'week' } : { key: 'tracking.failure.notFound', reason: 'not-found' };
}

/**
 * Whether a parcel its card flags as quiet gets the quiet note too. One only announced waits for its sender, or for a
 * flight, which its card says; three weeks after its label its reader is told to ask the seller, unless its carrier
 * writes its timeline ahead.
 */
export function goneQuiet(parcel: ParcelWithEvents, now = Date.now()): boolean {
  return !awaitingHandover(parcel.events, now) || announcedLong(parcel, now);
}

/** Whether the parcel has only ever been announced and got nothing new for three weeks. */
export function announcedLong(parcel: ParcelWithEvents, now = Date.now()): boolean {
  return !parcel.writtenAheadBy && awaitingHandover(parcel.events, now)
    && now - Date.parse(currentEvent(parcel.events, parcel.returnHeld)?.occurredAt ?? '') >= LONG_QUIET_MS;
}
