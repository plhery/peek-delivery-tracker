import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WebPushNotificationService } from './push';
import { SupabaseServiceClient } from './supabase';

// A notification tells the step its parcel's page is at (`currentScan`), never one the page left behind. Synthetic scans only.

beforeEach(() => {
  vi.spyOn(SupabaseServiceClient.prototype, 'relayScans').mockResolvedValue([]);
  vi.spyOn(SupabaseServiceClient.prototype, 'providerCopyScans').mockResolvedValue([]);
  vi.spyOn(SupabaseServiceClient.prototype, 'archivedPackageIds').mockResolvedValue(new Set());
  vi.spyOn(SupabaseServiceClient.prototype, 'stillPending').mockResolvedValue(true);
});
afterEach(() => vi.restoreAllMocks());

interface Scan { id: string; stage: string; at: string; stored: string; source?: string }
const scan = (id: string, stage: string, at: string, stored: string, source?: string): Scan => ({
  id, stage, at: `2026-11-0${at}:00Z`, stored: `2026-11-0${stored}:00Z`, ...(source ? { source } : {}),
});
const leg = scan('leg', 'in_transit', '4T18:00', '4T18:30');

/** What an account's device is told when the scans named are pending, the parcel holding all of `scans`: account rows don't say its stage. */
async function told(scans: readonly Scan[], ...pending: string[]) {
  const client = new SupabaseServiceClient('https://example.test', 'test');
  const service = new WebPushNotificationService(client, '', '', '', () => Date.parse('2026-11-05T13:00:00Z'));
  const sent: string[] = [];
  vi.spyOn(service, 'send').mockImplementation(async (row) => { sent.push(`${String(row.event_id)}: ${service.payload(row).title}`); });
  const recorded = vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
  vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
  vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
  const newestFirst = [...scans].sort((a, b) => b.at.localeCompare(a.at));
  vi.spyOn(client, 'recentScans').mockResolvedValue(new Map([['pkg', newestFirst.map(({ id, stage, at, stored, source }) => ({
    id, stage: stage as 'delivered', occurredAt: at, storedAt: stored, stageSource: 'carrier_map', description: id, location: '', source: source ?? 'royal-mail',
  }))]]));
  vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', newestFirst[0]!.at]]));
  vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(scans.filter(({ id }) => pending.includes(id)).map(({ id, stage, at, stored }) => ({
    subscription_id: 'sub', package_id: 'pkg', event_id: id, stage, occurred_at: at, event_created_at: stored, event_has_time: true, locale: 'en', label: 'Shoes',
  })));
  await service.dispatch();
  expect(recorded.mock.calls.flatMap(([, ids]) => ids).sort()).toEqual([...pending].sort());
  return sent;
}

describe('a label or an acceptance after the parcel moved', () => {
  it('leaves the label out, and tells the scan before it when one check brings both', async () => {
    const label = scan('label', 'registered', '5T10:00', '5T10:05', 'evri-uk');
    expect(await told([leg, label], 'label')).toEqual([]);
    // Hours older than the label, the leg is still the parcel's newest news.
    expect(await told([{ ...leg, stored: label.stored }, label], 'leg', 'label')).toEqual(['leg: On its way']);
  });

  it('leaves out a label that follows an acceptance', async () => {
    expect(await told([scan('posted', 'accepted', '4T18:00', '4T18:30'), scan('label', 'registered', '5T10:00', '5T10:05')], 'label')).toEqual([]);
  });

  it('tells the acceptance as the step the page stays at', async () => {
    expect(await told([leg, scan('taken', 'accepted', '5T10:00', '5T10:05', 'evri-uk')], 'taken')).toEqual(['taken: On its way']);
    expect(await told([leg, scan('round', 'out_for_delivery', '5T07:00', '5T07:10'), scan('taken', 'accepted', '5T10:00', '5T10:05')], 'taken')).toEqual([]);
  });

  it('tells a parcel that was only announced or accepted before as ever', async () => {
    const label = scan('label', 'registered', '4T18:00', '4T18:30');
    expect(await told([label], 'label')).toEqual(['label: Label created']);
    expect(await told([label, scan('taken', 'accepted', '5T10:00', '5T10:05')], 'taken')).toEqual(['taken: Received by carrier']);
  });
});

