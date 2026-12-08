import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { KEEP_BUILDS, KEEP_DAYS, SETTLE_MS, kept, openArchive } from './static-archive.mjs';

const DAY_MS = 24 * 60 * 60_000;
// The archive's clock runs in the past, so that files just written are never older than it says.
const start = Date.now() - 40 * DAY_MS;

async function folder(t) {
  const root = await mkdtemp(join(tmpdir(), 'static-archive-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

/** A build's `.next/static` with the given files, each holding its own name. */
async function build(root, name, files) {
  const directory = join(root, name, 'static');
  for (const file of files) {
    await mkdir(dirname(join(directory, file)), { recursive: true });
    await writeFile(join(directory, file), `${name}:${file}`);
  }
  return directory;
}

/** Dates every file of the archive `at`, as if its servers had added them then. */
async function age(archive, at) {
  for (const entry of await readdir(join(archive, 'static'), { recursive: true, withFileTypes: true })) {
    if (entry.isFile()) await utimes(join(entry.parentPath, entry.name), new Date(at), new Date(at));
  }
}

test('each server adds its build, and finds the files of the others, its own aside', async (t) => {
  const root = await folder(t);
  const archive = join(root, 'archive');
  const before = await build(root, 'before', ['chunks/a.js', 'chunks/a.js.br', 'chunks/shared.js', 'media/font.woff2', 'chunks/a.js.map']);
  const after = await build(root, 'after', ['chunks/b.js', 'chunks/shared.js', 'after-id/_buildManifest.js']);

  const old = openArchive(archive, before, 'before', start);
  assert.equal(old.added, 4, 'source maps stay out');
  assert.equal(old.file('chunks/a.js'), null, 'a file of its own build is its server’s to send');
  assert.equal(old.file('chunks/b.js'), null);

  const current = openArchive(archive, after, 'after', start + 60_000);
  assert.equal(current.added, 2, 'a file already there is not copied again');
  assert.equal(await readFile(current.file('chunks/a.js'), 'utf8'), 'before:chunks/a.js');
  assert.equal(await readFile(current.file('media/font.woff2'), 'utf8'), 'before:media/font.woff2');
  assert.equal(current.file('chunks/a.js.map'), null);
  assert.equal(current.file('chunks/missing.js'), null);
  // The server of the build before finds the new build's files as soon as they are added.
  assert.equal(await readFile(old.file('chunks/b.js'), 'utf8'), 'after:chunks/b.js');
  assert.equal(await readFile(old.file('after-id/_buildManifest.js'), 'utf8'), 'after:after-id/_buildManifest.js');

  const list = JSON.parse(await readFile(join(archive, 'builds.json'), 'utf8'));
  assert.deepEqual(list.map((entry) => entry.build), ['before', 'after']);
  assert.deepEqual(list[1].files.sort(), ['after-id/_buildManifest.js', 'chunks/b.js', 'chunks/shared.js']);
});

test('a build started again moves to the end of the list', async (t) => {
  const root = await folder(t);
  const archive = join(root, 'archive');
  const first = await build(root, 'first', ['chunks/1.js']);
  const second = await build(root, 'second', ['chunks/2.js']);
  openArchive(archive, first, 'first', start);
  openArchive(archive, second, 'second', start + 1_000);
  openArchive(archive, first, 'first', start + 2_000);
  const list = JSON.parse(await readFile(join(archive, 'builds.json'), 'utf8'));
  assert.deepEqual(list.map((entry) => [entry.build, entry.started]), [
    ['second', new Date(start + 1_000).toISOString()],
    ['first', new Date(start + 2_000).toISOString()],
  ]);
});

test(`the last ${KEEP_BUILDS} builds stay, and any replaced in the last ${KEEP_DAYS} days`, () => {
  const builds = Array.from({ length: 9 }, (_, index) => ({ build: `b${index}`, started: new Date(start + index * DAY_MS * 3).toISOString(), files: [] }));
  const now = start + 8 * DAY_MS * 3 + 1_000;
  // b0 was replaced 21 days ago, b1 18, b2 15 and b3 12 days ago.
  assert.deepEqual(kept(builds, now).map((entry) => entry.build), ['b3', 'b4', 'b5', 'b6', 'b7', 'b8']);
  const burst = Array.from({ length: 9 }, (_, index) => ({ build: `b${index}`, started: new Date(start + index * 60_000).toISOString(), files: [] }));
  assert.equal(kept(burst, start + DAY_MS).length, 9, 'a day of deployments is kept whole');
  assert.equal(kept(burst, start + 30 * DAY_MS).length, KEEP_BUILDS);
});

test('the files no kept build names go, once they have settled', async (t) => {
  const root = await folder(t);
  const archive = join(root, 'archive');
  openArchive(archive, await build(root, 'old', ['chunks/old.js', 'old-id/_buildManifest.js', 'chunks/kept.js']), 'old', start);
  for (let index = 0; index < KEEP_BUILDS; index += 1) {
    const files = [`chunks/b${index}.js`, ...index === 1 ? ['chunks/kept.js'] : []];
    openArchive(archive, await build(root, `b${index}`, files), `b${index}`, start + (index + 1) * DAY_MS);
  }
  const later = start + (KEEP_DAYS + 6) * DAY_MS;
  await age(archive, start);
  // Another server's file, which it has not listed yet.
  await writeFile(join(archive, 'static/chunks/arriving.js'), 'arriving');
  await utimes(join(archive, 'static/chunks/arriving.js'), new Date(later - 60_000), new Date(later - 60_000));

  // `old` was replaced 19 days ago and b0 18: neither is among the last five any more.
  const last = openArchive(archive, await build(root, 'last', ['chunks/last.js']), 'last', later);
  assert.equal(last.builds, KEEP_BUILDS);
  assert.equal(last.removed, 3);
  assert.equal(existsSync(join(archive, 'static/chunks/old.js')), false);
  assert.equal(existsSync(join(archive, 'static/old-id')), false, 'a folder left empty goes too');
  assert.equal(last.file('chunks/b0.js'), null);
  assert.ok(last.file('chunks/kept.js'), 'a file a kept build names too stays');
  for (let index = 1; index < KEEP_BUILDS; index += 1) assert.ok(last.file(`chunks/b${index}.js`));
  assert.ok(last.file('chunks/arriving.js'), `an unlisted file stays for ${SETTLE_MS / 60_000} minutes`);
});

test('a list nobody can read starts again from the server’s own build', async (t) => {
  const root = await folder(t);
  const archive = join(root, 'archive');
  await mkdir(archive, { recursive: true });
  await writeFile(join(archive, 'builds.json'), '{"not":"a list"');
  const own = openArchive(archive, await build(root, 'own', ['chunks/own.js']), 'own', start);
  assert.equal(own.builds, 1);
  assert.deepEqual(JSON.parse(await readFile(join(archive, 'builds.json'), 'utf8')).map((entry) => entry.build), ['own']);
});
