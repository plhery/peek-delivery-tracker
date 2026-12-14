import { describe, expect, it, vi } from 'vitest';
import template from '../../public/widgets/parcels.json';
import { WIDGET_CACHE, WIDGET_COUNTS, WIDGET_REFRESH_MESSAGE, WIDGET_SNAPSHOT, type WidgetData, type WidgetView } from './widgetBoard';
import { listenForWidgets, type WidgetWorkerScope } from './widgetBoardWorker';

const PARCEL = '0b6c3d1e-8f2a-4c5b-9d7e-1a2b3c4d5e6f';
const NO_SURFACE = { light: '', dark: '', any: '' };
const blank = (description: string): WidgetView => ({ design: 'empty', background: NO_SURFACE, tiles: [], columns: [], title: '', description, pip: null });
const view: WidgetView = {
  ...blank(''),
  design: 'rows',
  columns: [{ tiles: [], lines: [{ kind: 'row', spacing: 'None', verb: `parcel:${PARCEL}`, compact: false, name: 'Shoes', line: 'In transit', tone: 'Default', truck: { light: '', dark: '' } }] }],
};
const data: WidgetData = { small: view, medium: view, large: view, theme: 'light' };

function board({ widgets = true, snapshot = true, windows = [] as Array<{ navigate: ReturnType<typeof vi.fn>; focus: ReturnType<typeof vi.fn> }> } = {}) {
  const stores = new Map<string, Map<string, string>>();
  const store = (name: string) => stores.get(name) ?? stores.set(name, new Map()).get(name)!;
  if (snapshot) store(WIDGET_CACHE).set(WIDGET_SNAPSHOT, JSON.stringify({ frames: [{ from: 0, data }] }));
  const listeners = new Map<string, (event: unknown) => void>();
  const definition = { tag: 'parcels', description: 'See the parcels on their way at a glance.', update: 3_600 };
  const widget = { definition, instances: [{}] };
  const updateByTag = vi.fn(async () => undefined);
  const periodicSync = { getTags: vi.fn(async () => [] as string[]), register: vi.fn(async () => undefined), unregister: vi.fn(async () => undefined) };
  const openWindow = vi.fn(async () => null);
  const scope = {
    widgets: widgets ? { getByTag: vi.fn(async () => widget), updateByTag } : undefined,
    registration: { periodicSync },
    location: { origin: 'https://peektracker.com' },
    clients: { matchAll: vi.fn(async () => windows), openWindow },
    caches: {
      open: async (name: string) => ({
        match: async (key: string) => (store(name).has(key) ? new Response(store(name).get(key)) : undefined),
        put: async (key: string, response: Response) => { store(name).set(key, await response.text()); },
        delete: async (key: string) => store(name).delete(key),
      }),
    },
    addEventListener: (type: string, listener: (event: unknown) => void) => { listeners.set(type, listener); },
  } as unknown as WidgetWorkerScope;
  listenForWidgets(scope);
  const fire = async (type: string, event: Record<string, unknown> = {}) => {
    const waits: Promise<unknown>[] = [];
    listeners.get(type)?.({ widget, ...event, waitUntil: (promise: Promise<unknown>) => waits.push(promise) });
    await Promise.all(waits);
  };
  const drawn = () => (updateByTag.mock.calls as unknown as Array<[string, { template: string; data: string }]>).map(([tag, payload]) => [tag, JSON.parse(payload.template), JSON.parse(payload.data)]);
  const counts = () => JSON.parse(store(WIDGET_CACHE).get(WIDGET_COUNTS) ?? 'null');
  return { listeners, fire, drawn, counts, periodicSync, openWindow, store, widget };
}

describe("the Widgets Board's widget in the worker", () => {
  it('does nothing in a browser without the board', () => {
    expect(board({ widgets: false }).listeners.size).toBe(0);
  });

  it('draws the words the app left, asks for hourly updates, and counts the widget put on the board', async () => {
    const { fire, drawn, counts, periodicSync } = board();
    await fire('widgetinstall');
    expect(drawn()).toEqual([['parcels', template, data]]);
    expect(periodicSync.register).toHaveBeenCalledWith('parcels', { minInterval: 3_600_000 });
    expect(counts()).toEqual({ place: 1, remove: 0, shown: [expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/)] });
  });

  it('says what the widget is for until the app has written its words', async () => {
    const { fire, drawn } = board({ snapshot: false });
    await fire('widgetresume');
    const placeholder = blank('See the parcels on their way at a glance.');
    expect(drawn()[0]![2]).toEqual({ small: placeholder, medium: placeholder, large: placeholder, theme: 'light' });
  });

  it('counts each day the board shows it once, and a widget taken off', async () => {
    const { fire, counts, periodicSync } = board();
    await fire('widgetresume');
    await fire('widgetresume');
    await fire('widgetuninstall');
    expect(counts()).toEqual({ place: 0, remove: 1, shown: [expect.any(String)] });
    expect(periodicSync.unregister).toHaveBeenCalledWith('parcels');
  });

  it('draws again on its hourly update and when the app wrote new words, and on nothing else', async () => {
    const { fire, drawn } = board();
    await fire('periodicsync', { tag: 'parcels' });
    await fire('periodicsync', { tag: 'other' });
    await fire('message', { data: { type: WIDGET_REFRESH_MESSAGE } });
    await fire('message', { data: { type: 'sdt:server-update' } });
    expect(drawn()).toHaveLength(2);
  });

  it.each([
    [`parcel:${PARCEL}`, `https://peektracker.com/?parcel=${PARCEL}&opened=widget-parcel`],
    ['add', 'https://peektracker.com/?shortcut=add&via=widget'],
    ['open', 'https://peektracker.com/?opened=widget-home'],
    ['parcel:../settings', 'https://peektracker.com/?opened=widget-home'],
    // A visitor's parcel opens at its link's page.
    ['link:k7Qm2xHd9RtW', 'https://peektracker.com/p/k7Qm2xHd9RtW?opened=widget-parcel'],
    ['link:../settings', 'https://peektracker.com/?opened=widget-home'],
  ])('opens the app for a tap on %s', async (action, address) => {
    const { fire, openWindow } = board();
    await fire('widgetclick', { action });
    expect(openWindow).toHaveBeenCalledWith(address);
  });

  it("takes an open window there rather than opening another", async () => {
    const window = { navigate: vi.fn(async () => undefined), focus: vi.fn(async () => undefined) };
    const { fire, openWindow } = board({ windows: [window] });
    await fire('widgetclick', { action: 'add' });
    expect(window.navigate).toHaveBeenCalledWith('https://peektracker.com/?shortcut=add&via=widget');
    expect(window.focus).toHaveBeenCalled();
    expect(openWindow).not.toHaveBeenCalled();
  });
});
