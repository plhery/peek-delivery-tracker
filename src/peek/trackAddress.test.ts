import { afterEach, describe, expect, it } from 'vitest';
import { holdTrackLink, takeTrackLink, trackLinkOf, trackPathMeant, trackPathNumber } from './trackAddress';

// Every number here is fictional.
const at = (address: string) => window.history.replaceState({ kept: true }, '', address);

afterEach(() => {
  takeTrackLink();
  at('/');
});

describe('a link to a number', () => {
  it('takes the number out of the address before the app starts, keeping the path, the query and the history’s state', () => {
    at('/track?utm_source=mail#%201Z999%20AA%20');
    holdTrackLink();
    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe('/track?utm_source=mail');
    expect(window.history.state).toEqual({ kept: true });
    expect(takeTrackLink()).toEqual({ text: '1Z999 AA', address: false });
    expect(`${window.location.pathname}${window.location.search}`).toBe('/?utm_source=mail');
    expect(window.history.state).toEqual({ kept: true });
    expect(takeTrackLink()).toBeNull();
  });

  it('reads `/track/`, and a `%` that starts no escape as written', () => {
    at('/track/#TEST%ZZ0001');
    holdTrackLink();
    expect(takeTrackLink()).toEqual({ text: 'TEST%ZZ0001', address: false });
    expect(window.location.pathname).toBe('/');
  });

  it('holds nothing for an empty number, another path or a number in the query', () => {
    for (const address of ['/track#', '/track#%20%20', '/track?n=TEST0001', '/move#TEST0001', '/tracking#TEST0001']) {
      at(address);
      holdTrackLink();
      expect(takeTrackLink()).toBeNull();
    }
  });

  it('cuts a long text where a share is cut', () => {
    at(`/track#${'A'.repeat(10_050)}`);
    holdTrackLink();
    expect(takeTrackLink()?.text).toHaveLength(10_000);
  });
});

describe('a number named in the address', () => {
  it('takes what looks like a number, as plain text', () => {
    for (const [path, number] of [
      ['/track/LX123456785DE', 'LX123456785DE'],
      ['/track/LX123456785DE/', 'LX123456785DE'],
      ['/track/0123%204567%208901', '0123 4567 8901'],
      ['/track/12.34.5678-9', '12.34.5678-9'],
      ['/track/%20TEST0001%20', 'TEST0001'],
      ['/tracking/LX123456785DE', 'LX123456785DE'],
      ['/zh/track/LX123456785DE', 'LX123456785DE'],
      ['/pt-br/tracking/0123%204567%208901/', '0123 4567 8901'],
    ] as const) expect(trackPathNumber(path), path).toBe(number);
    for (const path of [
      '/track', '/track/', '/track/hello', '/track/your-number', '/track/%3Cnumber%3E', '/track/%7Bnumber%7D1234', '/track/12345', '/track/ABCDEF123',
      '/track/LX123456785DE/history', '/track/%E0%A4%A', '/track/%3Cb%3E12345678%3C%2Fb%3E', '/track/1234%0A5678', '/track/javascript:12345678',
      '/track/https%3A%2F%2Fexample.com%2F12345678', `/track/${'1'.repeat(61)}`, '/tracking/hello', '/zh/track', '/zh/track/hello',
      '/de/carriers/track/LX123456785DE', '/guides/LX123456785DE', '/tracks/LX123456785DE',
    ]) expect(trackPathNumber(path), path).toBeNull();
  });

  it('is answered at `/track/<number>` wherever it was guessed', () => {
    expect(trackPathMeant('/zh/track/0123%204567%208901')).toBe('/track/0123%204567%208901');
    expect(trackPathMeant('/tracking/TEST0001')).toBe('/track/TEST0001');
    for (const path of ['/track/TEST0001', '/track/hello', '/tracking/hello', '/zh/track', '/zh/carriers/dhl']) expect(trackPathMeant(path), path).toBeNull();
  });

  it('is told apart from a number after the `#`', () => {
    at(trackLinkOf('0123 4567 8901', new URLSearchParams('utm_campaign=mail')));
    holdTrackLink();
    expect(window.location.href).toBe(`${window.location.origin}/track?utm_campaign=mail`);
    expect(takeTrackLink()).toEqual({ text: '0123 4567 8901', address: true });
    at('/track#/');
    holdTrackLink();
    expect(takeTrackLink()).toBeNull();
  });
});
