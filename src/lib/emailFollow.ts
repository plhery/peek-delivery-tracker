import { optedOut } from './analytics';

/**
 * A delivery email's link to its parcel says it was followed from an email (`/?parcel=<id>&from=email`,
 * src/server/email/deliveryEmails.ts), with nothing of the reader's; the reminder of a last day to collect says so
 * (`from=email-last-day`). Following it counts once, as one more follow that day and nothing else
 * (`POST /api/public/email-follows`), the reminder's with `?last_day=1`, unless the reader asked not to be counted or a
 * program drives the browser. The mark is dropped from the address either way, so a reload or a shared address
 * counts nothing. A link from before the mark carries none and counts nothing.
 */
export function countEmailFollow(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const from = url.searchParams.get('from');
  if (from !== 'email' && from !== 'email-last-day') return;
  if (url.pathname === '/' && !optedOut()) {
    // A request that outlives the page; a count that cannot go is dropped.
    try {
      void fetch(`/api/public/email-follows${from === 'email' ? '' : '?last_day=1'}`, { method: 'POST', keepalive: true, credentials: 'omit' }).catch(() => undefined);
    } catch { /* No fetch: nothing to count with. */ }
  }
  url.searchParams.delete('from');
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
}
