import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { cacheFolder, changedFiles, KINDS, namesIn, testInputs, treeValue } from './checks/inputs.mjs';
import { Passed } from './checks/passed.mjs';

const root = mkdtempSync(path.join(tmpdir(), 'checks-'));
after(() => rmSync(root, { recursive: true, force: true }));
const files = {
  '.gitignore': 'node_modules\n',
  'node_modules/.package-lock.json': '{ "version": "1.0.0", "packages": { "node_modules/luxon": { "version": "3.7.2" } } }',
  'tsconfig.json': '{}',
  'vitest.config.ts': 'export default {};',
  'vitest.server.config.ts': 'export default {};',
  'src/test/setup.ts': "import '../words';",
  'src/test/noNetwork.ts': 'export {};',
  'src/test/serverOnly.ts': 'export {};',
  'src/words.ts': "export { default } from '../shared/locales/en.json';",
  'shared/locales/en.json': '{}',
  'shared/shapes/a.json': '1',
  'src/map/index.tsx': "import shape from '@/shared/shapes/a.json';\nexport const map = shape;",
  'src/Page.tsx': "import { map } from './map';\nexport const page = map;",
  'src/Page.css': '.page {}',
  'src/Page.test.tsx': "import { page } from './Page';\npage;",
  'src/later.test.ts': "const { page } = await import('./Page.js');\npage;",
  'src/style.test.ts': "import { readFileSync } from 'node:fs';\nconst style = (name: string) => readFileSync(join(import.meta.dirname, name));\nstyle('Page.css');",
  'src/server/list.ts': 'export const list = String(process.env.PICKED);',
  'src/server/list.test.ts': "import { list } from './list';\nlist;",
  'src/server/mail.test.ts': "import { readFileSync } from 'node:fs';\nconst mail = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url));\nmail('a.eml'); mail('../../../docs/b.md');",
  'src/server/fixtures/a.eml': 'a',
  'docs/b.md': 'b',
  'src/server/picture.ts': "import { readFileSync } from 'node:fs';\nexport const picture = (language: string) => readFileSync(join(process.cwd(), `public/og${language}.png`));",
  'src/server/picture.test.ts': "import { picture } from './picture';\npicture('-fr');",
  'public/og-fr.png': 'fr',
  'app/page.tsx': "import words from '../content/home.json';\nexport default words;",
  'content/home.json': '{}',
  'src/links/imports.test.ts': "import { readdirSync } from 'node:fs';\nfor (const page of readdirSync(join(ROOT, 'app'))) follow(page);",
  'vendor/domutils/index.js': '',
  'supabase/migrations/1.sql': 'select 1;',
  'scripts/migrations.test.mjs': "import { readdirSync } from 'node:fs';\nreaddirSync(path.join(root, 'supabase', 'migrations'));",
  'scripts/history.test.mjs': "import { execFileSync } from 'node:child_process';\nexecFileSync('git', ['ls-files']);",
};
const write = (name, text) => { mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); writeFileSync(path.join(root, name), text); };
for (const [name, text] of Object.entries(files)) write(name, text);
execFileSync('git', ['init', '-q', root]);
execFileSync('git', ['-C', root, 'add', '.']);

const values = () => new Map(Object.values(KINDS).flatMap((kind) => { const inputs = testInputs(root, kind); return inputs.files.map((file) => [file, inputs.value(file)]); }));
/** Which tests' values a change moves. It is undone after it. */
function moved(name, text = `${files[name] ?? ''}\n`, change = () => write(name, text)) {
  const before = values();
  change();
  const now = values();
  execFileSync('git', ['-C', root, 'clean', '-fdq']);
  for (const [file, held] of Object.entries(files)) write(file, held);
  delete process.env.PICKED;
  assert.deepEqual(values(), before);
  return [...now].filter(([file, value]) => before.get(file) !== value).map(([file]) => file).filter((file) => file !== 'scripts/history.test.mjs').sort();
}
const pages = ['src/Page.test.tsx', 'src/later.test.ts', 'src/links/imports.test.ts', 'src/style.test.ts'], server = ['src/server/list.test.ts', 'src/server/mail.test.ts', 'src/server/picture.test.ts'];

