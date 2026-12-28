import { useEffect, useLayoutEffect, useRef } from 'react';
import { parcelLinkIdFromPath } from '../peek/route';
import { countOpened } from './notificationOpen';

/**
 * A tap on a notification while Peek is open in a window. Loading the parcel's address there would lose what is typed in
 * that window, so the service worker first asks the open windows whether one opens it itself (public/push-sw.js): the
 * account's deliveries do for a parcel of their list, and a parcel's own page for that parcel. In any other window, and
 * for any other address, the worker loads the address.
 */
export const NOTIFICATION_ASK = 'sdt:notification-ask';
export const NOTIFICATION_OPEN = 'sdt:notification-open';

interface Deliveries {
  /** Whether the account's list has the parcel. */
  lists: (parcelId: string) => boolean;
  open: (parcelId: string) => void;
}

let shown: Deliveries | null = null;

/** The account's deliveries, while they are on the screen, open their parcels themselves; `null` for any others. */
export function useTappedParcels(deliveries: Deliveries | null): void {
  const latest = useRef(deliveries);
  useLayoutEffect(() => { latest.current = deliveries; });
  const here = deliveries !== null;
  useEffect(() => {
    if (!here) return;
    const own: Deliveries = {
      lists: (id) => latest.current?.lists(id) ?? false,
      open: (id) => latest.current?.open(id),
    };
    shown = own;
    return () => { if (shown === own) shown = null; };
  }, [here]);
}

/** What opens the address in this window as it stands, or null when only loading it does. */
function wayTo(url: URL): (() => void) | null {
  if (url.origin !== window.location.origin) return null;
  const link = parcelLinkIdFromPath(url.pathname);
  // The page of that very parcel is on the screen: there is nothing to open.
  if (link) return link === parcelLinkIdFromPath(window.location.pathname) ? () => undefined : null;
  const parcel = url.pathname === '/' ? url.searchParams.get('parcel') : null;
  const deliveries = shown;
  // A browser's own dialog, such as the year's card, lies over whatever a page opens.
  if (!parcel || !deliveries?.lists(parcel) || document.querySelector('dialog[open]')) return null;
  return () => {
    // A bubble, such as a Passport stamp's, would stay over it.
    if ('hidePopover' in HTMLElement.prototype) document.querySelectorAll<HTMLElement>(':popover-open').forEach((bubble) => bubble.hidePopover());
    deliveries.open(parcel);
  };
}

/** Answers the service worker's question, and opens what it then says was tapped. Returns the way to stop. */
export function answerNotificationTaps(): () => void {
  const worker = 'serviceWorker' in navigator ? navigator.serviceWorker : null;
  if (typeof worker?.addEventListener !== 'function') return () => undefined;
  const onMessage = (event: MessageEvent) => {
    const { type, url } = (event.data ?? {}) as { type?: unknown; url?: unknown };
    if ((type !== NOTIFICATION_ASK && type !== NOTIFICATION_OPEN) || typeof url !== 'string' || !URL.canParse(url)) return;
    const address = new URL(url);
    const open = wayTo(address);
    if (type === NOTIFICATION_ASK) {
      event.ports[0]?.postMessage(open !== null);
      return;
    }
    if (!open) return;
    countOpened(address.searchParams.get('opened'));
    open();
  };
  worker.addEventListener('message', onMessage);
  worker.startMessages?.();
  return () => worker.removeEventListener('message', onMessage);
}
