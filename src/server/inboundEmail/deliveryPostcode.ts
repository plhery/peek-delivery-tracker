import 'server-only';

/**
 * The delivery postcode an email gives, for a carrier that finds a parcel only with it (GLS Germany, which also tracks
 * Belgium's GLS parcels): its delivery address, under a label such as "Delivery address", "Leveradres" or "Adresse de
 * livraison", or under the recipient's heading a carrier's notice prints beside the sender's ("Empfänger"); or, in an email forwarded by hand, the address in the signature of the reader who forwarded it, when it
 * names its country ("(BE)", "Belgium", "B-1000"). A business forwarding its supplier's notice has its goods delivered
 * there. The sender's own address, in its footer, is never read: a shop's email names it under no delivery label (a
 * sentence that says "delivered to the address you gave us" heads no address), and a forwarder's signature stands above
 * the forwarded part. Null when the email gives none, or two that differ.
 */
export interface DeliveryPostcode {
  postcode: string;
  /** Its country (ISO 3166-1), or "" when the address doesn't name one. */
  country: string;
}

/** An email's lines are read this far, and no line further: an address sits near the top or under its label. */
const MOST_LINES = 600;
const MOST_LINE_LENGTH = 300;
/** An address's lines under its label, the label's own line first. */
const ADDRESS_LINES = 7;

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Labels of a delivery address, in the languages Peek speaks and Dutch, folded. */
const DELIVERY_LABEL = new RegExp(String.raw`(?<![\p{L}])(?:${[
  'delivery address', 'shipping address', 'ship to', 'deliver to', 'delivering to', 'shipping to', 'delivered to',
  'leveradres', 'afleveradres', 'leveringsadres', 'verzendadres', 'bezorgadres', 'afleveringsadres',
  'adresse de livraison', 'livraison a', 'livre a', 'adresse d\'expedition',
  'lieferadresse', 'lieferanschrift', 'versandadresse', 'zustelladresse', 'liefern an', 'geliefert an',
  'direccion de entrega', 'direccion de envio', 'enviar a', 'indirizzo di consegna', 'indirizzo di spedizione', 'spedire a',
  'adres dostawy', 'adres wysylki', 'adres do wysylki', 'morada de entrega', 'endereco de entrega', 'endereco de envio',
].map((label) => label.replace(/ /g, String.raw`\s+`)).join('|')})(?![\p{L}])`, 'u');

/** Labels of another address, which ends a delivery address's lines: a bill's, a sender's or a pickup point's. */
const OTHER_LABEL = new RegExp(String.raw`(?<![\p{L}])(?:${[
  'billing', 'invoice', 'bill to', 'factuur', 'facturatie', 'factuuradres', 'facturation', 'adresse de facturation',
  'rechnung', 'rechnungsadresse', 'facturacion', 'fatturazione', 'faktur', 'faturacao', 'sender', 'afzender',
  'expediteur', 'absender', 'versender', 'shipper', 'remitente', 'mittente', 'nadawca', 'remetente', 'return address',
  'retouradres',
].map((label) => label.replace(/ /g, String.raw`\s+`)).join('|')})(?![\p{L}])`, 'u');

/**
 * The recipient's heading, as a carrier's notice prints it beside the sender's ("Empfänger" under "Versender" in GLS
 * Germany's), folded: a delivery address's label only when it is its line's whole or stands before a colon, since the
 * word opening a sentence ("Empfänger nicht angetroffen") heads no address.
 */
const RECIPIENT_LABEL = new RegExp(String.raw`^[\s>*|-]*(?:${[
  'empfanger', 'empfaenger', 'recipient', 'destinataire', 'ontvanger', 'destinatario', 'odbiorca',
].join('|')})\s*(?::|$)`, 'u');

/**
 * Country names in the address languages Peek meets most, folded, by ISO code. A country's name in its own language
 * and in the languages around it.
 */
