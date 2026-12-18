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

/** An element's text, including inline markup, in document order. */
function text(element: Element): string {
  const pending = [...element.children].reverse();
  let value = '';
  while (pending.length) {
    const node = pending.pop()!;
    if (DomUtils.isText(node)) value += node.data;
    else if (DomUtils.isTag(node)) {
      for (let index = node.children.length - 1; index >= 0; index--) pending.push(node.children[index]!);
    }
  }
  return value;
}

function value(element: Element): string {
  return (element.attribs.content ?? text(element)).trim();
}

/** Read the two properties only after their item scope identifies one number and one carrier. */
function microdataParcel(item: Element): [string, string] | null {
  const numbers = properties(item, 'trackingNumber');
  const carriers = properties(item, 'carrier');
  if (numbers.length !== 1 || carriers.length !== 1) return null;
  const carrier = carriers[0]!;
  const names = Object.hasOwn(carrier.attribs, 'itemscope') ? properties(carrier, 'name') : [carrier];
  return names.length === 1 ? [value(numbers[0]!), value(names[0]!)] : null;
}

/** The carrier's explicit name and number, in a schema.org ParcelDelivery item. No metadata URL is followed. */
export function parcelDeliveryCarriers(html: string): ReadonlyMap<string, CarrierId> {
  if (!/ParcelDelivery/i.test(html)) return new Map();
  const hints = new Map<string, CarrierId | null>();
  const add = (number: unknown, name: unknown) => {
    if (typeof number !== 'string' || typeof name !== 'string' || number.length > 80 || name.length > 80) return;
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
    try { data = JSON.parse(text(node)); } catch { continue; }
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
