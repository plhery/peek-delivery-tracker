import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const SRC = join(ROOT, 'src');
/** Code that never reaches the browser, where the scraper's whole catalog is loaded. */
const NOT_IN_THE_BROWSER = [join(SRC, 'server'), join(SRC, 'test')];
/** `carrierPages` itself, which reads them from a list of its own (`npm run guides`) or the scraper's pages entry. */
const THE_READER = join(SRC, 'lib', 'carrierPages.ts');
const PAGES = '(?:helpUrl|trackingSearchUrl)';
/** `x.helpUrl`, read from anything but `carrierPages(…)`. */
const READ = new RegExp(`\\.${PAGES}\\b`);
/** `{ helpUrl } = x`, taken from anything but `carrierPages(…)`. */
const TAKEN = new RegExp(`\\{[^{}]*\\b${PAGES}\\b[^{}]*\\}\\s*=(?!\\s*carrierPages\\()`);

function browserFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return NOT_IN_THE_BROWSER.includes(path) ? [] : browserFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) && path !== THE_READER ? [path] : [];
  });
}

it("reads carriers' search and help pages with carrierPages alone, as the browser's catalog leaves them out", () => {
  const reads = browserFiles(SRC).flatMap((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((line, index) => ((READ.test(line) && !line.includes('carrierPages(')) || TAKEN.test(line) ? [`${relative(ROOT, file)}:${index + 1}`] : [])),
  );
  expect(reads).toEqual([]);
});
