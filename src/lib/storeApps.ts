import { useSyncExternalStore } from 'react';

/**
 * One of the site's apps in a store, by the device it is made for: the App Store's iPhone, iPad and Mac app, the
 * Android app on Google Play and on F-Droid (`fdroid`), and the web app in the Microsoft Store for Windows.
 */
export type StoreApp = 'iphone' | 'ipad' | 'android' | 'fdroid' | 'mac' | 'windows';

/**
 * The apps a page lists where it can't tell the device, in this order: the iPhone's stands for the iPad's too. F-Droid
 * comes last, so the landing's apps card keeps its pairs and F-Droid takes the row of its own.
 */
const EVERY_APP: readonly StoreApp[] = ['iphone', 'android', 'mac', 'windows', 'fdroid'];

/** A device's own apps, where it has more than one: Android's is on Google Play and on F-Droid. */
const DEVICE_APPS: Partial<Record<StoreApp, readonly StoreApp[]>> = { android: ['android', 'fdroid'] };

/**
 * The device a browser runs on, by the app made for it, or null for any other (Linux, ChromeOS) or one it can't tell.
 * An iPad's Safari says it is a Mac, but takes more than one finger; an Android tablet asking for computer pages names
 * Linux, but Android as its platform.
 */
export function storeAppDevice(
  userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent,
  platform = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform,
  touchPoints = typeof navigator === 'undefined' ? 0 : navigator.maxTouchPoints,
): StoreApp | null {
  if (/\b(?:iPhone|iPod)\b/.test(userAgent)) return 'iphone';
  if (/\biPad\b/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return 'ipad';
  if (/\bAndroid\b/.test(userAgent) || platform === 'Android') return 'android';
  if (/Macintosh|Mac OS X/.test(userAgent)) return 'mac';
  return /Windows NT/.test(userAgent) ? 'windows' : null;
}

/** The apps to list, of those `has` says the site offers: the device's own alone, or all of them where it has none. */
export function storeAppsFor(device: StoreApp | null, has: (app: StoreApp) => boolean): StoreApp[] {
  const own = device ? (DEVICE_APPS[device] ?? [device]).filter(has) : [];
  return own.length > 0 ? own : EVERY_APP.filter(has);
}

/** The device does not change while the page is open. */
const stays = () => () => {};

/** This page's device ([storeAppDevice](#storeAppDevice)); none as the server sends the page, which lists every app. */
export function useStoreAppDevice(): StoreApp | null {
  return useSyncExternalStore(stays, () => storeAppDevice(), () => null);
}
