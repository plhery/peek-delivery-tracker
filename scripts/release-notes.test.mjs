// The weekly release's notes (scripts/release-notes.mjs), from a repository of a few commits.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { collect, releaseNotes, settingNames } from './release-notes.mjs';

const script = path.join(import.meta.dirname, 'release-notes.mjs');
const repo = mkdtempSync(path.join(tmpdir(), 'release-notes-'));
after(() => rmSync(repo, { recursive: true, force: true }));

const DAY = 86_400;
const NOW = 1_800_000_000;
const git = (args, env = {}) => execFileSync('git', args, {
  cwd: repo,
  encoding: 'utf8',
  env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', ...env },
});
const write = (file, text) => {
  mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  writeFileSync(path.join(repo, file), text);
};
const commit = (message, at) => {
  const date = `${at} +0000`;
  git(['add', '-A']);
  git(['-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-q', '--allow-empty', '-m', message],
    { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date });
  return git(['rev-parse', 'HEAD']).trim();
};

git(['init', '-q', '-b', 'main']);
write('.env.example', 'SUPABASE_URL=https://example.supabase.co\n# OLD_SETTING=\n# KEPT=1\n');
write('supabase/migrations/20990101000000_first.sql', 'create table a ();\n');
const old = commit('First', NOW - 20 * DAY);
const previous = commit('Last week', NOW - 6 * DAY);
git(['tag', 'server-2099.01.05-weekly']);
write('.env.example', 'SUPABASE_URL=https://example.supabase.co\n# KEPT=1\n# NEW_SETTING=\n');
write('supabase/migrations/20990102000000_second.sql', 'create table b ();\n');
commit('Add a setting\n\nUpgrade: Rename OLD_SETTING to NEW_SETTING.\nRollout: not for self-hosters.', NOW - 2 * DAY);
write('supabase/migrations/20990103000000_after.sql', '-- After its server.\ndrop table a;\n');
write('docs/notes.md', 'notes\n');
const last = commit('Drop a table\n\nUpgrade: Set KEPT\n  to 2 first.\nUpgrade: Restart the worker.', NOW - DAY);

const week = (head, tag) => collect(git, head, tag);

describe('the weekly release notes', () => {
  it('reads the setting names .env.example lists', () => {
    assert.deepEqual([...settingNames('A=1\n# B=\n#C=\n# not a setting\n  D=1\nE_2=x\n')], ['A', 'B', 'E_2']);
  });

  it('collects the steps, migrations and settings since the previous release', () => {
    const { commits, migrations, settings } = week(last, 'server-2099.01.05-weekly');
    assert.deepEqual(commits.map((entry) => entry.subject), ['Drop a table', 'Add a setting']);
    assert.deepEqual(commits.map((entry) => entry.upgrade), [['Set KEPT to 2 first.', 'Restart the worker.'], ['Rename OLD_SETTING to NEW_SETTING.']]);
    assert.deepEqual(migrations, [
      { file: 'supabase/migrations/20990102000000_second.sql', afterServer: false },
      { file: 'supabase/migrations/20990103000000_after.sql', afterServer: true },
    ]);
    assert.deepEqual(settings, { added: ['NEW_SETTING'], removed: ['OLD_SETTING'] });
  });

  it('writes Upgrading first, then the commits', () => {
    const notes = releaseNotes({
      image: 'ghcr.io/owner/image', dated: '2099.01.12-weekly', commit: last, repository: 'owner/repo',
      previous: 'server-2099.01.05-weekly', ...week(last, 'server-2099.01.05-weekly'),
    });
    const short = (ref) => git(['rev-parse', '--short', ref]).trim();
    assert.equal(notes, [
      `Server image \`ghcr.io/owner/image:2099.01.12-weekly\` (also \`ghcr.io/owner/image:weekly\`) for amd64 and arm64, commit ${last}.`,
      '',
      '## Upgrading',
      '',
      `- Set KEPT to 2 first. (${short(last)})`,
      `- Restart the worker. (${short(last)})`,
      `- Rename OLD_SETTING to NEW_SETTING. (${short('HEAD~1')})`,
      `- 2 new migrations, 1 of them after the server: back up, run \`migrate\` before starting this image and \`migrate --after-server\` once it serves ([Self-hosting](https://github.com/owner/repo/blob/${last}/docs/SELF-HOSTING.md)). \`MIGRATE_ON_START=true\` and compose.yaml do both.`,
      '- In .env.example for the first time: `NEW_SETTING`.',
      '- No longer in .env.example, so no longer read: `OLD_SETTING`.',
      '',
      '## Changes since server-2099.01.05-weekly',
      '',
      `- Drop a table (${short(last)})`,
      `- Add a setting (${short('HEAD~1')})`,
      '',
    ].join('\n'));
  });

  it('says when a week asks nothing, and takes the last 7 days without a previous release', () => {
    const { commits, migrations, settings } = week(previous, null);
    assert.deepEqual(commits.map((entry) => entry.subject), ['Last week']);
    assert.deepEqual(migrations, []);
    assert.deepEqual(settings, { added: [], removed: [] });
    const notes = releaseNotes({
      image: 'i', dated: 'd', commit: previous, repository: 'o/r', previous: null, commits, migrations, settings,
    });
    assert.match(notes, /\n## Upgrading\n\nPull the image and start it: no migrations, settings or steps this week\.\n\n## Changes of the last 7 days\n\n- Last week \(/);
    // A history younger than a week starts from nothing.
    assert.deepEqual(week(old, null).migrations.map((entry) => entry.file), ['supabase/migrations/20990101000000_first.sql']);
  });

  it('cuts a long list of commits with a link to the rest', () => {
    const commits = Array.from({ length: 2000 }, (_, index) => ({ short: `c${index}`, subject: 'x'.repeat(80), upgrade: [] }));
    const notes = releaseNotes({
      image: 'i', dated: 'd', commit: 'abc', repository: 'o/r', previous: 'server-p', commits, migrations: [], settings: { added: [], removed: [] },
    });
    assert.ok(notes.length < 125_000);
    assert.match(notes, /\n- … and more: https:\/\/github\.com\/o\/r\/compare\/server-p\.\.\.abc\n$/);
  });

  it('runs as the weekly release step does', () => {
    const notes = execFileSync(process.execPath, [script, 'server-2099.01.05-weekly'], {
      cwd: repo,
      encoding: 'utf8',
      env: { ...process.env, IMAGE: 'ghcr.io/owner/image', DATED: '2099.01.12-weekly', COMMIT: last, GITHUB_REPOSITORY: 'owner/repo' },
    });
    assert.match(notes, /^Server image `ghcr\.io\/owner\/image:2099\.01\.12-weekly`/);
    assert.match(notes, /\n- Rename OLD_SETTING to NEW_SETTING\. \(/);
    assert.throws(() => execFileSync(process.execPath, [script], { cwd: repo, stdio: 'pipe', env: { PATH: process.env.PATH } }), /COMMIT is required|IMAGE is required/);
  });
});
