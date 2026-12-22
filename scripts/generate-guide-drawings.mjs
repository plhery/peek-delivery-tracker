import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

/**
 * The guides' drawings (`src/guides/scenes.tsx`) as files the guides' pages show: `public/guide-pictures/<id>.svg`.
 * A drawing in the page itself would be sent twice, as its markup and as the data React reads. A file takes nothing
 * from the page around it, so each holds its own tones and the styles that move Pip, and its address says how to draw
 * it: `#dark` in the dark tones, `#still` without motion, `#dark-still` both.
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const drawingsRoot = path.join(root, 'public', 'guide-pictures');
const read = (file) => readFileSync(path.join(root, file), 'utf8');

/** A style sheet's rules and at-rules, each as what stands before its braces and what is between them. */
function rulesOf(css) {
  const rules = [];
  let depth = 0;
  let start = 0;
  let open = 0;
  for (let index = 0; index < css.length; index += 1) {
    if (css[index] === '{' && ++depth === 1) open = index;
    if (css[index] === '}' && --depth === 0) {
      rules.push({ head: css.slice(start, open).trim(), body: css.slice(open + 1, index).trim() });
      start = index + 1;
    }
  }
  return rules;
}

/** The rules without comments, their spaces and line breaks folded. */
const plain = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ');

/** Whether a drawing has each class and each attribute a selector names. */
function fits(selector, markup, used) {
  const classes = [...selector.matchAll(/\.([\w-]+)/g)].map(([, name]) => name);
  const attributes = [...selector.matchAll(/\[([\w-]+)(?:="?([\w-]+)"?)?\]/g)].map(([, name, value]) => ` ${name}="${value === undefined ? '' : `${value}"`}`);
  return classes.length > 0 && classes.every((name) => used.has(name)) && attributes.every((attribute) => markup.includes(attribute));
}

/** The page's tones by name, in light or in dark. */
function tones(selector) {
  const rule = rulesOf(plain(read('public/theme.css'))).find(({ head }) => head === selector);
  if (!rule) throw new Error(`public/theme.css has no ${selector}`);
  return new Map([...rule.body.matchAll(/(--[\w-]+): ([^;]+);/g)].map(([, name, value]) => [name, value]));
}

/** The drawings' own code, run here, and the style sheet of the classes it names. */
async function bundle() {
  const { outputFiles } = await build({
    entryPoints: [path.join(root, 'src/guides/scenes.tsx')], bundle: true, write: false, outdir: root,
    format: 'cjs', platform: 'node', jsx: 'automatic', external: ['react', 'react/jsx-runtime'],
    loader: { '.module.css': 'local-css' }, logLevel: 'error',
  });
  const output = (extension) => outputFiles.find((file) => file.path.endsWith(extension)).text;
  const require = createRequire(import.meta.url);
  const scenes = { exports: {} };
  new Function('module', 'exports', 'require', output('.js'))(scenes, scenes.exports, require);
  const draw = (id) => require('react-dom/server').renderToStaticMarkup(require('react').createElement(scenes.exports.GuideDrawing, { id }));
  return { ids: scenes.exports.GUIDE_SCENES, draw, css: plain(output('.css')) };
}

/** Each drawing's file by its name. */
export async function guideDrawings() {
  const { ids, draw, css } = await bundle();
  const light = tones(':root');
  const dark = tones(':root[data-appearance="dark"]');
  // A parcel's flaps are styled for the whole app: here they only need their place on the hinge, open or shut.
  const flaps = rulesOf(plain(read('src/styles.css'))).filter(({ head }) => /^\.parcel-illustration__flap(?:--\w+)?$/.test(head));
  const sheet = [...flaps, ...rulesOf(css)];
  return new Map(ids.map((id) => {
    const markup = draw(id);
    const used = new Set([...markup.matchAll(/class="([^"]+)"/g)].flatMap(([, names]) => names.split(' ')));
    const needs = (rules) => rules.filter(({ head }) => !head.startsWith('@')).flatMap(({ head, body }) => {
      const selectors = head.split(/,\s*(?![^(]*\))/).filter((selector) => fits(selector, markup, used));
      // Nothing in a file changes, so nothing passes from one state to another.
      const kept = body.split(/;\s*/).filter((line) => line && !line.startsWith('transition')).join(';');
      return selectors.length && kept ? [`${selectors.join(',')}{${kept}}`] : [];
    });
    const moving = needs(sheet);
    const motions = sheet.filter(({ head }) => head.startsWith('@keyframes ') && moving.some((rule) => rule.includes(head.slice('@keyframes '.length))))
      .map(({ head, body }) => `${head}{${body}}`);
    const names = [...new Set([...[markup, ...moving, ...motions].join('').matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name))].filter((name) => light.has(name)).sort();
    const set = (values, chosen) => chosen.map((name) => `${name}:${values.get(name)}`).join(';');
    const styles = [
      `:root{--fold:0;-webkit-font-smoothing:antialiased;${set(light, names)}}`,
      `#dark:target,#dark-still:target{${set(dark, names.filter((name) => dark.has(name)))}}`,
      ...moving, ...motions, ...(motions.length ? ['#still:target *,#dark-still:target *{animation:none}'] : []),
    ].join('');
    const drawing = markup.replace(/^<svg ([^>]*)>(.*)<\/svg>$/s, (_, attributes, inside) => `<svg xmlns="http://www.w3.org/2000/svg" ${attributes}><style>${styles}</style>`
      + `<g id="dark"><g id="still"><g id="dark-still">${inside}</g></g></g></svg>\n`);
    return [`${id}.svg`, drawing];
  }));
}

/** The drawings in the folder. The pictures inside a guide's text have folders of their own there. */
export const drawnFiles = (directory = drawingsRoot) => readdirSync(directory).filter((name) => name.endsWith('.svg')).sort();

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const drawings = await guideDrawings();
  mkdirSync(drawingsRoot, { recursive: true });
  for (const name of drawnFiles()) if (!drawings.has(name)) rmSync(path.join(drawingsRoot, name));
  for (const [name, svg] of drawings) writeFileSync(path.join(drawingsRoot, name), svg);
  console.log(`Wrote ${drawings.size} drawings to public/guide-pictures`);
}
