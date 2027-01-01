import { afterEach, describe, expect, it, vi } from 'vitest';
import contractFixture from '../../contracts/fixtures/delivery-api.json';
import contract from '../../contracts/openapi.json';
import de from '../../shared/locales/de.json';
import trackingMessages from '../../shared/tracking-messages.json';
import type { ApiTrackingEventRow } from '../generated/apiContract';
import { translateMessage, type Messages, type Translate } from '../lib/messages';
import { localizedScanWording } from '../lib/scanWording';
import * as observability from './observability';
import {
  GIFT_ORIGIN_DESCRIPTION,
  appLimits,
  claimDetection,
  claimLookup,
  countsByInstall,
  giftEvents,
  isParcelLinkId,
  isWrappedGift,
  detectionBucket,
  detectionLimits,
  lookupBucket,
  lookupLimits,
  lookupNetworkBucket,
  newOwnerKey,
  numberHint,
  ownerKeyHash,
  parcelAlerts,
  publicParcelResponse,
  secondsUntilUtcMidnight,
  viewerParcel,
} from './publicParcels';
import { SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

/** What a server with Web Push says about alerts; the key is synthetic. */
const alerts = { available: true, vapidPublicKey: `B${'A'.repeat(86)}` };

describe('parcel link identifiers and owner keys', () => {
  it('accepts only twelve symbols of the alphabet without lookalikes', () => {
    expect(isParcelLinkId('k7Qm2xHd9RtW')).toBe(true);
    for (const invalid of ['k7Qm2xHd9Rt', 'k7Qm2xHd9RtWx', 'k7Qm2xHd9Rt0', 'k7Qm2xHd9Rt1', 'k7Qm2xHd9RtI',
      'k7Qm2xHd9RtO', 'k7Qm2xHd9Rtl', 'k7Qm2xHd9Rt-', '', null, 42]) {
      expect(isParcelLinkId(invalid)).toBe(false);
    }
  });

  it('draws a 256-bit key and stores only its SHA-256', () => {
    const key = newOwnerKey();
    expect(key).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(newOwnerKey()).not.toBe(key);
    expect(ownerKeyHash(key)).toMatch(/^[0-9a-f]{64}$/);
    expect(ownerKeyHash(key)).toBe(ownerKeyHash(key));
    for (const invalid of ['', 'short', `${key}=`, `${key.slice(1)}!`, null, undefined, 42]) {
      expect(ownerKeyHash(invalid)).toBeNull();
    }
  });
});

describe('daily lookup allowances', () => {
  it('counts a client under a keyed hash of its address and the day', () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
    const day = new Date('2026-10-02T08:00:00Z');
    const bucket = lookupBucket('198.51.100.7', day);
    expect(bucket).toMatch(/^[0-9a-f]{64}$/);
    expect(bucket).not.toContain('198');
    // The same client all day, whatever the hour.
    expect(lookupBucket('198.51.100.7', new Date('2026-10-02T23:59:59Z'))).toBe(bucket);
    // Another client, another day and another server secret each give another bucket.
    expect(lookupBucket('198.51.100.8', day)).not.toBe(bucket);
    expect(lookupBucket('198.51.100.7', new Date('2026-10-03T00:00:00Z'))).not.toBe(bucket);
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'another-service-key');
    expect(lookupBucket('198.51.100.7', day)).not.toBe(bucket);
  });

  it('counts an IPv6 line as one client', () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
    const day = new Date('2026-10-02T08:00:00Z');
    expect(lookupBucket('2001:db8:1:2:aaaa::1', day)).toBe(lookupBucket('2001:0db8:0001:0002::ffff', day));
    expect(lookupBucket('2001:db8:1:3::1', day)).not.toBe(lookupBucket('2001:db8:1:2::1', day));
  });

  it('counts the lines of an IPv6 /48 together under a hash of their own', () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
    const day = new Date('2026-10-02T08:00:00Z');
    const network = lookupNetworkBucket('2001:db8:1:2::1', day);
    expect(network).toMatch(/^network:[0-9a-f]{64}$/);
    expect(lookupNetworkBucket('2001:0db8:0001:ffff:aaaa::9', day)).toBe(network);
    expect(lookupNetworkBucket('2001:db8:2:2::1', day)).not.toBe(network);
    expect(lookupNetworkBucket('2001:db8:1:2::1', new Date('2026-10-03T00:00:00Z'))).not.toBe(network);
    expect(network).not.toBe(`network:${lookupBucket('2001:db8:1:2::1', day)}`);
    // An IPv4 address is its own network, and so is a client whose address is not known.
    for (const address of ['198.51.100.7', '::ffff:198.51.100.7', 'untrusted', 'unknown']) {
      expect(lookupNetworkBucket(address, day)).toBeNull();
    }
  });

  it('counts the numbers a client had carriers asked about under another hash than its lookups', () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
    const day = new Date('2026-10-02T08:00:00Z');
    const bucket = detectionBucket('198.51.100.7', day);
    expect(bucket).toMatch(/^detection:[0-9a-f]{64}$/);
    expect(bucket).not.toBe(`detection:${lookupBucket('198.51.100.7', day)}`);
    expect(detectionBucket('198.51.100.8', day)).not.toBe(bucket);
    expect(detectionBucket('198.51.100.7', new Date('2026-10-03T00:00:00Z'))).not.toBe(bucket);
    expect(detectionBucket('2001:db8:1:2:aaaa::1', day)).toBe(detectionBucket('2001:db8:1:2::ffff', day));
  });

  it('reads the allowances from the environment, falling back to the defaults', () => {
    expect(lookupLimits({})).toEqual({ perClient: 15, perNetwork: 50, overall: 900 });
    expect(lookupLimits({ PUBLIC_LOOKUPS_PER_DAY: ' 40 ', PUBLIC_LOOKUPS_NETWORK_PER_DAY: '120', PUBLIC_LOOKUPS_GLOBAL_PER_DAY: '0' }))
      .toEqual({ perClient: 40, perNetwork: 120, overall: 0 });
    expect(lookupLimits({ PUBLIC_LOOKUPS_PER_DAY: '-1', PUBLIC_LOOKUPS_NETWORK_PER_DAY: '1e3', PUBLIC_LOOKUPS_GLOBAL_PER_DAY: 'many' }))
      .toEqual({ perClient: 15, perNetwork: 50, overall: 900 });
    expect(detectionLimits({})).toEqual({ perClient: 30, overall: 300 });
    expect(detectionLimits({ PUBLIC_DETECTIONS_PER_DAY: '0', PUBLIC_DETECTIONS_GLOBAL_PER_DAY: ' 500 ' }))
      .toEqual({ perClient: 0, overall: 500 });
    expect(detectionLimits({ PUBLIC_DETECTIONS_PER_DAY: '1.5', PUBLIC_DETECTIONS_GLOBAL_PER_DAY: '' }))
      .toEqual({ perClient: 30, overall: 300 });
  });

  it('counts app installs that count apart on counters of their own, for the address and its /48', () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
    const day = new Date('2026-10-02T08:00:00Z');
    const address = '2001:db8:1:2::1';
    expect(lookupBucket(address, day, true)).toMatch(/^app:[0-9a-f]{64}$/);
    expect(lookupNetworkBucket(address, day, true)).toMatch(/^network:app:[0-9a-f]{64}$/);
    expect(detectionBucket(address, day, true)).toMatch(/^detection:app:[0-9a-f]{64}$/);
    expect(lookupBucket(address, day, true).slice(4)).not.toBe(lookupBucket(address, day));
    expect(lookupNetworkBucket(address, day, true)!.slice(12)).not.toBe(lookupNetworkBucket(address, day)!.slice(8));
    expect(detectionBucket(address, day, true).slice(14)).not.toBe(detectionBucket(address, day).slice(10));
    expect(lookupBucket('2001:db8:1:2::ffff', day, true)).toBe(lookupBucket(address, day, true));
    expect(lookupNetworkBucket('198.51.100.7', day, true)).toBeNull();
  });

  it('counts apart only lookups an install proved, once PUBLIC_LOOKUPS_BY_INSTALL is on', () => {
    const on = { PUBLIC_LOOKUPS_BY_INSTALL: ' On ' };
    for (const proof of ['app_attest', 'key_attestation', 'play_integrity'] as const) {
      expect(countsByInstall({ proof, app: 'apple' }, on)).toBe(true);
      expect(countsByInstall({ proof, app: 'apple' }, {})).toBe(false);
      expect(countsByInstall({ proof, app: null }, { PUBLIC_LOOKUPS_BY_INSTALL: 'true' })).toBe(false);
    }
    for (const proof of ['turnstile', 'none'] as const) expect(countsByInstall({ proof, app: 'android' }, on)).toBe(false);
    expect(countsByInstall(undefined, on)).toBe(false);
    expect(appLimits({})).toEqual({ lookup: { perClient: 150, perNetwork: 300 }, detection: { perClient: 600 } });
    expect(appLimits({ PUBLIC_APP_LOOKUPS_PER_DAY: '60', PUBLIC_APP_LOOKUPS_NETWORK_PER_DAY: '90', PUBLIC_APP_DETECTIONS_PER_DAY: 'x' }))
      .toEqual({ lookup: { perClient: 60, perNetwork: 90 }, detection: { perClient: 600 } });
  });

  it('claims a proven install\'s lookups and detections on the app counters, and others on the shared ones', async () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
    vi.spyOn(observability, 'captureSharedAllowance').mockReturnValue(null);
    const claim = vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 });
    const service = new SupabaseServiceClient('https://database.example', 'test-service-key');
    const day = new Date('2026-10-02T08:00:00Z');
    const address = '2001:db8:1:2::1';
    const proven = { proof: 'app_attest', app: 'apple' } as const;
    await claimLookup(service, address, day, proven);
    vi.stubEnv('PUBLIC_LOOKUPS_BY_INSTALL', 'on');
    await claimLookup(service, address, day, proven);
    await claimLookup(service, address, day, { proof: 'turnstile', app: 'android' });
    await claimDetection(service, address, day, proven);
    const claims = claim.mock.calls.map(([claimed]) => claimed);
    expect(claims[0]).toEqual({ bucket: lookupBucket(address, day), limit: 15, overall: { bucket: 'global', limit: 900 },
      network: { bucket: lookupNetworkBucket(address, day), limit: 50 } });
    expect(claims[1]).toEqual({ bucket: lookupBucket(address, day, true), limit: 150, overall: { bucket: 'global', limit: 900 },
      network: { bucket: lookupNetworkBucket(address, day, true), limit: 300 } });
    expect(claims[2]).toEqual(claims[0]);
    expect(claims[3]).toEqual({ bucket: detectionBucket(address, day, true), limit: 600, overall: { bucket: 'detection', limit: 300 } });
  });

  it('warns once a day when an app is refused by a shared allowance, or a network is half used', async () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const sign = vi.spyOn(observability, 'captureSharedAllowance').mockReturnValue(null);
    const claim = vi.spyOn(SupabaseServiceClient.prototype, 'claimPublicAllowance');
    const service = new SupabaseServiceClient('https://database.example', 'test-service-key');
    const address = '2001:db8:1:2::1';
    const app = { proof: 'app_attest', app: 'apple' } as const;
    const day = new Date('2027-01-05T08:00:00Z');

    claim.mockResolvedValue({ allowed: false, scope: 'bucket', overallUsed: 3, networkUsed: 4 });
    await claimLookup(service, address, day, { proof: 'turnstile', app: null });
    claim.mockResolvedValue({ allowed: true, scope: null, overallUsed: 3, networkUsed: 24 });
    await claimLookup(service, address, day, app);
    expect(sign).not.toHaveBeenCalled();

    claim.mockResolvedValue({ allowed: false, scope: 'network', overallUsed: 3, networkUsed: 25 });
    await claimLookup(service, address, day, app);
    await claimLookup(service, address, new Date('2027-01-05T23:00:00Z'), app);
    expect(sign.mock.calls).toEqual([
      ['app_refused', { scope: 'network', platform: 'apple', limit: 50 }],
      ['network_half', { used: 25, limit: 50 }],
    ]);
    await claimLookup(service, address, new Date('2027-01-06T00:10:00Z'), { proof: 'turnstile', app: 'android' });
    expect(sign).toHaveBeenCalledTimes(4);
    expect(sign).toHaveBeenNthCalledWith(3, 'app_refused', { scope: 'network', platform: 'android', limit: 50 });

    // An app that proved no install may have used its address's lookups all by itself.
    claim.mockResolvedValue({ allowed: false, scope: 'bucket', overallUsed: 3, networkUsed: 15 });
    const third = new Date('2027-01-07T08:00:00Z');
    await claimLookup(service, address, third, { proof: 'turnstile', app: 'android' });
    expect(sign).toHaveBeenCalledTimes(4);
    // One that did had lookups of its own left: others on its address used them.
    await claimLookup(service, address, third, app);
    expect(sign).toHaveBeenCalledTimes(5);
    expect(sign).toHaveBeenLastCalledWith('app_refused', { scope: 'bucket', platform: 'apple', limit: 15 });

    // An install that counts apart is held back by its own counters, not a shared one.
    vi.stubEnv('PUBLIC_LOOKUPS_BY_INSTALL', 'on');
    claim.mockResolvedValue({ allowed: false, scope: 'bucket', overallUsed: 3, networkUsed: 300 });
    await claimLookup(service, address, new Date('2027-01-08T08:00:00Z'), app);
    expect(sign).toHaveBeenCalledTimes(5);
  });

  it('retries a daily refusal at the next UTC midnight', () => {
    expect(secondsUntilUtcMidnight(new Date('2026-10-02T00:00:00Z'))).toBe(86_400);
    expect(secondsUntilUtcMidnight(new Date('2026-10-02T23:59:59.500Z'))).toBe(1);
    expect(secondsUntilUtcMidnight(new Date('2026-12-31T12:00:00Z'))).toBe(43_200);
  });
});

