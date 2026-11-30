import assert from 'node:assert/strict';
import test from 'node:test';
import { aimedAt, checkedNotice, endSql, listSql, noticeCode, preview, setSql, wordingWarnings } from './app-notice.mjs';

const NOW = new Date('2026-11-29T18:00:00Z');
const texts = { en: 'Parcels may not open in this version. An update is on its way.', fr: 'Une mise à jour arrive.' };
const notice = (fields = {}) => checkedNotice({ texts, platforms: ['ipad', 'iphone'], minBuild: 7272, maxBuild: 7272, ...fields }, NOW);

test('reads a notice into one shape, with the languages and platforms in the apps\' order', () => {
  assert.deepEqual(notice({ texts: { fr: texts.fr, en: texts.en } }), {
    texts: { en: texts.en, fr: texts.fr }, platforms: ['iphone', 'ipad'], versions: null, minBuild: 7272, maxBuild: 7272,
    button: null, path: null, hours: 48, starts: null,
  });
  assert.equal(noticeCode(notice()), noticeCode(notice({ texts: { fr: texts.fr, en: texts.en } })));
  assert.notEqual(noticeCode(notice()), noticeCode(notice({ maxBuild: 7273 })));
});

test('refuses what the database would, and what would aim a notice wider than meant', () => {
  const refused = (fields, pattern) => assert.throws(() => notice(fields), pattern);
  refused({ texts: { fr: texts.fr } }, /texts\.en is needed/);
  refused({ texts: { ...texts, xx: 'Hi' } }, /not one of the apps' languages/);
  refused({ texts: { en: ' Padded' } }, /space/);
  refused({ texts: { en: 'Two\nlines' } }, /line break/);
  refused({ texts: { en: 'a'.repeat(161) } }, /160 at most/);
  refused({ platforms: [] }, /platforms/);
  refused({ platforms: ['watch'] }, /platforms/);
  refused({ versions: [] }, /versions/);
  refused({ versions: ['latest'] }, /versions/);
  refused({ minBuild: 7300 }, /minBuild is above maxBuild/);
  refused({ minBuild: '7272' }, /minBuild: a build number/);
  refused({ platforms: ['iphone', 'android'] }, /numbered apart/);
  refused({ button: 'call' }, /button/);
  refused({ button: 'website' }, /path/);
  refused({ button: 'website', path: '//elsewhere.example/' }, /path/);
  refused({ button: 'website', path: 'https://elsewhere.example/' }, /path/);
  refused({ path: '/' }, /path goes with the "website" button only/);
  refused({ hours: 0 }, /hours/);
  refused({ hours: 721 }, /hours/);
  refused({ starts: '2026-12-01T08:00:00' }, /zone/);
  refused({ starts: '2026-11-28T08:00:00Z' }, /past/);
  refused({ title: 'Outage' }, /Unknown field "title"/);
  assert.deepEqual(notice({ platforms: ['android'], minBuild: 104, maxBuild: undefined }).platforms, ['android']);
});

test('says what the notice is aimed at, and what the wording rules ask', () => {
  assert.equal(aimedAt(notice()), 'iPhone and iPad, build 7272 only');
  assert.equal(aimedAt(notice({ platforms: ['android'], minBuild: undefined, maxBuild: undefined })), 'Android, every version');
  assert.equal(aimedAt(notice({ versions: ['1.1.20'], minBuild: 7300, maxBuild: undefined })), 'iPhone and iPad, version 1.1.20, build 7300 and later');
  assert.deepEqual(wordingWarnings(notice({ texts: Object.fromEntries(['en', 'fr', 'de', 'es', 'it', 'pl', 'pt', 'pt-br', 'ru', 'zh', 'uk']
    .map((language) => [language, 'Version 1.1.20 has a fault. An update is on its way.'])) })), []);
  const warnings = wordingWarnings(notice({ texts: { en: 'One. Two. Three.', zh: '一。二。三。' }, button: 'update' }));
  assert.match(warnings[0], /No text in fr, de, es, it, pl, pt, pt-br, ru, uk: those apps show the English/);
  assert.match(warnings.join('\n'), /texts\.en has 3 sentences/);
  assert.match(warnings.join('\n'), /texts\.zh has 3 sentences/);
  assert.match(warnings.join('\n'), /only once the fixed build is out there/);
  const shown = preview(notice({ button: 'website', path: '/' }));
  assert.match(shown, /^Shows to: iPhone and iPad, build 7272 only\./);
  assert.match(shown, /Button: the site's page \/\./);
  assert.match(shown, /^de    \(English shows\)$/m);
  assert.match(shown, new RegExp(`Code: ${noticeCode(notice({ button: 'website', path: '/' }))}$`));
});

test('sets a notice only with its preview\'s code, quoting its text', () => {
  const set = notice({ texts: { en: 'Peek\'s update is on its way.' }, button: 'website', path: '/', starts: '2026-12-01T08:00:00Z', hours: 6 });
  assert.throws(() => setSql(set, '00000000'), /not this notice's/);
  const sql = setSql(set, noticeCode(set));
  assert.match(sql, /^begin;\nset local lock_timeout = '4s';\ninsert into private\.app_notices/);
  assert.match(sql, /values \('\{"en":"Peek''s update is on its way\."\}'::jsonb, 'website', '\/', array\['iphone', 'ipad'\]::text\[\], null, 7272, 7272, '2026-12-01T08:00:00\.000Z'::timestamptz, '2026-12-01T08:00:00\.000Z'::timestamptz \+ interval '6 hours'\)/);
  assert.match(sql, /commit;\n$/);
  assert.match(setSql(notice(), noticeCode(notice())), /now\(\), now\(\) \+ interval '48 hours'/);
});

test('ends a notice by its id, and lists the recent ones', () => {
  assert.throws(() => endSql('1; drop table x'), /id/);
  const sql = endSql('51000000-0000-4000-a000-000000000001');
  assert.match(sql, /set starts_at = least\(starts_at, now\(\)\), ends_at = now\(\)\nwhere id = '51000000-0000-4000-a000-000000000001' and ends_at > now\(\)/);
  assert.match(listSql(), /from private\.app_notices where ends_at > now\(\) - interval '7 days'/);
});
