import 'server-only';

import { captureOutgoingEmailLimit, errorType, inBackgroundScope, logOperationalEvent, type OutgoingEmailLimit } from '../observability';
import type { CountedEmails, SupabaseServiceClient } from '../supabase';

/**
 * The limits on the emails Peek sends, reported to Sentry: Peek's caps on delivery emails and the mail service's
 * refusals as they happen (`DeliveryEmailService`), and, from this watch, sign-in codes Auth could not send and a day
 * whose sends pass the warning line. Delivery emails and sign-in codes share a mail service's allowance, and the line
 * counts both, unless they go through two services: `OUTGOING_EMAILS_WARNING_COUNTS` then names the kind whose
 * service has the allowance (docs/DEPLOYMENT.md).
 */

/** Each kind is reported at most once in this time by a server: its issue's events then say how long it lasted. */
export const REPORT_EVERY_MS = 60 * 60_000;
/** How often the watch looks at the day's sends and at Auth's failed sends. */
export const WATCH_EVERY_MS = 10 * 60_000;
/** A log line reaches Loki a little after its time: each look reaches this far into the one before. */
const LATE_MS = 60_000;
/** The first look after a start, such as a deploy's, once the server has settled. */
const FIRST_LOOK_MS = 60_000;
/** The free plan's 100 emails a UTC day, with a day or two's growth to spare. */
export const DEFAULT_WARNING_PER_DAY = 80;
/** The failed sends one look reads; past it, the report says "at least". */
const FAILED_SENDS_READ = 100;

/**
 * Auth's requests that send an email and ended in a server error: Auth sent no code. Its log lines reach Loki through
 * Alloy, which keeps only its warnings and errors (docs/OBSERVABILITY.md, "Logs").
 */
export const FAILED_SENDS_QUERY = '{app="delivery-tracker-auth"} |= "request completed" | json | __error__="" | status >= 500'
  + ' | path =~ "/(otp|magiclink|recover|resend|signup|invite)"';

/**
 * The mail service's refusals of the address itself, made up or mistyped: Resend's "Invalid `to` field", such as for
 * an example.com address, its "Invalid recipient address" for one it cannot read as an address, and SMTP's 5.1.1,
 * 5.1.2, 5.1.3 and 5.1.10 for a mailbox, domain or address that takes no mail. The sender's typo, not a code Peek failed
 * to send: counted in the logs, never reported.
 */
