import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CARRIER_CATALOG, CARRIER_IDS, carrierTrackingNumber, normalizeTrackingNumber, parseTrackingInput, TRACKING_CANDIDATE_PATTERNS,
  TRACKING_LINK_RULES, countryTimeZone,
} from 'universal-parcel-scraper';
import {
  AMBIGUOUS_CARRIER_BRANDS, CARRIER_NAME_ALIASES, brandNameCountry, carrierBrand, carrierIdFromName, carrierNameKey,
} from 'universal-parcel-scraper/app';
import { readBrandData, renderBrandJson } from './generate-brand.mjs';
import {
  infoPlistStrings, intentStrings, keysNamingOnlyTheIPhone, keysWithoutAMacVariant, nativeLocalizationReferences, nativeSwiftSources,
} from './native-localization.mjs';
import { readLocalizationCatalogs } from './localization-catalog.mjs';

const root = path.resolve(import.meta.dirname, '..');
const languages = readLocalizationCatalogs(path.join(root, 'shared', 'locales'));
const trackingMessagesSource = fs.readFileSync(path.join(root, 'shared', 'tracking-messages.json'), 'utf8');
const trackingMessages = JSON.parse(trackingMessagesSource);
for (const message of Object.values(trackingMessages.events)) {
  const text = languages.en[message.key];
  if (!text) throw new Error(`Missing tracking message translation: ${message.key}`);
  const variables = [...text.matchAll(/\{\{([^}]+)\}\}/g)].map(match => match[1]).sort();
  if (JSON.stringify(variables) !== JSON.stringify(Object.keys(message.variables).sort())) {
    throw new Error(`Invalid tracking message variables: ${message.key}`);
  }
}
for (const key of Object.values(trackingMessages.failures)) {
  if (!languages.en[key]) throw new Error(`Missing tracking failure translation: ${key}`);
}

const swiftSource = nativeSwiftSources(path.join(root, 'ios'));
const referencedKeys = nativeLocalizationReferences(swiftSource, Object.keys(languages.en));
const missingNativeReferences = [...referencedKeys].filter((key) => !(key in languages.en));
if (missingNativeReferences.length) {
  throw new Error(
    `Native localization references are missing from the generated catalog: ${missingNativeReferences.sort().join(', ')}`,
  );
}

const iPhoneOnly = keysNamingOnlyTheIPhone(referencedKeys, languages);
if (iPhoneOnly.length) {
  throw new Error(`The app also runs on iPad: give these keys an .ipad variant: ${iPhoneOnly.join(', ')}`);
}
const withoutMac = keysWithoutAMacVariant(referencedKeys, languages);
if (withoutMac.length) {
  throw new Error(`The app also runs on a Mac: give these keys a .mac variant: ${withoutMac.join(', ')}`);
}

const resources = path.join(root, 'ios', 'PeekDeliveryTracker', 'Resources');
const contract = JSON.parse(fs.readFileSync(path.join(root, 'contracts', 'openapi.json'), 'utf8'));
const apiFixture = JSON.parse(fs.readFileSync(
  path.join(root, 'contracts', 'fixtures', 'delivery-api.json'),
  'utf8',
));
// What the parcel map shows up close: the tiles the web map reads one by one, here one after the other behind a
// first line that says where each one starts.
function worldDetailPack() {
  const { degrees, precision, tiles } = JSON.parse(fs.readFileSync(path.join(root, 'src', 'components', 'map', 'detail.json'), 'utf8'));
  const places = {};
  const parts = [];
  let offset = 0;
  for (const key of tiles) {
    const tile = fs.readFileSync(path.join(root, 'public', 'atlas', `${key}.bin`));
    places[key] = [offset, tile.length];
    offset += tile.length;
    parts.push(tile);
  }
  return Buffer.concat([Buffer.from(`${JSON.stringify({ degrees, precision, tiles: places })}\n`), ...parts]);
}

