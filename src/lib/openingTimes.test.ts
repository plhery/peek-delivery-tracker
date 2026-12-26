import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SENT_CARD_MARK } from '../peek/earlyRead';
import { openingShown, openingWorks } from './openingTimes';
import { OPENING_LEFT, OPENING_WINDOW, OPENING_TIMES_BOOTSTRAP, openingTimesBootstrap } from './openingTimesConfig';

const WINDOW = { from: '2031-03-01T00:00:00Z', to: '2031-03-29T00:00:00Z' };
const LINK = '/p/k7Qm2xHd9RtW';
const send = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
const sent = () => send.mock.calls.map(([path, init]) => ({ path, ...JSON.parse(String(init?.body)) as object }));
const marks = document.documentElement.dataset;

/** What the browser says of its page: when the server answered, what it painted, and the code it fetched or had. */
let now = 0;
let navigation: { responseStart: number; responseStatus?: number } | undefined;
let paint: number | undefined;
let files: { name: string; transferSize: number }[] = [];
const leaves: (() => void)[] = [];
/** Runs the page's first script, as the page does before its code is here. */
function open(path: string, draw = 0) {
  history.replaceState(null, '', path);
  vi.spyOn(Math, 'random').mockReturnValue(draw);
  new Function(openingTimesBootstrap(WINDOW))();
}

beforeEach(() => {
  now = 0;
  navigation = { responseStart: 300 };
  paint = 700;
  files = [{ name: 'https://delivery.example/_next/static/chunks/a.js', transferSize: 9_000 }];
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout'] });
  vi.setSystemTime('2031-03-10T12:00:00Z');
  vi.stubGlobal('fetch', send);
  vi.stubGlobal('PerformancePaintTiming', class {});
  vi.stubGlobal('performance', {
    now: () => now,
    getEntriesByType: (type: string) => type === 'navigation' ? [navigation].filter(Boolean) : files,
    getEntriesByName: () => paint === undefined ? [] : [{ startTime: paint }],
  });
  vi.stubGlobal('screen', { width: 393, height: 852 });
  const listen = window.addEventListener.bind(window);
  vi.spyOn(window, 'addEventListener').mockImplementation((type: string, listener: EventListenerOrEventListenerObject) => {
    listen(type, listener);
    leaves.push(() => window.removeEventListener(type, listener));
  });
});
afterEach(() => {
  leaves.splice(0).forEach((stop) => stop());
  vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); send.mockClear();
  delete window.peekOpening; delete marks.entry; delete marks.entryFrame; delete marks[SENT_CARD_MARK];
  localStorage.clear(); document.body.replaceChildren(); history.replaceState(null, '', '/');
});

