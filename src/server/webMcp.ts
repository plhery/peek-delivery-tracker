import 'server-only';

/** A token as Chrome's origin trials console gives it: base64, a few hundred characters. */
const TOKEN = /^[A-Za-z0-9+/]{1,4096}={0,2}$/;

/**
 * The origin trial token that turns on WebMCP in Chrome for this site's pages, where an agent built into the browser,
 * such as Gemini in Chrome, calls the page's assistant functions (pageTools.ts): `WEBMCP_ORIGIN_TRIAL_TOKEN`, sent as
 * each page's `Origin-Trial` header. Null when unset or not one token.
 */
export function webMcpOriginTrialToken(env: NodeJS.ProcessEnv = process.env): string | null {
  const value = env.WEBMCP_ORIGIN_TRIAL_TOKEN?.trim() ?? '';
  return TOKEN.test(value) ? value : null;
}
