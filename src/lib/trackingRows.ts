import type { CarrierId } from '../types';
import { carrierInfo, latinName } from './carrierAnswers';
import type { Translate } from './messages';
import { namedDeliveryCarrier, type NamedDelivery } from './deliveringCarrier';

/** A carrier's or a tracking service's own page of a parcel, as the parcel's page lists it. */
export interface CarrierPageLink {
  carrier: { id: CarrierId };
  name: string;
  /** Missing until the carrier catalog, which writes it, is here (parcelAnswers.ts). */
  url?: string;
  role: 'active' | 'waiting' | 'history';
}

/** What a parcel's numbers and pages are told from. */
interface NumberedParcel extends NamedDelivery {
  carrier: CarrierId;
  trackingNumber: string;
  trackingUrl?: string;
  trackingSource?: CarrierId;
  activeTrackingNumber?: string;
  originalCarrier?: CarrierId;
  originalTrackingNumber?: string;
  originalTrackingUrl?: string;
}

export interface TrackingNumberRow {
  carrier: CarrierId;
  number: string;
  tracksAs?: true;
  merged?: true;
}

/** The scraper's rules on a parcel's own numbers and pages: as its catalog has them, or their light copy (parcelAnswers.ts). */
export interface NumberRules<Parcel, Link> {
  normalizeTrackingNumber(raw: string): string;
  trackingNumbers(parcel: Parcel): { carrier: CarrierId; number: string }[];
  trackingLinks(parcel: Parcel, locale?: string): Link[];
}

/** The carrier the followed one names as delivering (`namedDeliveryCarrier`), with the number it gave the parcel. */
function namedDelivery<Parcel extends NumberedParcel>(rules: NumberRules<Parcel, unknown>, parcel: Parcel) {
  const carrier = namedDeliveryCarrier(parcel);
  if (!carrier) return null;
  const number = parcel.deliveryTrackingNumber;
  return { carrier, number: number && !rules.trackingNumbers(parcel).some((held) => held.number === number) ? number : undefined };
}

/**
 * Distinct numbers, the followed one first, then the named delivering carrier's own, and last the number the followed
 * carrier tracks the parcel by when it is none of them. That one is `tracksAs`: a reference the carrier's search
 * resolved to a parcel, or a number typed with more or less than the carrier's own, shown so the reader can tell
 * which parcel the carrier answered for. A number merged into the parcel as the same parcel comes after them, as `merged`.
 */
export function trackingNumberRows<Parcel extends NumberedParcel>(rules: NumberRules<Parcel, unknown>,
  parcel: Parcel & NamedDelivery & { canonicalTrackingNumber?: string; mergedParcel?: { trackingNumber: string } }): TrackingNumberRow[] {
  const named = namedDelivery(rules, parcel);
  const numbers: TrackingNumberRow[] = [...rules.trackingNumbers(parcel), ...named?.number ? [{ carrier: named.carrier, number: named.number }] : []];
  const listed = (value: string) => numbers.some(({ number }) => rules.normalizeTrackingNumber(number) === rules.normalizeTrackingNumber(value));
  const canonical = parcel.canonicalTrackingNumber;
  if (canonical && !listed(canonical)) numbers.push({ carrier: numbers[0]!.carrier, number: canonical, tracksAs: true });
  const merged = parcel.mergedParcel?.trackingNumber;
  if (merged && !listed(merged)) numbers.push({ carrier: numbers[0]!.carrier, number: merged, merged: true });
  return numbers;
}

/**
 * What stands over a number: "Tracking number", or its carrier once a parcel has `several`, each with the carrier's Latin
 * name where the page says another, as the carrier's own site and its staff abroad may know it by that one alone; the
 * carrier that tracks the parcel by it (`tracksAs`); or that it is the other number of a merged parcel.
 */
export function numberLabel({ carrier, tracksAs, merged }: Omit<TrackingNumberRow, 'number'>, several: boolean, t: Translate, locale: string): string {
  if (merged) return t('detail.mergedNumber');
  const { name } = carrierInfo(carrier, locale);
  if (tracksAs) return t('detail.tracksAs', { carrier: name });
  return [several ? name : t('detail.trackingNumber'), latinName(carrier, locale)].filter(Boolean).join(' · ');
}

/** The followed carrier's page first, and then the named delivering carrier's, for its own number. */
export function trackingPageLinks<Parcel extends NumberedParcel, Link extends CarrierPageLink>(rules: NumberRules<Parcel | Pick<NumberedParcel, 'carrier' | 'trackingNumber'>, Link>,
  parcel: Parcel, locale?: string): Link[] {
  const links = rules.trackingLinks(parcel, locale);
  const named = namedDelivery(rules, parcel);
  if (!named?.number) return links;
  // The parcel is not followed there yet.
  return [...links, ...rules.trackingLinks({ carrier: named.carrier, trackingNumber: named.number }, locale)
    .filter((link) => link.carrier.id === named.carrier)
    .map((link) => ({ ...link, active: false, ready: false, role: 'waiting' as const }))];
}

/**
 * Each carrier's page under its own number: the followed page under the first number, and an earlier or a named
 * delivering carrier's under the number it gave the parcel. A page with no number of its own is `loose`, and follows them.
 */
export function trackingLinksByNumber<Link extends CarrierPageLink>(numbers: readonly TrackingNumberRow[], links: readonly Link[]) {
  const rows = numbers.map((entry) => ({ ...entry, links: [] as Link[] }));
  const loose: Link[] = [];
  for (const link of links) {
    const row = link.role === 'active' ? rows[0] : rows.slice(1).find((entry) => !entry.tracksAs && !entry.merged && entry.carrier === link.carrier.id);
    (row?.links ?? loose).push(link);
  }
  return { numbers: rows, loose };
}

/**
 * What a carrier's page is to the parcel, said beside its link: not ready yet, or an earlier journey. Under its own
 * number (`own`) a link needs no more words, unless its carrier does not know the number yet (`deliveryUnlisted`): its
 * page then opens on nothing, or on the carrier's home page (Colis Privé).
 */
export function trackingLinkNote(link: Pick<CarrierPageLink, 'role'>, parcel: { deliveryUnlisted?: boolean }, own: boolean):
  'detail.sourceWaiting' | 'detail.sourceHistory' | null {
  if (link.role === 'waiting') return !own || parcel.deliveryUnlisted ? 'detail.sourceWaiting' : null;
  return own || link.role === 'active' ? null : 'detail.sourceHistory';
}
