import type { MessageKey, Translate } from '../i18n';
import { RefreshTimeoutError } from '../types';

/** How a tracking refresh ended. The pull, the refresh buttons and a parcel's check share its messages. */
export type RefreshOutcome = 'updated' | 'unchanged' | 'pending' | 'failed';

export const REFRESH_MESSAGES = {
  updated: 'app.refreshComplete',
  unchanged: 'app.refreshUnchanged',
  pending: 'app.refreshTimeout',
  failed: 'detail.checkFailed',
} as const satisfies Record<RefreshOutcome, MessageKey>;

/** Settles a refresh that resolves true when it brought new tracking; the caller presents a failure's reason. */
export async function refreshOutcome(refresh: Promise<boolean>): Promise<RefreshOutcome> {
  try {
    return await refresh ? 'updated' : 'unchanged';
  } catch (error) {
    return error instanceof RefreshTimeoutError ? 'pending' : 'failed';
  }
}

/** The guidance a failure has, when its message or code is one the app knows. */
export function userErrorKey(error: unknown): MessageKey | null {
  const value = error && typeof error === 'object' ? error as Record<string, unknown> : {};
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  const code = String(value.code ?? '').toLowerCase();
  const status = Number(value.status ?? value.statusCode);
  // The server down for maintenance is said calmly, wherever an action failed for it; no answer at all, as the line's fault.
  if (value.name === 'ServerDownError') return value.unanswered ? 'error.connection' : 'maintenance.short';
  // Auth refuses a wrong or old sign-in code with a 403, which is no lapsed session.
  if (code === 'otp_expired') return 'error.invalidCode';
  if (value.name === 'ApiAuthenticationError' || status === 401 || status === 403) return 'error.signIn';
  // The day's allowance lasts until tomorrow, not a moment.
  if ((status === 429 && value.scope === 'daily') || /allowance is used up/.test(message)) return 'error.allowanceUsed';
  if (status === 429 || /rate.?limit|too many requests|over_email_send_rate_limit/.test(message + code)) {
    return 'error.rateLimited';
  }
  // Auth could not send its email, such as when the mail service's allowance is used up: the address is not at fault.
  if (/error sending .*email/.test(message)) return 'auth.sendUnavailable';
  if (/invalid.*\b(?:code|token)|\b(?:code|token).*expired/.test(message)) return 'error.invalidCode';
  if (/email.*(?:invalid|valid)|invalid.*email/.test(message)) return 'error.invalidEmail';
  if (/amazon shipping could not be checked/.test(message)) return 'add.amazonCheckUnavailable';
  if (/amazon logistics.*amazon account/.test(message)) return 'add.amazonAccount';
  if (/postcode|postal code/.test(message)) return 'error.postcode';
  if (/tracking.*(?:url|link)|complete.*link/.test(message)) return 'error.trackingLink';
  if (/reached its parcel limit/.test(message)) return 'linkapp.full';
  if (/not a real tracking number/.test(message)) return 'tracking.failure.placeholderNumber';
  if (/tracking (?:number|input)|parcel number/.test(message)) return 'error.trackingNumber';
  if (/80 characters|label.*long/.test(message)) return 'error.nameTooLong';
  if (/notifications were not allowed/.test(message) || value.name === 'NotAllowedError') {
    return 'notifications.state.blockedBrowser';
  }
  if (/failed to fetch|fetch failed|network|offline|load failed/.test(message)) return 'error.connection';
  return null;
}

/** What a failed Add says of the account or the moment, which would refuse any number. */
const ANY_NUMBERS: ReadonlySet<MessageKey | null> = new Set<MessageKey>([
  'maintenance.short', 'error.signIn', 'error.allowanceUsed', 'error.rateLimited', 'linkapp.full', 'error.nameTooLong', 'error.connection',
]);

/** Whether a failed Add is about the number it was given, so that others may still go in. */
export const refusesNumber = (error: unknown): boolean => !ANY_NUMBERS.has(userErrorKey(error));

/** What a failed restore says; a full account's then has nothing to "add". */
const RESTORE_FAILURES: ReadonlySet<MessageKey> = new Set(['detail.restoreFailed', 'order.restoreFailed']);

/** Keep service diagnostics out of UI copy; known validation failures still get a useful next step. */
export function userErrorMessage(error: unknown, t: Translate, fallback: MessageKey = 'error.generic'): string {
  const key = userErrorKey(error) ?? fallback;
  return t(key === 'linkapp.full' && RESTORE_FAILURES.has(fallback) ? 'detail.restoreFull' : key);
}
