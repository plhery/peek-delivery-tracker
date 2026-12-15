/**
 * One of the site's apps in a store: the App Store's iPhone and Mac apps, the Android app on Google Play and on F-Droid
 * (`fdroid`), and the web app in the Microsoft Store for Windows.
 */
export type StoreApp = 'iphone' | 'android' | 'mac' | 'windows' | 'fdroid';

/**
 * The apps the pages list, on every device, in this order: whoever reads on one device may want the app for another.
 * The phones' come first, then the computers'; F-Droid last, a link in the landing's foot and no button in its card.
 */
export const STORE_APPS: readonly StoreApp[] = ['iphone', 'android', 'mac', 'windows', 'fdroid'];
