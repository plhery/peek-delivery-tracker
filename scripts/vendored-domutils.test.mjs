import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import * as domutils from 'domutils';

// vendor/domutils stands in for domutils under cheerio and htmlparser2 (its index.js says why). These fail when it can go.
const { packages } = JSON.parse(fs.readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
const REMOVE = 'remove vendor/domutils, its override and its devDependency';
const NODE_CHECKS = ['hasChildren', 'isCDATA', 'isComment', 'isDocument', 'isTag', 'isText'];

test('the released domutils still lacks the node checks, and the folder adds them to all it has', async () => {
  const released = await import(createRequire(import.meta.resolve('domutils')).resolve('domutils-released'));
  assert.equal('isTag' in released, false, `domutils exports isTag again: ${REMOVE}`);
  assert.deepEqual(Object.keys(domutils).sort(), [...Object.keys(released), ...NODE_CHECKS].sort());
  assert.equal(domutils.isTag({ type: 'script' }) && !domutils.isTag({ type: 'text' }), true);
});

test('cheerio and htmlparser2 still ask for a domutils without the fixes', () => {
  for (const name of ['cheerio', 'cheerio-select', 'htmlparser2']) {
    assert.match(packages[`node_modules/${name}`].dependencies.domutils, /^\^3\./, `${name} takes domutils 4: ${REMOVE}`);
  }
});

test('the installed tree holds no other domutils', () => {
  const copies = Object.entries(packages).filter(([path, entry]) => entry.name === 'domutils' || /(^|\/)domutils$/.test(path));
  assert.deepEqual(copies.map(([path]) => path).sort(), ['node_modules/domutils', 'node_modules/domutils-released', 'vendor/domutils']);
  assert.equal(packages['vendor/domutils'].version, packages['node_modules/domutils-released'].version);
});
