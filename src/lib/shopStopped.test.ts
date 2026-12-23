import { describe, expect, it } from 'vitest';
import type { ParcelWithEvents } from '../types';
import { parcelShopName } from './shops';
import { shopStopped } from './shopStopped';

// Synthetic parcels only: one Amazon delivers itself, which only the phone's reads of the shop follow.
const phoneFollowed: ParcelWithEvents = {
  id: 'parcel', carrier: 'amazon-logistics', trackingNumber: 'FR0000000001', label: 'Lamp', createdAt: '2026-12-01T08:00:00Z',
  syncStatus: 'ok', shop: { site: 'amazon.fr', readAt: '2026-12-10T08:00:00Z', paused: 'signed_out' },
  events: [{ id: 'scan', parcelId: 'parcel', stage: 'in_transit', description: 'On its way', occurredAt: '2026-12-09T08:00:00Z' }],
};

describe('a shop parcel whose updates stopped', () => {
  it.each(['signed_out', 'check', 'disconnected'] as const)('says why while only the phone follows it: %s', (paused) => {
    expect(shopStopped({ ...phoneFollowed, shop: { ...phoneFollowed.shop!, paused } })).toBe(paused);
  });

  it('holds for an Amazon number with no carrier yet', () => {
    expect(shopStopped({ ...phoneFollowed, carrier: 'unknown', trackingNumber: 'TBA000000000001' })).toBe('signed_out');
  });

  it('says nothing while the shop is read, or the parcel has no shop', () => {
    expect(shopStopped({ ...phoneFollowed, shop: { ...phoneFollowed.shop!, paused: null } })).toBeNull();
    expect(shopStopped({ ...phoneFollowed, shop: undefined })).toBeNull();
  });

  it('says nothing once delivered or archived', () => {
    expect(shopStopped({ ...phoneFollowed, events: [...phoneFollowed.events,
      { id: 'done', parcelId: 'parcel', stage: 'delivered', description: 'Delivered', occurredAt: '2026-12-11T08:00:00Z' }] })).toBeNull();
    expect(shopStopped({ ...phoneFollowed, archivedAt: '2026-12-12T08:00:00Z' })).toBeNull();
  });

  it('says nothing for a parcel the server or a carrier follows, which keeps updating', () => {
    expect(shopStopped({ ...phoneFollowed, carrier: 'amazon-order', trackingNumber: '000-0000000-0000000' })).toBeNull();
    expect(shopStopped({ ...phoneFollowed, carrier: 'dhl', trackingNumber: '1234567899' })).toBeNull();
    expect(shopStopped({ ...phoneFollowed, carrier: 'amazon-shipping', trackingNumber: 'FR0000000001' })).toBeNull();
  });

  it('names the shop its line names, else its site’s', () => {
    expect(parcelShopName({ ...phoneFollowed, fromShop: { id: 'amazon', name: 'Amazon' } })).toBe('Amazon');
    expect(parcelShopName(phoneFollowed)).toBe('Amazon');
    expect(parcelShopName({ shop: { site: 'shop.example', readAt: null, paused: 'check' } })).toBe('shop.example');
  });
});
