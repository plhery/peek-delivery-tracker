'use client';

import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { onIPhoneOrIPad, type AppStoreApp } from './lib/appStore';
import { PLAIN_SITE, type Site } from './lib/site';
import { InstanceFeaturesProvider } from './components/InstanceFeaturesContext';

const SiteContext = createContext<Site>(PLAIN_SITE);

/** Tells the pages below what the server's settings say about the site, which the server alone reads. */
export function SiteProvider({ site, children }: { site: Site; children: ReactNode }) {
  return <SiteContext value={site}><InstanceFeaturesProvider enabled={site.featureAdministration === true}>{children}</InstanceFeaturesProvider></SiteContext>;
}

/** The site's settings: a plain site's, with nothing set, outside a provider. */
export function useSite(): Site {
  return useContext(SiteContext);
}

/** The device does not change while the page is open. */
const stays = () => () => {};
/** Until the page runs, it may be on an iPhone. */
const mayBeAnIPhone = () => true;

/**
 * The iPhone app as this page may offer it: the site's, except on an iPhone or an iPad while the site holds the app
 * back (`appStoreHeldBack`). The page as the server sends it offers it to no one then; a computer or an Android phone
 * gets it as soon as the page runs.
 */
export function useAppStore(): AppStoreApp | null {
  const { appStore, appStoreHeldBack } = useSite();
  const apple = useSyncExternalStore(stays, onIPhoneOrIPad, mayBeAnIPhone);
  return appStore && !(appStoreHeldBack && apple) ? appStore : null;
}
