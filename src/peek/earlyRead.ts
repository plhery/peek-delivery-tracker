import { isDemoBuild } from '../lib/buildMode';
import { CLIENT_INPUTS } from '../lib/clientInputs';
import { ENTRY_HINT_BOOTSTRAP, ENTRY_HINT_KEYS } from '../lib/entryHintConfig';

/** The first read of a parcel's link, started before the page's code was here. */
interface EarlyRead {
  id: string;
  startedAt: number;
  response: Promise<Response>;
}
declare global {
  interface Window { peekEarlyRead?: EarlyRead }
}

/** How long a read may take, as the page's own (links.ts). */
const EARLY_READ_MS = 30_000;
/** A page whose code took longer than this asks again: the parcel may have moved, and the read is about to give up. */
const EARLY_READ_FRESH_MS = 20_000;

/**
 * At a parcel's own address, asks for the parcel while the page's code is on its way: the very request the page makes
 * first (`readParcelLink`) for a link this browser doesn't know, which has no owner key to send. For a parcel it does
 * know, the page shows the device's copy at once and asks itself. A page out of sight or prerendered asks itself too.
 */
export const EARLY_READ_BOOTSTRAP = isDemoBuild ? '' : `try{const m=/^\\/p\\/([2-9A-HJ-NP-Za-km-z]{12})$/.exec(location.pathname);if(m&&!document.hidden&&!document.prerendering&&!(localStorage.getItem('${ENTRY_HINT_KEYS.deviceParcels}')||'').includes(m[1])){const response=fetch('/api/public/parcels/'+m[1],{headers:{'X-Peek-Inputs':'${CLIENT_INPUTS}'},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(${EARLY_READ_MS})});response.catch(()=>{});window.peekEarlyRead={id:m[1],startedAt:Date.now(),response}}}catch(e){}`;

/** The app's script that runs before the first paint, as a fixed text the page's security policy names by its hash (proxy.ts). */
export const PREPAINT_BOOTSTRAP = `${ENTRY_HINT_BOOTSTRAP}${EARLY_READ_BOOTSTRAP}`;

/**
 * The answer to the read started for this link, once; null when there was none, or the connection failed: the page asks
 * itself. One that waited its whole time without an answer fails, as the page's own would.
 */
export async function takeEarlyRead(id: string): Promise<Response | null> {
  const early = typeof window === 'undefined' ? undefined : window.peekEarlyRead;
  if (!early) return null;
  delete window.peekEarlyRead;
  if (early.id !== id || Date.now() - early.startedAt > EARLY_READ_FRESH_MS) return null;
  return early.response.catch((reason: unknown) => {
    if (reason instanceof DOMException && reason.name === 'TimeoutError') throw reason;
    return null;
  });
}

/** The page's first read is another one: what was started is for no later read, which would show it over a newer answer. */
export function dropEarlyRead(): void {
  delete window.peekEarlyRead;
}
