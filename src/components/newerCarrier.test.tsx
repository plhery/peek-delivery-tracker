import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import '../test/parcelCode';
import { LINK_ID, testView } from '../test/parcelLinks';
import { ParcelEntry } from '../peek/ParcelEntry';
import type { CarrierId, ParcelWithEvents } from '../types';
import { ChangeCarrierSheet } from './ChangeCarrierSheet';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';

const mocks = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock('../peek/links', async (original) => ({ ...await original<typeof import('../peek/links')>(), readParcelLink: mocks.read }));

// A reader's parcel can be with a carrier Peek added after the page they have open was built.
const NEWER = 'added-since' as CarrierId;
const createdAt = new Date(Date.now() - 3_600_000).toISOString();
const waiting: ParcelWithEvents = { id: 'parcel', carrier: NEWER, trackingNumber: '12345678', label: 'Books', createdAt, syncStatus: 'waiting', events: [] };
const PARCELS: Record<string, ParcelWithEvents> = {
  'with no scans yet': waiting,
  'its carrier could not be reached for': { ...waiting, syncStatus: 'error', syncError: 'carrier:unavailable' },
  'its carrier asks a postcode for': { ...waiting, syncStatus: 'error', syncError: 'carrier:input_required', inputNeeded: { carrier: NEWER, field: 'dpdPostcode' } },
  'under way': { ...waiting, syncStatus: 'ok', lastSyncedAt: createdAt,
    events: [{ id: 'scan', parcelId: 'parcel', stage: 'in_transit', occurredAt: createdAt, description: 'Scan', carrier: NEWER }] },
  'waiting for pickup': { ...waiting, syncStatus: 'ok', pickupPostcodeAsked: true,
    events: [{ id: 'scan', parcelId: 'parcel', stage: 'ready_for_pickup', occurredAt: createdAt, description: 'Scan', carrier: NEWER }] },
  'handed to it': { ...waiting, carrier: 'dhl', trackingSource: NEWER, activeTrackingNumber: '87654321' },
};

afterEach(() => history.replaceState(null, '', '/'));

it.each(Object.entries(PARCELS))('shows a parcel %s under a carrier the page does not know', async (_name, parcel) => {
  const list = render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
  expect(screen.getByTitle('Unknown carrier')).toBeInTheDocument();
  list.unmount();

  const page = render(<ParcelDetail parcel={parcel} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()}
    onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
  expect(document.querySelector('.detail__hero')).toHaveTextContent('Unknown carrier');
  page.unmount();

  const change = render(<ChangeCarrierSheet parcel={parcel} onChange={vi.fn()} onClose={vi.fn()} />);
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  change.unmount();

  mocks.read.mockResolvedValue(testView({ owner: true, parcel: { ...parcel, id: 'link' } }));
  history.replaceState(null, '', `/p/${LINK_ID}`);
  const link = render(<ParcelEntry linkId={LINK_ID} />);
  expect(await screen.findAllByText('Unknown carrier')).not.toHaveLength(0);
  expect(link.container.querySelector('.peekp-card')).toBeInTheDocument();
});

it('waits for "the carrier" where it has no name for it', () => {
  render(<ParcelCard parcel={waiting} onOpen={vi.fn()} />);
  expect(screen.getByText('Waiting for the carrier')).toBeInTheDocument();
});
