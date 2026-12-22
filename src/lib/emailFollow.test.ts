import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { optedOut } = vi.hoisted(() => ({ optedOut: vi.fn(() => false) }));
vi.mock('./analytics', () => ({ optedOut }));

import { countEmailFollow } from './emailFollow';

const address = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

describe('a delivery email link followed', () => {
  const send = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));
  beforeEach(() => vi.stubGlobal('fetch', send));
  afterEach(() => {
    send.mockClear();
    optedOut.mockReset().mockReturnValue(false);
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('counts once, with nothing of the reader, and leaves the address without the mark', () => {
    window.history.replaceState({ kept: true }, '', '/?parcel=package-1&from=email');
    countEmailFollow();
    countEmailFollow();
    expect(send.mock.calls).toEqual([['/api/public/email-follows', { method: 'POST', keepalive: true, credentials: 'omit' }]]);
    expect(address()).toBe('/?parcel=package-1');
    expect(window.history.state).toEqual({ kept: true });
  });

  it('keeps the rest of the address as it was', () => {
    window.history.replaceState(null, '', '/?from=email&parcel=package-1&opened=push-delivery#top');
    countEmailFollow();
    expect(send).toHaveBeenCalledOnce();
    expect(address()).toBe('/?parcel=package-1&opened=push-delivery#top');
  });

  it('says when it was the reminder of a last day to collect', () => {
    window.history.replaceState(null, '', '/?parcel=package-1&from=email-last-day');
    countEmailFollow();
    expect(send.mock.calls).toEqual([['/api/public/email-follows?last_day=1', { method: 'POST', keepalive: true, credentials: 'omit' }]]);
    expect(address()).toBe('/?parcel=package-1');
  });

  it('drops the mark without counting when the reader asked not to be counted', () => {
    optedOut.mockReturnValue(true);
    window.history.replaceState(null, '', '/?parcel=package-1&from=email');
    countEmailFollow();
    expect(send).not.toHaveBeenCalled();
    expect(address()).toBe('/?parcel=package-1');
  });

  it('drops the mark without counting on another page', () => {
    window.history.replaceState(null, '', '/p/k7Qm2xHd9RtW?from=email');
    countEmailFollow();
    expect(send).not.toHaveBeenCalled();
    expect(address()).toBe('/p/k7Qm2xHd9RtW');
  });

  it.each(['/?parcel=package-1', '/?parcel=package-1&from=push', '/?parcel=package-1&from='])(
    'leaves %s alone and counts nothing, as a link sent before the mark',
    (link) => {
      window.history.replaceState(null, '', link);
      const replace = vi.spyOn(window.history, 'replaceState');
      countEmailFollow();
      expect(send).not.toHaveBeenCalled();
      expect(replace).not.toHaveBeenCalled();
      expect(address()).toBe(link);
      replace.mockRestore();
    },
  );

  it('still drops the mark when the count cannot go', () => {
    vi.stubGlobal('fetch', vi.fn(() => { throw new TypeError('no fetch'); }));
    window.history.replaceState(null, '', '/?parcel=package-1&from=email');
    expect(() => countEmailFollow()).not.toThrow();
    expect(address()).toBe('/?parcel=package-1');
  });
});