describe('what a link shows', () => {
  it('hints at a masked number with its end only, and shows less of a short one', () => {
    expect(numberHint('TESTPARCEL983456')).toEqual({ head: '', tail: '3456' });
    expect(numberHint('TESTPARCEL9834567890')).toEqual({ head: '', tail: '7890' });
    expect(numberHint('TEST12345678')).toEqual({ head: '', tail: '678' });
    expect(numberHint('TEST1234')).toEqual({ head: '', tail: '34' });
    expect(numberHint('T123')).toEqual({ head: '', tail: '3' });
    for (let length = 4; length <= 40; length += 1) {
      const number = `${'T'.repeat(length - 1)}1`;
      const hint = numberHint(number);
      // At least three quarters of the number stay hidden, its start among them.
      expect(hint.head).toBe('');
      expect(hint.tail.length).toBeLessThanOrEqual(Math.min(4, length / 4));
      expect(hint.tail.length).toBeGreaterThan(0);
      expect(number.endsWith(hint.tail)).toBe(true);
    }
  });

  it('names the sender to its owner, and to a viewer only where no private person can be the sender', () => {
    const sender = (carrier: string, data: Record<string, unknown>, link: Record<string, unknown> = { owner: false, show_number: true }) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier, sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
        carrier_data: { sender_name: 'Ann Example', ...data }, tracking_events: [] },
    }, alerts).package.carrier_data.sender_name;
    expect(sender('packeta', {})).toBeUndefined();
    expect(sender('unknown', {})).toBeUndefined();
    expect(sender('packeta', {}, { owner: true })).toBe('Ann Example');
    expect(sender('la-poste', {})).toBe('Ann Example');
    expect(sender('la-poste', { original_carrier: 'packeta' })).toBeUndefined();
  });

  it('shows a viewer neither the link a parcel was given nor its code, wherever they are stored, nor how it was opened', () => {
    // A made-up code, as Budbee's redirect adds it to a shop's link.
    const link = 'https://track.budbee.com/sv/9900000000017?authCode=synthetic-code';
    const shown = (owner: boolean, show_number = true) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, owner, show_number, shared: true },
      package: { id: 'parcel', tracking_number: '9900000000017', carrier: 'budbee', tracking_url: link, sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
        current_stage: 'in_transit', last_status_text: `Follow it: ${link}`,
        carrier_data: { original_tracking_url: link, merged_tracking_url: link, pickup_code: 'synthetic-code',
          routing: { version: 1, configured_carrier: 'budbee', confirmed_carrier: 'budbee', confirmed_tracking_url: link } },
        tracking_events: [{ id: 'one', package_id: 'parcel', stage: 'in_transit', description: 'Follow it: https://bdb.ee/synthetic-code', location: null,
          occurred_at: '2026-10-03T08:00:00+00:00', provider_event_id: 'budbee:one', point: null }] },
    }, alerts);
    for (const answer of [shown(false), shown(false, false)]) {
      expect(JSON.stringify(answer)).not.toMatch(/synthetic-code|authCode/);
      expect(answer.package).toMatchObject({ tracking_url: null, tracking_events: [{ stage: 'in_transit', description: 'Follow it: …' }] });
    }
    // Its owner reads the carrier's words as they are.
    expect(shown(true).package.tracking_events[0]!.description).toContain('synthetic-code');
  });

  it('keeps who took a returned parcel back to its owner, in the scans and the status line', () => {
    for (const handover of ['Returned to sender, taken by Ann Example', '退回件已由示例签收']) {
      const scan = (id: string, stage: string, description: string, day: string) => ({ id, package_id: 'parcel', stage, description, location: null,
        occurred_at: `2026-10-${day}T08:00:00+00:00`, provider_event_id: `sto:${id}`, point: null });
      const shown = (owner: boolean) => publicParcelResponse({
        link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, owner },
        package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'sto', sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
          current_stage: 'returned', last_status_text: handover, carrier_data: {},
          tracking_events: [scan('back', 'returned', handover, '05'), scan('why', 'exception', 'Wrong address', '04')] },
      }, alerts).package;
      const words = (owner: boolean) => shown(owner).tracking_events.map(({ stage, description }) => [stage, description]);
      expect(words(true)).toEqual([['returned', handover], ['exception', 'Wrong address']]);
      expect(shown(true).last_status_text).toBe(handover);
      expect(words(false)).toEqual([['returned', ''], ['exception', 'Wrong address']]);
      expect(shown(false).last_status_text).toBeNull();
    }
  });

  it('shows a scan its carrier dated by the day alone, or a check alone saw, without a time nobody gave', () => {
    const scan = { id: 'scan', package_id: 'parcel', stage: 'in_transit', description: 'Sorted', location: null, provider_event_id: 'ceska-posta:1', point: null };
    const shown = (event: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-12-02T08:00:00Z', forget_at: null },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'ceska-posta', sync_status: 'ok', created_at: '2026-12-02T08:00:00Z',
        carrier_data: {}, tracking_events: [{ ...scan, ...event }] },
    }, alerts).package.tracking_events[0]!;
    expect(shown({ occurred_at: '2026-12-01T23:00:00+00:00', time: '2026-12-02' })).toMatchObject({ day: '2026-12-02' });
    expect(shown({ occurred_at: '2026-12-02T09:14:00+00:00', observed: true })).toMatchObject({ observed: true });
    const timed = shown({ occurred_at: '2026-12-02T09:14:00+00:00', time: '2026-12-02T10:14:00+01:00' });
    expect(timed).not.toHaveProperty('day');
    expect(timed).not.toHaveProperty('observed');
  });

  it('names the stage of a step in which Amazon only promised a day to whoever opens the link', () => {
    const step = (id: string, stage: string, day: string, description: string) => ({ id, package_id: 'parcel', stage, description, location: null,
      occurred_at: `2026-12-${day}T08:00:00+00:00`, provider_event_id: `amazon-order:${id}`, observed: true, point: null });
    for (const link of [{ owner: true, show_number: true }, { owner: false, shared: true }, { owner: false, shared: true, gift: true }]) {
      const { tracking_events } = publicParcelResponse({
        link: { id: 'k7Qm2xHd9RtW', created_at: '2026-12-02T08:00:00Z', forget_at: null, ...link },
        package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'amazon-order', sync_status: 'ok', created_at: '2026-12-02T08:00:00Z',
          current_stage: 'out_for_delivery', carrier_data: {}, tracking_events: [step('sent', 'in_transit', '09', 'Arriving tomorrow'),
            step('round', 'out_for_delivery', '10', 'Arriving today')] },
      }, alerts).package;
      expect(tracking_events.map((event) => [event.stage, event.description, event.template])).toEqual([
        ['in_transit', '', undefined], ['out_for_delivery', '', undefined]]);
    }
  });

  it('says how each place reads, as an account is told, and nothing of a place it hides or a gift on its way', () => {
    const scan = (id: string, stage: string, location: string, day: string) => ({ id, package_id: 'parcel', stage, description: 'Sorted', location,
      occurred_at: `2026-12-${day}T08:00:00+00:00`, provider_event_id: `shouwu:${id}`, point: null });
    const read = (link: JsonObject, scans: JsonObject[], data: JsonObject = {}) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-12-02T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'shouwu', sync_status: 'ok', created_at: '2026-12-02T08:00:00Z',
        current_stage: 'in_transit', carrier_data: { destination_country: 'NL', ...data }, tracking_events: scans },
    }, alerts).package.tracking_events.map((event) => event.written_place);
    // Shanghai and Amsterdam's airport by their codes: neither St Helena nor three letters.
    expect(read({}, [scan('here', 'in_transit', 'AMS', '09'), scan('there', 'in_transit', 'SH', '07')]))
      .toEqual([expect.objectContaining({ country: 'NL', name: 'Amsterdam' }), expect.objectContaining({ country: 'CN', name: 'Shanghai' })]);
    // A town named as its country is reads as the country alone, as "Hong Kong" in words does.
    expect(read({}, [scan('here', 'in_transit', 'HKG', '09'), scan('there', 'in_transit', 'Hong Kong', '07')]))
      .toEqual([expect.objectContaining({ country: 'HK', name: '' }), expect.objectContaining({ country: 'HK', name: '' })]);
    expect(read({}, [scan('door', 'in_transit', '12 Example Street, Example Town', '09')], { receiver_address: '12 Example Street\nExample Town' }))
      .toEqual([undefined]);
    expect(read({ gift: true, shared: true }, [scan('here', 'in_transit', 'AMS', '09'), scan('there', 'accepted', 'Shenzhen, CN', '07')]))
      .toEqual([undefined, undefined]);
  });

  it('says whose words a scan has where a parcel has two carriers\' scans, and nothing on a gift on its way', () => {
    const scan = (id: string, source: string, stage: string, day: string) => ({ id, package_id: 'parcel', stage, description: 'Nobody was home', location: null,
      occurred_at: `2026-12-${day}T08:00:00+00:00`, provider_event_id: `${source}:${id}`, point: null });
    const read = (link: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-12-02T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'yanwen', sync_status: 'ok', created_at: '2026-12-02T08:00:00Z',
        current_stage: 'failed_attempt', carrier_data: {}, tracking_events: [scan('door', 'ywe', 'failed_attempt', '09'), scan('left', 'yanwen', 'in_transit', '07')] },
    }, alerts).package.tracking_events.map((event) => event.carrier);
    expect(read({})).toEqual(['ywe', 'yanwen']);
    expect(read({ gift: true, shared: true })).toEqual([undefined, undefined]);
  });

  it('keeps a courier\'s name to the owner in a marked scan, its other carrier\'s copy and the status line, on a page that hides the number too', () => {
    // Synthetic wording: the parcel's carrier data names nobody any more, and the scan is marked from when it did.
    const words = 'On its way with Ben Sample as TESTPARCEL983456';
    const scan = (id: string, stage: string, description: string, at: string, more: JsonObject = {}) => ({ id, package_id: 'parcel', stage, description,
      location: 'Leipzig, DE', occurred_at: at, provider_event_id: id, point: null, ...more });
    const shown = (link: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'dhl', sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
        current_stage: 'out_for_delivery', last_status_text: words, carrier_data: {},
        tracking_events: [scan('dhl:round', 'out_for_delivery', words, '2026-10-05T08:00:00+00:00', { private_words: true }),
          scan('unknown:round', 'out_for_delivery', words, '2026-10-05T08:00:20+00:00'),
          scan('dhl:hub', 'in_transit', 'Sorted', '2026-10-04T08:00:00+00:00')] },
    }, alerts).package;
    const owner = shown({ owner: true });
    expect(owner.last_status_text).toBe(words);
    expect(owner.tracking_events.map(({ description }) => description)).toContain(words);
    for (const link of [{ owner: false, show_number: true }, { owner: false, show_number: false }]) {
      const viewer = shown(link);
      expect(viewer.last_status_text).toBeNull();
      expect(viewer.tracking_events).toContainEqual(expect.objectContaining({ id: 'dhl:round', stage: 'out_for_delivery', description: '',
        location: 'Leipzig, DE', occurred_at: '2026-10-05T08:00:00+00:00', place: expect.objectContaining({ name: 'Leipzig' }) }));
      expect(viewer.tracking_events).toContainEqual(expect.objectContaining({ id: 'dhl:hub', description: 'Sorted' }));
      expect(JSON.stringify(viewer)).not.toContain('Ben Sample');
    }
    expect(JSON.stringify([owner, shown({ owner: false })])).not.toContain('private_');
  });

  it('publishes exactly the carrier details the contract lists', () => {
    const schema = contract.components.schemas.PublicPackage;
    const listed = Object.keys(schema.properties.carrier_data.properties).sort();
    expect(schema.properties.carrier_data.additionalProperties).toBe(false);
    // A stored row with a value under every key the app has ever stored, and then some.
    const stored = Object.fromEntries([
      ...Object.keys(contract.components.schemas.PackageRow.properties.carrier_data.properties),
      'delivery_probe', 'swiss_post_probe', 'upu_history', 'direct_local_history',
      'international_tracking_number', 'pickup_code', 'last_update', 'events',
    ].map((key) => [key, ['carrier_answered', 'swiss_post_ready', 'dpd_postcode_verified', 'delivery_announced', 'delivery_unlisted', 'return_held',
      'signed_by_recipient'].includes(key) ? true
      : key === 'weight_kg' ? 2 : key === 'import_charges' ? { currency: 'EUR', customs: 23.41 }
        : key === 'routing' ? { confirmed_postcode: '9999', likely_carrier: { carrier: 'brt', since: '2026-10-02T08:00:00Z', at: 1 },
          configured_carrier: 'brt', failures: { brt: { kind: 'verification', listed: true, at: '2026-10-02T08:00:00Z', message: 'Challenge 9999' } } }
          : `stored ${key}`]));
    const delivery = { id: 'end', package_id: 'parcel', stage: 'delivered', description: 'Delivered', location: null,
      occurred_at: '2026-10-05T08:00:00+00:00', provider_event_id: 'unknown:end', point: null };
    const shown = (link: Record<string, unknown>, events: JsonObject[] = []) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'unknown', sync_status: 'ok',
        created_at: '2026-10-02T08:00:00Z', carrier_data: stored, tracking_events: events,
        // What its owner chose about alerts, and when the parcel joined an account, is the owner's alone.
        notifications_muted: true, email_muted: true, owned_since: '2026-10-01T08:00:00Z' },
    }, alerts).package;

    // Who took the parcel and where it was addressed to, once it is delivered; who it is for at any time. The owner's alone.
    const onceDelivered = ['receiver_address', 'signed_by', 'signed_by_recipient'];
    expect(Object.keys(shown({ owner: true }, [delivery]).carrier_data).sort()).toEqual(listed);
    expect(Object.keys(shown({ owner: true }).carrier_data).sort()).toEqual(listed.filter((key) => !onceDelivered.includes(key)));
    const forViewers = listed.filter((key) => !key.endsWith('_tracking_number') && !['sender_name', 'receiver_name', ...onceDelivered].includes(key));
    // Of the routing state, only the carrier the number's own format points to, and only what it says.
    expect(shown({ owner: false }).carrier_data.likely_carrier).toEqual({ carrier: 'brt', since: '2026-10-02T08:00:00Z' });
    expect(JSON.stringify(shown({ owner: true }))).not.toContain('9999');
    for (const events of [[], [delivery]]) expect(Object.keys(shown({ owner: false }, events).carrier_data).sort()).toEqual(forViewers);
    for (const hidden of ['routing', 'original_tracking_url', 'original_package_id',
      'dpd_postcode_verified', 'delivery_probe', 'upu_history', 'pickup_code']) {
      expect(listed).not.toContain(hidden);
    }
    // Every other field of the answer is one the contract requires, and nothing else.
    expect(Object.keys(shown({ owner: false })).sort()).toEqual([...schema.required].sort());
    expect(schema.additionalProperties).toBe(false);
    for (const link of [{ owner: false }, { owner: true }]) {
      expect(shown(link).notifications_muted).toBe(false);
      expect(JSON.stringify(shown(link))).not.toMatch(/email_muted|owned_since/);
    }
    // A gift on its way keeps back the sender, what describes the contents and where the parcel waits, not what it costs to import.
    expect(Object.keys(shown({ owner: false, gift: true, show_number: true }).carrier_data).sort())
      .toEqual(forViewers.filter((key) => !['pickup_point', 'dimensions_text', 'weight_kg'].includes(key)));
  });

  it('gives who a parcel is for, who took it and where it was addressed to to its owner alone, and says nothing of them to anyone else', () => {
    const details = { receiver_name: 'Rosa Example', receiver_address: '7 Example Lane\nExample Town', signed_by: 'S. Example' };
    const shown = (link: JsonObject, stages: string[], data: JsonObject = {}, more: JsonObject = {}) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'dhl', sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
        carrier_data: { ...details, ...data }, tracking_events: stages.map((stage, index) => ({ id: `scan-${index}`, package_id: 'parcel', stage,
          description: `Scan ${index}`, location: null, occurred_at: `2026-10-0${index + 3}T08:00:00+00:00`, provider_event_id: `dhl:${index}`, point: null })),
        ...more },
    }, alerts);
    const recipient = (answer: ReturnType<typeof shown>) => Object.fromEntries(Object.entries(answer.package.carrier_data)
      .filter(([key]) => /^(?:receiver|signed)/.test(key)));
    const moving = ['accepted', 'in_transit'];
    const arrived = [...moving, 'delivered'];
    expect(recipient(shown({ owner: true }, arrived))).toEqual(details);
    expect(recipient(shown({ owner: true }, arrived, { signed_by: undefined, signed_by_recipient: true })))
      .toEqual({ receiver_name: details.receiver_name, receiver_address: details.receiver_address, signed_by_recipient: true });
    // As on an account's page: on its way, waiting to be collected or on its way back, who it is for and no more.
    for (const stages of [[], moving, [...moving, 'ready_for_pickup'], [...moving, 'returned']]) {
      expect(recipient(shown({ owner: true }, stages))).toEqual({ receiver_name: details.receiver_name });
    }
    // The stage is the one the page shows: a stored one that says otherwise opens nothing.
    expect(recipient(shown({ owner: true }, moving, {}, { current_stage: 'delivered' }))).toEqual({ receiver_name: details.receiver_name });
    // A viewer, of a lookup's link, a shared one, a gift's or one stopped: the answer of a parcel whose carrier told nothing, to the letter.
    const nothing = { receiver_name: undefined, receiver_address: undefined, signed_by: undefined };
    for (const link of [{}, { owner: false }, { owner: 'yes' }, { owner: 1 }, { shared: true, show_number: true }, { gift: true }, { gift: true, show_number: true, shared: true }, { stopped: true }]) {
      for (const stages of [[], moving, arrived]) {
        for (const taken of [{}, { signed_by: undefined, signed_by_recipient: true }]) {
          expect(shown(link, stages, taken)).toEqual(shown(link, stages, nothing));
          expect(JSON.stringify(shown(link, stages, taken))).not.toMatch(/Rosa|S\. Example|Example Lane|receiver|signed/);
        }
      }
    }
  });

  it('says of every link whether it is a gift, whether it is shared and how to turn alerts on', () => {
    const link = contract.components.schemas.ParcelLink;
    const shown = (stored: Record<string, unknown>) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, ...stored },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'unknown', sync_status: 'ok',
        created_at: '2026-10-02T08:00:00Z', carrier_data: {}, tracking_events: [] },
    }, alerts).link;
    // A gift's words, the postcode a carrier asks for, or may have the parcel with, the postcode the parcel holds or a
    // tracking service asks for, the phone digits its carrier refused, or that it shows more with a postcode or digits, come
    // only when there are some, as the question about who delivers it does.
    expect(Object.keys(shown({ owner: true })).sort())
      .toEqual(Object.keys(link.properties).filter((key) => !['carrierQuestion', 'giftWords', 'inputNeeded', 'inputSuggested', 'postcode',
        'providerInputNeeded', 'refusedPhoneDigits', 'postcodeShowsMore', 'phoneDigitsShowMore'].includes(key)).sort());
    // Only the owner, who always reads the number, is told what viewers are shown.
    expect(shown({ owner: true, show_number: true })).toMatchObject({ showNumber: true, numberShown: true });
    expect(shown({ owner: true })).toMatchObject({ showNumber: false, numberShown: true });
    expect(shown({ show_number: true })).not.toHaveProperty('showNumber');
    expect(link.additionalProperties).toBe(false);
    expect(shown({})).toMatchObject({ gift: false, shared: true, alerts });
    expect(shown({ gift: true, stopped: true, owner: true })).toMatchObject({ gift: true, shared: false, role: 'owner' });
    // Only a real true makes a gift or a stop: a value of another type does not.
    expect(shown({ gift: 'yes', stopped: 1 })).toMatchObject({ gift: false, shared: true });
  });

  it('starts the journey with "Tracking added" only until the carrier\'s scans reach back to it', () => {
    const scan = { id: 'scan', package_id: 'parcel', stage: 'delivered', description: 'Delivered', location: null,
      occurred_at: '2026-10-02T07:00:00+00:00', provider_event_id: 'swiss-post:delivered', point: null };
    // The link shows Peek's own row from when the link was made.
    const added = { id: 'added', package_id: 'parcel', stage: 'pending', description: 'Tracking added', location: null,
      occurred_at: '2026-10-02T08:00:00+00:00', provider_event_id: 'app:pending', point: null };
    const shown = (events: Record<string, unknown>[]) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'swiss-post', sync_status: 'ok',
        created_at: '2026-10-02T08:00:00Z', carrier_data: {}, tracking_events: events },
    }, alerts).package.tracking_events;
    expect(shown([added]).map((event) => event.id)).toEqual(['added']);
    // A delivered parcel looked up later does not show the lookup above the delivery.
    expect(shown([added, scan]).map((event) => event.id)).toEqual(['scan']);
    expect(shown([{ ...scan, occurred_at: '2026-10-02T09:00:00+00:00' }, added]).map((event) => event.id)).toEqual(['scan', 'added']);
    expect(JSON.stringify(shown([added]))).not.toContain('provider_event_id');
  });

  it('shows only its owner who took the parcel, the recipient\'s details, a code that collects it and the number of its door', () => {
    const scan = (id: string, stage: string, description: string, location: string | null = 'Example Town') => ({
      id, package_id: 'parcel', stage, description, location, occurred_at: `2026-10-02T0${id.length}:00:00+00:00`,
      place: location ? { latitude: 46.9, longitude: 7.4, precision: 'city', country: 'CH', name: location } : null,
    });
    const events = [
      scan('a', 'in_transit', 'Sorted'),
      scan('bb', 'out_for_delivery', 'Out for delivery, PIN: 4711'),
      scan('ccc', 'delivered', 'Delivered, signed by A. Example'),
      scan('dddd', 'delivered', 'Delivered', 'Door number 12, Example Street'),
      scan('eeeee', 'failed_attempt', 'Ann Example was not at home'),
      scan('ffffff', 'delivered', 'DELIVERED TO RECEPTION', '7 Sample Road, Example Town'),
    ];
    const shown = (link: Record<string, unknown>) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, show_number: true, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'swiss-post', sync_status: 'ok', current_stage: 'delivered',
        created_at: '2026-10-02T08:00:00Z', carrier_data: { receiver_name: 'Ann Example', receiver_address: '7 Sample Road' }, tracking_events: events,
        last_status_text: 'Delivered, signed by A. Example',
        planned_events: [{ stage: 'out_for_delivery', description: 'Collect with code de retrait 0815', occurred_at: '2026-10-03T08:00:00Z',
          template: { id: 'out_for_delivery', language: 'fr' } },
        { stage: 'in_transit', description: 'Departed', occurred_at: '2026-10-03T07:00:00Z', template: { id: 'departed_facility', language: 'en' } }] },
    }, alerts).package;
    const viewer = shown({});
    expect(viewer.tracking_events.map(({ id, description, location }) => [id, description, location])).toEqual([
      ['a', 'Sorted', 'Example Town'],
      // Its stage and place, without the words: the history has no hole.
      ['bb', '', 'Example Town'],
      ['ccc', 'Delivered', 'Example Town'],
      ['dddd', 'Delivered', null],
      ['eeeee', '', 'Example Town'],
      ['ffffff', 'Delivered', null],
    ]);
    expect(viewer.tracking_events.find(({ id }) => id === 'dddd')?.place).toBeNull();
    expect(viewer.last_status_text).toBeNull();
    // A step that loses its words loses the common text that would tell them too.
    expect(viewer.planned_events?.map(({ stage, description, template }) => [stage, description, template?.id]))
      .toEqual([['out_for_delivery', '', undefined], ['in_transit', 'Departed', 'departed_facility']]);
    for (const secret of ['4711', 'A. Example', 'Door number', '0815', 'Ann Example', 'Sample Road', 'RECEPTION']) {
      expect(JSON.stringify(viewer)).not.toContain(secret);
    }
    // Its owner reads every scan as the carrier wrote it.
    const owner = shown({ owner: true });
    expect(owner.tracking_events.map(({ description }) => description)).toEqual(events.map(({ description }) => description));
    expect(owner.last_status_text).toBe('Delivered, signed by A. Example');
    expect(owner.planned_events?.map(({ template }) => template?.id)).toEqual(['out_for_delivery', 'departed_facility']);
  });

  it('names the pickup point a parcel is on its way to to everyone but a gift\'s viewer, and neither its town nor who it is for to anyone but its owner', () => {
    const point = 'EXAMPLE RELAY\n1 EXAMPLE STREET\n69100 VILLEURBANNE';
    const shown = (link: Record<string, unknown>, stage: string) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, shared: true, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'chronopost', sync_status: 'ok', current_stage: stage,
        created_at: '2026-10-02T08:00:00Z', carrier_data: { pickup_point: point, destination_country: 'FR', receiver_name: 'Rosa Sample',
          receiver_address: '7 Sample Lane\n13001 Marseille', signed_by: 'S. Sample' },
        tracking_events: [{ id: 'sorted', package_id: 'parcel', stage, description: 'Sorted', location: null, occurred_at: '2026-10-02T09:00:00Z' }] },
    }, alerts).package;
    for (const stage of ['registered', 'in_transit', 'out_for_delivery']) {
      expect(shown({ owner: true }, stage)).toMatchObject({ carrier_data: { pickup_point: point }, destination_place: { name: 'Villeurbanne' } });
      expect(shown({}, stage).carrier_data).toEqual({ pickup_point: point, destination_country: 'FR' });
      expect(shown({}, stage)).not.toHaveProperty('destination_place');
      expect(JSON.stringify(shown({}, stage))).not.toMatch(/Rosa|Marseille|Sample/);
      expect(shown({ gift: true }, stage).carrier_data).not.toHaveProperty('pickup_point');
    }
  });

  it('names the town the parcel is addressed to to its owner alone', () => {
    const shown = (link: Record<string, unknown>) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, show_number: true, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'swiss-post', sync_status: 'ok', current_stage: 'in_transit',
        created_at: '2026-10-02T08:00:00Z', carrier_data: { receiver_address: 'Sample Road 7\n3011 Bern', destination_country: 'CH' },
        tracking_events: [{ id: 'sorted', package_id: 'parcel', stage: 'in_transit', description: 'Sorted', location: 'Zürich-Mülligen',
          occurred_at: '2026-10-02T09:00:00Z' }],
        // Only an account's own routes serve the town its parcels are usually delivered to: a link serves none, even stored.
        usual_place: { latitude: 46.948, longitude: 7.447, precision: 'city', country: 'CH', name: 'Bern' } },
    }, alerts).package;
    expect(shown({ owner: true }).destination_place).toMatchObject({ name: 'Bern', country: 'CH', precision: 'city' });
    expect(shown({})).not.toHaveProperty('destination_place');
    expect(shown({ owner: true })).not.toHaveProperty('usual_place');
    expect(shown({})).not.toHaveProperty('usual_place');
  });

  it('says when its latest scan arrived, as the view stored its scans, except to whom a gift is still wrapped (#72)', () => {
    // As parcel_link_view gives them: each with the time Peek stored it, Peek's own row too.
    const scan = { id: 'scan', package_id: 'parcel', stage: 'in_transit', description: 'Sorted', location: null,
      occurred_at: '2026-10-02T07:00:00+00:00', provider_event_id: 'swiss-post:sorted', point: null, recipient_action: null,
      stored_at: '2026-10-02T07:20:00.123456+00:00' };
    const added = { id: 'added', package_id: 'parcel', stage: 'pending', description: 'Tracking added', location: null,
      occurred_at: '2026-10-02T08:00:00+00:00', provider_event_id: 'app:pending', point: null, recipient_action: null,
      stored_at: '2026-10-02T08:00:00+00:00' };
    const shown = (events: Record<string, unknown>[], link: Record<string, unknown> = {}) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-01T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'swiss-post', sync_status: 'ok', current_stage: 'in_transit',
        created_at: '2026-10-01T08:00:00Z', carrier_data: {}, tracking_events: events },
    }, alerts).package;
    expect(shown([scan, added]).news_at).toBe('2026-10-02T07:20:00.123456+00:00');
    const hidden = { ...scan, id: 'private', description: 'Collect with PIN: 4711',
      occurred_at: '2026-10-03T07:00:00Z', stored_at: '2026-10-03T08:00:00Z' };
    // A viewer reads it without its words; the same notice in no stage is left out, and is no news to them.
    expect(shown([scan, hidden]).news_at).toBe(hidden.stored_at);
    const notice = { ...hidden, stage: 'pending' };
    expect(shown([scan, notice]).news_at).toBe(scan.stored_at);
    expect(shown([scan, notice], { owner: true }).news_at).toBe(hidden.stored_at);
    expect(JSON.stringify(shown([scan, added]).tracking_events)).not.toContain('stored_at');
    // Peek's own row is no news, and a gift on its way tells no scan.
    expect(shown([added])).not.toHaveProperty('news_at');
    expect(shown([scan, added], { gift: true })).not.toHaveProperty('news_at');
    expect(shown([scan, added], { gift: true, owner: true }).news_at).toBe('2026-10-02T07:20:00.123456+00:00');
  });

  it('names the expected day that passed, except to whom a gift is still wrapped', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-10-05T10:00:00Z'));
    try {
      const scan = { id: 'scan', package_id: 'parcel', stage: 'in_transit', description: 'Sorted', location: null,
        occurred_at: '2026-10-02T07:00:00+00:00', provider_event_id: 'swiss-post:sorted', point: null, recipient_action: null };
      const shown = (link: Record<string, unknown>, carrier_data: Record<string, unknown> = {}) => publicParcelResponse({
        link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-01T08:00:00Z', forget_at: null, ...link },
        package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'swiss-post', sync_status: 'ok', current_stage: 'in_transit',
          created_at: '2026-10-01T08:00:00Z', expected_delivery: null, carrier_data, tracking_events: [scan] },
      }, alerts).package;
      const kept = { last_expected_delivery: '2026-10-03' };
      expect(shown({}, kept).expected_delivery_passed).toBe('2026-10-03');
      expect(shown({ owner: true }, kept).expected_delivery_passed).toBe('2026-10-03');
      // The day is served on its own, never in the carrier data.
      expect(shown({}, kept).carrier_data).not.toHaveProperty('last_expected_delivery');
      expect(shown({ gift: true }, kept)).not.toHaveProperty('expected_delivery_passed');
      expect(shown({ gift: true, owner: true }, kept).expected_delivery_passed).toBe('2026-10-03');
      expect(shown({})).not.toHaveProperty('expected_delivery_passed');
    } finally {
      vi.useRealTimers();
    }
  });

  it('says when Peek stopped checking a parcel whose written delivery passed 30 days ago, except to whom a gift is still wrapped', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-20T10:00:00Z'));
    try {
      const ordered = { id: 'order', package_id: 'parcel', stage: 'registered', description: 'Order received', location: null,
        occurred_at: '2026-10-01T07:00:00+00:00', provider_event_id: 'gzyl:1', point: null, recipient_action: null };
      const steps = [{ time: '2026-10-08T15:00:00+08:00', description: 'Delivered', stage: 'delivered' }];
      const shown = (link: Record<string, unknown>) => publicParcelResponse({
        link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-01T08:00:00Z', forget_at: null, ...link },
        package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'gzyl', sync_status: 'ok', current_stage: 'registered',
          created_at: '2026-10-01T08:00:00Z', expected_delivery: null, tracking_events: [ordered], carrier_data: { routing: {
            planned: { number: 'TESTPARCEL983456', carriers: { gzyl: steps } },
            written_ahead: { number: 'TESTPARCEL983456', carriers: { gzyl: ['2026-10-08T15:00:00+08:00'] } } } } },
      }, alerts).package;
      expect(shown({}).checks_stopped_at).toBe('2026-11-07T07:00:00.000Z');
      expect(shown({ gift: true })).not.toHaveProperty('checks_stopped_at');
      expect(shown({ gift: true, owner: true }).checks_stopped_at).toBe('2026-11-07T07:00:00.000Z');
    } finally {
      vi.useRealTimers();
    }
  });

  it('says a check is under way, except to whom a gift is still wrapped', () => {
    const scan = { id: 'scan', package_id: 'parcel', stage: 'in_transit', description: 'Sorted', location: null,
      occurred_at: '2026-10-02T07:00:00+00:00', provider_event_id: 'swiss-post:sorted', point: null, recipient_action: null };
    const shown = (link: Record<string, unknown>, parcel: Record<string, unknown> = {}) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-01T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'swiss-post', sync_status: 'ok', current_stage: 'in_transit',
        created_at: '2026-10-01T08:00:00Z', expected_delivery: null, carrier_data: {}, tracking_events: [scan], ...parcel },
    }, alerts).package;
    const checking = { checking_since: '2026-10-02T10:34:58+00:00', checking_reason: 'opened', checking_queued: true };
    expect(shown({}, checking).checking_since).toBe('2026-10-02T10:34:58+00:00');
    expect(shown({ gift: true, owner: true }, checking).checking_since).toBe('2026-10-02T10:34:58+00:00');
    expect(shown({}, checking).checking_queued).toBe(true);
    expect(shown({ gift: true }, checking)).not.toHaveProperty('checking_since');
    expect(shown({ gift: true }, checking)).not.toHaveProperty('checking_queued');
    expect(shown({})).not.toHaveProperty('checking_since');
  });

  it('says when the round a parcel went out on is over, except to whom a gift is still wrapped', () => {
    const scan = { id: 'out', package_id: 'parcel', stage: 'out_for_delivery', description: 'Out for delivery', location: null,
      occurred_at: '2026-10-02T06:10:00+00:00', provider_event_id: 'swiss-post:out', point: null, recipient_action: null };
    const shown = (link: Record<string, unknown>) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-01T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'swiss-post', sync_status: 'ok', current_stage: 'out_for_delivery',
        created_at: '2026-10-01T08:00:00Z', expected_delivery: null, carrier_data: {}, tracking_events: [scan] },
    }, alerts).package;
    // Zurich's midnight, in summer time.
    expect(shown({}).delivery_round_ends_at).toBe('2026-10-03T00:00:00+02:00');
    expect(shown({ owner: true }).delivery_round_ends_at).toBe('2026-10-03T00:00:00+02:00');
    expect(shown({}).delivery_round_over_at).toBe('2026-10-03T00:00:00+02:00');
    expect(shown({ gift: true })).not.toHaveProperty('delivery_round_ends_at');
    expect(shown({ gift: true })).not.toHaveProperty('delivery_round_over_at');
  });

  it('says until when a parcel can be collected, except to whom a gift is still wrapped', () => {
    const scan = { id: 'ready', package_id: 'parcel', stage: 'ready_for_pickup', description: 'Ready for pickup', location: null,
      occurred_at: new Date(Date.now() - 3_600_000).toISOString(), provider_event_id: 'swiss-post:ready', point: null, recipient_action: null };
    const lastDay = new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10);
    const shown = (link: Record<string, unknown>) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-01T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'swiss-post', sync_status: 'ok', current_stage: 'ready_for_pickup',
        created_at: '2026-10-01T08:00:00Z', expected_delivery: null, carrier_data: { collect_by: lastDay, pickup_deadline: `${lastDay}T19:00:00+01:00` }, tracking_events: [scan] },
    }, alerts).package;
    expect(shown({}).pickup_deadline).toBe(lastDay);
    expect(shown({ owner: true }).pickup_deadline).toBe(lastDay);
    expect(shown({ gift: true })).not.toHaveProperty('pickup_deadline');
    for (const link of [{}, { owner: true }, { gift: true }]) expect(JSON.stringify(shown(link))).not.toContain('collect_by');
  });

  it('says since when a parcel waits after three weeks without a word, except to whom a gift is still wrapped', () => {
    const scan = { id: 'ready', package_id: 'parcel', stage: 'ready_for_pickup', description: 'Ready for pickup', location: null,
      occurred_at: new Date(Date.now() - 25 * 86_400_000).toISOString(), provider_event_id: 'swiss-post:ready', point: null, recipient_action: null };
    const shown = (link: Record<string, unknown>) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-01T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'swiss-post', sync_status: 'ok', current_stage: 'ready_for_pickup',
        created_at: '2026-10-01T08:00:00Z', expected_delivery: null, carrier_data: {}, tracking_events: [scan] },
    }, alerts).package;
    expect(shown({}).waiting_scan).toBe('ready');
    expect(shown({ gift: true })).not.toHaveProperty('waiting_scan');
  });

  it('says when the pickup point is open wherever it names the point, never as the carrier data holds it', () => {
    const now = Date.now(), date = new Date(now).toISOString().slice(0, 10);
    const scan = { id: 'ready', package_id: 'parcel', stage: 'ready_for_pickup', description: 'Ready for pickup', location: null,
      occurred_at: new Date(now - 3_600_000).toISOString(), provider_event_id: 'la-poste:ready', point: null, recipient_action: null };
    const shown = (link: Record<string, unknown>) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-01T08:00:00Z', forget_at: null, ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'la-poste', sync_status: 'ok', current_stage: 'ready_for_pickup',
        created_at: '2026-10-01T08:00:00Z', expected_delivery: null, tracking_events: [scan],
        carrier_data: { pickup_point: 'Example Kiosk', pickup_hours: { time_zone: 'UTC', read_at: new Date(now).toISOString(), days: { [date]: [['00:00', '24:00']] } } } },
    }, alerts).package;
    for (const link of [{}, { owner: true }]) {
      expect(shown(link).pickup_hours).toEqual({ time_zone: 'UTC', days: [{ date, open: [{ from: '00:00', to: '24:00' }] }] });
      expect(shown(link).carrier_data).not.toHaveProperty('pickup_hours');
    }
    expect(shown({ gift: true })).not.toHaveProperty('pickup_hours');
  });

  it('asks the owner to correct a placeholder number, showing nothing of the shipments merged under it', () => {
    const merged = { id: 'merged', package_id: 'parcel', stage: 'delivered', description: 'Delivered', location: 'Lyon',
      occurred_at: '2026-10-02T07:00:00+00:00', provider_event_id: 'unknown:merged', point: null };
    const added = { id: 'added', package_id: 'parcel', stage: 'pending', description: 'Tracking added', location: null,
      occurred_at: '2026-10-02T08:00:00+00:00', provider_event_id: 'app:pending', point: null };
    const { package: shown } = publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', owner: true, created_at: '2026-10-02T08:00:00Z', forget_at: null },
      package: { id: 'parcel', tracking_number: '1234567890', carrier: 'unknown', sync_status: 'ok', sync_error: null,
        last_status_text: 'Delivered in Lyon', expected_delivery: '2026-10-02', current_stage: 'delivered', created_at: '2026-10-02T08:00:00Z',
        carrier_data: { destination_country: 'FR', sender_name: 'Shop', pickup_point: 'Relay' }, tracking_events: [merged, added] },
    }, alerts);
    expect(shown).toMatchObject({
      sync_status: 'error', sync_error: 'carrier:placeholder_number', last_status_text: null, expected_delivery: null,
      tracking_number: '1234567890',
    });
    expect(shown.tracking_events.map((event) => event.id)).toEqual(['added']);
    expect(JSON.stringify(shown.carrier_data)).not.toMatch(/FR|Shop|Relay/);
  });

  it('names the scan a relay copy repeats, as the apps fold it', () => {
    const scan = (id: string, source: string, occurred_at: string) => ({ id, package_id: 'parcel', stage: 'delivered', description: 'Delivered',
      location: null, occurred_at, provider_event_id: `${source}:${id}`, point: null });
    const shown = publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'chronopost', sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
        carrier_data: { original_carrier: 'chronopost', active_tracking_carrier: 'dpd-de' },
        tracking_events: [scan('scan', 'dpd-de', '2026-10-02T07:00:00+00:00'), scan('copy', 'chronopost', '2026-10-02T07:00:30+00:00')] },
    }, alerts).package.tracking_events;
    expect(shown.map(({ id, relay_of }) => [id, relay_of])).toEqual([['scan', undefined], ['copy', 'scan']]);
    expect(shown[0]).not.toHaveProperty('relay_of');
  });

  it('says what a customs scan asks its recipient to do, as the view stored it or as its words say', () => {
    const scan = (id: string, description: string, recipient_action: string | null, occurred_at: string) => ({ id, package_id: 'parcel',
      stage: 'customs', description, location: null, occurred_at, provider_event_id: `ups:${id}`, point: null, recipient_action });
    const shown = publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'ups', sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
        carrier_data: {}, tracking_events: [
          scan('coded', 'Held: duties are due', 'duties', '2026-10-02T07:00:00+00:00'),
          scan('worded', 'Waiting for shipment documents from the customer', null, '2026-10-02T09:00:00+00:00'),
          scan('cleared', 'Released by customs', null, '2026-10-02T10:00:00+00:00'),
        ] },
    }, alerts).package.tracking_events;
    expect(shown.map(({ id, recipient_action }) => [id, recipient_action])).toEqual([
      ['coded', 'duties'], ['worded', 'documents'], ['cleared', undefined]]);
    expect(shown[2]).not.toHaveProperty('recipient_action');
  });

  it('answers with the shapes the web and iPhone clients decode from the shared fixture', () => {
    const { publicParcel, publicLookup, publicGiftParcel } = contractFixture;
    const stored = {
      id: publicParcel.package.id, user_id: null, one_off: true, tracking_number: 'TESTPARCEL983456', label: '',
      carrier: 'dpd', created_at: '2026-10-02T08:00:00+00:00', current_stage: 'in_transit', archived_at: null,
      notifications_muted: false, tracking_url: null, dpd_postcode: '9999',
    };
    const link = { id: 'k7Qm2xHd9RtW', shared: false, show_number: false, created_at: '2026-10-02T08:00:00+00:00' };
    // These two fixtures are answers from before sharing: the server now adds what a link says about gifts, sharing and alerts.
    const since = <Answer extends { link: object }>(answer: Answer) => ({ ...answer, link: { ...answer.link, gift: false, shared: true, alerts } });
    // And they are from before checked_at: with no answer in the routing state, the last check is when the carrier last answered.
    const checked = <Answer extends { package: { last_synced_at: string | null } }>(answer: Answer) =>
      ({ ...answer, package: { ...answer.package, checked_at: answer.package.last_synced_at } });
    expect(publicParcelResponse({
      link: { ...link, owner: false, forget_at: '2026-12-31T08:05:00+00:00' },
      package: {
        ...stored, expected_delivery: '2026-10-03', last_status_text: 'In transit',
        last_synced_at: '2026-10-02T08:05:00+00:00', sync_status: 'ok', sync_error: null,
        carrier_data: { sender_name: 'Example Shop', weight_kg: 1.2, destination_country: 'CH', routing: { confirmed_postcode: '9999' } },
        tracking_events: [{ ...publicParcel.package.tracking_events[0], place: undefined, point: null }],
      },
    }, alerts)).toEqual(checked(since(publicParcel)));
    expect({
      ...publicParcelResponse({
        link: { ...link, owner: true, forget_at: '2026-12-31T08:00:00+00:00' },
        package: {
          ...stored, current_stage: 'pending', expected_delivery: null, last_status_text: null,
          last_synced_at: null, sync_status: 'pending', sync_error: null, carrier_data: {},
          tracking_events: [{ ...publicLookup.package.tracking_events[0], place: undefined, point: null }],
        },
      }, alerts),
      key: publicLookup.key,
    }).toEqual(since(publicLookup));

    // The gift fixture is what a viewer gets of an account's parcel on its way from Germany.
    const [delivery, hub, accepted] = publicGiftParcel.package.tracking_events;
    const scan = (event: typeof delivery, description: string, location: string | null) => ({
      id: event.id, package_id: event.package_id, stage: event.stage, occurred_at: event.occurred_at, description, location,
    });
    expect(publicParcelResponse({
      link: { id: publicGiftParcel.link.id, owner: false, shared: true, show_number: true, gift: true, stopped: false,
        created_at: '2026-10-01T08:00:00+00:00', forget_at: null },
      package: {
        ...stored, id: publicGiftParcel.package.id, one_off: false, user_id: 'an-account', tracking_number: 'TESTGIFT23406789',
        label: 'A surprise', carrier: 'dhl', created_at: '2026-10-01T08:00:00+00:00', current_stage: 'out_for_delivery',
        expected_delivery: '2026-10-03', last_status_text: 'With the courier, sent from Hamburg',
        last_synced_at: '2026-10-02T08:05:00+00:00', sync_status: 'ok', sync_error: null,
        carrier_data: { sender_name: 'Example Shop', weight_kg: 1.2, destination_country: 'CH' },
        tracking_events: [
          scan(delivery, delivery.description, delivery.location),
          scan(hub, 'Departed the parcel centre', 'Leipzig, DE'),
          scan(accepted, 'Picked up from the sender', 'Hamburg, DE'),
          { id: 'registered-row', package_id: accepted.package_id, stage: 'registered', description: 'Announced by Example Shop',
            location: 'Hamburg, DE', occurred_at: '2026-10-01T08:00:00+00:00' },
        ],
      },
    }, alerts)).toEqual(checked(publicGiftParcel));
    expect(contractFixture.parcelShare.link).toEqual({
      id: publicGiftParcel.link.id, showNumber: false, gift: true, createdAt: publicGiftParcel.link.createdAt,
    });
  });

  describe('the parcel\'s numbers in the carrier\'s words', () => {
    // Synthetic numbers: the parcel is filed under its own, its delivery partner's is stored, and the
    // partner's label number and an aggregator's are only written in the scans.
    const own = 'TESTSFC0193847562';
    const partner = 'TESTPOST987654321';
    const label = 'TESTWAY24680135';
    const relayed = 'TESTAGG11223344';
    const handover = `Last mile courier=>Example Post. Tracking No.: ${partner} Tracking website: https://post.example/track?no=${partner}`;
    const scan = (id: string, description: string, location: string | null, occurred_at: string, stage = 'in_transit') => ({
      id, package_id: 'parcel', stage, description, location, occurred_at, provider_event_id: `sfc:${id}`, point: null,
    });
    const answer = (link: Record<string, unknown>, stage = 'in_transit') => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null, ...link },
      package: {
        id: 'parcel', tracking_number: own, carrier: 'sfc', sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
        current_stage: stage, last_status_text: handover,
        carrier_data: { delivery_tracking_number: partner, swiss_number: '119243210987654321', pickup_point: `Example Locker\nfor ${own.toLowerCase()}`, sender_name: 'Example Shop' },
        planned_events: [{ description: `Delivery by Example Post, ${partner.slice(0, 8)}-${partner.slice(8)}`, stage: 'out_for_delivery',
          location: null, occurred_at: '2026-10-05T08:00:00Z' }],
        tracking_events: [
          scan('label', `Waybill generated for ${label}`, null, '2026-10-02T08:00:00Z', 'accepted'),
          // The parcel's own number with spaces and dashes, and the label's in small letters.
          scan('hub', `Parcel TEST SFC 0193-847562 left the hub, label ${label.toLowerCase()}`, 'Hub 11.92.432109.87654321', '2026-10-02T09:00:00Z'),
          scan('relay', `Handed over, see https://agg.example/en#nums=${relayed}&lang=en`, 'Exampletown', '2026-10-02T10:00:00Z'),
          scan('handover', handover, 'Exampletown', '2026-10-02T11:00:00Z'),
        ],
      },
    }, alerts);
    const numbers = [own, partner, label, relayed];
    const told = (shown: unknown) => JSON.stringify(shown).toUpperCase().replace(/[\s-]|\\N/g, '');

    it('masks every number of the parcel for a viewer who is not shown the number, in every field and address', () => {
      const shown = answer({ owner: false });
      for (const number of numbers) expect(told(shown)).not.toContain(number);
      const { package: parcel } = shown;
      // Each reads as the page writes the parcel's masked number.
      const masked = 'Last mile courier=>Example Post. Tracking No.: ••• 4321 Tracking website: https://post.example/track?no=••• 4321';
      expect(parcel.number_hint).toEqual({ head: '', tail: '7562' });
      expect(parcel.last_status_text).toBe(masked);
      expect(parcel.tracking_events.map(({ description, location }) => [description, location])).toEqual([
        ['Waybill generated for ••• 135', null],
        ['Parcel ••• 7562 left the hub, label ••• 135', 'Hub ••• 4321'],
        ['Handed over, see https://agg.example/en#nums=••• 344&lang=en', 'Exampletown'],
        [masked, 'Exampletown'],
      ]);
      expect(parcel.planned_events?.[0]?.description).toBe('Delivery by Example Post, ••• 4321');
      expect(parcel.carrier_data).toMatchObject({ pickup_point: 'Example Locker\nfor ••• 7562' });
    });

    it('masks them for a gift\'s viewer too, whatever the link shows, and leaves them to the owner and to whoever is shown the number', () => {
      for (const number of numbers) expect(told(answer({ owner: false, gift: true, show_number: true }))).not.toContain(number);
      for (const link of [{ owner: true }, { owner: false, show_number: true }, { owner: false, gift: true, show_number: true }]) {
        const shown = answer(link, 'delivered');
        for (const number of numbers) expect(JSON.stringify(shown)).toContain(number);
        // A viewer reads no status line of a delivered parcel, since a carrier words it with who took it.
        expect(shown.package.last_status_text).toBe(link.owner ? handover : null);
        expect(shown.package.tracking_events.at(-1)?.description).toBe(handover);
      }
    });

    it('leaves alone a stored number too short or without a digit, and a label\'s word without a digit', () => {
      const words = 'Box 12345 collected at gate ABCDEFGH; Tracking No.: pending; see https://agg.example/?ref=example-shop';
      const { package: parcel } = publicParcelResponse({
        link: { id: 'k7Qm2xHd9RtW', created_at: '2026-10-02T08:00:00Z', forget_at: null },
        package: { id: 'parcel', tracking_number: 'T12', carrier: 'unknown', sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
          last_status_text: words, carrier_data: { delivery_tracking_number: '12345', routing: { confirmed_number: 'ABCDEFGH' } },
          tracking_events: [scan('scan', words, 'Gate 12345', '2026-10-02T09:00:00Z')] },
      }, alerts);
      expect(parcel.last_status_text).toBe(words);
      expect(parcel.tracking_events[0]).toMatchObject({ description: words, location: 'Gate 12345' });
    });
  });

  it('says the parcel\'s own carrier gave no answer only when its newest lookup met a bot check, a refusal or a lost connection', () => {
    const unanswered = (routing: unknown) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', owner: false, created_at: '2026-10-02T08:00:00Z' },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'amazon-order', sync_status: 'waiting',
        created_at: '2026-10-02T08:00:00Z', tracking_events: null, carrier_data: { routing } },
    }, alerts).package.carrier_data.carrier_unanswered;
    const failed = (kind: string, carrier = 'amazon-order') => ({ configured_carrier: 'amazon-order', failures: { [carrier]: { kind } } });
    for (const kind of ['verification', 'rate_limited', 'schema', 'transport']) expect(unanswered(failed(kind)), kind).toBe(true);
    for (const kind of ['not_found', 'no_history', 'input_required', 'invalid_input']) expect(unanswered(failed(kind)), kind).toBeUndefined();
    // Another source's failure says nothing of the carrier's own answer.
    expect(unanswered(failed('verification', 'ship24'))).toBeUndefined();
    expect(unanswered({ failures: { 'amazon-order': { kind: 'verification' } } })).toBeUndefined();
    expect(unanswered(undefined)).toBeUndefined();
    // Neither Hipobuy nor GHTK has an adapter: only universal providers were asked, and their "not found" is not the carrier's.
    for (const carrier of ['hipobuy', 'ghtk']) {
      expect(unanswered({ configured_carrier: carrier, failures: { Ship24: { kind: 'not_found' }, '17TRACK': { kind: 'no_history' } } }), carrier).toBe(true);
    }
    expect(unanswered({ configured_carrier: 'unknown', failures: { Ship24: { kind: 'not_found' } } })).toBeUndefined();
  });

  it('says the parcel\'s own carrier has the order without a scan only when its newest answer said so', () => {
    const listed = (routing: unknown) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', owner: false, created_at: '2026-10-02T08:00:00Z' },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'jcex', sync_status: 'waiting',
        created_at: '2026-10-02T08:00:00Z', tracking_events: null, carrier_data: { routing } },
    }, alerts).package.carrier_data.carrier_listed;
    const failed = (failure: Record<string, unknown>, carrier = 'jcex') => ({ configured_carrier: 'jcex', failures: { [carrier]: failure } });
    expect(listed(failed({ kind: 'no_history', listed: true }))).toBe(true);
    expect(listed(failed({ kind: 'no_history' }))).toBeUndefined();
    expect(listed(failed({ kind: 'not_found' }))).toBeUndefined();
    expect(listed(failed({ kind: 'no_history', listed: true }, 'ship24'))).toBeUndefined();
    expect(listed(undefined)).toBeUndefined();
  });

  it('drops a stored value of the wrong type instead of publishing it', () => {
    const { carrier_data: shown } = publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', owner: true, created_at: '2026-10-02T08:00:00Z' },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'unknown', sync_status: 'ok',
        created_at: '2026-10-02T08:00:00Z', tracking_events: null,
        carrier_data: { sender_name: { name: 'nested' }, receiver_name: ['nested'], weight_kg: '2 kg', carrier_answered: 'yes', pickup_point: '',
          destination_country: 'CH' } },
    }, alerts).package;
    expect(shown).toEqual({ destination_country: 'CH' });
  });

  it('shows the import charges with the members it knows, and none without a currency or an amount', () => {
    const shown = (charges: unknown) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', owner: false, created_at: '2026-10-02T08:00:00Z' },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'poste-italiane', sync_status: 'ok',
        created_at: '2026-10-02T08:00:00Z', tracking_events: null, carrier_data: { import_charges: charges } },
    }, alerts).package.carrier_data.import_charges;
    expect(shown({ currency: 'EUR', customs: 23.41, carrier_fee: 11, carrier_fee_online: 8.09, paid: true,
      status_code: 'PAGATO', due_on: '2026-11-01', payment_url: 'https://example.com/pay' }))
      .toEqual({ currency: 'EUR', customs: 23.41, carrier_fee: 11, carrier_fee_online: 8.09, paid: true, status_code: 'PAGATO' });
    expect(shown({ currency: 'EUR', customs: -1, carrier_fee: '11', paid: 'yes', status_code: '' })).toBeUndefined();
    expect(shown({ currency: 'euro', customs: 23.41 })).toBeUndefined();
    expect(shown({ currency: 'EUR', paid: true })).toEqual({ currency: 'EUR', paid: true });
    expect(shown('€34.41')).toBeUndefined();
  });

  it('links the page to pay import charges only where the number shows, on the carrier\'s own site and while they are owed', () => {
    const payment_url = 'https://www.laposte.fr/frais-douane/TESTPARCEL983456';
    const shown = (link: JsonObject, charges: JsonObject = {}) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', owner: false, created_at: '2026-10-02T08:00:00Z', ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'la-poste', sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
        tracking_events: null, carrier_data: { import_charges: { currency: 'EUR', customs: 12, payment_url, ...charges } } },
    }, alerts).package.carrier_data.import_charges;
    expect(shown({ owner: true })).toEqual({ currency: 'EUR', customs: 12, payment_url });
    expect(shown({ show_number: true })).toEqual({ currency: 'EUR', customs: 12, payment_url });
    expect(shown({ show_number: false })).toEqual({ currency: 'EUR', customs: 12 });
    expect(shown({ owner: true }, { paid: true })).toEqual({ currency: 'EUR', customs: 12, paid: true });
    expect(shown({ owner: true }, { payment_url: 'https://example.com/pay' })).toEqual({ currency: 'EUR', customs: 12 });
  });

  it('says what the carrier waits for, with its page for the owner alone', () => {
    const url = 'https://www.uniuni.com/faqs/';
    const request = { kind: 'address', scan: 'scan', who: 'recipient', carrier: 'uniuni', url };
    const shown = (link: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', owner: false, created_at: '2026-10-02T08:00:00Z', ...link },
      package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'uniuni', sync_status: 'ok', created_at: '2026-10-02T08:00:00Z',
        tracking_events: null, delivery_request: request },
    }, alerts).package.delivery_request;
    expect(shown({ owner: true })).toEqual(request);
    expect(shown({ show_number: true })).toEqual({ kind: 'address', scan: 'scan', who: 'recipient', carrier: 'uniuni' });
    // A wrapped gift is on its way, whatever keeps it.
    expect(shown({ gift: true })).toBeUndefined();
  });
});