// Synthetic numbers with hyphens in the shapes that carriers' trackers need whole (a Tiui folio, a JRS Express
// reference, the order references of IQ Fulfillment, ZMC Express, Pošta bez hranic and the NextSLS forwarders),
// with spaces, dashes, unseen marks, full-width characters, case and length around them.
const HYPHENATED_INPUTS = [
  '12-345-678901', ' 12 - 345-678901 ', '1234567-89', '000-12', 'ab12cd-1', 'AB12–CD34', '1234-ab12', '--ab12--cd--',
  'ab_12-3', 'a-1', 'ab12.cd-34', 'AB12CD34', 'XY2601-552', '12345-ABCDEFGHIJKLMNOP', '１２３４-ab12',
  '12–345－678901', 'ＳＦ１２３４－５６７８', '1234ー5678', '1234\u20115678\u201391', '1234\u00a05678\u202f91', '12345\u00ad67891',
  '\u202a1234567891\u202c', '1234567891\u200b', '1Z999AA1–0123—4567−84',
  `1-${'2'.repeat(63)}`,
];
// Synthetic typing slips that the scraper's normalizeTrackingNumber repairs: a number pasted twice (but not one character
// repeated, nor a checked barcode whose halves repeat), a letter O typed for a zero and a zero for a letter O in the
// shapes it names, and the near misses it leaves as typed.
const TYPED_SLIPS = [
  'AB1234567890AB1234567890', 'ab12 3456 7890 ab12-3456-7890', 'AAAAAAAAAAAAAAAAAAAA', '00728838220072883822',
  'JDO10123456789012345', 'JJDO10123456789012345J', 'JRTO1234567890MM', 'JRT12345O7890MM', 'GFUSO1234567890123',
  'GFCAO1234567890123', 'ADOBC123456789012', 'AD0BC12345678901O', 'JSEA01234567890YQ', 'JSEAB12345O7890YQ',
  'WNBAA12345O7890YQ', 'BR1234567890O2A', 'R0123456785AT', 'P0123456785AT', 'RAO23456782IR', 'RAO23456789IR',
  'RAO23456782IRRAO23456782IR',
];
// Synthetic DPD shipment ids, which DPD Germany reads as the parcel number inside: typed, spaced, pasted twice, on a leap
// day, and the near misses (a day that isn't one, another century, another prefix, a digit more) it leaves as they are.
const DPD_SHIPMENT_IDS = [
  'B2C0999999999998020261208', 'b2c 09999999999980 20261208', 'MPS0999999999998020260229', 'EXP0999999999998020280229',
  'MPS0999999999998019991208', 'ABC0999999999998020261208', 'EXP09999999999980202612081',
  `B2C0999999999998020261208${' '.repeat(20)}B2C0999999999998020261208`,
];
const NUMBER_INPUTS = [...HYPHENATED_INPUTS, ...TYPED_SLIPS, ...DPD_SHIPMENT_IDS];
// A carrier's name as the scraper looks it up.
const nameKey = carrierNameKey;

// The region names, their clocks and the brands' networks read with them, as Reading.json has them, when this Node
// reads regions from the system's ICU (Homebrew's does). The scraper reads region names from Node's ICU at run time, and
// the system's ICU names some otherwise than the one in Node's own builds, which CI and the server run, so only those
// write them.
function writtenRegionNames() {
  if (!process.config.variables.icu_system) return undefined;
  const written = fs.existsSync(path.join(resources, 'Reading.json'))
    ? JSON.parse(fs.readFileSync(path.join(resources, 'Reading.json'), 'utf8')).carrierNames
    : undefined;
  if (!written?.countries) return undefined;
  console.warn(`Kept Reading.json's region names: this Node reads them from the system's ICU ${process.versions.icu}.`);
  const { brandNetworks, countries, regions, countryZones } = written;
  return { brandNetworks, countries, regions, countryZones };
}

