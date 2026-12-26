import { isDemoBuild } from './buildMode';
import { ENTRY_FRAME_ATTRIBUTE, ENTRY_HINT_ATTRIBUTE, ENTRY_HINT_LANDING_PATHS } from './entryHintConfig';

/**
 * How long pages take to open for their readers ([ANALYTICS.md](../../docs/ANALYTICS.md)). It is counted for the time
 * PRIVACY.md says so, and no other: the window and the notice's sentences come and go in one commit, which a test holds
 * them to (openingTimes.test.ts). Nothing is measured without a window, before it or after it.
 */
export interface OpeningWindow { from: string; to: string }
export const OPENING_WINDOW: OpeningWindow | null = null;

/** The pages measured: a parcel's link, the front door, a carrier's page and the deliveries of someone signed in. */
export const OPENING_PAGES = ['parcel', 'front', 'carrier', 'list'] as const;
export type OpeningPage = typeof OPENING_PAGES[number];
export const OPENING_DEVICES = ['phone', 'computer'] as const;
/** Whether the browser fetched the page's code (`first`) or had some of it kept from an earlier page (`again`). */
export const OPENING_VISITS = ['first', 'again'] as const;

/** Where each range of time ends and the next begins, in milliseconds: range 0 is anything below the first. */
export const OPENING_BOUNDS = [200, 500, 1_000, 2_000, 3_000, 4_000, 5_000, 10_000] as const;
/** In place of a range: the reader left, or put the page out of sight, before the moment came. */
export const OPENING_LEFT = OPENING_BOUNDS.length + 1;
/** One opening in ten is measured, drawn by chance each time, and every one of the deliveries, which open less often. */
export const OPENING_SHARE = 0.1;

/** What the page's first script leaves for the page's code (openingTimes.ts). */
export interface Opening {
  page: OpeningPage;
  /** When the page's answer stood, in milliseconds from the start of the opening. */
  shown?: number;
  /** The answer came with the page as the server sent it: it stood at the first paint. */
  sent?: boolean;
  /** When its buttons worked. */
  works?: number;
  /** Sends what is known, once; `count: false` gives the measure up. */
  end: (count?: boolean) => void;
}
declare global {
  interface Window { peekOpening?: Opening }
}

const landing = ENTRY_HINT_LANDING_PATHS.map((path) => path.slice(1)).join('|');

/**
 * The measure of one opening, in the page's first script, after the marks of `ENTRY_HINT_BOOTSTRAP` and
 * `EARLY_READ_BOOTSTRAP`: a reader may leave before the page's code is here. It draws whether to measure, under the
 * opt-outs of `optedOut` (analytics.ts), and sends the page's kind and three ranges to `/api/public/opening-times`
 * when the page's code has told both moments (openingTimes.ts), or as the reader leaves. Nothing is kept on the device.
 * A page opened out of sight or prerendered, or one a browser can't time, is not measured.
 */
export function openingTimesBootstrap(counted: OpeningWindow | null): string {
  if (!counted || isDemoBuild) return '';
  return `try{(()=>{const w=window,d=document,h=d.documentElement.dataset,v=navigator,s=localStorage,p=location.pathname,`
    + `n=performance.getEntriesByType('navigation')[0],`
    + `g=/^\\/p\\/[2-9A-HJ-NP-Za-km-z]{12}$/.test(p)?'parcel':/^(?:\\/[a-z-]+)?\\/carriers\\/[^/]+$/.test(p)?'carrier':p==='/'&&h.${ENTRY_HINT_ATTRIBUTE}==='app'?h.${ENTRY_FRAME_ATTRIBUTE}===void 0?'':'list':/^\\/(?:${landing})?$/.test(p)?'front':'';`
    + `if(!g||Date.now()<${Date.parse(counted.from)}||Date.now()>=${Date.parse(counted.to)}||!(n&&n.responseStart>0)||n.responseStatus>=400||!w.PerformancePaintTiming||d.hidden||d.prerendering`
    + `||g!=='list'&&Math.random()>=${OPENING_SHARE}`
    + `||s.getItem('sdt.analytics.enabled')==='false'||s.getItem('umami.disabled')==='1'||v.doNotTrack==='1'||v.globalPrivacyControl===true||v.webdriver||screen.width===1280&&screen.height===1200)return;`
    + `let done=false;const range=t=>t===void 0?${OPENING_LEFT}:[${OPENING_BOUNDS.join()}].filter(b=>t>=b).length,`
    + `o=w.peekOpening={page:g,sent:g==='front'||g==='carrier',end(count=true){if(done)return;done=true;if(!count)return;`
    + `const f=performance.getEntriesByName('first-contentful-paint')[0],`
    + `card=o.sent||g==='parcel'&&d.querySelector('.peekp-sent[data-readers~="'+h.sentCard+'"]');`
    + `fetch('/api/public/opening-times',{method:'POST',keepalive:true,credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({page:g,`
    + `device:Math.min(screen.width,screen.height)<600?'phone':'computer',`
    + `visit:performance.getEntriesByType('resource').some(e=>e.name.includes('/_next/static/')&&e.transferSize===0)?'again':'first',`
    + `answered:range(n.responseStart),shown:range(o.shown??(card?f?f.startTime:o.works:void 0)),works:range(o.works)})}).catch(()=>{})}};`
    + `addEventListener('pagehide',()=>o.end());d.addEventListener('visibilitychange',()=>{if(d.hidden)o.end()})})()}catch(e){}`;
}
export const OPENING_TIMES_BOOTSTRAP = openingTimesBootstrap(OPENING_WINDOW);
