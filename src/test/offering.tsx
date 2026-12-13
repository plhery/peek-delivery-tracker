import type { ReactNode } from 'react';
import { PLAIN_SITE } from '../lib/site';
import { SiteProvider } from '../SiteContext';
import { servingGuides as Guides } from './guidePages';

/** A wrapper to render with on a site that serves its guides and offers adding parcels by email and assistants, as Peek's own does. */
export function offering({ children }: { children: ReactNode }) {
  return <SiteProvider site={{ ...PLAIN_SITE, emailImport: true, assistants: true }}><Guides>{children}</Guides></SiteProvider>;
}