// The countries a carrier name can end with, as the scraper reads them (`countryQualified`): every region's English
// name, and the short forms, by name key; the two-capital codes; and the clock of each country that keeps one.
function carrierNameCountries() {
  const english = new Intl.DisplayNames(['en'], { type: 'region' });
  const current = (code) => new Intl.Locale(`und-${code}`).region ?? code;
  const codes = Array.from({ length: 26 * 26 }, (_, index) => String.fromCharCode(65 + Math.floor(index / 26), 65 + (index % 26)));
  const countries = new Map([
    ...codes.map((code) => [nameKey(english.of(code) ?? ''), current(code)]).filter(([name, code]) => name !== '' && name !== code.toLowerCase()),
    ['uk', 'GB'], ['usa', 'US'],
  ]);
  const regions = Object.fromEntries(codes.filter((code) => english.of(code) !== code).map((code) => [code, current(code)]));
  // The scraper reads the same names: a brand followed by each reads as that country, but for names longer than the
  // three words it tries.
  for (const code of codes) {
    for (const name of [english.of(code) ?? '', code]) {
      const country = countries.get(nameKey(name)) ?? regions[name];
      if (!country || name.replace(/[()]/g, ' ').trim().split(/\s+/).length > 3) continue;
      if (brandNameCountry(`GLS ${name}`)?.country !== country) throw new Error(`The scraper reads "GLS ${name}" otherwise than as ${country}`);
    }
  }
  const zones = Object.fromEntries([...new Set([...countries.values(), ...Object.values(regions)])].sort()
    .map((code) => [code, countryTimeZone(code)]).filter(([, zone]) => zone));
  return {
    countries: Object.fromEntries([...countries].sort(([left], [right]) => left.localeCompare(right))),
    regions,
    countryZones: zones,
  };
}

// The names a label can give a carrier by, as the scraper's parser reads them: each brand's networks, which the brand
// named bare stands for, and its one network in each country; the names that stand for no one carrier; the names
// whose carrier is not the one the catalog's names give it alone, the scraper's own and those found among the words of
// the catalog's names; and the countries a name can end with. Both apps look the rest up in the catalog's names and
// other names.
function carrierNames() {
  const carriers = contract['x-carriers'];
  const brands = {};
  for (const id of Object.keys(carriers).sort()) {
    const brand = carrierBrand(id);
    if (brand) (brands[brand] ??= []).push(id);
  }
  const named = new Map();
  for (const [id, carrier] of Object.entries(carriers)) {
    if (id === 'unknown') continue;
    for (const name of [carrier.displayName, ...(carrier.aliases ?? [])]) named.set(nameKey(name), (named.get(nameKey(name)) ?? new Set()).add(id));
  }
  const words = new Set();
  for (const [id, carrier] of Object.entries(carriers)) {
    for (const name of [carrier.displayName, ...(carrier.aliases ?? []), id.replaceAll('-', ' ')]) {
      const parts = name.split(/[\s-]+/).filter(Boolean);
      for (let start = 0; start < parts.length; start++) {
        for (let end = start + 1; end <= Math.min(parts.length, start + 3); end++) words.add(parts.slice(start, end).join(' '));
      }
    }
  }
  const ambiguous = [...AMBIGUOUS_CARRIER_BRANDS].sort();
  const aliases = {};
  const own = (key) => (ambiguous.includes(key) || named.get(key)?.size !== 1 ? undefined : [...named.get(key)][0]);
  for (const [key, carrier] of Object.entries(CARRIER_NAME_ALIASES)) {
    if (!carriers[carrier]) throw new Error(`The scraper names ${key} as ${carrier}, which the catalog doesn't have`);
    if (carrier !== own(key)) aliases[key] = carrier;
  }
  for (const name of words) {
    const key = nameKey(name);
    const carrier = carrierIdFromName(name);
    if (carrier && carrier !== own(key)) aliases[key] = carrier;
  }
  const kept = writtenRegionNames();
  if (kept) {
    return {
      brands: Object.fromEntries(Object.entries(brands).sort(([left], [right]) => left.localeCompare(right))),
      ambiguous,
      aliases: Object.fromEntries(Object.entries(aliases).sort(([left], [right]) => left.localeCompare(right))),
      ...kept,
    };
  }
  const { countries, regions, countryZones } = carrierNameCountries();
  // A brand named bare or as a group with a country after it stands for the brand's one network there that keeps the
  // country's clock or is based there (`brandNetwork`), when the brand itself names no carrier. Asked of a name the
  // catalog doesn't give a carrier whole ("DPD AT" is DPD Austria's other name); when the catalog has every such name,
  // no name asks.
  const taken = (name) => {
    const key = nameKey(name);
    return !ambiguous.includes(key) && (Object.hasOwn(aliases, key) || named.get(key)?.size === 1);
  };
  const tails = new Map();
  for (const [tail, code] of [...Object.entries(countries), ...Object.entries(regions)]) tails.set(code, [...(tails.get(code) ?? []), tail]);
  const brandNetworks = {};
  for (const brand of Object.keys(brands).sort()) {
    if (carrierIdFromName(brand)) continue;
    const bases = [brand, `${brand} group`].filter((base) => base === brand || !taken(base));
    for (const code of Object.keys(countryZones)) {
      const name = bases.flatMap((base) => (tails.get(code) ?? []).map((tail) => `${base} ${tail}`)).find((candidate) => !taken(candidate));
      const carrier = name && carrierIdFromName(name);
      if (carrier) (brandNetworks[brand] ??= {})[code] = carrier;
    }
  }
  return {
    brands: Object.fromEntries(Object.entries(brands).sort(([left], [right]) => left.localeCompare(right))),
    ambiguous,
    aliases: Object.fromEntries(Object.entries(aliases).sort(([left], [right]) => left.localeCompare(right))),
    brandNetworks,
    countries,
    regions,
    countryZones,
  };
}

