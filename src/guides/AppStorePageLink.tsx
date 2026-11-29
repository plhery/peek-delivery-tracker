'use client';

import type { ReactNode } from 'react';
import { appStorePageId } from '../lib/appStore';
import { useAppStore, useSite } from '../SiteContext';

/**
 * A guide's link to an app's page on the App Store. One to the site's own iPhone app is plain text where the page does
 * not offer that app (`useAppStore`): on an iPhone or an iPad while the site holds the app back.
 */
export function AppStorePageLink({ href, children }: { href: string; children: ReactNode }) {
  const { appStore } = useSite();
  const offered = useAppStore();
  if (appStore && !offered && appStorePageId(href) === appStore.id) return <>{children}</>;
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}
