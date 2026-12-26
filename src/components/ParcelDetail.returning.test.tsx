import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetShownToday } from '../lib/shownToday';
import { I18nProvider, loadMessages } from '../i18n';
import { SUPPORTED_LOCALES, type Locale } from '../lib/locale';
import type { ParcelWithEvents, Stage, TrackingEvent } from '../types';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

const scan = (id: string, stage: Stage, description: string, hoursAgo: number): TrackingEvent => (
  { id, parcelId: 'parcel-back', stage, description, occurredAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString() });
const parcel: ParcelWithEvents = {
  id: 'parcel-back', carrier: 'postnord', trackingNumber: 'TEST00000002', label: 'Winter boots', createdAt: '2026-09-10T12:00:00Z',
  syncStatus: 'ok', returnScan: 'refused',
  events: [scan('sent', 'in_transit', 'Departed', 90), scan('refused', 'exception', 'Refused by the recipient', 60), scan('back', 'in_transit', 'Arrived at the terminal', 30)],
};
const shown = (action = 'parcel-returning-shown') => tracked.mock.calls.filter(([name]) => name === action).length;

const page = (values: Partial<ParcelWithEvents> = {}) => (
  <ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />
);

beforeEach(() => { resetShownToday(); tracked.mockClear(); });
afterEach(() => { resetShownToday(); });

