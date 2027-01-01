import { describe, expect, it } from 'vitest';
import { PLAIN_SITE } from '../lib/site';
import { UPSTREAM_SOURCE } from '../lib/source';
import { PEEK_ENV } from '../test/peekEnv';
import {
  accountRemindersOn,
  androidStoreApp,
  appStoreApp,
  appStoreHeldBackVersions,
  assistantServerTitle,
  authorLinksOn,
  legalPagesOn,
  microsoftStoreId,
  parcelFeedbackOn,
  privacyAddress,
  siteAlternateNames,
  siteAuth,
  siteName,
  siteSettings,
  siteUserAgent,
  sourceUrl,
} from './siteSettings';

const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv;

describe('a site whose settings set nothing', () => {
  it('is a parcel tracker with no apps, no author and no documents, that links the code where it comes from', () => {
    expect(siteSettings(env({}))).toEqual(PLAIN_SITE);
    expect(PLAIN_SITE).toEqual({
      name: 'Parcel Tracker',
      guidePages: false,
      appStore: null,
      android: null,
      source: UPSTREAM_SOURCE,
      author: false,
      legalPages: false,
      privacy: null,
    });
    expect(siteAlternateNames(env({}))).toEqual([]);
    expect(siteUserAgent(env({}))).toBe('Parcel Tracker');
  });
});

