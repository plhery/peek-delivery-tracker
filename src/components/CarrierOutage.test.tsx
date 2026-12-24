import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { toParcel } from '../store/apiRepo';
import type { ApiPackageRow } from '../generated/apiContract';
import type { ParcelWithEvents, TrackingEvent } from '../types';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';
import { trackAction } from '../lib/analytics';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));

const PAGE = 'https://colisprive.com/moncolis/pages/DetailColis.aspx?numColis=TESTCP00001&lang=fr';
const scan = (stage: TrackingEvent['stage'], day: number): TrackingEvent => ({
  id: `scan-${day}`, parcelId: 'parcel', stage, description: 'Scan', occurredAt: `2026-11-${day}T08:00:00Z`,
});
const parcel: ParcelWithEvents = {
  id: 'parcel', carrier: 'colis-prive', trackingNumber: 'TESTCP00001', label: 'Shoes', createdAt: '2026-11-17T12:00:00Z',
  syncStatus: 'error', syncError: 'carrier:transport', events: [scan('in_transit', 18)],
  carrierOutage: { carrier: 'colis-prive', since: '2026-11-19T12:20:41Z', trackingUrl: PAGE },
};
const detail = (values: Partial<ParcelWithEvents> = {}) => render(<ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()}
  onRename={vi.fn()} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()}
  onArchive={vi.fn()} onDelete={vi.fn()} />);

describe('a carrier whose site is down', () => {
  it('reads the outage the API serves', () => {
    const row = { id: 'parcel', tracking_number: 'TESTCP00001', carrier: 'colis-prive', created_at: '2026-11-17T12:00:00Z',
      sync_status: 'error', tracking_events: [], carrier_outage: { carrier: 'colis-prive', since: '2026-11-19T12:20:41Z', tracking_url: PAGE } };
    expect(toParcel(row as unknown as ApiPackageRow).carrierOutage).toEqual(parcel.carrierOutage);
    expect(toParcel({ ...row, carrier_outage: undefined } as unknown as ApiPackageRow)).not.toHaveProperty('carrierOutage');
  });

  it('says so calmly on the card, in place of the failed check', () => {
    const { container, unmount } = render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    expect(screen.getByText('Colis Privé’s tracking is having problems')).toHaveClass('parcel-card__notice--calm');
    expect(screen.queryByText('Couldn’t get the latest update')).not.toBeInTheDocument();
    // The card stays one button: the carrier's page is on the parcel's own page.
    expect(container.querySelector('a')).toBeNull();
    unmount();
    render(<ParcelCard parcel={{ ...parcel, carrierOutage: undefined }} onOpen={vi.fn()} />);
    expect(screen.getByText('Couldn’t get the latest update')).toBeInTheDocument();
  });

  it('keeps the card on what the carrier waits for from the reader', () => {
    render(<ParcelCard parcel={{ ...parcel, events: [scan('failed_attempt', 19)] }} notice="Check the carrier’s next steps" onOpen={vi.fn()} />);
    expect(screen.getByText('Check the carrier’s next steps')).toBeInTheDocument();
    expect(screen.queryByText(/tracking is having problems/)).not.toBeInTheDocument();
  });

  it('says neither that nor that a check failed on the card of a parcel its reader has, by the carrier or the reader\'s mark', () => {
    const row = { id: 'parcel', tracking_number: 'TESTCP00001', carrier: 'colis-prive', created_at: '2026-11-17T12:00:00Z', sync_status: 'error',
      sync_error: 'carrier:transport', tracking_events: [{ id: 'way', package_id: 'parcel', stage: 'in_transit', description: 'Scan', occurred_at: '2026-11-18T08:00:00Z' }] };
    const card = (over: object) => {
      const { container, unmount } = render(<ParcelCard parcel={toParcel({ ...row, ...over } as unknown as ApiPackageRow)} onOpen={vi.fn()} />);
      const notice = container.querySelector('.parcel-card__notice')?.textContent ?? null;
      unmount();
      return notice;
    };
    const mark = { marked_delivered_at: '2026-11-20T08:00:00Z' };
    const outage = { carrier_outage: { carrier: 'colis-prive', since: '2026-11-19T12:20:41Z', tracking_url: PAGE } };
    expect(card({})).toBe('Couldn’t get the latest update');
    expect(card(mark)).toBeNull();
    expect(card(outage)).toBe('Colis Privé’s tracking is having problems');
    expect(card({ ...outage, ...mark })).toBeNull();
    expect(card({ tracking_events: [...row.tracking_events, { ...row.tracking_events[0], id: 'end', stage: 'delivered', occurred_at: '2026-11-19T08:00:00Z' }] })).toBeNull();
  });

  it('says so on the parcel\'s page with a link to the carrier\'s own page, promising no time', () => {
    detail();
    expect(screen.getAllByRole('status').find((line) => line.textContent)).toHaveTextContent(
      'Colis Privé’s tracking is having problems right now. Your tracking will update as soon as it’s back.');
    const link = screen.getByRole('link', { name: 'Check on Colis Privé’s site' });
    expect(link).toHaveAttribute('href', PAGE);
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.queryByText(/couldn’t be reached|Couldn’t get/i)).not.toBeInTheDocument();
  });

  it('shows no link when the API serves none, and nothing once the parcel is delivered', () => {
    const { unmount } = detail({ carrierOutage: { carrier: 'colis-prive', since: '2026-11-19T12:20:41Z' } });
    expect(screen.getByText(/tracking is having problems right now/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Check on/ })).not.toBeInTheDocument();
    unmount();
    detail({ events: [scan('delivered', 19), scan('in_transit', 18)], syncStatus: 'ok', syncError: undefined });
    expect(screen.queryByText(/tracking is having problems/)).not.toBeInTheDocument();
  });
});