describe('a gift on its way', () => {
  const packageId = '53000000-0000-4000-a000-000000000001';
  let hour = 0;
  /** One stored scan, an hour after the one before it. */
  const scan = (stage: string, location: string | null, description = `Carrier wording for ${stage} at ${location}`): JsonObject => ({
    id: `scan-${hour + 1}`, package_id: packageId, stage, description, location,
    occurred_at: new Date(Date.parse('2026-10-01T06:00:00Z') + (hour += 1) * 3_600_000).toISOString(),
    point: location ? { latitude: 1, longitude: 2 } : null,
  });
  const journey = (...scans: JsonObject[]): JsonObject[] => { hour = 0; return scans.reverse(); };
  const stored = (events: JsonObject[], parcel: JsonObject = {}, link: JsonObject = {}) => ({
    link: { id: 'k7Qm2xHd9RtW', owner: false, shared: true, show_number: true, gift: true, stopped: false,
      created_at: '2026-10-01T05:00:00Z', forget_at: null, ...link },
    package: {
      id: packageId, tracking_number: 'TESTGIFT23406789', label: 'Sneakers for Ada', carrier: 'dhl', sync_status: 'ok',
      created_at: '2026-10-01T05:00:00Z', current_stage: 'in_transit', expected_delivery: '2026-10-03',
      last_status_text: 'Processed in Hamburg', last_synced_at: '2026-10-02T08:00:00Z', sync_error: null,
      carrier_data: { sender_name: 'Example Shop', weight_kg: 2, dimensions_text: '30 × 20 × 10 cm',
        pickup_point: 'Example Kiosk', active_tracking_number: 'TESTDELIVERYLEG01', original_tracking_number: 'TESTORIGINLEG0001',
        active_tracking_carrier: 'swiss-post', expected_delivery_from: '2026-10-03T08:00:00+02:00' },
      tracking_events: events, ...parcel,
    },
  });
  /** Each shown scan as "stage: description @ location (place)", oldest first. */
  const told = (events: ApiTrackingEventRow[]) => [...events].reverse().map((event) => (
    `${event.stage}: ${event.description} @ ${event.location} (${event.place ? `${event.place.precision} ${event.place.name}` : 'no place'})`
  ));
  const blurredIn = (country: string | null, name: string | null, stage: string) => (
    `${stage}: Left the sender @ ${country} (${name ? `country ${name}` : 'no place'})`
  );
  const kept = (stage: string, location: string | null, place: string) => (
    `${stage}: Carrier wording for ${stage} at ${location} @ ${location} (${place})`
  );

  it.each([
    {
      name: 'across a border: every scan in the origin country is blurred, the rest is shown',
      events: () => journey(
        scan('pending', null), scan('registered', 'Hamburg, DE'), scan('accepted', 'Hamburg, DE'), scan('in_transit', 'Leipzig, DE'),
        scan('customs', 'Basel, CH'), scan('in_transit', null), scan('out_for_delivery', 'Zürich, CH'),
      ),
      shown: [
        blurredIn('DE', 'Germany', 'accepted'), blurredIn('DE', 'Germany', 'in_transit'),
        kept('customs', 'Basel, CH', 'city Basel'), kept('in_transit', null, 'no place'),
        kept('out_for_delivery', 'Zürich, CH', 'city Zürich'),
      ],
    },
    {
      name: 'the origin is the earliest located scan, even one that is left out',
      events: () => journey(scan('registered', 'Warsaw, PL'), scan('accepted', null), scan('in_transit', 'Liège, BE'), scan('in_transit', 'Zürich, CH')),
      shown: [blurredIn('PL', 'Poland', 'accepted'), kept('in_transit', 'Liège, BE', 'city Liège'), kept('in_transit', 'Zürich, CH', 'city Zürich')],
    },
    {
      name: 'a scan without a place counts as the origin until the parcel is seen elsewhere',
      events: () => journey(scan('accepted', 'Depot 12'), scan('in_transit', 'Hamburg, DE'), scan('exception', 'Held at the sender'), scan('in_transit', 'Zürich, CH'), scan('in_transit', 'Depot 7')),
      shown: [
        blurredIn('DE', 'Germany', 'accepted'), blurredIn('DE', 'Germany', 'in_transit'), blurredIn('DE', 'Germany', 'exception'),
        kept('in_transit', 'Zürich, CH', 'city Zürich'), kept('in_transit', 'Depot 7', 'no place'),
      ],
    },
    {
      name: 'a parcel that comes back to the origin country is blurred there again',
      events: () => journey(scan('accepted', 'Hamburg, DE'), scan('in_transit', 'Zürich, CH'), scan('returned', 'Hamburg, DE')),
      shown: [blurredIn('DE', 'Germany', 'accepted'), kept('in_transit', 'Zürich, CH', 'city Zürich'), blurredIn('DE', 'Germany', 'returned')],
    },
    {
      name: 'bound for another country but not there yet: everything so far is the origin',
      events: () => journey(scan('accepted', 'Hamburg, DE'), scan('in_transit', 'Leipzig, DE'), scan('in_transit', null)),
      parcel: { carrier_data: { destination_country: 'ch' } },
      shown: [blurredIn('DE', 'Germany', 'accepted'), blurredIn('DE', 'Germany', 'in_transit'), blurredIn('DE', 'Germany', 'in_transit')],
    },
    {
      name: 'within one country: only the scans before transit are blurred',
      events: () => journey(scan('registered', 'Bern, CH'), scan('accepted', 'Bern, CH'), scan('in_transit', 'Härkingen, CH'), scan('out_for_delivery', 'Zürich, CH')),
      parcel: { carrier_data: { destination_country: 'CH' } },
      shown: [blurredIn('CH', 'Switzerland', 'accepted'), kept('in_transit', 'Härkingen, CH', 'city Härkingen'), kept('out_for_delivery', 'Zürich, CH', 'city Zürich')],
    },
    {
      name: 'no destination known and no border crossed: treated as within one country',
      events: () => journey(scan('accepted', 'Hamburg, DE'), scan('in_transit', 'Leipzig, DE')),
      parcel: { carrier_data: {} },
      shown: [blurredIn('DE', 'Germany', 'accepted'), kept('in_transit', 'Leipzig, DE', 'city Leipzig')],
      onTheWay: ['Leipzig'],
    },
    {
      name: 'no scan located: the scans before transit lose their wording and say no country',
      events: () => journey(scan('accepted', 'Depot 12'), scan('in_transit', 'Depot 7')),
      parcel: { carrier_data: {} },
      shown: [blurredIn(null, null, 'accepted'), kept('in_transit', 'Depot 7', 'no place')],
    },
    {
      name: 'a scan in no stage from after the carrier had the parcel is its news, one from before is not',
      events: () => journey(
        scan('pending', null), scan('accepted', 'Hamburg, DE'), scan('in_transit', 'Zürich, CH'), scan('failed_attempt', 'Zürich, CH'),
        scan('pending', 'Zürich, CH'),
      ),
      parcel: { current_stage: 'failed_attempt' },
      shown: [
        blurredIn('DE', 'Germany', 'accepted'), kept('in_transit', 'Zürich, CH', 'city Zürich'),
        kept('failed_attempt', 'Zürich, CH', 'city Zürich'), kept('pending', 'Zürich, CH', 'city Zürich'),
      ],
    },
    {
      name: 'nothing but the announcement: no scan at all',
      events: () => journey(scan('pending', null), scan('registered', 'Hamburg, DE')),
      shown: [],
    },
  ])('$name', ({ events, parcel, shown, onTheWay }: {
    events: () => JsonObject[]; parcel?: JsonObject; shown: string[]; onTheWay?: string[];
  }) => {
    const answer = publicParcelResponse(stored(events(), parcel), alerts);
    expect(told(answer.package.tracking_events)).toEqual(shown);
    // Times, stages and identities stay; the newest scan comes first, as stored.
    const times = answer.package.tracking_events.map((event) => Date.parse(event.occurred_at));
    expect(times).toEqual([...times].sort((a, b) => b - a));
    for (const event of answer.package.tracking_events) {
      // The language of the carrier's words goes with them, so a scan at its origin has none.
      const kept = Object.keys(event).filter((key) => key !== 'wording_language' || event.description === GIFT_ORIGIN_DESCRIPTION);
      expect(kept.sort()).toEqual(['description', 'id', 'location', 'occurred_at', 'package_id', 'place', 'stage']);
      if (event.description === GIFT_ORIGIN_DESCRIPTION) {
        // Nothing more precise than the country: no town, no facility, not the carrier's point.
        expect(!event.place || (event.place.precision === 'country' && !('site' in event.place))).toBe(true);
        expect(event.location === null || /^[A-Z]{2}$/.test(event.location)).toBe(true);
      }
    }
    // Neither the sender, the number, the name, the origin's towns nor the carrier's wording for them.
    const text = JSON.stringify(answer);
    for (const secret of ['Example Shop', 'Sneakers', 'TESTGIFT23406789', 'TESTDELIVERYLEG01', 'TESTORIGINLEG0001', 'Example Kiosk',
      '30 × 20', 'weight_kg', 'Hamburg', 'Leipzig', 'Warsaw', 'Bern', 'Depot 12', 'Held at the sender', 'registered', '"point"']) {
      if (!onTheWay?.includes(secret)) expect(text).not.toContain(secret);
    }
    expect(answer.link).toMatchObject({ role: 'viewer', gift: true, numberShown: false, canKeep: false });
    expect(answer.package).toMatchObject({
      tracking_number: null, number_hint: { head: '', tail: '6789' }, label: '', last_status_text: null,
      expected_delivery: '2026-10-03',
    });
    expect(answer.package.carrier_data).not.toHaveProperty('sender_name');
  });

  const crossing = () => journey(
    scan('registered', 'Hamburg, DE'), scan('accepted', 'Hamburg, DE'), scan('in_transit', 'Leipzig, DE'), scan('delivered', 'Zürich, CH'),
  );

  it('comes out once it is delivered: a viewer sees what the viewer of any link sees', () => {
    const delivered = stored(crossing(), { current_stage: 'delivered' });
    const answer = publicParcelResponse(delivered, alerts);
    const plain = publicParcelResponse({ ...delivered, link: { ...delivered.link, gift: false } }, alerts);
    expect(answer).toEqual({ ...plain, link: { ...plain.link, gift: true } });
    expect(answer.link).toMatchObject({ gift: true, numberShown: true, canKeep: true });
    expect(answer.package.tracking_number).toBe('TESTGIFT23406789');
    expect(answer.package.carrier_data).toMatchObject({ weight_kg: 2, pickup_point: 'Example Kiosk' });
    expect(answer.package.last_status_text).toBeNull();
    expect(told(answer.package.tracking_events)).toEqual([
      kept('registered', 'Hamburg, DE', 'city Hamburg'), kept('accepted', 'Hamburg, DE', 'city Hamburg'),
      kept('in_transit', 'Leipzig, DE', 'city Leipzig'), 'delivered: Delivered @ Zürich, CH (city Zürich)',
    ]);
    // A delivered gift whose link hides the number still hides it.
    expect(publicParcelResponse(stored(crossing(), { current_stage: 'delivered' }, { show_number: false }), alerts).link)
      .toMatchObject({ numberShown: false, canKeep: false });
  });

  it.each(['in_transit', 'out_for_delivery', 'returned', 'exception', 'ready_for_pickup', undefined, null, 'DELIVERED'])(
    'stays wrapped for a viewer while the stored stage is %s', (stage) => {
      const answer = publicParcelResponse(stored(crossing(), { current_stage: stage }), alerts);
      expect(answer.package.tracking_number).toBeNull();
      expect(JSON.stringify(answer)).not.toMatch(/Hamburg|Leipzig|Example Shop/);
    },
  );

  it('always shows its owner everything', () => {
    const own = stored(crossing(), {}, { owner: true, shared: false, show_number: false });
    const answer = publicParcelResponse(own, alerts);
    expect(isWrappedGift(own)).toBe(false);
    expect(answer.link).toMatchObject({ role: 'owner', gift: true, numberShown: true, canKeep: true });
    expect(answer.package).toMatchObject({ tracking_number: 'TESTGIFT23406789', last_status_text: 'Processed in Hamburg' });
    expect(answer.package.carrier_data).toMatchObject({ sender_name: 'Example Shop', active_tracking_number: 'TESTDELIVERYLEG01' });
    expect(told(answer.package.tracking_events)[0]).toBe(kept('registered', 'Hamburg, DE', 'city Hamburg'));
    expect(answer.package.tracking_events).toHaveLength(4);
  });

  it('names the carrier writing the timeline ahead, and its steps whose time has passed, on any link but a wrapped gift', () => {
    const script = [{ time: '2026-10-04T08:00:00+08:00', description: 'Out for delivery, waybill TESTGIFT23406789', stage: 'out_for_delivery' }];
    const ahead = { current_stage: 'in_transit', carrier_data: { routing: {
      planned: { number: 'TESTGIFT23406789', carriers: { gzyl: script } },
      written_ahead: { number: 'TESTGIFT23406789', carriers: { gzyl: ['2026-10-04T08:00:00+08:00'] } } } } };
    const gift = stored(journey(scan('registered', 'Hamburg, DE'), scan('accepted', 'Hamburg, DE')), ahead);
    expect(publicParcelResponse(gift, alerts).package).not.toHaveProperty('written_ahead_by');
    expect(publicParcelResponse(gift, alerts).package).not.toHaveProperty('written_ahead_events');
    const open = publicParcelResponse({ ...gift, link: { ...gift.link, gift: false } }, alerts).package;
    expect(open).toMatchObject({ written_ahead_by: 'gzyl',
      written_ahead_events: [{ description: 'Out for delivery, waybill TESTGIFT23406789', stage: 'out_for_delivery', occurred_at: '2026-10-04T00:00:00.000Z' }] });
    // Apart from the scans, which it adds nothing to.
    expect(open.tracking_events.map((event) => event.stage)).toEqual(['accepted', 'registered']);
    expect(open).not.toHaveProperty('planned_events');
    // Whoever is not shown the number does not read it in a written step either.
    const hidden = publicParcelResponse({ ...gift, link: { ...gift.link, gift: false, show_number: false } }, alerts).package;
    expect(hidden.written_ahead_events?.[0]?.description).toBe('Out for delivery, waybill ••• 6789');
    expect(publicParcelResponse({ ...gift, link: { ...gift.link, owner: true } }, alerts).package.written_ahead_by).toBe('gzyl');
    expect(JSON.stringify(publicParcelResponse({ ...gift, link: { ...gift.link, owner: true } }, alerts))).not.toContain('2026-10-04T08');
  });

  it('leaves no carrier\'s common scan beside words it replaced, so a reader of another language reads no more', () => {
    const german: Translate = (key, variables) => translateMessage('de', key, variables, de as Messages);
    const read = (stage: string, events: JsonObject[], link: JsonObject = {}) => {
      const scans = events.map((event, index) => ({ id: `scan-${index}`, package_id: 'parcel', provider_event_id: `usps:${index}`, point: null, ...event }));
      const found = stored(scans, { carrier: 'usps', current_stage: stage, carrier_data: { destination_country: 'DE' } });
      return publicParcelResponse({ ...found, link: { ...found.link, ...link } }, alerts).package.tracking_events
        .map((event) => localizedScanWording(event as never, german, 'de'));
    };
    const facility = { stage: 'in_transit', description: 'Arrived at USPS Facility', location: 'AUSTIN, TX', occurred_at: '2026-10-02T08:00:00Z' };
    const mailbox = { stage: 'delivered', description: 'Delivered, In/At Mailbox', location: 'Berlin, DE', occurred_at: '2026-10-04T08:00:00Z' };
    // A gift's scans in the country it comes from say that it left the sender, and nothing more.
    expect(read('in_transit', [facility])).toEqual(['Hat den Absender verlassen']);
    // Whoever follows a link reads that the parcel was delivered, not where it was left. Its other scans keep their words.
    expect(read('delivered', [mailbox, facility], { gift: false })).toEqual(['Zugestellt', 'In einem Paketzentrum angekommen']);
  });

  it('names the language of a carrier\'s own words while they stay, and not beside words it replaced', () => {
    const read = (link: JsonObject) => {
      const scans = [
        { stage: 'delivered', description: '快件已签收，签收人：示例', location: 'Berlin, DE', occurred_at: '2026-10-04T08:00:00Z' },
        { stage: 'in_transit', description: '示例快件已到达示例仓库', location: 'Berlin, DE', occurred_at: '2026-10-03T08:00:00Z' },
        { stage: 'accepted', description: '示例快件已揽收', location: 'Shenzhen, CN', occurred_at: '2026-10-02T08:00:00Z' },
      ].map((event, index) => ({ id: `scan-${index}`, package_id: 'parcel', provider_event_id: `usps:${index}`, point: null, ...event }));
      const found = stored(scans, { carrier: 'usps', current_stage: 'in_transit', carrier_data: { destination_country: 'DE' } });
      return publicParcelResponse({ ...found, link: { ...found.link, ...link } }, alerts).package.tracking_events.map((event) => [event.description, event.wording_language]);
    };
    expect(read({ gift: false, owner: true })).toEqual([['快件已签收，签收人：示例', 'zh'], ['示例快件已到达示例仓库', 'zh'], ['示例快件已揽收', 'zh']]);
    expect(read({ gift: false })).toEqual([['Delivered', undefined], ['示例快件已到达示例仓库', 'zh'], ['示例快件已揽收', 'zh']]);
    expect(read({})).toEqual([['Delivered', undefined], ['示例快件已到达示例仓库', 'zh'], [GIFT_ORIGIN_DESCRIPTION, undefined]]);
  });

  it('blurs with the description the clients translate', () => {
    expect(trackingMessages.events).toHaveProperty([GIFT_ORIGIN_DESCRIPTION]);
    expect(giftEvents([], null)).toEqual([]);
  });

  it('gives the page\'s metadata and preview the viewer\'s answer, never the owner\'s or the stored row', async () => {
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    const read = vi.spyOn(client, 'publicParcel').mockResolvedValue(stored(crossing()));
    const viewed = await viewerParcel(client, 'k7Qm2xHd9RtW');
    // No key, and not an opening.
    expect(read).toHaveBeenCalledExactlyOnceWith('k7Qm2xHd9RtW', null, false);
    expect(viewed).toMatchObject({ status: 'shown', wrappedGift: true });
    expect(JSON.stringify(viewed)).not.toMatch(/Hamburg|Leipzig|Example Shop|Sneakers|TESTGIFT23406789/);

    const recipient = { receiver_name: 'Rosa Example', receiver_address: '7 Example Lane', signed_by: 'S. Example' };
    read.mockResolvedValue(stored([{ ...crossing()[0], stage: 'delivered', description: 'Delivered' }], { current_stage: 'delivered', carrier_data: recipient }));
    expect(JSON.stringify(await viewerParcel(client, 'k7Qm2xHd9RtW'))).not.toMatch(/Rosa|S\. Example|Example Lane|receiver|signed/);
    read.mockResolvedValue(stored(crossing(), { current_stage: 'delivered' }));
    expect(await viewerParcel(client, 'k7Qm2xHd9RtW')).toMatchObject({ status: 'shown', wrappedGift: false });
    read.mockResolvedValue('stopped');
    expect(await viewerParcel(client, 'k7Qm2xHd9RtW')).toEqual({ status: 'stopped' });
    read.mockResolvedValue(null);
    expect(await viewerParcel(client, 'k7Qm2xHd9RtW')).toEqual({ status: 'unavailable' });
    read.mockClear();
    expect(await viewerParcel(client, 'not-a-link-id!')).toEqual({ status: 'unavailable' });
    expect(read).not.toHaveBeenCalled();
  });
});