// What the scraper's carrierTrackingNumber gives for these inputs under every carrier of the catalog: the number each input
// normalizes to, and the carriers that keep another, which the iPhone's and Android's ports replay. Also the NextSLS
// forwarders, which the ports read here: the carriers that keep a reference with an underscore, as only a NextSLS
// tracker's does, so the list follows the scraper's at each adoption.
function carrierNumberVectors() {
  const carriers = Object.keys(contract['x-carriers']).sort();
  const kept = {};
  for (const carrier of carriers) {
    const own = Object.fromEntries(NUMBER_INPUTS.flatMap((input) => {
      const number = carrierTrackingNumber(input, carrier);
      return number === normalizeTrackingNumber(input) ? [] : [[input, number]];
    }));
    if (Object.keys(own).length) kept[carrier] = own;
  }
  return {
    nextSls: carriers.filter((carrier) => carrierTrackingNumber('ab_12-3', carrier) === 'AB_12-3'),
    normalized: Object.fromEntries(NUMBER_INPUTS.map((input) => [input, normalizeTrackingNumber(input)])),
    kept,
  };
}

const NOTHING_LINKS = Array.from({ length: 200 },
  (_, index) => `https://example.com/${String.fromCharCode(97 + Math.floor(index / 26), 97 + (index % 26))}`);
const TNT_LINK = 'https://www.tnt.com/track?cons=12345678&searchType=CON';

