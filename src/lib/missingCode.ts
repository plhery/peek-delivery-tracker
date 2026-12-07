/**
 * How the bundler and the browsers say that one of the page's own scripts did not arrive: the server no longer has
 * it, as after a deployment replaced the page's build, or the connection dropped.
 */
export const MISSING_CODE: RegExp[] = [
  /^ChunkLoadError\b/,
  /Failed to load chunk|Loading chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i,
];

/** Whether an error says that a script of the page did not arrive. */
export function codeDidNotArrive(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const { name, message } = error as { name?: unknown; message?: unknown };
  if (typeof message !== 'string') return false;
  const text = typeof name === 'string' && name ? `${name}: ${message}` : message;
  return MISSING_CODE.some((pattern) => pattern.test(text));
}