describe('what a test depends on', () => {
  it('is all it loads, however far, by a relative path or from the top', () => {
    assert.deepEqual(moved('shared/shapes/a.json'), ['src/Page.test.tsx', 'src/later.test.ts']);
    assert.deepEqual(moved('src/server/list.ts'), ['src/server/list.test.ts']);
    assert.deepEqual(moved('src/Page.test.tsx'), ['src/Page.test.tsx']);
  });

  it('is what it reads by a name it puts together with a folder', () => {
    assert.deepEqual(moved('src/Page.css'), ['src/style.test.ts']);
    assert.deepEqual(moved('src/server/fixtures/a.eml'), ['src/server/mail.test.ts']);
    assert.deepEqual(moved('src/server/fixtures/c.eml', 'c'), ['src/server/mail.test.ts']);
    assert.deepEqual(moved('docs/b.md'), ['src/server/mail.test.ts']);
    assert.deepEqual(moved('supabase/migrations/2.sql', 'select 2;'), ['scripts/migrations.test.mjs']);
    assert.deepEqual(moved('public/og-fr.png'), ['src/server/picture.test.ts']);
  });

  it('is what the sources in a folder it lists import', () => {
    assert.deepEqual(moved('content/home.json'), ['src/links/imports.test.ts']);
  });

  it('is what its kind of tests has around it', () => {
    assert.deepEqual(moved('shared/locales/en.json'), pages);
    assert.deepEqual(moved('vitest.config.ts'), pages);
    assert.deepEqual(moved('vitest.server.config.ts'), server);
    assert.deepEqual(moved('src/test/noNetwork.ts'), server);
  });

  it('is the packages and the variables its code reads', () => {
    const lock = 'node_modules/.package-lock.json', all = [...pages, 'scripts/migrations.test.mjs', ...server].sort();
    assert.deepEqual(moved(lock, files[lock].replace('3.7.2', '3.7.3')), all);
    assert.deepEqual(moved(lock, files[lock].replace('1.0.0', '1.0.1')), []);
    assert.deepEqual(moved('', '', () => { process.env.PICKED = '1'; }), all);
  });

  it('may be any file, for one that asks Git', () => {
    const before = values().get('scripts/history.test.mjs');
    write('docs/b.md', 'c');
    assert.notEqual(values().get('scripts/history.test.mjs'), before);
    write('docs/b.md', files['docs/b.md']);
    assert.equal(values().get('scripts/history.test.mjs'), before);
  });

  it('is no variable the runner sets itself', () => {
    assert.deepEqual(namesIn("process.env.TZ; process.env.NODE_ENV; process.env['CRON_SECRET']").variables, ['CRON_SECRET']);
  });
});

describe('the tests nearest to a change', () => {
  it('are the fewest imports away from it', () => {
    const nearest = (kind, ...changed) => { const { files: found, steps } = testInputs(root, KINDS[kind]), away = steps(changed); return Object.fromEntries(found.filter((file) => away.has(file)).map((file) => [file, away.get(file)])); };
    assert.deepEqual(nearest('interface', 'src/map/index.tsx'), { 'src/Page.test.tsx': 2, 'src/later.test.ts': 2 });
    assert.deepEqual(nearest('interface', 'src/map/index.tsx', 'src/later.test.ts'), { 'src/Page.test.tsx': 2, 'src/later.test.ts': 0 });
    assert.deepEqual(nearest('server', 'src/server/list.ts'), { 'src/server/list.test.ts': 1 });
    assert.deepEqual(nearest('server', 'src/server/fixtures/c.eml'), { 'src/server/mail.test.ts': 2 });
    assert.deepEqual(nearest('server', 'gone.ts'), {});
  });

  it('go by what is not committed yet, or else by what the branch wrote', () => {
    const git = (...args) => execFileSync('git', ['-C', root, '-c', 'user.name=a', '-c', 'user.email=a@example.com', '-c', 'core.hooksPath=/dev/null', '-c', 'commit.gpgsign=false', ...args]);
    const commit = () => git('commit', '-q', '-a', '-m', 'a');
    commit();
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    assert.deepEqual(changedFiles(root), []);
    write('src/server/list.ts', '');
    commit();
    assert.deepEqual(changedFiles(root), ['src/server/list.ts']);
    write('src/new.ts', '');
    write('src/Page.tsx', '');
    assert.deepEqual(changedFiles(root), ['src/Page.tsx', 'src/new.ts']);
    rmSync(path.join(root, 'src/new.ts'));
    git('reset', '-q', '--hard', 'origin/main');
  });
});

it('a check of the whole tree looks at the files it reads', () => {
  const value = () => treeValue(root, (file) => file.endsWith('.ts')), before = value();
  write('docs/b.md', 'c');
  assert.equal(value(), before);
  write('docs/b.md', files['docs/b.md']);
  write('src/new.ts', '');
  assert.notEqual(value(), before);
  rmSync(path.join(root, 'src/new.ts'));
});

it('the checks that passed are known to the next command, whole lines only', () => {
  const cache = cacheFolder(root), value = 'a'.repeat(32);
  assert.equal(new Passed(cache, 'tests').has(value), false);
  new Passed(cache, 'tests').add([value]);
  appendFileSync(path.join(cache, 'tests.txt'), 'b'.repeat(20));
  new Passed(cache, 'tests').add(['c'.repeat(32)]);
  const passed = new Passed(cache, 'tests');
  assert.deepEqual([value, 'b'.repeat(20), 'c'.repeat(32)].map((one) => passed.has(one)), [true, false, true]);
  assert.equal(new Passed(null, 'tests').has(value), false);
});