describe('how long a page takes to open', () => {
  it('sends the kind of page and three ranges once both moments are known, and nothing else', () => {
    open(LINK);
    now = 1_400;
    openingShown('parcel');
    now = 3_200;
    openingWorks('parcel');
    openingWorks('parcel');
    vi.runAllTimers();
    window.dispatchEvent(new Event('pagehide'));
    expect(send.mock.calls).toEqual([['/api/public/opening-times', {
      method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: expect.any(String),
    }]]);
    expect(sent()).toEqual([{ path: '/api/public/opening-times', page: 'parcel', device: 'phone', visit: 'first', answered: 1, shown: 3, works: 5 }]);
    expect(localStorage.length).toBe(0);
  });

  it('takes the first paint for what the server sent: the front door, a carrier’s page, a parcel’s card', () => {
    open('/');
    now = 2_500;
    openingWorks('front');
    vi.runAllTimers();
    open('/fr/carriers/colissimo');
    openingWorks('carrier');
    vi.runAllTimers();
    open(LINK);
    openingShown('parcel', true);
    openingWorks('parcel');
    vi.runAllTimers();
    expect(sent()).toMatchObject([{ page: 'front', shown: 2, works: 4 }, { page: 'carrier', shown: 2, works: 4 }, { page: 'parcel', shown: 2, works: 4 }]);
  });

  it('says which moments a reader left before', () => {
    open(LINK);
    window.dispatchEvent(new Event('pagehide'));
    paint = undefined;
    open('/de');
    window.dispatchEvent(new Event('pagehide'));
    paint = 400;
    open(LINK);
    now = 900;
    openingShown('parcel');
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    hidden.mockRestore();
    // Working later, with its reader gone, counts nothing more.
    openingWorks('parcel');
    vi.runAllTimers();
    expect(sent()).toMatchObject([
      { page: 'parcel', answered: 1, shown: OPENING_LEFT, works: OPENING_LEFT },
      { page: 'front', answered: 1, shown: OPENING_LEFT, works: OPENING_LEFT },
      { page: 'parcel', answered: 1, shown: 2, works: OPENING_LEFT },
    ]);
  });

  it('knows a card the server sent for this reader, though the page’s code never came', () => {
    const card = document.createElement('div');
    card.className = 'peekp-sent';
    card.dataset.readers = '0h24 1h24';
    document.body.append(card);
    marks[SENT_CARD_MARK] = '1h24';
    open(LINK);
    window.dispatchEvent(new Event('pagehide'));
    marks[SENT_CARD_MARK] = '0h12';
    open(LINK);
    window.dispatchEvent(new Event('pagehide'));
    expect(sent()).toMatchObject([{ shown: 2, works: OPENING_LEFT }, { shown: OPENING_LEFT, works: OPENING_LEFT }]);
  });

  it('tells a phone from a computer, and a first visit from one that had the code', () => {
    vi.stubGlobal('screen', { width: 1512, height: 982 });
    files.push({ name: 'https://delivery.example/_next/static/chunks/b.js', transferSize: 0 });
    open('/home');
    openingWorks('front');
    vi.runAllTimers();
    expect(sent()).toMatchObject([{ device: 'computer', visit: 'again' }]);
  });

  it('measures one opening in ten, and every one of the deliveries', () => {
    open(LINK, 0.1);
    open('/', 0.99);
    expect(window.peekOpening).toBeUndefined();
    open(LINK, 0.099);
    expect(window.peekOpening?.page).toBe('parcel');
    marks.entry = 'app';
    marks.entryFrame = 'a';
    open('/', 0.99);
    expect(window.peekOpening?.page).toBe('list');
  });

  it('leaves the other pages alone', () => {
    for (const path of ['/p/sample', '/carriers', '/fr/carriers', '/demo', '/track', '/guides/lost-parcel', '/app']) open(path);
    // The demo or a sign-in on its way back, whose frame is not the deliveries'.
    marks.entry = 'app';
    open('/');
    expect(window.peekOpening).toBeUndefined();
  });

  it('gives the measure up when another page stands in its place', () => {
    marks.entry = 'app';
    marks.entryFrame = '';
    open('/');
    openingWorks('front');
    window.dispatchEvent(new Event('pagehide'));
    vi.runAllTimers();
    expect(send).not.toHaveBeenCalled();
  });

  it('measures nothing for a reader who asked not to be counted, or a program', () => {
    const asks: (() => void)[] = [
      () => localStorage.setItem('sdt.analytics.enabled', 'false'),
      () => localStorage.setItem('umami.disabled', '1'),
      () => vi.stubGlobal('navigator', { doNotTrack: '1' }),
      () => vi.stubGlobal('navigator', { globalPrivacyControl: true }),
      () => vi.stubGlobal('navigator', { webdriver: true }),
      () => vi.stubGlobal('screen', { width: 1280, height: 1200 }),
    ];
    for (const ask of asks) {
      localStorage.clear();
      vi.stubGlobal('navigator', {});
      vi.stubGlobal('screen', { width: 393, height: 852 });
      open(LINK);
      expect(window.peekOpening).toBeDefined();
      delete window.peekOpening;
      ask();
      open(LINK);
      expect(window.peekOpening).toBeUndefined();
    }
  });

  it('measures no page opened out of sight, refused, or that the browser can’t time', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    open(LINK);
    hidden.mockRestore();
    navigation = { responseStart: 300, responseStatus: 404 };
    open('/carriers/no-such-carrier');
    navigation = undefined;
    open(LINK);
    navigation = { responseStart: 300 };
    vi.stubGlobal('PerformancePaintTiming', undefined);
    open(LINK);
    expect(window.peekOpening).toBeUndefined();
  });

  it('starts and ends with its window, and without one leaves nothing in the page', () => {
    for (const day of ['2031-02-28T23:59:59Z', '2031-03-29T00:00:00Z']) {
      vi.setSystemTime(day);
      open(LINK);
      expect(window.peekOpening).toBeUndefined();
    }
    expect(openingTimesBootstrap(null)).toBe('');
    expect(OPENING_TIMES_BOOTSTRAP).toBe(openingTimesBootstrap(OPENING_WINDOW));
    expect(() => { openingShown('parcel'); openingWorks('parcel'); }).not.toThrow();
  });
});
