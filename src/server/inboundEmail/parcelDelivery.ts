import 'server-only';

import { DomHandler, DomUtils } from 'htmlparser2';
import { normalizeTrackingNumber } from '../../lib/carriers';
import type { CarrierId } from '../../types';
import { isRecord } from '../types';
import { carriersNamed } from './carrierSender';
import { parseHtml } from './parseHtml';

type Element = ReturnType<typeof DomUtils.findAll>[number];

const PARCEL_DELIVERY = /^https?:\/\/schema\.org\/ParcelDelivery$/i;
const SCHEMA_CONTEXT = /^https?:\/\/schema\.org\/?$/i;

/** A microdata item's properties belong to that item, stopping at nested item scopes. */
function properties(item: Element, name: string): Element[] {
  const found: Element[] = [];
  const pending = [...item.children];
  while (pending.length) {
    const node = pending.pop()!;
    if (!DomUtils.isTag(node)) continue;
    if (node.attribs.itemprop?.split(/\s+/).includes(name)) found.push(node);
    if (!Object.hasOwn(node.attribs, 'itemscope')) {
      for (const child of node.children) pending.push(child);
    }
  }
  return found;
}

/** The longest number or carrier's name read: a longer value is neither. */
const MOST_VALUE_LENGTH = 80;
/** The most nodes a value is read from: a number or a name is written in a few, its inline markup included. */
const MOST_VALUE_NODES = 50;

/**
 * An element's text, including inline markup, in document order, with its runs of white space made one; null once it
 * passes MOST_VALUE_LENGTH characters or MOST_VALUE_NODES nodes. A value holding the items nested in it is read no
 * further than that, so items nested deep are read in time linear in the email's length.
 */
function text(element: Element): string | null {
  const pending = [...element.children].reverse();
  let value = '';
  let nodes = 0;
  while (pending.length) {
    if (++nodes > MOST_VALUE_NODES) return null;
    const node = pending.pop()!;
    if (DomUtils.isText(node)) {
      value += node.data.slice(0, 4 * MOST_VALUE_LENGTH).replace(/\s+/g, ' ');
      if (value.trim().length > MOST_VALUE_LENGTH) return null;
    } else if (DomUtils.isTag(node)) {
      for (let index = node.children.length - 1; index >= 0; index--) pending.push(node.children[index]!);
    }
  }
  return value;
}

/** A microdata property's value: its `content`, a `<time>`'s `datetime`, else its text (`text`). */
function value(element: Element): string | null {
  return (element.attribs.content ?? (element.name === 'time' ? element.attribs.datetime : undefined) ?? text(element))?.trim() ?? null;
}

/** A script's text, whole. */
const scriptText = (script: Element) => script.children.map((node) => (DomUtils.isText(node) ? node.data : '')).join('');

/** A microdata item's one property `name`: its value, or the `name` of the item it holds. None when it has several. */
function property(item: Element, name: string): string | undefined {
  const found = properties(item, name);
  if (found.length !== 1) return undefined;
  const element = found[0]!;
  const named = Object.hasOwn(element.attribs, 'itemscope') ? properties(element, 'name') : [element];
  return named.length === 1 ? value(named[0]!) ?? undefined : undefined;
}

/** The item a microdata item's one property `name` holds. */
function heldItem(item: Element, name: string): Element | undefined {
  const found = properties(item, name);
  return found.length === 1 && Object.hasOwn(found[0]!.attribs, 'itemscope') ? found[0] : undefined;
}

/** What one ParcelDelivery item says, as written. */
interface Said {
  number: unknown;
  carrier: unknown;
  order: unknown;
  shop: unknown;
  from: unknown;
  until: unknown;
}

