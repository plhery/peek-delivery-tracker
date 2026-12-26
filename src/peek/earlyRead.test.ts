import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fixtures from '../../contracts/fixtures/delivery-api.json';
import { ENTRY_HINT_BOOTSTRAP } from '../lib/entryHintConfig';
import { OPENING_TIMES_BOOTSTRAP } from '../lib/openingTimesConfig';
import { STARTING_CODE_BOOTSTRAP } from '../lib/startingCode';
import { CLOCK_STORAGE_KEY, localeUses24HourTime } from '../lib/units';
import { EARLY_READ_BOOTSTRAP, PREPAINT_BOOTSTRAP, SENT_CARD_MARK, takeEarlyRead } from './earlyRead';
import { PARCEL_LINK_ID_ALPHABET } from './linkModel';
import { createApiLinks } from './links';
import { RECENTS_STORAGE_KEY } from './recents';

const ID = 'k7Qm2xHd9RtW';
const viewer = fixtures.publicParcel;
const answer = (body: unknown = viewer, status = 200) => new Response(JSON.stringify(body), { status });
const early = vi.fn<typeof fetch>();
/** Runs the script as the page does, before its code is here. */
const open = (path = `/p/${ID}`) => { history.replaceState(null, '', path); new Function(EARLY_READ_BOOTSTRAP)(); };

beforeEach(() => { early.mockReset().mockImplementation(async () => answer()); vi.stubGlobal('fetch', early); });
afterEach(() => {
  vi.unstubAllGlobals(); vi.useRealTimers(); vi.restoreAllMocks();
  localStorage.clear(); history.replaceState(null, '', '/'); delete window.peekEarlyRead; delete document.documentElement.dataset[SENT_CARD_MARK]; process.env.TZ = 'UTC';
});

describe('the parcel request that starts before the page’s code', () => {
  it('is the very request the page makes first, and the page makes no second one', async () => {
    const own = vi.fn<typeof fetch>(async () => answer());
    await createApiLinks(own).readParcelLink(ID, { tellStopped: true });
    open();
    const plain = ([path, init]: Parameters<typeof fetch>) => ({ path, ...init, signal: init?.signal instanceof AbortSignal });
    expect(early).toHaveBeenCalledTimes(1);
    expect(plain(early.mock.calls[0])).toEqual(plain(own.mock.calls[0]));

    own.mockClear();
    const links = createApiLinks(own);
    await expect(links.readParcelLink(ID, { tellStopped: true })).resolves.toMatchObject({ parcel: { carrier: 'dpd' } });
    expect(own).not.toHaveBeenCalled();
    // Its answer serves once: the page's next reads are its own.
    await links.readParcelLink(ID);
    expect(own).toHaveBeenCalledTimes(1);
  });

  it('reads a refusal as the page’s own request would', async () => {
    early.mockImplementation(async () => answer({ error: 'Parcel unavailable', code: 'parcel_unavailable' }, 404));
    open();
    const own = vi.fn<typeof fetch>();
    await expect(createApiLinks(own).readParcelLink(ID)).resolves.toBe('unavailable');
    expect(own).not.toHaveBeenCalled();
  });

  it('leaves the page to ask itself after no answer, for another parcel, with more to say, or once it is old', async () => {
    const own = vi.fn<typeof fetch>(async () => answer());
    const links = createApiLinks(own);
    early.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    open();
    await links.readParcelLink(ID);
    expect(own).toHaveBeenCalledTimes(1);
    open();
    await links.readParcelLink('n4Tz8wKc3YpB');
    expect(own).toHaveBeenCalledTimes(2);
    open();
    await links.readParcelLink(ID, { key: 'A'.repeat(43) });
    await links.readParcelLink(ID, { hidden: true });
    expect(own).toHaveBeenCalledTimes(4);
    // Left once, it is not taken up later, over a newer answer.
    open();
    await links.readParcelLink(ID, { hidden: true });
    await links.readParcelLink(ID);
    expect(own).toHaveBeenCalledTimes(6);
    vi.useFakeTimers({ toFake: ['Date'] });
    open();
    vi.setSystemTime(Date.now() + 21_000);
    await expect(takeEarlyRead(ID)).resolves.toBeNull();
  });

  it('fails once it has waited its whole time, as the page’s own request would, instead of waiting as long again', async () => {
    early.mockRejectedValueOnce(new DOMException('The operation timed out.', 'TimeoutError'));
    open();
    const own = vi.fn<typeof fetch>();
    await expect(createApiLinks(own).readParcelLink(ID)).rejects.toMatchObject({ name: 'ParcelLinkError' });
    expect(own).not.toHaveBeenCalled();
  });

  it('asks only at a parcel’s address', () => {
    for (const path of ['/', '/p/sample', `/p/${ID}/edit`, `/i/${ID}`, '/p/k7Qm2xHd9Rt0', '/p/k7Qm2xHd9RtWW']) open(path);
    expect(early).not.toHaveBeenCalled();
    expect(window.peekEarlyRead).toBeUndefined();
    // Every character a link's id can have, twelve at a time.
    for (const symbol of PARCEL_LINK_ID_ALPHABET) open(`/p/${symbol.repeat(12)}`);
    expect(early).toHaveBeenCalledTimes(PARCEL_LINK_ID_ALPHABET.length);
  });

  it('leaves a parcel this device keeps, and a page out of sight, to the page', () => {
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([{ id: ID }]));
    open();
    localStorage.clear();
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    open();
    expect(early).not.toHaveBeenCalled();
  });

  it('runs in the page’s one script, after the landing’s mark, and breaks neither where the browser has no such request', () => {
    expect(PREPAINT_BOOTSTRAP).toBe(STARTING_CODE_BOOTSTRAP + ENTRY_HINT_BOOTSTRAP + EARLY_READ_BOOTSTRAP + OPENING_TIMES_BOOTSTRAP);
    vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => { throw new TypeError('not a function'); });
    history.replaceState(null, '', `/p/${ID}`);
    expect(() => new Function(PREPAINT_BOOTSTRAP)()).not.toThrow();
    expect(early).not.toHaveBeenCalled();
  });
});