describe('each setting', () => {
  it('reads the name, and the other names separated by commas', () => {
    expect(siteName(env({ SITE_NAME: '  Colis  ' }))).toBe('Colis');
    expect(siteName(env({ SITE_NAME: '   ' }))).toBe('Parcel Tracker');
    expect(siteAlternateNames(env({ SITE_NAME: 'Colis', SITE_ALTERNATE_NAMES: ' Colis Tracker, , Mes colis ' })))
      .toEqual(['Colis Tracker', 'Mes colis']);
  });

  it('names the assistants\' server after the site and what it does, saying it once', () => {
    expect(assistantServerTitle(env({ SITE_NAME: 'Peek' }))).toBe('Peek Parcel Tracker');
    expect(assistantServerTitle(env({}))).toBe('Parcel Tracker');
    expect(assistantServerTitle(env({ SITE_NAME: 'Acme parcel tracker' }))).toBe('Acme parcel tracker');
  });

  it('reads the App Store app by its number, with a provider token only when it is one', () => {
    expect(appStoreApp(env({ APP_STORE_ID: ' 123 ' }))).toEqual({ id: '123', providerToken: null });
    expect(appStoreApp(env({ APP_STORE_ID: '123', APP_STORE_PROVIDER_TOKEN: '456' }))).toEqual({ id: '123', providerToken: '456' });
    expect(appStoreApp(env({ APP_STORE_ID: '123', APP_STORE_PROVIDER_TOKEN: 'abc' }))).toEqual({ id: '123', providerToken: null });
    expect(appStoreApp(env({ APP_STORE_ID: 'id123' }))).toBeNull();
    expect(appStoreApp(env({ APP_STORE_PROVIDER_TOKEN: '456' }))).toBeNull();
  });

  it('holds back the iPhone app versions the site lists, and the code’s own list where it lists none', () => {
    expect(appStoreHeldBackVersions(env({}))).toEqual(['1.1.20']);
    expect(appStoreHeldBackVersions(env({ APP_STORE_HELD_BACK: ' 1.1.20, 1.2 ,' }))).toEqual(['1.1.20', '1.2']);
    expect(appStoreHeldBackVersions(env({ APP_STORE_HELD_BACK: '' }))).toEqual([]);
  });

  it('reads the Microsoft Store listing by its 12-character product id, and offers it only then', () => {
    expect(microsoftStoreId(env({ MICROSOFT_STORE_ID: ' 9npeekstore1 ' }))).toBe('9NPEEKSTORE1');
    expect(microsoftStoreId(env({ MICROSOFT_STORE_ID: 'peek' }))).toBeUndefined();
    expect(microsoftStoreId(env({}))).toBeUndefined();
    expect(siteSettings(env({ MICROSOFT_STORE_ID: '9NPEEKSTORE1' })).microsoftStore).toBe('9NPEEKSTORE1');
    expect(siteSettings(env({ MICROSOFT_STORE_ID: 'https://apps.microsoft.com/detail/9NPEEKSTORE1' }))).not.toHaveProperty('microsoftStore');
  });

  it('reads the Android app by its package, keeping only the https addresses that go with it', () => {
    expect(androidStoreApp(env({ ANDROID_APP_PACKAGE: 'com.example.parcels' })))
      .toEqual({ package: 'com.example.parcels', testGroup: null, fdroid: null, releases: null });
    expect(androidStoreApp(env({
      ANDROID_APP_PACKAGE: 'com.example.parcels',
      ANDROID_TEST_GROUP: 'https://groups.example/testers',
      ANDROID_FDROID_REPO: 'http://fdroid.example/repo',
      ANDROID_RELEASES_URL: 'not an address',
    }))).toEqual({ package: 'com.example.parcels', testGroup: 'https://groups.example/testers', fdroid: null, releases: null });
    expect(androidStoreApp(env({ ANDROID_APP_PACKAGE: 'parcels', ANDROID_TEST_GROUP: 'https://groups.example/testers' }))).toBeNull();
    expect(androidStoreApp(env({ ANDROID_TEST_GROUP: 'https://groups.example/testers' }))).toBeNull();
  });

  it('reads the source as an https address without its trailing slash', () => {
    expect(sourceUrl(env({ SOURCE_URL: 'https://git.example/parcels/' }))).toBe('https://git.example/parcels');
    expect(sourceUrl(env({ SOURCE_URL: 'http://git.example/parcels' }))).toBe(UPSTREAM_SOURCE);
  });

  it('turns the author links, the documents, the question on a parcel and the reminders of accounts on with on, and nothing else', () => {
    for (const value of ['on', ' on ']) {
      expect(authorLinksOn(env({ AUTHOR_LINKS: value }))).toBe(true);
      expect(legalPagesOn(env({ LEGAL_PAGES: value }))).toBe(true);
      expect(parcelFeedbackOn(env({ PARCEL_FEEDBACK: value }))).toBe(true);
      expect(accountRemindersOn(env({ ACCOUNT_REMINDERS: value }))).toBe(true);
    }
    for (const value of ['', 'true', '1', 'ON']) {
      expect(authorLinksOn(env({ AUTHOR_LINKS: value }))).toBe(false);
      expect(legalPagesOn(env({ LEGAL_PAGES: value }))).toBe(false);
      expect(parcelFeedbackOn(env({ PARCEL_FEEDBACK: value }))).toBe(false);
      expect(accountRemindersOn(env({ ACCOUNT_REMINDERS: value }))).toBe(false);
    }
    expect(siteSettings(env({}))).not.toHaveProperty('parcelFeedback');
    expect(siteSettings(env({}))).not.toHaveProperty('accountReminders');
  });

  it('links the privacy notice the site names, else its own where it serves the documents', () => {
    expect(privacyAddress(env({ PRIVACY_URL: 'https://example.com/privacy' }))).toBe('https://example.com/privacy');
    expect(privacyAddress(env({ PRIVACY_URL: 'https://example.com/privacy', LEGAL_PAGES: 'on' }))).toBe('https://example.com/privacy');
    expect(privacyAddress(env({ LEGAL_PAGES: 'on' }))).toBe('/privacy.html');
    expect(privacyAddress(env({ PRIVACY_URL: 'mailto:privacy@example.com' }))).toBeNull();
  });

  it('says the server runs the API for shops, invited ones alone or all', () => {
    expect(siteSettings(env({ PEEK_SHOP_API: 'invited' })).shopApi).toBe(true);
    expect(siteSettings(env({ PEEK_SHOP_API: 'open' })).shopApi).toBe(true);
    expect(siteSettings(env({ PEEK_SHOP_API: 'off' }))).not.toHaveProperty('shopApi');
    expect(siteSettings(env({}))).not.toHaveProperty('shopApi');
  });

  it('says assistants can connect on a canonical origin, unless they are switched off', () => {
    expect(siteSettings(env({ CANONICAL_ORIGIN: 'https://colis.example' })).assistants).toBe(true);
    expect(siteSettings(env({ CANONICAL_ORIGIN: 'https://colis.example', ASSISTANTS: 'off' }))).not.toHaveProperty('assistants');
    expect(siteSettings(env({}))).not.toHaveProperty('assistants');
  });

  it('says the server takes email only where it is set up for it', () => {
    const set = { INBOUND_EMAIL_ADDRESS: 'add+{token}@in.example.com', INBOUND_EMAIL_SECRET: 'x'.repeat(32) };
    expect(siteSettings(env(set)).emailImport).toBe(true);
    expect(siteSettings(env({}))).not.toHaveProperty('emailImport');
    // A set the server cannot take email with offers none.
    expect(siteSettings(env({ ...set, INBOUND_EMAIL_SECRET: 'short' }))).not.toHaveProperty('emailImport');
  });

  it('names the server to other services by the site and its canonical origin', () => {
    expect(siteUserAgent(env({ SITE_NAME: 'Colis', CANONICAL_ORIGIN: 'https://colis.example' }))).toBe('Colis (https://colis.example)');
    expect(siteUserAgent(env({ SITE_NAME: 'Colis' }))).toBe('Colis');
  });

  it('reads sign-in settings from the server environment and lets them override what the build wrote in', () => {
    expect(siteAuth(env({}))).toBeNull();
    expect(siteSettings(env({
      SUPABASE_URL: 'http://supabase.internal:8000',
      SUPABASE_PUBLIC_URL: 'https://supabase.example.com/',
      SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
      AUTH_GOOGLE_ENABLED: 'true',
      AUTH_APPLE_ENABLED: 'false',
      AUTH_EMAIL_OTP_ENABLED: 'false',
      AUTH_OIDC_PROVIDER: 'custom:authentik',
      AUTH_OIDC_NAME: 'Authentik',
    })).auth).toEqual({
      url: 'https://supabase.example.com',
      publishableKey: 'sb_publishable_example',
      googleEnabled: true,
      appleEnabled: false,
      emailOtpEnabled: false,
      oidc: { provider: 'custom:authentik', name: 'Authentik' },
    });

    // Server-only SUPABASE_URL never leaks to the page; a generic build needs SUPABASE_PUBLIC_URL
    // or runtime NEXT_PUBLIC_SUPABASE_URL alongside SUPABASE_PUBLISHABLE_KEY / SUPABASE_ANON_KEY.
    expect(siteAuth(env({
      SUPABASE_URL: 'http://api-gw:8000',
      SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
    }))).toBeNull();
    expect(siteAuth(env({
      SUPABASE_URL: 'http://api-gw:8000',
      NEXT_PUBLIC_SUPABASE_URL: 'https://supabase.example.com/',
      SUPABASE_ANON_KEY: 'anon-key',
    }))).toEqual({
      url: 'https://supabase.example.com',
      publishableKey: 'anon-key',
      googleEnabled: false,
      appleEnabled: false,
      emailOtpEnabled: true,
      oidc: null,
    });

    // What the build holds is a default: SUPABASE_PUBLIC_URL and SUPABASE_PUBLISHABLE_KEY replace it, then the
    // runtime NEXT_PUBLIC_* names, and AUTH_* the sign-in methods. The server-only SUPABASE_URL never does.
    const built = {
      url: 'https://built.example.com',
      publishableKey: 'sb_built',
      googleEnabled: true,
      appleEnabled: true,
      emailOtpEnabled: true,
      oidc: { provider: 'custom:company' as const, name: 'Company' },
    };
    expect(siteAuth(env({ SUPABASE_URL: 'http://supabase.internal:8000' }), built)).toEqual(built);
    expect(siteAuth(env({
      SUPABASE_URL: 'http://supabase.internal:8000',
      SUPABASE_PUBLIC_URL: 'https://own.example.com/',
      SUPABASE_PUBLISHABLE_KEY: 'sb_runtime',
      NEXT_PUBLIC_SUPABASE_URL: 'https://second.example.com',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_second',
    }), built)).toEqual({ ...built, url: 'https://own.example.com', publishableKey: 'sb_runtime' });
    expect(siteAuth(env({
      NEXT_PUBLIC_SUPABASE_URL: 'https://second.example.com',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_second',
    }), built)).toEqual({ ...built, url: 'https://second.example.com', publishableKey: 'sb_second' });
    expect(siteAuth(env({ SUPABASE_ANON_KEY: 'anon-key' }), built)).toEqual({ ...built, publishableKey: 'anon-key' });
    expect(siteAuth(env({
      AUTH_APPLE_ENABLED: 'false',
      AUTH_OIDC_PROVIDER: '',
      AUTH_OIDC_NAME: '',
    }), built)).toEqual({ ...built, appleEnabled: false, oidc: null });
    expect(siteAuth(env({ AUTH_OIDC_PROVIDER: 'custom:authentik' }), built)).toBeNull();
  });
});

