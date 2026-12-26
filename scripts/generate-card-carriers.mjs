// Writes what a parcel's page needs of each carrier that has a page on Peek (content/carriers/index.json), read from
// Universal Parcel Scraper's catalog: src/generated/cardCarriers.ts, what its card says of the carrier, drawn while the
// whole catalog is still on its way (src/lib/carrierAnswers.ts), and src/generated/commonCarrierPages.ts, the carrier's
// own search and help pages (src/lib/carrierPages.ts) and what its page says of them (src/lib/parcelAnswers.ts). `--check` fails when a file is out of date (after a scraper
// update or a new carrier page): run this script again.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AMAZON_NUMBER_PATTERN, CARRIERS, carrierInfo, localizedCarrierUrl, tracksAutomatically } from 'universal-parcel-scraper';
import { parcelTrackingLinks } from 'universal-parcel-scraper/app';
import { carrierPages } from 'universal-parcel-scraper/pages';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const generated = (file) => path.join(appRoot, 'src', 'generated', file);
const pages = JSON.parse(readFileSync(path.join(appRoot, 'content', 'carriers', 'index.json'), 'utf8'));
/** Peek's languages as the catalog may write a name in them (src/lib/locale.ts). */
const LANGUAGES = ['en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk'];

// One that a release took out of the catalog is asked of the catalog itself, like any other without a page.
const ids = [...new Set(pages.map(({ catalog }) => catalog))].filter((id) => Object.hasOwn(CARRIERS, id)).sort();
// A parcel whose carrier isn't known yet has a colour, a name and a page to type its number in too.
const listed = [...ids, 'unknown'];
/** The tracking services that may have given a parcel's scans. */
const PROVIDERS = ['17TRACK', 'Ordertracker', 'ParcelsApp', 'Postal Ninja', 'Ship24', 'Track123', 'UPU'];

function cardCarriersSource() {
  const rows = listed.map((id) => {
    const { name, color, countries } = carrierInfo(id);
    const names = {};
    for (const language of LANGUAGES) {
      const own = carrierInfo(id, language).name;
      if (own !== name) names[language] = own;
    }
    const more = {
      ...Object.keys(names).length ? { names } : {},
      ...countries.join() === 'CN' ? { inChina: true } : {},
      ...tracksAutomatically(id) ? {} : { linkOnly: true },
    };
    return `  ${JSON.stringify(id)}: ${JSON.stringify([name, color, ...Object.keys(more).length ? [more] : []])},\n`;
  });
  return `// Generated from Universal Parcel Scraper's catalog by scripts/generate-card-carriers.mjs. Do not edit.
import type { Locale } from '../lib/locale';

/** Its name and colour; then its name in the languages that write it otherwise, whether it delivers in China alone, and whether Peek only links to it. */
type CardCarrierRow = readonly [name: string, color: string, more?: { names?: Partial<Record<Locale, string>>; inChina?: true; linkOnly?: true }];

/** The carriers that have a page on Peek, by catalog id, and 'unknown', for none. */
export const CARD_CARRIERS: Readonly<Partial<Record<string, CardCarrierRow>>> = {
${rows.join('')}};

/** Amazon's numbers, whichever carrier the parcel was added under: capitals, without spaces, dots or hyphens. */
export const AMAZON_NUMBER = /${AMAZON_NUMBER_PATTERN}/;
`;
}

function commonCarrierPagesSource() {
  const rows = listed.map((id) => {
    const { trackingSearchUrl = '', helpUrl = '' } = carrierPages(id);
    return `  ${JSON.stringify(id)}: ${JSON.stringify([trackingSearchUrl, helpUrl])},\n`;
  });
  const chosen = (test) => JSON.stringify(listed.filter(test));
  const siteNames = Object.fromEntries(listed.flatMap((id) => carrierInfo(id).trackingSiteName ? [[id, carrierInfo(id).trackingSiteName]] : []));
  const byLanguage = {};
  for (const id of listed) for (const url of Object.values(carrierPages(id))) for (const language of LANGUAGES) {
    const own = localizedCarrierUrl(id, url, language);
    if (own !== url) ((byLanguage[id] ??= {})[url] ??= {})[language] = own;
  }
  // The other page of such a carrier, the same in every language: left out, it would send the parcel's page to the whole catalog.
  for (const id of Object.keys(byLanguage)) for (const url of Object.values(carrierPages(id))) if (url) byLanguage[id][url] ??= {};
  const withPage = PROVIDERS.filter((trackingProvider) => parcelTrackingLinks({ carrier: 'dhl', trackingNumber: 'TEST1234', trackingProvider })[0].name === trackingProvider);
  return `// Generated from Universal Parcel Scraper's catalog by scripts/generate-card-carriers.mjs. Do not edit.

/** The page for typing a number in and the help page of each carrier that has a page on Peek, by catalog id, and of 'unknown'; '' for none. */
export const COMMON_CARRIER_PAGES: Readonly<Partial<Record<string, readonly [search: string, help: string]>>> = {
${rows.join('')}};

/** Those of them whose address changes with the reader's language, by carrier, page and language. */
export const PAGES_BY_LANGUAGE: Readonly<Partial<Record<string, Readonly<Partial<Record<string, Readonly<Partial<Record<string, string>>>>>>>>> = ${JSON.stringify(byLanguage)};

/** What a carrier calls its site, where that is not the carrier's name. */
export const SITE_NAMES: Readonly<Partial<Record<string, string>>> = ${JSON.stringify(siteNames)};

/** The carriers without a page that shows one parcel. */
export const WITHOUT_PARCEL_PAGE: readonly string[] = ${chosen((id) => !carrierInfo(id).trackingUrl)};

/** The carriers whose page doesn't show some parcels' journey in the destination country. */
export const HIDE_DESTINATION_LEG: readonly string[] = ${chosen((id) => carrierInfo(id).hidesDestinationLeg)};

/** The tracking services that have a page for a parcel. */
export const PROVIDERS_WITH_PAGE: readonly string[] = ${JSON.stringify(withPage)};
`;
}

for (const [file, source] of [['cardCarriers.ts', cardCarriersSource()], ['commonCarrierPages.ts', commonCarrierPagesSource()]]) {
  if (!process.argv.includes('--check')) {
    writeFileSync(generated(file), source);
    continue;
  }
  let current = '';
  try { current = readFileSync(generated(file), 'utf8'); } catch { /* missing */ }
  if (current !== source) {
    console.error(`src/generated/${file} is out of date: run node scripts/generate-card-carriers.mjs`);
    process.exitCode = 1;
  }
}