// Synthetic inputs the scraper's tests lack, replayed with theirs.
const APP_PARSE_INPUTS = [
  // Links whose query or fragment has an escape that does not decode (a lone %, %ZZ, a byte that is not UTF-8), which
  // name nothing when a rule reads that part.
  'https://www.tnt.com/track?cons=12345678&searchType=CON&source=50%',
  'https://www.tnt.com/track?cons=12345678&searchType=CON&source=%ZZ',
  'https://www.tnt.com/track?cons=12345678&searchType=CON&source=%E9',
  'https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation?TrackID=H1234567890123456#%E9',
  'https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation#H1234567890123456&x=%',
  'https://www.royalmail.com/track-your-item?x=%ZZ#/tracking-results/ZZ123456785GB',
  'https://www.royalmail.com/track-your-item?trackNumber=ZZ123456785GB#%',
  'https://auspost.com.au/mypost/track#/search?lang=en&id=33ZZZ0000001&q=100%',
  // A paste reads its first 200 distinct links, those with a scheme before those without, and leaves the rest to the
  // text read after them, which finds no number in TNT's link: the 201st names nothing, the 200th does, a link met
  // again counts once, and a bare link written first comes after the others.
  [...NOTHING_LINKS, TNT_LINK].join('\n'),
  [...NOTHING_LINKS.slice(0, 199), TNT_LINK].join('\n'),
  [...Array(250).fill(NOTHING_LINKS[0]), TNT_LINK].join('\n'),
  [TNT_LINK.replace('https://', ''), ...NOTHING_LINKS].join('\n'),
  // Carrier names followed by a country, the country's name or code: a carrier the catalog names, or a brand's one
  // network there, when its clock or home is that country's; a known name that names no carrier still introduces the
  // number.
  'GLS Group NL tracking number: 001023900321',
  'Your GLS Group FR tracking number 12345678901',
  'GLS (NL) tracking number: 001023900321',
  'Bpost Belgium tracking number: 000000000001628500108042',
  'Austrian Post Austria tracking number: 000000000001628500108042',
  'Royal Mail UK tracking number: 999092022A123456',
  'Chronopost France tracking number: 00161403845251',
  'Poste Italiane Italy tracking number: 000300341374',
  'GLS Belgium: 12345678901',
  'CTT Spain: 12345678901',
  // Numbers with a long dash, a mark no reader sees or full-width characters in them or beside them, as the scraper's
  // plainText.test.ts has them.
  'AB12–CD34',
  '１２３４-ab12',
  'Your tracking number is 1234567891—keep it.',
  'Sendungsnummer 1234567891–Zustellung morgen',
  'Sendungsnummer 1234567891–24.12.2026',
  'Tracking number 1234567891—2 boxes',
  'Tracking numbers 1234567891–1234567809',
  'Tracking number: 1234567891\u200bDelivered',
  'Tracking number: 1234567891\u200bTRACK PARCEL',
  'Tracking number: 1234567891\ufeff2 items',
  'Your parcel\u200bRR123456785DE has left',
  'Tracking number: 1234\u200b5678\u200b91',
  'Tracking number: 1Z999AA1–0123–4567–84',
  'Air waybill 810–12345675',
  '1234–5678–91',
  'Tracking number: 1234567891 Mo–Fr 9–17 Uhr',
  'Mo–Fr 9–17 Uhr. Sendungsnummer 1234567891',
  'Tracking number: 1234567891 2–4 days',
  'Tracking number: 1234567891 – 24.12.2026',
  'Sendungsnummer 1234567891 24–26.12.2026',
  '1Z999AA10123456784 9–17 Uhr',
  '1Z999AA10123456784–24.12.2026',
  '1Z999AA10123456784 24–26.12.2026',
  '1Z999AA10123456784–2026-12-24',
  '123456789012–24.12.2026',
  '123456789012–2026-12-24',
  '123456789012 24–26.12.2026',
  '123456789012–12月24日',
  'Tracking number: 2150 0000 0123 4567 24–26.12.2026',
  '2150000001234567 24–26.12.2026',
  '24–26.12.2026 2150000001234567',
  '24–26.12.2026\n2150000001234567',
  '1Z999AA10123456784\u200b',
  '\u200e1Z999AA10123456784',
  '1Z999AA1\u20110123456784',
  '１Ｚ９９９ＡＡ１０１２３４５６７８４',
  '追跡番号：810-12345675　１２月２４日お届け',
  // The punctuation a number was copied with, as the scraper's detection.test.ts has it: a comma, quotes, a bullet, a pair
  // of brackets. A shop's order, brackets that are part of a number and a measure stay what they are.
  '1234567891,',
  '(1234567891)',
  '"1234567891"',
  '„1234567891“',
  '• 1234567891',
  '#1234567891',
  '[1234567891];',
  '#1234',
  '123456789012(8)',
  '()',
  '"1"',
  '(75 cm),',
  '«1Z999AA10123456784».',
  '(Tracking number: 1234567891)',
  // The groups after a label, a small word after a postal number and a copy button's word, as the scraper's
  // detection.test.ts has them.
  ...['Z 123 4567 890', 'RA 00012345678', 'YT 2512 3456 7890 1234', '3S ABCD 123456789', '6A 12345 67890 5',
    '9400 1112 0255 5500 0000 08', '4209 0210 9400 1112 0255 5500 0000 08'].flatMap((groups) => [
    `Tracking number: ${groups}`, `Hello,\nTracking number: ${groups} for your 2 orders`, `Tracking number: ${groups} 12 boxes`,
  ]),
  'Shipped today: 1Z999 AA1 0123456784, 2 boxes',
  'Tracking number: CC10 0001 234 2 boxes',
  'Tracking number: CC1 000 012 34 1 of 2',
  'Tracking number: AB12345678\nPaket DE89 3704 0044 0532 0130 00',
  'Tracking: H1234567 030 12345678',
  'TRACKING NUMBER: S01234567 REF 100234567',
  'Tracking number: C80 000 123 456 1234567890',
  'UPS numbers start with 1Z followed by your 18. Tracking number: 123456789012',
  'Sendungsnummer: JJD 0003 9000 0012 3456 7890 2 Pakete',
  'Sendungsnummer: JJD 0003 9000 0012 3456 7890',
  'Room Z 123 4567 890',
  'Tracking number: z 123 4567 890 pcs',
  'Your parcel RR123456785 is on its way.',
  'El envío RR123456785 de Correos',
  'Parcel RR123456785 at the door',
  'El envío RR123456785 se ha entregado',
  'Colis RR123456785 au point relais',
  'Paket RR123456785 am Montag',
  'Your parcel RR123456785 DE has left',
  'Your parcel rr123456785de has left',
  'Your parcel rr123456785 fr has left',
  'rr 123 456 785 de',
  'Suivi : RR 123 456 785 fr',
  'tracking number rr123456785 de, thanks',
  'rr123456785 DE Correos',
  'Rr 123 456 785 DE Delivered today',
  'rr123456785 SE Postnord',
  'rr123456785 de ist unterwegs',
  'RR123456785 De ist unterwegs',
  'RR123456785 de ist unterwegs',
  'Paket RR 123 456 785 de ist da',
  '01234567890128 Copy',
  '01234567890128 kopieren',
  '01234567890128 复制',
  // A phone's number or years behind a long dash.
  'Tracking number: 1234567891 – Tel. 030 12345678',
  'Sendungsnummer 1234567891 – Kundenservice 0800–1234567',
  'Tracking number: 1234567891 – 030 12345678',
  '1Z999AA10123456784–030 12345678',
  '1Z999AA10123456784–2025–2026',
  'Order 2025–2026, tracking number 1234567891',
  'Garantie 2025–2026',
  '© 2019–2026 Shop GmbH',
  'Fragen? Tel. 0151–23456789',
  'Kundenservice – 0800 1234567',
];

