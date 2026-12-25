// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import { UpstreamHttpError } from 'universal-parcel-scraper/node';
import { TrackingRouter } from './trackingRouting';
import { UniversalTracker } from 'universal-parcel-scraper/node';
import * as monitoring from './observability';

const number = 'TEST1234';
const stamp = '2026-01-05T12:00:00Z';
const browserReply = () => Response.json({
  url: `https://t.17track.net/en#nums=${number}`, statusCode: 200, tier: 3, html: '<div class="tracking-info"></div>',
  capturedResponses: [{ status: 200, url: 'https://t.17track.net/track/restapi',
    body: JSON.stringify({ meta: { code: 200 }, shipments: [{ number, code: 200, shipment: {
      tracking: { providers: [{ events: [{ time_utc: stamp, description: 'In transit', stage: 'InTransit' }] }] },
    } }] }),
  }],
});

afterEach(() => vi.restoreAllMocks());

it.each(['direct', 'universal'])('reaches a real fallback after a slow %s failure leaves fractional milliseconds', async (slow) => {
  // Real Node AbortSignal.timeout rejects fractional milliseconds; jsdom's
  // implementation and a mocked universal adapter can both hide this bug.
  let elapsed = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => elapsed);
  vi.spyOn(monitoring, 'reportRoutingEvent').mockImplementation(() => undefined);
  // Ship24 fails first, then 17TRACK's page answers.
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => browserReply());
  const browserLookup = vi.fn(async () => {
    if (slow === 'universal') elapsed += 50_000.5;
    throw new Error('Ship24 timeout');
  });
  const tracker = new UniversalTracker({ trawlUrl: 'http://browser.test', fetcher, browserLookup });
  const router = new TrackingRouter({
    direct: async () => { elapsed = 46_366.731; throw new UpstreamHttpError('DHL eCommerce', 428); },
    universal: (source, trackingNumber, timeoutMs, postcode, timezone, carrier) =>
      tracker.fetchSource(source, trackingNumber, timeoutMs, postcode, timezone, undefined, null, carrier),
    health: {
      acquireTrackingProvider: async () => ({ token: 'test-lease', retry_at: stamp }),
      finishTrackingProvider: async () => {},
    },
    providers: 'Ship24,17TRACK',
  });
  const result = await router.fetch({ carrier: slow === 'direct' ? 'dhl-ecommerce' : 'unknown', tracking_number: number }, false);
  expect(result.result.tracking_provider).toBe('17TRACK');
  expect(browserLookup).toHaveBeenCalledOnce();
  const sent = JSON.parse(String(fetcher.mock.calls.at(-1)![1]?.body));
  expect(Number.isInteger(sent.maxTimeout)).toBe(true);
  expect(sent.maxTimeout).toBeLessThanOrEqual(30_000);
});

it('keeps the budget of a later provider when the one before it takes its own to the end', async () => {
  let elapsed = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => elapsed);
  vi.spyOn(monitoring, 'reportRoutingEvent').mockImplementation(() => undefined);
  const universal = vi.fn(async (_source: string, _number: string, budgetMs: number) => {
    elapsed += budgetMs + 5_000;
    throw new Error('provider timed out');
  });
  const router = new TrackingRouter({
    direct: vi.fn(), universal,
    health: {
      acquireTrackingProvider: async () => ({ token: 'lease', retry_at: stamp }),
      finishTrackingProvider: async () => {},
    },
    providers: 'Ship24,17TRACK',
  });
  await expect(router.fetch({ carrier: 'unknown', tracking_number: number }, false)).rejects.toMatchObject({ attempted: 2 });
  expect(universal.mock.calls.map(([source, , budget]) => [source, budget])).toEqual([
    ['Ship24', 30_000], ['17TRACK', 30_000],
  ]);
  expect(elapsed).toBe(70_000);
});
