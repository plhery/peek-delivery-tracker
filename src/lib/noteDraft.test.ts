import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearApiCache } from '../store/apiRepo';
import { forgetAllRecents, forgetRecent } from '../peek/recents';
import { forgetOldNoteDrafts, GUEST, noteDraft } from './noteDraft';

const HOUR = 60 * 60_000;
const stored = () => localStorage.getItem('deliveryTrackerNoteDrafts');

describe('the unsaved words of a note', () => {
  beforeEach(() => { localStorage.clear(); vi.useFakeTimers({ now: new Date('2026-12-28T09:00:00Z') }); });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it('are those of one reader and one parcel', () => {
    noteDraft('reader-1', 'parcel-1').keep('Leave it with', '');
    expect(noteDraft('reader-1', 'parcel-1').read('')).toBe('Leave it with');
    expect(noteDraft('reader-1', 'parcel-2').read('')).toBeNull();
    expect(noteDraft('reader-2', 'parcel-1').read('')).toBeNull();
    expect(noteDraft(GUEST, 'parcel-1').read('')).toBeNull();
  });

  it('give way to a note saved since, here or on another device', () => {
    const draft = noteDraft('reader-1', 'parcel-1');
    draft.keep('Gift for Ann, wrap', 'Gift for Ann');
    expect(draft.read('Gift for Ann ')).toBe('Gift for Ann, wrap');
    expect(draft.read('Gift for Bea')).toBeNull();
  });

  it('go once they are the note’s own words again, and stay over the new note when typed during a save', () => {
    const draft = noteDraft('reader-1', 'parcel-1');
    draft.keep('Gift!', 'Gift');
    draft.keep('Gift ', 'Gift');
    expect(stored()).toBeNull();
    draft.keep('Gift for Ann', 'Gift');
    draft.saved('Gift for Ann');
    expect(stored()).toBeNull();
    draft.keep('Gift for Ann, wrap', 'Gift');
    draft.saved('Gift for Ann');
    expect(draft.read('Gift for Ann')).toBe('Gift for Ann, wrap');
  });

  it('go after a day, by the next start at the latest', () => {
    const draft = noteDraft('reader-1', 'parcel-1');
    draft.keep('Old', '');
    vi.advanceTimersByTime(20 * HOUR);
    noteDraft('reader-1', 'parcel-2').keep('Newer', '');
    expect(draft.read('')).toBe('Old');
    vi.advanceTimersByTime(4 * HOUR);
    expect(draft.read('')).toBeNull();
    forgetOldNoteDrafts();
    expect(stored()).toContain('Newer');
    expect(stored()).not.toContain('Old');
    vi.advanceTimersByTime(20 * HOUR);
    forgetOldNoteDrafts();
    expect(stored()).toBeNull();
  });

  it('go at a sign-out, and with the parcels the browser forgets', () => {
    noteDraft('reader-1', 'parcel-1').keep('Mine', '');
    clearApiCache(localStorage, 'reader-1');
    expect(stored()).toBeNull();
    noteDraft(GUEST, 'link-1').keep('One', '');
    noteDraft(GUEST, 'link-2').keep('Two', '');
    forgetRecent('link-1');
    expect(noteDraft(GUEST, 'link-1').read('')).toBeNull();
    expect(noteDraft(GUEST, 'link-2').read('')).toBe('Two');
    forgetAllRecents();
    expect(stored()).toBeNull();
  });

  it('are simply not kept where the browser has no storage, or holds something else there', () => {
    localStorage.setItem('deliveryTrackerNoteDrafts', '{"reader-1:parcel-1":7,"reader-1:parcel-2":{"text":1}}');
    expect(noteDraft('reader-1', 'parcel-1').read('')).toBeNull();
    expect(noteDraft('reader-1', 'parcel-2').read('')).toBeNull();
    localStorage.setItem('deliveryTrackerNoteDrafts', 'nonsense');
    expect(noteDraft('reader-1', 'parcel-1').read('')).toBeNull();
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => { throw new DOMException('no', 'SecurityError'); });
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => { throw new DOMException('no', 'QuotaExceededError'); });
    const draft = noteDraft('reader-1', 'parcel-1');
    expect(() => { draft.keep('Words', ''); draft.saved('Words'); draft.forget(); forgetOldNoteDrafts(); }).not.toThrow();
    expect(draft.read('')).toBeNull();
  });
});
