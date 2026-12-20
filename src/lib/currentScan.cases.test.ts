import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { currentEvent, currentScan, MOVED_AFTER_DELIVERY_MS } from './stages';
import type { Stage, TrackingEvent } from '../types';

type Scan = [Stage, string];
interface Case { name: string; scans: Scan[]; current: Scan }

const file = path.join(__dirname, '../../shared/current-scan-cases.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8')) as { '//': string; cases: Case[] };

const events = (scans: Scan[]): TrackingEvent[] => scans.map(([stage, occurredAt], index) => ({
  id: `scan-${index}`, parcelId: 'parcel', stage, occurredAt, description: stage,
}));

describe('the current scan, as the iPhone and Android read it (shared/current-scan-cases.json)', () => {
  it.each(data.cases.map((test) => [test.name, test] as const))('%s', (_name, test) => {
    const current = currentEvent(events(test.scans));
    expect([current?.stage, current?.occurredAt]).toEqual(test.current);
  });

  it('reads a stored row by its occurred_at, as the server does', () => {
    const rows = [{ stage: 'delivered', occurred_at: '2026-03-03T10:00:00Z' }, { stage: 'in_transit', occurred_at: '2026-03-03T10:12:00Z' }];
    expect(currentScan([...rows].reverse())?.stage).toBe('delivered');
    const later = { stage: 'in_transit', occurred_at: new Date(Date.parse(rows[0].occurred_at) + MOVED_AFTER_DELIVERY_MS).toISOString() };
    expect(currentScan([later, rows[0]])?.stage).toBe('in_transit');
  });

  it('keeps the scan as it is when a time does not read', () => {
    const [delivered, onTheWay] = events([['delivered', 'later'], ['in_transit', '2026-03-03T10:12:00Z']]);
    expect(currentScan([onTheWay, delivered])?.stage).toBe('in_transit');
  });
});
