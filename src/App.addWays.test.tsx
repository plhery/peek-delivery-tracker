import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import './test/accountScreens';
import { inspectPushState } from './lib/pushNotifications';
import { SiteProvider } from './SiteContext';
import { createDemoRepo } from './store/demoRepo';
import { ParcelsProvider } from './store/ParcelsContext';
import { PEEK_SITE } from './test/site';
import type { ParcelRepo } from './types';

vi.mock('./lib/pushNotifications', async (original) => ({ ...await original<typeof import('./lib/pushNotifications')>(), inspectPushState: vi.fn() }));
vi.mock('./lib/addByEmail', () => ({ readAddByEmail: vi.fn(() => new Promise(() => {})), openAddByEmail: vi.fn(), closeAddByEmail: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  vi.mocked(inspectPushState).mockResolvedValue({ kind: 'unsupported' });
});

describe('Add’s other ways in an account’s deliveries', () => {
  it('closes Add and opens Settings on Add parcels by email from Emails', async () => {
    const repo: ParcelRepo = { ...createDemoRepo(localStorage), mode: 'api' };
    const user = userEvent.setup();
    render(<SiteProvider site={{ ...PEEK_SITE, emailImport: true }}>
      <ParcelsProvider repo={repo}><App apiAuth={{ userId: 'account', getAccessToken: async () => 'token' }} accountEmail="alex@example.com" /></ParcelsProvider>
    </SiteProvider>);
    await user.click(await screen.findByRole('button', { name: 'Add a parcel' }));
    await user.click(await screen.findByRole('button', { name: 'Emails' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Add a parcel' })).not.toBeInTheDocument());
    expect(await screen.findByRole('heading', { name: 'Add parcels by email' })).toBeVisible();
  });
});
