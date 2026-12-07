/** A built script or stylesheet, as a page names it in its tags and in the data it hands React. */
const BUILT_FILE = /\/_next\/static\/[\w.~%@+-]+(?:\/[\w.~%@+-]+)*\.(?:js|css)(?![\w.])/g;

/**
 * Whether every built script and stylesheet a page names is one of `files`, the files of one build.
 *
 * A built file is named after its contents, and a script that changed renames the scripts that load it, up to those
 * the page names: so a page of another build names at least one file this build does not have.
 */
export function namesOnly(html: string, files: ReadonlySet<string>): boolean {
  for (const [file] of html.matchAll(BUILT_FILE)) {
    if (!files.has(file)) return false;
  }
  return true;
}
