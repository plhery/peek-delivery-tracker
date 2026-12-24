import type { ParcelLinkView } from '../peek/linkModel';
import type { ParcelLinkState } from '../peek/useParcelLink';
import type { EventPlace, ParcelWithEvents, Stage, TrackingEvent } from '../types';

/** Fictional parcels at every step of a journey, with every line their card can have, for the tests that draw it. */
const HOUR = 3_600_000;
export const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();
export const day = (days: number) => ago(-24 * days).slice(0, 10);
const LYON: EventPlace = { name: 'Lyon', country: 'FR', precision: 'city', latitude: 45.76, longitude: 4.84 };
const BERN: EventPlace = { name: 'Bern', country: 'CH', precision: 'city', latitude: 46.95, longitude: 7.45 };

export const JOURNEYS: Record<string, Stage[]> = {
  waiting: ['pending'],
  announced: ['registered'],
  accepted: ['registered', 'accepted'],
  moving: ['registered', 'accepted', 'in_transit'],
  customs: ['registered', 'in_transit', 'customs'],
  out: ['registered', 'in_transit', 'out_for_delivery'],
  pickup: ['registered', 'in_transit', 'ready_for_pickup'],
  missed: ['registered', 'in_transit', 'failed_attempt'],
  trouble: ['registered', 'in_transit', 'exception'],
  delivered: ['registered', 'in_transit', 'delivered'],
  returned: ['registered', 'in_transit', 'returned'],
};
export const PARCELS: Record<string, Partial<ParcelWithEvents>> = {
  plain: {},
  'with a day': { expectedDelivery: day(1) },
  'with days': { expectedDeliveryFrom: day(1), expectedDelivery: day(3) },
  'due today': { expectedDelivery: day(0) },
  'due within hours': { expectedDeliveryFrom: `${day(0)}T13:00`, expectedDelivery: `${day(0)}T17:00` },
  'past its day': { expectedDeliveryPassed: day(-1) },
  'handed over': { carrier: 'swiss-post', originalCarrier: 'dhl', trackingSource: 'swiss-post' },
  'about to be handed over': { deliveryCarrier: 'gls-de', deliveryAnnounced: true },
  'sent from China': { carrier: 'aliexpress', deliveryCarrier: 'dhl', destinationCountry: 'DE' },
  'with another carrier than said': { autoChangedFrom: 'ups', autoChangedTo: 'dhl', autoChangedAt: ago(2) },
  'on its way back': { returnScan: 'event-1' },
  'sent back': { returnScan: 'event-1', sentBack: true },
  'held on its way back': { returnHeld: true },
  'at its last day': { pickupDeadline: day(2), pickupPoint: 'Kiosk' },
  'with a wrong address': { deliveryRequest: { kind: 'address', scan: 'event-1', who: 'recipient', carrier: 'dhl' } },
  'without an answer': { syncStatus: 'error', syncError: 'carrier:not_found', carrierUnanswered: true },
  'with its carrier down': { carrierOutage: { carrier: 'dhl', since: ago(5) } },
  'refused by its carrier': { carrierRefusal: { carrier: 'dhl', since: ago(50) } },
  'being checked': { checkingSince: ago(.001), checkingReason: 'opened' },
  'waiting for its first check': { syncStatus: 'pending' },
  'marked by its owner': { markedDeliveredAt: ago(1) },
  'from a shop': { fromShop: { id: 'amazon', name: 'Amazon' } },
};

export function journey(stages: Stage[], placed: boolean, stale: boolean): TrackingEvent[] {
  return stages.map((stage, index) => ({
    id: `event-${index}`, parcelId: 'parcel-1', stage, description: stage === 'pending' ? 'Tracking added' : `Scan ${index + 1}`,
    occurredAt: ago((stages.length - index) * (stale ? 24 * 9 : 5)), ...placed ? { place: index ? BERN : LYON } : {},
  }));
}
export function stateOf(view: ParcelLinkView, more: Partial<ParcelLinkState> = {}): ParcelLinkState {
  return {
    status: 'ready', view, name: null, shop: view.parcel.fromShop ?? null, onDevice: true, archived: false, words: { name: null, note: null, from: null }, trouble: null, frozen: false,
    checking: view.parcel.syncStatus === 'pending', catchingUp: false, live: true, refreshing: false, seenAt: ago(.05), news: null, unseen: 0, previousEstimate: null,
    refresh: async () => false, dismissNews: () => undefined, adopt: () => undefined, ...more,
  };
}
