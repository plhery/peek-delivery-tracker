import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { holdPromptForTest, resetInstallPrompt } from '../lib/installPrompt';
import type { Site } from '../lib/site';
import { SiteProvider } from '../SiteContext';
import { PEEK_SITE, renderOnPeek } from '../test/site';
import { ComputerAppRow } from './ComputerAppRow';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track }));

const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const events = () => mocks.track.mock.calls.map(([name, outcome, spot]) => [name, outcome, spot]);

beforeEach(() => {
  mocks.track.mockReset();
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(WINDOWS);
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
});
afterEach(() => { act(() => resetInstallPrompt()); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('Settings’ row to install Peek on this computer', () => {
  it('shows the browser’s prompt from Settings, counted shown and started', async () => {
    renderOnPeek(<ComputerAppRow />);
    expect(screen.queryByRole('button', { name: 'Install Peek on this computer' })).not.toBeInTheDocument();
    const prompt = { prompt: vi.fn(async () => {}), userChoice: Promise.resolve({ outcome: 'dismissed' as const }) };
    act(() => holdPromptForTest(prompt));
    await userEvent.click(screen.getByRole('button', { name: 'Install Peek on this computer' }));
    expect(prompt.prompt).toHaveBeenCalledOnce();
    expect(events()).toEqual([['computer-app-view', undefined, 'settings'], ['computer-app-install', 'started', 'settings']]);
  });

  it('links the Microsoft Store on Windows where the site has a listing and the browser can’t install it', async () => {
    const site: Site = { ...PEEK_SITE, microsoftStore: '9NPEEKSTORE1' };
    render(<SiteProvider site={site}><ComputerAppRow /></SiteProvider>);
    const link = screen.getByRole('link', { name: 'Install Peek on this computer' });
    expect(link).toHaveAttribute('href', 'https://apps.microsoft.com/detail/9NPEEKSTORE1?mode=direct&cid=web-settings');
    link.addEventListener('click', (event) => event.preventDefault());
    await userEvent.click(link);
    expect(events()).toEqual([['computer-app-view', undefined, 'settings'], ['computer-app-store', undefined, 'settings']]);
  });
});
