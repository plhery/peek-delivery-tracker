import 'server-only';

/**
 * What a forwarded email says about its parcel that the parcel's page doesn't: what is inside (the shop's item lines,
 * with the size or colour it labels), a pickup or locker code, and the time or code for a return, with the shop's
 * order number alongside, and the day its hidden data expects it. Read by rules alone, from a shop's email: a carrier's
 * counts parcels, not items.
 *
 * It never takes a name, an address, a phone number, an email address, a price, a link or a tracking number: an item
 * line that holds one of them is dropped, and a code must be labelled as one.
 */
export interface EmailNoteItem {
  name: string;
  quantity: number;
  /** The size or colour, as the email labels it ("Size: M"), or the shop's variant line under the name. */
  variant?: string;
}

export interface EmailNote {
  items: EmailNoteItem[];
  order?: string;
  pickupCode?: string;
  /** Days the shop gives to send it back. */
  returnDays?: number;
  returnCode?: string;
  /**
   * The day the email's hidden data (parcelDelivery.ts) expects it, `YYYY-MM-DD`: the parcel's page shows it until its
   * carrier gives a day of its own (parcelNotes.ts).
   */
  expectedDay?: string;
}

/** What an email's hidden data says, which its note takes: what its words don't give, `onSaid` is told of each. */
export interface SaidInData {
  order?: string;
  expectedDay?: string;
  onSaid?: (field: 'order' | 'expectedDay') => void;
}

/** A day as a note keeps it. */
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** At most this many item lines, and this many characters in all, as the parcel's page shows them. */
export const MOST_EMAIL_NOTE_ITEMS = 8;
export const MOST_EMAIL_NOTE_LENGTH = 600;
const MOST_NAME_LENGTH = 90;
const MOST_VARIANT_LENGTH = 40;

/** Quote marks, bullets and bold or italic marks around a line, as an email's plain text prints them. */
function bare(line: string): string {
  return line.replace(/^[\s>]*/, '').trim().replace(/^[*_•·▪◦–-]+\s+/, '').replace(/^[*_]+|[*_]+$/g, '').trim();
}

const QUANTITY_WORDS = String.raw`qty|quantity|quantité|qté|menge|anzahl|stückzahl|aantal|cantidad|quantità|qtà|ilość|antal|mängd|antall|määrä|množství|počet|quantidade|qtd|mennyiség|cantitate|количество|кол-во`;
/** "Quantity: 2" alone on its line, under the item it counts. */
const LABELLED_QUANTITY = new RegExp(String.raw`^(?:${QUANTITY_WORDS})\.?\s*[:：]?\s*(\d{1,3})$`, 'iu');
/** "x2" alone on its line, under the item's name and its variant. */
const BARE_QUANTITY = /^[x×]\s?(\d{1,3})$/iu;
/** "2 × Wool socks" or "Wool socks × 2" on one line. */
const QUANTITY_BEFORE = /^(\d{1,3})\s?[x×]\s+(\p{L}.{1,120})$/u;
const QUANTITY_AFTER = /^(\p{L}.{1,120}?)\s+[x×]\s?(\d{1,3})$/u;

const VARIANT_WORDS = String.raw`colou?r|farbe|couleur|kleur|colore|kolor|färg|farge|farve|väri|barva|cor|szín|culoare|цвет|size|größe|grösse|groesse|taille|pointure|maat|taglia|talla|rozmiar|storlek|størrelse|koko|velikost|tamanho|méret|mărime|размер|variant|variante|style|ausführung|uitvoering`;
/** "Colour: Black" or "Size 42", the item's own variant. */
const VARIANT_LINE = new RegExp(String.raw`^-?\s*(?:${VARIANT_WORDS})\s*[:：]?\s+(.{1,${MOST_VARIANT_LENGTH}})$`, 'iu');

/**
 * A product's code under its label, with no colon: "STIL 1234X5678", "SKU AB-12345", "Art.-Nr. 123456". One word holding
 * a digit after a label that names a code, never a size.
 */
