import { render, screen } from '@testing-library/react';
import { act, useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const CARRIER = 'UPS tracking — Peek';
const LANDING = 'Peek — Where’s my parcel?';
const APP = 'Peek — Universal Parcel Tracker';
let place: typeof import('./inPlace');
let titles: typeof import('./tabTitle');
const reload = vi.fn();
const replace = vi.fn();
const assign = vi.fn();
const scroll = vi.fn();
const router = vi.fn();
let address = '';
let watching: EventListener;

function Page({ typed }: { typed?: string }) {
  const field = useRef<HTMLTextAreaElement>(null);
  place.useReturn(field);
  return <textarea ref={field} defaultValue={typed} />;
}
function App({ title = LANDING }: { title?: string }) { place.useArrival(); titles.useTabTitle(title, APP); return null; }

/** What the router does with the title of the address it shows. */
const route = (title: string) => { document.querySelector('title')!.textContent = title; };
/** The reader moves in the browser's history. */
const move = (to: string, state: unknown = { __NA: true }) => { address = to; act(() => { window.dispatchEvent(new PopStateEvent('popstate', { state })); }); };

// Each test has a document of its own, which a carrier's page in Dutch starts.
beforeEach(async () => {
  vi.resetModules();
  for (const mock of [reload, replace, assign, scroll, router]) mock.mockClear();
  document.documentElement.lang = 'nl';
  document.head.innerHTML = `<title>${CARRIER}</title>`;
  address = '/nl/carriers/ups';
  vi.stubGlobal('location', { get pathname() { return address.split('#')[0]; }, get href() { return `https://peek.example${address}`; }, reload, replace, assign });
  vi.stubGlobal('scrollTo', scroll);
  [place, titles] = await Promise.all([import('./inPlace'), import('./tabTitle')]);
  const listen = vi.spyOn(window, 'addEventListener');
  place.watchTravel();
  [[, watching]] = listen.mock.calls as [[string, EventListener]];
  listen.mockRestore();
  // The router starts before the page's own effects. A capturing listener stands for it, called in the order they came, as
  // Chromium calls every one of a window's.
  window.addEventListener('popstate', router, true);
});
afterEach(() => {
  for (const listener of [watching, router]) window.removeEventListener('popstate', listener, true);
  vi.unstubAllGlobals();
  document.documentElement.lang = '';
});

/** Track on the page: the landing in its place, at its address. */
function track(typed?: string) {
  const page = render(<Page />);
  place.leaveInPlace(typed);
  page.unmount();
  route(LANDING);
  address = '/home';
  document.documentElement.lang = 'en';
  return render(<App />);
}

describe('the landing opened in a page\'s place', () => {
  it('starts at its top, once', () => {
    const app = track();
    expect(scroll).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: 'instant' });
    app.unmount();
    render(<App />);
    expect(scroll).toHaveBeenCalledOnce();
  });

  it('is known to be loaded by the browser instead', () => {
    place.leaveInPlace();
    expect(place.landingLoads()).toBe(false);
    place.loadLanding('/home');
    expect(assign).toHaveBeenCalledExactlyOnceWith('/home');
    expect(place.landingLoads()).toBe(true);
  });

  it('leaves an app that a document opened where it stands', () => {
    render(<App />);
    expect(scroll).not.toHaveBeenCalled();
    expect(place.leftInPlace()).toBe(false);
  });

  it('keeps the name of a screen when the route writes the landing\'s title after it', async () => {
    const app = track();
    app.rerender(<App title="In transit · Peek" />);
    await act(async () => { route(LANDING); await Promise.resolve(); });
    expect(document.title).toBe('In transit · Peek');
  });

  it('gives way to the page on Back, which has its title and its language again', async () => {
    const app = track();
    move('/nl/carriers/ups');
    expect(router).toHaveBeenCalledOnce();
    expect(reload).not.toHaveBeenCalled();
    await act(async () => { route(CARRIER); app.unmount(); await Promise.resolve(); });
    render(<Page />);
    expect(document.title).toBe(CARRIER);
    expect(document.documentElement.lang).toBe('nl');
    expect(place.leftInPlace()).toBe(true);
  });

  it('moves between its own screens without a load', () => {
    track();
    for (const path of ['/p/k7Qm2xHd9RtW', '/home', '/', '/de', '/sample']) move(path);
    expect(router).toHaveBeenCalledTimes(5);
    expect(reload).not.toHaveBeenCalled();
  });

  it('loads any other page Back leads to: one it didn\'t come from, or a part of the page the router has no note of', () => {
    track();
    move('/guides/tracking-number-formats');
    move('/nl/carriers/ups', null);
    expect(reload).toHaveBeenCalledTimes(2);
    expect(router).not.toHaveBeenCalled();
  });
});

describe('the page Back brought', () => {
  it('loads the app at its top for Forward, and nothing for a link within the page', () => {
    track().unmount();
    address = '/nl/carriers/ups';
    render(<Page />);
    move('/nl/carriers/ups', null);
    expect(replace).not.toHaveBeenCalled();
    move('/home');
    expect(replace).toHaveBeenCalledExactlyOnceWith('https://peek.example/home');
    expect(router).toHaveBeenCalledOnce();
    // An address with a part of the page in it leads there without a load.
    move('/home#on-this-device');
    expect(reload).toHaveBeenCalledOnce();
  });

  it('has what was typed in its field again, unless the browser put something there itself', () => {
    track('1Z999AA10123456784').unmount();
    const page = render(<Page />);
    expect(screen.getByRole('textbox')).toHaveValue('1Z999AA10123456784');
    page.unmount();
    render(<Page typed="RR123456785CH" />);
    expect(screen.getByRole('textbox')).toHaveValue('RR123456785CH');
  });

  it('is loaded by a document of the app that isn\'t live yet, and loads the app the same way', () => {
    // The document started on the page, which has not been left.
    move('/nl/carriers/ups#delivery-times', null);
    expect(router).toHaveBeenCalledOnce();
    move('/p/k7Qm2xHd9RtW');
    expect(replace).toHaveBeenCalledExactlyOnceWith('https://peek.example/p/k7Qm2xHd9RtW');
    move('/nl/carriers/dhl');
    expect(reload).toHaveBeenCalledOnce();
    expect(router).toHaveBeenCalledOnce();
  });

  it('is loaded when Back or Forward came before any script: the document is still the other screen\'s', () => {
    const listen = vi.spyOn(window, 'addEventListener').mockImplementation(() => undefined);
    // A document that is its address's own.
    document.body.innerHTML = '<form data-handoff="ups"></form>';
    place.watchTravel();
    address = '/home';
    document.body.innerHTML = '<textarea id="door-tracking"></textarea>';
    place.watchTravel();
    expect(reload).not.toHaveBeenCalled();
    address = '/nl/carriers/ups';
    place.watchTravel();
    expect(reload).toHaveBeenCalledOnce();
    address = '/home';
    document.body.innerHTML = '<form data-handoff="ups"></form>';
    place.watchTravel();
    expect(reload).toHaveBeenCalledTimes(2);
    document.body.innerHTML = '';
    listen.mockRestore();
  });

  it('is loaded when the app\'s document was: after a reload the router would only fetch it', () => {
    address = '/home';
    render(<App />);
    move('/nl/carriers/ups');
    expect(reload).toHaveBeenCalledOnce();
    expect(router).not.toHaveBeenCalled();
  });
});
