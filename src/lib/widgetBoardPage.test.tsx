import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ParcelWithEvents } from '../types';
import { WIDGET_CACHE, WIDGET_COUNTS, WIDGET_REFRESH_MESSAGE, WIDGET_SNAPSHOT } from './widgetBoard';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('./analytics', () => ({ trackAction: mocks.track }));

const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0';
const store = new Map<string, string>();
const postMessage = vi.fn();
const parcels: ParcelWithEvents[] = [{
  id: '0b6c3d1e-8f2a-4c5b-9d7e-1a2b3c4d5e6f', trackingNumber: 'TRACK1', label: 'Shoes', carrier: 'swiss-post',
  createdAt: '2026-08-01T08:00:00Z', syncStatus: 'ok',
  events: [{ id: 'event-1', parcelId: '0b6c3d1e-8f2a-4c5b-9d7e-1a2b3c4d5e6f', stage: 'in_transit', description: 'In transit', occurredAt: new Date().toISOString() }],
}];

async function load(userAgent = WINDOWS) {
  vi.resetModules();
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  return { ...await import('./widgetBoardPage'), ...await import('./widgetBoardCache') };
}

beforeEach(() => {
  store.clear();
  mocks.track.mockReset();
  postMessage.mockReset();
  vi.stubGlobal('caches', {
    open: async (name: string) => {
      expect(name).toBe(WIDGET_CACHE);
      return {
        match: async (key: string) => (store.has(key) ? new Response(store.get(key)) : undefined),
        put: async (key: string, response: Response) => { store.set(key, await response.text()); },
        delete: async (key: string) => store.delete(key),
      };
    },
  });
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true, value: { getRegistration: async () => ({ active: { postMessage } }) },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

describe('the Widgets Board widget, from the page', () => {
  it('leaves the parcels for the worker and tells it, and writes nothing again for the same list', async () => {
    const { useWidgetBoard } = await load();
    const { rerender } = renderHook(({ list }) => useWidgetBoard(list), { initialProps: { list: parcels } });
    await waitFor(() => expect(postMessage).toHaveBeenCalledWith({ type: WIDGET_REFRESH_MESSAGE }));
    expect(JSON.parse(store.get(WIDGET_SNAPSHOT)!).frames[0].data.medium.tiles[0].name).toBe('Shoes');
    rerender({ list: [...parcels] });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(postMessage).toHaveBeenCalledTimes(1);
  });

  it('leaves the words as they are while it has no list, and takes them away as the account leaves', async () => {
    const { useWidgetBoard, clearWidgetBoard } = await load();
    store.set(WIDGET_SNAPSHOT, '{"frames":[]}');
    renderHook(() => useWidgetBoard(null));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(store.has(WIDGET_SNAPSHOT)).toBe(true);
    clearWidgetBoard();
    await waitFor(() => expect(store.has(WIDGET_SNAPSHOT)).toBe(false));
    expect(postMessage).toHaveBeenCalledWith({ type: WIDGET_REFRESH_MESSAGE });
  });

  it('sends what the widget counted while the app was closed, once', async () => {
    const { useWidgetBoard } = await load();
    store.set(WIDGET_COUNTS, JSON.stringify({ place: 1, remove: 0, shown: ['2026-12-08', '2026-12-09'] }));
    renderHook(() => useWidgetBoard(null));
    await waitFor(() => expect(store.has(WIDGET_COUNTS)).toBe(false));
    expect(mocks.track.mock.calls).toEqual([['widget-place'], ['widget-show'], ['widget-show']]);
    renderHook(() => useWidgetBoard(null));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mocks.track).toHaveBeenCalledTimes(3);
  });

  it('does nothing off Windows, which has no Widgets Board', async () => {
    const { useWidgetBoard, clearWidgetBoard } = await load('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15');
    store.set(WIDGET_COUNTS, '{"place":1}');
    renderHook(() => useWidgetBoard(parcels));
    clearWidgetBoard();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(store.has(WIDGET_SNAPSHOT)).toBe(false);
    expect(store.has(WIDGET_COUNTS)).toBe(true);
    expect(postMessage).not.toHaveBeenCalled();
  });
});