describe('the mark of who reads a parcel’s page, for the card sent with it', () => {
  const mark = () => {
    const found = document.documentElement.dataset[SENT_CARD_MARK];
    delete document.documentElement.dataset[SENT_CARD_MARK];
    return found;
  };

  it('tells the reader’s day beside UTC’s, and their clock', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    localStorage.setItem(CLOCK_STORAGE_KEY, '24');
    const read = (place: string, now: string) => { process.env.TZ = place; vi.setSystemTime(now); open(); return mark(); };
    expect(read('Europe/Zurich', '2026-12-31T22:30:00Z')).toBe('0h24');
    expect(read('Europe/Zurich', '2026-12-31T23:30:00Z')).toBe('1h24');
    expect(read('America/Los_Angeles', '2027-01-01T07:30:00Z')).toBe('-1h24');
    expect(read('Pacific/Auckland', '2026-12-31T10:30:00Z')).toBe('0h24');
    expect(read('Pacific/Auckland', '2026-12-31T11:30:00Z')).toBe('1h24');
    localStorage.setItem(CLOCK_STORAGE_KEY, '12');
    expect(read('UTC', '2026-12-31T11:30:00Z')).toBe('0h12');
    // Without a choice in Settings, the browser's own clock, as the page reads it.
    for (const saved of [null, 'auto']) {
      if (saved) localStorage.setItem(CLOCK_STORAGE_KEY, saved); else localStorage.removeItem(CLOCK_STORAGE_KEY);
      expect(read('UTC', '2026-12-31T11:30:00Z')).toBe(localeUses24HourTime() ? '0h24' : '0h12');
      const other = vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ hourCycle: localeUses24HourTime() ? 'h12' : 'h23' } as Intl.ResolvedDateTimeFormatOptions);
      expect(read('UTC', '2026-12-31T11:30:00Z')).toBe(localeUses24HourTime() ? '0h24' : '0h12');
      other.mockRestore();
    }
  });

  it('withholds a stranger’s card from a browser that has more to show', () => {
    open(`/p/${ID}#n=Shoes`);
    expect(mark()).toBe('withheld');
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([{ id: ID }]));
    open();
    expect(mark()).toBe('withheld');
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([{ id: 'n4Tz8wKc3YpB' }]));
    open();
    expect(mark()).toMatch(/^-?[01]h(24|12)$/);
    // A saved sign-in, until it is signed out.
    localStorage.setItem('sb-example-auth-token', '{}');
    open();
    expect(mark()).toBe('withheld');
    localStorage.setItem('sb-example-auth-token.signed-out', 'true');
    open();
    expect(mark()).toMatch(/^-?[01]h(24|12)$/);
  });

  it('marks nothing elsewhere, nor where storage is out of reach', () => {
    for (const path of ['/', '/p/sample', `/i/${ID}`]) { open(path); expect(mark()).toBeUndefined(); }
    vi.stubGlobal('localStorage', { getItem: () => { throw new DOMException('denied', 'SecurityError'); } });
    open();
    expect(mark()).toBeUndefined();
  });
});