const PRODUCT_CODE = /^(?:stil|style|sku|ref(?:erence)?\.?|r[eé]f[eé]rence|art(?:ikel)?\.?-?\s?nr\.?|artikelnummer|item\s+(?:no\.?|number)|model(?:l|o)?|mod\.|ean|upc|mpn|codice|c[oó]digo)\s*[:#]?\s*(?=[\p{L}\p{N}.\/-]*\d)[\p{L}\p{N}][\p{L}\p{N}.\/-]{3,24}$/iu;

const PRICE = /(?:[€$£¥₹]|\b(?:eur|usd|gbp|chf|sek|nok|dkk|pln|czk|huf|ron|kr|zł|kč|руб)\b)\s?\d|\d(?:[.,]\d{2})?\s?(?:[€$£¥₹]|\b(?:eur|usd|gbp|chf|sek|nok|dkk|pln|czk|huf|ron|kr|zł|kč|руб)\b)/iu;
/** "Price: 12,99 €", "Art.-Nr.: 123": a label of a word or two and its value, read as no item. */
const LABEL_AND_VALUE = /^\p{L}[\p{L}.\-/]{0,14}(?:\s\p{L}[\p{L}.\-/]{0,14})?\s?[:：]\s*\S/u;
/** A bullet before the line, as a shop's plain text marks each item. */
const BULLET = /^[\s>]*[*•·▪◦]\s+\S/u;
const DIMENSIONS = /\d\s*\p{L}{0,3}\s*[x×]\s*\d/iu;
/** What never goes in a note: an address, a link, a phone number or a long run of digits such as an account's. */
const NEVER = /@|https?:|www\.|\.(?:com|de|fr|nl|be|co\.uk|it|es|pl|ch|at)\b|\d[\d\s/-]{7,}\d|\[(?:image|bild|afbeelding)/iu;
const SEPARATOR = /^[\s.\-–—_=*•·|]*$/u;

/** A sentence, not an item's name: words after a full stop, or too many of them. */
function sentence(text: string): boolean {
  return /\p{Ll}[.!?]\s+\p{Lu}/u.test(text) || text.split(/\s+/).length > 30;
}

function cut(text: string, most: number): string {
  if (text.length <= most) return text;
  const head = text.slice(0, most - 1);
  const space = head.lastIndexOf(' ');
  return `${(space > most / 2 ? head.slice(0, space) : head).replace(/[\s,;:–-]+$/u, '')}…`;
}

/**
 * An item's name or variant as the note shows it, or null when it holds something that never goes in. A name has
 * letters; a size may be digits alone.
 */
function clean(text: string, most: number, excluded: readonly string[], digits = false): string | null {
  const value = text.replace(/\s+/g, ' ').trim().replace(/\s*\.{3}$/u, '…');
  if (!(digits ? /[\p{L}\p{N}]/u : /\p{L}{2}/u).test(value) || NEVER.test(value) || PRICE.test(value) || sentence(value)) return null;
  const compact = value.toUpperCase().replace(/[\s.\-/]/g, '');
  if (excluded.some((number) => number.length >= 6 && compact.includes(number))) return null;
  return cut(value, most);
}

/** The item a quantity line counts: the lines above it, up to a blank line or the item before. */
function itemAbove(lines: readonly string[], index: number, bareQuantity: boolean, excluded: readonly string[]): Omit<EmailNoteItem, 'quantity'> | null {
  if (bareQuantity) {
    // The shop's block: its name, and the variant line under it, with nothing between them and the quantity.
    const block: string[] = [];
    for (let at = index - 1; at >= 0 && block.length < 3; at -= 1) {
      const line = bare(lines[at]!);
      if (SEPARATOR.test(line)) break;
      block.unshift(line);
    }
    if (!block.length || block.length > 2) return null;
    const name = clean(block[0]!, MOST_NAME_LENGTH, excluded);
    if (!name) return null;
    const variant = block[1] ? clean(block[1].replace(VARIANT_LINE, '$1'), MOST_VARIANT_LENGTH, excluded, true) : null;
    return variant ? { name, variant } : { name };
  }
  // A labelled quantity: the name is the nearest line above of two words or more, past its labelled details, the
  // price and the size, with the variant among those details.
  // A gap of two blank lines ends the item: above it is a heading.
  const variants: string[] = [];
  let blank = 0;
  for (let at = index - 1; at >= Math.max(0, index - 10); at -= 1) {
    const line = bare(lines[at]!);
    if (SEPARATOR.test(line)) {
      blank += 1;
      if (blank >= 2) return null;
      continue;
    }
    blank = 0;
    if (LABELLED_QUANTITY.test(line) || BARE_QUANTITY.test(line)) return null;
    if (PRODUCT_CODE.test(line)) continue;
    // "Item: <name>" on its own line names the item the quantity counts.
    const inline = inlineItem(line, excluded);
    if (inline) return variants.length ? { name: inline, variant: cut(variants.join(', '), MOST_VARIANT_LENGTH) } : { name: inline };
    const variant = VARIANT_LINE.exec(line);
    if (variant) {
      const value = clean(variant[1]!, MOST_VARIANT_LENGTH, excluded, true);
      if (value) variants.unshift(value);
      continue;
    }
    if (!BULLET.test(lines[at]!)) {
      if (LABEL_AND_VALUE.test(line) || PRICE.test(line) || DIMENSIONS.test(line) || /^\[.*\]$/.test(line)) continue;
      // An address or a phone number above the quantity: what is above it is no item.
      if (NEVER.test(line)) return null;
      if (line.split(/\s+/).length < 2 || !/\p{L}{2}/u.test(line)) continue;
    }
    const name = clean(line, MOST_NAME_LENGTH, excluded);
    if (!name) return null;
    const labelled = variants.length ? cut(variants.join(', '), MOST_VARIANT_LENGTH) : null;
    return labelled ? { name, variant: labelled } : { name };
  }
  return null;
}

const ITEM_WORDS = String.raw`item|item\s+name|product|product\s+name|article|nom\s+de\s+l'article|artikel|artikelname|produkt|produktname|articolo|artículo|artigo|przedmiot`;
/** "Item name:" alone on its line, as a table prints its label: the item's name is the next line. */
const ITEM_LABEL = new RegExp(String.raw`^(?:${ITEM_WORDS})\s*[:：]$`, 'iu');
/** "Item name: <name>" on one line: the name of the item a quantity below counts. */
const ITEM_INLINE = new RegExp(String.raw`^(?:${ITEM_WORDS})\s*[:：]\s*(\S.*)$`, 'iu');
/** How far below a label its item's quantity can stand. */
const ITEM_BLOCK = 6;

/** The name after an item label on the same line, unless it is a code or a count: "Article: AB-1234", "Item: 1 of 2". */
function inlineItem(line: string, excluded: readonly string[]): string | null {
  const value = ITEM_INLINE.exec(line)?.[1]?.trim();
  if (!value || /^\S*\d\S*$/u.test(value) || !/\p{L}{3}/u.test(value)) return null;
  return clean(value, MOST_NAME_LENGTH, excluded);
}

/**
 * The item a table names under its label, one of it ("Item name:", then the name), when no quantity below counts it:
 * a quantity line reads it itself.
 */
function labelledItem(lines: readonly string[], index: number, excluded: readonly string[]): EmailNoteItem | null {
  const below = lines.slice(index + 1, index + 1 + ITEM_BLOCK).map(bare);
  const at = below.findIndex((line) => !SEPARATOR.test(line));
  if (at < 0 || at > 1 || /[:：]$/u.test(below[at]!)) return null;
  if (below.some((line) => LABELLED_QUANTITY.test(line) || BARE_QUANTITY.test(line))) return null;
  const name = clean(below[at]!, MOST_NAME_LENGTH, excluded);
  return name ? { name, quantity: 1 } : null;
}

function itemsIn(lines: readonly string[], excluded: readonly string[]): EmailNoteItem[] {
  const items: EmailNoteItem[] = [];
  for (const [index, raw] of lines.entries()) {
    const line = bare(raw);
    if (ITEM_LABEL.test(line)) {
      const item = labelledItem(lines, index, excluded);
      if (item) items.push(item);
      continue;
    }
    const labelled = LABELLED_QUANTITY.exec(line);
    const bareQuantity = BARE_QUANTITY.exec(line);
    let item: EmailNoteItem | null = null;
    if (labelled || bareQuantity) {
      const quantity = Number((labelled ?? bareQuantity)![1]);
      const above = itemAbove(lines, index, !labelled, excluded);
      if (above && quantity > 0) item = { ...above, quantity };
    } else {
      const before = QUANTITY_BEFORE.exec(line);
      const after = before ? null : QUANTITY_AFTER.exec(line);
      const name = before ? before[2]! : after?.[1];
      const quantity = Number(before ? before[1] : after?.[2]);
      // An item's own line has two words or more: "Size × 2" or a table's "Total × 1" is none.
      const value = name && name.split(/\s+/).length >= 2 && !DIMENSIONS.test(line) ? clean(name, MOST_NAME_LENGTH, excluded) : null;
      if (value && quantity > 0) item = { name: value, quantity };
    }
    if (item) items.push(item);
  }
  return items;
}

const CODE = String.raw`([A-Z0-9][A-Z0-9-]{2,10}[A-Z0-9])(?![\p{L}\p{N}])`;
/** A pickup or locker code under its label: "Pickup code: 4821", "Abholcode 4821", "code de retrait : 4821". */
const PICKUP_CODE = new RegExp(String.raw`(?:(?:pick-?up|collection|locker|abhol|retrait|afhaal|ophaal|ritiro|recogida|odbioru|uthämtnings|henting|nouto|vyzvednutí|átvételi)[\p{L}-]*\s*(?:code|pin|kod|kód|koodi)|(?:code|pin|kod|kód)\s+(?:de\s+|di\s+|du\s+)?(?:retrait|ritiro|recogida|odbioru|vyzvednutí|retrait\s+du\s+colis))\s*[:：]?\s*${CODE}`, 'iu');
/** A return code under its label. */
const RETURN_CODE = new RegExp(String.raw`(?:(?:return|retour|rücksende|retouren|reso|devolución|devolução|zwrotu|retur)[\p{L}-]*\s*(?:code|pin|kod|kód|koodi)|(?:code|pin)\s+(?:de\s+|di\s+)?(?:retour|reso|devolución|devolução))\s*[:：]?\s*${CODE}`, 'iu');
const RETURN_WORDS = String.raw`return|returns|retourner|retour|retourneren|retourzending|rücksendung|rückgabe|zurücksenden|retoure|reso|restituire|devolver|devolución|devolução|devolver|zwrot|zwrócić|returnera|returnere|palauttaa|vrátit|visszaküld|returna`;
const DAY_WORDS = String.raw`days|jours|tage|tagen|dagen|giorni|días|dias|dni|dagar|dage|dager|päivää|päivän|dní|dnů|nap|napon|zile|дней|дня`;
/** "Return it within 30 days", "30 Tage Rückgaberecht": the days to send it back. */
const RETURN_DAYS = new RegExp(String.raw`(?:${RETURN_WORDS})[^\n.!?]{0,60}?(?<![\d.,])(\d{1,3})(?:[ -]|\s*-?\s*)(?:${DAY_WORDS})(?!\p{L})|(?<![\d.,])(\d{1,3})(?:[ -]|\s*-?\s*)(?:${DAY_WORDS})(?!\p{L})[^\n.!?]{0,40}?(?:${RETURN_WORDS})`, 'iu');
/** A promotion's or a discount's code, never a pickup's. */
const PROMOTION = /promo|discount|rabatt|réduction|remise|korting|sconto|descuento|gutschein|voucher|coupon|\d\s?%/iu;

const ORDER_WORDS = String.raw`order|ordre|bestellung|bestelling|bestellnummer|bestelnummer|ordernummer|auftrag|auftragsnummer|commande|ordine|pedido|orden|zamówienie|zamówienia|objednávka|objednávky|tilaus|rendelés|comanda|comandă|заказ|beställning|bestilling`;
/** The shop's order number under its label, digits among it: "Order #12-3456", "Bestellnummer: 123456". */
const ORDER = new RegExp(String.raw`(?<![\p{L}])(?:${ORDER_WORDS})(?:\s*(?:number|no\.?|nr\.?|nummer|numero|número|n°|nº|id|#))?\s*[:：#]?\s*#?((?=[A-Z0-9-]*\d)[A-Z0-9][A-Z0-9-]{3,22}[A-Z0-9])(?![\p{L}\p{N}])`, 'iu');

/**
 * Reads the note an email gives, from its subject and text, or null when it holds nothing worth one (`saysSomething`).
 * `excluded` are the tracking numbers it names, normalized, which never go in. `said` is what its hidden data says
 * (parcelDelivery.ts): its order number goes in when the words give none, and its expected day.
 */
export function emailNoteOf(subject: string, text: string, excluded: readonly string[] = [], said: SaidInData = {}): EmailNote | null {
  const lines = text.split('\n').slice(0, 600);
  const items = itemsIn(lines, excluded).slice(0, MOST_EMAIL_NOTE_ITEMS);
  // Links are dropped first: their parameters can spell anything.
  const prose = lines.map(bare).join('\n').replace(/(?:https?:\/\/|www\.)\S*/giu, ' ');
  const pickup = PICKUP_CODE.exec(prose);
  const pickupCode = pickup && /\d/.test(pickup[1]!) && !PROMOTION.test(prose.slice(Math.max(0, pickup.index - 40), pickup.index + pickup[0].length))
    ? pickup[1]!.toUpperCase() : undefined;
  const returning = RETURN_CODE.exec(prose);
  const returnCode = returning?.[1] && /\d/.test(returning[1]) ? returning[1].toUpperCase() : undefined;
  const days = RETURN_DAYS.exec(prose);
  const returnDays = days ? Number(days[1] ?? days[2]) : NaN;
  const note: EmailNote = { items };
  if (pickupCode && !excluded.includes(pickupCode)) note.pickupCode = pickupCode;
  if (returnCode && !excluded.includes(returnCode)) note.returnCode = returnCode;
  if (returnDays >= 7 && returnDays <= 365) note.returnDays = returnDays;
  const written = ORDER.exec(`${subject}\n${prose}`)?.[1]?.toUpperCase();
  const order = written ?? said.order;
  if (order && !excluded.includes(order.replace(/-/g, ''))) note.order = order;
  if (said.expectedDay && DAY.test(said.expectedDay)) note.expectedDay = said.expectedDay;
  if (!saysSomething(note)) return null;
  if (note.order && !written) said.onSaid?.('order');
  if (note.expectedDay) said.onSaid?.('expectedDay');
  return fitted(note);
}

/**
 * Whether a note tells the reader something of its parcel's own: an item, a pickup or return code, the day it is
 * expected, or the order number beside the days to return it. The days alone are any shop's boilerplate, and an order
 * number alone is no note.
 */
function saysSomething(note: EmailNote): boolean {
  return note.items.length > 0 || Boolean(note.pickupCode || note.returnCode || note.expectedDay || (note.order && note.returnDays));
}

/** The note's lines as the page shows them, in the email's words; the apps add their own labels for the rest. */
export function itemLine({ name, quantity, variant }: EmailNoteItem): string {
  return `${quantity} × ${name}${variant ? `, ${variant}` : ''}`;
}

/** A stored note read back, keeping only what has a known shape; null when nothing does. */
export function storedEmailNote(value: unknown): EmailNote | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const stored = value as Record<string, unknown>;
  const text = (field: unknown) => (typeof field === 'string' && field.trim() ? field : undefined);
  const items = (Array.isArray(stored.items) ? stored.items : []).flatMap((item: unknown) => {
    if (!item || typeof item !== 'object') return [];
    const { name, quantity, variant } = item as Record<string, unknown>;
    if (typeof name !== 'string' || !name.trim() || typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) return [];
    return [{ name, quantity, ...(text(variant) ? { variant: text(variant)! } : {}) }];
  });
  const note: EmailNote = { items };
  for (const key of ['order', 'pickupCode', 'returnCode'] as const) if (text(stored[key])) note[key] = text(stored[key]);
  if (typeof stored.returnDays === 'number' && Number.isInteger(stored.returnDays)) note.returnDays = stored.returnDays;
  if (typeof stored.expectedDay === 'string' && DAY.test(stored.expectedDay)) note.expectedDay = stored.expectedDay;
  return saysSomething(note) ? note : null;
}

/**
 * A later email's note added to the one the parcel has: its new items, up to the limits, and the codes and the order
 * number the first note lacked. What the first email said stays, but for the day it is expected: the later email's.
 */
export function mergeEmailNotes(stored: EmailNote | null, read: EmailNote): EmailNote {
  if (!stored) return fitted({ ...read, items: [...read.items] });
  const seen = new Set(stored.items.map(itemLine));
  const items = [...stored.items, ...read.items.filter((item) => !seen.has(itemLine(item)))].slice(0, MOST_EMAIL_NOTE_ITEMS);
  const merged: EmailNote = { items };
  for (const key of ['order', 'pickupCode', 'returnDays', 'returnCode'] as const) {
    const value = stored[key] ?? read[key];
    if (value !== undefined) (merged as unknown as Record<string, unknown>)[key] = value;
  }
  const expectedDay = read.expectedDay ?? stored.expectedDay;
  if (expectedDay) merged.expectedDay = expectedDay;
  return fitted(merged);
}

/** Drops the last items until the note fits MOST_EMAIL_NOTE_LENGTH. */
function fitted(note: EmailNote): EmailNote {
  const length = () => note.items.reduce((sum, item) => sum + itemLine(item).length + 1, 0)
    + (note.order?.length ?? 0) + (note.pickupCode?.length ?? 0) + (note.returnCode?.length ?? 0) + (note.expectedDay?.length ?? 0) + 40;
  while (note.items.length > 1 && length() > MOST_EMAIL_NOTE_LENGTH) note.items.pop();
  return note;
}
