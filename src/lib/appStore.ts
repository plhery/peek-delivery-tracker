/**
 * The site's iPhone app on the App Store (`APP_STORE_ID`), the iPad's and the Mac's too, and the App Store Connect
 * account a campaign link is counted under (`APP_STORE_PROVIDER_TOKEN`), where the site has one. Without an app,
 * nothing links the App Store.
 */
export interface AppStoreApp {
  id: string;
  providerToken: string | null;
}

/**
 * Where a link to the App Store sits, as App Store Connect's campaign report names it (30
 * characters at most). `web-banner` is Safari's banner, `web-qr` the code a computer shows on
 * the landing, scanned with an iPhone or iPad, and `web-app` that code's address, `/app`, reached
 * any other way. `web-notify` is the app row of a parcel page's "Notify me". In Settings ›
 * Notifications, `web-settings` is the app row an iPhone or iPad shows outside the Home
 * Screen, or a phone or tablet under its switch or in a browser that can't notify, and
 * `web-settings-qr` the code a computer shows there instead; those two go through `/app`. `web-invite` is
 * the button of the deliveries' invitation to notifications in the same place. `web-check` is the app row under a
 * failed browser check on a phone or a tablet, through `/app`. On the landing, `web-rating` is the rating above the
 * title, `web-more-rating` the one under the apps' buttons and `web-reviews` the button under the reviews.
 * `web-shop-import` is the iPhone and Mac apps' links under a note that a number is a shop's own, where the apps import
 * the shop's orders, `web-add-ways` the same links under the Shops chip of Add's other ways, `web-landing-ways` under
 * the same chip on the landing's first screen, `web-settings-shops` those under Settings' Import from shops, and
 * `web-auto-shops` those of the landing's card on importing from shops.
 */
export type AppStoreCampaign = 'web-banner' | 'web-more' | 'web-moves' | 'web-footer' | 'web-qr' | 'web-app' | 'web-notify' | 'web-settings' | 'web-settings-qr' | 'web-invite' | 'web-check'
  | 'web-rating' | 'web-more-rating' | 'web-reviews' | 'web-shop-import' | 'web-add-ways' | 'web-landing-ways' | 'web-settings-shops' | 'web-auto-shops';

/**
 * The app's page on the App Store, counted under a campaign where the account is known; with `mac`, the Mac App
 * Store's, where the same listing holds the Mac app.
 */
export function appStoreLink(app: AppStoreApp, campaign: AppStoreCampaign, mac = false): string {
  return app.providerToken
    ? `https://apps.apple.com/app/apple-store/id${app.id}?pt=${app.providerToken}&ct=${campaign}&mt=${mac ? 12 : 8}`
    : `https://apps.apple.com/app/id${app.id}`;
}

/** An iPad, whose Safari says it is a Mac but takes more than one finger. */
export function onIPad(): boolean {
  return typeof navigator !== 'undefined'
    && (/iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
}

/** The id of the app an address on the App Store names, as `https://apps.apple.com/fr/app/peek/id123` does, or null. */
export function appStorePageId(address: string): string | null {
  return /^https:\/\/apps\.apple\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?app\/(?:[^/?#]+\/)?id(\d+)(?:[/?#]|$)/i.exec(address)?.[1] ?? null;
}

/** An iPhone, an iPod or an iPad, the last also where its Safari says it is a Mac: where the iPhone app runs. */
export function onIPhoneOrIPad(): boolean {
  return typeof navigator !== 'undefined' && (/\b(?:iPhone|iPod)\b/.test(navigator.userAgent) || onIPad());
}

/**
 * Safari's Smart App Banner on an iPhone: it offers the app, or, where the app is installed,
 * opens it at `address`. Safari reads it once, from the page as the server sends it. None without an app.
 */
export function smartAppBanner(app: AppStoreApp | null, address: string): Record<string, string> {
  if (!app) return {};
  const affiliate = app.providerToken ? `, affiliate-data=pt=${app.providerToken}&ct=web-banner` : '';
  return { 'apple-itunes-app': `app-id=${app.id}, app-argument=${address}${affiliate}` };
}
