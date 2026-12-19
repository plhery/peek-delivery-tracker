import 'server-only';

import type { ApiShopLinkResponse, ApiShopWaitsResponse } from '../generated/apiContract';
import { shopDisplayName, shopPlatformName } from '../lib/shopNames';
import { HttpError, json, readJsonObject, requireService, requireUser, type ApiContext } from './api';
import { appPlatform } from './nativeVerification';
import { RateLimiter } from './rateLimit';
import { MOST_SHOP_LINKS, shopLinkNumbers, type Resolver } from './shopLinks';
import { followShopLinksSafely, keepShopWaits, textShopLinks, waitsFor } from './shopWaits';

/** A pasted or shared text is a message or a link, never a whole email. */
const MOST_TEXT = 4_000;
/** Each reading asks the shop's platform: an account reads a few links a day. */
const READS = { limit: 20, window: 600 };
const reads = new RateLimiter();

function requestText(body: Record<string, unknown>): string {
  const text = body.text;
  if (typeof text !== 'string' || !text.trim() || text.length > MOST_TEXT) throw new HttpError(400, 'Send the text holding the link');
  return text;
}

/**
 * What a text's shop links name, read for `key` (an account, or a visitor's network): the numbers and carriers, or
 * why a link named none. Nothing of the page or the link is answered. For an account (`userId`), a link that named
 * parcels is kept, and the parcels the reader adds from it within the day point to it (followShopLinks).
 */
export async function readShopLinks(context: ApiContext, key: string, resolve?: Resolver, userId?: string): Promise<Response> {
  const text = requestText(await readJsonObject(context.request));
  const retryAfter = reads.retryAfter(key, READS);
  if (retryAfter) throw new HttpError(429, 'Too many requests. Try again shortly.', { 'Retry-After': String(retryAfter) });
  const links = textShopLinks(text).length;
  const reading = links ? await shopLinkNumbers(text, resolve, [], appPlatform(context.request) ?? 'web') : { numbers: [], unresolved: [] };
  if (userId && reading.resolved && context.service) await followShopLinksSafely(context.service, userId, reading.resolved, [], '');
  const answer: ApiShopLinkResponse = {
    links: Math.min(links, MOST_SHOP_LINKS),
    parcels: reading.numbers.map(({ match }) => ({
      tracking_number: match.trackingNumber, carrier: match.carrier, confidence: match.confidence,
      ...match.trackingUrl ? { tracking_url: match.trackingUrl } : {},
    })),
    // A pasted text's links are platforms' pages and Amazon's short links: no redirect is followed for it.
    unresolved: reading.unresolved.flatMap(({ link, reason }) => (link.platform === 'redirect' ? [] : [{
      platform: link.platform,
      platform_name: shopPlatformName(link.platform),
      shop_name: shopDisplayName(link.shop),
      reason,
      waitable: reason !== 'unsupported' && waitsFor(link.platform),
    }])),
  };
  return json(answer);
}

/** Waits for the parcels of a text's shop links, for the signed-in account, each with an order that stands for it. */
export async function keepShopWaitsRoute(context: ApiContext): Promise<Response> {
  const user = requireUser(context);
  const body = await readJsonObject(context.request);
  const text = requestText(body);
  const label = typeof body.label === 'string' ? body.label : '';
  if ([...label].length > 80) throw new HttpError(400, 'Invalid label');
  const kept = await keepShopWaits(requireService(context), user.id, textShopLinks(text), label, { soon: true, addedBy: { by: 'hand' } });
  const answer: ApiShopWaitsResponse = { shop_waits: kept.waits, orders: kept.orders };
  return json(answer);
}
