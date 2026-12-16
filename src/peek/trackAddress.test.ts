import { afterEach, describe, expect, it } from 'vitest';
import { holdTrackLink, takeTrackLink } from './trackAddress';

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
    expect(takeTrackLink()).toBe('1Z999 AA');
    expect(`${window.location.pathname}${window.location.search}`).toBe('/?utm_source=mail');
    expect(window.history.state).toEqual({ kept: true });
    expect(takeTrackLink()).toBeNull();
  });

  it('reads `/track/`, and a `%` that starts no escape as written', () => {
    at('/track/#TEST%ZZ0001');
    holdTrackLink();
    expect(takeTrackLink()).toBe('TEST%ZZ0001');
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
    expect(takeTrackLink()).toHaveLength(10_000);
  });
});
