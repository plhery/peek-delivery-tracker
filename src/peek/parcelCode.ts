import { laterCode } from '../lib/laterCode';
import type { ParcelLinkView } from './links';

/**
 * A parcel's own page: the history, the map and the sheets a first visit to the landing does not need to come alive. A
 * parcel's address, which starts with `parcelStart`, asks for it at once (ParcelClientApplication.tsx); the front door,
 * once its own code is here (PeekRoot.tsx).
 */
export const parcelCode = laterCode(() => import('./ParcelScreens'), () => false);

/**
 * What the page of a few parcels needs besides (`asksReader`). It comes with the carrier catalog, which the page of any
 * other parcel is drawn without; an owner's page, which may ask later, has it once the catalog is here.
 */
export const catalogParts = laterCode(() => import('./parcel/CatalogParts'), () => false);

/** Whether the parcel has no carrier, or its carrier asks for something: its page needs `catalogParts`. */
export function asksReader({ parcel, link }: ParcelLinkView): boolean {
  return parcel.carrier === 'unknown' || !!link.inputNeeded || !!link.inputSuggested || !!parcel.providerInputNeeded || !!parcel.phoneDigitsRefused
    || !!parcel.syncError?.startsWith('carrier:');
}

/** A page that goes on without the code it asked for. */
export const goOn = () => undefined;

/**
 * The page's first part, which a parcel's address brings along (ParcelClientApplication.tsx): it reads the link, and
 * draws the parcel's card before `parcelCode` is here. No other page has it apart.
 */
export const parcelStart: { ParcelEntry?: typeof import('./ParcelEntry').ParcelEntry } = {};
