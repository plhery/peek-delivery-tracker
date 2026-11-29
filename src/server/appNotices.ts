import 'server-only';

import type { ApiAppNotice, ApiAppNoticeText } from '../generated/apiContract';
import { errorType, logOperationalEvent } from './observability';
import { canonicalOrigin } from './siteHosts';
import type { SupabaseServiceClient } from './supabase';

/** The apps that show notices: each names itself in `X-Peek-App`. */
export const APP_NOTICE_PLATFORMS = ['iphone', 'ipad', 'mac', 'android'] as const;
export type AppNoticePlatform = (typeof APP_NOTICE_PLATFORMS)[number];

/** The app a request comes from, as its `X-Peek-App` header names it: `<platform> <version> <build>`. */
export interface PeekApp {
  platform: AppNoticePlatform;
  version: string;
  build: number;
}

/** A notice as `app_notices()` reads it from `private.app_notices`. */
export interface StoredAppNotice {
  id: string;
  /** English first, always there. */
  texts: readonly ApiAppNoticeText[];
  button: 'update' | 'website' | null;
  websitePath: string | null;
  platforms: readonly string[];
  versions: readonly string[] | null;
  minBuild: number | null;
  maxBuild: number | null;
  startsAt: number;
  endsAt: number;
}

/** How long the notices read are read again after. */
const FRESH_MS = 60_000;
/** Notices that could not be read again are kept this long, then taken for none. */
const KEPT_MS = 10 * 60_000;
/** The first read of a server waits this long at most before serving the list without one. */
const FIRST_READ_MS = 1_000;

let known: { at: number; notices: readonly StoredAppNotice[] } | undefined;
let reading: Promise<void> | undefined;

const PEEK_APP = /^(iphone|ipad|mac|android) (\d{1,4}(?:\.\d{1,4}){1,3}) (\d{1,9})$/;

/** The app named by the request's `X-Peek-App`, or null: a browser, an app too old to show notices, or a malformed one. */
export function peekApp(request: Request): PeekApp | null {
  const match = PEEK_APP.exec(request.headers.get('x-peek-app')?.trim() ?? '');
  if (!match) return null;
  return { platform: match[1] as AppNoticePlatform, version: match[2], build: Number(match[3]) };
}

/**
 * Reads the notices set (`app_notices`), at most once a minute per server, for an app that shows them; a browser's or an
 * older app's request reads nothing. Notices a minute old are served while the next are read; a server's first read is
 * waited for a second at most. Never throws: the list is served without a notice.
 */
export async function loadAppNotices(
  client: Pick<SupabaseServiceClient, 'appNotices'>,
  app: PeekApp | null,
  now = Date.now(),
): Promise<void> {
  if (!app || (known && now - known.at < FRESH_MS)) return;
  reading ??= client.appNotices().then(
    (notices) => { known = { at: now, notices }; },
    (error: unknown) => {
      logOperationalEvent('app_notices_unread', { error_type: errorType(error) }, 'warning');
      if (known && now - known.at >= KEPT_MS) known = undefined;
    },
  ).finally(() => { reading = undefined; });
  if (known) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([reading, new Promise<void>((resolve) => { timer = setTimeout(resolve, FIRST_READ_MS); })]);
  clearTimeout(timer);
}

/** Forgets the notices read, for tests. */
export function forgetAppNotices(): void {
  known = undefined;
  reading = undefined;
}

/** Whether a notice is aimed at this app, now: its platform, its version when the notice names some, and its build. */
export function aimedAt(notice: StoredAppNotice, app: PeekApp, now: number): boolean {
  return notice.startsAt <= now && now < notice.endsAt
    && notice.platforms.includes(app.platform)
    && (!notice.versions || notice.versions.includes(app.version))
    && (notice.minBuild === null || app.build >= notice.minBuild)
    && (notice.maxBuild === null || app.build <= notice.maxBuild);
}

/**
 * The notice an app shows at the top of its parcel list (`notice`), among those read (`loadAppNotices`): the newest
 * aimed at it. Its text in every language set, English first, and its button: the app's store page (`update`), or a
 * page of the site (`website`, with its address).
 */
export function servedAppNotice(app: PeekApp | null, request: Request, now = Date.now()): ApiAppNotice | undefined {
  const notice = app ? known?.notices.find((candidate) => aimedAt(candidate, app, now)) : undefined;
  if (!notice) return undefined;
  const served: ApiAppNotice = { id: notice.id, texts: [...notice.texts] };
  if (notice.button === 'update') return { ...served, button: 'update' };
  if (notice.button === 'website' && notice.websitePath) {
    const origin = canonicalOrigin() ?? new URL(request.url).origin;
    const url = new URL(notice.websitePath, origin);
    // Only a page of the site itself.
    if (url.origin === new URL(origin).origin) return { ...served, button: 'website', url: url.toString() };
  }
  return served;
}
