import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const source = join(__dirname);
/**
 * The email's own page, an assistant's consent page, Android's steps and the page of the code to scan for the app are
 * no screens of the application: they load their stylesheets themselves.
 */
const ELSEWHERE = ['components/EmailOff.css', 'components/AssistantConsent.css', 'components/AndroidTestScreen.css', 'components/PhoneAppScreen.css'];
/** The whole list, and the parts of it an address starts with. */
const LISTS = ['cascade.ts', 'cascade.first.ts', 'cascade.door.ts', 'cascade.parcel.ts'];

const read = (file: string) => readFileSync(join(source, file), 'utf8');

function files(directory: string, named: RegExp): string[] {
  return readdirSync(join(source, directory), { recursive: true, encoding: 'utf8' }).filter((file) => named.test(file)).map((file) => join(directory, file));
}

/** A list's own stylesheets, without those of the lists it starts with. */
const own = (list: string) => [...read(list).matchAll(/^import '\.\/(.+\.css)';$/gm)].map((match) => match[1]);
const listed = LISTS.flatMap(own);

function resolve(from: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) return null;
  const base = join(dirname(from), specifier);
  return ['', '.ts', '.tsx', '/index.ts', '/index.tsx'].map((ending) => base + ending).find((file) => existsSync(join(source, file)) && statSync(join(source, file)).isFile()) ?? null;
}

/** A file and all it brings along: what is fetched later (`import()`) is not among it. */
function together(entry: string): string[] {
  const seen = new Set([entry]);
  for (const file of seen) {
    if (!/\.tsx?$/.test(file)) continue;
    for (const [, specifier] of read(file).matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/gm)) {
      const found = resolve(file, specifier);
      if (found) seen.add(found);
    }
  }
  return [...seen];
}

/** The class names a component's `className` writes out. */
function drawn(file: string): string[] {
  return [...read(file).matchAll(/[cC]lassName=(?:"([^"]*)"|\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\})/g)]
    .flatMap(([, plain, code]) => (plain ?? code).match(/-{0,2}[A-Za-z_][\w-]*\w/g) ?? []);
}

/** The selectors of a stylesheet, without its keyframes. */
function selectors(sheet: string): string[] {
  const text = read(sheet).replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  return [...text.matchAll(/(?:^|[{};])\s*([^{};@]+)\{/g)].flatMap(([, list]) => list.split(/,(?![^(]*\))/)).map((selector) => selector.trim().replace(/\s+/g, ' '));
}

it('lists every stylesheet of the application’s screens once', () => {
  const written = ['components', 'peek'].flatMap((directory) => files(directory, /\.css$/)).filter((file) => !ELSEWHERE.includes(file));
  expect(new Set(listed).size).toBe(listed.length);
  expect([...listed].sort()).toEqual(written.sort());
  expect(together('cascade.ts').filter((file) => file.endsWith('.css')).sort()).toEqual(written.sort());
});

it('leaves the listed stylesheets to the lists alone, so none arrives with a screen’s code and out of order', () => {
  const sheets = new Set(listed);
  const imported = files('.', /\.tsx?$/).filter((file) => !LISTS.includes(file)).flatMap((file) => [...read(file).matchAll(/^import '(\.{1,2}\/.+\.css)';$/gm)]
    .map((match) => join(dirname(file), match[1])).filter((sheet) => sheets.has(sheet)).map((sheet) => `${file} imports ${sheet}`));
  expect(imported).toEqual([]);
});

/** A page's first file, and the classes it writes that it never draws before the whole list is here. */
const ADDRESSES = [
  // The words over the page wear Pip once an answer sent moves him, and a truck still awaited is an order's.
  { address: 'the landing', entry: 'DoorClientApplication.tsx', later: /\.small-pip|--awaited/ },
  // Nor does it draw the deliveries' frame, which `/` alone shows while they open.
  { address: 'a parcel’s page', entry: 'ParcelClientApplication.tsx', later: /\.small-pip|--awaited|\.entry-|\.app__navigation-dot/ },
];

describe.each(ADDRESSES)('$address', ({ entry, later }) => {
  const start = together(entry);

  it('names the stylesheets of all it draws first', () => {
    const classes = new Set(start.filter((file) => file.endsWith('.tsx')).flatMap(drawn));
    const missing = listed.filter((sheet) => !start.includes(sheet) && !sheet.endsWith('.module.css')).flatMap((sheet) => selectors(sheet)
      .filter((selector) => !later.test(selector))
      .filter((selector) => { const names = selector.replace(/:not\([^)]*\)/g, '').match(/\.-?[A-Za-z_][\w-]*/g); return names?.every((name) => classes.has(name.slice(1))); })
      .map((selector) => `${sheet}: ${selector}`));
    expect(missing).toEqual([]);
  });

  it('has the keyframes its stylesheets play, which would otherwise start once a later stylesheet names them', () => {
    const plain = (sheet: string) => read(sheet).replace(/\/\*[\s\S]*?\*\//g, '');
    const named = (sheets: string[]) => new Set(sheets.flatMap((sheet) => [...plain(sheet).matchAll(/@keyframes\s+([\w-]+)/g)].map((match) => match[1])));
    const sheets = ['styles.css', ...start.filter((file) => file.endsWith('.css') && file !== 'styles.css')];
    const here = named(sheets);
    const later = [...named(listed)].filter((name) => !here.has(name));
    const played = sheets.flatMap((sheet) => [...plain(sheet).matchAll(/(?:animation(?:-name)?|--[\w-]+)\s*:([^;}]*)/g)].flatMap(([, value]) => value.split(/[\s,]+/)
      .filter((word) => later.includes(word)).map((word) => `${sheet}: ${word}`)));
    expect(played).toEqual([]);
  });

  it('finds the whole list with every screen it fetches later', () => {
    const fetched = [...new Set(start.filter((file) => /\.tsx?$/.test(file)).flatMap((file) => [...read(file).matchAll(/(?<!typeof )\bimport\('(\.[^']+)'\)/g)].flatMap((match) => resolve(file, match[1]) ?? [])))];
    const drawing = fetched.filter((file) => together(file).some((part) => part.endsWith('.tsx') && drawn(part).length));
    expect(drawing).toContain('peek/ParcelScreens.ts');
    // `frontDoorCode` asks for the list beside the front door, which the landing's first file imports without it; the
    // page's functions for a browser's assistant draw nothing.
    const without = ['peek/FrontDoor.tsx', 'peek/devicePageTools.ts'];
    expect(drawing.filter((file) => !without.includes(file) && !together(file).includes('cascade.ts'))).toEqual([]);
  });
});

it('reads the same whichever of the landing and a parcel’s page came first: neither’s own stylesheets reach into the other', () => {
  const door = own('cascade.door.ts').flatMap(selectors);
  expect(own('cascade.parcel.ts').flatMap(selectors).filter((selector) => !/\.peekp|\[data-readers/.test(selector))).toEqual([]);
  expect(door.filter((selector) => selector.includes('.peekp') && !selector.includes('.peek-ai-card'))).toEqual([]);
});
