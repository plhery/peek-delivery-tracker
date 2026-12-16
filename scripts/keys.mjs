// The server image's `keys` command (docs/SELF-HOSTING.md): prints a new Web Push (VAPID) key pair and a
// COUNTING_KEY as .env lines, to set once and keep. It reads nothing and changes nothing.
import { generateKeyPairSync, randomBytes } from 'node:crypto';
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

function main(args) {
  if (args.length > 0) {
    console.error('usage: keys\nPrints a new VAPID key pair and a COUNTING_KEY as .env lines.');
    return 2;
  }
  console.log(keyLines().join('\n'));
  console.error('Set them once and keep them: new VAPID keys end every notification subscription made with the old'
    + ' ones, and a new COUNTING_KEY counts every install as new once.');
  return 0;
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  process.exitCode = main(process.argv.slice(2));
}