describe('a step behind the one the page is at', () => {
  const attempt = scan('attempt', 'failed_attempt', '5T10:00', '5T10:05');

  it('is no news within the hour either', async () => {
    expect(await told([leg, attempt, scan('shelf', 'in_transit', '5T10:00', '5T10:35', 'evri-uk')], 'shelf')).toEqual([]);
    expect(await told([leg, scan('home', 'delivered', '5T10:20', '5T10:25'), scan('missed', 'failed_attempt', '5T10:00', '5T10:40', 'evri-uk')], 'missed')).toEqual([]);
    expect(await told([scan('next', 'in_transit', '5T10:20', '5T10:25'), scan('cleared', 'customs', '5T10:00', '5T10:40', 'evri-uk')], 'cleared')).toEqual([]);
  });

  it('stays news when it is the same step, a further one or a problem', async () => {
    const early = scan('round', 'out_for_delivery', '5T10:20', '5T10:25');
    expect(await told([leg, attempt, scan('missed', 'failed_attempt', '5T09:50', '5T10:40', 'evri-uk')], 'missed')).toEqual(['missed: Delivery missed']);
    expect(await told([leg, scan('sorted', 'in_transit', '5T10:20', '5T10:25'), scan('van', 'out_for_delivery', '5T10:00', '5T10:40', 'evri-uk')], 'van'))
      .toEqual(['van: Out for delivery']);
    expect(await told([leg, early, scan('held', 'exception', '5T10:00', '5T10:40', 'evri-uk')], 'held')).toEqual(['held: Needs attention']);
  });

  it('is news again once the parcel moves on after it', async () => {
    expect(await told([leg, attempt, scan('depot', 'in_transit', '5T11:30', '5T11:35')], 'depot')).toEqual(['depot: On its way']);
  });
});

it("tells the owner of a returned parcel that its next scans carry it back", async () => {
  const back = scan('back', 'returned', '4T20:00', '4T20:30');
  const trip = scan('trip', 'in_transit', '5T10:00', '5T10:05');
  expect(await told([leg, back, trip], 'trip')).toEqual(['trip: Return in progress']);
  // Out for delivery again, it isn't on its way back.
  expect(await told([leg, back, scan('round', 'out_for_delivery', '5T08:00', '5T08:05'), trip], 'trip')).toEqual(['trip: On its way']);
});

