import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WebPushNotificationService } from './push';
import { SupabaseServiceClient } from './supabase';

// A carrier often logs a scan on the way minutes after its delivery. The parcel's page keeps the delivery
// (`currentScan`), and so does its notification. Synthetic scans only.

beforeEach(() => {
  vi.spyOn(SupabaseServiceClient.prototype, 'relayScans').mockResolvedValue([]);
  vi.spyOn(SupabaseServiceClient.prototype, 'providerCopyScans').mockResolvedValue([]);
  vi.spyOn(SupabaseServiceClient.prototype, 'archivedPackageIds').mockResolvedValue(new Set());
  vi.spyOn(SupabaseServiceClient.prototype, 'stillPending').mockResolvedValue(true);
});
afterEach(() => vi.restoreAllMocks());

interface Scan { id: string; stage: string; at: string; stored: string; back?: 'under_way' | 'called_off' }
const round: Scan = { id: 'round', stage: 'out_for_delivery', at: '2026-11-05T07:10:00Z', stored: '2026-11-05T08:00:00Z' };
const delivery: Scan = { id: 'delivery', stage: 'delivered', at: '2026-11-05T10:40:00Z', stored: '2026-11-05T10:45:00Z' };
const closing: Scan = { id: 'closing', stage: 'in_transit', at: '2026-11-05T10:52:00Z', stored: '2026-11-05T10:55:00Z' };