describe('a carrier that refuses every check', () => {
  const refusal = { carrierOutage: undefined, syncError: 'carrier:challenge', carrierRefusal: { carrier: 'speedy' as const, since: '2026-11-19T12:20:41Z', trackingUrl: PAGE } };

  it('reads what the API serves, beside no outage', () => {
    const row = { id: 'parcel', tracking_number: 'TESTCP00001', carrier: 'speedy', created_at: '2026-11-17T12:00:00Z',
      sync_status: 'error', tracking_events: [], carrier_refusal: { carrier: 'speedy', since: '2026-11-19T12:20:41Z', tracking_url: PAGE } };
    expect(toParcel(row as unknown as ApiPackageRow)).toMatchObject({ carrierRefusal: refusal.carrierRefusal });
    expect(toParcel(row as unknown as ApiPackageRow)).not.toHaveProperty('carrierOutage');
  });

  it('says so calmly on the card, once a day in the counts, unless the carrier waits on the reader', () => {
    vi.mocked(trackAction).mockClear();
    const { rerender } = render(<ParcelCard parcel={{ ...parcel, ...refusal }} onOpen={vi.fn()} />);
    expect(screen.getByText('Can’t check Speedy right now')).toHaveClass('parcel-card__notice--calm');
    expect(screen.queryByText('Couldn’t get the latest update')).not.toBeInTheDocument();
    rerender(<ParcelCard parcel={{ ...parcel, ...refusal, label: 'Boots' }} onOpen={vi.fn()} />);
    expect(vi.mocked(trackAction).mock.calls.filter(([name]) => name === 'carrier-refusal-shown')).toHaveLength(1);
    rerender(<ParcelCard parcel={{ ...parcel, ...refusal, id: 'missed', events: [scan('failed_attempt', 19)] }} notice="Check the carrier’s next steps" onOpen={vi.fn()} />);
    expect(screen.queryByText(/Can’t check/)).not.toBeInTheDocument();
    expect(vi.mocked(trackAction).mock.calls.filter(([name]) => name === 'carrier-refusal-shown')).toHaveLength(1);
  });

  it('says so on the parcel’s page with a link to the carrier’s own, which counts as this one', () => {
    vi.mocked(trackAction).mockClear();
    detail({ ...refusal, id: 'page' });
    expect(screen.getAllByRole('status').find((line) => line.textContent)).toHaveTextContent('Speedy isn’t answering Peek right now.');
    fireEvent.click(screen.getByRole('link', { name: 'Check on Speedy’s site' }));
    expect(vi.mocked(trackAction).mock.calls.filter(([name]) => name === 'carrier-refusal-shown' || name === 'parcel-carrier-link'))
      .toEqual([['carrier-refusal-shown'], ['parcel-carrier-link', undefined, undefined, 'refusal']]);
  });

  it('links the carrier’s page once, there and not under the number too', () => {
    const website = { name: 'Open the Speedy website' };
    const { unmount } = detail({ carrier: 'speedy', ...refusal });
    expect(screen.queryByRole('link', website)).toBeNull();
    unmount();
    const without = detail({ carrier: 'speedy', ...refusal, carrierRefusal: { ...refusal.carrierRefusal, trackingUrl: undefined } });
    expect(screen.getByRole('link', website)).toBeInTheDocument();
    without.unmount();
    detail({ carrier: 'speedy', carrierOutage: refusal.carrierRefusal });
    expect(screen.getByRole('link', website)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Check on Speedy’s site' })).toBeInTheDocument();
  });
});
