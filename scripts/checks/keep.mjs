/**
 * After a Vitest run: keeps which test files passed, each by the value of all it depends on, for `npm run check`.
 */
import { lstatSync } from 'node:fs';
import path from 'node:path';
import { cacheFolder, filesOf, KINDS, testInputs } from './inputs.mjs';
import { Passed } from './passed.mjs';

const ROOT = path.join(import.meta.dirname, '../..');

/** @param {import('vitest/node').TestProject} project */
export default function setup({ vitest }) {
  const { testNamePattern, watch } = vitest.config;
  const cache = cacheFolder(ROOT);
  if (testNamePattern || watch || process.env.CI || !cache) return undefined;
  const started = Date.now();
  const inputs = (ids) => [KINDS.interface, KINDS.server].map((kind) => testInputs(ROOT, kind, { ids, cache }));
  const before = new Map(inputs(filesOf(ROOT)).flatMap(({ files, value }) => files.map((file) => [file, value(file)])));
  return () => {
    if (vitest.state.getUnhandledErrors().length) return;
    const ids = filesOf(ROOT), after = inputs(ids);
    // A file written during the run may have been read before or after.
    const written = [...ids.keys()].filter((file) => lstatSync(path.join(ROOT, file)).ctimeMs >= started);
    const stands = (file, { of }) => !written.length || !of(file).some((name) => name.endsWith('/') ? written.some((other) => name === './' || other.startsWith(name)) : written.includes(name));
    const passed = vitest.state.getTestModules().filter((module) => module.state() === 'passed').map((module) => path.relative(ROOT, module.moduleId));
    new Passed(cache, 'tests').add(passed.filter((file) => after.some((kind) => kind.files.includes(file) && before.get(file) === kind.value(file) && stands(file, kind))).map((file) => before.get(file)));
  };
}
