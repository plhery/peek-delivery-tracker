// A dry run of the installed scraper release over production's stored scans, asking no provider
// (docs/SCRAPER.md). `--query` prints the read-only export to run on the database; its output, one
// parcel a line, goes to stdin. `--from <version>` replays the rows with that earlier release too
// and keeps the rows it reads as they are stored or otherwise than this one: the ones this release
// changes, except the copies to the minute it deletes: once a release leaves those out, no check
// stores them, so a copy the earlier release leaves out too still goes, and the rows a carrier's tracker wrote ahead of
// their time, which the parcel's own checks found (`routing.written_ahead`), not a release. It takes 0.621.0-main.2946
// or later, the first release to export `carrierHomeZone`, which the replay imports; an older one
// fails on that import. The report names rows by their ids'
// first eight characters and shows no number, place or wording. `--sql <file>` writes the guarded
// transaction that would apply the changes, step back the open parcels no row then shows past the
// label and the delivered or returned ones still checked that no row then shows so, and move a parcel to the
// stage its current scan reads once the changes apply (followedScans in storedReplay.ts), printing each row
// and parcel it changes first (its backup), and needs `--from`. `--source <a,b>` keeps the rows of those sources only.
// `--from-app <commit>` reads with the earlier release the app's code at that commit too, so a change of the app's own
// reading (a gap note it now reads as a notice) shows as a release's changes do; `--from` may then name this release.
// `--json <file>` writes the report's counts as one JSON object, with the parcels moved by short id and `holds`, the
// reasons a person must look before it applies (replayHolds in storedReplay.ts): none lets a timer apply it.
// It is blind to a clock an adapter chose itself, stored with its offset alone: a release that moves one shows no
// clock change, and the summary says so under its clocks.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? null : args[index + 1] ?? null;
};

// The module lives in the app's TypeScript; bundled into node_modules, it resolves the installed
// packages, or an earlier scraper release unpacked beside it.
const cache = resolve(root, 'node_modules/.cache/replay-stored-scans');
async function replayModule(directory, source = root) {
  const output = resolve(directory, 'storedReplay.mjs');
  mkdirSync(directory, { recursive: true });
  await build({
    entryPoints: [resolve(source, 'src/server/storedReplay.ts')], outfile: output,
    bundle: true, platform: 'node', format: 'esm', packages: 'external', logLevel: 'error',
  });
  return import(pathToFileURL(output).href);
}
const { STORED_SCANS_QUERY, followedScans, replayHolds, replayParcel, replaySql, steppedBack } = await replayModule(cache);

if (args.includes('--query')) {
  console.log(STORED_SCANS_QUERY);
  process.exit(0);
}

async function earlierRelease(version, app) {
  const directory = resolve(cache, version);
  const unpacked = resolve(directory, 'node_modules/universal-parcel-scraper');
  if (!existsSync(resolve(unpacked, 'package.json'))) {
    mkdirSync(unpacked, { recursive: true });
    const tarball = execFileSync('npm', ['pack', `universal-parcel-scraper@${version}`, '--silent', '--pack-destination', directory], { encoding: 'utf8' }).trim().split('\n').at(-1);
    execFileSync('tar', ['-xzf', resolve(directory, tarball), '-C', unpacked, '--strip-components', '1']);
  }
  if (!app) return replayModule(directory);
  // The app's code at that commit, built beside the release it imports.
  const commit = execFileSync('git', ['rev-parse', '--verify', `${app}^{commit}`], { cwd: root, encoding: 'utf8' }).trim();
  const appDirectory = resolve(directory, `app-${commit}`);
  const source = resolve(appDirectory, 'source');
  if (!existsSync(resolve(source, 'src/server/storedReplay.ts'))) {
    mkdirSync(source, { recursive: true });
    execFileSync('sh', ['-c', 'git archive "$1" src | tar -x -C "$2"', 'archive', commit, source], { cwd: root });
  }
  return replayModule(appDirectory, source);
}

const sources = option('--source')?.split(',') ?? null;
const from = option('--from');
// Rows are read one at a time, so a row a check wrote from the parcel's other rows (a USPS return
// leg, a scan its adapter holds at pending where it moves nothing) reads otherwise than stored with
// every release: only `--from` leaves those out.
if (args.includes('--sql') && !from) {
  console.error('--sql needs --from <previous version>: without it the transaction would undo rows a check wrote from the parcel\'s other rows.');
  process.exit(1);
}
const lines = readFileSync(0, 'utf8').split('\n').map((line) => line.trim()).filter((line) => line.startsWith('{'));
const parcels = lines.map((line) => JSON.parse(line)).map((parcel) => ({ ...parcel, events: parcel.events ?? [] }));
const key = (change) => `${change.kind} ${change.row} ${change.to}`;
const fromApp = option('--from-app');
if (fromApp && !from) {
  console.error('--from-app needs --from <release>: the release the earlier reading imports, this one for a change of the app alone.');
  process.exit(1);
}
const before = from ? await earlierRelease(from, fromApp) : null;
const earlier = new Set(before ? parcels.flatMap((parcel) => before.replayParcel(parcel)).map(key) : []);
const replayed = parcels.flatMap((parcel) => replayParcel(parcel, before?.carrierHomeZone)).filter((change) => !sources || sources.includes(change.source));
const changes = replayed.filter((change) => change.kind === 'copy' || change.kind === 'written' || !earlier.has(key(change)));
const stepBacks = steppedBack(parcels, changes);
const followed = followedScans(parcels, changes, stepBacks);
const moved = [...stepBacks, ...followed];
const { version } = JSON.parse(readFileSync(resolve(root, 'node_modules/universal-parcel-scraper/package.json'), 'utf8'));
const short = (id) => id.slice(0, 8);
const minute = (iso) => iso.slice(0, 16).replace('T', ' ') + 'Z';

