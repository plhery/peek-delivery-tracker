import { isDemoBuild } from '../lib/buildMode';
import { CLIENT_INPUTS } from '../lib/clientInputs';
import { ENTRY_HINT_BOOTSTRAP, ENTRY_HINT_KEYS } from '../lib/entryHintConfig';
import { OPENING_TIMES_BOOTSTRAP } from '../lib/openingTimesConfig';
import { STARTING_CODE_BOOTSTRAP } from '../lib/startingCode';
import { CLOCK_STORAGE_KEY } from '../lib/units';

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
 * The mark on the document of a parcel's page that says who reads it, for the card the server sent with it (`SentCard`),
 * which can't know: the stylesheet shows the card written for them before the page comes alive, and the page then does.
 */
export const SENT_CARD_MARK = 'sentCard';
/** The mark of a browser the card is not for: it is a stranger's, and this one has more to show. */
export const SENT_CARD_WITHHELD = 'withheld';
/** Any other reader, by the two things a card's words depend on: how many days they are ahead of UTC's, and their clock. */
export const sentCardReader = (day: number, use24HourTime: boolean) => `${day}h${use24HourTime ? 24 : 12}`;
export const SENT_CARD_READERS = [-1, 0, 1].flatMap((day) => [sentCardReader(day, true), sentCardReader(day, false)]);

/**
 * At a parcel's own address, before anything is painted:
 *
 * - Marks who reads it. A browser that keeps the parcel, a saved sign-in, and a link that brings words or a key in its
 *   `#` have more to show than a stranger's card, which the server can't know. The clock is told as the page does (i18n.tsx).
 * - Asks for the parcel while the page's code is on its way: the very request the page makes first (`readParcelLink`)
 *   for a link this browser doesn't know, which has no owner key to send. For a parcel it does know, the page shows
 *   the device's copy at once and asks itself. A page out of sight or prerendered asks itself too.
 */
export const EARLY_READ_BOOTSTRAP = isDemoBuild ? '' : `try{const m=/^\\/p\\/([2-9A-HJ-NP-Za-km-z]{12})$/.exec(location.pathname);if(m){const s=localStorage,known=(s.getItem('${ENTRY_HINT_KEYS.deviceParcels}')||'').includes(m[1]),d=new Date(),c=s.getItem('${CLOCK_STORAGE_KEY}');document.documentElement.dataset.${SENT_CARD_MARK}=known||location.hash.length>1||Array.from(s,(_,i)=>s.key(i)).some(k=>/^sb-.+-auth-token$/.test(k)&&s.getItem(k)&&s.getItem(k+'.signed-out')!=='true')?'${SENT_CARD_WITHHELD}':(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()))/864e5+'h'+(c==='12'||c==='24'?c:/^h2/.test(new Intl.DateTimeFormat(void 0,{hour:'numeric'}).resolvedOptions().hourCycle)?24:12);if(!known&&!document.hidden&&!document.prerendering){const response=fetch('/api/public/parcels/'+m[1],{headers:{'X-Peek-Inputs':'${CLIENT_INPUTS}'},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(${EARLY_READ_MS})});response.catch(()=>{});window.peekEarlyRead={id:m[1],startedAt:Date.now(),response}}}}catch(e){}`;

/** The app's script that runs before the first paint, as a fixed text the page's security policy names by its hash (proxy.ts). */
export const PREPAINT_BOOTSTRAP = `${STARTING_CODE_BOOTSTRAP}${ENTRY_HINT_BOOTSTRAP}${EARLY_READ_BOOTSTRAP}${OPENING_TIMES_BOOTSTRAP}`;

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
