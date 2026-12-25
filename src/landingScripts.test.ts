import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const LANDING = ['app/layout.tsx', 'src/server/LandingPage.tsx'];
/** The guides' and the carriers' own pages, which the server draws. */
const READING_PAGES = ['app/layout.tsx', 'src/server/guidePages.tsx', 'src/server/carrierPages.tsx'];
/** A parcel's own address. */
const PARCEL_PAGE = ['app/layout.tsx', 'app/p/[id]/page.tsx'];
const STATIC_IMPORT = /^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/gm;
const USE_CLIENT = /^\s*(?:\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\n\s*)*['"]use client['"]/;

function resolve(from: string, specifier: string): string | null {
  const base = specifier.startsWith('@/') ? join(ROOT, specifier.slice(2)) : specifier.startsWith('.') ? join(dirname(from), specifier) : null;
  if (!base) return null;
  for (const ending of ['', '.ts', '.tsx', '.js', '.mjs', '/index.ts', '/index.tsx']) {
    const file = base + ending;
    if (existsSync(file) && statSync(file).isFile()) return file;
  }
  return null;
}

/** What a file says, read once for all the pages that reach it. */
interface Source { client: boolean; imports: { specifier: string; file: string | null }[] }
const read = new Map<string, Source>();
function source(file: string): Source {
  let known = read.get(file);
  if (!known) {
    const text = readFileSync(file, 'utf8');
    read.set(file, known = { client: USE_CLIENT.test(text), imports: [...text.matchAll(STATIC_IMPORT)].map(([, specifier]) => ({ specifier: specifier!, file: resolve(file, specifier!) })) });
  }
  return known;
}

/**
 * Every way a page's first scripts reach what `reaches` picks out: the modules the browser runs at the start, from
 * the first one marked for the client, followed through their static imports. A fetched one (`import()`) comes later.
 * With `inBrowser` false, those the server runs too.
 */
function startupPaths(entries: readonly string[], reaches: (specifier: string, file: string | null) => boolean, inBrowser = true): string[] {
  const reached: string[] = [];
  const seen = new Set<string>();
  const queue = entries.map((entry) => ({ file: join(ROOT, entry), client: false, path: [entry] }));
  for (let next = queue.shift(); next; next = queue.shift()) {
    const { file, path } = next;
    const { client: marked, imports } = source(file);
    const client = next.client || !inBrowser || marked;
    if (seen.has(`${client}:${file}`)) continue;
    seen.add(`${client}:${file}`);
    for (const { specifier, file: imported } of imports) {
      if (client && reaches(specifier, imported)) reached.push([...path, specifier].join(' → '));
      if (imported && /\.(tsx?|m?js)$/.test(imported)) queue.push({ file: imported, client, path: [...path, relative(ROOT, imported)] });
    }
  }
  return reached;
}

it('starts the landing without the carrier catalog and the common scans\' texts, which its field and screens fetch once the page is live', () => {
  expect(startupPaths(LANDING, (specifier) => specifier.startsWith('universal-parcel-scraper'))).toEqual([]);
});

it('starts the landing without every language\'s guide links: its page hands it those of its language', () => {
  expect(startupPaths(LANDING, (_, file) => file === join(ROOT, 'src/generated/guides.ts'))).toEqual([]);
});

it('starts every page without the words of any language: a page names its own language\'s file (PageWords.tsx)', () => {
  const pages = readdirSync(join(ROOT, 'app'), { recursive: true, encoding: 'utf8' }).filter((file) => /(?:^|\/)(?:page|layout|error|not-found)\.tsx$/.test(file)).map((file) => join('app', file));
  expect(pages.length).toBeGreaterThan(20);
  expect(startupPaths(pages, (_, file) => !!file?.startsWith(join(ROOT, 'shared/locales')))).toEqual([]);
});

it('starts a guide and a carrier\'s page without the catalog and the list of every carrier\'s page: the number checker fetches them', () => {
  expect(startupPaths(READING_PAGES, (specifier, file) => file === join(ROOT, 'src/generated/carriers.ts') || file === join(ROOT, 'src/generated/guides.ts')
    || specifier.startsWith('universal-parcel-scraper'))).toEqual([]);
});

it('starts a parcel\'s page with its card alone: the catalog, the front door, and all that stands around the card, come after it', () => {
  const later = ['src/lib/carriers.ts', 'src/peek/ParcelScreens.ts', 'src/peek/ParcelPage.tsx', 'src/components/ParcelMap.tsx', 'src/lib/carrierPages.ts', 'src/peek/FrontDoor.tsx', 'src/peek/landing/Landing.tsx'].map((file) => join(ROOT, file));
  expect(startupPaths(PARCEL_PAGE, (specifier, file) => (!!file && later.includes(file))
    || specifier.startsWith('universal-parcel-scraper'))).toEqual([]);
});

it('draws a parcel\'s page without the catalog, which comes last: only `catalogParts` brings it along', () => {
  const page = ['src/peek/ParcelScreens.ts'];
  expect(startupPaths(page, (specifier, file) => file === join(ROOT, 'src/lib/carriers.ts') || specifier === 'universal-parcel-scraper', false)).toEqual([]);
  // What it takes from the scraper beside it knows countries and places alone.
  const taking = startupPaths(page, (specifier) => specifier === 'universal-parcel-scraper/app', false).map((path) => path.split(' → ').at(-2)!);
  const taken = taking.flatMap((file) => [...readFileSync(join(ROOT, file), 'utf8').matchAll(/import \{([^}]+)\} from 'universal-parcel-scraper\/app'/g)]
    .flatMap(([, names]) => names!.split(',').map((name) => name.trim().split(' as ')[0]!)).filter((name) => name && !name.startsWith('type ')));
  expect([...new Set(taken)].sort()).toEqual(['countryFlag', 'countryName', 'trackingLocationCountry', 'trackingPlace']);
});

