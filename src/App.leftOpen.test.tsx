import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import './test/accountScreens';
import { ParcelsProvider } from './store/ParcelsContext';
import { renderOnPeek } from './test/site';
import type { ParcelRepo, ParcelWithEvents } from './types';

const SHOES = '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a01';
const LAMP = '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a02';

function parcel(id: string, label: string): ParcelWithEvents {
  return {
    id, label, trackingNumber: `1ZDEMO20260000000${id.slice(-1)}`, carrier: 'ups', createdAt: new Date(Date.now() - 86_400_000).toISOString(), syncStatus: 'ok',
    events: [{ id: `scan-${id}`, parcelId: id, stage: 'in_transit', description: 'Departed facility', occurredAt: new Date().toISOString() }],
  };
}

function accountRepo(more: Partial<ParcelRepo> = {}) {
  let listed = [parcel(SHOES, 'Running shoes'), parcel(LAMP, 'Desk lamp')];
  let changed: () => void = () => undefined;
  const repo: ParcelRepo = {
    mode: 'api', list: vi.fn(async () => listed), add: vi.fn(), rename: vi.fn(), remove: vi.fn(), refresh: vi.fn(async () => listed),
    subscribe: (onChange) => { changed = onChange; return () => undefined; },
    ...more,
  };
  return { repo, async lose(id: string) { listed = listed.filter((one) => one.id !== id); await act(async () => { changed(); }); } };
}

const page = (name: string) => screen.findByRole('dialog', { name });

beforeEach(() => { window.history.replaceState(null, '', '/'); });

describe('a parcel’s page left open', () => {
  it('has the words of a note not yet saved again after the browser’s Back, for that parcel alone', async () => {
    renderOnPeek(<ParcelsProvider repo={accountRepo({ setNote: vi.fn() }).repo}><App apiAuth={{ userId: 'account', getAccessToken: async () => 'token' }} /></ParcelsProvider>);
    const note = async (name: string) => {
      fireEvent.click(await screen.findByRole('button', { name: new RegExp(name) }));
      fireEvent.click(within(await page(name)).getByRole('button', { name: 'Add a note', hidden: true }));
      return within(await page('Your note')).getByRole('textbox');
    };
    const back = async (name: string) => {
      act(() => { window.history.back(); });
      await waitFor(() => expect(screen.queryByRole('dialog', { name, hidden: true })).not.toBeInTheDocument());
      expect(screen.queryByRole('dialog', { name: 'Your note', hidden: true })).not.toBeInTheDocument();
    };
    fireEvent.change(await note('Running shoes'), { target: { value: 'Ring twice' } });
    await back('Running shoes');
    expect(await note('Desk lamp')).toHaveValue('');
    await back('Desk lamp');
    expect(await note('Running shoes')).toHaveValue('Ring twice');
  });
});
