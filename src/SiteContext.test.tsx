import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Site } from './lib/site';
import { SiteProvider, useAppStore } from './SiteContext';
import { PEEK_SITE } from './test/site';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1';
/** An iPad's Safari by default, and a Mac's. */
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36';

const HELD: Site = { ...PEEK_SITE, appStoreHeldBack: true };

function Offer() {
  const app = useAppStore();
  return <p>{app ? `app ${app.id}` : 'no app'}</p>;
}

function browser(userAgent: string, { platform = '', touchPoints = 0 } = {}) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform);
  Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: () => touchPoints });
}

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, 'maxTouchPoints');
});

describe('the iPhone app a page offers', () => {
  it('is the site’s own on every device while the site holds nothing back', () => {
    browser(IPHONE);
    expect(renderToString(<SiteProvider site={PEEK_SITE}><Offer /></SiteProvider>)).toContain('app 6823615370');
    render(<SiteProvider site={PEEK_SITE}><Offer /></SiteProvider>);
    expect(screen.getByText('app 6823615370')).toBeInTheDocument();
  });

  it('is offered to no one in the page the server sends while the site holds it back', () => {
    expect(renderToString(<SiteProvider site={HELD}><Offer /></SiteProvider>)).toContain('no app');
  });

  it.each([
    ['an iPhone', IPHONE, {}],
    ['an iPad', IPAD, {}],
    ['an iPad whose Safari says it is a Mac', MAC, { platform: 'MacIntel', touchPoints: 5 }],
  ])('is held back from %s', (_, userAgent, device) => {
    browser(userAgent, device);
    render(<SiteProvider site={HELD}><Offer /></SiteProvider>);
    expect(screen.getByText('no app')).toBeInTheDocument();
  });

  it.each([
    ['a Mac', MAC, { platform: 'MacIntel', touchPoints: 0 }],
    ['an Android phone', ANDROID, {}],
  ])('is offered to %s as soon as the page runs, while held back from iPhones and iPads', (_, userAgent, device) => {
    browser(userAgent, device);
    render(<SiteProvider site={HELD}><Offer /></SiteProvider>);
    expect(screen.getByText('app 6823615370')).toBeInTheDocument();
  });
});
