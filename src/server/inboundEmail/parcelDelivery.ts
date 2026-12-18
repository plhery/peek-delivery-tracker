import 'server-only';

import { DomUtils, parseDocument } from 'htmlparser2';
import { normalizeTrackingNumber } from '../../lib/carriers';
import type { CarrierId } from '../../types';
import { isRecord } from '../types';
import { carriersNamed } from './carrierSender';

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

/** A microdata property's value: its `content`, else its text (`text`). */
function value(element: Element): string | null {
  return (element.attribs.content ?? text(element))?.trim() ?? null;
}

/** A script's text, whole. */
const scriptText = (script: Element) => script.children.map((node) => (DomUtils.isText(node) ? node.data : '')).join('');

/** Read the two properties only after their item scope identifies one number and one carrier. */
function microdataParcel(item: Element): [string, string] | null {
  const numbers = properties(item, 'trackingNumber');
  const carriers = properties(item, 'carrier');
  if (numbers.length !== 1 || carriers.length !== 1) return null;
  const carrier = carriers[0]!;
  const names = Object.hasOwn(carrier.attribs, 'itemscope') ? properties(carrier, 'name') : [carrier];
  if (names.length !== 1) return null;
  const number = value(numbers[0]!);
  const name = value(names[0]!);
  return number === null || name === null ? null : [number, name];
}

/** The carrier's explicit name and number, in a schema.org ParcelDelivery item. No metadata URL is followed. */
export function parcelDeliveryCarriers(html: string): ReadonlyMap<string, CarrierId> {
  if (!/ParcelDelivery/i.test(html)) return new Map();
  const hints = new Map<string, CarrierId | null>();
  const add = (number: unknown, name: unknown) => {
    if (typeof number !== 'string' || typeof name !== 'string' || number.length > MOST_VALUE_LENGTH || name.length > MOST_VALUE_LENGTH) return;
    const normalized = normalizeTrackingNumber(number);
    const carriers = carriersNamed(name);
    if (!normalized || carriers.length !== 1) return;
    const carrier = carriers[0]!;
    const known = hints.get(normalized);
    hints.set(normalized, known === undefined || known === carrier ? carrier : null);
  };

  const pending = [...parseDocument(html).children];
  while (pending.length) {
    const node = pending.pop()!;
    if (!DomUtils.isTag(node)) continue;
    for (const child of node.children) pending.push(child);
    if (Object.hasOwn(node.attribs, 'itemscope') && node.attribs.itemtype?.split(/\s+/).some((type) => PARCEL_DELIVERY.test(type))) {
      const parcel = microdataParcel(node);
      if (parcel) add(...parcel);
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
        add(item.trackingNumber, isRecord(item.carrier) ? item.carrier.name : item.carrier);
      }
    }
  }
  return new Map([...hints].filter((entry): entry is [string, CarrierId] => entry[1] !== null));
}
