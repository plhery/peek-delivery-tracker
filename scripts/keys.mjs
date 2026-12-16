// The server image's `keys` command (docs/SELF-HOSTING.md): prints a new Web Push (VAPID) key pair and a
// COUNTING_KEY as .env lines, to set once and keep, and with --supabase the secrets of the Supabase compose.supabase.yaml
// runs. It reads nothing and changes nothing.
import { createHmac, generateKeyPairSync, randomBytes } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** A VAPID key pair as web-push takes it: the P-256 public point, uncompressed, and the private scalar, in URL-safe base64. */
export function vapidKeys() {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const { x, y } = publicKey.export({ format: 'jwk' });
  const point = Buffer.concat([Buffer.from([4]), Buffer.from(x, 'base64url'), Buffer.from(y, 'base64url')]);
  return { publicKey: point.toString('base64url'), privateKey: privateKey.export({ format: 'jwk' }).d };
}

export function keyLines() {
  const vapid = vapidKeys();
  return [
    `VAPID_PUBLIC_KEY=${vapid.publicKey}`,
    `VAPID_PRIVATE_KEY=${vapid.privateKey}`,
    `COUNTING_KEY=${randomBytes(32).toString('base64url')}`,
  ];
}

/** A JSON Web Token for a Postgres role, signed with HS256 as Supabase Auth and PostgREST check it. */
export function roleToken(role, secret, now = Math.floor(Date.now() / 1000)) {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const body = `${part({ alg: 'HS256', typ: 'JWT' })}.${part({ role, iss: 'supabase', iat: now, exp: now + 10 * 365 * 86_400 })}`;
  return `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`;
}

/**
 * The secrets of the Supabase that compose.supabase.yaml runs: its database password, the secret its tokens are signed
 * with, the two keys signed with it (anon as the publishable key, service_role), and migrate's connection to it.
 */
export function supabaseLines() {
  const password = randomBytes(24).toString('hex');
  const secret = randomBytes(32).toString('hex');
  return [
    `POSTGRES_PASSWORD=${password}`,
    `JWT_SECRET=${secret}`,
    `SUPABASE_PUBLISHABLE_KEY=${roleToken('anon', secret)}`,
    `SUPABASE_SERVICE_ROLE_KEY=${roleToken('service_role', secret)}`,
    `MIGRATION_DATABASE_URL=postgresql://postgres:${password}@supabase-db:5432/postgres`,
  ];
}

const USAGE = `usage: keys [--supabase]
Prints a new VAPID key pair and a COUNTING_KEY as .env lines; with --supabase, the secrets of the Supabase
compose.supabase.yaml runs.`;

function main(args) {
  if (args.length > 1 || (args.length === 1 && args[0] !== '--supabase')) {
    console.error(USAGE);
    return 2;
  }
  if (args[0] === '--supabase') {
    console.log(supabaseLines().join('\n'));
    console.error('Set them before the first start and keep them: the database keeps its password, and new keys sign'
      + ' every reader out.');
    return 0;
  }
  console.log(keyLines().join('\n'));
  console.error('Set them once and keep them: new VAPID keys end every notification subscription made with the old'
    + ' ones, and a new COUNTING_KEY counts every install as new once.');
  return 0;
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  process.exitCode = main(process.argv.slice(2));
}
