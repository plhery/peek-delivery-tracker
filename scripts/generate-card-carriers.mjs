// Writes src/generated/cardCarriers.ts: what a parcel's card says of each carrier that has a page on Peek
// (content/carriers/index.json), read from Universal Parcel Scraper's catalog. A parcel's page draws its card with it
// while the whole catalog is still on its way (src/lib/carrierAnswers.ts). `--check` fails when the file is out of date
// (after a scraper update or a new carrier page): run this script again.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AMAZON_NUMBER_PATTERN, CARRIERS, carrierInfo, tracksAutomatically } from 'universal-parcel-scraper';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(appRoot, 'src', 'generated', 'cardCarriers.ts');
const pages = JSON.parse(readFileSync(path.join(appRoot, 'content', 'carriers', 'index.json'), 'utf8'));
/** Peek's languages as the catalog may write a name in them (src/lib/locale.ts). */
const LANGUAGES = ['en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk'];

export function cardCarriersSource() {
  // One that a release took out of the catalog is asked of the catalog itself, like any other without a page.
  const ids = [...new Set(pages.map(({ catalog }) => catalog))].filter((id) => Object.hasOwn(CARRIERS, id)).sort();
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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const source = cardCarriersSource();
  if (process.argv.includes('--check')) {
    let current = '';
    try { current = readFileSync(outputPath, 'utf8'); } catch { /* missing */ }
    if (current !== source) {
      console.error('src/generated/cardCarriers.ts is out of date: run node scripts/generate-card-carriers.mjs');
      process.exit(1);
    }
  } else {
    writeFileSync(outputPath, source);
  }
}
