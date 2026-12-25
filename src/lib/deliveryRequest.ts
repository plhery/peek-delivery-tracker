import type { ApiDeliveryRequest } from '../generated/apiContract';
import type { ParcelWithEvents } from '../types';
import { carrierInfo } from './carrierAnswers';
import { sentences } from './format';
import type { Translate } from './messages';
import { currentEvent, isFinal, returnInProgress } from './stages';

/**
 * What the parcel's carrier waits for before it can deliver it (`deliveryRequest`), as it stands now: past the last
 * moment the carrier takes the recipient's answer, the carrier or the shop is who to ask. None for a parcel archived,
 * delivered, marked as delivered or on its way back.
 */
export function openDeliveryRequest(parcel: ParcelWithEvents, now = Date.now()): ApiDeliveryRequest | null {
  const request = parcel.deliveryRequest;
  const current = currentEvent(parcel.events, parcel.returnHeld);
  if (!request || parcel.archivedAt || returnInProgress(parcel) || (current && isFinal(current.stage))) return null;
  if (request.who !== 'recipient' || !request.until || now <= Date.parse(request.until)) return request;
  return { kind: request.kind, scan: request.scan, who: 'contact', ...request.carrier ? { carrier: request.carrier } : {} };
}

/** The scan that asks, which its carrier's words are quoted from: a later one can head the parcel meanwhile. */
export function askingScan(parcel: ParcelWithEvents, request: ApiDeliveryRequest) {
  return parcel.events.find((event) => event.id === request.scan) ?? null;
}

/** Who can answer, and how, in a line under what the carrier waits for (`attention.address`). */
export function deliveryRequestLine({ who, carrier: id, until }: ApiDeliveryRequest, t: Translate, locale?: string): string {
  const carrier = id && id !== 'unknown' ? carrierInfo(id, locale).name : null;
  if (who === 'sender') return t('request.sender');
  const line = who === 'recipient' && carrier
    ? t(until ? 'request.addressToday' : 'request.address', { carrier })
    : carrier ? t('request.contact', { carrier }) : t('request.contactAny');
  // Readers have written their address to Peek: it reaches nobody there.
  return sentences(line, t('request.notHere'));
}
