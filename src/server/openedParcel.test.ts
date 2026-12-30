// @vitest-environment node
import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import ParcelLinkPage, { generateMetadata } from '../../app/p/[id]/page';
import * as sentCards from '../peek/parcel/sentCard';
import type { SentCard } from '../peek/parcel/sentCard';
import { stubPeekEnv } from '../test/peekEnv';
import * as observability from './observability';
import { opensInBrowser } from './openedParcel';
import * as peekAi from './peekAi';
import { SupabaseError, SupabaseServiceClient } from './supabase';
import type { JsonObject } from './types';

const request = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock('next/headers', () => ({ headers: vi.fn(async () => request.headers), cookies: vi.fn(async () => ({ get: () => undefined })) }));
// What carriers' sites are down for every parcel is kept by the server, and read now and then.
vi.mock('./carrierOutages', async (original) => ({ ...await original<typeof import('./carrierOutages')>(), loadCarrierOutages: vi.fn(async () => undefined) }));
vi.mock('next/server', async (original) => ({ ...await original<typeof import('next/server')>(), connection: vi.fn(async () => undefined) }));

// Synthetic identifiers only: no carrier issued any of these.
const LINK = 'k7Qm2xHd9RtW';
const NOW = Date.parse('2026-10-02T10:00:00Z');
const CHROME = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Mobile Safari/537.36';
/** What a browser says when someone opens an address in it. */
const OPENED = { 'user-agent': CHROME, 'sec-fetch-dest': 'document', 'sec-fetch-mode': 'navigate', 'sec-fetch-site': 'cross-site', 'sec-fetch-user': '?1' };

let client = 0;
/** One request from a client of its own, whose allowance is whole. */
const from = (headers: Record<string, string> = OPENED) => {
  client += 1;
  request.headers = new Headers({ host: 'peek.example.test', 'x-forwarded-proto': 'https', 'accept-language': 'en', 'x-real-ip': `198.51.100.${client}`, ...headers });
};

function stored(overrides: JsonObject = {}, link: JsonObject = {}): { link: JsonObject; package: JsonObject } {
  return {
    link: { id: LINK, owner: false, shared: false, show_number: true, created_at: '2026-09-30T08:00:00Z', forget_at: '2026-12-30T08:00:00Z', ...link },
    package: {
      id: 'p', user_id: null, one_off: true, tracking_number: 'TESTPARCEL983456', label: 'A private name', note: 'A private note', carrier: 'dhl',
      created_at: '2026-09-30T08:00:00Z', expected_delivery: '2026-10-02 13:00–17:00', last_status_text: null, last_synced_at: '2026-10-02T09:00:00Z', last_checked_at: '2026-10-02T09:00:00Z',
      sync_status: 'ok', sync_error: null, tracking_url: null, dpd_postcode: '9999', archived_at: null, notifications_muted: false, shop: 'amazon',
      carrier_data: { sender_name: 'Example Shop', pickup_point: 'Example Kiosk', recipient_name: 'Sam Example' },
      tracking_events: [
        { id: 'e1', package_id: 'p', stage: 'accepted', description: 'Accepted', location: 'Exampletown, DE', occurred_at: '2026-09-30T09:00:00Z' },
        { id: 'e2', package_id: 'p', stage: 'out_for_delivery', description: 'With the courier', location: 'Sampleville, CH', occurred_at: '2026-10-02T06:00:00Z' },
      ], ...overrides,
    },
  };
}
/** On its way, with a day it is expected. */
const MOVING: JsonObject = { expected_delivery: '2026-10-04', tracking_events: [
  { id: 'e1', package_id: 'p', stage: 'in_transit', description: 'In transit', location: 'Exampletown, DE', occurred_at: '2026-10-01T09:00:00Z' },
] };
const PRIVATE = /TESTPARCEL|3456|private|Exampletown|Sampleville|courier|Example|9999|amazon|k7Qm2xHd9RtW/i;

/** All the page hands to the browser, as it is written into the document's data. */
async function page(id = LINK) {
  const { props } = await ParcelLinkPage({ params: Promise.resolve({ id }) }) as ReactElement<{ sentCard: SentCard | null }>;
  return props;
}
const card = async (id = LINK) => (await page(id)).sentCard;
let found: MockInstance<SupabaseServiceClient['publicParcel']>;