const REFUSED_ADDRESS = /invalid [`'"]?to[`'"]? field|invalid recipient address|\b5\.1\.(?:1|2|3|10)\b/i;

/** One of Auth's failed sends, by the fields of its log line that Loki gives back. */
type FailedSend = { stream?: Record<string, string>; values?: unknown[] };

/**
 * Whether a send failed for the reader's address. Auth's own mailer refuses some addresses too, before the mail service
 * sees them, such as one that starts with a dot. It says the same of a sender address it cannot read, which stops every
 * email: only the address the code was asked for is the reader's typo.
 */
function refusedAddress({ stream }: FailedSend): boolean {
  const error = stream?.error ?? '';
  const reader = stream?.auth_event_actor_username;
  return REFUSED_ADDRESS.test(error) || Boolean(reader && error.includes(`invalid address "${reader}"`));
}

/** Auth's words for why a send failed, without the addresses they quote: the reader's as Auth has it, and any other. */
function wordsOf({ stream }: FailedSend): string {
  const error = stream?.error ?? '';
  const reader = stream?.auth_event_actor_username;
  return (reader ? error.replaceAll(reader, '(address)') : error).replace(/[^\s"'`<>()]+@[^\s"'`<>()]+/g, '(address)');
}

const reportedAt = new Map<OutgoingEmailLimit, number>();

/** Reports a limit to Sentry, unless this server reported its kind in the last hour. True when it did. */
export function reportEmailLimit(
  kind: OutgoingEmailLimit,
  details: Record<string, string | number | null>,
  now = Date.now(),
): boolean {
  const last = reportedAt.get(kind);
  if (last !== undefined && now - last < REPORT_EVERY_MS) return false;
  reportedAt.set(kind, now);
  captureOutgoingEmailLimit(kind, details);
  return true;
}

/** Forgets what was reported, for tests. */
export function forgetEmailLimitReports(): void {
  reportedAt.clear();
}

export interface EmailWatchSettings {
  /** The day's sends past which the watch warns. */
  warningPerDay: number;
  /** The sends the line counts: both kinds, or the one that goes through the mail service with the allowance. */
  counted: CountedEmails;
  /** Loki, as the server reaches it, for Auth's failed sends; without it they are not looked for. */
  lokiUrl: string | null;
}

export function emailWatchSettings(env: Record<string, string | undefined> = process.env): EmailWatchSettings {
  const line = Number(env.OUTGOING_EMAILS_WARNING_PER_DAY?.trim() || DEFAULT_WARNING_PER_DAY);
  const counted = env.OUTGOING_EMAILS_WARNING_COUNTS?.trim();
  const loki = env.LOKI_URL?.trim().replace(/\/+$/, '') ?? '';
  return {
    warningPerDay: Number.isInteger(line) && line > 0 ? line : DEFAULT_WARNING_PER_DAY,
    counted: counted === 'delivery_emails' || counted === 'sign_in_codes' ? counted : 'all',
    lokiUrl: /^https?:\/\//.test(loki) ? loki : null,
  };
}

/**
 * Every ten minutes: warns once on a UTC day whose sends pass the warning line, and reports sign-in codes Auth could
 * not send. A server started after the line was passed, such as by a deploy, stays quiet unless it was passed in the
 * ten minutes before: the server before it warned.
 */
export class OutgoingEmailWatch {
  #timer: ReturnType<typeof setTimeout> | null = null;
  #stopped = false;
  #warnedDay: string | null = null;
  /** Where the next look starts: what happened before was looked at by this server, or by the one before. */
  #since: Date;

  constructor(
    readonly client: SupabaseServiceClient,
    readonly settings: EmailWatchSettings = emailWatchSettings(),
    readonly fetcher: typeof fetch = fetch,
    readonly now: () => Date = () => new Date(),
  ) {
    this.#since = new Date(now().getTime() - WATCH_EVERY_MS - LATE_MS);
  }

  start(): void {
    this.#stopped = false;
    if (!this.#timer) this.schedule(FIRST_LOOK_MS);
  }

  stop(): void {
    this.#stopped = true;
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
  }

  private schedule(delayMs: number): void {
    this.#timer = setTimeout(() => {
      this.#timer = null;
      void inBackgroundScope('outgoing-email-watch', async () => {
        await this.look();
        if (!this.#stopped) this.schedule(WATCH_EVERY_MS);
      });
    }, delayMs);
    this.#timer.unref();
  }

  /** One look. Neither part stops the other; a part that fails is logged, and the next look tries again. */
  async look(): Promise<void> {
    const now = this.now();
    const since = this.#since;
    this.#since = new Date(now.getTime() - LATE_MS);
    try {
      await this.lookAtTheDay(now, since);
    } catch (error) {
      logOperationalEvent('outgoing_email_watch_failed', { part: 'day', error_type: errorType(error) }, 'warning');
    }
    try {
      await this.lookForFailedSends(now, since);
    } catch (error) {
      logOperationalEvent('outgoing_email_watch_failed', { part: 'sign_in', error_type: errorType(error) }, 'warning');
    }
  }

  private async lookAtTheDay(now: Date, since: Date): Promise<void> {
    const day = now.toISOString().slice(0, 10);
    if (this.#warnedDay === day) return;
    const { warningPerDay: line, counted } = this.settings;
    const today = await this.client.outgoingEmailsToday(line, counted);
    if (today.passedAt === null) return;
    this.#warnedDay = day;
    if (today.passedAt.getTime() < since.getTime()) return;
    const sent = (counted === 'sign_in_codes' ? 0 : today.deliverySent) + (counted === 'delivery_emails' ? 0 : today.signInCodes);
    const counts = { line, counted, sent, delivery_sent: today.deliverySent, sign_in_codes: today.signInCodes };
    logOperationalEvent('outgoing_emails_warning', counts, 'warning');
    captureOutgoingEmailLimit('day_warning', { ...counts, passed_at: today.passedAt.toISOString() });
  }

  private async lookForFailedSends(now: Date, since: Date): Promise<void> {
    if (!this.settings.lokiUrl) return;
    const query = new URLSearchParams({
      query: FAILED_SENDS_QUERY,
      start: String(BigInt(since.getTime()) * 1_000_000n),
      end: String(BigInt(now.getTime()) * 1_000_000n),
      limit: String(FAILED_SENDS_READ),
      direction: 'backward',
    });
    const response = await this.fetcher(`${this.settings.lokiUrl}/loki/api/v1/query_range?${query}`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Loki answered ${response.status}`);
    const body = await response.json() as { data?: { result?: FailedSend[] } };
    const results = body.data?.result ?? [];
    const lines = (streams: FailedSend[]) => streams.reduce((total, stream) => total + (stream.values?.length ?? 0), 0);
    const read = lines(results);
    const refused = lines(results.filter(refusedAddress));
    if (refused > 0) logOperationalEvent('sign_in_sends_address_refused', { refused }, 'info');
    const streams = results.filter((stream) => !refusedAddress(stream));
    const failed = lines(streams);
    if (failed === 0) return;
    // Auth's words for why, such as "500: Error sending magic link email": never the reader's address or network.
    const errors = [...new Set(streams.map(wordsOf).filter(Boolean))]
      .slice(0, 3).map((error) => error.slice(0, 200));
    logOperationalEvent('sign_in_sends_failed', { failed, errors: errors.join(' | ') }, 'error');
    reportEmailLimit('sign_in_send', {
      failed_sends: read >= FAILED_SENDS_READ ? `at least ${failed}` : failed,
      since: since.toISOString(),
      errors: errors.join(' | ') || null,
    }, now.getTime());
  }
}

const globalWatch = globalThis as typeof globalThis & { __deliveryOutgoingEmailWatch?: OutgoingEmailWatch };

/** Starts the watch beside the background services, once per database client. */
export function startOutgoingEmailWatch(client: SupabaseServiceClient): void {
  const current = globalWatch.__deliveryOutgoingEmailWatch;
  if (current?.client === client) return current.start();
  current?.stop();
  const watch = new OutgoingEmailWatch(client);
  globalWatch.__deliveryOutgoingEmailWatch = watch;
  watch.start();
}

export function stopOutgoingEmailWatch(): void {
  globalWatch.__deliveryOutgoingEmailWatch?.stop();
  globalWatch.__deliveryOutgoingEmailWatch = undefined;
}
