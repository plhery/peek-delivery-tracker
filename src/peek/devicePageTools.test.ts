import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '../../shared/locales/en.json';
import { fakeModelContext } from '../test/modelContext';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import { askedAdd, takeAskedAdd } from './askedAdd';
import { registerDevicePageTools } from './devicePageTools';
import { maskedNumber } from './linkModel';
import { archiveRecent, noteParcel, rememberParcel } from './recents';
import { openParcelLink, parcelLinkPath } from './route';

const refreshed = vi.hoisted(() => vi.fn(async () => false));
vi.mock('./lookup/deviceList', async (importOriginal) => ({
  ...await importOriginal<typeof import('./lookup/deviceList')>(),
  refreshDeviceParcels: refreshed,
}));

const words = { t: (key: keyof typeof en) => en[key], locale: 'en' as const };

/** A guest's two lookups on this browser: one of their own, named and noted, and a shared one that masks its number. */
function remember(now = Date.now()) {
  rememberParcel({
    id: LINK_ID, key: OWNER_KEY, name: 'Board game', now,
    view: testView({ parcel: { trackingNumber: 'LX123456789CN', carrier: 'swiss-post' }, stages: ['registered', 'in_transit'] }),
  });
  noteParcel(LINK_ID, 'Gift for Anneliese');
  rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now });
}

async function registered() {
  const context = fakeModelContext();
  const registration = new AbortController();
  registerDevicePageTools(words, registration.signal);
  await vi.waitFor(() => expect(context.tools.size).toBe(4));
  return { ...context, registration };
}

afterEach(() => {
  takeAskedAdd();
  refreshed.mockClear();
  window.history.replaceState(null, '', '/');
});

describe('a guest\'s parcels for an assistant in the browser', () => {
  it('lists the lookups this browser keeps, by their links, without the guest\'s note', async () => {
    remember();
    const { call } = await registered();
    const listed = await call('list_parcels', { status: 'all' }) as { parcels: Record<string, unknown>[]; total: number };
    expect(listed.total).toBe(2);
    expect(listed.parcels).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: LINK_ID, name: 'Board game', trackingNumber: 'LX123456789CN', status: 'in_transit', statusText: 'Scan 2', archived: false }),
      expect.objectContaining({ id: OTHER_LINK_ID, name: null, trackingNumber: maskedNumber({ head: '', tail: '99' }) }),
    ]));
    expect(await call('list_parcels', { searchText: 'Anneliese' })).toEqual({ parcels: [], total: 0 });
    expect(await call('list_parcels', { searchText: 'board' })).toMatchObject({ total: 1, parcels: [{ id: LINK_ID }] });
    expect(JSON.stringify(await call('get_parcel', { parcelId: LINK_ID }))).not.toContain('Anneliese');
    expect(refreshed).not.toHaveBeenCalled();
  });

  it('lists what the guest archived under archived', async () => {
    remember();
    archiveRecent(OTHER_LINK_ID, true);
    const { call } = await registered();
    expect(await call('list_parcels', {})).toMatchObject({ total: 1, parcels: [{ id: LINK_ID }] });
    expect(await call('list_parcels', { status: 'archived' })).toMatchObject({ total: 1, parcels: [{ id: OTHER_LINK_ID, archived: true }] });
  });

  it('reads the lookups again first when the list is old', async () => {
    remember(Date.now() - 5 * 60_000);
    const { call } = await registered();
    await call('list_parcels', {});
    expect(refreshed).toHaveBeenCalledTimes(1);
    expect(refreshed).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: LINK_ID })]), expect.any(AbortSignal));
  });

  it('takes a link\'s id, and no other', async () => {
    remember();
    const { call } = await registered();
    await expect(call('get_parcel', { parcelId: '0b6f0a52-6d1e-4c39-9d43-3f1c5a0e7a01' })).rejects.toMatchObject({ reason: 'invalid' });
    await expect(call('get_parcel', { parcelId: 'Zz23456789ab' })).rejects.toMatchObject({ reason: 'not-found' });
    expect(await call('get_parcel', { parcelId: LINK_ID })).toMatchObject({ parcel: { id: LINK_ID }, scans: [{ description: 'Scan 2' }, { description: 'Scan 1' }] });
  });

  it('opens a parcel\'s page at its address', async () => {
    remember();
    const { call } = await registered();
    await call('open_parcel', { parcelId: OTHER_LINK_ID });
    expect(window.location.pathname).toBe(parcelLinkPath(OTHER_LINK_ID));
  });

  it('gives the number to the front door\'s field, closing a parcel\'s page over it', async () => {
    remember();
    const { call } = await registered();
    await call('add_parcel', { trackingNumber: ' 1ZDEMO202600000001 ' });
    expect(askedAdd()).toBe('1ZDEMO202600000001');
    expect(window.location.pathname).toBe('/');

    openParcelLink(LINK_ID);
    await call('add_parcel', { trackingNumber: 'LX123456789CN' });
    expect(askedAdd()).toBe('LX123456789CN');
    await vi.waitFor(() => expect(window.location.pathname).toBe('/'));
  });
});
