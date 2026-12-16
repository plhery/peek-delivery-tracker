// Keeps the static files of earlier builds, so that a page of one build gets its scripts from a server of another.
//
// While a deployment starts, the old container and the new one answer in turn, and afterwards only the new one: a page
// of either build may ask either server for its files, and a server has only its own build's (docs/SELF-HOSTING.md).
// With `STATIC_ARCHIVE_DIR` naming a folder every container of the site mounts (a volume), each server adds its
// build's files there as it starts, before it listens, and `precompressed-static.mjs` serves from there a file of
// another build that its own lacks. A server started later adds its files there too, so the one still answering
// for the build before has them at once.
//
// The folder keeps the files of the last `KEEP_BUILDS` builds and of every build replaced in the last `KEEP_DAYS`
// days: a tab left open on a page that long may still ask for a screen's code. `builds.json` lists them, each with its
// files and when its server started; a server that starts again with the same build moves it to the end.
import fs from 'node:fs';
import path from 'node:path';

export const KEEP_BUILDS = 5;
export const KEEP_DAYS = 14;
/** A file another server is adding may not be in the list yet: it stays this long, listed or not. */
export const SETTLE_MS = 60 * 60_000;
const LIST = 'builds.json';
const DAY_MS = 24 * 60 * 60_000;

/** Every file under `directory`, by its path relative to it with `/` separators, source maps aside. */
function filesUnder(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.endsWith('.map'))
    .map((entry) => path.relative(directory, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'));
}

/** Writes a file whole or not at all, so that a server reading it meanwhile never finds part of it. */
function place(destination, write) {
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const partial = `${destination}.${process.pid}.partial`;
  write(partial);
  fs.renameSync(partial, destination);
}

function readList(file) {
  try {
    const builds = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(builds)
      ? builds.filter((entry) => typeof entry?.build === 'string' && Number.isFinite(Date.parse(entry.started)) && Array.isArray(entry.files))
      : [];
  } catch {
    return [];
  }
}

/** The builds whose files stay: the last few, and those replaced recently. `builds` runs from the oldest. */
export function kept(builds, now = Date.now()) {
  return builds.filter((entry, index) => {
    if (index >= builds.length - KEEP_BUILDS) return true;
    return now - Date.parse(builds[index + 1].started) < KEEP_DAYS * DAY_MS;
  });
}

/** Removes the files no kept build names, once they have settled, then the folders left empty. */
function prune(root, keep, now) {
  let removed = 0;
  const walk = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        walk(file);
        try { fs.rmdirSync(file); } catch { /* Not empty. */ }
        continue;
      }
      const name = path.relative(root, file).split(path.sep).join('/');
      if (keep.has(name) || now - fs.statSync(file).mtimeMs < SETTLE_MS) continue;
      fs.rmSync(file, { force: true });
      removed += 1;
    }
  };
  walk(root);
  return removed;
}

/**
 * Adds the build's static files (`staticDirectory`, the `.next/static` its server serves) to the archive in
 * `directory`, lists the build, and removes what no kept build names. Returns where a file of another build is, by
 * its path under `/_next/static/`, or null when the archive has no such file.
 */
export function openArchive(directory, staticDirectory, build, now = Date.now()) {
  const root = path.join(directory, 'static');
  const own = filesUnder(staticDirectory);
  fs.mkdirSync(root, { recursive: true });
  let added = 0;
  for (const name of own) {
    const destination = path.join(root, ...name.split('/'));
    // Files are named after their contents: one already there is this one.
    if (fs.existsSync(destination)) continue;
    place(destination, (partial) => fs.copyFileSync(path.join(staticDirectory, ...name.split('/')), partial));
    added += 1;
  }

  const listFile = path.join(directory, LIST);
  const builds = kept([
    ...readList(listFile).filter((entry) => entry.build !== build),
    { build, started: new Date(now).toISOString(), files: own },
  ], now);
  place(listFile, (partial) => fs.writeFileSync(partial, `${JSON.stringify(builds)}\n`));
  const removed = prune(root, new Set(builds.flatMap((entry) => entry.files)), now);

  const ownFiles = new Set(own);
  return {
    added,
    removed,
    builds: builds.length,
    /** The archived copy of `name`, a path under `/_next/static/`, when the server's own build has no such file. */
    file(name) {
      if (ownFiles.has(name)) return null;
      const file = path.join(root, ...name.split('/'));
      try {
        return fs.statSync(file).isFile() ? file : null;
      } catch {
        return null;
      }
    },
  };
}
