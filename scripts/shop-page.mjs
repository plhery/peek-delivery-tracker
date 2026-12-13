#!/usr/bin/env node
/**
 * Runs Peek's shop reader (shared/shop-import/reader.js) on a page saved from a browser signed in to a shop, with the
 * shop's rules, and prints what it read: the loop docs/SHOPS.md follows to add a shop or fix one. With --sample it
 * also writes the page masked, every letter x and every digit 0, pictures and plain scripts left out, and the object
 * the rules read from a script (`read.orders.state.script`) masked the same way: the start of a fixture, which still
 * reads with the same rules.
 *
 *   node scripts/shop-page.mjs <page.html> --url <the page's address> [--shop <id> | --rules <file>] [--site <site>]
 *     [--sample <out.html>]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { runInThisContext } from 'node:vm';
import { JSDOM } from 'jsdom';

const shared = join(dirname(fileURLToPath(import.meta.url)), '..', 'shared', 'shop-import');
const reader = runInThisContext(readFileSync(join(shared, 'reader.js'), 'utf8'), { filename: 'reader.js' });

/** The rules' site whose hosts hold `url`'s host, else their first. */
export function siteOf(rules, url) {
  const host = new URL(url).hostname;
  return (rules.sites.find((site) => site.hosts.includes(host)) ?? rules.sites[0]).site;
}

/**
 * What the reader reads on `html` at `url`. With `sample`, the answer's `sample.layout` is the page masked, followed by
 * the state the rules read from a script, masked.
 */
export function readPage(html, { url, rules, site = siteOf(rules, url), now = Date.now(), sample = false }) {
  const { document } = new JSDOM(html, { url }).window;
  const state = sample ? maskedState(document, rules?.read?.orders?.state?.script) : null;
  const answer = reader(document, url, rules, site, now, sample ? { sample: true } : {});
  if (state && answer.sample?.layout) answer.sample.layout = answer.sample.layout.replace(/<\/html>$/, `${state}</html>`);
  return answer;
}

/** A script assigning `name` the object a page's script assigns it, its keys kept and its values masked; null without it. */
function maskedState(document, name) {
  if (typeof name !== 'string' || !name) return null;
  for (const script of document.querySelectorAll('script:not([src])')) {
    const text = script.textContent ?? '';
    const found = new RegExp(`(?<![\\w$.])${name.replace(/[.$]/g, '\\$&')}\\s*=\\s*(?=\\{)`).exec(text);
    if (!found) continue;
    const start = found.index + found[0].length;
    try {
      const value = JSON.parse(text.slice(start, objectEnd(text, start)));
      return `<script>${name} = ${JSON.stringify(masked(value)).replace(/</g, '\\u003c')};</script>`;
    } catch {
      return null;
    }
  }
  return null;
}

/** Just past the brace that closes the object opening at `start`, skipping strings. */
function objectEnd(text, start) {
  let depth = 0;
  for (let index = start, quoted = false; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '\\') index += 1;
      else if (character === '"') quoted = false;
    } else if (character === '"') quoted = true;
    else if (character === '{' || character === '[') depth += 1;
    else if ((character === '}' || character === ']') && --depth === 0) return index + 1;
  }
  return -1;
}

/**
 * `value` with every letter x and every digit 0, as the reader masks a page's state: keys that name a field (letters
 * first, fewer than three digits), codes (`IN_TRANSIT`), locales, time zones and whole numbers under 100 (a status
 * code) stay as they are.
 */
export function masked(value) {
  const shape = (text) => text.replace(/\p{L}/gu, 'x').replace(/\p{N}/gu, '0');
  const code = (text) => /^[A-Z]+(?:_[A-Z]+)+$/.test(text) || /^[a-z]{2,3}(?:[-_][A-Z]{2})?$/.test(text)
    || /^[A-Z][A-Za-z]+\/[A-Za-z_/+-]{2,40}$/.test(text);
  if (typeof value === 'string') return code(value) ? value : shape(value);
  if (typeof value === 'number') return Number.isInteger(value) && value >= 0 && value < 100 ? value : 0;
  if (Array.isArray(value)) return value.map(masked);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [
    /^[A-Za-z_$][\w$-]{0,60}$/.test(key) && (key.match(/\d/g) ?? []).length < 3 ? key : shape(key), masked(entry),
  ]));
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { url: { type: 'string' }, shop: { type: 'string' }, rules: { type: 'string' }, site: { type: 'string' }, sample: { type: 'string' } },
  });
  if (positionals.length !== 1 || !values.url || !(values.shop || values.rules)) {
    console.error('Usage: node scripts/shop-page.mjs <page.html> --url <address> (--shop <id> | --rules <file>) [--site <site>] [--sample <out.html>]');
    process.exit(2);
  }
  const rules = JSON.parse(readFileSync(values.rules ?? join(shared, `${values.shop}.json`), 'utf8'));
  const answer = readPage(readFileSync(positionals[0], 'utf8'), { url: values.url, rules, site: values.site, sample: Boolean(values.sample) });
  if (values.sample) {
    if (!answer.sample) {
      console.error('No sample: the reader masks no sign-in or check page, no page off the site and no page with a password field.');
      process.exit(1);
    }
    writeFileSync(values.sample, `${answer.sample.layout}\n`);
    delete answer.sample;
  }
  console.log(JSON.stringify(answer, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
