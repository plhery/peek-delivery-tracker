import type { RefObject } from 'react';
import type { MessageKey } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import type { StoreApp } from '../../lib/storeApps';
import { useSeen } from './counts';

/** What each app's link says. */
export const STORE_APP_LABEL: Record<StoreApp, MessageKey> = {
  iphone: 'landing.more.app', ipad: 'landing.more.ipadApp', android: 'landing.more.androidApp', fdroid: 'landing.more.fdroid', mac: 'landing.more.macApp',
  windows: 'landing.more.windows',
};

/** The App Store's apps, which share its link and its rating. */
export function onAppStore(app: StoreApp): boolean {
  return app === 'iphone' || app === 'ipad' || app === 'mac';
}

/**
 * Counts each app the landing's card or its foot, or `/android` (`android`), lists as shown (`store-app-view`), once per
 * page load, when half of `target` has stayed on screen for a second ([ANALYTICS.md](../../../docs/ANALYTICS.md)).
 */
export function useStoreAppsSeen(target: RefObject<Element | null>, spot: 'landing' | 'footer' | 'android', apps: readonly StoreApp[]): void {
  useSeen(target, `store-apps-${spot}`, () => { for (const app of apps) trackAction('store-app-view', undefined, spot, app); }, apps.join());
}

/** Counts an app's link as followed (`store-app-open`): on the landing, in its foot, or on `/android` (`android`). */
export function storeAppOpened(spot: 'landing' | 'footer' | 'android', app: StoreApp): void {
  trackAction('store-app-open', undefined, spot, app);
}
