import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Sets a notice at the top of the apps' parcel list, ends one, or lists them (`private.app_notices`, appNotices.ts).
 * Only on the maintainer's go. A wrong notice reaches every app it is aimed at, so setting one takes the code its
 * preview prints. The script prints SQL for production's psql (docs/DEPLOYMENT.md) and never connects itself.
 *
 *   node scripts/app-notice.mjs preview notice.json
 *   node scripts/app-notice.mjs set notice.json <code>   | psql …
 *   node scripts/app-notice.mjs end <id>                 | psql …
 *   node scripts/app-notice.mjs list                     | psql …
 *
 * notice.json: {"texts": {"en": "…", "fr": "…", …}, "platforms": ["iphone", "ipad"], "versions": ["1.1.20"],
 * "minBuild": 7272, "maxBuild": 7272, "button": "update" | "website", "path": "/…", "hours": 48, "starts": "<ISO time>"}.
 * Only `texts.en` and `platforms` are needed. Apple's builds and Android's are numbered apart.
 */

export const LANGUAGES = ['en', 'fr', 'de', 'es', 'it', 'pl', 'pt', 'pt-br', 'ru', 'zh', 'uk'];
export const PLATFORMS = ['iphone', 'ipad', 'mac', 'android'];
const PLATFORM_NAMES = { iphone: 'iPhone', ipad: 'iPad', mac: 'Mac', android: 'Android' };
const KEYS = new Set(['texts', 'platforms', 'versions', 'minBuild', 'maxBuild', 'button', 'path', 'hours', 'starts']);
const MOST_TEXT = 160;
const LONG_TEXT = 120;
const MOST_HOURS = 30 * 24;
const VERSION = /^\d{1,4}(\.\d{1,4}){1,3}$/;
const PAGE = /^\/(?!\/)[^\s\p{Cc}]{0,200}$/u;

/** The notice in the file, checked, in the one shape its code is taken of; throws on what the database would refuse. */
export function checkedNotice(input, now = new Date()) {
  const problems = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('The notice must be a JSON object.');
  for (const key of Object.keys(input)) if (!KEYS.has(key)) problems.push(`Unknown field "${key}".`);
  const texts = input.texts && typeof input.texts === 'object' && !Array.isArray(input.texts) ? input.texts : {};
  if (typeof texts.en !== 'string') problems.push('texts.en is needed: the apps fall back to English.');
  for (const [language, text] of Object.entries(texts)) {
    if (!LANGUAGES.includes(language)) problems.push(`texts.${language}: not one of the apps' languages (${LANGUAGES.join(', ')}).`);
    else if (typeof text !== 'string' || !text.trim()) problems.push(`texts.${language} is empty.`);
    else if (text !== text.trim()) problems.push(`texts.${language} starts or ends with a space.`);
    else if (/\p{Cc}/u.test(text)) problems.push(`texts.${language} holds a line break or another control character.`);
    else if (text.length > MOST_TEXT) problems.push(`texts.${language} is ${text.length} characters: ${MOST_TEXT} at most.`);
  }
  const platforms = Array.isArray(input.platforms) ? [...new Set(input.platforms)] : [];
  if (!platforms.length || platforms.some((platform) => !PLATFORMS.includes(platform))) {
    problems.push(`platforms: one or more of ${PLATFORMS.join(', ')}.`);
  }
  const versions = input.versions === undefined ? null : input.versions;
  if (versions !== null && (!Array.isArray(versions) || !versions.length || versions.length > 20
    || versions.some((version) => typeof version !== 'string' || !VERSION.test(version)))) {
    problems.push('versions: app versions such as "1.1.20", or no field for every version.');
  }
  const build = (key) => {
    const value = input[key];
    if (value === undefined) return null;
    if (!Number.isSafeInteger(value) || value < 1 || value > 2_147_483_647) problems.push(`${key}: a build number.`);
    return value;
  };
  const minBuild = build('minBuild');
  const maxBuild = build('maxBuild');
  if (minBuild !== null && maxBuild !== null && minBuild > maxBuild) problems.push('minBuild is above maxBuild.');
  if ((minBuild !== null || maxBuild !== null) && platforms.includes('android') && platforms.some((platform) => platform !== 'android')) {
    problems.push('Builds aim at Apple\'s apps or Android\'s: their builds are numbered apart. Set one notice for each.');
  }
  const button = input.button ?? null;
  if (button !== null && button !== 'update' && button !== 'website') problems.push('button: "update", "website" or none.');
  const page = input.path ?? null;
  if (button === 'website' && (typeof page !== 'string' || !PAGE.test(page))) problems.push('path: the site\'s page the button opens, such as "/".');
  if (button !== 'website' && page !== null) problems.push('path goes with the "website" button only.');
  const hours = input.hours ?? 48;
  if (typeof hours !== 'number' || !(hours > 0) || hours > MOST_HOURS) problems.push(`hours: how long it shows, ${MOST_HOURS} at most.`);
  let starts = null;
  if (input.starts !== undefined) {
    const at = typeof input.starts === 'string' ? Date.parse(input.starts) : Number.NaN;
    if (!Number.isFinite(at) || !/(Z|[+-]\d\d:\d\d)$/.test(input.starts)) problems.push('starts: a time with its zone, such as 2026-12-01T08:00:00Z.');
    else if (at < now.getTime() - 60_000) problems.push('starts is past: leave it out to start now.');
    else if (at > now.getTime() + MOST_HOURS * 3_600_000) problems.push('starts is more than 30 days away.');
    else starts = new Date(at).toISOString();
  }
  if (problems.length) throw new Error(problems.join('\n'));
  return {
    texts: Object.fromEntries(LANGUAGES.filter((language) => language in texts).map((language) => [language, texts[language]])),
    platforms: PLATFORMS.filter((platform) => platforms.includes(platform)),
    versions,
    minBuild,
    maxBuild,
    button,
    path: page,
    hours,
    starts,
  };
}