// What the scraper's parser makes of the inputs its own tests hand it (shared/parse-inputs.json, recorded by
// scripts/parse-golden.mjs) and of the app's own above, which the iPhone's and Android's readers replay. An input listed
// in shared/parse-gaps.json carries its group: the apps do not read it as the web does yet.
function parseGolden() {
  const recorded = JSON.parse(fs.readFileSync(path.join(root, 'shared', 'parse-inputs.json'), 'utf8'));
  const inputs = [...recorded, ...APP_PARSE_INPUTS.filter((input) => !recorded.includes(input))];
  const gaps = new Map(Object.entries(JSON.parse(fs.readFileSync(path.join(root, 'shared', 'parse-gaps.json'), 'utf8')))
    .flatMap(([group, listed]) => listed.map((input) => [input, group])));
  const unknown = [...gaps.keys()].filter((input) => !inputs.includes(input));
  if (unknown.length) throw new Error(`shared/parse-gaps.json lists inputs that shared/parse-inputs.json lacks: ${unknown.join(' | ')}`);
  const records = inputs.map((input) => {
    const { trackingNumber, carrier, confidence, candidates, source, trackingUrl } = parseTrackingInput(input);
    const gap = gaps.get(input);
    return { input, trackingNumber, carrier, confidence, candidates, source, ...(trackingUrl ? { trackingUrl } : {}), ...(gap ? { gap } : {}) };
  });
  return `[\n${records.map((record) => JSON.stringify(record)).join(',\n')}\n]\n`;
}