const COUNTRY_NAMES: Readonly<Record<string, readonly string[]>> = {
  BE: ['belgium', 'belgie', 'belgique', 'belgien', 'belgio', 'belgica', 'belgia'],
  NL: ['netherlands', 'the netherlands', 'nederland', 'pays-bas', 'niederlande', 'paesi bassi', 'paises bajos', 'holandia'],
  LU: ['luxembourg', 'luxemburg', 'lussemburgo', 'luxemburgo', 'luksemburg'],
  DE: ['germany', 'deutschland', 'allemagne', 'duitsland', 'germania', 'alemania', 'alemanha', 'niemcy'],
  FR: ['france', 'frankrijk', 'frankreich', 'francia', 'franca', 'francja'],
  AT: ['austria', 'osterreich', 'autriche', 'oostenrijk'],
  CH: ['switzerland', 'schweiz', 'suisse', 'svizzera', 'zwitserland', 'suiza', 'suica', 'szwajcaria'],
  ES: ['spain', 'espana', 'espagne', 'spanien', 'spanje', 'spagna', 'espanha', 'hiszpania'],
  PT: ['portugal', 'portogallo', 'portugalia'],
  IT: ['italy', 'italia', 'italie', 'italien', 'wlochy'],
  PL: ['poland', 'polska', 'pologne', 'polen', 'polonia'],
};
const spaced = (name: string) => name.replace(/[-\s]+/g, ' ');
const COUNTRY_OF_NAME = new Map(Object.entries(COUNTRY_NAMES).flatMap(([code, names]) => names.map((name) => [spaced(name), code] as const)));
const COUNTRY_NAME = new RegExp(String.raw`(?<![\p{L}])(${[...COUNTRY_OF_NAME.keys()].sort((a, b) => b.length - a.length)
  .map((name) => name.replace(/ /g, String.raw`[-\s]+`)).join('|')})(?![\p{L}])`, 'u');
/** The letters some addresses put before a postcode for its country: "B-1000", "D-10115", "L-1234". */
const COUNTRY_PREFIXES: Readonly<Record<string, string>> = { B: 'BE', BE: 'BE', NL: 'NL', L: 'LU', LU: 'LU', D: 'DE', DE: 'DE',
  F: 'FR', FR: 'FR', A: 'AT', AT: 'AT', CH: 'CH', E: 'ES', ES: 'ES', P: 'PT', PT: 'PT', I: 'IT', IT: 'IT', PL: 'PL' };

/** Each country's postcodes, whole. */
const POSTCODE_SHAPES: Readonly<Record<string, RegExp>> = {
  BE: /^[1-9]\d{3}$/, LU: /^\d{4}$/, AT: /^[1-9]\d{3}$/, CH: /^[1-9]\d{3}$/, NL: /^[1-9]\d{3} ?[A-Z]{2}$/,
  DE: /^\d{5}$/, FR: /^\d{5}$/, ES: /^\d{5}$/, IT: /^\d{5}$/, PT: /^\d{4}-\d{3}$/, PL: /^\d{2}-\d{3}$/,
};

/**
 * A postcode and the town after it on one line: "1000 Brussel", "B-1000 Brussel", "1012 AB Amsterdam",
 * "1000-001 Lisboa", "00-950 Warszawa". A year in a date ("18 november 2026 om") is followed by no town.
 */