console.log(`Replayed ${parcels.reduce((sum, parcel) => sum + parcel.events.length, 0)} stored rows of ${parcels.length} parcels with universal-parcel-scraper ${version}.`);
if (from) console.log(`Left out ${replayed.length - changes.length} rows ${from}${fromApp ? ` with the app at ${fromApp}` : ''} already reads as this release does, otherwise than they are stored.`);
const titles = { clock: 'Clocks', stage: 'Stages', copy: 'Copies to the minute', written: 'Written ahead' };
for (const kind of ['clock', 'stage', 'copy', 'written']) {
  const found = changes.filter((change) => change.kind === kind);
  console.log(`\n${titles[kind]}: ${found.length} rows on ${new Set(found.map((change) => change.parcel)).size} parcels, ${found.filter((change) => change.open).length} of them on open parcels.`);
  // A clock the adapter chose itself is stored with its offset alone: nothing here reads it again.
  if (kind === 'clock') console.log('  Only clocks Peek dated on a zone it deduced replay. One the adapter chose itself (CTT\'s, by site) is stored with its offset alone: a release that moves it shows no change here, and a closed parcel keeps the old time.');
  const groups = new Map();
  for (const change of found) {
    const key = kind === 'clock'
      ? `${change.source} ${change.basis ?? '?'} ${Math.round((Date.parse(change.to) - Date.parse(change.from)) / 60_000)} min`
      : kind === 'stage' ? `${change.source} ${change.code ?? '-'} ${change.from} -> ${change.to} (${change.reason})`
        : kind === 'copy' ? `${change.provider ?? 'unnamed provider'}` : `${change.held.carrier} holds back ${change.source}`;
    const group = groups.get(key);
    if (group) group.push(change);
    else groups.set(key, [change]);
  }
  for (const [key, group] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`  ${String(group.length).padStart(4)}  ${key}`);
    for (const change of group.slice(0, args.includes('--all') ? group.length : 5)) {
      console.log(`        ${short(change.parcel)} ${short(change.row)} ${change.open ? 'open  ' : 'closed'} ${kind === 'clock'
        ? `${minute(change.from)} -> ${minute(change.to)} ${change.timeZone ?? ''}${change.clash ? ' CLASH' : ''}`
        : kind === 'stage' ? `${change.from} -> ${change.to}`
          : kind === 'written' ? `${minute(change.from)} deleted` : `deleted, kept ${short(change.to)}${change.location !== null ? ' (takes its place)' : ''}${change.clash ? ' CLASH' : ''}`}`);
    }
    if (group.length > 5 && !args.includes('--all')) console.log(`        … ${group.length - 5} more (--all)`);
  }
}

console.log(`\nParcels stepped back: ${stepBacks.length}.`);
for (const step of stepBacks) console.log(`        ${short(step.parcel)} ${step.from} -> ${step.to}`);
console.log(`\nParcels moved with their current scan: ${followed.length}.`);
for (const step of followed) console.log(`        ${short(step.parcel)} ${step.from} -> ${step.to}`);

const sqlFile = option('--sql');
const jsonFile = option('--json');
if (jsonFile) {
  const count = (kind) => {
    const found = changes.filter((change) => change.kind === kind);
    return { rows: found.length, parcels: new Set(found.map((change) => change.parcel)).size, open: found.filter((change) => change.open).length };
  };
  const step = ({ parcel, from, to }) => ({ parcel: short(parcel), from, to });
  writeFileSync(jsonFile, `${JSON.stringify({
    version, from, rows: parcels.reduce((sum, parcel) => sum + parcel.events.length, 0), parcels: parcels.length, leftOut: replayed.length - changes.length,
    changes: { rows: changes.length, parcels: new Set(changes.map((change) => change.parcel)).size, clock: count('clock'), stage: count('stage'), copy: count('copy'), written: count('written') },
    stageTo: Object.fromEntries([...new Set(changes.filter((change) => change.kind === 'stage').map((change) => change.to))].sort()
      .map((to) => [to, changes.filter((change) => change.kind === 'stage' && change.to === to).length])),
    steppedBack: stepBacks.map(step), followed: followed.map(step), holds: replayHolds(changes, stepBacks, followed),
  })}\n`, { mode: 0o600 });
}
if (sqlFile) {
  writeFileSync(sqlFile, replaySql(changes, moved, parcels), { mode: 0o600 });
  console.log(`\nWrote the guarded transaction for ${changes.length} rows and ${moved.length} parcels to ${sqlFile}; it ends open, to roll back or commit.`
    + ' Before any change it prints the rows it changes, one JSON line each: keep the output of the run that commits as the backup.');
}
