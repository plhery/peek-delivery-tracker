/**
 * What each test file and each linted file depends on, as one value that changes when any of it does: a check that
 * passed for that value would pass again.
 *
 * A test depends on the text of all it loads and reads. Its files are found in the text of the sources, and too many
 * rather than too few: every string that is a path from the file's own folder or from the repository's is one it may
 * load, if there is such a file or folder.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

const SOURCE = /\.(?:tsx?|[cm]?js)$/;
/** A string that is a path from the file's own folder or from the repository's (`@/`), or its beginning up to a value put into it. */
const IMPORTED = /(?<=['"`])(?:\.\.(?=['"`/])|\.(?=['"`/])|@(?=\/))[\w@+./[\]()-]*/g;
/** In a file that uses the file system, any string may be a path, or a part of one that is put together. */
const NAMED = /['"`](\.?\w[\w@+-]*(?:[./][\w@+-]+)*)/g;
/** The folder of one that ends in a value put into it, as `public/og${language}.png`. */
const HALF = /`(\.?\w[\w@+-]*(?:\/[\w@+-]+)*)\/[\w@+.-]*\$\{/g;
const USES_FILES = /['"](?:node:)?(?:fs|fs\/promises|child_process|worker_threads)['"]/;
const LISTS = /\breaddir|\bglob/;
const VARIABLE = /\bprocess\.env(?:\.|\[['"])([A-Z]\w+)/g;
/** Environment variables that change with the shell or the run, not with what a test does, or that the runner's settings set. */
const PASSING = /^(?:PATH|HOME|CI|GITHUB_\w+|NODE_ENV|VITEST\w*|TZ)$/;
/** What the cache of names may grow to before they are read anew. */
const MOST_BYTES = 20_000_000;

export const digest = (...parts) => {
  const hash = createHash('sha256');
  for (const part of parts) hash.update(part).update('\0');
  return hash.digest('hex').slice(0, 32);
};
const git = (root, ...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const all = (text, pattern, group = 0) => [...new Set([...text.matchAll(pattern)].map((match) => match[group]))];

/** What the text of a source names. */
export function namesIn(text) {
  return { imported: all(text, IMPORTED), named: USES_FILES.test(text) ? [...new Set([...all(text, NAMED, 1), ...all(text, HALF, 1)])] : [], lists: LISTS.test(text),
    variables: all(text, VARIABLE, 1).filter((name) => !PASSING.test(name)) };
}

/** Every file of the working tree Git tracks or would track, with the id of what it holds now. @returns {Map<string, string>} */
export function filesOf(root) {
  const ids = new Map();
  for (const line of git(root, 'ls-files', '-s', '-z').split('\0')) if (line) ids.set(line.slice(line.indexOf('\t') + 1), line.slice(7, line.indexOf(' ', 7)));
  for (const file of new Set(git(root, 'ls-files', '-m', '-o', '-d', '--exclude-standard', '-z').split('\0'))) {
    if (!file) continue;
    let held;
    try { held = readFileSync(path.join(root, file)); } catch { ids.delete(file); continue; }
    ids.set(file, createHash('sha1').update(`blob ${held.length}\0`).update(held).digest('hex'));
  }
  return ids;
}

/** The files not committed yet or, with none, those the branch wrote since it left main. */
export function changedFiles(root) {
  const asked = (...args) => { try { return git(root, ...args).split('\0').filter(Boolean); } catch { return []; } };
  const written = [...asked('diff', '--name-only', '-z', 'HEAD'), ...asked('ls-files', '-o', '--exclude-standard', '-z')];
  if (written.length) return written;
  const [since] = asked('merge-base', 'HEAD', 'origin/main');
  return since ? asked('diff', '--name-only', '-z', since.trim()) : [];
}

/** Where the checks of all worktrees of this repository keep what they know, or null outside of Git. */
export function cacheFolder(root) {
  try { return path.resolve(root, git(root, 'rev-parse', '--git-common-dir').trim(), 'checks'); } catch { return null; }
}

/** The names in each source, kept by the id of its text. */
function namesOf(root, ids, cache, read) {
  const store = cache && path.join(cache, 'names-3.jsonl'), held = new Map(), added = [];
  try {
    if (statSync(store).size > MOST_BYTES) rmSync(store, { force: true });
    // A line another command was adding at the same moment may be torn.
    for (const line of readFileSync(store, 'utf8').split('\n')) try { const [id, names] = JSON.parse(line); held.set(id, names); } catch { /* read again */ }
  } catch { /* the first run */ }
  const found = new Map();
  for (const [file, id] of ids) {
    if (!SOURCE.test(file)) continue;
    if (!held.has(id)) { held.set(id, namesIn(read(file))); added.push(JSON.stringify([id, held.get(id)])); }
    found.set(file, held.get(id));
  }
  if (store && added.length) { mkdirSync(cache, { recursive: true }); appendFileSync(store, `\n${added.join('\n')}\n`); }
  return found;
}

/** The files by path, and what a path stands for. */
class Tree {
  folders = new Map();
  constructor(ids) {
    this.ids = ids;
    for (const file of ids.keys()) for (let folder = path.posix.dirname(file); ; folder = path.posix.dirname(folder)) {
      const held = this.folders.get(folder);
      if (held) held.push(file); else this.folders.set(folder, [file]);
      if (folder === '.') break;
    }
  }

  /** The file at a path, as the bundler finds it, or the folder, with a slash. */
  at(name) {
    const at = path.posix.normalize(name).replace(/(?<=.)\/$/, '');
    if (at.startsWith('..')) return null;
    if (this.ids.has(at)) return at;
    const source = at.replace(/\.js$/, '');
    for (const end of ['.ts', '.tsx', '.mjs', '.js', '/index.ts', '/index.tsx']) if (this.ids.has(source + end)) return source + end;
    return this.folders.has(at) ? `${at}/` : null;
  }

  /** What a file names by a path from its own folder. Half a name, as in `./fixtures/day-${n}.json`, is its folder. */
  from(file, name) {
    const at = name.startsWith('@') ? name.slice(2) : path.posix.join(path.posix.dirname(file), name);
    return this.at(at) ?? (name.endsWith('/') ? null : this.at(path.posix.dirname(at)));
  }

  hash(name) {
    return name.endsWith('/') ? digest(name, ...this.folders.get(name === './' ? '.' : name.slice(0, -1)).flatMap((file) => [file, this.ids.get(file)]).sort()) : digest(name, this.ids.get(name) ?? '');
  }
}

/** The installed packages, the copies this repository holds of some and the runtime, for every check. */
export function surroundings(root, ids) {
  let packages = '';
  try { packages = JSON.stringify(JSON.parse(readFileSync(path.join(root, 'node_modules/.package-lock.json'), 'utf8')).packages); } catch { /* installed another way */ }
  const copies = [...ids].filter(([file]) => file.startsWith('vendor/')).map(([file, id]) => `${file}\0${id}`).sort();
  return digest(packages, ...copies, process.version, process.platform, process.arch);
}

/** One value for all files `reads` picks. */
export const treeValue = (root, reads, ids = filesOf(root)) => digest(surroundings(root, ids), ...[...ids].filter(([file]) => reads(file)).map(([file, id]) => `${file}\0${id}`).sort());

/** The kinds of tests. `setup`: the files every one of them loads; `settings`: what tells the runner how to load them. */
export const KINDS = {
  server: { isTest: (file) => /^(?:src\/server|scripts\/migrate|scripts\/check)\/.*\.test\.ts$/.test(file), setup: ['src/test/noNetwork.ts', 'src/test/serverOnly.ts'], settings: ['vitest.server.config.ts', 'tsconfig.json'] },
  interface: { isTest: (file) => /^src\/(?!server\/).*\.test\.tsx?$/.test(file), setup: ['src/test/setup.ts', 'src/test/serverOnly.ts'], settings: ['vitest.config.ts', 'tsconfig.json'] },
  scripts: { isTest: (file) => /^(?:scripts|ops)\/.*\.test\.mjs$/.test(file), setup: [], settings: [] },
};

/** What the tests of one kind load and read. */
export function testInputs(root, { isTest, setup, settings }, { ids = filesOf(root), cache = cacheFolder(root), read = (file) => readFileSync(path.join(root, file), 'utf8') } = {}) {
  const tree = new Tree(ids), names = namesOf(root, ids, cache, read), edges = new Map(), hashes = new Map();
  for (const [file, { imported, named, lists }] of names) {
    const own = path.posix.dirname(file), to = new Set(imported.map((name) => tree.from(file, name)));
    for (const name of named) { to.add(tree.at(name)); to.add(tree.at(path.posix.join(own, name))); }
    // One that lists a folder may list its own, and a path given to a helper starts from the folder that one reads.
    if (named.length && lists) {
      // It may follow the imports of all it finds there.
      for (const folder of [...to]) if (folder?.endsWith('/') && folder !== './') for (const held of tree.folders.get(folder.slice(0, -1))) if (SOURCE.test(held)) to.add(held);
      to.add(`${own}/`);
    }
    if (named.length) for (const folder of [...to]) if (folder?.endsWith('/')) for (const name of [...imported, ...named]) to.add(tree.at(path.posix.join(folder, name)));
    to.delete(null); to.delete(file); to.delete('./');
    // What it asks Git about may be anything.
    if (named.includes('git')) to.add('./');
    edges.set(file, [...to]);
  }
  const reach = (starts) => {
    const seen = new Set(starts), open = [...starts];
    while (open.length) for (const next of edges.get(open.pop()) ?? []) if (!seen.has(next)) { seen.add(next); open.push(next); }
    return seen;
  };
  /** How many steps each file is from the nearest of these, by what names it. A folder is a step from what it holds. */
  const steps = (files) => {
    const by = new Map(), found = new Map(), folders = new Set();
    for (const [file, to] of edges) for (const other of to) { const held = by.get(other); if (held) held.push(file); else by.set(other, [file]); }
    for (const file of files) for (let folder = path.posix.dirname(file); folder !== '.'; folder = path.posix.dirname(folder)) folders.add(`${folder}/`);
    let open = files, next = [...folders];
    for (let step = 0; open.length; step++) {
      for (const name of open) if (!found.has(name)) { found.set(name, step); next.push(...by.get(name) ?? []); }
      open = next; next = [];
    }
    return found;
  };
  const hash = (name) => { let value = hashes.get(name); if (!value) hashes.set(name, value = tree.hash(name)); return value; };
  const variables = new Set([...names.values()].flatMap((found) => found.variables));
  const rest = digest(surroundings(root, ids), ...settings.map((file) => `${file}\0${ids.get(file)}`), ...[...variables].filter((name) => process.env[name] !== undefined).sort().map((name) => `${name}=${process.env[name]}`));
  return {
    files: [...ids.keys()].filter(isTest),
    of: (file) => [...reach([file, ...setup])],
    steps,
    value: (file) => digest(rest, ...[...reach([file, ...setup])].map(hash).sort()),
  };
}
