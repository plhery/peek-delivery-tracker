import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import contractFixture from '../../contracts/fixtures/delivery-api.json';
import { ApiAuthenticationError } from '../lib/apiClient';
import { CHECK_QUEUED_MS } from '../lib/parcelCheckTimes';
import { RateLimiter } from '../server/rateLimit';
import { ParcelAlreadyExistsError, RefreshTimeoutError } from '../types';
import { API_CACHE_KEY, browserStorage, clearApiCache, createApiRepo, SERVER_UPDATE_MESSAGE, toEvent } from './apiRepo';

const packageRow = contractFixture.packageList.packages[0];

function response(body: unknown, ok = true, status = 200, headers = new Headers()) {
  return { ok, status, headers, json: vi.fn().mockResolvedValue(body), clone() { return this; } };
}

describe('createApiRepo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('treats a denied browser storage getter as unavailable', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Denied', 'SecurityError');
      },
    });
    try {
      expect(browserStorage()).toBeNull();
    } finally {
      if (descriptor) Object.defineProperty(window, 'localStorage', descriptor);
    }
  });

  it('maps when a parcel’s news arrived and when it was last opened, and leaves both out where the server names none', async () => {
    const fetch = vi.fn().mockResolvedValue(response({ packages: [
      { ...packageRow, news_at: '2026-11-15T10:00:00+00:00', seen_at: '2026-11-15T09:00:00+00:00' },
      { ...packageRow, id: '7d1f0f0e-2a55-4d3c-9d55-0c1f3c1b2a01', news_at: undefined, seen_at: undefined },
    ] }));
    vi.stubGlobal('fetch', fetch);

    const [marked, plain] = await createApiRepo().list();

    expect(marked).toMatchObject({ newsAt: '2026-11-15T10:00:00+00:00', seenAt: '2026-11-15T09:00:00+00:00' });
    expect(plain.newsAt).toBeUndefined();
    expect(plain.seenAt).toBeUndefined();
  });

  it('marks a parcel as seen on the server, and in the list it saved', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(response({ packages: [{ ...packageRow, news_at: '2026-11-15T10:00:00+00:00', seen_at: '2026-11-15T09:00:00+00:00' }] }))
      .mockResolvedValueOnce(response({ seen_at: '2026-11-15T10:30:00+00:00' }));
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();
    try {
      await repo.list();

      await expect(repo.markSeen!(packageRow.id)).resolves.toBe('2026-11-15T10:30:00+00:00');

      expect(fetch).toHaveBeenLastCalledWith(`/api/packages/${packageRow.id}/seen`, expect.objectContaining({ method: 'POST' }));
      expect(fetch.mock.calls[1][1]?.body).toBeUndefined();
      // As of the news the page showed, when it showed one.
      fetch.mockResolvedValueOnce(response({ seen_at: '2026-11-15T10:00:00.999+00:00' }));
      await repo.markSeen!(packageRow.id, '2026-11-15T10:00:00+00:00');
      expect(JSON.parse(String(fetch.mock.calls[2][1]?.body))).toEqual({ news_at: '2026-11-15T10:00:00+00:00' });
      fetch.mockResolvedValueOnce(response({ seen_at: '2026-11-15T10:30:00+00:00' }));
      await repo.markSeen!(packageRow.id);
      // The page opened again starts without the mark.
      expect(repo.cachedList!()?.[0]).toMatchObject({ newsAt: '2026-11-15T10:00:00+00:00', seenAt: '2026-11-15T10:30:00+00:00' });
    } finally {
      window.localStorage.removeItem(API_CACHE_KEY);
    }
  });

  it('lets a read of the list already on its way land when a parcel is marked as seen', async () => {
    let answer: (value: unknown) => void = () => undefined;
    vi.stubGlobal('fetch', vi.fn((path: string) => path.endsWith('/seen')
      ? Promise.resolve(response({ seen_at: '2026-11-15T10:30:00+00:00' }))
      : new Promise((resolve) => { answer = resolve; })));
    const repo = createApiRepo(undefined, undefined, null);
    const reading = repo.list();
    await Promise.resolve();
    await repo.markSeen!(packageRow.id);
    answer(response({ packages: [packageRow] }));
    await expect(reading).resolves.toHaveLength(1);
  });

  it('loads and maps the account package collection', async () => {
    const fetch = vi.fn().mockResolvedValue(response({ packages: [{ ...packageRow, carrier_data: { ...packageRow.carrier_data, sender_name: 'Example sender', pickup_point: ' Shop ', receiver_name: ' Alex ', receiver_address: '1 Sample Street\n9999 Sampletown ', signed_by: ' N. Example', weight_kg: 1.25, dimensions_text: '20 × 30 × 10 cm', expected_delivery_from: '2026-07-15', tracking_provider: 'Ship24', original_carrier: 'gls-de', original_tracking_number: '12345678901' } }] }));
    vi.stubGlobal('fetch', fetch);

    const parcels = await createApiRepo().list();

    expect(fetch).toHaveBeenCalledWith('/api/packages?includeArchived=true', expect.objectContaining({
      cache: 'no-store',
      redirect: 'manual',
    }));
    const requestHeaders = new Headers(fetch.mock.calls[0][1]?.headers);
    expect(requestHeaders.get('X-Requested-With')).toBe('XMLHttpRequest');
    // The server suggests the phone digits only to the clients that can ask for them.
    expect(requestHeaders.get('X-Peek-Inputs')).toBe('phoneDigits, carrierQuestion');
    expect(parcels[0]).toMatchObject({
      trackingNumber: '993412345699999980',
      label: 'Coffee beans',
      senderName: 'Example sender',
      pickupPoint: 'Shop', receiverName: 'Alex', receiverAddress: '1 Sample Street\n9999 Sampletown', signedBy: 'N. Example',
      weightKg: 1.25, dimensionsText: '20 × 30 × 10 cm', expectedDeliveryFrom: '2026-07-15',
      trackingProvider: 'Ship24',
      originalCarrier: 'gls-de',
      originalTrackingNumber: '12345678901',
      carrier: 'swiss-post',
      expectedDelivery: '2026-07-16',
      lastStatusText: 'Sorted',
      syncStatus: 'ok',
      notificationsMuted: false,
      trackingSource: 'swiss-post',
      swissPostReady: true,
      destinationCountry: 'CH',
    });
    expect(parcels[0].events[0]).toMatchObject({
      parcelId: packageRow.id,
      stage: 'in_transit',
      location: 'Härkingen',
      place: { latitude: 47.305, longitude: 7.821, precision: 'city', country: 'CH', name: 'Härkingen' },
    });
    expect(JSON.parse(window.localStorage.getItem(API_CACHE_KEY) ?? 'null')).toHaveLength(1);
    expect(createApiRepo().cachedList?.()?.[0].id).toBe(packageRow.id);
    expect(createApiRepo().cachedList?.()?.[0].senderName).toBe('Example sender');
  });

  it('keeps the steps a carrier wrote in advance apart from its scans and its planned steps', async () => {
    const written = { description: 'Delivered', stage: 'delivered', location: null, occurred_at: '2026-07-14T07:00:00.000Z', place: null,
      template: { id: 'delivered', language: 'en' } };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ packages: [{ ...packageRow, written_ahead_by: 'gzyl', written_ahead_events: [written] }] })));
    const [parcel] = await createApiRepo().list();
    expect(parcel).toMatchObject({ writtenAheadBy: 'gzyl',
      writtenAheadEvents: [{ description: 'Delivered', stage: 'delivered', occurredAt: '2026-07-14T07:00:00.000Z', template: written.template }] });
    expect(parcel).not.toHaveProperty('plannedEvents');
    expect(parcel.events.map((event) => event.description)).not.toContain('Delivered');
  });

  it('shows a carrier picked by hand that refuses the number as the parcel’s, and names the one with its news', async () => {
    const served = (carrier: string) => ({ ...packageRow, carrier, carrier_data: { ...packageRow.carrier_data, active_tracking_carrier: 'aliexpress',
      routing: { served_elsewhere: { picked: 'inpost', carrier: 'aliexpress' } } } });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ packages: [served('inpost'), served('dpd')] })));
    const [picked, moved] = await createApiRepo().list();
    expect(picked).toMatchObject({ carrier: 'inpost', servedElsewhere: 'aliexpress' });
    expect(picked.trackingSource).toBeUndefined();
    // Picked again since: the carrier the next check asks tracks it until then.
    expect(moved).toMatchObject({ carrier: 'dpd', trackingSource: 'aliexpress' });
    expect(moved.servedElsewhere).toBeUndefined();
  });

  it('names the postcode a provider asked for one with while it is still the parcel’s', async () => {
    const asked = (postcode: string | null, refused?: string) => ({ ...packageRow, dpd_postcode: postcode, carrier_data: { ...packageRow.carrier_data,
      routing: { provider_input_needed: { provider: 'Ordertracker', field: 'dpdPostcode', ...(refused ? { refused_postcode: refused } : {}) } } } });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ packages: [asked('1234 AB', '1234 AB'), asked('1234 AC', '1234 AB'), asked(null)] })));
    const parcels = await createApiRepo().list();
    expect(parcels.map((parcel) => parcel.providerInputNeeded)).toEqual([
      { provider: 'Ordertracker', field: 'dpdPostcode', refusedPostcode: '1234 AB' },
      // Changed since: the next check answers.
      { provider: 'Ordertracker', field: 'dpdPostcode' },
      { provider: 'Ordertracker', field: 'dpdPostcode' },
    ]);
  });

  it('says that the parcel’s own carrier refused its phone digits, until others are saved', async () => {
    const row = (carrier: string, more: object = {}) => ({ ...packageRow, carrier, phone_digits: '0123', carrier_data: { ...packageRow.carrier_data,
      routing: { phone_digits_refused: { carrier: 'j-and-t-cn' } } }, ...more });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ packages: [row('j-and-t-cn', { last_synced_at: '2026-07-14T07:00:00Z' }),
      // Changed since: the next check answers.
      row('j-and-t-cn', { last_synced_at: null, phone_digits: '4567' }), row('j-and-t-mx', { last_synced_at: '2026-07-14T07:00:00Z' })] })));
    const parcels = await createApiRepo().list();
    expect(parcels.map((parcel) => parcel.phoneDigitsRefused)).toEqual([true, undefined, undefined]);
  });

  it('returns the merged parcel after refreshing its former id', async () => {
    const originalId = '10000000-0000-0000-0000-000000000099';
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(response({ queued: true, pending: 1, jobIds: [] }))
      .mockResolvedValueOnce(response({ packages: [{ ...packageRow, label: 'GLS / Post', carrier_data: {
        ...packageRow.carrier_data, original_package_id: originalId,
      } }] })));
    await expect(createApiRepo().refreshParcel!(originalId)).resolves.toMatchObject({
      id: packageRow.id, originalParcelId: originalId, label: 'GLS / Post',
    });
  });

  it('returns the same collection while polls find nothing new', async () => {
    const fetch = vi.fn().mockImplementation(async (_path: string, init?: RequestInit) => (
      init?.method === 'PATCH' ? response(packageRow) : response({ packages: [packageRow] })));
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();

    const saved = await repo.list();
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    await expect(repo.list()).resolves.toBe(saved);
    expect(setItem).not.toHaveBeenCalled();

    await repo.rename(packageRow.id, 'Coffee beans');
    await expect(repo.list()).resolves.not.toBe(saved);

    const reopened = createApiRepo();
    const cached = reopened.cachedList?.();
    await expect(reopened.list()).resolves.toBe(cached);
  });

  it('says which list it holds, and shows it again when the server answers that nothing changed', async () => {
    vi.setSystemTime(new Date('2026-11-15T10:00:00Z'));
    const tagged = (body: unknown, tag: string) => response(body, true, 200, new Headers({ ETag: tag }));
    const unchanged = () => ({ ...response(null, false, 304), json: vi.fn().mockRejectedValue(new SyntaxError('Unexpected end of JSON input')) });
    const checking = [{ packageId: packageRow.id, jobId: 'job-1' }];
    const listed: unknown[] = [tagged({ packages: [packageRow], checking }, 'W/"first"'), unchanged(), tagged({ packages: [{ ...packageRow, label: 'Coat' }] }, 'W/"second"'), unchanged()];
    const fetch = vi.fn<(path: string, init?: RequestInit) => Promise<unknown>>((path) => Promise.resolve(path.startsWith('/api/packages') ? listed.shift() : response({ jobs: [] })));
    vi.stubGlobal('fetch', fetch);
    const sent = () => fetch.mock.calls.filter(([path]) => path.startsWith('/api/packages')).map(([, init]) => new Headers(init?.headers).get('If-None-Match'));
    const followed = () => fetch.mock.calls.filter(([path]) => path.startsWith('/api/sync/jobs')).length;
    const repo = createApiRepo();
    try {
      const first = await repo.list();
      await vi.advanceTimersByTimeAsync(2_000);
      expect(followed()).toBe(1);
      vi.setSystemTime(new Date('2026-11-15T10:01:00Z'));

      await expect(repo.list()).resolves.toBe(first);

      // The list is as fresh as this read, and the checks it names are followed again, as when it is sent whole.
      expect(repo.cachedAt!()).toBe('2026-11-15T10:01:00.000Z');
      await vi.advanceTimersByTimeAsync(2_000);
      expect(followed()).toBe(2);
      const third = await repo.list();
      expect(third.map(({ label }) => label)).toEqual(['Coat']);
      await expect(repo.list()).resolves.toBe(third);
      expect(sent()).toEqual([null, 'W/"first"', 'W/"first"', 'W/"second"']);
    } finally {
      window.localStorage.removeItem(API_CACHE_KEY);
      window.localStorage.removeItem(`${API_CACHE_KEY}.at`);
    }
  });

  it('archived then restored: a late read of the time between does not come back with an unchanged list', async () => {
    const waiting: { tag: string | null; answer: (value: unknown) => void }[] = [];
    vi.stubGlobal('fetch', vi.fn((path: string, init?: RequestInit) => path.startsWith('/api/packages?')
      ? new Promise((answer) => waiting.push({ tag: new Headers(init?.headers).get('If-None-Match'), answer }))
      : Promise.resolve(response(path.endsWith('/restore') ? packageRow : { ok: true }))));
    const tagged = (body: unknown, tag: string) => response(body, true, 200, new Headers({ ETag: tag }));
    const repo = createApiRepo();
    try {
      const first = repo.list();
      await vi.advanceTimersByTimeAsync(0);
      waiting[0].answer(tagged({ packages: [packageRow] }, 'W/"in"'));
      expect((await first)[0].archivedAt).toBeUndefined();

      await repo.remove(packageRow.id);
      const between = expect(repo.list()).rejects.toMatchObject({ name: 'AbortError' });
      await vi.advanceTimersByTimeAsync(0);
      await repo.restore!(packageRow.id);
      const last = repo.list();
      await vi.advanceTimersByTimeAsync(0);
      expect(waiting.map(({ tag }) => tag)).toEqual([null, 'W/"in"', 'W/"in"']);

      waiting[1].answer(tagged({ packages: [{ ...packageRow, archived_at: '2026-11-15T10:00:00+00:00' }] }, 'W/"archived"'));
      await between;
      waiting[2].answer(response(null, false, 304));
      expect((await last)[0].archivedAt).toBeUndefined();
    } finally {
      window.localStorage.removeItem(API_CACHE_KEY);
      window.localStorage.removeItem(`${API_CACHE_KEY}.at`);
    }
  });

  it('refreshes at once when a push reports new server state', async () => {
    const worker = new EventTarget();
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: worker });
    try {
      let finish!: () => void;
      const onChange = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
      const stop = createApiRepo().subscribe!(onChange);

      worker.dispatchEvent(new MessageEvent('message', { data: { type: 'other' } }));
      expect(onChange).not.toHaveBeenCalled();
      worker.dispatchEvent(new MessageEvent('message', { data: { type: SERVER_UPDATE_MESSAGE } }));
      expect(onChange).toHaveBeenCalledTimes(1);

      // A push during a running request, which may predate it, asks once more.
      worker.dispatchEvent(new MessageEvent('message', { data: { type: SERVER_UPDATE_MESSAGE } }));
      worker.dispatchEvent(new MessageEvent('message', { data: { type: SERVER_UPDATE_MESSAGE } }));
      finish();
      await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(2));
      finish();
      await Promise.resolve();
      expect(onChange).toHaveBeenCalledTimes(2);

      stop();
      worker.dispatchEvent(new MessageEvent('message', { data: { type: SERVER_UPDATE_MESSAGE } }));
      expect(onChange).toHaveBeenCalledTimes(2);
    } finally {
      delete (navigator as { serviceWorker?: unknown }).serviceWorker;
    }
  });

  it('reads the server down for maintenance, keeps the saved list and when it was read, and leaves an offline device offline', async () => {
    window.localStorage.clear();
    vi.setSystemTime(new Date('2026-11-17T09:00:00Z'));
    const fetch = vi.fn().mockResolvedValue(response({ packages: [packageRow] }));
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();
    const saved = await repo.list();
    expect(repo.cachedAt?.()).toBe('2026-11-17T09:00:00.000Z');
    // A poll that finds nothing new still says the list is up to date.
    vi.setSystemTime(new Date('2026-11-17T09:05:00Z'));
    await repo.list();
    expect(repo.cachedAt?.()).toBe('2026-11-17T09:05:00.000Z');

    // Cloudflare's page while the host reboots, the database's 502, the edge's own answer, then none.
    // A 404 the app did not write, such as a route a deploy removed, is an error, not the server down.
    fetch.mockResolvedValueOnce({ ok: false, status: 530, headers: new Headers({ 'Content-Type': 'text/html' }), json: vi.fn().mockRejectedValue(new SyntaxError('Not JSON')) });
    await expect(repo.list()).rejects.toMatchObject({ name: 'ServerDownError', maintenance: null, unanswered: false });
    fetch.mockResolvedValueOnce({ ok: false, status: 404, headers: new Headers({ 'Content-Type': 'text/plain' }), json: vi.fn().mockRejectedValue(new SyntaxError('Not JSON')) });
    await expect(repo.list()).rejects.toMatchObject({ name: 'Error', status: 404, message: 'Delivery service failed (404)' });
    fetch.mockResolvedValueOnce(response({ error: 'The delivery database is temporarily unavailable' }, false, 502));
    await expect(repo.list()).rejects.toMatchObject({ name: 'ServerDownError', maintenance: null });
    fetch.mockResolvedValueOnce(response({
      error: 'Peek is down for maintenance', maintenance: { planned: true, mode: 'soft', since: null, backAround: '2026-11-17T09:30:00Z' },
    }, false, 503, new Headers({ 'Retry-After': '120' })));
    await expect(repo.list()).rejects.toMatchObject({ name: 'ServerDownError', retryAfterMs: 120_000, maintenance: { planned: true, backAround: '2026-11-17T09:30:00Z' } });
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(repo.list()).rejects.toMatchObject({ name: 'ServerDownError', unanswered: true });

    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(repo.list()).rejects.toBeInstanceOf(TypeError);
    online.mockRestore();

    const reopened = createApiRepo();
    expect(reopened.cachedList?.()).toEqual(saved);
    expect(reopened.cachedAt?.()).toBe('2026-11-17T09:05:00.000Z');
    clearApiCache(window.localStorage, 'user-1');
    expect(createApiRepo().cachedAt?.()).toBeNull();
  });

  it('keeps the sign-in when the sign-in server is down too: no new token is the server down, not a lapsed session', async () => {
    const fetch = vi.fn().mockResolvedValue(response({ error: 'Authentication is required' }, false, 401));
    vi.stubGlobal('fetch', fetch);
    const onAuthenticationFailure = vi.fn().mockResolvedValue(undefined);
    const getAccessToken = vi.fn(async (refresh?: boolean) => {
      if (refresh) throw Object.assign(new Error('Bad gateway'), { name: 'AuthRetryableFetchError', status: 530 });
      return 'synthetic-token';
    });
    const repo = createApiRepo(30_000, 1_000, window.localStorage, { userId: 'user-1', getAccessToken, onAuthenticationFailure });

    await expect(repo.list()).rejects.toMatchObject({ name: 'ServerDownError', unanswered: false });
    expect(getAccessToken).toHaveBeenCalledWith(true);
    expect(onAuthenticationFailure).not.toHaveBeenCalled();
  });

  it('ignores a corrupted offline snapshot', () => {
    window.localStorage.setItem(API_CACHE_KEY, '[{"id":"incomplete"}]');
    expect(createApiRepo().cachedList?.()).toBeNull();
  });

  it('clears only the signed-out account and the legacy shared cache', () => {
    window.localStorage.setItem(API_CACHE_KEY, 'legacy');
    window.localStorage.setItem(`${API_CACHE_KEY}.user-1`, 'first');
    window.localStorage.setItem(`${API_CACHE_KEY}.user-2`, 'second');

    clearApiCache(window.localStorage, 'user-1');

    expect(window.localStorage.getItem(API_CACHE_KEY)).toBeNull();
    expect(window.localStorage.getItem(`${API_CACHE_KEY}.user-1`)).toBeNull();
    expect(window.localStorage.getItem(`${API_CACHE_KEY}.user-2`)).toBe('second');
  });

  it('adds a parcel as from the country picked for it, else the browser clock\'s', async () => {
    // Fake timers replace the clock's Intl.DateTimeFormat.
    vi.useRealTimers();
    const fetch = vi.fn().mockImplementation(async () => response({ package: packageRow, jobIds: [] }));
    vi.stubGlobal('fetch', fetch);
    const clock = vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions')
      .mockReturnValue({ ...new Intl.DateTimeFormat().resolvedOptions(), timeZone: 'Europe/Paris' });
    try {
      await createApiRepo().add({ trackingNumber: '993412345699999980', label: '' });
      await createApiRepo().add({ trackingNumber: '993412345699999980', label: '', lookupCountry: 'CH' });
    } finally {
      clock.mockRestore();
    }
    expect(fetch.mock.calls.map(([, init]) => JSON.parse(String(init.body)).lookupCountryHint)).toEqual(['FR', 'CH']);
  });

  it('normalises additions and keeps explicit carrier choices', async () => {
    const fetch = vi.fn().mockResolvedValue(response({ package: packageRow, jobIds: [] }));
    vi.stubGlobal('fetch', fetch);

    await createApiRepo().add({
      trackingNumber: '99.34.123456.99999980',
      label: 'Coffee beans',
    });
    expect(fetch).toHaveBeenCalledWith('/api/packages', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        trackingNumber: '993412345699999980',
        label: 'Coffee beans',
        carrier: 'swiss-post',
        carrierFrom: 'format',
      }),
      cache: 'no-store',
      redirect: 'manual',
    }));
    const requestHeaders = new Headers(fetch.mock.calls[0][1]?.headers);
    expect(requestHeaders.get('Content-Type')).toBe('application/json');
    expect(requestHeaders.get('X-Requested-With')).toBe('XMLHttpRequest');

    await createApiRepo().add({
      trackingNumber: '44.99.999999.99999980',
      label: 'Quickpac parcel',
    });
    expect(fetch).toHaveBeenLastCalledWith('/api/packages', expect.objectContaining({
      body: JSON.stringify({
        trackingNumber: '449999999999999980',
        label: 'Quickpac parcel',
        carrier: 'quickpac',
        carrierFrom: 'format',
      }),
    }));

    await createApiRepo().add({ trackingNumber: '24-61-7035', label: '', carrier: 'tiui' });
    expect(fetch).toHaveBeenLastCalledWith('/api/packages', expect.objectContaining({
      body: JSON.stringify({ trackingNumber: '24-61-7035', label: '', carrier: 'tiui' }),
    }));
    // Add says who named a carrier it gives; a number with no carrier is named by nobody.
    await createApiRepo().add({ trackingNumber: '24-61-7035', label: '', carrier: 'tiui', carrierFrom: 'reader' });
    expect(JSON.parse(String(fetch.mock.lastCall![1].body)).carrierFrom).toBe('reader');
    await createApiRepo().add({ trackingNumber: 'TESTPARCEL983456', label: '' });
    expect(JSON.parse(String(fetch.mock.lastCall![1].body))).toMatchObject({ carrier: 'unknown', carrierFrom: 'none' });

    await createApiRepo().add({
      trackingNumber: 'ambiguous-123',
      label: '',
      carrier: 'planzer',
    });
    expect(fetch).toHaveBeenLastCalledWith('/api/packages', expect.objectContaining({
      body: JSON.stringify({
        trackingNumber: 'AMBIGUOUS123',
        label: '',
        carrier: 'planzer',
      }),
    }));

    const trackingUrl =
      'https://trackandtrace.planzergroup.com/shared/sendungen/999.90.99999987?accessKey=abcdefghijklmnopqrstuvwxyzABCDEFGH';
    await createApiRepo().add({
      trackingNumber: '999.90.99999987',
      label: 'Plants',
      carrier: 'planzer',
      trackingUrl,
    });
    expect(fetch).toHaveBeenLastCalledWith('/api/packages', expect.objectContaining({
      body: JSON.stringify({
        trackingNumber: '9999099999987',
        label: 'Plants',
        carrier: 'planzer',
        trackingUrl,
      }),
    }));

    const deliveryAddress = { postcode: '10115', houseNumber: '12a' };
    await createApiRepo().add({ trackingNumber: '9000000001', label: '', carrier: 'trans-o-flex', deliveryAddress });
    expect(fetch).toHaveBeenLastCalledWith('/api/packages', expect.objectContaining({
      body: JSON.stringify({ trackingNumber: '9000000001', label: '', carrier: 'trans-o-flex', deliveryAddress }),
    }));

    await createApiRepo().add({
      trackingNumber: '06080000000002',
      label: 'DPD parcel',
      carrier: 'dpd',
      dpdPostcode: '8000',
    });
    expect(fetch).toHaveBeenLastCalledWith('/api/packages', expect.objectContaining({
      body: JSON.stringify({
        trackingNumber: '06080000000002',
        label: 'DPD parcel',
        carrier: 'dpd',
        dpdPostcode: '8000',
      }),
    }));

    // A postcode from abroad goes with its country; a country without a postcode goes nowhere.
    await createApiRepo().add({
      trackingNumber: '3SABCD1234567',
      label: '',
      carrier: 'spring-gds',
      dpdPostcode: '1000',
      dpdPostcodeCountry: 'BE',
    });
    expect(fetch).toHaveBeenLastCalledWith('/api/packages', expect.objectContaining({
      body: JSON.stringify({
        trackingNumber: '3SABCD1234567',
        label: '',
        carrier: 'spring-gds',
        dpdPostcode: '1000',
        dpdPostcodeCountry: 'BE',
      }),
    }));
    await createApiRepo().add({
      trackingNumber: '3SABCD1234567',
      label: '',
      carrier: 'spring-gds',
      dpdPostcodeCountry: 'BE',
    });
    expect(fetch).toHaveBeenLastCalledWith('/api/packages', expect.objectContaining({
      body: JSON.stringify({ trackingNumber: '3SABCD1234567', label: '', carrier: 'spring-gds' }),
    }));
  });

  it('archives, restores, and queues syncs through the same-origin API', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ ok: true }))
      .mockResolvedValueOnce(response({ queued: true, pending: 1, jobIds: [] }, true, 202))
      .mockResolvedValueOnce(response({ packages: [packageRow] }))
      .mockResolvedValueOnce(response({ queued: true, pending: 1, jobIds: [] }, true, 202))
      .mockResolvedValueOnce(response({ packages: [packageRow] }))
      .mockResolvedValueOnce(response(packageRow));
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();

    await repo.remove(packageRow.id);
    expect(fetch).toHaveBeenNthCalledWith(
      1,
      `/api/packages/${packageRow.id}`,
      expect.objectContaining({ method: 'DELETE', cache: 'no-store', redirect: 'manual' }),
    );

    const parcels = await repo.refresh();
    expect(fetch).toHaveBeenNthCalledWith(2, '/api/sync', {
      signal: expect.any(AbortSignal),
      method: 'POST',
      cache: 'no-store',
      headers: expect.any(Headers),
      redirect: 'manual',
    });
    expect(parcels).toHaveLength(1);

    const parcel = await repo.refreshParcel!(packageRow.id);
    expect(fetch).toHaveBeenNthCalledWith(
      4,
      `/api/packages/${packageRow.id}/sync`,
      expect.objectContaining({ method: 'POST', cache: 'no-store', redirect: 'manual' }),
    );
    expect(parcel.id).toBe(packageRow.id);

    const restored = await repo.restore!(packageRow.id);
    expect(fetch).toHaveBeenNthCalledWith(
      6,
      `/api/packages/${packageRow.id}/restore`,
      expect.objectContaining({ method: 'POST', cache: 'no-store', redirect: 'manual' }),
    );
    expect(restored.archivedAt).toBeUndefined();
  });

  it('renames a parcel through the same-origin API', async () => {
    const renamedRow = { ...packageRow, label: 'Espresso beans' };
    const fetch = vi.fn().mockResolvedValue(response(renamedRow));
    vi.stubGlobal('fetch', fetch);

    const parcel = await createApiRepo().rename(packageRow.id, ' Espresso beans ');

    expect(parcel.label).toBe('Espresso beans');
    expect(fetch).toHaveBeenCalledWith(
      `/api/packages/${packageRow.id}`,
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ label: 'Espresso beans' }),
        cache: 'no-store',
        redirect: 'manual',
      }),
    );
  });

  it('changes a parcel carrier and starts monitoring its fresh tracking job', async () => {
    const changedRow = {
      ...packageRow,
      carrier: 'ups' as const,
      current_stage: 'pending' as const,
      expected_delivery: null,
      last_status_text: null,
      last_synced_at: null,
      sync_status: 'pending' as const,
      tracking_events: [],
    };
    const fetch = vi.fn().mockResolvedValue(response({
      package: changedRow,
      jobIds: [],
    }));
    vi.stubGlobal('fetch', fetch);

    const parcel = await createApiRepo().changeCarrier!(packageRow.id, { carrier: 'ups' });

    expect(parcel).toMatchObject({ carrier: 'ups', syncStatus: 'pending', events: [] });
    expect(fetch).toHaveBeenCalledWith(
      `/api/packages/${packageRow.id}/carrier`,
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ carrier: 'ups' }),
        cache: 'no-store',
        redirect: 'manual',
      }),
    );
  });

  it('preserves the existing parcel id on duplicate creation errors', async () => {
    const fetch = vi.fn().mockResolvedValue(response({
      error: 'This tracking number is already in your delivery box',
      packageId: packageRow.id,
    }, false, 409));
    vi.stubGlobal('fetch', fetch);

    const error = await createApiRepo().add({
      trackingNumber: packageRow.tracking_number,
      label: '',
    }).catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ParcelAlreadyExistsError);
    expect(error).toMatchObject({ parcelId: packageRow.id });
  });

  it('adds the number of an order that is gone as any other', async () => {
    const already = { error: 'This tracking number is already in your delivery box', packageId: packageRow.id };
    const fetch = vi.fn()
      .mockResolvedValueOnce(response({ error: 'Order not found' }, false, 404))
      .mockResolvedValueOnce(response(already, false, 409));
    vi.stubGlobal('fetch', fetch);

    // The order had taken the number, but the answer was lost on the way.
    const error = await createApiRepo().add({
      trackingNumber: packageRow.tracking_number, label: 'Desk lamp', orderId: 'order-1',
    }).catch((reason: unknown) => reason);

    expect(error).toMatchObject({ parcelId: packageRow.id });
    expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/api/orders/order-1/number', '/api/packages']);
    expect(fetch.mock.calls[1]?.[1]?.body).toBe(fetch.mock.calls[0]?.[1]?.body);
  });

  it.each([['through its guarded endpoint', { ok: true }, 200], ['that another device has deleted already', { error: 'Package not found' }, 404]])('permanently deletes a parcel %s', async (_, body, status) => {
    const fetch = vi.fn().mockResolvedValue(response(body, status === 200, status));
    vi.stubGlobal('fetch', fetch);
    window.localStorage.setItem(API_CACHE_KEY, JSON.stringify([{
      id: packageRow.id,
      trackingNumber: packageRow.tracking_number,
      label: packageRow.label,
      carrier: packageRow.carrier,
      createdAt: packageRow.created_at,
      syncStatus: packageRow.sync_status,
      events: [],
    }]));

    await createApiRepo().deletePermanently!(packageRow.id);

    expect(fetch).toHaveBeenCalledWith(
      `/api/packages/${packageRow.id}/permanent`,
      expect.objectContaining({ method: 'DELETE', cache: 'no-store', redirect: 'manual' }),
    );
    expect(JSON.parse(window.localStorage.getItem(API_CACHE_KEY) ?? 'null')).toEqual([]);
  });

  it('keeps a parcel the server could not delete', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ error: 'Broken' }, false, 500)));
    await expect(createApiRepo().deletePermanently!(packageRow.id)).rejects.toMatchObject({ status: 500 });
  });

  it('mutes parcel notifications through the owner-scoped API', async () => {
    const mutedRow = { ...packageRow, notifications_muted: true };
    const fetch = vi.fn().mockResolvedValue(response(mutedRow));
    vi.stubGlobal('fetch', fetch);

    const parcel = await createApiRepo().setNotificationsMuted!(packageRow.id, true);

    expect(parcel.notificationsMuted).toBe(true);
    expect(fetch).toHaveBeenCalledWith(
      `/api/packages/${packageRow.id}/notifications`,
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ muted: true }),
      }),
    );
  });

  it('mutes the delivery email of one parcel with a request that names only the email', async () => {
    const fetch = vi.fn().mockResolvedValue(response({ ...packageRow, email_muted: true }));
    vi.stubGlobal('fetch', fetch);

    const parcel = await createApiRepo().setEmailMuted!(packageRow.id, true);

    expect(parcel).toMatchObject({ emailMuted: true, notificationsMuted: packageRow.notifications_muted });
    expect(fetch).toHaveBeenCalledExactlyOnceWith(
      `/api/packages/${packageRow.id}/notifications`,
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ emailMuted: true }) }),
    );
  });

  it('reads the email mute of an account’s parcels, and none from an answer that says nothing', async () => {
    const fetch = vi.fn().mockResolvedValue(response({ packages: [
      { ...packageRow, id: 'muted', email_muted: true }, { ...packageRow, id: 'open', email_muted: false }, { ...packageRow, id: 'older' },
    ] }));
    vi.stubGlobal('fetch', fetch);

    expect((await createApiRepo().list()).map((parcel) => [parcel.id, parcel.emailMuted]))
      .toEqual([['muted', true], ['open', false], ['older', undefined]]);
  });

  it('surfaces API errors and malformed success responses', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ error: 'The request could not be completed' }, false, 500))
      .mockResolvedValueOnce({ ok: false, status: 400, json: vi.fn().mockRejectedValue(new Error()) })
      .mockResolvedValueOnce(response(null));
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();

    await expect(repo.list()).rejects.toThrow('The request could not be completed');
    await expect(repo.list()).rejects.toThrow('Delivery service failed (400)');
    await expect(repo.list()).rejects.toThrow('empty response');
  });

  it('recognises redirects and expired authentication responses', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce({
        ...response(null, false, 0),
        type: 'opaqueredirect',
        redirected: false,
      })
      .mockResolvedValueOnce({
        ...response(null, false, 401),
        type: 'basic',
        redirected: false,
      });
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();

    await expect(repo.list()).rejects.toBeInstanceOf(ApiAuthenticationError);
    await expect(repo.list()).rejects.toThrow('sign-in expired');
  });

  it('sends the current bearer token, refreshes once, and isolates the cache', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({ error: 'Expired' }, false, 401))
      .mockResolvedValueOnce(response({ packages: [packageRow] }));
    vi.stubGlobal('fetch', fetch);
    const getAccessToken = vi
      .fn()
      .mockResolvedValueOnce('old-token')
      .mockResolvedValueOnce('fresh-token');
    const onAuthenticationFailure = vi.fn();
    const repo = createApiRepo(30_000, 1_000, window.localStorage, {
      userId: 'user-1',
      getAccessToken,
      onAuthenticationFailure,
    });

    await expect(repo.list()).resolves.toHaveLength(1);

    expect(getAccessToken).toHaveBeenNthCalledWith(1, false);
    expect(getAccessToken).toHaveBeenNthCalledWith(2, true);
    const firstHeaders = new Headers(fetch.mock.calls[0][1]?.headers);
    const secondHeaders = new Headers(fetch.mock.calls[1][1]?.headers);
    expect(firstHeaders.get('Authorization')).toBe('Bearer old-token');
    expect(secondHeaders.get('Authorization')).toBe('Bearer fresh-token');
    expect(onAuthenticationFailure).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(`${API_CACHE_KEY}.user-1`)).not.toBeNull();
    expect(window.localStorage.getItem(API_CACHE_KEY)).toBeNull();
  });

  it('polls while visible, refreshes on visibility changes, and unsubscribes', async () => {
    let visibility: DocumentVisibilityState = 'visible';
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
    const onChange = vi.fn();
    const unsubscribe = createApiRepo(1_000).subscribe?.(onChange);

    await vi.advanceTimersByTimeAsync(1_000);
    expect(onChange).toHaveBeenCalledOnce();

    visibility = 'hidden';
    vi.advanceTimersByTime(1_000);
    expect(onChange).toHaveBeenCalledOnce();

    visibility = 'visible';
    document.dispatchEvent(new Event('visibilitychange'));
    await Promise.resolve();
    expect(onChange).toHaveBeenCalledTimes(2);

    // Back on a line, at once too; out of sight, it waits to be looked at.
    window.dispatchEvent(new Event('online'));
    await vi.advanceTimersByTimeAsync(0);
    expect(onChange).toHaveBeenCalledTimes(3);
    visibility = 'hidden';
    window.dispatchEvent(new Event('online'));
    await vi.advanceTimersByTimeAsync(0);
    expect(onChange).toHaveBeenCalledTimes(3);
    visibility = 'visible';

    unsubscribe?.();
    window.dispatchEvent(new Event('online'));
    await vi.advanceTimersByTimeAsync(1_000);
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('reads the list once more when the line comes back while a request it held is still on its way', async () => {
    let fail!: () => void;
    const onChange = vi.fn(async () => undefined).mockImplementationOnce(() => new Promise<undefined>((resolve) => { fail = () => resolve(undefined); }));
    const unsubscribe = createApiRepo(1_000).subscribe?.(onChange);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(onChange).toHaveBeenCalledOnce();
    window.dispatchEvent(new Event('online'));
    await vi.advanceTimersByTimeAsync(0);
    expect(onChange).toHaveBeenCalledOnce();
    fail();
    await vi.advanceTimersByTimeAsync(0);
    expect(onChange).toHaveBeenCalledTimes(2);
    unsubscribe?.();
  });

  it('says when it reads the list out of sight, which does not count as the account\'s apps open', async () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    const fetch = vi.fn().mockResolvedValue(response({ packages: [packageRow] }));
    vi.stubGlobal('fetch', fetch);
    await createApiRepo().list();
    expect(fetch.mock.calls[0][0]).toBe('/api/packages?includeArchived=true&hidden=true');
  });

  it('polls only the lightweight job endpoint before reloading a newly added parcel', async () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    const pendingRow = {
      ...packageRow,
      last_synced_at: null,
      sync_status: 'pending',
      tracking_events: [
        {
          ...packageRow.tracking_events[0],
          stage: 'pending',
          description: 'Tracking added',
        },
      ],
    };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response({
        package: pendingRow,
        jobIds: [contractFixture.job.id],
      }))
      .mockResolvedValueOnce(response({ jobs: [{ ...contractFixture.job, status: 'queued' }] }))
      .mockResolvedValueOnce(response({ jobs: [contractFixture.job] }))
      .mockResolvedValueOnce(response({ packages: [packageRow] }));
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo(30_000, 1_000);
    const onChange = vi.fn(async () => {
      await repo.list();
    });
    const unsubscribe = repo.subscribe?.(onChange);

    await repo.add({ trackingNumber: packageRow.tracking_number, label: 'Coffee' });
    await vi.advanceTimersByTimeAsync(0);
    expect(fetch.mock.calls[1][0]).toBe(`/api/sync/jobs?ids=${contractFixture.job.id}`);
    await vi.advanceTimersByTimeAsync(999);
    expect(onChange).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(onChange).toHaveBeenCalledOnce();
    expect(fetch).toHaveBeenCalledTimes(4);
    expect(fetch.mock.calls[2][0]).toBe(`/api/sync/jobs?ids=${contractFixture.job.id}`);
    expect(fetch.mock.calls[3][0]).toBe('/api/packages?includeArchived=true');

    await vi.advanceTimersByTimeAsync(1_000);
    expect(onChange).toHaveBeenCalledOnce();
    unsubscribe?.();
  });

  it('reads the list once ten seconds into the first check of a parcel without a carrier, for the question about it', async () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    const added = async (carrier: string) => {
      const fetch = vi.fn(async (path: string) => path.startsWith('/api/sync/jobs')
        ? response({ jobs: [{ ...contractFixture.job, status: 'running' }] })
        : response({ package: { ...packageRow, carrier, last_synced_at: null, sync_status: 'pending', tracking_events: [] }, jobIds: [contractFixture.job.id] }));
      vi.stubGlobal('fetch', fetch);
      const repo = createApiRepo(30_000, 1_000);
      const onChange = vi.fn();
      const unsubscribe = repo.subscribe?.(onChange);
      await repo.add({ trackingNumber: packageRow.tracking_number, label: 'Coffee' });
      await vi.advanceTimersByTimeAsync(10_000);
      expect(onChange).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1_000);
      const reads = onChange.mock.calls.length;
      await vi.advanceTimersByTimeAsync(10_000);
      expect(onChange).toHaveBeenCalledTimes(reads);
      unsubscribe?.();
      return reads;
    };
    expect(await added('unknown')).toBe(1);
    expect(await added('dhl')).toBe(0);
  });

  it('follows five slow jobs past the refresh\'s wait without exhausting the real read-rate budget', async () => {
    const start = Date.now();
    const limiter = new RateLimiter(4_096, () => Date.now() / 1_000);
    const ids = Array.from({ length: 5 }, (_, index) => `job-${index}`);
    let reads = 0;
    const fetch = vi.fn(async (path: string) => {
      if (path === '/api/sync') return response({ jobIds: ids });
      if (path.startsWith('/api/sync/jobs?')) {
        reads += 1;
        expect(limiter.retryAfter('reads', { limit: 240, window: 60 })).toBe(0);
        return response({ jobs: new URL(path, 'https://delivery.test').searchParams.get('ids')!.split(',').map((id) => ({
          ...contractFixture.job, id,
          status: id === 'job-0' || Date.now() - start >= 70_000 ? 'succeeded' : 'running',
        })) });
      }
      return response({ packages: [packageRow] });
    });
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();
    const unsubscribe = repo.subscribe!(vi.fn());
    const refresh = repo.refresh();
    const settled = expect(refresh).rejects.toBeInstanceOf(RefreshTimeoutError);
    await vi.advanceTimersByTimeAsync(90_000);
    await settled;
    // The follow reads every 2 s until the last ends, beside the refresh's own reads for its first 10 s.
    expect(reads).toBeLessThan(50);
    const late = reads;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(reads).toBe(late);
    unsubscribe();
  });

  it('ends the wait with a timeout error after 10 s while the jobs keep running', async () => {
    const fetch = vi.fn(async (path: string) => path === '/api/sync'
      ? response({ jobIds: [contractFixture.job.id] })
      : response({ jobs: [{ ...contractFixture.job, status: 'running' }] }));
    vi.stubGlobal('fetch', fetch);
    let ended = false;
    const refresh = createApiRepo().refresh().finally(() => { ended = true; });
    const settled = expect(refresh).rejects.toBeInstanceOf(RefreshTimeoutError);
    await vi.advanceTimersByTimeAsync(9_000);
    expect(ended).toBe(false);
    await vi.advanceTimersByTimeAsync(1_000);
    await settled;
  });

  it('reads the list again as each of a refresh\'s checks starts and ends, after the refresh\'s wait too', async () => {
    const start = Date.now();
    const status = () => Date.now() - start < 3_000 ? 'queued' : Date.now() - start < 15_000 ? 'running' : 'succeeded';
    const fetch = vi.fn(async (path: string) => {
      if (path === '/api/sync') return response({ jobIds: [contractFixture.job.id] });
      if (path.startsWith('/api/sync/jobs?')) return response({ jobs: [{ ...contractFixture.job, status: status() }] });
      return response({ packages: [packageRow] });
    });
    vi.stubGlobal('fetch', fetch);
    // No regular poll in the way.
    const repo = createApiRepo(600_000);
    const onChange = vi.fn();
    const unsubscribe = repo.subscribe!(onChange);
    const settled = expect(repo.refresh()).rejects.toBeInstanceOf(RefreshTimeoutError);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(onChange).not.toHaveBeenCalled();
    // Seen running at 4 s: its parcel shows it being checked.
    await vi.advanceTimersByTimeAsync(2_000);
    expect(onChange).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(6_000);
    await settled;
    expect(onChange).toHaveBeenCalledTimes(1);
    // Seen ended at 16 s: its parcel settles.
    await vi.advanceTimersByTimeAsync(6_000);
    expect(onChange).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onChange).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it('ends a refresh whose list another read or a change overtook with the newest list', async () => {
    const answers: ((value: unknown) => void)[] = [];
    const fetch = vi.fn((path: string, init?: RequestInit) => {
      if (path === '/api/sync') return Promise.resolve(response({ jobIds: [] }));
      if (init?.method === 'PATCH') return Promise.resolve(response(packageRow));
      return new Promise((resolve) => { answers.push(resolve); });
    });
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();
    const named = (label: string) => response({ packages: [{ ...packageRow, label }] });
    const refresh = repo.refresh();
    await vi.advanceTimersByTimeAsync(0);
    // The parcel's check ended: the page reads the list again beside the refresh.
    const beside = repo.list();
    await vi.advanceTimersByTimeAsync(0);
    answers[0](named('First'));
    answers[1](named('Second'));
    await expect(refresh).resolves.toMatchObject([{ label: 'Second' }]);
    await expect(beside).resolves.toMatchObject([{ label: 'Second' }]);

    // An alert switched off meanwhile: the list is read once more.
    const again = repo.refresh();
    await vi.advanceTimersByTimeAsync(0);
    await repo.setNotificationsMuted!(packageRow.id, true);
    answers[2](named('Third'));
    await vi.advanceTimersByTimeAsync(0);
    answers[3](named('Fourth'));
    await expect(again).resolves.toMatchObject([{ label: 'Fourth' }]);

    // A list read beside it landed before the parcel got its new name: it is read once more too.
    const last = repo.refresh();
    await vi.advanceTimersByTimeAsync(0);
    const before = repo.list();
    await vi.advanceTimersByTimeAsync(0);
    answers[5](named('Fourth'));
    await before;
    await repo.rename(packageRow.id, 'Fifth');
    answers[4](named('Fourth'));
    await vi.advanceTimersByTimeAsync(0);
    answers[6](named('Fifth'));
    await expect(last).resolves.toMatchObject([{ label: 'Fifth' }]);
  });

  it('waits for the other checks when a parcel is deleted while it is checked', async () => {
    const kept = '00000000-0000-4000-8000-000000000001';
    const gone = '00000000-0000-4000-8000-000000000002';
    const start = Date.now();
    const elapsed = () => Date.now() - start;
    const fetch = vi.fn(async (path: string) => {
      if (path === '/api/sync') return response({ jobIds: [kept, gone] });
      if (path.startsWith('/api/sync/jobs?')) {
        const ids = new URL(path, 'https://delivery.test').searchParams.get('ids')!.split(',');
        // The parcel's check went with it: the service leaves it out.
        const known = ids.filter((id) => id !== gone || elapsed() < 3_000);
        return response({ jobs: known.map((id) => ({ ...contractFixture.job, id, status: elapsed() < (id === kept ? 6_000 : 20_000) ? 'running' : 'succeeded' })) });
      }
      return response({ packages: [packageRow] });
    });
    vi.stubGlobal('fetch', fetch);
    let ended = 0;
    const refresh = createApiRepo().refresh().finally(() => { ended = elapsed(); });
    const settled = expect(refresh).resolves.toHaveLength(1);
    await vi.advanceTimersByTimeAsync(10_000);
    await settled;
    // Once the other parcel's check has ended, not before.
    expect(ended).toBeGreaterThanOrEqual(6_000);
  });

  it('ends a refresh that queued nothing at once', async () => {
    const fetch = vi.fn(async (path: string) => path === '/api/sync'
      ? response({ queued: false, pending: 0, jobIds: [] })
      : response({ packages: [packageRow] }));
    vi.stubGlobal('fetch', fetch);
    await expect(createApiRepo().refresh()).resolves.toHaveLength(1);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetch.mock.calls.map(([path]) => path)).toEqual(['/api/sync', '/api/packages?includeArchived=true']);
  });

  it.each(['6', new Date('2026-09-06T12:00:06Z').toUTCString()])(
    'honors Retry-After %s without re-queueing the job', async (retryAfter) => {
      vi.setSystemTime(new Date('2026-09-06T12:00:00Z'));
      let jobReads = 0;
      const fetch = vi.fn(async (path: string) => {
        if (path === '/api/sync') return response({ jobIds: [contractFixture.job.id] });
        if (path.startsWith('/api/sync/jobs?')) {
          jobReads += 1;
          return jobReads === 1
            ? response({ error: 'Slow down' }, false, 429, new Headers({ 'Retry-After': retryAfter }))
            : response({ jobs: [contractFixture.job] });
        }
        return response({ packages: [packageRow] });
      });
      vi.stubGlobal('fetch', fetch);
      let ended = false;
      const refresh = createApiRepo().refresh().finally(() => { ended = true; });
      await vi.advanceTimersByTimeAsync(5_999);
      // The follow's own read at 2 s is the only other one.
      expect(jobReads).toBe(2);
      expect(ended).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      await expect(refresh).resolves.toHaveLength(1);
      expect(fetch.mock.calls.filter(([path]) => path === '/api/sync')).toHaveLength(1);
    },
  );

  it('follows the checks an opening brought forward every 2 s and reads the list again once they end', async () => {
    const since = '2026-12-11T09:30:00.000Z';
    const jobId = contractFixture.job.id;
    let jobReads = 0;
    const fetch = vi.fn(async (path: string) => {
      if (path.startsWith('/api/sync/jobs?')) {
        jobReads += 1;
        return response({ jobs: [{ ...contractFixture.job, status: jobReads < 2 ? 'running' : 'succeeded' }] });
      }
      return response({ packages: [{ ...packageRow, checking_since: since }], checking: [{ packageId: packageRow.id, jobId }] });
    });
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();
    const onChange = vi.fn();
    const unsubscribe = repo.subscribe!(onChange);
    const [parcel] = await repo.list();
    expect(parcel.checkingSince).toBe(since);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(fetch).toHaveBeenLastCalledWith(`/api/sync/jobs?ids=${jobId}`, expect.anything());
    expect(onChange).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2_000);
    expect(onChange).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(jobReads).toBe(2);
    unsubscribe();
  });

  it('follows a check that waits its turn for three minutes, and reads the list again as it starts', async () => {
    const jobId = contractFixture.job.id;
    let status = 'queued';
    const fetch = vi.fn(async (path: string) => path.startsWith('/api/sync/jobs?')
      ? response({ jobs: [{ ...contractFixture.job, status }] })
      : response({ packages: [{ ...packageRow, checking_since: '2026-12-11T09:30:00.000Z', checking_reason: 'opened',
        ...status === 'queued' ? { checking_queued: true } : {} }], checking: [{ packageId: packageRow.id, jobId }] }));
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();
    const onChange = vi.fn(() => void repo.list());
    const unsubscribe = repo.subscribe!(onChange);
    expect((await repo.list())[0].checkingQueued).toBe(true);
    // The list is read every 30 s besides: the next time in 14 s.
    await vi.advanceTimersByTimeAsync(CHECK_QUEUED_MS - 14_000);
    onChange.mockClear();
    status = 'running';
    await vi.advanceTimersByTimeAsync(2_000);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((await repo.list())[0].checkingQueued).toBeUndefined();
    // Then the carrier has its 45 s, though 12 were left of the three minutes.
    await vi.advanceTimersByTimeAsync(30_000);
    onChange.mockClear();
    status = 'succeeded';
    await vi.advanceTimersByTimeAsync(2_000);
    expect(onChange).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it('stops following a check after 45 s, and forgets one under way in the saved list', async () => {
    const fetch = vi.fn(async (path: string) => path.startsWith('/api/sync/jobs?')
      ? response({ jobs: [{ ...contractFixture.job, status: 'running' }] })
      : response({ packages: [{ ...packageRow, checking_since: '2026-12-11T09:30:00.000Z' }], checking: [{ packageId: packageRow.id, jobId: contractFixture.job.id }] }));
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();
    const unsubscribe = repo.subscribe!(vi.fn());
    await repo.list();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(fetch.mock.calls.filter(([path]) => path.startsWith('/api/sync/jobs?')).length).toBeLessThanOrEqual(22);
    const reads = fetch.mock.calls.length;
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetch.mock.calls.length).toBe(reads);
    unsubscribe();
    const cached = createApiRepo().cachedList?.();
    expect(cached).toHaveLength(1);
    expect(cached![0].checkingSince).toBeUndefined();
  });

  it('stops monitoring after unsubscribe and never publishes a late refresh', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(response({ package: packageRow, jobIds: [contractFixture.job.id] }))
      .mockResolvedValue(response({ jobs: [{ ...contractFixture.job, status: 'running' }] }));
    vi.stubGlobal('fetch', fetch);
    const repo = createApiRepo();
    const onChange = vi.fn();
    const unsubscribe = repo.subscribe!(onChange);
    await repo.add({ trackingNumber: packageRow.tracking_number, label: '' });
    await vi.advanceTimersByTimeAsync(0);
    unsubscribe();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    { ...contractFixture.job, status: 'failed', error: 'Worker stopped' },
    { ...contractFixture.job, result: { errors: 1 } },
  ])('does not report success for a failed refresh', async (job) => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(response({ jobIds: [job.id] }))
      .mockResolvedValueOnce(response({ jobs: [job] }));
    vi.stubGlobal('fetch', fetch);
    await expect(createApiRepo().refresh()).rejects.toThrow();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

it('rejects stale collection data after a mutation without regressing the offline cache', async () => {
  const fetcher = vi.fn().mockResolvedValue(response({ packages: [packageRow] }));
  vi.stubGlobal('fetch', fetcher);
  const repo = createApiRepo();
  await repo.list();
  let finish!: (value: unknown) => void;
  fetcher.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  const poll = repo.list();
  const rejection = expect(poll).rejects.toMatchObject({ name: 'AbortError' });
  fetcher.mockResolvedValueOnce(response({ ...packageRow, label: 'Renamed offline too' }));
  await repo.rename(packageRow.id, 'Renamed offline too');
  finish(response({ packages: [packageRow] }));
  await rejection;
  expect(repo.cachedList?.()?.[0].label).toBe('Renamed offline too');
  vi.unstubAllGlobals();
});

describe('toEvent', () => {
  it('keeps the day of a scan the carrier dated by its day alone', () => {
    const row = { ...packageRow.tracking_events[0], occurred_at: '2026-10-01T22:00:00.000Z' };
    expect(toEvent({ ...row, day: '2026-10-02' } as Parameters<typeof toEvent>[0]).day).toBe('2026-10-02');
    expect(toEvent(row as Parameters<typeof toEvent>[0]).day).toBeUndefined();
  });

  it('keeps the flag of a status Peek saw at a check, whose time is the check\'s', () => {
    const row = packageRow.tracking_events[0] as Parameters<typeof toEvent>[0];
    expect(toEvent({ ...row, observed: true }).observed).toBe(true);
    expect('observed' in toEvent(row)).toBe(false);
  });
});
