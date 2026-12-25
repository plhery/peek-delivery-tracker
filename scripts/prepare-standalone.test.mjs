import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { dropTraces } from './prepare-standalone.mjs';

test('leaves the lists only the build reads out of the server’s folder, and nothing else', async (t) => {
  const server = await mkdtemp(join(tmpdir(), 'prepare-standalone-'));
  t.after(() => rm(server, { recursive: true, force: true }));
  await mkdir(join(server, 'app/track'), { recursive: true });
  for (const name of ['instrumentation.js', 'instrumentation.js.nft.json', 'app/page.js', 'app/page.js.map', 'app/page.js.nft.json', 'app/track/page.js.nft.json', 'app-paths-manifest.json']) {
    await writeFile(join(server, name), '{}');
  }
  assert.equal(await dropTraces(server), 3);
  const kept = (await readdir(server, { recursive: true, withFileTypes: true })).filter((entry) => entry.isFile()).map((entry) => entry.name);
  assert.deepEqual(kept.sort(), ['app-paths-manifest.json', 'instrumentation.js', 'page.js', 'page.js.map']);
});