describe('a scan in which customs asks for something', () => {
  /** The words an account's device is told, with the scan's own as its carrier wrote them. */
  async function line(scans: readonly (Scan & { asks?: 'duties' | 'documents' | 'tax_id'; toPoint?: boolean; row?: object })[], pending: string) {
    const client = new SupabaseServiceClient('https://example.test', 'test');
    const service = new WebPushNotificationService(client, '', '', '', () => Date.parse('2026-11-05T13:00:00Z'));
    const sent: string[] = [];
    vi.spyOn(service, 'send').mockImplementation(async (row) => {
      const { title, body } = service.payload(row);
      sent.push(`${String(title)}: ${String(body)}`);
    });
    vi.spyOn(client, 'recordPushDeliveries').mockResolvedValue();
    vi.spyOn(client, 'updatePushSubscription').mockResolvedValue();
    vi.spyOn(client, 'packageJoinTimes').mockResolvedValue(new Map([['pkg', '2026-11-01T08:00:00Z']]));
    const newestFirst = [...scans].sort((a, b) => b.at.localeCompare(a.at));
    vi.spyOn(client, 'recentScans').mockResolvedValue(new Map([['pkg', newestFirst.map(({ id, stage, at, stored, asks, toPoint }) => ({
      id, stage: stage as 'customs', occurredAt: at, storedAt: stored, stageSource: 'carrier_map', description: id, location: '', source: 'usps',
      ...(asks ? { recipientAction: asks } : {}), ...(toPoint ? { toPoint } : {}),
    }))]]));
    vi.spyOn(client, 'latestScanTimes').mockResolvedValue(new Map([['pkg', newestFirst[0]!.at]]));
    vi.spyOn(client, 'listPendingPushNotifications').mockResolvedValue(scans.filter(({ id }) => id === pending).map(({ id, stage, at, stored, row }) => ({
      subscription_id: 'sub', package_id: 'pkg', event_id: id, stage, occurred_at: at, event_created_at: stored, event_has_time: true, locale: 'en', label: 'Shoes', ...row,
    })));
    await service.dispatch();
    return sent;
  }
  const held = scan('held', 'customs', '5T10:00', '5T10:05');

  it('says what it asks for, at customs, on the way or as a problem', async () => {
    expect(await line([leg, { ...held, asks: 'duties' }], 'held')).toEqual(['At customs: Shoes · Import duties or taxes to pay']);
    expect(await line([leg, { ...held, asks: 'documents' }], 'held')).toEqual(['At customs: Shoes · Customs needs documents from you']);
    expect(await line([leg, { ...held, asks: 'tax_id' }], 'held')).toEqual(['At customs: Shoes · Customs needs your tax number']);
    expect(await line([leg, { ...held, stage: 'in_transit', asks: 'duties' }], 'held')).toEqual(['On its way: Shoes · Import duties or taxes to pay']);
    expect(await line([leg, { ...held, stage: 'exception', asks: 'documents' }], 'held')).toEqual(['Needs attention: Shoes · Customs needs documents from you']);
    expect(await line([leg, { ...held, stage: 'out_for_delivery', asks: 'duties', toPoint: true }], 'held')).toEqual(['On its way to the pickup point: Shoes · Import duties or taxes to pay']);
    // Before the day it is expected, as the page's flag comes first.
    expect(await line([leg, { ...held, asks: 'duties', row: { expected_delivery: '2026-11-07' } }], 'held')).toEqual(['At customs: Shoes · Import duties or taxes to pay']);
  });

  it('says what it said before of any other scan at customs', async () => {
    expect(await line([leg, held], 'held')).toEqual([expect.stringMatching(/^At customs: Shoes · .+ is keeping an eye on it$/)]);
  });

  it('asks nothing of a reader whose parcel comes back, waits at a pickup point or was delivered', async () => {
    const back = scan('back', 'returned', '4T20:00', '4T20:30');
    expect(await line([leg, back, { ...held, asks: 'duties' }], 'held')).toEqual(['Return in progress: Shoes · returning to the sender']);
    expect(await line([leg, { ...held, stage: 'ready_for_pickup', asks: 'duties' }], 'held')).toEqual([expect.stringMatching(/^Ready for pickup: Shoes · (?!Import)/)]);
    expect(await line([leg, { ...held, stage: 'delivered', asks: 'duties' }], 'held')).toEqual([expect.stringMatching(/^It’s arrived: Shoes · delivered/)]);
  });
});

describe('a delivery told before', () => {
  const home = scan('home', 'delivered', '4T19:00', '4T19:05');

  it('is no news again without a scan between the two, whichever is dated first', async () => {
    expect(await told([leg, home, scan('again', 'delivered', '5T10:00', '5T10:05')], 'again')).toEqual([]);
    expect(await told([leg, { ...home, at: '2026-11-05T10:30:00Z' }, scan('again', 'delivered', '5T10:00', '5T10:35', 'evri-uk')], 'again')).toEqual([]);
  });

  it('is news again after the parcel went out once more, and once when one check brings two', async () => {
    const again = scan('again', 'delivered', '5T10:00', '5T10:05');
    expect(await told([leg, home, scan('round', 'out_for_delivery', '5T08:00', '5T08:05'), again], 'again')).toEqual(['again: It’s arrived']);
    expect(await told([leg, { ...home, stored: again.stored }, again], 'home', 'again')).toEqual(['again: It’s arrived']);
    // The other one of a single check may have no notice of its own, as after a correction.
    expect(await told([leg, { ...home, stored: again.stored }, again], 'again')).toEqual(['again: It’s arrived']);
  });
});

