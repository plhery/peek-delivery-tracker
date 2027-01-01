import 'server-only';

import { carrierInfo, CARRIER_IDS, type CarrierId } from 'universal-parcel-scraper';
import { createAdapterRegistry } from '../adapterRegistry';
import type { Need } from './parcel';
import { adapterOf } from './pace';
import { CARRIER_PACE } from './settings';

/** A carrier the API can ask, as `GET /v1/carriers` gives it. */
export interface ShopCarrier {
  id: string;
  name: string;
  /** The countries it delivers in, as two letters; empty for one that says none. */
  countries: string[];
  /** What to send beside the number. `required` is what it shows nothing without; some ask it for some numbers only. */
  send: { field: Exclude<Need, 'carrier'>; required: boolean }[];
  /** It turns many requests away, so Peek asks it only so often in a day, all shops together. */
  limited: boolean;
}

const FIELD: Readonly<Record<string, Exclude<Need, 'carrier'>>> = { postcode: 'postcode', phoneDigits: 'phone_last4' };

function shopCarrier(id: CarrierId): ShopCarrier {
  const { name, countries, capabilities } = carrierInfo(id);
  const send = new Map<Exclude<Need, 'carrier'>, boolean>();
  for (const { field, optional } of capabilities.tracking.requirements ?? []) {
    const own = FIELD[field];
    if (own) send.set(own, (send.get(own) ?? false) || optional !== true);
  }
  return {
    id, name, countries: [...countries ?? []], send: [...send].map(([field, required]) => ({ field, required })), limited: CARRIER_PACE[adapterOf(id)]?.aDay !== undefined,
  };
}

/** One that shows a parcel to nobody without its private link, whatever the number. */
function byLinkAlone(id: CarrierId): boolean {
  return (carrierInfo(id).capabilities.tracking.requirements ?? [])
    .some(({ field, optional, whenTrackingNumber }) => field === 'trackingUrl' && !optional && !whenTrackingNumber);
}

let askable: ReadonlySet<string> | undefined;
let listed: ShopCarrier[] | undefined;

/** Whether the API can read a carrier itself: it asks no tracking service for the others. */
export function asksCarrier(id: string): boolean {
  if (!askable) {
    const registry = createAdapterRegistry();
    askable = new Set(CARRIER_IDS.filter((carrier) => registry.has(carrier) && !byLinkAlone(carrier)));
  }
  return askable.has(id);
}

/** The carriers the API can read, by name. */
export function shopCarriers(): ShopCarrier[] {
  return listed ??= CARRIER_IDS.filter(asksCarrier).map(shopCarrier).sort((a, b) => a.name.localeCompare(b.name, 'en'));
}
