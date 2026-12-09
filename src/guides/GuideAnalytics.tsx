'use client';

import { useEffect } from 'react';
import type { CountedListing } from '../assistants/setups';
import { holdsSignIn } from '../auth/savedSignIn';
import { startAnalytics, trackAction, trackScreen } from '../lib/analytics';

/**
 * Counts a visit to a guides page, under the page's own name. Reading a guide
 * is not opening the app, so it counts no app open. A reader with a sign-in
 * saved in this browser counts as an account, as the app would count them,
 * without asking the server. A link on the page to one of `listings`, an
 * assistant's page in its own directory that Peek counts, counts
 * `<event>-shown` once it comes into view and `<event>-open` as it is
 * followed, as Settings counts it ([ANALYTICS.md](../../docs/ANALYTICS.md)).
 */
export function GuideAnalytics({ screen, listings = [] }: { screen: string; listings?: readonly CountedListing[] }) {
  useEffect(() => {
    trackScreen(screen, holdsSignIn() ? 'account' : 'anonymous');
    void startAnalytics({ open: false });
  }, [screen]);
  useEffect(() => watchListings(listings), [listings]);
  return null;
}

/** Counts the page's links to `listings`, until the page goes. */
function watchListings(listings: readonly CountedListing[]): (() => void) | undefined {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].flatMap((link) => {
    const listing = listings.find(({ href }) => href === link.href);
    return listing ? [{ link, event: listing.event }] : [];
  });
  if (!links.length) return;
  const shown = new Set<string>();
  const show = (event: string) => {
    if (shown.has(event)) return;
    shown.add(event);
    trackAction(`${event}-shown`);
  };
  const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries) => {
    for (const entry of entries.filter(({ isIntersecting }) => isIntersecting)) {
      const found = links.find(({ link }) => link === entry.target);
      if (found) show(found.event);
    }
  });
  const stops = links.map(({ link, event }) => {
    const follow = () => trackAction(`${event}-open`);
    link.addEventListener('click', follow);
    if (observer) observer.observe(link);
    else show(event);
    return () => link.removeEventListener('click', follow);
  });
  return () => {
    observer?.disconnect();
    for (const stop of stops) stop();
  };
}
