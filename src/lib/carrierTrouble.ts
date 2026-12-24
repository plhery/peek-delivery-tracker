import type { CarrierId, ParcelWithEvents } from '../types';
import { carrierInfo } from './carrierAnswers';
import type { ParcelTrackingLink } from './carriers';
import type { Translate } from './messages';

/** What keeps a parcel's carrier from telling Peek anything: its own site down, or (`refused`) its refusing every check. */
export interface CarrierTrouble {
  carrier: CarrierId;
  since: string;
  /** The carrier's own page for the number. */
  trackingUrl?: string;
  refused: boolean;
}

/** What the API serves of it: a site down comes first, as it is down for the reader too. */
export function carrierTrouble({ carrierOutage, carrierRefusal }: Pick<ParcelWithEvents, 'carrierOutage' | 'carrierRefusal'>): CarrierTrouble | undefined {
  return carrierOutage ? { ...carrierOutage, refused: false } : carrierRefusal ? { ...carrierRefusal, refused: true } : undefined;
}

/**
 * The carriers' pages a parcel's page lists under its number, without the one its words for `trouble` link already: a
 * carrier that refuses every check has its page there. One whose site is down keeps both.
 */
export function linksBesideTrouble(links: readonly ParcelTrackingLink[], trouble: CarrierTrouble | undefined): ParcelTrackingLink[] {
  return links.filter((link) => !(trouble?.refused && trouble.trackingUrl && link.role === 'active' && link.carrier.id === trouble.carrier));
}

/** The words of a parcel's card for it, and those of its page. */
export function carrierTroubleWords(trouble: CarrierTrouble, t: Translate, locale?: string): { chip: string; note: string } {
  const carrier = carrierInfo(trouble.carrier, locale).name;
  return trouble.refused ? { chip: t('attention.carrier_refusal', { carrier }), note: t('parcel.carrierRefusal', { carrier }) }
    : { chip: t('attention.carrier_outage', { carrier }), note: t('parcel.carrierOutage', { carrier }) };
}
