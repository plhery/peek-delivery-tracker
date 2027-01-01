import type { CarrierId } from '../../types';

/*
 * The carriers' page carries all of them, over three thousand, as one text of a line each: a list of objects would weigh
 * several times as much. `packedCarriers` writes it on the server and `unpackedCarriers` reads it in the browser.
 */

/** What a carrier wants, or has to say: each is a letter of the packed line. */
const TRAITS = { postcode: 'p', postcodeHelps: 'q', phone: 't', phoneHelps: 'u', limited: 'l' } as const;
type Trait = keyof typeof TRAITS;

export interface ListedCarrier {
  id: CarrierId;
  name: string;
  /** Its colour in the catalog, `#` and six digits. */
  color: string;
  /** Its name and id as the search compares them: no accents, spaces or signs. */
  words: readonly [string, string];
  traits: ReadonlySet<Trait>;
}

/** The carriers most shops know, first on the page. The others follow by name. */
const WELL_KNOWN = [
  'swiss-post', 'dhl', 'ups', 'la-poste', 'inpost', 'postnord', 'poste-italiane', 'chronopost', 'quickpac', 'gls-de', 'mondial-relay', 'dpd-group',
  'spring-gds', 'fedex', 'royal-mail', 'usps',
];

const plain = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const searched = (text: string) => plain(text).replace(/[^\p{L}\p{N}]+/gu, '');
/** The id most carriers have: their name in small letters, with dashes. */
const usualId = (name: string) => plain(name).replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '');

export function packedCarriers(carriers: readonly {
  id: string; name: string; color: string; send: readonly { field: 'postcode' | 'phone_last4'; required: boolean }[]; limited: boolean;
}[]): string {
  const place = (id: string) => (WELL_KNOWN.includes(id) ? WELL_KNOWN.indexOf(id) : WELL_KNOWN.length);
  return [...carriers].sort((a, b) => place(a.id) - place(b.id) || a.name.localeCompare(b.name, 'en')).map(({ id, name, color, send, limited }) => {
    const traits = send.map(({ field, required }) => TRAITS[`${field === 'postcode' ? 'postcode' : 'phone'}${required ? '' : 'Helps'}`]).join('') + (limited ? TRAITS.limited : '');
    return [name, id === usualId(name) ? '' : id, color.replace('#', ''), traits].join('\t').trimEnd();
  }).join('\n');
}

export function unpackedCarriers(packed: string): ListedCarrier[] {
  return packed.split('\n').map((line) => {
    const [name = '', written, color = '', letters = ''] = line.split('\t');
    const id = (written || usualId(name)) as CarrierId;
    return { id, name, color: `#${color}`, words: [searched(name), searched(id)], traits: new Set((Object.keys(TRAITS) as Trait[]).filter((trait) => letters.includes(TRAITS[trait]))) };
  });
}

export type Shown = 'all' | 'postcode' | 'limited';

/** The carriers of a search, those whose name starts with it first. */
export function foundCarriers(carriers: readonly ListedCarrier[], query: string, shown: Shown): readonly ListedCarrier[] {
  const wanted = shown === 'all' ? carriers : carriers.filter(({ traits }) => traits.has(shown));
  const words = searched(query);
  if (!words) return wanted;
  const found = wanted.filter((carrier) => carrier.words.some((text) => text.includes(words)));
  const first = (carrier: ListedCarrier) => carrier.words.some((text) => text.startsWith(words));
  return [...found.filter(first), ...found.filter((carrier) => !first(carrier))];
}

/** What to send a carrier's parcel with. */
export function sentWith({ traits }: ListedCarrier): string {
  const more = [traits.has('postcode') && 'postcode', traits.has('phone') && 'phone digits'].filter(Boolean);
  return more.length === 2 ? `Number, ${more.join(' and ')}` : ['Number', ...more].join(' and ');
}

/** What is good to know of a carrier, when something is. */
export function goodToKnow({ traits }: ListedCarrier): string | null {
  if (traits.has('limited')) return 'Not always, daily limit';
  if (traits.has('postcodeHelps')) return 'A postcode shows more';
  return traits.has('phoneHelps') ? 'Phone digits show more' : null;
}