/** A microdata ParcelDelivery item's number, its carrier's name and the order it is part of: its number and its seller. */
function microdataParcel(item: Element): Said {
  const order = heldItem(item, 'partOfOrder');
  return {
    number: property(item, 'trackingNumber'),
    carrier: property(item, 'carrier'),
    order: order && property(order, 'orderNumber'),
    shop: order && (property(order, 'seller') ?? property(order, 'merchant')),
    from: property(item, 'expectedArrivalFrom'),
    until: property(item, 'expectedArrivalUntil'),
  };
}

/** A JSON-LD value written as a name, or as an item (`Organization`) with one. */
const named = (field: unknown): unknown => (isRecord(field) ? field.name : field);

/** A JSON-LD ParcelDelivery item's number, its carrier's name and the order it is part of: its number and its seller. */
function jsonParcel(item: Record<string, unknown>): Said {
  const order = isRecord(item.partOfOrder) ? item.partOfOrder : undefined;
  return {
    number: item.trackingNumber, carrier: named(item.carrier), order: order?.orderNumber, shop: named(order?.seller ?? order?.merchant),
    from: item.expectedArrivalFrom, until: item.expectedArrivalUntil,
  };
}

/** What a schema.org ParcelDelivery item in an email says of the parcel whose number it gives. */
export interface ParcelDeliveryParcel {
  /** The carrier it names, when the name is one carrier's alone in the catalog. */
  carrier?: CarrierId;
  /** The number of the order the parcel is part of, as the email's own words would give it (emailNote.ts). */
  order?: string;
  /** The order's seller (or merchant), by name. */
  shop?: string;
  /** The day it is expected (`YYYY-MM-DD`), when its expected arrival is one day: never a span of days. */
  expectedDay?: string;
}

/** The schema.org ParcelDelivery data in an email's HTML. */
export interface ParcelDeliveryData {
  /** Whether the email holds a ParcelDelivery item, whatever it says. */
  found: boolean;
  /** What its items say of each number (normalized); a value two items give otherwise is left out. */
  parcels: ReadonlyMap<string, ParcelDeliveryParcel>;
}

/** An order's number under the rules the email's words are read by: a digit among 5 to 24 letters, digits and hyphens. */
const ORDER_NUMBER = /^(?=[A-Z0-9-]*\d)[A-Z0-9][A-Z0-9-]{3,22}[A-Z0-9]$/;
/** A shop's name, never an address or a link. */
const NOT_A_NAME = /@|:\/\/|www\./i;

function carrierNamed(name: unknown): CarrierId | undefined {
  if (typeof name !== 'string' || name.length > MOST_VALUE_LENGTH) return undefined;
  const carriers = carriersNamed(name);
  return carriers.length === 1 ? carriers[0] : undefined;
}

