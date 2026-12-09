/**
 * Peek's widget on the Windows 11 Widgets Board, which the installed web app's manifest declares (`widgets`,
 * src/server/webAppManifest.ts). The worker cannot read the account, so the app writes what the widget shows whenever
 * its list changes (widgetBoardSnapshot.ts, widgetBoardPage.ts), worded for each moment the list's words change, and
 * the worker draws it with the template in public/widgets/parcels.json (widgetBoardWorker.ts).
 */

/** The widget's tag in the manifest, which the worker updates it by. */
export const WIDGET_TAG = 'parcels';
/** Where the app leaves the widget's words and the worker its counts, on this device alone. */
export const WIDGET_CACHE = 'peek-widgets';
export const WIDGET_SNAPSHOT = '/__peek/widgets/parcels';
export const WIDGET_COUNTS = '/__peek/widgets/counts';
/** What the app tells the worker once it has written new words. */
export const WIDGET_REFRESH_MESSAGE = 'peek:widgets-refresh';
/** How often the board asks for the widget again, in seconds: a new day changes "tomorrow" to "today". */
export const WIDGET_UPDATE_SECONDS = 3_600;

/** The board's three widget sizes. */
export type WidgetSize = 'small' | 'medium' | 'large';

/** A picture in each of the board's themes, which the template picks between. */
export interface WidgetPicture { light: string; dark: string }

/**
 * A card's or a pass's surface in the carrier's colour, for each of the board's themes, and for a board that doesn't
 * say its theme one its background shows through, close to both (src/server/widgetPictures.tsx). Empty for none.
 */
export interface WidgetSurface extends WidgetPicture { any: string }

/** A size for the template, "116px". */
export type WidgetLength = `${number}px`;

/** The colour of a parcel's status: the warning colour where it needs the reader, as the app's list writes it. */
export type WidgetTone = 'Default' | 'Warning';

/**
 * A parcel as a card or a pass draws it, on its carrier's colour: its carrier's mark and the day across the top, its
 * name and its status at the foot of the space under them, `foot` high, and a card's Pip beside them. `inset` frames
 * the words on a card or a pass of its own, and a card filling the widget has none.
 */
export interface WidgetTile {
  verb: string;
  name: string;
  status: string;
  day: string;
  /** Peek AI's words, or empty. */
  ai: string;
  tone: WidgetTone;
  mark: WidgetPicture;
  surface: WidgetSurface;
  spacing: 'None' | 'Small';
  height: WidgetLength;
  foot: WidgetLength;
  inset: boolean;
  /** A pass across the widget: the status beside the name. */
  wide: boolean;
  /**
   * Pip beside the words, or above them in the middle of `room` in a card filling a medium or large widget; null on a
   * pass. His box is open once the parcel is delivered.
   */
  pip: (WidgetPicture & { width: WidgetLength; height: WidgetLength; room: WidgetLength }) | null;
}

/**
 * A line of the sections' design: a section's heading, a parcel's row, or the count of those left out; `compact` rows
 * name their parcels in smaller type.
 */
export type WidgetLine = { spacing: 'None' | 'Small' | 'Default'; verb: string; compact: boolean } & (
  | { kind: 'heading'; title: string; count: string }
  | { kind: 'row'; name: string; line: string; tone: WidgetTone; truck: WidgetPicture }
  | { kind: 'more'; text: string });

/**
 * What one size of the widget shows, as the Parcels widget on iPhone and Mac does: one card for each parcel while the
 * size holds them, a pass for each while it holds twice as many, else rows under the app list's sections; or, with no
 * parcel, what the list says then.
 */
export interface WidgetView {
  design: 'empty' | 'card' | 'cards' | 'passes' | 'rows';
  /** The carrier's colour behind a card that fills the widget. */
  background: WidgetSurface;
  tiles: WidgetTile[];
  /** Passes side by side, or rows down two columns, in a small widget; else one column. */
  columns: Array<{ tiles: WidgetTile[]; lines: WidgetLine[] }>;
  title: string;
  description: string;
  /** Pip under the words of an empty medium or large widget, or null. */
  pip: WidgetPicture | null;
}

/** What the template draws: each size's view, and the theme the app's page was in, for a board that doesn't say its own. */
export interface WidgetData extends Record<WidgetSize, WidgetView> {
  theme: 'light' | 'dark';
}

/** The widget's words from each moment on, the first for now. */
export interface WidgetSnapshot {
  frames: Array<{ from: number; data: WidgetData }>;
}

/** The words that hold at `now`: those of the latest moment that has come, or the first while the clock is behind. */
export function widgetDataAt(snapshot: WidgetSnapshot, now: number): WidgetData | null {
  let shown = snapshot.frames[0]?.data ?? null;
  for (const frame of snapshot.frames) if (frame.from <= now) shown = frame.data;
  return shown;
}

/** What the widget counts while the app is closed, which the app sends with its own events when it next opens. */
export interface WidgetCounts {
  /** Widgets put on the board, and taken off it. */
  place: number;
  remove: number;
  /** The days the board showed the widget, on the device's clock. */
  shown: string[];
}

/** The widget's taps, which open the app with `opened=widget-<where>` or, for its button, the add sheet. */
export const WIDGET_OPENED = { parcel: 'widget-parcel', home: 'widget-home' } as const;
export const WIDGET_VIA = 'widget';