describe('whether a link can take alerts', () => {
  const client = new SupabaseServiceClient('https://database.example', 'service-key');

  it('says no without Web Push keys, and when they do not load', () => {
    vi.stubEnv('VAPID_PUBLIC_KEY', '');
    vi.stubEnv('VAPID_PRIVATE_KEY', '');
    vi.stubEnv('SMTP_HOST', '');
    expect(parcelAlerts(client)).toEqual({ available: false, vapidPublicKey: null, email: false });
    // A key without its other half is a configuration error: a parcel is still shown.
    vi.stubEnv('VAPID_PUBLIC_KEY', 'only-one-half');
    expect(parcelAlerts(client)).toEqual({ available: false, vapidPublicKey: null, email: false });
  });

  it('says whether this server emails accounts, whatever Web Push does', () => {
    vi.stubEnv('VAPID_PUBLIC_KEY', '');
    vi.stubEnv('VAPID_PRIVATE_KEY', '');
    vi.stubEnv('SMTP_HOST', 'smtp.example.com');
    vi.stubEnv('EMAIL_FROM', 'Peek <hello@example.com>');
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example.com');
    expect(parcelAlerts(client)).toEqual({ available: false, vapidPublicKey: null, email: true });
    vi.stubEnv('VAPID_PUBLIC_KEY', 'only-one-half');
    expect(parcelAlerts(client)).toEqual({ available: false, vapidPublicKey: null, email: true });
    // Mail settings that do not load read as none: startup reports them.
    vi.stubEnv('EMAIL_FROM', '');
    expect(parcelAlerts(client)).toEqual({ available: false, vapidPublicKey: null, email: false });
  });
});