function orderNumber(number: unknown): string | undefined {
  const written = typeof number === 'number' && Number.isSafeInteger(number) ? String(number) : number;
  if (typeof written !== 'string') return undefined;
  const order = written.trim().replace(/^#\s*/, '').toUpperCase();
  return ORDER_NUMBER.test(order) ? order : undefined;
}

/** The day a schema.org date or date-time is on, as written (its own time zone's): `2026-12-20T18:00:00+01:00` is the 20th. */
function day(written: unknown): string | undefined {
  const date = typeof written === 'string' ? /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(written.trim()) : null;
  if (!date) return undefined;
  const [, year, month, dayOfMonth] = date.map(Number) as [number, number, number, number];
  const at = new Date(Date.UTC(year, month - 1, dayOfMonth));
  return year >= 2000 && year < 2100 && at.getUTCMonth() === month - 1 && at.getUTCDate() === dayOfMonth ? date[0].slice(0, 10) : undefined;
}

/** The one day an expected arrival names: its last, when its first is on that day too or not given. */
function expectedDay(from: unknown, until: unknown): string | undefined {
  const last = day(until);
  return last && (from === undefined || from === null || day(from) === last) ? last : undefined;
}

function shopName(name: unknown): string | undefined {
  if (typeof name !== 'string') return undefined;
  const shop = name.replace(/\s+/g, ' ').trim();
  return shop.length >= 2 && shop.length <= 60 && /\p{L}/u.test(shop) && !NOT_A_NAME.test(shop) ? shop : undefined;
}

/**
 * What an email's schema.org ParcelDelivery items, microdata or JSON-LD, say of the parcels whose numbers they give: the
 * carrier, the order's number and its seller, and the day it is expected. No metadata URL is followed, and a value is read no further than a number
 * or a name runs (`text`).
 */
export function parcelDeliveryData(html: string): ParcelDeliveryData {
  if (!/ParcelDelivery/i.test(html)) return { found: false, parcels: new Map() };
  let found = false;
  // A value two items give otherwise is null until the end, then left out.
  const parcels = new Map<string, { [K in keyof ParcelDeliveryParcel]: ParcelDeliveryParcel[K] | null }>();
  const add = ({ number, carrier, order, shop, from, until }: Said) => {
    found = true;
    if (typeof number !== 'string' || number.length > MOST_VALUE_LENGTH) return;
    const normalized = normalizeTrackingNumber(number);
    if (!normalized) return;
    const parcel = parcels.get(normalized) ?? {};
    const given = { carrier: carrierNamed(carrier), order: orderNumber(order), shop: shopName(shop), expectedDay: expectedDay(from, until) };
    for (const key of ['carrier', 'order', 'shop', 'expectedDay'] as const) {
      const said = given[key];
      if (said === undefined) continue;
      const known = parcel[key];
      (parcel as Record<string, unknown>)[key] = known === undefined || known === said ? said : null;
    }
    parcels.set(normalized, parcel);
  };

  const document = new DomHandler();
  parseHtml(html, document);
  const pending = [...document.root.children];
  while (pending.length) {
    const node = pending.pop()!;
    if (!DomUtils.isTag(node)) continue;
    for (const child of node.children) pending.push(child);
    if (Object.hasOwn(node.attribs, 'itemscope') && node.attribs.itemtype?.split(/\s+/).some((type) => PARCEL_DELIVERY.test(type))) {
      add(microdataParcel(node));
    }

    // JSON-LD expresses the same item, either on its own or in a graph.
    if (node.name !== 'script' || node.attribs.type?.toLowerCase() !== 'application/ld+json') continue;
    let data: unknown;
    try { data = JSON.parse(scriptText(node)); } catch { continue; }
    const roots = Array.isArray(data) ? data : [data];
    for (const root of roots) {
      if (!isRecord(root)) continue;
      const context = typeof root['@context'] === 'string' && SCHEMA_CONTEXT.test(root['@context']);
      const items = Array.isArray(root['@graph']) ? root['@graph'] : [root];
      for (const item of items) {
        if (!isRecord(item) || typeof item['@type'] !== 'string') continue;
        if (!PARCEL_DELIVERY.test(item['@type']) && !(context && item['@type'] === 'ParcelDelivery')) continue;
        add(jsonParcel(item));
      }
    }
  }
  const settled = (parcel: Record<string, unknown>) => Object.fromEntries(Object.entries(parcel).filter(([, said]) => said !== null)) as ParcelDeliveryParcel;
  return { found, parcels: new Map([...parcels].map(([number, parcel]) => [number, settled(parcel)])) };
}

/** The carriers an email's ParcelDelivery data names, by number. */
export function parcelDeliveryCarriers(data: ParcelDeliveryData): ReadonlyMap<string, CarrierId> {
  return new Map([...data.parcels].flatMap(([number, { carrier }]) => (carrier ? [[number, carrier] as const] : [])));
}

/** The shop an email's ParcelDelivery data names, when every item that names one names the same. */
export function parcelDeliveryShop(data: ParcelDeliveryData): string | undefined {
  const shops = new Set([...data.parcels.values()].flatMap(({ shop }) => (shop ? [shop] : [])));
  return shops.size === 1 ? [...shops][0] : undefined;
}
