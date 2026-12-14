import template from '../../public/widgets/parcels.json';
import {
  WIDGET_CACHE,
  WIDGET_COUNTS,
  WIDGET_OPENED,
  WIDGET_REFRESH_MESSAGE,
  WIDGET_SNAPSHOT,
  WIDGET_TAG,
  WIDGET_UPDATE_SECONDS,
  WIDGET_VIA,
  widgetDataAt,
  type WidgetCounts,
  type WidgetData,
  type WidgetSnapshot,
  type WidgetView,
} from './widgetBoard';

/** The parts of the Widgets Board's worker interface Peek uses (Edge on Windows 11). */
interface WidgetDefinition { tag: string; description?: string; update?: number }
interface Widget { definition: WidgetDefinition; instances: unknown[] }
interface Widgets {
  getByTag(tag: string): Promise<Widget | undefined>;
  updateByTag(tag: string, payload: { template: string; data: string }): Promise<void>;
}
interface WidgetEvent extends ExtendableEvent { widget?: Widget; action?: string }
interface PeriodicSyncEvent extends ExtendableEvent { tag: string }
interface PeriodicSyncManager {
  getTags(): Promise<string[]>;
  register(tag: string, options: { minInterval: number }): Promise<void>;
  unregister(tag: string): Promise<void>;
}
export type WidgetWorkerScope = ServiceWorkerGlobalScope & {
  widgets?: Widgets;
  registration: ServiceWorkerRegistration & { periodicSync?: PeriodicSyncManager };
};

const PARCEL_ACTION = /^parcel:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
/** A visitor's parcel, by its link's id (src/peek/linkModel.ts). */
const LINK_ACTION = /^link:([2-9A-HJ-NP-Za-km-z]{12})$/;
const TEMPLATE = JSON.stringify(template);

/**
 * Draws Peek's widget on the Widgets Board, opens the app from its taps, and counts it for the app to send. Browsers
 * without the board have no `widgets`: the worker then does nothing of this.
 */
export function listenForWidgets(scope: WidgetWorkerScope): void {
  if (!scope.widgets) return;
  const widgets = scope.widgets;
  let counting: Promise<void> = Promise.resolve();

  async function snapshot(): Promise<WidgetSnapshot | null> {
    try {
      const kept = await (await scope.caches.open(WIDGET_CACHE)).match(WIDGET_SNAPSHOT);
      const value = kept ? await kept.json() as WidgetSnapshot : null;
      return Array.isArray(value?.frames) ? value : null;
    } catch {
      return null;
    }
  }

  /** The app's words for now; before the app has written any, or once its reader signed out, the widget's description. */
  async function draw(widget: Widget | undefined): Promise<void> {
    if (!widget) return;
    const written = await snapshot();
    const blank: WidgetView = {
      design: 'empty', background: { light: '', dark: '', any: '' }, tiles: [], columns: [], title: '',
      description: widget.definition.description ?? '', pip: null,
    };
    const data: WidgetData = (written && widgetDataAt(written, Date.now())) ?? { small: blank, medium: blank, large: blank, theme: 'light' };
    await widgets.updateByTag(widget.definition.tag, { template: TEMPLATE, data: JSON.stringify(data) });
  }

  async function drawAll(): Promise<void> {
    await draw(await widgets.getByTag(WIDGET_TAG));
  }

  function count(change: (counts: WidgetCounts) => void): Promise<void> {
    counting = counting.then(async () => {
      const cache = await scope.caches.open(WIDGET_CACHE);
      const kept = await cache.match(WIDGET_COUNTS);
      const counts: WidgetCounts = { place: 0, remove: 0, shown: [], ...(kept ? await kept.json() as Partial<WidgetCounts> : {}) };
      change(counts);
      await cache.put(WIDGET_COUNTS, new Response(JSON.stringify(counts), { headers: { 'Content-Type': 'application/json' } }));
    }).catch(() => undefined);
    return counting;
  }

  /** The board showed the widget today: each day counts once. */
  function shownToday(): Promise<void> {
    const now = new Date();
    const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return count((counts) => {
      if (!counts.shown.includes(day)) counts.shown = [...counts.shown, day].slice(-14);
    });
  }

  async function open(path: string): Promise<void> {
    const target = new URL(path, scope.location.origin).href;
    for (const client of await scope.clients.matchAll({ type: 'window', includeUncontrolled: true })) {
      try {
        if ('navigate' in client) await (client as WindowClient).navigate(target);
        if ('focus' in client) {
          await (client as WindowClient).focus();
          return;
        }
      } catch {
        // A closing window should not keep the app from opening.
      }
    }
    await scope.clients.openWindow(target);
  }

  scope.addEventListener('widgetinstall' as keyof ServiceWorkerGlobalScopeEventMap, ((event: WidgetEvent) => {
    event.waitUntil((async () => {
      const periodicSync = scope.registration.periodicSync;
      try {
        if (periodicSync && !(await periodicSync.getTags()).includes(WIDGET_TAG)) {
          await periodicSync.register(WIDGET_TAG, { minInterval: (event.widget?.definition.update ?? WIDGET_UPDATE_SECONDS) * 1_000 });
        }
      } catch {
        // Without periodic updates the widget changes when the app or the board asks for it.
      }
      await Promise.all([count((counts) => { counts.place += 1; }), shownToday(), draw(event.widget)]);
    })());
  }) as EventListener);

  scope.addEventListener('widgetuninstall' as keyof ServiceWorkerGlobalScopeEventMap, ((event: WidgetEvent) => {
    event.waitUntil((async () => {
      await count((counts) => { counts.remove += 1; });
      if ((event.widget?.instances.length ?? 0) <= 1) await scope.registration.periodicSync?.unregister(WIDGET_TAG).catch(() => undefined);
    })());
  }) as EventListener);

  scope.addEventListener('widgetresume' as keyof ServiceWorkerGlobalScopeEventMap, ((event: WidgetEvent) => {
    event.waitUntil(Promise.all([shownToday(), draw(event.widget)]));
  }) as EventListener);

  scope.addEventListener('periodicsync' as keyof ServiceWorkerGlobalScopeEventMap, ((event: PeriodicSyncEvent) => {
    if (event.tag === WIDGET_TAG) event.waitUntil(drawAll());
  }) as EventListener);

  scope.addEventListener('widgetclick' as keyof ServiceWorkerGlobalScopeEventMap, ((event: WidgetEvent) => {
    const parcel = PARCEL_ACTION.exec(event.action ?? '')?.[1];
    const link = LINK_ACTION.exec(event.action ?? '')?.[1];
    const path = parcel ? `/?parcel=${parcel}&opened=${WIDGET_OPENED.parcel}`
      : link ? `/p/${link}?opened=${WIDGET_OPENED.parcel}`
      : event.action === 'add' ? `/?shortcut=add&via=${WIDGET_VIA}`
        : `/?opened=${WIDGET_OPENED.home}`;
    event.waitUntil(open(path));
  }) as EventListener);

  scope.addEventListener('message', (event) => {
    if ((event.data as { type?: unknown } | null)?.type === WIDGET_REFRESH_MESSAGE) event.waitUntil(drawAll());
  });
}
