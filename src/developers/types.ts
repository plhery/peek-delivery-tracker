import type { EventPlace, Stage } from '../types';

/** What the pages on the tracking API and the server tell each other (`/api/developers/…`). Its own API is `contracts/shop-api.json`. */

export type ShopNeed = 'postcode' | 'phone_last4' | 'carrier';
export type ShopEnded = 'delivered' | 'returned' | 'not_found' | 'silent';

/** A parcel as the API gives it and as a call carries it. */
export interface ApiParcel {
  id: string;
  number: string;
  reference: string | null;
  label: string | null;
  status: Stage;
  carrier: string | null;
  carriers: string[];
  needs: ShopNeed[];
  expected: string | null;
  expected_from: string | null;
  pickup_point: string | null;
  pickup_until: string | null;
  scan: { at: string; place: string | null; status: Stage; text: string } | null;
  scans: { at: string; place: string | null; status: Stage; text: string }[];
  ended: ShopEnded | null;
  version: number;
  test: boolean;
  created_at: string;
  updated_at: string;
  last_checked_at: string | null;
  last_answer_at: string | null;
}

/** A parcel on the account's pages, with the names a list shows. */
export interface ListedParcel {
  parcel: ApiParcel;
  carrierName: string | null;
  /** The carrier that asks for `needs`, when one does. */
  askedBy: string | null;
}

/** A scan whose place is known, for the map. */
export interface RouteScan { at: string; status: Stage; text: string; place: EventPlace }

/** `GET /api/developers/parcels/<id>`: a parcel, the calls about it, newest first, and where it went, oldest first. */
export interface ShopParcelPage extends ListedParcel {
  calls: ShopCallEntry[];
  route: RouteScan[];
}

export interface ShopKey {
  id: string;
  mode: 'live' | 'test';
  /** Its last four characters. */
  hint: string;
  /** The whole key, of a test key alone. */
  key: string | null;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface ShopPack {
  id: string;
  source: 'free' | 'grant' | 'purchase';
  parcels: number;
  left: number;
  priceCents: number | null;
  currency: 'eur' | 'usd' | null;
  createdAt: string;
  expiresAt: string;
  refundedAt: string | null;
}

export interface ShopCallbackSettings {
  url: string;
  answeredAt: string | null;
  /** Since when the server gives no answer, null while it answers. */
  failingSince: string | null;
  /** When Peek tries the next waiting call, and until when it tries the oldest. */
  nextTryAt: string | null;
  triesUntil: string | null;
  waiting: number;
  /** Until when the secret before this one signs too. */
  oldSecretUntil: string | null;
}

export interface Shop {
  left: number;
  /** Whether the pack runs low, as Peek's email says it: a fifth left, or a twentieth. */
  low: boolean;
  /** What is left at the shop's pace, such as "about 3 days". */
  pace: string | null;
  keys: ShopKey[];
  /** Whether a live key was ever made, which ends the set-up. */
  live: boolean;
  callback: ShopCallbackSettings | null;
  parcels: { following: number; needs: number; ended: number };
  callsToday: { made: number; failed: number };
  packs: ShopPack[];
}

/** `GET /api/developers`. */
export interface ShopAccount {
  /** Whether this account can use the API: everyone once it is open, invited shops before. */
  allowed: boolean;
  shop: Shop | null;
  /** Where the API is called, without a slash at the end. */
  apiUrl: string;
  /** Whether packs can be bought. */
  onSale: boolean;
}

/** A call Peek made to the shop's server, or will make. */
export interface ShopCallEntry {
  id: string;
  parcelId: string;
  reference: string | null;
  number: string;
  type: 'parcel.updated' | 'parcel.needs_input' | 'parcel.ended';
  status: Stage;
  /** What the call told of the parcel besides: its carrier, what that asks for, its newest scan, why Peek stopped looking. */
  carrier: string | null;
  needs: ShopNeed[];
  text: string | null;
  ended: ShopEnded | null;
  state: 'waiting' | 'sending' | 'answered' | 'failed';
  attempts: number;
  createdAt: string;
  triedAt: string | null;
  nextTryAt: string | null;
  /** What the server answered last, and how fast. */
  answer: number | null;
  error: string | null;
  ms: number | null;
}

/** What a trial call got. */
export interface TrialAnswer { ok: boolean; status: number | null; ms: number; error: string | null }

/** A refusal of these addresses: `error` is for the reader, `code` for the page. */
export interface ShopRefusal { error: string; code?: string; field?: string }

/** The packs, by price: the same figure in euros and dollars. */
export const PACKS = [
  { parcels: 500, price: 29 },
  { parcels: 2_000, price: 89 },
  { parcels: 10_000, price: 349 },
] as const;
export const FREE_PARCELS = 50;
