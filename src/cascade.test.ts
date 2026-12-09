import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { expect, it } from 'vitest';

const source = join(__dirname);
/**
 * The email's own page, an assistant's consent page, Android's steps and the page of the code to scan for the app are
 * no screens of the application: they load their stylesheets themselves.
 */
const ELSEWHERE = ['components/EmailOff.css', 'components/AssistantConsent.css', 'components/AndroidTestScreen.css', 'components/PhoneAppScreen.css'];

function stylesheets(directory: string): string[] {
  return readdirSync(join(source, directory), { withFileTypes: true }).flatMap((entry) => entry.isDirectory()
    ? stylesheets(join(directory, entry.name))
    : entry.name.endsWith('.css') ? [join(directory, entry.name)] : []);
}

function sources(directory: string): string[] {
  return readdirSync(join(source, directory), { withFileTypes: true }).flatMap((entry) => entry.isDirectory()
    ? sources(join(directory, entry.name))
    : /\.tsx?$/.test(entry.name) ? [join(directory, entry.name)] : []);
}

const listed = [...readFileSync(join(source, 'cascade.ts'), 'utf8').matchAll(/^import '\.\/(.+\.css)';$/gm)].map((match) => match[1]);

it('lists every stylesheet of the application’s screens, so none arrives later and out of order', () => {
  const written = ['components', 'peek'].flatMap(stylesheets).map((file) => relative('.', file)).filter((file) => !ELSEWHERE.includes(file));
  expect(new Set(listed).size).toBe(listed.length);
  expect([...listed].sort()).toEqual(written.sort());
});

it('leaves the listed stylesheets to cascade.ts alone, so a screen’s code brings none along and every page links the same few files', () => {
  const sheets = new Set(listed);
  const imported = sources('.').filter((file) => file !== 'cascade.ts').flatMap((file) => [...readFileSync(join(source, file), 'utf8')
    .matchAll(/^import '(\.{1,2}\/.+\.css)';$/gm)].map((match) => join(dirname(file), match[1])).filter((sheet) => sheets.has(sheet))
    .map((sheet) => `${file} imports ${sheet}`));
  expect(imported).toEqual([]);
});
