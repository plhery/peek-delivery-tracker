/**
 * The checks a change touches, the nearest first. What passed on this machine with the same files, imports, packages and
 * settings is not run again (`checks/inputs.mjs`), so nothing has to say what changed.
 *
 *   npm run check             contract, types, the nearest tests, lint, the other tests, the scripts' tests
 *   npm run check -- --near   leaves the other tests, and a lint of many files
 *   npm run check -- --list   only says what it would run
 *
 * GitHub runs everything, with the browser tests, the build and the coverage it asks for.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { cacheFolder, changedFiles, filesOf, KINDS, testInputs, treeValue } from './checks/inputs.mjs';
import { Passed } from './checks/passed.mjs';
import { lint, lintState } from './lint.mjs';

const root = path.join(import.meta.dirname, '..');
const args = new Set(process.argv.slice(2));
/** How many tests of a kind run first. */
const NEAR = 20;
/** The most files `--near` lints: more wait for the whole check. */
const FEW = 200;

const cache = cacheFolder(root), ids = filesOf(root);
const run = (command, ...rest) => spawnSync(command, rest, { cwd: root, stdio: 'inherit' }).status ?? 1;
const changed = changedFiles(root);

/** The tests of a kind that did not pass yet as they are: those the fewest imports away from what changed first, then those that load least. */
function tests(kind) {
  const inputs = testInputs(root, KINDS[kind], { ids, cache }), passed = new Passed(cache, 'tests');
  const open = inputs.files.filter((file) => !passed.has(inputs.value(file)));
  const steps = inputs.steps(changed), away = new Map(open.map((file) => [file, [steps.get(file) ?? Infinity, inputs.of(file).length]]));
  const by = (one, other) => one === other ? 0 : one - other;
  open.sort((a, b) => by(away.get(a)[0], away.get(b)[0]) || by(away.get(a)[1], away.get(b)[1]));
  return { all: inputs.files.length, near: open.slice(0, NEAR), far: open.slice(NEAR), values: inputs.value };
}

/** A check of the whole tree at once, by what it reads of it. */
function whole(name, reads, ...command) {
  const passed = new Passed(cache, name), before = treeValue(root, reads, ids);
  return { name, open: passed.has(before) ? 0 : 1, run: () => { const status = run(...command); if (!status && treeValue(root, reads) === before) passed.add([before]); return status; } };
}

/** The scripts' own tests, which Node runs. */
function scriptTests() {
  const { near, far, all, values } = tests('scripts'), open = [...near, ...far];
  return { name: "scripts' tests", open: open.length, all, run: () => {
    const status = run(process.execPath, '--test', '--test-concurrency=4', ...open);
    if (status) return status;
    const after = testInputs(root, KINDS.scripts, { cache });
    new Passed(cache, 'tests').add(open.map((file) => values(file)).filter((value, at) => after.value(open[at]) === value));
    return 0;
  } };
}

const unlinted = lintState(), near = args.has('--near');
const server = tests('server'), pages = tests('interface');
const vitest = (config, files, all) => () => run('npx', 'vitest', 'run', '--config', config, ...(files.length === all ? [] : files));
const step = (name, { all }, files, config) => ({ name, open: files.length, all, run: vitest(config, files, all) });
const steps = [
  { name: 'contract', open: 1, run: () => run('npm', 'run', '-s', 'test:contract') },
  whole('types', (file) => /\.(?:tsx?|m?js|json|css)$/.test(file) && !/^(?:android|content|ios|public|supabase)\//.test(file), 'npm', 'run', '-s', 'typecheck'),
  step("the server's nearest tests", server, server.near, 'vitest.server.config.ts'),
  step("the pages' nearest tests", pages, pages.near, 'vitest.config.ts'),
  ...near && unlinted.open.length > FEW ? [] : [{ name: 'lint', open: unlinted.open.length, all: unlinted.values.size, run: () => lint([]) }],
  ...near ? [] : [
    step("the server's other tests", server, server.far, 'vitest.server.config.ts'),
    step("the pages' other tests", pages, pages.far, 'vitest.config.ts'),
    scriptTests(),
  ],
];
console.log(steps.map(({ name, open, all }) => `${name}: ${all === undefined ? open ? 'to run' : 'passed before' : `${open} of ${all} files`}`).join('\n'));
if (!args.has('--list')) for (const { name, open, run: start } of steps) {
  if (!open) continue;
  const since = performance.now(), status = await start();
  console.log(`${status ? '✗' : '✓'} ${name}, ${((performance.now() - since) / 1_000).toFixed(1)} s\n`);
  if (status) { process.exitCode = status; break; }
}
