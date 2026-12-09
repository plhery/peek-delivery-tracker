import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import './test/accountScreens';
import { ServerDownError } from './lib/maintenance';
import { createDemoRepo } from './store/demoRepo';
import { ParcelsProvider } from './store/ParcelsContext';
import type { ParcelRepo } from './types';

vi.mock('./lib/pushNotifications', async importOriginal => ({
  ...await importOriginal<typeof import('./lib/pushNotifications')>(),
  inspectPushState: vi.fn().mockResolvedValue({ kind: 'unsupported' }),
}));

const apiAuth = { userId: 'account', getAccessToken: vi.fn().mockResolvedValue('token') };

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  // The edge's /maintenance.json, asked once the server is down, is not there.
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<!doctype html>', { status: 404, headers: { 'Content-Type': 'text/html' } })));
});

afterEach(() => { vi.unstubAllGlobals(); });

describe("an account's passport on a device's first load", () => {
  it('notes nothing while a first read that failed shows no parcels, so the cover does not roll up from 0 once they come', async () => {
    const parcels = (await createDemoRepo(localStorage).list()).filter((parcel) => parcel.events.some((event) => event.stage === 'delivered'));
    localStorage.clear();
    let reload: () => void = () => undefined;
    const repo: ParcelRepo = {
      mode: 'api', add: vi.fn(), rename: vi.fn(), remove: vi.fn(), refresh: vi.fn(), cachedList: () => null,
      list: vi.fn().mockRejectedValueOnce(new ServerDownError(30_000)).mockResolvedValue(parcels),
      subscribe: (listener) => { reload = listener; return () => undefined; },
    };
    const user = userEvent.setup();
    render(<ParcelsProvider repo={repo}><App apiAuth={apiAuth} /></ParcelsProvider>);
    await user.click(await screen.findByRole('button', { name: 'Passport' }));
    expect(document.querySelector('.passport-cover__count')).toHaveTextContent(/^0$/);
    expect(localStorage.getItem('peek-passport-seen:account')).toBeNull();
    expect(localStorage.getItem('peek-passport-numbers:account')).toBeNull();

    // The server answers: the count stands at its value, nothing rolls, and everything held counts as seen.
    await act(async () => { reload(); });
    expect(document.querySelector('.passport-cover__count')).toHaveTextContent(new RegExp(`^${parcels.length}$`));
    expect(document.querySelector('.passport-change')).toBeNull();
    expect(JSON.parse(localStorage.getItem('peek-passport-numbers:account')!)).toEqual({ cover: parcels.length });
    expect(JSON.parse(localStorage.getItem('peek-passport-seen:account')!)).toContain('countries:on');
    expect(screen.getByRole('button', { name: 'Passport' })).toBeVisible();
  });
});
