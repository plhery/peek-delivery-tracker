import type { CarrierId, Stage } from '../types';
import { activeTrackingCarrierId, displayedCarrierId, inChinaAlone, isCarrier } from './carrierAnswers';

/** What the followed carrier says about who delivers: a catalog carrier, and the number it gave the parcel; and where the parcel goes. */
export interface NamedDelivery {
  destinationCountry?: string;
  deliveryCarrier?: CarrierId;
  deliveryTrackingNumber?: string;
  deliveryAnnounced?: boolean;
}

type DeliveredParcel = Parameters<typeof displayedCarrierId>[0] & NamedDelivery;

/**
 * The carrier the followed one names as delivering, while the parcel is not followed there yet: the carrier shown, or
 * the one it was handed to, which can hand it on in turn (DHL eCommerce Spain gives CTT Express the last mile). Once it
 * is followed there, the scraper's helpers describe both carriers.
 */
export function namedDeliveryCarrier(parcel: DeliveredParcel): CarrierId | null {
  const carrier = parcel.deliveryCarrier;
  return carrier && carrier !== displayedCarrierId(parcel) && carrier !== activeTrackingCarrierId(parcel) && isCarrier(carrier) ? carrier : null;
}

/** A carrier at home in China alone, on a parcel that goes elsewhere: it sends the parcel off, and another delivers it. */
function sendsAbroad(carrier: CarrierId, destination: string | undefined): boolean {
  return !!destination && destination !== 'CN' && inChinaAlone(carrier);
}

/**
 * Who delivers when it isn't the carrier shown: the one the followed carrier names, else the one the parcel was handed
 * to. One that only sends the parcel off (`sendsAbroad`) is nobody the reader waits for.
 */
export function deliveringCarrierId(parcel: DeliveredParcel): CarrierId | null {
  return [namedDeliveryCarrier(parcel), activeTrackingCarrierId(parcel)].find((carrier) => carrier
    && carrier !== displayedCarrierId(parcel) && !sendsAbroad(carrier, parcel.destinationCountry)) ?? null;
}

/** The carrier its carrier names as delivering lists the parcel without a scan of its own: announced there only. */
function deliveryOnlyAnnounced(parcel: DeliveredParcel): boolean {
  const named = namedDeliveryCarrier(parcel);
  return !!parcel.deliveryAnnounced && !!named && named === deliveringCarrierId(parcel);
}

/**
 * The words of the card's line on who delivers (`deliveringCarrierId`): announced there and not received yet while the
 * carrier its carrier names lists the parcel without a scan of its own, else who delivers. A parcel delivered or
 * returned waits for no partner: a carrier that writes its delivered step on a schedule (GZYL) keeps the flag after
 * delivery only to say so (`scheduledDelivery`).
 */
export function deliveryLineKey(parcel: DeliveredParcel, stage: Stage | null | undefined):
  'parcel.deliveryAnnounced' | 'parcel.deliveryCarrier' {
  return deliveryOnlyAnnounced(parcel) && stage !== 'delivered' && stage !== 'returned' ? 'parcel.deliveryAnnounced' : 'parcel.deliveryCarrier';
}

/**
 * Carriers whose tracker writes the delivered step on a fixed schedule, with no signature or delivering carrier behind
 * it: GZYL, and Xinghe Freight, whose parcels GZYL's tracker writes in its own words.
 */
export const SCHEDULED_DELIVERIES: ReadonlySet<CarrierId> = new Set<CarrierId>(['gzyl', 'xinghe-freight']);

/**
 * Whether the parcel's delivered status is such a scheduled step: the reader is told so, and to ask the seller if
 * nothing came. A carrier it was handed to delivers for real, but not one that has it only as announced: the server
 * keeps that flag after a scheduled delivery (`delivery_announced`).
 */
export function scheduledDelivery(parcel: DeliveredParcel, stage: Stage | null | undefined): boolean {
  return stage === 'delivered' && SCHEDULED_DELIVERIES.has(displayedCarrierId(parcel))
    && (!deliveringCarrierId(parcel) || deliveryOnlyAnnounced(parcel));
}

/**
 * Whether the carrier that writes the parcel's route ahead (`writtenAheadBy`) shows on its site a delivery it wrote in
 * advance whose time has come (`writtenAheadEvents`), while no scan says the parcel arrived or went back: the reader is
 * told it is no real scan, and to ask the seller if nothing came, as for a scheduled delivery.
 */
export function writtenDelivery(parcel: { writtenAheadBy?: CarrierId; writtenAheadEvents?: readonly { stage: Stage }[] },
  stage: Stage | null | undefined): boolean {
  return !!parcel.writtenAheadBy && stage !== 'delivered' && stage !== 'returned'
    && !!parcel.writtenAheadEvents?.some((step) => step.stage === 'delivered');
}
