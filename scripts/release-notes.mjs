// The weekly server release's notes (server-channels.yml, docs/SELF-HOSTING.md): what upgrading asks of a self-hosted
// server, then the week's commits. Upgrading lists the steps commits name in an `Upgrade:` trailer, the image's new
// migrations and the settings .env.example gained or lost.
//
//   IMAGE=… DATED=… COMMIT=… GITHUB_REPOSITORY=… node scripts/release-notes.mjs [<previous weekly tag>] > notes.md
//
// Without a previous tag, the week is the last 7 days before COMMIT.
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const AFTER_SERVER_LINE = '-- After its server.';
// GitHub keeps a release body under 125,000 characters.
const COMMITS_LIMIT = 110_000;
// git's empty tree: the base of a history younger than a week.
const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';

/** The setting names .env.example lists, set or commented out. */
export function settingNames(text) {
  const names = new Set();
  for (const line of text.split('\n')) {
    const match = /^(?:# )?([A-Z][A-Z0-9_]*)=/.exec(line);
    if (match) names.add(match[1]);
  }
  return names;
}

const code = (names) => names.map((name) => `\`${name}\``).join(', ');

/** The release's notes from what changed between the previous release (or a week back) and the commit. */
export function releaseNotes({ image, dated, commit, repository, previous, commits, migrations, settings }) {
  const docs = `https://github.com/${repository}/blob/${commit}/docs/SELF-HOSTING.md`;
  const steps = commits.flatMap((entry) => entry.upgrade.map((note) => `- ${note} (${entry.short})`));
  if (migrations.length > 0) {
    const after = migrations.filter((migration) => migration.afterServer).length;
    const count = `${migrations.length} new migration${migrations.length === 1 ? '' : 's'}`;
    steps.push(after > 0
      ? `- ${count}, ${after} of them after the server: back up, run \`migrate\` before starting this image and \`migrate --after-server\` once it serves ([Self-hosting](${docs})). \`MIGRATE_ON_START=true\` and compose.yaml do both.`
      : `- ${count}: back up, then run \`migrate\` before starting this image ([Self-hosting](${docs})). \`MIGRATE_ON_START=true\` and compose.yaml do it.`);
  }
  if (settings.added.length > 0) steps.push(`- In .env.example for the first time: ${code(settings.added)}.`);
  if (settings.removed.length > 0) steps.push(`- No longer in .env.example, so no longer read: ${code(settings.removed)}.`);

  let list = commits.map((entry) => `- ${entry.subject} (${entry.short})`).join('\n');
  if (list.length > COMMITS_LIMIT) {
    list = list.slice(0, list.lastIndexOf('\n', COMMITS_LIMIT));
    list += `\n- … and more: https://github.com/${repository}/compare/${previous ?? `${commit}~1`}...${commit}`;
  }
  return [
    `Server image \`${image}:${dated}\` (also \`${image}:weekly\`) for amd64 and arm64, commit ${commit}.`,
    '',
    '## Upgrading',
    '',
    steps.length > 0 ? steps.join('\n') : 'Pull the image and start it: no migrations, settings or steps this week.',
    '',
    previous ? `## Changes since ${previous}` : '## Changes of the last 7 days',
    '',
    list,
    '',
  ].join('\n');
}

/** Reads the week from the repository: its commits with their `Upgrade:` trailers, new migrations and settings. */
export function collect(git, commit, previous) {
  let base = previous;
  if (!base) {
    const since = Number(git(['show', '-s', '--format=%ct', commit]).trim()) - 7 * 86_400;
    base = git(['rev-list', '-1', `--before=${since}`, commit]).trim() || null;
  }
  const range = base ? [`${base}..${commit}`] : [commit];
  const commits = git(['log', '--no-merges', '--format=%h%x1f%s%x1f%(trailers:key=Upgrade,valueonly,unfold,separator=%x1d)%x1e', ...range])
    .split('\x1e')
    .map((record) => record.replace(/^\n/, ''))
    .filter(Boolean)
    .map((record) => {
      const [short, subject, upgrade = ''] = record.split('\x1f');
      return { short, subject, upgrade: upgrade.trim().split('\x1d').map((note) => note.trim()).filter(Boolean) };
    });
  const from = base ?? EMPTY_TREE;
  const migrations = git(['diff', '--name-only', '--diff-filter=A', from, commit, '--', 'supabase/migrations/'])
    .split('\n')
    .filter((file) => /^supabase\/migrations\/[^/]+\.sql$/.test(file))
    .sort()
    .map((file) => ({ file, afterServer: git(['show', `${commit}:${file}`]).split('\n')[0].trimEnd() === AFTER_SERVER_LINE }));
  const example = (ref) => {
    try {
      return settingNames(git(['show', `${ref}:.env.example`]));
    } catch {
      return new Set();
    }
  };
  const before = base ? example(base) : new Set();
  const now = example(commit);
  const settings = {
    added: [...now].filter((name) => !before.has(name)).sort(),
    removed: [...before].filter((name) => !now.has(name)).sort(),
  };
  return { commits, migrations, settings };
}

function main(args, env) {
  const git = (gitArgs) => execFileSync('git', gitArgs, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const name of ['IMAGE', 'DATED', 'COMMIT', 'GITHUB_REPOSITORY']) {
    if (!env[name]) throw new Error(`${name} is required`);
  }
  const previous = args[0] || null;
  const week = collect(git, env.COMMIT, previous);
  process.stdout.write(releaseNotes({
    image: env.IMAGE, dated: env.DATED, commit: env.COMMIT, repository: env.GITHUB_REPOSITORY, previous, ...week,
  }));
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  main(process.argv.slice(2), process.env);
}
