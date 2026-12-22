import type { CarrierId } from '../types';
import { trackAction, type CarrierAskReason, type CarrierAskSpot } from './analytics';

/**
 * Which carriers this device tapped under "Do you know who delivers it?", until one's scans arrive: how often the
 * tapped carrier turns out to have the parcel is counted then, once a parcel (`parcel-carrier-ask-answered`).
 */
export const CARRIER_ASK_STORAGE_KEY = 'sdt.carrierAsk.v1'; // gitleaks:allow -- public localStorage name
/** Peek asks the carriers about a number for a month: a later answer no longer comes of the tap. */
const KEPT_MS = 30 * 24 * 60 * 60_000;
const MAX_PARCELS = 40;

interface Pick {
  carriers: CarrierId[];
  spot: CarrierAskSpot;
  reason: CarrierAskReason;
  at: number;
}

function picks(now: number): Record<string, Pick> {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(CARRIER_ASK_STORAGE_KEY) ?? 'null');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value as Record<string, Pick>)
      .filter(([, pick]) => Array.isArray(pick?.carriers) && now >= pick.at && now - pick.at < KEPT_MS));
  } catch {
    return {};
  }
}

function keep(entries: Record<string, Pick>): void {
  try {
    const latest = Object.entries(entries).slice(-MAX_PARCELS);
    if (latest.length) window.localStorage.setItem(CARRIER_ASK_STORAGE_KEY, JSON.stringify(Object.fromEntries(latest)));
    else window.localStorage.removeItem(CARRIER_ASK_STORAGE_KEY);
  } catch { /* Nothing is counted later. */ }
}

/** Notes the carrier a parcel's reader tapped, or chose in the picker behind the tap. */
export function noteCarrierPick(parcelId: string, carriers: readonly CarrierId[], spot: CarrierAskSpot, reason: CarrierAskReason, now = Date.now()): void {
  const others = picks(now);
  delete others[parcelId];
  keep({ ...others, [parcelId]: { carriers: [...carriers], spot, reason, at: now } });
}

/** Counts, once, whether the carrier whose scans arrived is the one tapped for the parcel. */
export function settleCarrierPick(parcelId: string, answered: CarrierId, now = Date.now()): void {
  const { [parcelId]: pick, ...others } = picks(now);
  if (!pick) return;
  keep(others);
  trackAction('parcel-carrier-ask-answered', pick.carriers.includes(answered) ? 'success' : 'error', pick.spot, pick.reason);
}
