// The image's `keys` command: a VAPID pair the server takes, and a counting key, new each time.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { describe, it } from 'node:test';
import webpush from 'web-push';
import { keyLines, vapidKeys } from './keys.mjs';

const run = promisify(execFile);
const script = new URL('./keys.mjs', import.meta.url).pathname;

describe('keys', () => {
  it('makes a VAPID pair that web-push signs with, as the server checks it at start', () => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const { publicKey, privateKey } = vapidKeys();
      assert.equal(Buffer.from(publicKey, 'base64url').length, 65);
      assert.equal(Buffer.from(publicKey, 'base64url')[0], 4);
      assert.equal(Buffer.from(privateKey, 'base64url').length, 32);
      assert.doesNotThrow(() => webpush.getVapidHeaders('https://push.example.test', 'mailto:ops@example.com',
        publicKey, privateKey, 'aes128gcm'));
    }
  });

  it('prints .env lines, new each time, and its advice on stderr', async () => {
    const first = await run(process.execPath, [script]);
    const second = await run(process.execPath, [script]);
    const names = (output) => output.trim().split('\n').map((line) => line.split('=')[0]);
    assert.deepEqual(names(first.stdout), ['VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY', 'COUNTING_KEY']);
    for (const line of first.stdout.trim().split('\n')) assert.match(line, /^[A-Z_]+=[A-Za-z0-9_-]{43,}$/);
    assert.notEqual(first.stdout, second.stdout);
    assert.match(first.stderr, /keep them/);
    assert.equal(keyLines().length, 3);
  });

  it('refuses arguments', async () => {
    await assert.rejects(run(process.execPath, [script, '--force']), (error) => error.code === 2);
  });

  it('is in the server image as `keys`', () => {
    const dockerfile = readFileSync(new URL('../Dockerfile', import.meta.url), 'utf8');
    assert.match(dockerfile, /\nCOPY scripts\/keys\.mjs \.\/keys\.mjs\n/);
    assert.match(dockerfile, /exec node \/app\/keys\.mjs "\$@"\\n' > \/usr\/local\/bin\/keys/);
  });
});