// The common scans' words in every language, by template: a scan the server serves with a template reads in them.
const scanTemplates = JSON.parse(fs.readFileSync(
  fileURLToPath(import.meta.resolve('universal-parcel-scraper/data/scan-templates.json')), 'utf8',
));
const outputs = new Map([
  ['TrackingMessages.json', `${JSON.stringify({
    ...trackingMessages,
    templates: Object.fromEntries(Object.entries(scanTemplates.templates).map(([id, { text }]) => [id, text])),
  }, null, 2)}\n`],
  ['Analytics.json', fs.readFileSync(path.join(root, 'shared', 'analytics.json'), 'utf8')],
  ['Localization.json', `${JSON.stringify(languages, null, 2)}\n`],
  ['CarrierCatalog.json', `${JSON.stringify({ 'x-carriers': contract['x-carriers'] }, null, 2)}\n`],
  // The sample parcels with every language's translation of their text.
  ['DeliveryDemo.json', `${JSON.stringify({
    parcels: JSON.parse(fs.readFileSync(path.join(root, 'shared', 'delivery-demo.json'), 'utf8')),
    translations: Object.fromEntries(Object.keys(languages).filter((language) => language !== 'en').sort().map((language) => [
      language, JSON.parse(fs.readFileSync(path.join(root, 'shared', 'demo-locales', `${language}.json`), 'utf8')),
    ])),
  }, null, 2)}\n`],
  ['FriendsDemo.json', fs.readFileSync(path.join(root, 'shared', 'friends-demo.json'), 'utf8')],
  // One postcode per country, and the countries that alone keep a clock's time: the iPhone reads its country from its
  // clock, then its region setting, as the web does.
  ['PostcodeExamples.json', `${JSON.stringify(
    JSON.parse(fs.readFileSync(path.join(root, 'shared', 'postcode-examples.json'), 'utf8')), null, 2,
  )}\n`],
  ['ContractFixtures.json', `${JSON.stringify(apiFixture, null, 2)}\n`],
  // How Add reads a text as the front door does: the shops' order numbers, the words that introduce a number, the
  // examples both replay in their tests, and the shapes of a number in a text that the shared engine tries.
  ['Reading.json', `${JSON.stringify({
    ...JSON.parse(fs.readFileSync(path.join(root, 'shared', 'reading.json'), 'utf8')),
    candidates: TRACKING_CANDIDATE_PATTERNS.map(({ source, flags }) => ({ source, flags })),
    carrierNames: carrierNames(),
    // The carriers with link rules in the order the shared engine tries them (`TRACKING_LINK_RULES`), which breaks a tie
    // between two rules that read a link equally well.
    linkCarriers: [...new Set(TRACKING_LINK_RULES.map(({ carrier }) => carrier))],
    // The carriers with detection rules in the shared engine's order (`CARRIER_IDS`), in which it lists the carriers a
    // number fits after the preferred ones, and those in turn.
    detectionCarriers: CARRIER_IDS.filter((id) => (CARRIER_CATALOG[id]?.detectionRules ?? []).length > 0),
  }, null, 2)}\n`],
  // How to add Peek to each assistant, which Settings › Assistants shows as the web does.
  ['AssistantSetups.json', `${JSON.stringify(JSON.parse(fs.readFileSync(path.join(root, 'shared', 'assistant-setups.json'), 'utf8')), null, 2)}\n`],
  // The words a shipping email's subject uses, from which Settings builds the mail filter as the web does.
  ['EmailFilter.json', `${JSON.stringify(JSON.parse(fs.readFileSync(path.join(root, 'shared', 'email-filter.json'), 'utf8')), null, 2)}\n`],
  // Replayed by the native detection test so the Swift port cannot drift from the shared engine.
  ['DetectionGolden.json', fs.readFileSync(fileURLToPath(import.meta.resolve('universal-parcel-scraper/data/detection-golden.json')), 'utf8')],
  // The NextSLS forwarders the Swift and Kotlin carrierTrackingNumber read, and the scraper's answers they replay, so
  // neither drifts from the carriers the scraper keeps hyphens for.
  ['CarrierNumbers.json', `${JSON.stringify(carrierNumberVectors(), null, 2)}\n`],
  // Replayed against each Swift checksum so none can drift from its TypeScript validator.
  ['ChecksumVectors.json', fs.readFileSync(fileURLToPath(import.meta.resolve('universal-parcel-scraper/data/checksum-vectors.json')), 'utf8')],
  // Read by BrandParityTests so the SwiftUI livery and truck cannot drift from
  // src/brand, which the web renders.
  ['Brand.json', renderBrandJson(readBrandData())],
  // The parcel map draws the same Natural Earth countries as the web map.
  ['World.json', fs.readFileSync(path.join(root, 'src', 'components', 'map', 'world.json'), 'utf8')],
  ['WorldDetail.pack', worldDetailPack()],
  // The passport's country inks, outlines, stamp glyphs and the cases all three platforms replay.
  ['Passport.json', fs.readFileSync(path.join(root, 'shared', 'passport.json'), 'utf8')],
  ['PassportCases.json', fs.readFileSync(path.join(root, 'shared', 'passport-cases.json'), 'utf8')],
  // Which scan is a parcel's current one, as the web reads it: the iPhone and Android replay the same cases.
  ['CurrentScanCases.json', fs.readFileSync(path.join(root, 'shared', 'current-scan-cases.json'), 'utf8')],
  // What the little words beside a value become ("À espera da DHL"): the web, the iPhone and Android replay the same cases.
  ['LittleWordCases.json', fs.readFileSync(path.join(root, 'shared', 'little-word-cases.json'), 'utf8')],
  ['ParseGolden.json', parseGolden()],
  // Import from shops: the reader both apps run in a shop's web view, with the rules the server serves.
  ['ShopReader.js', fs.readFileSync(path.join(root, 'shared', 'shop-import', 'reader.js'), 'utf8')],
  // The keys the shops' rules must be signed with, and the domains each shop's sites may use: rules can't widen them.
  ['ShopTrust.json', fs.readFileSync(path.join(root, 'shared', 'shop-import', 'trust.json'), 'utf8')],
]);
const files = new Map([
  ...[...outputs].map(([name, contents]) => [path.join(resources, name), contents]),
  ...[...infoPlistStrings(languages), ...intentStrings(languages, swiftSource)]
    .map(([name, contents]) => [path.join(root, 'ios', name), contents]),
]);
// --brand handles Brand.json alone, for a truck or palette change: the catalog, detection and checksum files follow
// the scraper installed here, which can be a release main does not pin.
const brandOnly = process.argv.includes('--brand');
const handled = brandOnly ? new Map([...files].filter(([target]) => path.basename(target) === 'Brand.json')) : files;

