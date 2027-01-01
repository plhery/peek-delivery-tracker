import type { AuthConfig } from '../auth/AuthContext';
import type { AndroidApp } from './androidTest';
import type { AppStoreApp } from './appStore';
import type { ShopId } from './shops';
import { UPSTREAM_SOURCE } from './source';

/**
 * What the server's settings say about the site that its pages need too: the product's name, the apps it offers,
 * where its code and its operator's documents are. The server reads them from its environment at each request
 * (src/server/siteSettings.ts, where each setting is described) and hands them to the pages through `SiteProvider`;
 * none of them is built into the scripts.
 */
export interface Site {
  /** The product's name where the code writes it (`SITE_NAME`). The app's words name it themselves (`app.title`). */
  name: string;
  /** Whether the site serves the guides and the carriers' pages (`GUIDE_PAGES`). */
  guidePages: boolean;
  /** The iPhone app on the App Store, or null. */
  appStore: AppStoreApp | null;
  /**
   * Whether the pages hold the iPhone app back from iPhones and iPads, while the App Store's live version is one no page
   * leads to (src/server/appStoreRelease.ts). Absent, they offer it.
   */
  appStoreHeldBack?: boolean;
  /** The iPhone app's rating on the App Store, out of 5, where the landing states one (src/server/appStoreRating.ts). Absent, it states none. */
  appStoreRating?: number;
  /** The Android app, or null. */
  android: AndroidApp | null;
  /** The web app's product id in the Microsoft Store, where it has a listing (`MICROSOFT_STORE_ID`). */
  microsoftStore?: string;
  /**
   * Whether assistants can connect (src/server/assistants/settings.ts): the page on connecting one is served, the
   * landing says so and Settings shows Assistants to every account. Absent, nothing mentions them.
   */
  assistants?: boolean;
  /**
   * Whether the server takes email (`INBOUND_EMAIL_ADDRESS`): the landing says so and Settings shows Add parcels by
   * email to every account. Absent, nothing mentions it.
   */
  emailImport?: boolean;
  /**
   * Whether the server runs the tracking API for shops (`PEEK_SHOP_API`, src/server/shopApi/settings.ts): Settings then
   * asks whether the account has a shop. Absent, it doesn't.
   */
  shopApi?: boolean;
  /**
   * The shops the apps import a reader's orders from now (Import from shops, src/server/shopImport/rules.ts), where the
   * site has an app: a number only one of their accounts tracks, or one of their order numbers, offers the apps. Absent,
   * nothing offers them.
   */
  shopImport?: readonly ShopId[];
  /** Whether a parcel's page asks if it got the parcel right, and the site keeps the answers (`PARCEL_FEEDBACK`). Absent, it asks nothing. */
  parcelFeedback?: boolean;
  /**
   * Whether the invitation to an account holds for a few visits before it can be closed and comes back a month after
   * (`ACCOUNT_REMINDERS`). Absent, it can be closed at once, for good.
   */
  accountReminders?: boolean;
  /**
   * Whether the server offers Peek AI: a model is loaded, or the server hasn't yet heard from its database whether one is
   * stored (src/server/peekAi.ts). Absent, Settings shows no Peek AI switch: a server that trained no model has none to show.
   */
  peekAi?: boolean;
  /** Where the code lives. */
  source: string;
  /** Whether the site names its author and the other sites they make, and links a way to donate (`AUTHOR_LINKS`). */
  author: boolean;
  /** Whether the site serves its operator's help, terms and accessibility pages (`LEGAL_PAGES`). */
  legalPages: boolean;
  /** Where the privacy notice is, or null where the site links none. */
  privacy: string | null;
  /** The site's sign-in settings (`SUPABASE_PUBLIC_URL`, `SUPABASE_PUBLISHABLE_KEY`, `AUTH_*`). Absent, the page uses what the build wrote in. */
  auth?: AuthConfig;
}

/** A site whose settings set nothing: what the pages assume outside a provider. */
export const PLAIN_SITE: Site = {
  name: 'Parcel Tracker',
  guidePages: false,
  appStore: null,
  android: null,
  source: UPSTREAM_SOURCE,
  author: false,
  legalPages: false,
  privacy: null,
};

/** The operator's documents, in `public/`, that the site serves only where `LEGAL_PAGES` is on. */
export const LEGAL_PAGE_PATHS: readonly string[] = ['/privacy.html', '/terms.html', '/support.html', '/accessibility.html'];

/**
 * The service worker keeps the privacy notice for offline reading. A site that serves none registers it with this
 * query, and the worker leaves the notice out: the 404 page in its place would stop it installing.
 */
export const WORKER_WITHOUT_DOCUMENTS = 'documents=off';

