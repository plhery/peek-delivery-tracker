import 'server-only';
import { logOperationalEvent } from './observability';
import { appStoreApp } from './siteSettings';

/*
 * The iPhone app's rating, for the landing. The App Store keeps a rating in each country's storefront and gives no
 * total, so the server asks every storefront's public lookup and weighs each average by the number of ratings behind
 * it. That is the figure App Store Connect shows for all countries together.
 */

/** The App Store's storefronts, by country. */
const STOREFRONTS = (
  'ae af ag ai al am ao ar at au az ba bb be bf bg bh bj bm bn bo br bs bt bw by bz ca cd cg ch ci cl cm cn co cr cv cy cz '
  + 'de dk dm do dz ec ee eg es fi fj fm fr ga gb gd ge gh gm gr gt gw gy hk hn hr hu id ie il in iq is it jm jo jp ke kg kh kn kr kw ky kz '
  + 'la lb lc lk lr lt lu lv ly ma md me mg mk ml mm mn mo mr ms mt mu mv mw mx my mz na ne ng ni nl no np nr nz om pa pe pg ph pk pl pt pw '
  + 'py qa ro rs ru rw sa sb sc se sg si sk sl sn sr st sv sz tc td th tj tm tn to tr tt tw tz ua ug us uy uz vc ve vg vn vu xk ye za zm zw'
).split(' ');

const CHECK_EVERY_MS = 12 * 60 * 60 * 1_000;
const RETRY_AFTER_MS = 30 * 60 * 1_000;
/** Storefronts asked at once. */
const TOGETHER = 4;
/** A round counts when no more than this many storefronts failed to answer: a total short of many of them would read too low. */
const MAY_FAIL = Math.floor(STOREFRONTS.length / 10);
/** The landing states a rating from here up. */
const STATED_FROM = 4;

interface Storefront { count: number; average: number }
interface Rating {
  /** The app it was read for. */
  id: string;
  storefronts: ReadonlyMap<string, Storefront>;
  checkedAt: number;
  ok: boolean;
}

let rating: Rating | null = null;
let checking: Promise<void> | null = null;

/** One storefront's rating: none where the app is not sold or nobody has rated it. */
async function storefront(id: string, code: string, fetcher: typeof fetch): Promise<Storefront> {
  // No parameter that changes with each check, unlike the version's lookup: Apple's CDN may answer with a rating up to a day old.
  const response = await fetcher(`https://itunes.apple.com/lookup?id=${id}&country=${code}`, {
    signal: AbortSignal.timeout(5_000), cache: 'no-store',
  });
  if (!response.ok) throw new Error(`The App Store answered HTTP ${response.status}`);
  const body: unknown = await response.json();
  const found = typeof body === 'object' && body !== null && 'results' in body && Array.isArray(body.results)
    ? (body.results as unknown[])[0] : undefined;
  const number = (name: string) => typeof found === 'object' && found !== null && name in found
    && typeof (found as Record<string, unknown>)[name] === 'number' ? (found as Record<string, number>)[name]! : 0;
  const count = number('userRatingCount');
  return count > 0 ? { count, average: number('averageUserRating') } : { count: 0, average: 0 };
}

async function check(id: string, now: number, fetcher: typeof fetch): Promise<void> {
  const before = rating?.id === id ? rating.storefronts : new Map<string, Storefront>();
  // A storefront that does not answer keeps the rating it last gave.
  const storefronts = new Map(before);
  let failed = 0;
  let next = 0;
  const ask = async () => {
    while (next < STOREFRONTS.length) {
      const code = STOREFRONTS[next]!;
      next += 1;
      try {
        storefronts.set(code, await storefront(id, code, fetcher));
      } catch {
        failed += 1;
      }
    }
  };
  await Promise.all(Array.from({ length: TOGETHER }, ask));
  const ok = failed <= MAY_FAIL;
  // After a round that failed, the rating read before it stays.
  rating = { id, storefronts: ok ? storefronts : before, checkedAt: now, ok };
  if (!ok) logOperationalEvent('app_store_rating_failed', { storefronts_failed: failed }, 'warning');
}

/**
 * The iPhone app's rating out of 5 across every storefront, to one decimal, as the landing states it: null until the
 * first round of lookups ends, for an app nobody has rated, and below 4. Read once every twelve hours; a round in
 * which too many storefronts fail keeps the last rating and is tried again after half an hour.
 *
 * `APP_STORE_RATING` states a rating instead, such as `4.8`, and nothing is asked; `off` states none. A site without
 * an iPhone app (`APP_STORE_ID`) has none either.
 */
export function appStoreRating(now = Date.now(), fetcher: typeof fetch = fetch, env: NodeJS.ProcessEnv = process.env): number | null {
  const app = appStoreApp(env);
  if (!app) return null;
  const stated = env.APP_STORE_RATING?.trim();
  if (stated) return /^[1-5](?:\.\d)?$/.test(stated) && Number(stated) <= 5 ? Number(stated) : null;
  const read = rating?.id === app.id ? rating : null;
  const due = !read || now - read.checkedAt >= (read.ok ? CHECK_EVERY_MS : RETRY_AFTER_MS);
  if (due && !checking) checking = check(app.id, now, fetcher).finally(() => { checking = null; });
  let count = 0;
  let sum = 0;
  for (const each of read?.storefronts.values() ?? []) {
    count += each.count;
    sum += each.count * each.average;
  }
  if (count === 0) return null;
  const average = Math.round((sum / count) * 10) / 10;
  return average >= STATED_FROM ? average : null;
}

/** Waits for a round of lookups under way. Tests only. */
export async function appStoreRatingDone(): Promise<void> {
  await checking;
}

/** Waits for a round of lookups under way, and forgets what was read. Tests only. */
export async function resetAppStoreRating(): Promise<void> {
  await checking;
  rating = null;
}