it('starts the deliveries without the catalog, which what opens over them brings', () => {
  const catalog = (entry: string) => startupPaths([entry], (specifier, file) => file === join(ROOT, 'src/lib/carriers.ts') || specifier === 'universal-parcel-scraper', false);
  expect(catalog('src/AccountApplication.tsx')).toEqual([]);
  expect(catalog('src/AccountScreens.tsx')).not.toEqual([]);
});

it('brings a parcel\'s page without every carrier\'s search and help pages, which it fetches for the few that need them (carrierPagesCode.ts)', () => {
  const pages = (entry: string) => startupPaths([entry], (specifier) => specifier === 'universal-parcel-scraper/pages', false);
  for (const entry of ['src/peek/ParcelScreens.ts', 'src/peek/lookup/doorWorks.ts', 'src/AccountApplication.tsx']) expect(pages(entry)).toEqual([]);
  expect(pages('src/AccountScreens.tsx')).not.toEqual([]);
});

/** The source files a folder holds, its tests aside. */
function sources(folder: string): string[] {
  return readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.|^test\//.test(file)).map((file) => join(folder, file));
}

it('has the catalog answer every question about a carrier (carrierAnswers.ts) but those of the deliveries and a parcel\'s page', () => {
  const app = [...sources('app'), 'instrumentation.ts'];
  // Code fetched on its own may run where its importer is, so it brings the catalog too.
  const fetched = [...app, ...sources('src')].flatMap((file) => [...readFileSync(join(ROOT, file), 'utf8').matchAll(/(?<!typeof )\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)]
    .map(([, specifier]) => resolve(join(ROOT, file), specifier!)).filter((module) => module && /\.tsx?$/.test(module)).map((module) => relative(ROOT, module!)));
  const loads = (entry: string, module: string, inBrowser: boolean) => entry === module || startupPaths([entry], (_, file) => file === join(ROOT, module), inBrowser).length > 0;
  const without = (inBrowser: boolean) => [...new Set([...app, ...fetched])]
    .filter((entry) => loads(entry, 'src/lib/carrierAnswers.ts', inBrowser) && !loads(entry, 'src/lib/carriers.ts', inBrowser)).sort();
  // Only a browser draws the deliveries, the parcel's whole page and the landing's sample list, whose three carriers are on the light list.
  expect(without(false)).toEqual(['src/AccountApplication.tsx', 'src/peek/ParcelScreens.ts', 'src/peek/landing/SampleList.tsx']);
  expect(without(true)).toEqual(['app/p/[id]/page.tsx', 'app/sample/page.tsx']);
});
