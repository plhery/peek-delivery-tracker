import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const LANDING = ['app/layout.tsx', 'src/server/LandingPage.tsx'];
/** The guides' and the carriers' own pages, which the server draws. */
const READING_PAGES = ['app/layout.tsx', 'src/server/guidePages.tsx', 'src/server/carrierPages.tsx'];
const STATIC_IMPORT = /^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/gm;
const USE_CLIENT = /^\s*(?:\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\n\s*)*['"]use client['"]/;
/** The one file of the scraper that is not its catalog: the scans' wording. */
const NOT_THE_CATALOG = 'universal-parcel-scraper/data/scan-templates.json';

function resolve(from: string, specifier: string): string | null {
  const base = specifier.startsWith('@/') ? join(ROOT, specifier.slice(2)) : specifier.startsWith('.') ? join(dirname(from), specifier) : null;
  if (!base) return null;
  for (const ending of ['', '.ts', '.tsx', '.js', '.mjs', '/index.ts', '/index.tsx']) {
    const file = base + ending;
    if (existsSync(file) && statSync(file).isFile()) return file;
  }
  return null;
}

/**
 * Every way a page's first scripts reach what `reaches` picks out: the modules the browser runs at the start, from
 * the first one marked for the client, followed through their static imports. A fetched one (`import()`) comes later.
 */
function startupPaths(entries: readonly string[], reaches: (specifier: string, file: string | null) => boolean): string[] {
  const reached: string[] = [];
  const seen = new Set<string>();
  const queue = entries.map((entry) => ({ file: join(ROOT, entry), client: false, path: [entry] }));
  for (let next = queue.shift(); next; next = queue.shift()) {
    const { file, path } = next;
    const text = readFileSync(file, 'utf8');
    const client = next.client || USE_CLIENT.test(text);
    if (seen.has(`${client}:${file}`)) continue;
    seen.add(`${client}:${file}`);
    for (const [, specifier] of text.matchAll(STATIC_IMPORT)) {
      const imported = resolve(file, specifier);
      if (client && reaches(specifier, imported)) reached.push([...path, specifier].join(' → '));
      if (imported && /\.(tsx?|m?js)$/.test(imported)) queue.push({ file: imported, client, path: [...path, relative(ROOT, imported)] });
    }
  }
  return reached;
}

it('starts the landing without the carrier catalog, which its field and screens fetch once the page is live', () => {
  expect(startupPaths(LANDING, (specifier) => specifier.startsWith('universal-parcel-scraper') && specifier !== NOT_THE_CATALOG)).toEqual([]);
});

it('starts the landing without every language\'s guide links: its page hands it those of its language', () => {
  expect(startupPaths(LANDING, (_, file) => file === join(ROOT, 'src/generated/guides.ts'))).toEqual([]);
});

it('starts a guide and a carrier\'s page without the catalog and the list of every carrier\'s page: the number checker fetches them', () => {
  expect(startupPaths(READING_PAGES, (specifier, file) => file === join(ROOT, 'src/generated/carriers.ts') || file === join(ROOT, 'src/generated/guides.ts')
    || (specifier.startsWith('universal-parcel-scraper') && specifier !== NOT_THE_CATALOG))).toEqual([]);
});
