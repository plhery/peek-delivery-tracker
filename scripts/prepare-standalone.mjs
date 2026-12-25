import { access, cp, glob, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import nextConfig from '../next.config.ts';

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

/**
 * Removes the build's lists of the files each route needs (`*.nft.json`) under `directory`. Only the build reads them,
 * to gather this folder, and each route's names tens of thousands of files: they were a third of the image. Returns how
 * many it removed.
 */
export async function dropTraces(directory) {
  const names = (await readdir(directory, { recursive: true })).filter((name) => name.endsWith('.nft.json'));
  await Promise.all(names.map((name) => rm(join(directory, name))));
  return names.length;
}

/**
 * The files of the project under `root` that match `patterns` and that the server's folder lacks. The build says nothing
 * of a pattern it reads otherwise, and the server would only miss the files once it needs them.
 */
export async function leftOut(root, standalone, patterns) {
  const missing = [];
  for await (const name of glob(patterns, { cwd: root })) {
    await access(join(standalone, name)).catch(() => missing.push(name));
  }
  return missing.sort();
}

async function main() {
  const root = resolve(import.meta.dirname, '..');
  const standalone = resolve(root, '.next/standalone');
  const standaloneNext = resolve(standalone, '.next');

  const missing = await leftOut(root, standalone, Object.values(nextConfig.outputFileTracingIncludes).flat());
  if (missing.length > 0) {
    throw new Error(`The build left out ${missing.length} files next.config.ts ships with the server, such as ${missing.slice(0, 3).join(', ')}`);
  }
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
  const dropped = await dropTraces(resolve(standaloneNext, 'server'));

  console.log(`Prepared the self-contained Next.js server (${compressed} scripts and stylesheets compressed with Brotli, ${dropped} lists of the build left out).`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
