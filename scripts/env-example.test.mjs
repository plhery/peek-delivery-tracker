// .env.example is the self-hoster's starter and the list of every setting: its first block, the only
// lines not commented out, is what every server needs; the server's code reads nothing it leaves out.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const example = readFileSync(path.join(root, '.env.example'), 'utf8').split('\n');

// Set by Node, Next.js, CI or the build, never by a server's environment file.
// PEEK_KEY and PEEK_SECRET are a shop's own, in the code samples of the tracking API's pages.
const NOT_SETTINGS = new Set(['BUILD_WITHOUT_TYPES', 'CI', 'NEXT_RUNTIME', 'NODE_ENV', 'PEEK_BUILD_DAY', 'PEEK_KEY', 'PEEK_SECRET']);

const REQUIRED = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'SUPABASE_PUBLIC_URL',
  'SUPABASE_PUBLISHABLE_KEY',
  'AUTH_GOOGLE_ENABLED',
  'AUTH_APPLE_ENABLED',
  'AUTH_EMAIL_OTP_ENABLED',
  'CANONICAL_ORIGIN',
];

function serverSources() {
  const files = [];
  const walk = (directory) => {
    for (const entry of readdirSync(path.join(root, directory), { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'generated' && entry.name !== 'test') walk(file);
      } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
        files.push(file);
      }
    }
  };
  walk('src');
  walk('app');
  for (const entry of readdirSync(root)) {
    if (/^instrumentation.*\.ts$/.test(entry) || entry === 'next.config.ts' || entry === 'proxy.ts') files.push(entry);
  }
  return files.map((file) => readFileSync(path.join(root, file), 'utf8')).join('\n');
}

const code = serverSources();
const listed = new Map();
for (const [index, line] of example.entries()) {
  const match = /^(# )?([A-Z][A-Z0-9_]*)=/.exec(line);
  if (match) listed.set(match[2], { line: index + 1, set: !match[1] });
}

describe('.env.example', () => {
  it('sets only the required block, at the top', () => {
    const set = [...listed].filter(([, entry]) => entry.set);
    assert.deepEqual(set.map(([name]) => name), REQUIRED);
    const firstCommented = Math.min(...[...listed.values()].filter((entry) => !entry.set).map((entry) => entry.line));
    assert.ok(set.every(([, entry]) => entry.line < firstCommented), 'a setting is set below the first commented one');
  });

  it('lists every setting the server reads', () => {
    const read = new Set();
    for (const match of code.matchAll(/\b(?:process\.env|env)(?:\.([A-Z][A-Z0-9_]+)\b|\[['"]([A-Z][A-Z0-9_]+)['"]\])/g)) {
      read.add(match[1] ?? match[2]);
    }
    const missing = [...read].filter((name) => !listed.has(name) && !NOT_SETTINGS.has(name)).sort();
    assert.deepEqual(missing, [], `read by the server but not in .env.example: ${missing.join(', ')}`);
  });

  it('lists nothing the server no longer reads', () => {
    const templates = [...code.matchAll(/`([A-Z][A-Z0-9_]*)\$\{[^}`]+\}([A-Z0-9_]*)`/g)]
      .map((match) => new RegExp(`^${match[1]}[A-Z0-9_]+${match[2]}$`));
    // The image's start, its migrate and keys commands, and the compose files read some too.
    const image = ['Dockerfile', 'scripts/start.sh', 'scripts/migrate/plan.ts', 'scripts/keys.mjs', 'compose.yaml',
      'compose.supabase.yaml']
      .map((file) => readFileSync(path.join(root, file), 'utf8')).join('\n');
    const unread = [...listed.keys()].filter((name) => {
      const word = new RegExp(`\\b${name}\\b`);
      return !word.test(code) && !word.test(image) && !templates.some((template) => template.test(name));
    });
    assert.deepEqual(unread, [], `in .env.example but read nowhere: ${unread.join(', ')}`);
  });
});
