import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import test from 'node:test';
import { rereadArguments, rereadProgram } from './reread-kept-email.mjs';

const SECRET = 'synthetic-inbound-secret-0123456789abcdef'; // gitleaks:allow -- made-up signing secret, used only in tests

test('takes one kept email id, and --apply anywhere', () => {
  assert.deepEqual(rereadArguments(['124']), { id: 124, apply: false });
  assert.deepEqual(rereadArguments(['--apply', '7']), { id: 7, apply: true });
  for (const args of [[], ['0'], ['-3'], ['12a'], ['1', '2'], ['1.5'], ['99999999999999999']]) {
    assert.throws(() => rereadArguments(args), /Usage/, args.join(' '));
  }
});

/** Runs the program as node would in the container, against a server standing in for the app. */
async function run(program, env, answer = { status: 200, body: { id: 124, applied: false } }) {
  const requests = [];
  const server = createServer((request, response) => {
    let body = '';
    request.on('data', (chunk) => { body += chunk; });
    request.on('end', () => {
      requests.push({ method: request.method, url: request.url, headers: request.headers, body });
      response.writeHead(answer.status, { 'content-type': 'application/json' }).end(JSON.stringify(answer.body));
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const child = spawn(process.execPath, ['--input-type=module', '-'], {
    env: { PATH: process.env.PATH, PORT: String(server.address().port), ...env }, stdio: ['pipe', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk; });
  child.stderr.on('data', (chunk) => { output += chunk; });
  child.stdin.end(program);
  const code = await new Promise((resolve) => child.on('close', resolve));
  server.close();
  return { code, output, requests };
}

test('posts the id to the app in the container, signed as the route checks', async () => {
  const { code, output, requests } = await run(rereadProgram(124, true), { INBOUND_EMAIL_SECRET: SECRET });
  assert.equal(code, 0);
  assert.equal(requests.length, 1);
  const [request] = requests;
  assert.equal(request.method, 'POST');
  assert.equal(request.url, '/api/inbound/reread');
  assert.equal(request.headers['content-type'], 'application/json');
  assert.deepEqual(JSON.parse(request.body), { id: 124, apply: true });
  const [, timestamp, signature] = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(request.headers['x-peek-signature']);
  assert.ok(Math.abs(Date.now() / 1000 - Number(timestamp)) < 60);
  assert.equal(signature, createHmac('sha256', SECRET).update(`${timestamp}.reread.`).update(request.body).digest('hex'));
  assert.match(output, /^200 \{\n {2}"id": 124,/);
});

test('fails without the secret, and on the app\'s refusal', async () => {
  const without = await run(rereadProgram(124, false), {});
  assert.equal(without.code, 1);
  assert.equal(without.requests.length, 0);
  assert.match(without.output, /INBOUND_EMAIL_SECRET is not set/);
  const refused = await run(rereadProgram(5, false), { INBOUND_EMAIL_SECRET: SECRET }, { status: 404, body: { error: 'No kept email has that id' } });
  assert.equal(refused.code, 1);
  assert.match(refused.output, /^404 /);
});
