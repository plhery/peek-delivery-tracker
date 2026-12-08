// Records the inputs the scraper's own tests hand its parser (shared/parse-inputs.json). `npm run ios:resources`
// answers them with the installed scraper into ParseGolden.json, which the iPhone and Android readers replay.
//
//   npm run parse:golden -- <dir>
//
// <dir> is a worktree of the scraper's repository with its dependencies installed, at the release the app pins or
// later. Its test run hands every input it parses to a hook in two files this script writes beside its
// vitest.config.ts and removes afterwards.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const target = path.join(root, 'shared', 'parse-inputs.json');
// The tests' long inputs measure speed, not reading.
const LONGEST = 2000;

const scraper = process.argv[2] && path.resolve(process.argv[2]);
if (!scraper || !fs.existsSync(path.join(scraper, 'core', 'detection', 'parse.ts'))) {
  console.error('Usage: npm run parse:golden -- <scraper worktree>');
  process.exit(1);
}

const setup = path.join(scraper, '.parse-golden.setup.ts');
const config = path.join(scraper, '.parse-golden.config.ts');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'parse-golden-'));
const out = path.join(scratch, 'inputs.jsonl');
fs.writeFileSync(setup, [
  "import fs from 'node:fs';",
  "import { vi } from 'vitest';",
  `vi.mock(import(${JSON.stringify(path.join(scraper, 'core', 'detection', 'parse.ts'))}), async (importOriginal) => {`,
  '  const parse = await importOriginal();',
  '  return { ...parse, parseTrackingInput: (raw: string) => {',
  `    if (typeof raw === 'string') fs.appendFileSync(${JSON.stringify(out)}, JSON.stringify(raw) + '\\n');`,
  '    return parse.parseTrackingInput(raw);',
  '  } };',
  '});',
  '',
].join('\n'));
fs.writeFileSync(config, [
  "import { defineConfig, mergeConfig } from 'vitest/config';",
  "import base from './vitest.config';",
  "export default mergeConfig(base, defineConfig({ test: { setupFiles: ['./.parse-golden.setup.ts'] } }));",
  '',
].join('\n'));
try {
  const run = spawnSync('npx', ['vitest', 'run', '--config', '.parse-golden.config.ts', '--reporter=dot'], { cwd: scraper, stdio: 'inherit' });
  if (run.status !== 0) throw new Error(`The scraper's tests failed in ${scraper}.`);
  const recorded = fs.readFileSync(out, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));
  const inputs = [...new Set(recorded)].filter((input) => input.length <= LONGEST).sort();
  fs.writeFileSync(target, `[\n${inputs.map((input) => JSON.stringify(input)).join(',\n')}\n]\n`);
  console.log(`Recorded ${inputs.length} inputs in ${path.relative(root, target)}; run npm run ios:resources.`);
} finally {
  fs.rmSync(setup, { force: true });
  fs.rmSync(config, { force: true });
  fs.rmSync(scratch, { recursive: true, force: true });
}