/** The scans told when those named are pending, the parcel holding all of `scans` and saved in `stage`; and those recorded as handled. */
async function told(scans: readonly Scan[], pending: readonly string[], said: 'title' | 'body' = 'title', saved = 'delivered') {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const service = new WebPushNotificationService(client, '', '', '', () => Date.parse('2026-11-05T13:00:00Z'));
  const sent: string[] = [];
  vi.spyOn(service, 'send').mockImplementation(async (row) => { sent.push(`${String(row.event_id)}: ${String(service.payload(row)[said])}`); });
  const recorded = vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  const newestFirst = [...scans].sort((a, b) => b.at.localeCompare(a.at));
  vi.spyOn(client, 'recentScans').mockResolvedValue(new Map([['pkg', newestFirst.map(({ id, stage, at, stored, back }) => ({
    id, stage: stage as 'delivered', occurredAt: at, storedAt: stored, stageSource: 'carrier_map', description: id, location: '', source: 'royal-mail',
    ...(back ? { returnState: back } : {}),
    ...(saved === 'delivered' || saved === 'returned' ? { end: saved } : {}),
  }))]]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', newestFirst[0]!.at]]));
  vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(scans.filter(({ id }) => pending.includes(id)).map(({ id, stage, at, stored }) => ({
    subscription_id: 'sub', package_id: 'pkg', event_id: id, stage, occurred_at: at, event_created_at: stored, event_has_time: true, locale: 'en',
    label: 'Shoes', package_stage: saved,
  })));
  await service.dispatch();
  return { sent, handled: recorded.mock.calls.flatMap(([, ids]) => ids).sort() };
}

describe('a scan on the way within the hour after the delivery', () => {
  it('leaves the delivery the news when one check brings both', async () => {
    expect(await told([round, { ...delivery, stored: closing.stored }, closing], ['delivery', 'closing']))
      .toEqual({ sent: ['delivery: It’s arrived'], handled: ['closing', 'delivery'] });
  });

  it('is no news once the delivery was told', async () => {
    expect(await told([round, delivery, closing], ['closing'])).toEqual({ sent: [], handled: ['closing'] });
  });

  it('does not make the delivery old news when the carrier publishes it last', async () => {
    expect((await told([round, { ...delivery, stored: '2026-11-05T11:30:00Z' }, closing], ['delivery'])).sent).toEqual(['delivery: It’s arrived']);
  });

  it('is news an hour after it, when the carrier has the parcel on its way again', async () => {
    const again: Scan = { ...closing, id: 'again', at: '2026-11-05T11:40:00Z', stored: '2026-11-05T11:45:00Z' };
    expect((await told([round, delivery, again], ['again'], 'title', 'in_transit')).sent).toEqual(['again: On its way']);
  });

  it('is news when it makes the parcel ready for pickup: its reader has to fetch it', async () => {
    const shelf: Scan = { ...closing, id: 'shelf', stage: 'ready_for_pickup' };
    expect((await told([round, delivery, shelf], ['shelf'])).sent).toEqual(['shelf: Ready for pickup']);
  });

  it('tells a parcel ready for pickup with the last day saved to collect it', async () => {
    const shelf: Scan = { ...closing, id: 'shelf', stage: 'ready_for_pickup' };
    const asked = vi.spyOn(SupabaseServiceClient.prototype, 'lastDaysToCollect').mockResolvedValue(new Map([['pkg', '2026-11-12']]));
    try {
      expect((await told([round, shelf], ['shelf'], 'body')).sent).toEqual(['shelf: Shoes · collect by Thu 12 Nov']);
      expect(asked).toHaveBeenCalledWith(['pkg']);
      asked.mockClear();
      expect((await told([round, delivery], ['delivery'])).sent).toEqual(['delivery: It’s arrived']);
      expect(asked).not.toHaveBeenCalled();
    } finally { asked.mockRestore(); }
  });
});

describe('a scan dated after the end the server keeps the parcel at', () => {
  const late: Scan = { ...closing, id: 'late', at: '2026-11-05T12:05:00Z', stored: '2026-11-05T12:10:00Z' };

  it('is no news, and leaves the delivery the news when one check brings both', async () => {
    expect(await told([round, delivery, late], ['late'])).toEqual({ sent: [], handled: ['late'] });
    expect(await told([round, { ...delivery, stored: late.stored }, late], ['delivery', 'late']))
      .toEqual({ sent: ['delivery: It’s arrived'], handled: ['delivery', 'late'] });
  });

  it('does not make the delivery old news when that is stored last, once', async () => {
    const door: Scan = { ...delivery, stored: '2026-11-05T12:40:00Z' };
    expect(await told([round, door, late], ['delivery'])).toEqual({ sent: ['delivery: It’s arrived'], handled: ['delivery'] });
    // Another source's delivery was told before.
    const copy: Scan = { ...delivery, id: 'copy', at: '2026-11-05T10:20:00Z' };
    expect((await told([round, copy, door, late], ['delivery'])).sent).toEqual([]);
    // An older scan stored last is no news either.
    expect((await told([{ ...round, stored: door.stored }, delivery, late], ['round'])).sent).toEqual([]);
  });

  it('is news when it tells a problem or a place to collect the parcel', async () => {
    for (const stage of ['exception', 'ready_for_pickup']) {
      expect((await told([round, delivery, { ...late, stage }], ['late'])).sent).toHaveLength(1);
    }
  });

  it('is news when it starts a return, and so is the way back after it, as the page says both', async () => {
    const back: Scan = { ...late, back: 'under_way' };
    expect((await told([round, delivery, back], ['late'])).sent).toEqual(['late: Return in progress']);
    const hub: Scan = { ...closing, id: 'hub', at: '2026-11-05T12:35:00Z', stored: '2026-11-05T12:40:00Z' };
    expect((await told([round, delivery, back, hub], ['hub'])).sent).toEqual(['hub: Return in progress']);
  });

  it('is no news when it calls off the return started before it, as the page keeps the delivery', async () => {
    const back: Scan = { ...late, back: 'under_way' };
    const off: Scan = { ...closing, id: 'off', at: '2026-11-05T12:35:00Z', stored: '2026-11-05T12:40:00Z', back: 'called_off' };
    expect((await told([round, delivery, back, off], ['off'])).sent).toEqual([]);
  });

  it('is news when the earlier carrier\'s copy of it tells a problem, as the page heads with it', async () => {
    const hub: Scan = { ...closing, id: 'hub', at: '2026-11-05T12:35:20Z', stored: '2026-11-05T12:40:00Z' };
    const copy: Scan = { ...hub, id: 'copy', stage: 'exception' };
    const handedOver = (...rows: (Scan & { by?: string })[]) => vi.mocked(SupabaseServiceClient.prototype.relayScans).mockResolvedValue([{
      id: 'pkg', carrier: 'india-post', carrier_data: { original_carrier: 'india-post', active_tracking_carrier: 'royal-mail' },
      tracking_events: rows.map(({ id, stage, at, stored, by = 'royal-mail' }) => ({ id, stage, occurred_at: at, created_at: stored, provider_event_id: `${by}:${id}` })),
    }]);
    handedOver(round, delivery, hub, { ...copy, by: 'india-post' });
    expect((await told([round, delivery, hub, copy], ['hub', 'copy'])).sent).toEqual(['copy: Needs attention']);
    // A copy that tells the scan's own step is no more news than the scan.
    handedOver(round, delivery, hub, { ...copy, stage: 'in_transit', by: 'india-post' });
    expect((await told([round, delivery, hub, { ...copy, stage: 'in_transit' }], ['hub', 'copy'])).sent).toEqual([]);
  });

  it('is news when it is the next day\'s round, over a hub\'s scan too', async () => {
    const before: Scan = { ...delivery, at: '2026-11-04T10:40:00Z', stored: '2026-11-04T10:45:00Z' };
    const hub: Scan = { ...closing, id: 'hub', at: '2026-11-04T19:05:00Z', stored: '2026-11-04T19:10:00Z' };
    expect((await told([before, round], ['round'])).sent).toEqual(['round: Out for delivery']);
    expect((await told([before, hub, round], ['round'])).sent).toEqual(['round: Out for delivery']);
  });

  it('is no news either when a problem is only the return told again', async () => {
    const returned: Scan = { ...delivery, id: 'returned', stage: 'returned' };
    expect((await told([round, returned, { ...late, stage: 'exception' }], ['late'], 'title', 'returned')).sent).toEqual([]);
  });
});
