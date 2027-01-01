import 'server-only';

import en from '../../shared/locales/en.json';
import type { ApiPackageRow, ApiTokenPostcodeAsk } from '../generated/apiContract';
import { carrierInfo } from '../lib/carriers';
import { scanPlace } from '../lib/scanPlace';
import { currentStage } from '../lib/stages';
import { toParcel } from '../store/apiRepo';
import type { ParcelWithEvents, TrackingEvent } from '../types';
import { withEventPlaces } from './eventPlaces';
import { destinationOf, parcelPrivateValues, redactedScans, senderMayBePrivate, viewerStatusText } from './privateDetails';

/** A stored parcel as the assistants' tools and the shops' API read it: in English, without what is the recipient's alone. */

const ENGLISH: Record<string, string> = en;
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

/** The number as it is shown to anyone: C Chez Vous writes the delivery postcode at the end of its own. */
export function displayReference(parcel: { carrier: string; trackingNumber: string }): string {
  return parcel.carrier === 'c-chez-vous'
    ? parcel.trackingNumber.replace(/^([a-z0-9]{11})(?:--)?\d{5}$/i, '$1•••••')
    : parcel.trackingNumber;
}

/** A stage as the English app names it, such as "Ready for pickup". */
function stageWords(stage: string): string {
  return ENGLISH[`stage.${stage}`] ?? stage;
}

/** What a step says: its carrier's words, or, for one without any, who marked the delivery or the step's stage. */
export function stepWords(event: TrackingEvent): string {
  return event.description || (event.marked ? 'Marked as delivered by the user' : stageWords(event.stage));
}

/** Where a scan was made, in its carrier's words: a country's code alone reads as the app shows it, by the country's name. */
export function locationWords({ location, place, writtenPlace }: TrackingEvent): string | null {
  if (!location) return null;
  if (!/^[A-Z]{2}$/.test(location.trim())) return location;
  const { country } = scanPlace(location, place, 'en', writtenPlace);
  return country ? regionNames.of(country) ?? location : location;
}

/**
 * A parcel as a tool reads it: its scans and status line as a link's viewer reads them (`redactedScans`). A delivery
 * reads "Delivered", a scan that names the recipient, the courier, who signed, a code or a door reads its stage's name ("Sent back"
 * for a return with a carrier that is not known to end it, `sent_back`), and a status
 * line or place that does is left out, and so is a sender who can be a private person (`senderMayBePrivate`): an assistant
 * gets none of them (PRIVACY.md), while the parcel's status and what it needs still follow every scan.
 */
export function asParcel(row: Parameters<typeof withEventPlaces>[0]): ParcelWithEvents {
  const placed = withEventPlaces(row, { line: false }) as unknown as ApiPackageRow;
  const recipient = parcelPrivateValues(placed.carrier_data, row.tracking_events);
  const parcel = toParcel({ ...placed, tracking_events: redactedScans(placed.tracking_events ?? [],
    (stage) => stageWords(placed.sent_back && stage === 'returned' ? 'sent_back' : stage), recipient, destinationOf(placed.carrier_data)) });
  const statusText = viewerStatusText(parcel.lastStatusText ?? null, currentStage(parcel.events, parcel.returnHeld), recipient, destinationOf(placed.carrier_data));
  return {
    ...parcel, trackingNumber: displayReference(parcel), lastStatusText: statusText ?? undefined,
    senderName: senderMayBePrivate(placed) ? undefined : parcel.senderName,
  };
}

/**
 * The delivery postcode a parcel's lookup asks for, as the parcel's page in the app asks for it, for an assistant to ask
 * the user and answer with change_carrier: a tracking service's when the parcel's carrier had no news of it (a provider's
 * for a new Swiss Post parcel), else the carrier's own when it needs the postcode to find the parcel or refused the one
 * given. It never holds the postcode, not even a refused one.
 */
export function postcodeAsk(parcel: ParcelWithEvents): ApiTokenPostcodeAsk | null {
  if (parcel.archivedAt) return null;
  const ask = (askedBy: string, carrierId: string, refused: boolean): ApiTokenPostcodeAsk => ({
    askedBy,
    carrierId,
    says: `${askedBy} ${refused ? 'didn\'t find this parcel with the delivery postcode it was given' : 'needs the delivery postcode to look up this parcel'}. `
      + `Ask the user for ${refused ? 'the right postcode' : 'it'} and send it to change_carrier with carrier "${carrierId}".`,
    ...refused ? { refused: true } : {},
  });
  const provider = parcel.providerInputNeeded;
  if (provider) return ask(provider.provider, parcel.carrier, Boolean(provider.refusedPostcode));
  const stage = currentStage(parcel.events, parcel.returnHeld);
  if (stage === 'delivered' || stage === 'returned') return null;
  // As the page reads `inputNeeded`: another carrier recognised the number, or the parcel's own carrier can't find it
  // without a postcode it doesn't have.
  const needed = parcel.inputNeeded;
  if (needed?.field === 'dpdPostcode' && (needed.carrier !== parcel.carrier || !parcel.dpdPostcode)) {
    return ask(carrierInfo(needed.carrier).name, needed.carrier, false);
  }
  if (parcel.postcodeRefused && parcel.dpdPostcode) return ask(carrierInfo(parcel.carrier).name, parcel.carrier, true);
  return null;
}