it('withholds stored gift words from viewers until delivery, including unknown and returned stages', () => {
  const words = { name: 'Trail shoes', note: 'Happy birthday!', from: 'Sam' };
  const found = {
    link: { id: 'k7Qm2xHd9RtW', gift: true, gift_words: words, created_at: '2026-10-02T08:00:00Z' },
    package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'unknown', sync_status: 'ok',
      created_at: '2026-10-02T08:00:00Z', carrier_data: {}, tracking_events: [] },
  };
  for (const stage of [null, 'pending', 'in_transit', 'out_for_delivery', 'ready_for_pickup', 'returned']) {
    const answer = publicParcelResponse({ ...found, package: { ...found.package, current_stage: stage } }, alerts);
    expect(answer.link).not.toHaveProperty('giftWords');
    expect(JSON.stringify(answer)).not.toMatch(/Trail shoes|birthday|Sam/);
  }
  expect(publicParcelResponse({ ...found, package: { ...found.package, current_stage: 'delivered' } }, alerts).link.giftWords).toEqual(words);
  expect(publicParcelResponse({ ...found, link: { ...found.link, owner: true } }, alerts).link.giftWords).toEqual(words);
  expect(publicParcelResponse({ ...found, link: { ...found.link, gift: false }, package: { ...found.package, current_stage: 'delivered' } }, alerts).link)
    .not.toHaveProperty('giftWords');
});

