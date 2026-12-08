import type { ReactNode } from 'react';
import { GUIDE_LINKS } from '../generated/guides';
import { GuideLinksProvider } from '../guides/GuideLinks';
import { GuidePagesProvider } from '../guides/GuidePagesContext';

/**
 * A wrapper to render with on a site that serves its guides and carriers' pages, as Peek's own does (`GUIDE_PAGES`),
 * with every language's guide links given.
 */
export function servingGuides({ children }: { children: ReactNode }) {
  return <GuidePagesProvider on><GuideLinksProvider links={GUIDE_LINKS}>{children}</GuideLinksProvider></GuidePagesProvider>;
}