describe("Peek's own settings", () => {
  const peek = env({ ...PEEK_ENV, CANONICAL_ORIGIN: 'https://peektracker.com' });

  it('give back what the code named before they were settings', () => {
    expect(siteSettings(peek)).toEqual({
      name: 'Peek',
      guidePages: true,
      appStore: { id: '6823615370', providerToken: '129628155' },
      android: {
        package: 'com.plhery.peekdeliverytracker',
        testGroup: 'https://groups.google.com/g/peek-android-testers',
        fdroid: 'https://raw.githubusercontent.com/plhery/peek-delivery-tracker/fdroid/repo'
          + '?fingerprint=2BA268AF2C76EFB2C262DA7CA8499284B7CC7D0F76DCBE47A8ABA5703067F1A7',
        releases: 'https://github.com/plhery/peek-delivery-tracker/releases',
      },
      source: 'https://github.com/plhery/peek-delivery-tracker',
      author: true,
      legalPages: true,
      privacy: '/privacy.html',
      parcelFeedback: true,
      accountReminders: true,
      assistants: true,
      microsoftStore: '9MWQCVHZZBLQ',
    });
    expect(siteAlternateNames(peek)).toEqual(['Peek Tracker']);
  });

  it('name the server Peek, on its canonical origin', () => {
    expect(siteUserAgent(peek)).toBe('Peek (https://peektracker.com)');
  });
});
