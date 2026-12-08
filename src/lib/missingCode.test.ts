import { expect, it } from 'vitest';
import { codeDidNotArrive } from './missingCode';

function named(name: string, message: string): Error {
  const error = new Error(message);
  error.name = name;
  return error;
}

it('knows a script that did not arrive, as the bundler and each browser say it', () => {
  for (const error of [
    named('ChunkLoadError', 'Failed to load chunk /_next/static/chunks/1k9lti2t11_nt.js from module 964893'),
    named('ChunkLoadError', 'Loading chunk 42 failed.'),
    new Error('Failed to load chunk /_next/static/chunks/a.js'),
    new TypeError('Failed to fetch dynamically imported module: https://peek.example/_next/static/chunks/a.js'),
    new TypeError('Importing a module script failed.'),
    new TypeError('error loading dynamically imported module'),
    { name: 'ChunkLoadError', message: 'gone' },
  ]) expect(codeDidNotArrive(error), String(error)).toBe(true);
});

it('takes no other error for one', () => {
  for (const error of [
    new TypeError('x is not a function'),
    new TypeError('Failed to fetch'),
    new Error('Minified React error #418'),
    'Failed to load chunk',
    { digest: '123' },
    null,
    undefined,
  ]) expect(codeDidNotArrive(error), String(error)).toBe(false);
});
