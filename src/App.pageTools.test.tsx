import { act, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import './test/accountScreens';
import type { Opening } from './lib/openingTimesConfig';
import { createDemoRepo } from './store/demoRepo';
import { ParcelsProvider } from './store/ParcelsContext';
import { fakeModelContext } from './test/modelContext';
import { renderOnPeek } from './test/site';
import type { ParcelRepo, ParcelWithEvents } from './types';

const SHOES = '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a01';

function shoes(): ParcelWithEvents {
  return {
    id: SHOES,
    trackingNumber: '1ZDEMO202600000001',
    label: 'Running shoes',
    carrier: 'ups',
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
    syncStatus: 'ok',
    note: 'Gift for Anneliese',
    events: [{ id: 'scan-1', parcelId: SHOES, stage: 'in_transit', description: 'Departed facility', occurredAt: new Date().toISOString() }],
  };
}

function accountRepo(): ParcelRepo {
  return {
    mode: 'api',
    list: vi.fn().mockResolvedValue([shoes()]),
    add: vi.fn(),
    rename: vi.fn(),
    remove: vi.fn(),
    refresh: vi.fn().mockResolvedValue([shoes()]),
  };
}

/** The deliveries in a browser with WebMCP, once their tools are registered. */
async function renderApp(repo: ParcelRepo) {
  const context = fakeModelContext();
  renderOnPeek(<ParcelsProvider repo={repo}><App /></ParcelsProvider>);
  await waitFor(() => expect(context.tools.size).toBe(4));
  return context;
}

beforeEach(() => {
  window.history.replaceState({}, '', '/');
});

describe('the deliveries for an assistant in the browser', () => {
  it('lists an account\'s parcels without their notes, and opens one\'s page', async () => {
    const opening = window.peekOpening = { page: 'list', end: vi.fn() } as Opening;
    const { call } = await renderApp(accountRepo());
    await screen.findByRole('button', { name: /Running shoes/ });
    // A measured opening: the deliveries stood, and a card opens.
    await waitFor(() => expect([opening.shown, opening.works]).toEqual([expect.any(Number), expect.any(Number)]));
    const listed = await call('list_parcels', {});
    expect(listed).toMatchObject({ total: 1, parcels: [{ id: SHOES, name: 'Running shoes', statusText: 'Departed facility' }] });
    expect(JSON.stringify(listed)).not.toContain('Anneliese');
    await act(() => call('open_parcel', { parcelId: SHOES }));
    expect(await screen.findByRole('dialog', { name: 'Running shoes' })).toBeInTheDocument();
    expect(window.location.search).toContain(`parcel=${SHOES}`);
  });

  it('opens Add with the number, adding nothing, and again with the next', async () => {
    const repo = accountRepo();
    const { call } = await renderApp(repo);
    await screen.findByRole('button', { name: /Running shoes/ });
    await act(() => call('open_parcel', { parcelId: SHOES }));
    await screen.findByRole('dialog', { name: 'Running shoes' });
    await act(() => call('add_parcel', { trackingNumber: 'LX123456789CN' }));
    let sheet = await screen.findByRole('dialog', { name: 'Add a parcel' });
    expect(within(sheet).getByLabelText(/tracking number or link/i)).toHaveValue('LX123456789CN');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Running shoes' })).not.toBeInTheDocument());
    await act(() => call('add_parcel', { trackingNumber: '1ZDEMO202600000002' }));
    sheet = await screen.findByRole('dialog', { name: 'Add a parcel' });
    await waitFor(() => expect(within(sheet).getByLabelText(/tracking number or link/i)).toHaveValue('1ZDEMO202600000002'));
    expect(repo.add).not.toHaveBeenCalled();
  });

  it('reads none of the demo\'s parcels, and opens Add all the same', async () => {
    const { call } = await renderApp(createDemoRepo(window.localStorage));
    await expect(call('list_parcels', {})).rejects.toMatchObject({ reason: 'demo' });
    await act(() => call('add_parcel', { trackingNumber: 'LX123456789CN' }));
    const sheet = await screen.findByRole('dialog', { name: 'Add a parcel' });
    expect(within(sheet).getByLabelText(/tracking number or link/i)).toHaveValue('LX123456789CN');
  });
});