/** The code `set` asks for: it changes with anything in the notice. */
export function noticeCode(notice) {
  return createHash('sha256').update(JSON.stringify(notice)).digest('hex').slice(0, 8);
}

/** What the notice is aimed at, in words. */
export function aimedAt(notice) {
  const names = notice.platforms.map((platform) => PLATFORM_NAMES[platform]);
  const parts = [names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]];
  if (notice.versions) parts.push(`version ${notice.versions.join(', ')}`);
  if (notice.minBuild !== null && notice.minBuild === notice.maxBuild) parts.push(`build ${notice.minBuild} only`);
  else if (notice.minBuild !== null && notice.maxBuild !== null) parts.push(`builds ${notice.minBuild} to ${notice.maxBuild}`);
  else if (notice.minBuild !== null) parts.push(`build ${notice.minBuild} and later`);
  else if (notice.maxBuild !== null) parts.push(`build ${notice.maxBuild} and earlier`);
  if (!notice.versions && notice.minBuild === null && notice.maxBuild === null) parts.push('every version');
  return parts.join(', ');
}

/** What the wording rules ask that the database can't check: every language, and one or two short sentences. */
export function wordingWarnings(notice) {
  const warnings = [];
  const missing = LANGUAGES.filter((language) => !(language in notice.texts));
  if (missing.length) warnings.push(`No text in ${missing.join(', ')}: those apps show the English.`);
  for (const [language, text] of Object.entries(notice.texts)) {
    const sentences = text.split(/(?<=[.!?])\s+|(?<=[。！？])/u).filter((part) => part.trim()).length;
    if (sentences > 2) warnings.push(`texts.${language} has ${sentences} sentences: keep to one or two.`);
    if (text.length > LONG_TEXT) warnings.push(`texts.${language} is ${text.length} characters: shorter reads better on a phone.`);
  }
  if (notice.button === 'update') warnings.push('"Update" opens the store page: set it only once the fixed build is out there.');
  return warnings;
}

export function preview(notice) {
  const code = noticeCode(notice);
  const lines = [
    `Shows to: ${aimedAt(notice)}. Only apps that show notices, from the release after 1.1.21.`,
    `From ${notice.starts ?? 'the moment it is set'}, for ${notice.hours} hours.`,
    `Button: ${notice.button === 'update' ? 'Update (the app\'s store page)' : notice.button === 'website' ? `the site's page ${notice.path}` : 'none'}.`,
    '',
    ...LANGUAGES.map((language) => `${language.padEnd(6)}${notice.texts[language] ?? '(English shows)'}`),
    '',
    ...wordingWarnings(notice).map((warning) => `Check: ${warning}`),
    `Code: ${code}`,
  ];
  return lines.join('\n');
}

const literal = (value) => `'${String(value).replaceAll("'", "''")}'`;
const array = (values) => `array[${values.map(literal).join(', ')}]::text[]`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** The SQL that sets the notice, once the code its preview printed is given. */
export function setSql(notice, code) {
  if (code !== noticeCode(notice)) throw new Error('That code is not this notice\'s: run preview and read it again.');
  const starts = notice.starts ? `${literal(notice.starts)}::timestamptz` : 'now()';
  return [
    'begin;',
    "set local lock_timeout = '4s';",
    'insert into private.app_notices (texts, button, website_path, platforms, versions, min_build, max_build, starts_at, ends_at)',
    `values (${literal(JSON.stringify(notice.texts))}::jsonb, ${notice.button ? literal(notice.button) : 'null'}, `
      + `${notice.path ? literal(notice.path) : 'null'}, ${array(notice.platforms)}, ${notice.versions ? array(notice.versions) : 'null'}, `
      + `${notice.minBuild ?? 'null'}, ${notice.maxBuild ?? 'null'}, ${starts}, ${starts} + interval '${notice.hours} hours')`,
    'returning id, starts_at, ends_at;',
    'commit;',
    '',
  ].join('\n');
}

/** The SQL that ends a notice now, started or not. */
export function endSql(id) {
  if (!UUID.test(id ?? '')) throw new Error('Give the notice\'s id, as `list` prints it.');
  return [
    'begin;',
    "set local lock_timeout = '4s';",
    'update private.app_notices set starts_at = least(starts_at, now()), ends_at = now()',
    `where id = ${literal(id)} and ends_at > now()`,
    'returning id, starts_at, ends_at;',
    'commit;',
    '',
  ].join('\n');
}

/** The SQL that lists the notices showing, coming, or ended in the last week. */
export function listSql() {
  return [
    'select id, platforms, versions, min_build, max_build, button, website_path, starts_at, ends_at, texts->>\'en\' as en',
    'from private.app_notices where ends_at > now() - interval \'7 days\' order by starts_at desc;',
    '',
  ].join('\n');
}

function main([command, ...args]) {
  const read = (file) => checkedNotice(JSON.parse(readFileSync(file, 'utf8')));
  if (command === 'preview' && args.length === 1) return `${preview(read(args[0]))}\n`;
  if (command === 'set' && args.length === 2) return setSql(read(args[0]), args[1]);
  if (command === 'end' && args.length === 1) return endSql(args[0]);
  if (command === 'list' && args.length === 0) return listSql();
  throw new Error('Usage: app-notice.mjs preview <notice.json> | set <notice.json> <code> | end <id> | list');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.stdout.write(main(process.argv.slice(2)));
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
