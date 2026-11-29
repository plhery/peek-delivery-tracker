import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '../../shared/locales/en.json';
import { appStorePageId } from '../lib/appStore';
import { translateMessage } from '../lib/messages';
import { SiteProvider } from '../SiteContext';
import { PEEK_SITE } from '../test/site';
import { GuidePage } from './GuidePage';
import { parseGuide } from './markdown';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1';
const OWN = 'https://apps.apple.com/app/id6823615370';
const OTHER = 'https://apps.apple.com/es/app/apple-store/id375380948';

vi.mock('../lib/analytics', () => ({ trackScreen: vi.fn(), startAnalytics: vi.fn(async () => undefined) }));

const guide = parseGuide([
  '---', 'title: The app', 'description: Where to get it.', 'slug: the-app', 'picture: Pip holds a phone.',
  'published: 2026-10-04', 'updated: 2026-11-09', '---', '',
  `Get it from the [App Store](${OWN}); the shop has [its own app](${OTHER}).`, '',
].join('\n'));
const t = (key: Parameters<typeof translateMessage>[1], variables?: Record<string, string | number>) => translateMessage('en', key, variables, en);
const page = (site = PEEK_SITE) => <SiteProvider site={site}><GuidePage guide={guide} id="iphone-app" locale="en" t={t} links={[]} others={[]} /></SiteProvider>;
const held = { ...PEEK_SITE, appStoreHeldBack: true };

afterEach(() => { vi.restoreAllMocks(); });

describe('a guide’s link to an app on the App Store', () => {
  it('reads the app an App Store address names', () => {
    expect(appStorePageId(OWN)).toBe('6823615370');
    expect(appStorePageId('https://apps.apple.com/pl/app/id6823615370')).toBe('6823615370');
    expect(appStorePageId(OTHER)).toBe('375380948');
    expect(appStorePageId('https://apps.apple.com/app/apple-store/id6823615370?pt=1&ct=web-more&mt=8')).toBe('6823615370');
    for (const address of ['https://post.example/', 'https://apps.apple.com.evil.example/app/id1', 'https://apps.apple.com/app/id12x']) {
      expect(appStorePageId(address)).toBeNull();
    }
  });

  it('links the site’s own app while the site holds nothing back', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    render(page());
    expect(screen.getByRole('link', { name: 'App Store' })).toHaveAttribute('href', OWN);
  });

  it('writes the site’s own app as text on an iPhone while the site holds it back, and still links it on a computer', () => {
    expect(renderToString(page(held))).not.toContain(OWN);
    const computer = render(page(held));
    expect(screen.getByRole('link', { name: 'App Store' })).toHaveAttribute('href', OWN);
    computer.unmount();
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    render(page(held));
    expect(screen.queryByRole('link', { name: 'App Store' })).toBeNull();
    expect(screen.getByText(/Get it from the App Store; the shop has/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'its own app' })).toHaveAttribute('href', OTHER);
  });
});
