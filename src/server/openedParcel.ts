import 'server-only';
import { headers } from 'next/headers';
import { userAgent } from 'next/server';
import { cache } from 'react';
import type { Locale } from '../lib/locale';
import { sentCard, type SentCard } from '../peek/parcel/sentCard';
import { captureOperationalError } from './observability';
import { viewParcel, wordingIn, type ViewedParcel } from './parcelLinkPreview';

/** How long a page someone is waiting for waits for the database: a read takes a few hundredths of this. */
const READ_MS = 250;

/**
 * Whether a browser is opening the page for someone to read. A program that previews a link, a crawler, a page fetched
 * ahead of a visit and the app's own fetches are not: they get the page without the card. Only a page being opened has
 * the mode `navigate`; one that comes through the service worker loses what it is for on the way.
 */
export function opensInBrowser(request: Headers): boolean {
  return request.get('sec-fetch-mode') === 'navigate' && ['document', 'empty'].includes(request.get('sec-fetch-dest') ?? '')
    && !request.has('sec-purpose') && !request.has('purpose') && !request.has('next-router-prefetch') && !request.has('rsc')
    && !userAgent({ headers: request }).isBot;
}

/** `answer`, or null once it took too long. */
function soon<T>(answer: Promise<T>, ms: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([answer, new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), ms); })]).finally(() => clearTimeout(timer));
}

/**
 * The parcel of the page being answered, as someone holding only the link sees it, read once for its metadata and its
 * card. A reader waits only so long for it; a preview program, which has nothing else to show, waits for the answer.
 */
export const openedParcel = cache(async (linkId: string): Promise<ViewedParcel | null> => {
  const request = await headers();
  const viewed = viewParcel(linkId, request);
  return opensInBrowser(request) ? soon(viewed, READ_MS) : viewed;
});

/**
 * The card a parcel's page is sent with, for the browser that opens it. Null leaves the page as it is without one, alike
 * for a link that leads nowhere, whatever the reason, a gift, a parcel whose card needs more than words, a client over
 * its allowance and a database that is slow or fails.
 */
export async function openedCard(linkId: string, locale: Locale, now = Date.now()): Promise<SentCard | null> {
  if (!opensInBrowser(await headers())) return null;
  const viewed = await openedParcel(linkId);
  if (!viewed) return null;
  try {
    return sentCard(viewed.view, { ...wordingIn(locale, now), doubted: viewed.doubted });
  } catch (error) {
    captureOperationalError(error, { component: 'parcel-links', operation: 'sent-card' });
    return null;
  }
}
