import { useEffect, useRef } from 'react';

/** Edge answers a request it holds behind its bell by itself, one to two seconds after it was made. */
const SILENT_MS = 2_500;

/** Thrown in place of a reader's no: Edge showed no question, and put it behind the bell in its address bar. */
export class SilentRequestError extends Error {
  constructor() {
    super('Edge asked for notifications behind its bell');
    this.name = 'SilentRequestError';
  }
}

/** Desktop Edge, the one browser known to answer a request without showing it. */
export function mayStaySilent(userAgent = navigator.userAgent): boolean {
  return /\bEdg\//.test(userAgent);
}

/**
 * Asks the browser for notifications, unless they are allowed already. `silent` is true when Edge showed the reader
 * nothing: it left the permission open within seconds, and the reader never left the page for a question of Edge's.
 */
export async function askForNotifications(): Promise<{ permission: NotificationPermission; silent: boolean }> {
  if (Notification.permission === 'granted') return { permission: 'granted', silent: false };
  const asked = Date.now();
  let left = false;
  const leave = () => { left = true; };
  window.addEventListener('blur', leave);
  try {
    const permission = await Notification.requestPermission();
    return { permission, silent: permission === 'default' && mayStaySilent() && !left && Date.now() - asked < SILENT_MS };
  } finally {
    window.removeEventListener('blur', leave);
  }
}

/** Calls `then` once the reader allows notifications behind the bell, unless the component is gone by then. */
export function useOnceAllowed(): (then: () => void) => void {
  const waiting = useRef<AbortController | null>(null);
  useEffect(() => () => waiting.current?.abort(), []);
  return (then) => {
    waiting.current?.abort();
    const wait = new AbortController();
    waiting.current = wait;
    void navigator.permissions?.query({ name: 'notifications' }).then((status) => {
      status.addEventListener('change', () => {
        if (Notification.permission !== 'granted') return;
        wait.abort();
        then();
      }, { signal: wait.signal });
    }).catch(() => undefined);
  };
}
