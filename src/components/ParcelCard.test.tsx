import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import de from '../../shared/locales/de.json';
import { I18nProvider } from '../i18n';
import { trackAction } from '../lib/analytics';
import '../lib/carriers';
import { SWIPE_ACTION_STORAGE_KEY } from '../lib/swipeAction';
import { resetShopShown } from '../lib/shopShown';
import { resetShopStoppedShown } from '../lib/shopStopped';
import type { ParcelWithEvents } from '../types';
import { ParcelCard } from './ParcelCard';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));

// Friday 27 November 2026, 18:00 on this device's clock. Synthetic parcels only.
const NOW = new Date(2026, 10, 27, 18, 0);
// The carrier has only the label, made yesterday, and gives today as the day.
const labelOnly: ParcelWithEvents = {
  id: 'parcel', carrier: 'planzer', trackingNumber: 'TEST00000001', label: 'Winter coat', createdAt: '2026-11-27T05:00:00Z',
  syncStatus: 'ok', expectedDelivery: '2026-11-27',
  events: [{ id: 'label', parcelId: 'parcel', stage: 'registered', description: 'Scan', occurredAt: new Date(2026, 10, 26, 13, 33).toISOString() }],
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe('a card’s day', () => {
  /** Peek AI's doubt on the carrier's day: parcels with only a label came after theirs 62 times in 100. */
  const doubted: ParcelWithEvents = { ...labelOnly, peekAi: { says: 'later', why: 'label', carrier_day: '2026-11-27', sure: 0.62 } };

  it('is the carrier’s while it has only the label, as for any other parcel', () => {
    render(<ParcelCard parcel={labelOnly} onOpen={vi.fn()} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    expect(card.querySelector('.parcel-card__top > .parcel-card__eta')).toHaveTextContent(/^expected today$/);
    expect(card.querySelector('.peek-ai-doubt')).toBeNull();
    expect(card).toHaveAccessibleName(/expected: today/);
    expect(card).not.toHaveAccessibleName(/Peek AI/);
    expect(trackAction).not.toHaveBeenCalledWith('peek-ai-doubt-shown');
  });

  it('takes Peek AI’s “?” while it doubts the day, in place of words after its name, and is counted shown', () => {
    render(<ParcelCard parcel={doubted} onOpen={vi.fn()} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    const day = card.querySelector('.parcel-card__top > .parcel-card__eta');
    expect(day).toHaveTextContent(/^expected today\?$/);
    expect(day?.querySelector('.peek-ai-doubt')).toHaveAccessibleName('Peek AI: maybe after that day');
    expect(card.querySelector('.peek-ai-phrase')).toBeNull();
    expect(card).toHaveAccessibleName(/expected: today\. Peek AI: maybe after that day/);
    expect(trackAction).toHaveBeenCalledWith('peek-ai-doubt-shown');
  });

  it('takes it on Next up too, after the stage and the day', () => {
    render(<ParcelCard parcel={doubted} variant="hero" onOpen={vi.fn()} />);
    const summary = screen.getByRole('button', { name: /Winter coat/ }).querySelector('.parcel-card__summary');
    expect(summary?.querySelector('.parcel-card__state')).toHaveTextContent('Label created');
    expect(summary?.querySelector('.parcel-card__eta')).toHaveTextContent(/^expected today\?$/);
    expect(summary?.querySelector('.peek-ai-phrase')).toBeNull();
  });

  it('says the day is expected once the parcel moves', () => {
    const moving = { ...labelOnly, events: [...labelOnly.events,
      { id: 'scan', parcelId: 'parcel', stage: 'in_transit' as const, description: 'Scan', occurredAt: new Date(2026, 10, 27, 9, 0).toISOString() }] };
    render(<ParcelCard parcel={moving} onOpen={vi.fn()} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    expect(card.querySelector('.parcel-card__top > .parcel-card__eta')).toHaveTextContent(/^expected today$/);
    expect(card).toHaveAccessibleName(/expected: today/);
  });

  it('gives the stage alone once the day has passed with no scan', () => {
    vi.setSystemTime(new Date(2026, 10, 28, 9, 0));
    render(<ParcelCard parcel={labelOnly} variant="hero" onOpen={vi.fn()} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    expect(card.querySelector('.parcel-card__eta')).toBeNull();
    expect(card).not.toHaveTextContent(/today|expected/);
  });
});

describe('a card’s shop', () => {
  beforeEach(() => { resetShopShown(); vi.mocked(trackAction).mockClear(); });
  const badge = (card: HTMLElement) => card.querySelector('.parcel-card__marks .shop-badge');

  it('shows the shop it was bought from in a badge beside its carrier, and counts it shown once and opened', () => {
    const onOpen = vi.fn();
    const { rerender } = render(<ParcelCard parcel={{ ...labelOnly, fromShop: { id: 'temu', name: 'Temu' } }} onOpen={onOpen} />);
    const card = screen.getByRole('button', { name: /Winter coat/ });
    expect(badge(card)).toHaveTextContent(/^TemuFrom Temu$/);
    expect(badge(card)).toHaveAttribute('title', 'From Temu');
    expect(card).toHaveAccessibleName(/From Temu/);
    rerender(<ParcelCard parcel={{ ...labelOnly, fromShop: { id: 'temu', name: 'Temu' } }} variant="hero" onOpen={onOpen} />);
    expect(badge(screen.getByRole('button', { name: /Winter coat/ }))).toHaveTextContent(/^Temu/);
    expect(vi.mocked(trackAction).mock.calls).toEqual([['shop-badge-shown', undefined, undefined, 'temu']]);
    screen.getByRole('button', { name: /Winter coat/ }).click();
    expect(vi.mocked(trackAction)).toHaveBeenLastCalledWith('shop-badge-open', undefined, undefined, 'temu');
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('shows the badge even where its name says the shop, and none for a parcel without a shop', () => {
    render(<ParcelCard parcel={{ ...labelOnly, id: 'named', label: 'Amazon order', fromShop: { id: 'amazon', name: 'Amazon' } }} onOpen={vi.fn()} />);
    render(<ParcelCard parcel={{ ...labelOnly, id: 'plain' }} onOpen={vi.fn()} />);
    expect(badge(screen.getByRole('button', { name: /Amazon order/ }))).toHaveTextContent(/^Amazon/);
    expect(badge(screen.getByRole('button', { name: /Winter coat/ }))).toBeNull();
    expect(screen.getByRole('button', { name: /Winter coat/ })).not.toHaveTextContent(/From/);
    expect(vi.mocked(trackAction).mock.calls).toEqual([['shop-badge-shown', undefined, undefined, 'amazon']]);
  });

  it('names a shop Peek doesn’t know, counted as another', () => {
    render(<ParcelCard parcel={{ ...labelOnly, fromShop: { id: null, name: 'Corner Shop' } }} onOpen={vi.fn()} />);
    expect(badge(screen.getByRole('button', { name: /Winter coat/ }))).toHaveTextContent(/^Corner Shop/);
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('shop-badge-shown', undefined, undefined, 'other');
  });
});

describe('a card whose updates from the shop stopped', () => {
  // Amazon delivers it itself: only the phone's reads of amazon.fr follow it.
  const stopped: ParcelWithEvents = { ...labelOnly, id: 'stopped', carrier: 'amazon-logistics', trackingNumber: 'FR0000000001', label: 'Lamp',
    fromShop: { id: 'amazon', name: 'Amazon' }, shop: { site: 'amazon.fr', readAt: '2026-11-26T08:00:00Z', paused: 'signed_out' } };
  beforeEach(() => { resetShopShown(); resetShopStoppedShown(); vi.mocked(trackAction).mockClear(); });
  const shownStopped = () => vi.mocked(trackAction).mock.calls.filter(([name]) => name === 'shop-stopped-shown');

  it('says so under its name, the shop’s badge beside its carrier, and counts it shown once by reason', () => {
    const { rerender } = render(<ParcelCard parcel={stopped} onOpen={vi.fn()} />);
    const card = screen.getByRole('button', { name: /Lamp/ });
    expect(card.querySelector('.parcel-card__sender')).toHaveTextContent(/^Updates stopped$/);
    expect(card.querySelector('.shop-badge')).toHaveTextContent(/^Amazon/);
    expect(card.querySelector('.parcel-card__stopped')).toHaveTextContent(/^Updates stopped$/);
    expect(card).toHaveAccessibleName(/From Amazon\. Updates stopped/);
    rerender(<ParcelCard parcel={stopped} variant="hero" onOpen={vi.fn()} />);
    expect(shownStopped()).toEqual([['shop-stopped-shown', undefined, 'card', 'signed_out']]);
  });

  it('says so alone where its name names the shop already', () => {
    render(<ParcelCard parcel={{ ...stopped, label: 'Amazon order', shop: { ...stopped.shop!, paused: 'disconnected' } }} onOpen={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Amazon order/ }).querySelector('.parcel-card__sender')).toHaveTextContent(/^Updates stopped$/);
    expect(shownStopped()).toEqual([['shop-stopped-shown', undefined, 'card', 'disconnected']]);
  });

  it.each([
    ['read', { shop: { site: 'amazon.fr', readAt: null, paused: null } }],
    ['delivered', { events: [...labelOnly.events, { id: 'done', parcelId: 'stopped', stage: 'delivered' as const, description: 'Delivered', occurredAt: new Date(2026, 10, 27, 9).toISOString() }] }],
    ['archived', { archivedAt: '2026-11-27T10:00:00Z' }],
    ['followed by a carrier', { carrier: 'dhl' as const, trackingNumber: '1234567899' }],
    ['followed by the server from its order', { carrier: 'amazon-order' as const, trackingNumber: '000-0000000-0000000' }],
  ])('says nothing while %s', (_, change) => {
    render(<ParcelCard parcel={{ ...stopped, ...change }} onOpen={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Lamp/ })).not.toHaveTextContent('Updates stopped');
    expect(shownStopped()).toEqual([]);
  });
});

describe('a card swiped left', () => {
  beforeEach(() => vi.mocked(trackAction).mockClear());
  afterEach(() => localStorage.removeItem(SWIPE_ACTION_STORAGE_KEY));

  // The tray's button is hidden from assistive technology until the swipe shows it; a click stands for the swipe.
  it('archives it, unless this browser’s Settings say delete', async () => {
    const onArchive = vi.fn(async () => {});
    render(<ParcelCard parcel={labelOnly} onOpen={vi.fn()} onArchive={onArchive} onDelete={vi.fn()} />);
    // Archive's tray keeps its orange.
    expect(document.querySelector('.parcel-card-swipe__tray')).not.toHaveClass('parcel-card-swipe__tray--delete');
    fireEvent.click(screen.getByLabelText('Archive Winter coat'));
    await waitFor(() => expect(onArchive).toHaveBeenCalledOnce());
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('card-swipe-archive');
  });

  it('asks before deleting, as the page does, and the card comes back on Cancel', async () => {
    localStorage.setItem(SWIPE_ACTION_STORAGE_KEY, 'delete');
    const onDelete = vi.fn(async () => {});
    render(<ParcelCard parcel={labelOnly} onOpen={vi.fn()} onArchive={vi.fn()} onDelete={onDelete} />);
    const tray = screen.getByLabelText('Delete Winter coat');
    expect(tray).toHaveTextContent('Delete');
    // A delete's tray is red.
    expect(tray.closest('.parcel-card-swipe__tray')).toHaveClass('parcel-card-swipe__tray--delete');
    fireEvent.click(tray);
    let question = await screen.findByRole('dialog', { name: 'Permanently delete Winter coat?' });
    expect(question).toHaveTextContent('Its tracking history will be erased. This can’t be undone.');
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('card-swipe-delete');
    fireEvent.click(within(question).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.querySelector('.parcel-card-swipe')).not.toHaveAttribute('data-swipe'));
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(tray);
    question = await screen.findByRole('dialog', { name: 'Permanently delete Winter coat?' });
    fireEvent.click(within(question).getByRole('button', { name: 'Delete permanently' }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledOnce());
  });

  it.each([['en', undefined, 'Permanently delete parcel?'], ['de', de, 'Paket dauerhaft löschen?']] as const)('names a parcel without a name as its language writes it, in %s', async (locale, messages, name) => {
    localStorage.setItem(SWIPE_ACTION_STORAGE_KEY, 'delete');
    render(<I18nProvider initialLocale={locale} initialMessages={messages}>
      <ParcelCard parcel={{ ...labelOnly, label: '' }} onOpen={vi.fn()} onDelete={vi.fn()} />
    </I18nProvider>);
    fireEvent.click(document.querySelector('.parcel-card-swipe__tray button') ?? document.querySelector('.parcel-card-swipe__tray')!);
    expect(await screen.findByRole('dialog', { name })).toBeInTheDocument();
  });

  it('says a refused delete under the card, and keeps it', async () => {
    localStorage.setItem(SWIPE_ACTION_STORAGE_KEY, 'delete');
    render(<ParcelCard parcel={labelOnly} onOpen={vi.fn()} onDelete={vi.fn(async () => { throw new Error('The server answered 500'); })} />);
    fireEvent.click(screen.getByLabelText('Delete Winter coat'));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Delete permanently' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t delete this parcel. Try again.');
    expect(screen.getByRole('button', { name: /^Winter coat/ })).toBeInTheDocument();
  });

  it('archives where a card can’t be deleted, and doesn’t swipe with neither', () => {
    localStorage.setItem(SWIPE_ACTION_STORAGE_KEY, 'delete');
    const { unmount } = render(<ParcelCard parcel={labelOnly} onOpen={vi.fn()} onArchive={vi.fn()} />);
    expect(screen.getByLabelText('Archive Winter coat')).toBeInTheDocument();
    unmount();
    render(<ParcelCard parcel={labelOnly} onOpen={vi.fn()} />);
    expect(document.querySelector('.parcel-card-swipe__tray')).toBeNull();
  });
});
