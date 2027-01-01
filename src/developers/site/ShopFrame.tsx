import type { ReactNode } from 'react';
import { Mark } from '../../brand/Mark';
import { GuideAnalytics } from '../../guides/GuideAnalytics';
import { guidePath } from '../../guides/paths';
import { SCRAPER_SOURCE } from '../../lib/source';
import type { Site } from '../../lib/site';
import { SHOP_ACCOUNT_PATH, SHOP_API_PATH, SHOP_DOCS_PATH } from '../paths';
import { contactOf } from './support';
import { WriteToPeek } from './WriteToPeek';
import './frame.css';

/**
 * What stands around the public pages on the tracking API: their own head, with the ways to the docs, the prices and the
 * account, and their own foot. The account's pages have another.
 */
export function ShopFrame({ site, screen, docs = false, children }: {
  site: Pick<Site, 'guidePages' | 'legalPages' | 'privacy' | 'source'>;
  /** The page's name in the usage counts. */
  screen: string;
  /** The docs' pages are a little wider, for the list beside them, and the head says where the reader is. */
  docs?: boolean;
  children: ReactNode;
}) {
  return <div className={`dev-page${docs ? ' dev-page--docs' : ''}`}>
    <a className="skip-link dev-skip" href="#content">Skip to the page</a>
    <header className="dev-top">
      <a className="peek-lockup" href={SHOP_API_PATH}>
        <Mark size={28} />
        <span className="peek-lockup__text"><span className="peek-lockup__name">Peek</span><span className="peek-lockup__tagline">Tracker API</span></span>
      </a>
      <nav aria-label="Peek">
        <span className="dev-top__links">
          <a href={SHOP_DOCS_PATH} aria-current={docs ? 'page' : undefined}>Docs</a>
          <a href={`${SHOP_API_PATH}#prices`}>Prices</a>
          <a href={SCRAPER_SOURCE} target="_blank" rel="noopener noreferrer">GitHub</a>
        </span>
        <a className="button dev-button--paper" href={SHOP_ACCOUNT_PATH}>Sign in</a>
      </nav>
    </header>
    {children}
    <footer className="dev-foot">
      <a className="dev-foot__name" href={SHOP_API_PATH}><Mark size={18} />Peek</a>
      <a href={SHOP_DOCS_PATH}>Docs</a>
      {site.guidePages && <a href={guidePath('en')}>Guides</a>}
      {site.legalPages && <a href="/terms.html">Terms</a>}
      {site.privacy && <a href={site.privacy}>Privacy</a>}
      <a href={site.source} target="_blank" rel="noopener noreferrer">GitHub</a>
      <WriteToPeek contact={contactOf(site)} />
    </footer>
    <GuideAnalytics screen={screen} />
  </div>;
}
