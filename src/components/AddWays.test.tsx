import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Site } from '../lib/site';
import { SiteProvider } from '../SiteContext';
import { PEEK_SITE } from '../test/site';
import { AddWays } from './AddWays';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track }));

const APP_STORE = { id: '6761234567', providerToken: '128000000' };
const ANDROID = { package: 'com.example.peek', testGroup: null, fdroid: null, releases: null };
const EVERY_WAY: Site = { ...PEEK_SITE, appStore: APP_STORE, android: ANDROID, shopImport: ['amazon'], emailImport: true, assistants: true };
const events = () => mocks.track.mock.calls.map(([name, outcome, spot, reason]) => [name, outcome, spot, reason]);
const chip = (name: RegExp) => screen.getByRole('button', { name });

function ways(site: Site, signedIn = true) {
  const onOpen = vi.fn();
  const view = render(<SiteProvider site={site}><AddWays signedIn={signedIn} onOpen={onOpen} /></SiteProvider>);
  return { onOpen, view };
}

beforeEach(() => mocks.track.mockReset());

describe('Add’s other ways', () => {
  it('offers Shops, marked App, Emails and ChatGPT under “or let Peek add them”, counted once as it shows', () => {
    const { view } = ways(EVERY_WAY);
    expect(screen.getByText('or let Peek add them')).toBeVisible();
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['ShopsApp', 'Emails', 'ChatGPT']);
    view.rerender(<SiteProvider site={EVERY_WAY}><AddWays signedIn onOpen={vi.fn()} /></SiteProvider>);
    expect(events()).toEqual([['add-ways-shown', undefined, undefined, undefined]]);
  });

  it('shows only the ways the site offers, and nothing, uncounted, where it offers none', () => {
    ways({ ...EVERY_WAY, emailImport: undefined, assistants: undefined, appStore: null, android: null });
    expect(screen.queryByText('or let Peek add them')).not.toBeInTheDocument();
    expect(events()).toEqual([]);
  });

  it('leaves Shops out where the apps import from no shop, and keeps it with only the Android app', () => {
    const { view } = ways({ ...EVERY_WAY, shopImport: undefined });
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['Emails', 'ChatGPT']);
    view.unmount();
    ways({ ...EVERY_WAY, appStore: null, emailImport: undefined, assistants: undefined });
    expect(chip(/Shops/)).toBeVisible();
  });

  it('opens the apps’ links from Shops, counted as opened and as each link followed', async () => {
    const user = userEvent.setup();
    const { onOpen } = ways(EVERY_WAY);
    expect(chip(/Shops/)).toHaveAttribute('aria-expanded', 'false');
    await user.click(chip(/Shops/));
    expect(chip(/Shops/)).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Import from your shops in the Peek app')).toBeVisible();
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://apps.apple.com/app/apple-store/id6761234567?pt=128000000&ct=web-add-ways&mt=8',
      expect.stringContaining('com.example.peek'),
      'https://apps.apple.com/app/apple-store/id6761234567?pt=128000000&ct=web-add-ways&mt=12',
    ]);
    for (const link of links) link.addEventListener('click', (event) => event.preventDefault());
    await user.click(links[2]);
    await user.click(chip(/Shops/));
    expect(screen.queryByText('Import from your shops in the Peek app')).not.toBeInTheDocument();
    expect(onOpen).not.toHaveBeenCalled();
    expect(events()).toEqual([
      ['add-ways-shown', undefined, undefined, undefined],
      ['add-ways-open', undefined, 'app', 'shops'],
      ['add-ways-app-open', undefined, undefined, 'mac'],
    ]);
  });

  it('hands Emails and ChatGPT over to open their page, or sign-in for a guest', async () => {
    const user = userEvent.setup();
    const account = ways(EVERY_WAY);
    await user.click(chip(/Emails/));
    expect(account.onOpen).toHaveBeenCalledWith('emails');
    account.view.unmount();
    const guest = ways(EVERY_WAY, false);
    await user.click(chip(/ChatGPT/));
    expect(guest.onOpen).toHaveBeenCalledWith('chatgpt');
    expect(events().filter(([name]) => name === 'add-ways-open')).toEqual([
      ['add-ways-open', undefined, 'page', 'emails'],
      ['add-ways-open', undefined, 'sign-in', 'chatgpt'],
    ]);
  });
});
