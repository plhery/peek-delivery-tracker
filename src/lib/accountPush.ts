import { useMemo } from 'react';
import type { ApiAuth } from './apiClient';
import { useFollowLanguage } from './followLanguage';
import type { Locale } from './locale';
import { followPushNotificationLocale, renewPushSubscription } from './pushNotifications';

/**
 * Looks after the signed-in account's alerts on this browser, on every page where someone can sign in: they are written
 * in the app's language. First they come back if the push service dropped this browser's subscription, or the account
 * had left the browser: following the language would otherwise record the browser's new address in place of the
 * dropped one.
 */
export function useAccountPush(auth: ApiAuth | undefined): void {
  useFollowLanguage(useMemo(() => auth && (async (locale: Locale) => {
    await renewPushSubscription(locale, auth).catch(() => false);
    await followPushNotificationLocale(locale, auth);
  }), [auth]));
}