describe('a step another row of its scan came before', () => {
  /** The parcel's rows as `relayScans` and `providerCopyScans` read them. */
  const row = ({ id, stage, at, stored, source }: Scan, extra = {}) => ({ id, stage, occurred_at: at, created_at: stored, provider_event_id: `${source}:${id}`, ...extra });
  // JS Express, a forwarder, handed the parcel over to SpeedX and tells its scans too.
  const handedOver = (...rows: object[]) => vi.mocked(SupabaseServiceClient.prototype.relayScans).mockResolvedValue([{
    id: 'pkg', carrier: 'js-express', carrier_data: { original_carrier: 'js-express', active_tracking_carrier: 'speedx' }, tracking_events: rows,
  }]);

  it.each([
    ['out_for_delivery', 'Out for delivery'], ['ready_for_pickup', 'Ready for pickup'], ['delivered', 'It’s arrived'],
  ])('is news when that row told less than %s', async (stage, title) => {
    const copy = scan('copy', 'in_transit', '5T10:00', '5T10:05', 'js-express');
    const step = scan('step', stage, '5T10:00', '5T10:35', 'speedx');
    handedOver(row(copy), row(step));
    expect(await told([leg, copy], 'copy')).toEqual(['copy: On its way']);
    expect(await told([leg, copy, step], 'step')).toEqual([`step: ${title}`]);
    // Told in its own stage before, it is a repeat.
    handedOver(row({ ...copy, stage }), row(step));
    expect(await told([leg, { ...copy, stage }, step], 'step')).toEqual([]);
  });

  it('is news beside a forwarder\'s notice that only keeps the stage of the problem before it', async () => {
    const missed = scan('missed', 'failed_attempt', '4T18:00', '4T18:30', 'speedx');
    const step = scan('step', 'out_for_delivery', '5T10:00', '5T10:05', 'speedx');
    const notice = scan('notice', 'failed_attempt', '5T10:00', '5T10:05', 'js-express');
    handedOver(row(missed), row(step), row(notice, { stage_source: 'none' }));
    expect(await told([missed, step, notice], 'step', 'notice')).toEqual(['step: Out for delivery']);
    // A failed attempt the forwarder alone tells heads the page, and is the news.
    handedOver(row(missed), row(step), row(notice, { stage_source: 'code' }));
    expect(await told([missed, step, notice], 'step', 'notice')).toEqual(['notice: Delivery missed']);
  });

  it('is news though a provider\'s copy the page leaves out is stamped hours after it', async () => {
    // USPS answers with its round and 17TRACK with a copy of it stamped over two hours later, in one check.
    const words = { description: 'Out for Delivery', location: 'DALLAS, TX' };
    const left = { ...leg, source: 'usps' };
    const round = { ...scan('round', 'out_for_delivery', '5T08:00', '5T12:30', 'usps'), at: '2026-11-05T08:00:12Z' };
    const copy = { ...scan('copy', 'out_for_delivery', '5T10:17', '5T12:30', 'unknown'), at: '2026-11-05T10:17:40Z' };
    const usps = (...rows: object[]) => vi.mocked(SupabaseServiceClient.prototype.providerCopyScans).mockResolvedValue([{
      id: 'pkg', carrier_data: { routing: { confirmed_carrier: 'usps' }, direct_history: { from: left.at, to: round.at, held: [] } }, tracking_events: rows,
    }]);
    usps(row(left), row(round, words), row(copy, { ...words, universal_provider: '17track' }));
    expect(await told([left, round, copy], 'round', 'copy')).toEqual(['round: Out for delivery']);
    // The carrier's next scan of that hour, which the page lists, makes the round older news.
    const next = { ...copy, id: 'next', source: 'usps' };
    usps(row(left), row(round, words), row(next, words));
    expect(await told([left, round, next], 'round')).toEqual([]);
  });
});
