import { describe, expect, it } from 'vitest';
import { testView } from '../../test/parcelLinks';
import type { RecentParcel } from '../recents';
import { deviceExport } from './deviceExport';

const recent = (overrides: Partial<RecentParcel> = {}): RecentParcel => {
  const view = testView();
  return {
    id: view.link.id, key: 'f'.repeat(64), name: null, carrier: view.parcel.carrier, stage: 'in_transit', syncStatus: 'ok',
    expectedDelivery: null, updatedAt: null, lastSeenAt: '2026-11-18T10:00:00.000Z', snapshot: view, ...overrides,
  };
};

describe('deviceExport', () => {
  it('writes each parcel as last shown, with its name, link and archive date, and never its owner key', () => {
    const file = deviceExport([recent({ name: 'Winter boots', archivedAt: '2026-11-18T12:00:00.000Z' }), recent()],
      new Date('2026-11-19T08:00:00.000Z'), 'https://peek.example');
    expect(file.exportedAt).toBe('2026-11-19T08:00:00.000Z');
    expect(file.mode).toBe('device');
    expect(file.packages[0]).toMatchObject({ label: 'Winter boots', archivedAt: '2026-11-18T12:00:00.000Z' });
    expect(file.packages[0].link).toMatch(/^https:\/\/peek\.example\/p\//);
    expect(file.packages[1]).not.toHaveProperty('archivedAt');
    expect(JSON.stringify(file)).not.toContain('f'.repeat(64));
    expect(file).not.toHaveProperty('orders');
  });

  it('leaves out who a parcel is for, where it was addressed to and who took it, which its page alone shows', () => {
    const view = testView();
    const parcel = { ...view.parcel, receiverName: 'Rosa Example', receiverAddress: '1 Example Lane\n75001 Paris', signedBy: 'S. Example', signedByRecipient: true };
    const file = JSON.stringify(deviceExport([recent({ snapshot: { ...view, parcel } })], new Date(0), 'https://peek.example'));
    expect(file).toContain(view.parcel.trackingNumber);
    expect(file).not.toMatch(/Rosa|Example|receiver|signedBy/);
  });

  it('lists the orders waiting for a tracking number after the parcels, as an account’s file does', () => {
    const file = deviceExport([recent()], new Date('2026-11-19T08:00:00.000Z'), 'https://peek.example', [], [
      { id: 'o1', name: 'Running shoes', note: 'Size 42', createdAt: '2026-11-18T09:00:00.000Z' },
      { id: 'o2', name: 'Desk lamp', createdAt: '2026-11-18T10:00:00.000Z' },
    ]);
    expect(file.orders).toEqual([
      { label: 'Running shoes', note: 'Size 42', created_at: '2026-11-18T09:00:00.000Z' },
      { label: 'Desk lamp', note: null, created_at: '2026-11-18T10:00:00.000Z' },
    ]);
    expect(Object.keys(file)).toEqual(['exportedAt', 'mode', 'packages', 'orders']);
  });

  it('names the shop of each parcel and order, and an order’s day and stage, as an account’s file does', () => {
    const file = deviceExport([recent({ shop: 'Amazon' }), recent({ shop: 'Corner Shop' })], new Date('2026-11-19T08:00:00.000Z'),
      'https://peek.example', [], [
        { id: 'o1', name: 'Running shoes', createdAt: '2026-11-18T09:00:00.000Z', shop: 'Temu', orderedOn: '2026-11-17', stage: 'shipped', stageAt: '2026-11-18T08:00:00.000Z' },
        { id: 'o2', name: 'Desk lamp', createdAt: '2026-11-18T10:00:00.000Z', stage: 'preparing' },
      ]);
    expect(file.packages[0].fromShop).toEqual({ id: 'amazon', name: 'Amazon' });
    expect(file.packages[1].fromShop).toEqual({ id: null, name: 'Corner Shop' });
    expect(file.orders).toEqual([
      { label: 'Running shoes', note: null, created_at: '2026-11-18T09:00:00.000Z', from_shop: { id: 'temu', name: 'Temu' },
        ordered_on: '2026-11-17', stage: 'shipped', stage_at: '2026-11-18T08:00:00.000Z' },
      { label: 'Desk lamp', note: null, created_at: '2026-11-18T10:00:00.000Z', stage: 'preparing' },
    ]);
  });
});
