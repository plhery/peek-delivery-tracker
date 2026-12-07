import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliDecompressSync } from 'node:zlib';
import test from 'node:test';
import { precompress } from './prepare-standalone.mjs';

const preload = fileURLToPath(new URL('./precompressed-static.mjs', import.meta.url));
const script = 'console.log("A script that compresses well.");\n'.repeat(400);
const style = 'body { color: black; }\n'.repeat(200);
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Permissions-Policy', value: 'camera=(), usb=()' },
];

/** A self-contained server's folder: manifests like Next.js's, static files with their `.br`, and a stand-in server.js. */
async function standalone(t, { manifests = true } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'precompressed-static-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const chunks = join(root, '.next/static/chunks');
  await mkdir(chunks, { recursive: true });
  await mkdir(join(root, '.next/server'), { recursive: true });
  for (const name of ['app.js', 'conditional.js', 'proxied.js', 'moved.js']) await writeFile(join(chunks, name), script);
  await writeFile(join(chunks, 'app.css'), style);
  await writeFile(join(chunks, 'font.woff2'), 'font');
  assert.equal(await precompress(join(root, '.next/static')), 5);
  await writeFile(join(chunks, 'late.js'), script);
  if (manifests) {
    await writeFile(join(root, '.next/routes-manifest.json'), JSON.stringify({
      basePath: '',
      caseSensitive: false,
      redirects: [
        { source: '/:path+/', regex: '^(?:/((?:[^/]+?)(?:/(?:[^/]+?))*))/$', internal: true },
        { source: '/_next/static/chunks/moved.js', regex: '^/_next/static/chunks/moved\\.js(?:/)?$' },
      ],
      rewrites: { beforeFiles: [], afterFiles: [], fallback: [] },
      headers: [
        { source: '/:path*', regex: '^(?:/((?:[^/]+?)(?:/(?:[^/]+?))*))?(?:/)?$', headers: securityHeaders },
        { source: '/sw.js', regex: '^/sw\\.js(?:/)?$', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
        {
          source: '/_next/static/chunks/conditional.js',
          regex: '^/_next/static/chunks/conditional\\.js(?:/)?$',
          has: [{ type: 'header', key: 'x-variant' }],
          headers: [{ key: 'X-Variant', value: 'yes' }],
        },
      ],
      onMatchHeaders: [],
    }));
    await writeFile(join(root, '.next/server/middleware-manifest.json'), JSON.stringify({ version: 3, middleware: {}, functions: {} }));
    await writeFile(join(root, '.next/server/functions-config-manifest.json'), JSON.stringify({
      version: 1,
      functions: { '/_middleware': { runtime: 'nodejs', matchers: [
        { regexp: '^(?:\\/((?!api|_next\\/static).*))[\\/#\\?]?$' },
        { regexp: '^\\/_next\\/static\\/chunks\\/proxied\\.js$' },
      ] } },
    }));
  }
  // Stands in for Next.js: its own server, then a second one the preload must leave alone.
  await writeFile(join(root, 'server.js'), `
    const http = require('node:http');
    const next = (request, response) => { response.setHeader('X-Served-By', 'next'); response.end('next'); };
    const first = http.createServer(next).listen(0, '127.0.0.1', () => {
      const second = http.createServer(next).listen(0, '127.0.0.1', () => {
        console.log(JSON.stringify([first.address().port, second.address().port]));
      });
    });
  `);
  await copyFile(preload, join(root, 'precompressed-static.mjs'));
  const child = spawn(process.execPath, ['--import', './precompressed-static.mjs', 'server.js'], { cwd: root });
  t.after(() => child.kill());
  let errors = '';
  child.stderr.on('data', (chunk) => { errors += chunk; });
  const [line] = await once(child.stdout, 'data');
  const [port, otherPort] = JSON.parse(String(line));
  const ask = (path, { method = 'GET', headers = { 'accept-encoding': 'gzip, deflate, br' }, on = port } = {}) => new Promise((done, fail) => {
    const sent = request({ host: '127.0.0.1', port: on, path, method, headers }, (response) => {
      const parts = [];
      response.on('data', (part) => parts.push(part));
      response.on('end', () => done({ status: response.statusCode, headers: response.headers, body: Buffer.concat(parts) }));
    });
    sent.on('error', fail);
    sent.end();
  });
  return { ask, otherPort, errors: () => errors, stderr: child.stderr };
}

test('scripts and stylesheets go out compressed with Brotli, with the headers Next.js gives them', async (t) => {
  const { ask } = await standalone(t);
  const scriptAnswer = await ask('/_next/static/chunks/app.js');
  assert.equal(scriptAnswer.status, 200);
  assert.equal(scriptAnswer.headers['x-served-by'], undefined);
  assert.equal(scriptAnswer.headers['content-encoding'], 'br');
  assert.equal(scriptAnswer.headers['content-type'], 'application/javascript; charset=UTF-8');
  assert.equal(scriptAnswer.headers['cache-control'], 'public, max-age=31536000, immutable');
  assert.equal(scriptAnswer.headers.vary, 'Accept-Encoding');
  assert.equal(scriptAnswer.headers['x-content-type-options'], 'nosniff');
  assert.equal(scriptAnswer.headers['permissions-policy'], 'camera=(), usb=()');
  assert.match(scriptAnswer.headers.etag, /^W\/"br-[0-9a-f]+-[0-9a-f]+"$/);
  assert.ok(scriptAnswer.headers['last-modified']);
  assert.equal(Number(scriptAnswer.headers['content-length']), scriptAnswer.body.length);
  assert.ok(scriptAnswer.body.length < script.length / 10);
  assert.equal(brotliDecompressSync(scriptAnswer.body).toString(), script);

  const styleAnswer = await ask('/_next/static/chunks/app.css?dpl=build', { headers: { 'accept-encoding': 'br;q=0.5' } });
  assert.equal(styleAnswer.headers['content-encoding'], 'br');
  assert.equal(styleAnswer.headers['content-type'], 'text/css; charset=UTF-8');
  assert.equal(brotliDecompressSync(styleAnswer.body).toString(), style);

  const head = await ask('/_next/static/chunks/app.js', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(head.headers['content-length'], scriptAnswer.headers['content-length']);
  assert.equal(head.body.length, 0);
});

test('a copy the client already has is confirmed without a body', async (t) => {
  const { ask } = await standalone(t);
  const { headers } = await ask('/_next/static/chunks/app.js');
  const same = await ask('/_next/static/chunks/app.js', { headers: { 'accept-encoding': 'br', 'if-none-match': headers.etag } });
  assert.equal(same.status, 304);
  assert.equal(same.body.length, 0);
  assert.equal(same.headers.etag, headers.etag);
  assert.equal(same.headers['cache-control'], 'public, max-age=31536000, immutable');
  assert.equal(same.headers['content-encoding'], undefined);
  const dated = await ask('/_next/static/chunks/app.js', { headers: { 'accept-encoding': 'br', 'if-modified-since': headers['last-modified'] } });
  assert.equal(dated.status, 304);
  const other = await ask('/_next/static/chunks/app.js', { headers: { 'accept-encoding': 'br', 'if-none-match': 'W/"1c07-1a239ec4c08"' } });
  assert.equal(other.status, 200);
});

test('everything else is left to Next.js', async (t) => {
  const { ask, otherPort, errors } = await standalone(t);
  const toNext = [
    ['/_next/static/chunks/app.js', { headers: { 'accept-encoding': 'gzip, deflate' } }],
    ['/_next/static/chunks/app.js', { headers: { 'accept-encoding': 'gzip, br;q=0' } }],
    ['/_next/static/chunks/app.js', { headers: {} }],
    ['/_next/static/chunks/app.js', { method: 'POST' }],
    ['/_next/static/chunks/app.js', { headers: { 'accept-encoding': 'br', range: 'bytes=0-10' } }],
    ['/_next/static/chunks/app.js', { on: otherPort }],
    ['/_next/static/chunks/late.js', {}],
    ['/_next/static/chunks/font.woff2', {}],
    ['/_next/static/chunks/app.js.br', {}],
    ['/_next/static/chunks/../chunks/app.js', {}],
    ['/_next/static/chunks/%61pp.js', {}],
    ['/_NEXT/static/chunks/app.js', {}],
    ['/_next/static/chunks/conditional.js', {}],
    ['/_next/static/chunks/proxied.js', {}],
    ['/_next/static/chunks/moved.js', {}],
    ['/', {}],
  ];
  for (const [path, options] of toNext) {
    const answer = await ask(path, options);
    assert.equal(answer.headers['x-served-by'], 'next', `${options.method ?? 'GET'} ${path} ${JSON.stringify(options.headers ?? {})}`);
    assert.equal(answer.headers['content-encoding'], undefined);
  }
  assert.equal(errors(), '');
});

test('without the manifests the server still starts, with gzip only', async (t) => {
  const { ask, errors, stderr } = await standalone(t, { manifests: false });
  assert.equal((await ask('/_next/static/chunks/app.js')).headers['x-served-by'], 'next');
  assert.match(errors() || String((await once(stderr, 'data'))[0]), /Serving the scripts with gzip only/);
});
