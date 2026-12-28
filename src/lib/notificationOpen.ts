import { trackAction } from './analytics';
import { pushKind } from './pushKinds';
import { WIDGET_OPENED } from './widgetBoard';

/** Counts what the mark of an address (`opened`) says was opened. A mark of no kind it knows counts nothing. */
export function countOpened(opened: string | null): void {
  const kind = opened?.startsWith('push-') ? pushKind(opened.slice('push-'.length)) : undefined;
  if (kind) trackAction('notification-open', undefined, kind);
  if (opened === WIDGET_OPENED.parcel) trackAction('widget-open', undefined, 'parcel');
  if (opened === WIDGET_OPENED.home) trackAction('widget-open', undefined, 'home');
}

/**
 * A notification opened in this browser: the service worker marks the address it opens with the notification's kind
 * (`opened=push-<kind>`, public/push-sw.js). Counted once as `notification-open` with the kind as its `spot`, and the
 * mark is dropped from the address, so a reload or a shared address counts nothing. A tap on the Widgets Board's widget
 * is marked the same way (`opened=widget-parcel`, `opened=widget-home`, src/lib/widgetBoardWorker.ts) and counts as
 * `widget-open`.
 */
export function countNotificationOpen(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const opened = url.searchParams.get('opened');
  if (opened === null) return;
  countOpened(opened);
  url.searchParams.delete('opened');
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
}
