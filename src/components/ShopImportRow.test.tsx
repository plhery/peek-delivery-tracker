import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Site } from '../lib/site';
import { SiteProvider } from '../SiteContext';
import { PEEK_SITE } from '../test/site';
import { ShopImportRow } from './ShopImportRow';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track }));

const APP_STORE = { id: '6761234567', providerToken: '128000000' };
const ANDROID = { package: 'com.example.peek', testGroup: null, fdroid: null, releases: null };
const SHOPS: Site = { ...PEEK_SITE, appStore: APP_STORE, android: ANDROID, shopImport: ['amazon'] };
const events = () => mocks.track.mock.calls.map(([name, outcome, spot, reason]) => [name, outcome, spot, reason]);
const row = () => screen.getByRole('button', { name: /Import from shops/ });

function settings(site: Site) {
  return render(<SiteProvider site={site}><div className="settings-box"><ShopImportRow /></div></SiteProvider>);
}

beforeEach(() => mocks.track.mockReset());

describe('Settings’ Import from shops on the web', () => {
  it('offers the row, marked App, counted once as Settings show it', () => {
    const view = settings(SHOPS);
    expect(row()).toHaveTextContent('Import from shopsApp');
    expect(row()).toHaveAttribute('aria-expanded', 'false');
    view.rerender(<SiteProvider site={SHOPS}><div className="settings-box"><ShopImportRow /></div></SiteProvider>);
    expect(events()).toEqual([['shop-import-web-shown', undefined, undefined, undefined]]);
  });

  it('shows nothing, uncounted, where the apps import from no shop or the site has no app', () => {
    const view = settings({ ...SHOPS, shopImport: undefined });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    view.unmount();
    settings({ ...SHOPS, appStore: null, android: null });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(events()).toEqual([]);
  });

  it('opens the apps’ links under the row, counted as opened and as each link followed', async () => {
    const user = userEvent.setup();
    settings(SHOPS);
    await user.click(row());
    expect(row()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('In the Peek app, import from the shops you buy from')).toBeVisible();
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://apps.apple.com/app/apple-store/id6761234567?pt=128000000&ct=web-settings-shops&mt=8',
      expect.stringContaining('com.example.peek'),
      'https://apps.apple.com/app/apple-store/id6761234567?pt=128000000&ct=web-settings-shops&mt=12',
    ]);
    for (const link of links) link.addEventListener('click', (event) => event.preventDefault());
    await user.click(links[1]);
    await user.click(row());
    expect(screen.queryByText('In the Peek app, import from the shops you buy from')).not.toBeInTheDocument();
    expect(events()).toEqual([
      ['shop-import-web-shown', undefined, undefined, undefined],
      ['shop-import-web-open', undefined, undefined, undefined],
      ['shop-import-web-app', undefined, undefined, 'android'],
    ]);
  });
});
