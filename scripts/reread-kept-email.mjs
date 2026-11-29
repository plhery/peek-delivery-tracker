import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Reads a kept email again with today's rules (src/server/inboundEmail/reread.ts), on the maintainer's go, once a fix
 * reads parcels it missed. Without --apply it only says what the email would add. With it, it adds the parcels of an
 * email under a day old, as the email would have when it came; of an older one it only says. The report names carriers
 * and outcomes, never a number, a name or an address.
 *
 * The script prints a program for node inside the app's container, which signs the request with the container's
 * INBOUND_EMAIL_SECRET and posts it to the app there, so the secret never leaves the container
 * (docs/DEPLOYMENT.md):
 *
 *   node scripts/reread-kept-email.mjs <kept id> [--apply] | docker exec -i <app container> node --input-type=module -
 */

/** The kept email's id and whether to add its parcels, from the command line; throws on anything else. */
export function rereadArguments(args) {
  const apply = args.includes('--apply');
  const rest = args.filter((arg) => arg !== '--apply');
  if (rest.length !== 1 || !/^[1-9]\d{0,15}$/.test(rest[0]) || !Number.isSafeInteger(Number(rest[0]))) {
    throw new Error('Usage: node scripts/reread-kept-email.mjs <kept id> [--apply]');
  }
  return { id: Number(rest[0]), apply };
}

/** The program node runs in the app's container for the kept email `id`. */
export function rereadProgram(id, apply) {
  const body = JSON.stringify({ id, apply });
  return `import { createHmac } from 'node:crypto';
const body = ${JSON.stringify(body)};
const secret = process.env.INBOUND_EMAIL_SECRET;
if (!secret) {
  console.error('INBOUND_EMAIL_SECRET is not set: run this in the app container.');
  process.exit(1);
}
const timestamp = Math.floor(Date.now() / 1000);
const signature = createHmac('sha256', secret).update(timestamp + '.reread.').update(body).digest('hex');
const response = await fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/inbound/reread', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-peek-signature': 't=' + timestamp + ',v1=' + signature },
  body,
});
const text = await response.text();
let shown = text;
try { shown = JSON.stringify(JSON.parse(text), null, 2); } catch {}
console.log(response.status + ' ' + shown);
if (!response.ok) process.exit(1);
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { id, apply } = rereadArguments(process.argv.slice(2));
    process.stdout.write(rereadProgram(id, apply));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
