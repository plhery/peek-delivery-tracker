import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import './test/accountScreens';
import { answerNotificationTaps, NOTIFICATION_ASK, NOTIFICATION_OPEN } from './lib/notificationTap';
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

const MISSING = 'This parcel is no longer in your delivery list.';
const page = (name: string) => screen.findByRole('dialog', { name });

beforeEach(() => { window.history.replaceState(null, '', '/'); });

describe('a notification tapped while something is open in the deliveries', () => {
  let worker: EventTarget;
  let stop: () => void;
  beforeEach(() => {
    worker = new EventTarget();
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: worker });
    stop = answerNotificationTaps();
  });
  afterEach(() => {
    stop();
    delete (navigator as { serviceWorker?: unknown }).serviceWorker;
  });

  /** What public/push-sw.js does: asks, then tells the window that can. */
  async function tap(id: string) {
    const url = `${window.location.origin}/?parcel=${id}&opened=push-delivery`;
    let answer: unknown;
    const send = (type: string) => {
      const event = new MessageEvent('message', { data: { type, url } });
      Object.defineProperty(event, 'ports', { value: [{ postMessage: (given: unknown) => { answer = given; } }] });
      worker.dispatchEvent(event);
    };
    await act(async () => { send(NOTIFICATION_ASK); });
    if (answer) await act(async () => { send(NOTIFICATION_OPEN); });
    return answer;
  }

  it('opens the parcel over Add, which waits behind it with what was typed', async () => {
    renderOnPeek(<ParcelsProvider repo={accountRepo().repo}><App /></ParcelsProvider>);
    await screen.findByRole('button', { name: /Running shoes/ });
    fireEvent.click(screen.getAllByRole('button', { name: /^add( a)? parcel$/i })[0]);
    const add = await page('Add a parcel');
    const field = within(add).getByLabelText(/tracking number or link/i);
    fireEvent.change(field, { target: { value: 'LX123456789CN' } });

    expect(await tap(LAMP)).toBe(true);
    const lamp = await page('Desk lamp');
    expect(window.location.search).toBe(`?parcel=${LAMP}`);
    expect(add.closest('.sheet-backdrop')).toHaveAttribute('data-behind');
    expect(add).toHaveAttribute('inert');

    fireEvent.click(within(lamp).getByRole('button', { name: /back/i }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Desk lamp' })).not.toBeInTheDocument());
    expect(add.closest('.sheet-backdrop')).not.toHaveAttribute('data-behind');
    expect(add).not.toHaveAttribute('inert');
    expect(field).toHaveValue('LX123456789CN');
  });

  it('leaves the page of that parcel as it is, and the address of a parcel it doesn’t list to be loaded', async () => {
    renderOnPeek(<ParcelsProvider repo={accountRepo().repo}><App /></ParcelsProvider>);
    fireEvent.click(await screen.findByRole('button', { name: /Running shoes/ }));
    const shoes = await page('Running shoes');
    const steps = window.history.length;
    expect(await tap(SHOES)).toBe(true);
    expect(shoes).toBeInTheDocument();
    expect(window.history.length).toBe(steps);
    expect(await tap('0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a09')).toBe(false);
    expect(await tap(LAMP)).toBe(true);
    await page('Desk lamp');
    expect(shoes).not.toBeInTheDocument();
  });
});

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
      // The page under its sheet has no name to be found by: the sheet is what shows that both are gone.
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Your note' })).not.toBeInTheDocument());
      expect(screen.queryByRole('dialog', { name })).not.toBeInTheDocument();
    };
    fireEvent.change(await note('Running shoes'), { target: { value: 'Ring twice' } });
    await back('Running shoes');
    expect(await note('Desk lamp')).toHaveValue('');
    await back('Desk lamp');
    expect(await note('Running shoes')).toHaveValue('Ring twice');
  });

  it('closes, and says why, once the parcel is gone from the list', async () => {
    const account = accountRepo();
    renderOnPeek(<ParcelsProvider repo={account.repo}><App /></ParcelsProvider>);
    fireEvent.click(await screen.findByRole('button', { name: /Running shoes/ }));
    await page('Running shoes');
    await account.lose(SHOES);
    expect(await screen.findByText(MISSING)).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Running shoes' })).not.toBeInTheDocument();
    await waitFor(() => expect(window.location.search).toBe(''));
  });

  it('closes onto the deliveries, not onto the page of the parcel open before it', async () => {
    const account = accountRepo();
    renderOnPeek(<ParcelsProvider repo={account.repo}><App /></ParcelsProvider>);
    const lamp = await screen.findByRole('button', { name: /Desk lamp/ });
    fireEvent.click(await screen.findByRole('button', { name: /Running shoes/ }));
    await page('Running shoes');
    fireEvent.click(lamp);
    await page('Desk lamp');
    await account.lose(LAMP);
    expect(await screen.findByText(MISSING)).toBeInTheDocument();
    await waitFor(() => expect(window.location.search).toBe(''));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('says nothing of a parcel deleted on it, nor of an address that names none of the list’s', async () => {
    let deleted!: () => void;
    const deletePermanently = vi.fn(() => new Promise<void>((resolve) => { deleted = resolve; }));
    const account = accountRepo({ deletePermanently });
    window.history.replaceState(null, '', '/?parcel=0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a09');
    renderOnPeek(<ParcelsProvider repo={account.repo}><App /></ParcelsProvider>);
    await screen.findByRole('button', { name: /Running shoes/ });
    expect(screen.queryByText(MISSING)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Running shoes/ }));
    const back = vi.spyOn(window.history, 'back');
    const shoes = await page('Running shoes');
    fireEvent.click(within(shoes).getByRole('button', { name: /^delete/i, hidden: true }));
    fireEvent.click(within(await screen.findByRole('dialog', { name: /delete/i })).getByRole('button', { name: /^delete/i }));
    // The list may be read again before the deletion's own answer.
    await account.lose(SHOES);
    expect(screen.queryByText(MISSING)).not.toBeInTheDocument();
    await act(async () => { deleted(); });
    expect(await screen.findByText(/Running shoes deleted|deleted/i)).toBeInTheDocument();
    expect(deletePermanently).toHaveBeenCalledExactlyOnceWith(SHOES);
    expect(screen.queryByText(MISSING)).not.toBeInTheDocument();
    expect(back).toHaveBeenCalledOnce();
  });
});
