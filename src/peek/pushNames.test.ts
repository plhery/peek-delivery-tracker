import { afterEach, describe, expect, it, vi } from 'vitest';
import { PUSH_NAMES_CACHE, PUSH_NAMES_PATH, resetPushNames, savePushNames } from './pushNames';
import { forgetRecent, recentFor, rememberParcel, renameParcel } from './recents';
import { testView } from '../test/parcelLinks';

/** Cache Storage as the page sees it: one cache, whose entries the test reads back. */
function fakeCaches() {
  const entries = new Map<string, string>();
  const cache = {
    put: vi.fn(async (path: string, response: Response) => { entries.set(path, await response.text()); }),
    delete: vi.fn(async (path: string) => entries.delete(path)),
  };
  const open = vi.fn(async () => cache);
  vi.stubGlobal('caches', { open });
  return { entries, cache, open };
}

const ID = 'k7Qm2xHd9RtW';

afterEach(() => {
  vi.unstubAllGlobals();
  resetPushNames();
  forgetRecent(ID);
  window.localStorage.clear();
});

describe('the names the push worker reads', () => {
  it('keeps them where public/push-sw.js looks, once for each change, and takes them away with the last', async () => {
    const { entries, cache, open } = fakeCaches();
    await savePushNames({ [ID]: 'Birthday gift' });
    await savePushNames({ [ID]: 'Birthday gift' });
    expect(open).toHaveBeenCalledExactlyOnceWith(PUSH_NAMES_CACHE);
    expect(PUSH_NAMES_PATH).toBe('/__peek/parcels/names');
    expect(JSON.parse(entries.get(PUSH_NAMES_PATH)!)).toEqual({ [ID]: 'Birthday gift' });
    await savePushNames({});
    expect(cache.delete).toHaveBeenCalledExactlyOnceWith(PUSH_NAMES_PATH);
    expect(entries.has(PUSH_NAMES_PATH)).toBe(false);
  });

  it('tries again with the next change where the browser has no Cache Storage', async () => {
    vi.stubGlobal('caches', undefined);
    await expect(savePushNames({ [ID]: 'Shoes' })).resolves.toBeUndefined();
    const { entries } = fakeCaches();
    await savePushNames({ [ID]: 'Shoes' });
    expect(JSON.parse(entries.get(PUSH_NAMES_PATH)!)).toEqual({ [ID]: 'Shoes' });
  });

  it('follows the names this device gives its parcels', async () => {
    const { entries } = fakeCaches();
    rememberParcel({ id: ID, view: testView(), name: 'Birthday gift' });
    expect(recentFor(ID)?.name).toBe('Birthday gift');
    await vi.waitFor(() => expect(JSON.parse(entries.get(PUSH_NAMES_PATH) ?? '{}')).toEqual({ [ID]: 'Birthday gift' }));
    renameParcel(ID, 'Shoes');
    await vi.waitFor(() => expect(JSON.parse(entries.get(PUSH_NAMES_PATH) ?? '{}')).toEqual({ [ID]: 'Shoes' }));
    renameParcel(ID, null);
    await vi.waitFor(() => expect(entries.has(PUSH_NAMES_PATH)).toBe(false));
  });
});