beforeEach(() => {
  stubPeekEnv();
  vi.useFakeTimers({ now: NOW });
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  // The parcel is read once, and nothing else is asked of the database, a check least of all.
  vi.stubGlobal('fetch', vi.fn(async (address: string) => { throw new Error(`asked ${address}`); }));
  found = vi.spyOn(SupabaseServiceClient.prototype, 'publicParcel').mockResolvedValue(stored());
  from();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('the card a parcel’s page is sent with', () => {
  it('says the status a visitor sees, and is neither an opening of the link nor a check', async () => {
    const sent = await card();
    expect(sent?.locale).toBe('en');
    expect(sent!.faces.find(({ readers }) => readers.includes('0h24'))).toMatchObject({
      headline: 'Out for delivery', detail: 'Today, 13:00–17:00', carrier: { id: 'dhl', name: 'DHL' }, stage: 'out_for_delivery', shared: 'Shared with you · no account needed',
    });
    // No owner key, and the read does not count as a visit.
    expect(found).toHaveBeenCalledExactlyOnceWith(LINK, null, false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('holds nothing else of the parcel: no number, name, note, shop, postcode, place or scan, even of a link that shows its number', async () => {
    const props = await page();
    expect(props.sentCard).not.toBeNull();
    expect(JSON.stringify(props.sentCard)).not.toMatch(PRIVATE);
    expect(Object.keys(props.sentCard!).sort()).toEqual(['faces', 'locale']);
    for (const face of props.sentCard!.faces) expect(Object.keys(face).sort()).toEqual([
      'carrier', 'changed', 'delivery', 'detail', 'detailMuted', 'flag', 'headline', 'notes', 'outage', 'phone', 'readers', 'returning', 'sentBack', 'shared', 'stage', 'toPoint', 'wide', 'written',
    ]);
    // The rest of the page's data is what every address gets, but for the link's own id.
    found.mockResolvedValue(null);
    from();
    const { sentCard, ...others } = await page();
    expect(sentCard).toBeNull();
    expect({ ...props, sentCard }).toEqual({ ...others, sentCard });
  });

  it('gives a link that leads nowhere one and the same page, whatever the reason', async () => {
    const reported = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    const pages: unknown[] = [];
    for (const answer of [null, 'stopped'] as const) { found.mockResolvedValue(answer); from(); pages.push(await page()); }
    expect(reported).not.toHaveBeenCalled();
    found.mockRejectedValue(new SupabaseError('database down', 503));
    from(); pages.push(await page());
    // A gift says so only once the browser has read it, on its way as opened.
    for (const overrides of [{}, { current_stage: 'delivered', tracking_events: [{ id: 'e9', package_id: 'p', stage: 'delivered', description: 'Delivered', location: null, occurred_at: '2026-10-02T08:00:00Z' }] }]) {
      found.mockResolvedValue(stored(overrides, { gift: true }));
      from(); pages.push(await page());
    }
    // So does a parcel whose carrier isn't known.
    found.mockResolvedValue(stored({ carrier: 'unknown', sync_status: 'waiting', expected_delivery: null, tracking_events: [] }));
    from(); pages.push(await page());
    expect(pages[0]).toMatchObject({ sentCard: null, parcelLinkId: LINK });
    for (const other of pages) expect(other).toEqual(pages[0]);
  });

  it('asks nothing about an address that can’t be a link’s, and doesn’t echo it', async () => {
    for (const id of ['not-a-link', 'sample', `${LINK}x`, '<script>']) expect(await page(id)).toMatchObject({ sentCard: null, parcelLinkId: 'unavailable' });
    expect(found).not.toHaveBeenCalled();
  });

  it('is for a browser that opens the page through the service worker too', async () => {
    // As Chrome and Safari then send it.
    from({ ...OPENED, 'sec-fetch-dest': 'empty', 'sec-fetch-site': 'same-origin' });
    expect(await card()).not.toBeNull();
  });

  it('is only for a browser that opens the page: a preview program, a crawler and a page fetched ahead get none', async () => {
    const undirected = { ...OPENED, 'sec-fetch-dest': '' };
    const others: Record<string, string>[] = [
      { 'user-agent': 'WhatsApp/2.23.20.0' }, { 'user-agent': 'curl/8.7.1' }, { 'user-agent': CHROME }, undirected,
      { ...OPENED, 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
      { ...OPENED, 'user-agent': 'facebookexternalhit/1.1' }, { ...OPENED, 'user-agent': 'Slackbot-LinkExpanding 1.0' },
      { ...OPENED, 'sec-fetch-dest': 'iframe' }, { ...OPENED, 'sec-fetch-dest': 'empty', 'sec-fetch-mode': 'cors' },
      { ...OPENED, 'sec-purpose': 'prefetch;prerender' }, { ...OPENED, purpose: 'prefetch' }, { ...OPENED, 'next-router-prefetch': '1' }, { ...OPENED, rsc: '1' },
    ];
    for (const headers of others) {
      from(headers);
      expect(opensInBrowser(request.headers), JSON.stringify(headers)).toBe(false);
      expect(await card(), JSON.stringify(headers)).toBeNull();
    }
    // The page asks nothing for them; the status they read is the metadata's, as ever.
    expect(found).not.toHaveBeenCalled();
    from({ 'user-agent': 'WhatsApp/2.23.20.0' });
    expect((await generateMetadata({ params: Promise.resolve({ id: LINK }) })).title).toBe('Out for delivery · DHL');
  });

  it('never holds the page for a slow database, while a preview program waits for its answer', async () => {
    found.mockImplementation(() => new Promise((resolve) => { setTimeout(() => resolve(stored()), 5_000); }));
    let sent: SentCard | null | undefined;
    let title: unknown;
    void card().then((answer) => { sent = answer; });
    void generateMetadata({ params: Promise.resolve({ id: LINK }) }).then((metadata) => { title = metadata.title; });
    await vi.advanceTimersByTimeAsync(240);
    expect([sent, title]).toEqual([undefined, undefined]);
    await vi.advanceTimersByTimeAsync(20);
    expect([sent, title]).toEqual([null, 'Peek — Universal Parcel Tracker']);

    from({ 'user-agent': 'WhatsApp/2.23.20.0' });
    let preview: unknown;
    void generateMetadata({ params: Promise.resolve({ id: LINK }) }).then((metadata) => { preview = metadata.title; });
    await vi.advanceTimersByTimeAsync(4_900);
    expect(preview).toBeUndefined();
    await vi.advanceTimersByTimeAsync(200);
    expect(preview).toBe('Out for delivery · DHL');
  });

  it('leaves the day to the browser where Peek AI doubts it, without counting its estimate as shown', async () => {
    const call = { ai: { says: 'later', expected_delivery: '2026-10-05' } } as unknown as peekAi.PeekAiCall;
    vi.spyOn(peekAi, 'peekAiCall').mockReturnValue(call);
    const counted = vi.spyOn(observability, 'logOperationalEvent');
    found.mockResolvedValue(stored(MOVING));
    for (const { detail } of (await card())!.faces) expect(detail).toEqual({ shape: expect.any(String) });
    vi.mocked(peekAi.peekAiCall).mockReturnValue(null);
    from();
    expect((await card())!.faces.find(({ readers }) => readers.includes('0h24'))?.detail).toBe('Expected: Sun 4 Oct');
    expect(counted).not.toHaveBeenCalled();
  });

  it('is left out, and reported, when it can’t be drawn', async () => {
    const reported = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(null);
    vi.spyOn(sentCards, 'sentCard').mockImplementation(() => { throw new Error('no card'); });
    expect(await card()).toBeNull();
    expect(reported).toHaveBeenCalledExactlyOnceWith(expect.any(Error), { component: 'parcel-links', operation: 'sent-card' });
    from();
    found.mockResolvedValue({ link: { id: LINK }, package: null } as never);
    expect((await generateMetadata({ params: Promise.resolve({ id: LINK }) })).title).toBe('Peek — Universal Parcel Tracker');
  });
});
