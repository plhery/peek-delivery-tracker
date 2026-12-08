import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';

const compress = promisify(brotliCompress);

/**
 * Writes `<file>.br` beside every script and stylesheet under `directory`, at Brotli's highest
 * level: too slow to run per request, and about a fifth smaller than the gzip Next.js sends.
 * `precompressed-static.mjs` serves them. Returns how many it wrote.
 */
export async function precompress(directory) {
  const names = (await readdir(directory, { recursive: true })).filter((name) => /\.(?:js|css)$/.test(name));
  await Promise.all(names.map(async (name) => {
    const file = join(directory, name);
    const source = await readFile(file);
    await writeFile(`${file}.br`, await compress(source, {
      params: {
        [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
        [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
        [constants.BROTLI_PARAM_SIZE_HINT]: source.length,
      },
    }));
  }));
  return names.length;
}

async function main() {
  const root = resolve(import.meta.dirname, '..');
  const standalone = resolve(root, '.next/standalone');
  const standaloneNext = resolve(standalone, '.next');

  await mkdir(standaloneNext, { recursive: true });

  for (const [source, destination] of [
    [resolve(root, 'public'), resolve(standalone, 'public')],
    [resolve(root, '.next/static'), resolve(standaloneNext, 'static')],
  ]) {
    await rm(destination, { recursive: true, force: true });
    await cp(source, destination, { recursive: true });
  }
  // The preload, and the archive of earlier builds' static files it keeps (STATIC_ARCHIVE_DIR).
  for (const name of ['precompressed-static.mjs', 'static-archive.mjs']) await cp(resolve(root, 'scripts', name), resolve(standalone, name));
  const compressed = await precompress(resolve(standaloneNext, 'static'));

  console.log(`Prepared the self-contained Next.js server (${compressed} scripts and stylesheets compressed with Brotli).`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
