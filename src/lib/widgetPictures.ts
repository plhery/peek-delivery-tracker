import { CARRIER_PALETTES, LIVERY_VERSION, carrierBrand, type CarrierPalette } from '../brand';
import { type CardCarrier, carrierInfo } from './carrierAnswers';
import { isLocale, type Locale } from './locale';
import type { WidgetSize } from './widgetBoard';

/**
 * The Windows widget's pictures, which the server draws (app/widgets/pictures) and the widget's words name
 * (widgetBoardSnapshot.ts): a carrier's truck, its mark, Pip, and the surface of a card or a pass in its colour. The
 * board fetches them and keeps them: each file's name carries a key of what it draws, so a new drawing or a carrier's
 * new colours get a new name.
 */

export const WIDGET_PICTURES_PATH = '/widgets/pictures';

/** Raised when a picture's drawing changes in a way the trucks' liveries and the carriers' colours don't show. */
const DRAWING = 1;

/** The board's two themes: the pictures that stand on its background have one for each. */
export type WidgetTheme = 'light' | 'dark';
export const WIDGET_THEMES: readonly WidgetTheme[] = ['light', 'dark'];
/** A surface's themes, and `any` for a board that doesn't say its own: one its background shows through. */
export type WidgetSurfaceTheme = WidgetTheme | 'any';

/** The widget's content box in each size, inside the board's margins and under its header, and the whole widget. */
export const WIDGET_BOX = {
  width: 268,
  height: { small: 82, medium: 240, large: 398 },
  outer: { width: 300, height: { small: 146, medium: 304, large: 462 } },
} as const;
/** The gap between cards, passes and rows: the board's small spacing. */
export const WIDGET_GAP = 8;
/** The corners of a card and of a pass. */
export const WIDGET_RADIUS = { card: 14, pass: 12 } as const;
/** A pass in a small widget, two side by side. */
export const HALF_WIDTH = (WIDGET_BOX.width - WIDGET_GAP) / 2;

/** The height of each of `count` tiles one above another in a widget's box. */
export function tileHeight(size: WidgetSize, count: number): number {
  return Math.floor((WIDGET_BOX.height[size] - (count - 1) * WIDGET_GAP) / count);
}

/** Every surface size the widget's layouts draw, as `<width>x<height>.<radius>`: the server draws these alone. */
export const WIDGET_SURFACES: ReadonlySet<string> = new Set([
  ...(['small', 'medium', 'large'] as const).map((size) => `${WIDGET_BOX.outer.width}x${WIDGET_BOX.outer.height[size]}.0`),
  ...([['medium', 2], ['large', 2], ['large', 3]] as const).map(([size, count]) => `${WIDGET_BOX.width}x${tileHeight(size, count)}.${WIDGET_RADIUS.card}`),
  `${HALF_WIDTH}x${WIDGET_BOX.height.small}.${WIDGET_RADIUS.pass}`,
  ...([['medium', 3], ['medium', 4], ['large', 4], ['large', 5], ['large', 6]] as const)
    .map(([size, count]) => `${WIDGET_BOX.width}x${tileHeight(size, count)}.${WIDGET_RADIUS.pass}`),
]);

/** FNV-1a, in base 36: short, and the same in the browser and on the server. */
function key(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function widgetPalette(carrier: CardCarrier): CarrierPalette {
  return carrierBrand(carrier.color, CARRIER_PALETTES[carrier.id]);
}

/** What a carrier's pictures draw: the drawing, the livery and the colours, and for its mark its name too. */
function drawingKey(carrier: CardCarrier, name?: string): string {
  return key(JSON.stringify([DRAWING, LIVERY_VERSION, widgetPalette(carrier), name ?? null]));
}

export type WidgetPictureRequest =
  | { kind: 'truck'; carrier: CardCarrier; theme: WidgetTheme }
  | { kind: 'mark'; carrier: CardCarrier; theme: WidgetTheme; locale: Locale }
  | { kind: 'pip'; carrier: CardCarrier; theme: WidgetTheme; open: boolean }
  | { kind: 'surface'; carrier: CardCarrier; theme: WidgetSurfaceTheme; width: number; height: number; radius: number };

/** The picture's file name, under its current key. */
export function widgetPictureFile(picture: WidgetPictureRequest): string {
  const { id } = picture.carrier;
  switch (picture.kind) {
    case 'truck': return `truck.${id}.${drawingKey(picture.carrier)}.${picture.theme}.png`;
    case 'mark': return `mark.${id}.${drawingKey(picture.carrier, picture.carrier.name)}.${picture.theme}.${picture.locale}.png`;
    case 'pip': return `pip.${id}.${drawingKey(picture.carrier)}.${picture.theme}.${picture.open ? 'open' : 'shut'}.png`;
    case 'surface': return `surface.${id}.${drawingKey(picture.carrier)}.${picture.width}x${picture.height}.${picture.radius}.${picture.theme}.png`;
  }
}

/** The picture's address on `origin`. */
export function widgetPictureUrl(origin: string, picture: WidgetPictureRequest): string {
  return `${origin}${WIDGET_PICTURES_PATH}/${widgetPictureFile(picture)}`;
}

const FILE = /^(truck|mark|pip|surface)\.([a-z0-9-]{1,64})\.([a-z0-9]{1,8})\.([a-z0-9.-]{1,24})\.png$/;
const theme = (value: string | undefined): WidgetTheme | null => value === 'light' || value === 'dark' ? value : null;

/**
 * The picture a file name asks for, whatever its key, with the name it has now: a page written before a carrier's
 * colours changed asks under the old key. Null for any other name, and for a carrier the catalogue doesn't have.
 */
export function readWidgetPictureFile(file: string): { picture: WidgetPictureRequest; file: string } | null {
  const [, kind, id, , rest] = FILE.exec(file) ?? [];
  if (!kind || !id || !rest) return null;
  const carrier = carrierInfo(id as CardCarrier['id']);
  if (carrier.id !== id) return null;
  const parts = rest.split('.');
  let picture: WidgetPictureRequest | null = null;
  if (kind === 'truck' && parts.length === 1 && theme(parts[0])) {
    picture = { kind, carrier, theme: theme(parts[0])! };
  } else if (kind === 'mark' && parts.length === 2 && theme(parts[0]) && isLocale(parts[1])) {
    picture = { kind, carrier: carrierInfo(carrier.id, parts[1]), theme: theme(parts[0])!, locale: parts[1] };
  } else if (kind === 'pip' && parts.length === 2 && theme(parts[0]) && (parts[1] === 'open' || parts[1] === 'shut')) {
    picture = { kind, carrier, theme: theme(parts[0])!, open: parts[1] === 'open' };
  } else if (kind === 'surface' && parts.length === 3 && WIDGET_SURFACES.has(`${parts[0]}.${parts[1]}`)
    && (theme(parts[2]) || parts[2] === 'any')) {
    const [width, height] = parts[0].split('x').map(Number);
    picture = { kind, carrier, theme: theme(parts[2]) ?? 'any', width, height, radius: Number(parts[1]) };
  }
  return picture && { picture, file: widgetPictureFile(picture) };
}
