import 'server-only';
import { isLocale, tagLocale, type Locale } from '../lib/locale';
import { appStoreLiveVersion, versionAtLeast } from './appStoreRelease';
import { errorType, logOperationalEvent } from './observability';
import { siteName } from './siteSettings';
import type { AppDeviceBuild, SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

/*
 * Peek's iPhone and iPad app 1.1.20 (build 7272) closes as soon as a parcel's page opens; 1.1.21 fixes it. The Mac's
 * 1.1.20 has the same build and works. Each phone's and tablet's last build is kept (`app_device_builds`) from the
 * calls that name its notification token, and switches in `app_notice_switches` turn on what the server does with it:
 *
 * - `plain_taps`: a parcel's notification to a device on the build names no parcel, so a tap opens the list.
 * - `bug`: an iPhone or an iPad on the build is told once that this version has a bug and a fix is coming, while the
 *   App Store has no fix: when it calls (path b), before a parcel's notification goes to it (c), or by the sweep
 *   (a), which reaches those found before then.
 * - `fixed`: once the App Store's live version has the fix, each one that was told, or is still on the build, is
 *   told to update: once by the sweep, and again when one still on the build calls as it opens, 6 hours after the
 *   last time at the soonest (`open`). The build registers at each launch and shows a notification while open.
 *
 * A Mac, and a device whose kind is unknown (a link's alert alone does not say), is never told.
 */

export const APP_BUG = { builds: ['7272'] as readonly string[], fixedIn: '1.1.21' };

export type AppNotice = 'bug' | 'fixed';
export type AppNoticePath = 'a' | 'b' | 'c';
/** How long an iPhone still on the build that opens the app waits before it is told again to update. */
const FIXED_AGAIN_AFTER_MS = 6 * 60 * 60 * 1_000;
export type AppNoticeSwitch = 'plain_taps' | AppNotice;
export type AppDevice = 'iphone' | 'ipad' | 'mac' | 'android';
/** Sends an alert to `device` (its token and environment), replacing an earlier one under `collapseId`. */
export type AppSend = (device: JsonObject, payload: JsonObject, collapseId: string) => Promise<void>;

const COPY: Record<Locale, Record<`${AppNotice}_${'title' | 'body'}`, string>> = {
  en: {
    bug_title: 'A bug in this version of {{site}}',
    bug_body: 'It closes when you open a parcel. A fix is on its way, and we’ll tell you as soon as it’s out.',
    fixed_title: '{{site}} is fixed',
    fixed_body: 'Update {{site}} in the App Store to open your parcels again.',
  },
  de: {
    bug_title: 'Ein Fehler in dieser Version von {{site}}',
    bug_body: 'Die App schließt sich, wenn du ein Paket öffnest. Ein Update ist unterwegs, wir sagen dir Bescheid, sobald es da ist.',
    fixed_title: '{{site}} ist repariert',
    fixed_body: 'Aktualisiere {{site}} im App Store, um deine Pakete wieder zu öffnen.',
  },
  fr: {
    bug_title: 'Un bug dans cette version de {{site}}',
    bug_body: 'Elle se ferme quand tu ouvres un colis. Un correctif arrive, on te prévient dès qu’il est là.',
    fixed_title: '{{site}} est réparé',
    fixed_body: 'Mets à jour {{site}} dans l’App Store pour rouvrir tes colis.',
  },
  it: {
    bug_title: 'Un bug in questa versione di {{site}}',
    bug_body: 'Si chiude quando apri un pacco. Una correzione è in arrivo e ti avvisiamo appena è disponibile.',
    fixed_title: '{{site}} è stato sistemato',
    fixed_body: 'Aggiorna {{site}} dall’App Store per riaprire i tuoi pacchi.',
  },
  es: {
    bug_title: 'Un error en esta versión de {{site}}',
    bug_body: 'Se cierra al abrir un paquete. Hay una corrección en camino y te avisaremos en cuanto esté lista.',
    fixed_title: '{{site}} ya está arreglado',
    fixed_body: 'Actualiza {{site}} en el App Store para volver a abrir tus paquetes.',
  },
  pt: {
    bug_title: 'Um erro nesta versão do {{site}}',
    bug_body: 'Fecha-se quando abres uma encomenda. Vem aí uma correção e avisamos-te assim que estiver disponível.',
    fixed_title: 'O {{site}} já está corrigido',
    fixed_body: 'Atualiza o {{site}} na App Store para voltares a abrir as tuas encomendas.',
  },
  'pt-br': {
    bug_title: 'Um bug nesta versão do {{site}}',
    bug_body: 'O app fecha quando você abre uma encomenda. A correção está a caminho e avisamos assim que sair.',
    fixed_title: 'O {{site}} foi corrigido',
    fixed_body: 'Atualize o {{site}} na App Store para abrir suas encomendas de novo.',
  },
  pl: {
    bug_title: 'Błąd w tej wersji {{site}}',
    bug_body: 'Aplikacja zamyka się po otwarciu przesyłki. Poprawka jest w drodze, damy ci znać, gdy będzie gotowa.',
    fixed_title: '{{site}} jest naprawiony',
    fixed_body: 'Zaktualizuj {{site}} w App Store, aby znów otwierać przesyłki.',
  },
  ru: {
    bug_title: 'Ошибка в этой версии {{site}}',
    bug_body: 'Приложение закрывается, когда вы открываете посылку. Исправление уже в пути, мы сообщим, как только оно выйдет.',
    fixed_title: '{{site}} исправлен',
    fixed_body: 'Обновите {{site}} в App Store, чтобы снова открывать посылки.',
  },
  uk: {
    bug_title: 'Помилка в цій версії {{site}}',
    bug_body: 'Застосунок закривається, коли ви відкриваєте посилку. Виправлення вже готується, ми повідомимо, щойно воно вийде.',
    fixed_title: '{{site}} виправлено',
    fixed_body: 'Оновіть {{site}} в App Store, щоб знову відкривати посилки.',
  },
  zh: {
    bug_title: '这个版本的 {{site}} 有错误',
    bug_body: '打开包裹时 App 会闪退。修复版本正在路上，一发布我们就通知你。',
    fixed_title: '{{site}} 已修复',
    fixed_body: '在 App Store 更新 {{site}}，即可重新打开包裹。',
  },
};

/** What a device is, from the name an account's registration gives: iOS 16 and later name an iPhone or an iPad so. */
export function appDevice(transport: string, deviceName: unknown): AppDevice | null {
  if (transport !== 'apns') return 'android';
  const name = typeof deviceName === 'string' ? deviceName.trim() : '';
  if (!name) return null;
  if (name === 'iPhone' || name === 'iPod touch') return 'iphone';
  return name === 'iPad' ? 'ipad' : 'mac';
}

/** A notice's alert, which names no parcel: a tap opens the list. */
export function appNoticePayload(notice: AppNotice, language: unknown): JsonObject {
  const locale = typeof language === 'string' ? (isLocale(language) ? language : tagLocale(language)) ?? 'en' : 'en';
  const site = siteName();
  const text = (field: 'title' | 'body') => COPY[locale][`${notice}_${field}`].replaceAll('{{site}}', site);
  return { aps: { alert: { title: text('title'), body: text('body') }, sound: 'default' } };
}

/** Whether the App Store's live version has the fix. */
export function fixLive(now = Date.now(), fetcher: typeof fetch = fetch): boolean {
  const version = appStoreLiveVersion(now, fetcher);
  return version !== null && versionAtLeast(version, APP_BUG.fixedIn);
}

const SWITCHES: readonly AppNoticeSwitch[] = ['plain_taps', 'bug', 'fixed'];
const SWITCHES_FOR_MS = 30_000;
let switches: { at: number; on: ReadonlySet<AppNoticeSwitch> } | null = null;

/** The switches that are on, read again every 30 seconds; the last ones read when the database does not answer. */
export async function appNoticeSwitches(client: SupabaseServiceClient, now = Date.now()): Promise<ReadonlySet<AppNoticeSwitch>> {
  if (switches && now - switches.at < SWITCHES_FOR_MS) return switches.on;
  try {
    const named = await client.appNoticeSwitches();
    switches = { at: now, on: new Set(SWITCHES.filter((name) => named.includes(name))) };
  } catch (error) {
    logOperationalEvent('app_notice_switches_failed', { error: errorType(error) }, 'warning');
    switches = { at: now, on: switches?.on ?? new Set() };
  }
  return switches.on;
}

/** Forgets the switches read. Tests only. */
export function resetAppNoticeSwitches(): void {
  switches = null;
}

const phoneOrTablet = (row: AppDeviceBuild) => row.device === 'iphone' || row.device === 'ipad';
const onBuggyBuild = (row: AppDeviceBuild) => APP_BUG.builds.includes(row.build);

/** Sends `notice` to `row`'s device once it claims it: when it never went, or for `fixed` before `again` as well. */
async function sendNotice(
  client: SupabaseServiceClient, send: AppSend, row: AppDeviceBuild, notice: AppNotice, path: AppNoticePath | 'fixed' | 'open',
  again?: string,
): Promise<boolean> {
  try {
    const claimed = again ? await client.claimAppNotice(row.token, notice, null, again)
      : await client.claimAppNotice(row.token, notice, notice === 'bug' ? path : null);
    if (!claimed) return false;
    if (notice === 'bug') row.bug_notice_at = new Date().toISOString();
    else row.fixed_notice_at = new Date().toISOString();
    // At most once: a send that fails is not tried again.
    await send({ token: row.token, environment: row.environment }, appNoticePayload(notice, row.locale), `app-${notice}`);
    logOperationalEvent('app_notice_sent', { device_id: row.device_id, build: row.build, notice, path });
    return true;
  } catch (error) {
    logOperationalEvent('app_notice_failed', { device_id: row.device_id, build: row.build, notice, path, error: errorType(error) }, 'warning');
    return false;
  }
}

/** Sends the first notice to `row`'s device if it is due. Never throws. */
export async function sendBugNotice(
  client: SupabaseServiceClient, send: AppSend, row: AppDeviceBuild, path: AppNoticePath,
  on: ReadonlySet<AppNoticeSwitch>, now = Date.now(),
): Promise<boolean> {
  if (!on.has('bug') || !phoneOrTablet(row) || !onBuggyBuild(row) || row.bug_notice_at || fixLive(now)) return false;
  return await sendNotice(client, send, row, 'bug', path);
}

/**
 * Tells an iPhone or iPad still on the build to update as it calls, once the fix is live, when it was not told in the
 * last 6 hours (`open`): it calls as it opens, and the notice shows while it is open.
 */
export async function sendFixedOnOpen(
  client: SupabaseServiceClient, send: AppSend, row: AppDeviceBuild, on: ReadonlySet<AppNoticeSwitch>, now = Date.now(),
): Promise<boolean> {
  if (!on.has('fixed') || !phoneOrTablet(row) || !onBuggyBuild(row) || !fixLive(now)) return false;
  if (now - Date.parse(row.fixed_notice_at ?? '') < FIXED_AGAIN_AFTER_MS) return false;
  return await sendNotice(client, send, row, 'fixed', 'open', new Date(now - FIXED_AGAIN_AFTER_MS).toISOString());
}

/**
 * Keeps the build a call came from for the token it names, and tells the device of the bug if it is due (path b), or
 * to update again once the fix is live (`open`).
 * `device` is left as it was when the call does not say. Never throws: the call goes on without it.
 */
export async function recordAppBuild(
  client: SupabaseServiceClient,
  send: AppSend | null,
  values: {
    token: string; transport: string; environment: string; locale: string;
    build: string | null; device?: AppDevice | null; deviceId?: string;
  },
): Promise<void> {
  if (!values.build) return;
  try {
    const row = await client.recordAppDeviceBuild({
      token: values.token,
      transport: values.transport,
      environment: values.environment,
      locale: values.locale,
      build: values.build,
      seen_at: new Date().toISOString(),
      ...values.device ? { device: values.device } : {},
      ...values.deviceId ? { device_id: values.deviceId } : {},
    });
    if (!send || values.transport !== 'apns' || !onBuggyBuild(row)) return;
    const on = await appNoticeSwitches(client);
    await sendBugNotice(client, send, row, 'b', on);
    await sendFixedOnOpen(client, send, row, on);
  } catch (error) {
    logOperationalEvent('app_build_record_failed', { error: errorType(error) }, 'warning');
  }
}

/** What is known of the devices a dispatch is about to notify that are on a build with the bug, by token. */
export async function buggyDevices(client: SupabaseServiceClient, tokens: readonly string[]): Promise<Map<string, AppDeviceBuild>> {
  const hex = [...new Set(tokens.filter((token) => /^[0-9a-f]{16,512}$/.test(token)))];
  if (!hex.length) return new Map();
  const on = await appNoticeSwitches(client);
  if (!on.has('plain_taps') && !on.has('bug')) return new Map();
  return new Map((await client.appDeviceBuilds(hex, APP_BUG.builds)).map((row) => [row.token, row]));
}

/**
 * Before a parcel's notification goes to a device on a build with the bug: the first notice if it is due (path c).
 * Answers whether the parcel's notification must name no parcel, so that a tap opens the list: on any device but a
 * Mac, where the parcel opens.
 */
export async function beforeParcelNotification(
  client: SupabaseServiceClient, send: AppSend, row: AppDeviceBuild | undefined,
): Promise<boolean> {
  if (!row) return false;
  const on = await appNoticeSwitches(client);
  await sendBugNotice(client, send, row, 'c', on);
  return on.has('plain_taps') && row.device !== 'mac';
}

/** A parcel's notification without what opens its parcel or link: a tap opens the list. */
export function withoutParcel(payload: JsonObject): JsonObject {
  const rest = { ...payload };
  delete rest.parcel_id;
  delete rest.link_id;
  return rest;
}

const SWEEP_EVERY_MS = 30_000;
const FORGET_AFTER_MS = 90 * 24 * 60 * 60 * 1_000;
const FORGET_EVERY_MS = 60 * 60 * 1_000;
let swept = 0;
let forgotten = 0;

/**
 * Sends the notices nothing else did, every 30 seconds at most: the first to the iPhones and iPads found on the build
 * before (path a), the second once the fix is live. Forgets builds unseen for 90 days once an hour.
 */
export async function sweepAppNotices(client: SupabaseServiceClient, send: AppSend | null, now = Date.now()): Promise<number> {
  if (!send || now - swept < SWEEP_EVERY_MS) return 0;
  swept = now;
  let sent = 0;
  if (now - forgotten >= FORGET_EVERY_MS) {
    forgotten = now;
    try {
      await client.forgetAppDeviceBuilds(new Date(now - FORGET_AFTER_MS).toISOString());
    } catch (error) {
      logOperationalEvent('app_build_retention_failed', { error: errorType(error) }, 'warning');
    }
  }
  const on = await appNoticeSwitches(client, now);
  try {
    if (on.has('bug') && !fixLive(now)) {
      for (const row of await client.pendingAppNotices('bug', APP_BUG.builds)) {
        if (await sendBugNotice(client, send, row, 'a', on, now)) sent += 1;
      }
    }
    if (on.has('fixed') && fixLive(now)) {
      for (const row of await client.pendingAppNotices('fixed', APP_BUG.builds)) {
        if (phoneOrTablet(row) && !row.fixed_notice_at && await sendNotice(client, send, row, 'fixed', 'fixed')) sent += 1;
      }
    }
  } catch (error) {
    logOperationalEvent('app_notice_sweep_failed', { error: errorType(error) }, 'warning');
  }
  return sent;
}

/** Lets the next sweep run at once. Tests only. */
export function resetAppNoticeSweep(): void {
  swept = 0;
  forgotten = 0;
}