describe('a parcel on its way back to its sender', () => {
  it('says so on its page in place of its stage, since when, why and what to do', () => {
    render(page());
    expect(screen.getAllByText('Return in progress').length).toBeGreaterThan(0);
    expect(screen.getByText(/^On its way back since /)).toHaveClass('detail__arrival');
    const says = document.querySelector('.detail__carrier-says');
    expect(says).toHaveTextContent('What PostNord says');
    expect(says).toHaveTextContent('Refused by the recipient');
    expect(screen.getByText('PostNord is taking it back to the sender. Contact the sender about a refund or a new delivery.')).toBeInTheDocument();
    expect(document.querySelector('.progress-track--warn')).not.toBeNull();
    expect(screen.queryByText(/Needs attention/)).toBeNull();
  });

  it('names the carrier whose scan started the return as the one that says so and takes it back', () => {
    const events = parcel.events.map((event) => event.id === 'refused' ? { ...event, carrier: 'dpd-fr' as const } : event);
    render(page({ events }));
    expect(document.querySelector('.detail__carrier-says')).toHaveTextContent('What DPD France says');
    expect(screen.getByText('DPD France is taking it back to the sender. Contact the sender about a refund or a new delivery.')).toBeInTheDocument();
  });

  describe('why it goes back', () => {
    const missed: TrackingEvent = { ...scan('missed', 'failed_attempt', 'Zustellversuch: Empfänger nicht angetroffen', 72), template: { id: 'recipient_absent', language: 'de' } };
    const events = [parcel.events[0]!, missed, ...parcel.events.slice(1)];
    /** French puts no-break spaces before its colons. */
    const plain = (words: string | null) => words!.replaceAll(/\s/g, ' ');
    const lines = () => [...document.querySelectorAll('.detail__arrival')].map((line) => line.textContent);

    it.each<[Locale, string]>([
      ['de', 'Zustellversuch: Empfänger nicht angetroffen'], ['en', 'Delivery attempted, recipient absent'], ['es', 'Intento de entrega: destinatario ausente'],
      ['fr', 'Tentative de livraison : destinataire absent'], ['it', 'Tentativo di consegna: destinatario assente'], ['pl', 'Próba doręczenia: adresat nieobecny'],
      ['pt', 'Tentativa de entrega: destinatário ausente'], ['pt-br', 'Tentativa de entrega: destinatário ausente'], ['ru', 'Попытка доставки: получателя не было на месте'],
      ['uk', 'Спроба доставки: отримувача не було на місці'], ['zh', '派送未成功：收件人不在'],
    ])('is a line under the status, with its day and the words of its history, in %s', async (locale, words) => {
      const messages = await loadMessages(locale);
      render(<I18nProvider initialLocale={locale} initialMessages={messages}>{page({ events, returnReasonScan: 'missed' })}</I18nProvider>);
      const [, reason, ...more] = lines().map(plain);
      expect(more).toEqual([]);
      expect(reason).toMatch(/^\S.*\d.* · /);
      expect(reason!.split(' · ')[1]).toBe(words);
      expect([...document.querySelectorAll('.tracking-journal *')].some((row) => plain(row.textContent) === words)).toBe(true);
    });

    it('covers every language', () => { expect(SUPPORTED_LOCALES).toHaveLength(11); });

    it('stays once the parcel is back, and is not there where its server names no scan or no return is shown', () => {
      const { rerender } = render(page({ events: [...events, scan('end', 'returned', 'Returned', 1)], returnReasonScan: 'missed' }));
      expect(lines().at(-1)).toMatch(/ · Delivery attempted, recipient absent$/);
      rerender(page({ events }));
      expect(lines()).toEqual([expect.stringMatching(/^On its way back since /)]);
      rerender(page({ events: events.slice(0, 2), returnScan: undefined, returnReasonScan: 'missed' }));
      expect(lines()).toEqual([]);
    });

    it('is counted shown once a day for each parcel, on its page alone', () => {
      const reason = () => shown('parcel-return-reason-shown');
      render(<ParcelCard parcel={{ ...parcel, events, returnReasonScan: 'missed' }} onOpen={vi.fn()} />);
      render(page({ events }));
      expect(reason()).toBe(0);
      const view = render(page({ events, returnReasonScan: 'missed' }));
      view.rerender(page({ events, returnReasonScan: 'missed', label: 'Boots' }));
      expect(reason()).toBe(1);
    });
  });

  it('names the shop the reader sends it back to, and says neither who takes it back nor since when', () => {
    const shop = { site: 'amazon.fr', readAt: null, paused: null } as const;
    const sentBack = [scan('home', 'delivered', 'Delivered', 90), scan('refused', 'exception', 'Return started', 2)];
    const { rerender } = render(page({ carrier: 'ups', shop: { ...shop, returned: 'under_way' }, events: sentBack }));
    expect(screen.getAllByText('Return in progress').length).toBeGreaterThan(0);
    const says = document.querySelector('.detail__carrier-says');
    expect(says).toHaveTextContent('What Amazon says');
    expect(says).toHaveTextContent('Return started');
    expect(screen.queryByText(/^On its way back since /)).toBeNull();
    expect(screen.queryByText(/taking it back to the sender/)).toBeNull();
    // Called off, it is the delivered parcel it was.
    rerender(page({ carrier: 'ups', shop, returnScan: undefined, events: sentBack.slice(0, 1) }));
    expect(screen.queryByText('Return in progress')).toBeNull();
    expect(screen.getAllByText('Delivered').length).toBeGreaterThan(0);
  });

  it('says so on its card, without a second mark for the problem', () => {
    const { container, rerender } = render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    expect(screen.getAllByText('Return in progress')).toHaveLength(1);
    expect(screen.getByRole('button', { name: /Return in progress/ })).toBeInTheDocument();
    // Its newest scan is the problem that started it: the card says no "Needs attention" beside the return.
    rerender(<ParcelCard parcel={{ ...parcel, events: parcel.events.slice(0, 2) }} onOpen={vi.fn()} />);
    expect(container).toHaveTextContent('Return in progress');
    expect(container).not.toHaveTextContent('Needs attention');
  });

  it('is a returned parcel once its carrier has it back, and a problem where no return started', () => {
    const { container, rerender } = render(<ParcelCard parcel={{ ...parcel, events: [...parcel.events, scan('end', 'returned', 'Returned', 1)] }} onOpen={vi.fn()} />);
    expect(container).toHaveTextContent('Returned to sender');
    expect(container).not.toHaveTextContent('Return in progress');
    rerender(<ParcelCard parcel={{ ...parcel, returnScan: undefined, events: parcel.events.slice(0, 2) }} onOpen={vi.fn()} />);
    expect(container).toHaveTextContent('Needs attention');
  });

  it('was sent back where its carrier never says when the sender has it: on its way, and once it counts as returned', () => {
    const { container, rerender } = render(<ParcelCard parcel={{ ...parcel, sentBack: true }} onOpen={vi.fn()} />);
    expect(screen.getAllByText('Sent back')).toHaveLength(1);
    const returned = { ...parcel, sentBack: true, returnScan: undefined, events: [...parcel.events, scan('end', 'returned', '', 1)] };
    rerender(<ParcelCard parcel={returned} onOpen={vi.fn()} />);
    expect(screen.getAllByText('Sent back')).toHaveLength(1);
    expect(container).not.toHaveTextContent('Returned to sender');
    // Called off, or delivered after all, the parcel says what it said before.
    rerender(<ParcelCard parcel={{ ...parcel, sentBack: true, returnScan: undefined }} onOpen={vi.fn()} />);
    expect(container).not.toHaveTextContent('Sent back');
    expect([shown('parcel-sent-back-shown'), shown()]).toEqual([1, 0]);
  });

  it('says so all over its page, a scan of its return without words included', () => {
    render(page({ sentBack: true, returnScan: undefined, events: [...parcel.events, scan('end', 'returned', '', 1)] }));
    expect(screen.queryByText('Returned to sender')).toBeNull();
    expect(document.querySelector('.tracking-journal')).toHaveTextContent('Sent back');
    expect(document.querySelector('.progress-track')).toHaveAccessibleName(/Sent back$/);
  });

  it('is counted shown once a day for each parcel, however often it is drawn, and not without a return', () => {
    const view = render(page());
    view.rerender(page({ label: 'Boots' }));
    render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    expect(shown()).toBe(1);
    render(<ParcelCard parcel={{ ...parcel, id: 'another' }} onOpen={vi.fn()} />);
    expect(shown()).toBe(2);
    render(<ParcelCard parcel={{ ...parcel, id: 'silent', returnScan: undefined }} onOpen={vi.fn()} />);
    expect(shown()).toBe(2);
  });
});