const POSTCODE_TOWN = /(?:^|[\s,;(-])(?:([A-Z]{1,2})-)?(\d{4} ?[A-Z]{2}|\d{4}-\d{3}|\d{2}-\d{3}|\d{4,5})\s+(?=\p{Lu}[\p{L}'.-]{1,})/u;
/**
 * A postcode and a town in lower case, alone on their line, as a reader types their own address ("75011 paris"):
 * read only beside the country the line or the next names.
 */
const POSTCODE_LOWER_TOWN = /^[\s,;(]*(?:([A-Z]{1,2})-)?(\d{4} ?[A-Z]{2}|\d{4}-\d{3}|\d{2}-\d{3}|\d{4,5})\s+\p{Ll}[\p{L}'. -]{1,40}(?:\(\s*[A-Z]{2}\s*\))?$/u;
/** A time or a copyright says the line is a date's or a footer's, not an address's. */
const NOT_ADDRESS = /\d{1,2}:\d{2}|©|\(c\)\s*\d{4}|copyright/iu;

/** The country a line names: a two-letter code in brackets, a name, or the postcode's prefix. */
function countryOf(line: string, prefix: string | undefined): string {
  const bracketed = /\(\s*([A-Z]{2})\s*\)/.exec(line)?.[1];
  if (bracketed && POSTCODE_SHAPES[bracketed]) return bracketed;
  const named = COUNTRY_NAME.exec(fold(line))?.[1];
  if (named) return COUNTRY_OF_NAME.get(spaced(named)) ?? '';
  return prefix ? COUNTRY_PREFIXES[prefix] ?? '' : '';
}

/** The postcode on a line, with the country the line or the next names, or null. */
function postcodeOn(line: string, next: string): DeliveryPostcode | null {
  if (NOT_ADDRESS.test(line)) return null;
  const lower = POSTCODE_TOWN.test(line) ? null : POSTCODE_LOWER_TOWN.exec(line.trim());
  const found = lower ?? POSTCODE_TOWN.exec(line);
  if (!found) return null;
  const postcode = found[2]!.toUpperCase();
  const country = countryOf(line, found[1]) || (POSTCODE_TOWN.test(next) ? '' : countryOf(next, undefined));
  if (lower && !country) return null;
  if (country && !POSTCODE_SHAPES[country]!.test(postcode)) return null;
  if (!country && found[1]) return null;
  return { postcode, country };
}

/** One postcode, or null when there are none or two that differ. */
function single(found: readonly DeliveryPostcode[]): DeliveryPostcode | null {
  const postcodes = new Set(found.map(({ postcode }) => postcode.replace(' ', '')));
  if (postcodes.size !== 1) return null;
  return found.find(({ country }) => country) ?? found[0]!;
}

/**
 * Whether a delivery label heads the lines under it: it ends its line, opens it, or stands before a colon or a comma
 * that leads on ("will be delivered to the following address:", "delivered to Alex Example,"). In a sentence of its own,
 * as "Your parcel will be delivered to the address you gave us.", only its own line can hold the address: the lines
 * below may be the shop's footer.
 */
function headsLines(before: string, after: string): boolean {
  return !after.trim() || /:|,\s*$/.test(after) || (!/\p{L}/u.test(before) && !/[.!?]\s*$/.test(after));
}

/** The postcodes of the delivery addresses under their labels. */
function labelledPostcodes(lines: readonly string[]): DeliveryPostcode[] {
  const found: DeliveryPostcode[] = [];
  lines.forEach((line, index) => {
    const folded = fold(line);
    const label = DELIVERY_LABEL.exec(folded) ?? RECIPIENT_LABEL.exec(folded);
    if (!label) return;
    // The label's line after it, then the lines below, until another address's label.
    const after = line.slice(label.index + label[0].length);
    const block = [after, ...headsLines(folded.slice(0, label.index), after) ? lines.slice(index + 1, index + ADDRESS_LINES) : []];
    for (const [offset, candidate] of block.entries()) {
      const next = fold(candidate);
      if (offset > 0 && (OTHER_LABEL.test(next) || DELIVERY_LABEL.test(next) || RECIPIENT_LABEL.test(next))) break;
      const postcode = postcodeOn(candidate, block[offset + 1] ?? '');
      if (postcode) {
        found.push(postcode);
        break;
      }
    }
  });
  return found;
}

/** Lines that open a message forwarded or quoted below the forwarder's own words, folded. */
const FORWARD_START = new RegExp(String.raw`^[\s>*-]*(?:${[
  String.raw`(?:from|van|de|von|da|od)\s*:`,
  String.raw`-{2,}\s*(?:forwarded|original|doorgestuurd|oorspronkelijk|message|nachricht|mensaje|messaggio|wiadomosc|mensagem)`,
  String.raw`begin\s+(?:forwarded|doorgestuurd)`, String.raw`debut\s+du\s+message`, String.raw`anfang\s+der\s+weitergeleiteten`,
  String.raw`inicio\s+del\s+mensaje`, String.raw`inizio\s+messaggio`, String.raw`inicio\s+da\s+mensagem`,
  String.raw`(?:on|op|le|am|el|il|em|w\s+dniu)\s.{0,200}?(?:\d{1,2}:\d{2}|@)`,
].join('|')})`, 'u');

/**
 * The postcode in the signature of a reader who forwarded the email by hand: the lines above the forwarded or quoted
 * message (the first is the subject), with a country they name. None in an email no reader wrote above.
 */
function forwarderPostcodes(lines: readonly string[]): DeliveryPostcode[] {
  const start = lines.findIndex((line, index) => index > 0 && FORWARD_START.test(fold(line)));
  if (start < 0) return [];
  return lines.slice(1, start).flatMap((line, index, own) => {
    const postcode = postcodeOn(line, own[index + 1] ?? '');
    return postcode?.country ? [postcode] : [];
  });
}

/** The delivery postcode `text` (an InboundMail's) gives, or null. */
export function deliveryPostcode(text: string): DeliveryPostcode | null {
  const lines = text.split('\n', MOST_LINES).map((line) => line.slice(0, MOST_LINE_LENGTH));
  const labelled = labelledPostcodes(lines);
  if (labelled.length) return single(labelled);
  return single(forwarderPostcodes(lines));
}
