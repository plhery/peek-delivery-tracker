// Writes src/generated/landingCarriers.ts: the few carriers the landing's sections show, with their name in each
// language and their colour, read from Universal Parcel Scraper's catalog. The landing then renders without
// the whole catalog. `--check` fails when the file is out of date (after a scraper update): run this script again.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carrierInfo } from 'universal-parcel-scraper';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(appRoot, 'src', 'generated', 'landingCarriers.ts');

/** The carriers the landing shows: the ribbon's, which include every one the other sections name. */
export const LANDING_CARRIER_IDS = [
  'swiss-post', 'dhl', 'ups', 'dpd', 'gls-de', 'la-poste', 'spring-gds', 'fedex',
  'royal-mail', 'inpost', 'chronopost', 'usps', 'poste-italiane', 'postnord', 'mondial-relay', 'quickpac',
];
/** Peek's languages as the catalog may write a name in them (src/lib/locale.ts); Brazil's reads European Portuguese. */
const LANGUAGES = ['en', 'de', 'fr', 'it', 'es', 'pt', 'pl', 'ru', 'zh', 'uk'];

export function landingCarriersSource() {
  const carriers = Object.fromEntries(LANDING_CARRIER_IDS.map((id) => {
    const english = carrierInfo(id, 'en');
    if (english.id !== id) throw new Error(`The catalog has no carrier ${id}`);
    const names = { en: english.name };
    for (const language of LANGUAGES.slice(1)) {
      const { name } = carrierInfo(id, language);
      if (name !== english.name) names[language] = name;
    }
    return [id, { color: english.color, names }];
  }));
  return `// Generated from Universal Parcel Scraper's catalog by scripts/generate-landing-carriers.mjs. Do not edit.
import type { Locale } from '../lib/locale';

/** The carriers the landing's sections show: their colour, and their name in each language that differs from English. */
export const LANDING_CARRIERS = ${JSON.stringify(carriers, null, 2)} as const satisfies Record<string, { color: string; names: { en: string } & Partial<Record<Locale, string>> }>;

export type LandingCarrierId = keyof typeof LANDING_CARRIERS;
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const source = landingCarriersSource();
  if (process.argv.includes('--check')) {
    let current = '';
    try { current = readFileSync(outputPath, 'utf8'); } catch { /* missing */ }
    if (current !== source) {
      console.error('src/generated/landingCarriers.ts is out of date: run node scripts/generate-landing-carriers.mjs');
      process.exit(1);
    }
  } else {
    writeFileSync(outputPath, source);
  }
}
