/**
 * Lints the files that no run on this machine found clean as they are.
 *
 *   npm run lint                the files that are new to the linter
 *   npm run lint -- --all       every file, as GitHub does
 *   npm run lint -- src/peek    those, every time
 */
import path from 'node:path';
import { ESLint } from 'eslint';
import { cacheFolder, digest, filesOf, surroundings } from './checks/inputs.mjs';
import { Passed } from './checks/passed.mjs';

const root = path.join(import.meta.dirname, '..');

/** The files not known to be clean. The rules look at one file at a time, but for the one that knows the site's pages by their folders. */
export function lintState() {
  const ids = filesOf(root), passed = new Passed(cacheFolder(root), 'lint');
  const pages = new Set([...ids.keys()].filter((file) => file.startsWith('app/')).map((file) => path.posix.dirname(file)));
  const around = digest(surroundings(root, ids), ids.get('eslint.config.js') ?? '', ...[...pages].sort());
  const values = new Map([...ids].filter(([file]) => /\.(?:[cm]?[jt]s|[jt]sx)$/.test(file)).map(([file, id]) => [file, digest(around, file, id)]));
  return { values, passed, open: [...values].filter(([, value]) => !passed.has(value)).map(([file]) => file) };
}

export async function lint(args) {
  const named = args.filter((arg) => !['--all', '--fix'].includes(arg)), everything = args.includes('--all') || Boolean(process.env.CI);
  const { values, passed, open } = lintState();
  const files = everything ? [...values.keys()] : open;
  if (!named.length && !files.length) { console.log(`Lint: all ${values.size} files were clean before.`); return 0; }
  if (!named.length) console.log(`Lint: ${files.length} of ${values.size} files.`);
  const eslint = new ESLint({ cwd: root, warnIgnored: false, fix: args.includes('--fix') });
  const results = await eslint.lintFiles(named.length ? named : everything ? ['.'] : open);
  await ESLint.outputFixes(results);
  const report = await (await eslint.loadFormatter('stylish')).format(results);
  if (report) console.log(report);
  const nameOf = ({ filePath }) => path.relative(root, filePath);
  const faulty = new Set(results.filter(({ messages }) => messages.length).map(nameOf));
  // A run that names no file says of those the settings leave out, too, that nothing is wrong with them.
  const clean = (named.length ? results.map(nameOf) : files).filter((file) => !faulty.has(file));
  const now = lintState().values;
  passed.add(clean.filter((file) => values.has(file) && values.get(file) === now.get(file)).map((file) => values.get(file)));
  return faulty.size ? 1 : 0;
}

if (process.argv[1] === import.meta.filename) process.exitCode = await lint(process.argv.slice(2));
