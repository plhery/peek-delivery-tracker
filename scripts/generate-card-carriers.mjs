// Writes what a parcel's page needs of each carrier that has a page on Peek (content/carriers/index.json), read from
// Universal Parcel Scraper's catalog: src/generated/cardCarriers.ts, what its card says of the carrier, drawn while the
// whole catalog is still on its way (src/lib/carrierAnswers.ts), and src/generated/commonCarrierPages.ts, the carrier's
// own search and help pages (src/lib/carrierPages.ts). `--check` fails when a file is out of date (after a scraper
// update or a new carrier page): run this script again.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AMAZON_NUMBER_PATTERN, CARRIERS, carrierInfo, tracksAutomatically } from 'universal-parcel-scraper';
import { carrierPages } from 'universal-parcel-scraper/pages';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const generated = (file) => path.join(appRoot, 'src', 'generated', file);
const pages = JSON.parse(readFileSync(path.join(appRoot, 'content', 'carriers', 'index.json'), 'utf8'));
/** Peek's languages as the catalog may write a name in them (src/lib/locale.ts). */
const LANGUAGES = ['en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk'];

// One that a release took out of the catalog is asked of the catalog itself, like any other without a page.
const ids = [...new Set(pages.map(({ catalog }) => catalog))].filter((id) => Object.hasOwn(CARRIERS, id)).sort();

function cardCarriersSource() {
  const rows = ids.map((id) => {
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

/** The carriers that have a page on Peek, by catalog id. */
export const CARD_CARRIERS: Readonly<Partial<Record<string, CardCarrierRow>>> = {
${rows.join('')}};

/** Amazon's numbers, whichever carrier the parcel was added under: capitals, without spaces, dots or hyphens. */
export const AMAZON_NUMBER = /${AMAZON_NUMBER_PATTERN}/;
`;
}

function commonCarrierPagesSource() {
  // A parcel whose carrier isn't known yet has a page to type its number in too.
  const rows = [...ids, 'unknown'].map((id) => {
    const { trackingSearchUrl = '', helpUrl = '' } = carrierPages(id);
    return `  ${JSON.stringify(id)}: ${JSON.stringify([trackingSearchUrl, helpUrl])},\n`;
  });
  return `// Generated from Universal Parcel Scraper's catalog by scripts/generate-card-carriers.mjs. Do not edit.

/** The page for typing a number in and the help page of each carrier that has a page on Peek, by catalog id, and of 'unknown'; '' for none. */
export const COMMON_CARRIER_PAGES: Readonly<Partial<Record<string, readonly [search: string, help: string]>>> = {
${rows.join('')}};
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