if (process.argv.includes('--check')) {
  const stale = [...handled].flatMap(([target, expected]) => {
    const current = fs.existsSync(target) ? fs.readFileSync(target) : Buffer.alloc(0);
    return current.equals(Buffer.from(expected)) ? [] : [path.relative(root, target)];
  });
  if (stale.length) {
    throw new Error(`Generated iOS resources are stale: ${stale.join(', ')}. Run npm run ${brandOnly ? 'brand:generate' : 'ios:resources'}.`);
  }
  // A file no target copies never reaches a bundle.
  const project = fs.readFileSync(path.join(root, 'ios', 'PeekDeliveryTracker.xcodeproj', 'project.pbxproj'), 'utf8');
  const uncopied = brandOnly ? [] : [...outputs.keys()].filter((name) => !project.includes(`/* ${name} in Resources */`));
  if (uncopied.length) {
    throw new Error(`No Xcode target copies ${uncopied.join(', ')}: add it to a Copy Bundle Resources phase in ios/PeekDeliveryTracker.xcodeproj.`);
  }
  console.log(brandOnly ? 'The generated iOS brand is current.' : 'Generated iOS resources are current.');
} else {
  for (const [target, contents] of handled) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, contents);
  }
  console.log(brandOnly
    ? 'Generated the iOS brand.'
    : `Generated iOS resources for ${Object.keys(languages).length} languages and ${Object.keys(contract['x-carriers']).length} carriers.`);
}
