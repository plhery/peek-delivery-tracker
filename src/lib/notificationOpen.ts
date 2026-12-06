import { trackAction } from './analytics';
import { pushKind } from './pushKinds';

/**
 * A notification opened in this browser: the service worker marks the address it opens with the notification's kind
 * (`opened=push-<kind>`, public/push-sw.js). Counted once as `notification-open` with the kind as its `spot`, and the
 * mark is dropped from the address, so a reload or a shared address counts nothing.
 */
export function countNotificationOpen(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const opened = url.searchParams.get('opened');
  if (opened === null) return;
  const kind = opened.startsWith('push-') ? pushKind(opened.slice('push-'.length)) : undefined;
  if (kind) trackAction('notification-open', undefined, kind);
  url.searchParams.delete('opened');
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
}
