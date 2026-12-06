// Whether the carriers' claim pages (`claim` in content/carriers/index.json) still answer, which a parcel links when its
// reader says a delivered parcel never came. Run weekly by .github/workflows/carrier-links.yml, and by hand with
// `node scripts/check-claim-links.mjs`. A page that is gone (404 or 410) or a site that no longer resolves fails the
// run; a refusal (403, 429), a server error or a timeout is only reported, as many carriers turn automated visits away.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** What one answer says of a link: `gone` fails the run, `unknown` is reported, `ok` passes. */
export function linkState({ status, error } = {}) {
  if (error) return error === 'ENOTFOUND' ? 'gone' : 'unknown';
  if (status === 404 || status === 410) return 'gone';
  return status >= 200 && status < 400 ? 'ok' : 'unknown';
}

async function answer(url) {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(20_000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; link-check)', Accept: 'text/html,*/*;q=0.8' },
    });
    await response.body?.cancel();
    return { status: response.status };
  } catch (error) {
    const code = error?.cause?.code ?? error?.code ?? error?.name ?? 'error';
    return { error: String(code) };
  }
}

/** Each listed claim page's answer, a few at a time. */
export async function checkClaims(carriers, ask = answer, together = 6) {
  const claims = carriers.filter(({ claim }) => claim);
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: together }, async () => {
    while (next < claims.length) {
      const { id, claim } = claims[next++];
      const said = await ask(claim);
      results.push({ id, url: claim, ...said, state: linkState(said) });
    }
  }));
  return results.sort((left, right) => left.id.localeCompare(right.id));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const carriers = JSON.parse(readFileSync(new URL('../content/carriers/index.json', import.meta.url), 'utf8'));
  const results = await checkClaims(carriers);
  for (const { id, url, status, error, state } of results.filter(({ state }) => state !== 'ok')) {
    console.log(`${state === 'gone' ? 'GONE' : 'unsure'}  ${id}  ${url}  ${status ?? error}`);
  }
  const gone = results.filter(({ state }) => state === 'gone').length;
  console.log(`${results.length} claim pages: ${results.filter(({ state }) => state === 'ok').length} answer, ${gone} gone.`);
  if (gone) {
    console.log('Replace each gone page in content/carriers/index.json, and in the sources of the carrier\'s pages, then run npm run guides.');
    process.exitCode = 1;
  }
}
