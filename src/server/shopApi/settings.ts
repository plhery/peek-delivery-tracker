import 'server-only';

/**
 * Whether this server runs the tracking API for shops (`PEEK_SHOP_API`, docs/SHOP_API.md): `off` unless it is set, where
 * its addresses are the site's 404 page; `invited`, where its pages answer whoever has their address, no page or search
 * engine names them, and only accounts invited by hand have keys; or `open` to every account.
 */
export type ShopApiMode = 'off' | 'invited' | 'open';

export function shopApiMode(env: NodeJS.ProcessEnv = process.env): ShopApiMode {
  const mode = env.PEEK_SHOP_API?.trim().toLowerCase();
  return mode === 'invited' || mode === 'open' ? mode : 'off';
}

/** Where shops call the API (`PEEK_SHOP_API_URL`), when it has a host of its own; otherwise `/v1` of the site. */
export function shopApiUrl(site: string | URL, env: NodeJS.ProcessEnv = process.env): string {
  const own = env.PEEK_SHOP_API_URL?.trim();
  try {
    return new URL(own || '/v1', site).href.replace(/\/$/, '');
  } catch {
    return new URL('/v1', site).href;
  }
}

/** Parcels a shop may send in 30 days, and all shops together: what the carriers can be asked beside the readers' checks. */
export const MOST_PARCELS_A_SHOP = 5_000;
export const MOST_PARCELS = 20_000;
/** Parcels one request may send. */
export const MOST_PARCELS_A_CALL = 100;
/** Requests a second for one shop, all its keys together. */
export const CALLS_A_SECOND = 10;

/**
 * Carriers that turn many requests away: the checks the API makes of each in a UTC day, so that the readers' parcels
 * keep theirs.
 */
export const DAILY_CHECKS: Readonly<Record<string, number>> = { fedex: 200, 'royal-mail': 300, usps: 600 };