it('gives a gift\'s viewer its note and who it is from before delivery when its sender shows them early, never its name', () => {
  const words = { name: 'Trail shoes', note: 'Happy birthday!', from: 'Sam', early: true };
  const found = {
    // As the database serves a viewer before delivery: the note and its sender, no name.
    link: { id: 'k7Qm2xHd9RtW', gift: true, gift_words: { note: words.note, from: words.from, early: true }, created_at: '2026-10-02T08:00:00Z' },
    package: { id: 'parcel', tracking_number: 'TESTPARCEL983456', carrier: 'unknown', sync_status: 'ok',
      created_at: '2026-10-02T08:00:00Z', carrier_data: {}, tracking_events: [], current_stage: 'in_transit' },
  };
  const early = publicParcelResponse(found, alerts);
  expect(early.link.giftWords).toEqual({ name: null, note: 'Happy birthday!', from: 'Sam', early: true });
  // The shop waits with the name, and comes with it.
  const shopped = { ...words, shop: 'Example Outdoors' };
  expect(JSON.stringify(publicParcelResponse({ ...found, link: { ...found.link, gift_words: shopped } }, alerts))).not.toContain('Example Outdoors');
  expect(publicParcelResponse({ ...found, link: { ...found.link, gift_words: shopped }, package: { ...found.package, current_stage: 'delivered' } }, alerts)
    .link.giftWords).toEqual(shopped);
  // Should the name come along anyway, it waits for delivery.
  const named = publicParcelResponse({ ...found, link: { ...found.link, gift_words: words } }, alerts);
  expect(named.link.giftWords).toEqual({ name: null, note: 'Happy birthday!', from: 'Sam', early: true });
  expect(JSON.stringify(named)).not.toContain('Trail shoes');
  // Delivered, and to its owner, all of it.
  expect(publicParcelResponse({ ...found, link: { ...found.link, gift_words: words }, package: { ...found.package, current_stage: 'delivered' } }, alerts)
    .link.giftWords).toEqual(words);
  expect(publicParcelResponse({ ...found, link: { ...found.link, gift_words: words, owner: true } }, alerts).link.giftWords).toEqual(words);
  // Without early, or early not true, nothing before delivery.
  for (const stored of [{ ...words, early: false }, { name: words.name, note: words.note, from: words.from }, { ...words, early: 'yes' }]) {
    expect(publicParcelResponse({ ...found, link: { ...found.link, gift_words: stored } }, alerts).link).not.toHaveProperty('giftWords');
  }
});
