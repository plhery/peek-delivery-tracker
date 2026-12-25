import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, brotliDecompressSync, gunzipSync } from 'node:zlib';
import test from 'node:test';
import { precompress } from './prepare-standalone.mjs';
import { openArchive } from './static-archive.mjs';

const preload = fileURLToPath(new URL('./precompressed-static.mjs', import.meta.url));
const archiveModule = fileURLToPath(new URL('./static-archive.mjs', import.meta.url));
const script = 'console.log("A script that compresses well.");\n'.repeat(400);
const list = JSON.stringify({ carriers: Array.from({ length: 300 }, (_, index) => `Carrier ${index}`) });
const packedList = brotliCompressSync(list);
const compression = createRequire(import.meta.url).resolve('next/dist/compiled/compression');
const style = 'body { color: black; }\n'.repeat(200);
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Permissions-Policy', value: 'camera=(), usb=()' },
  { key: 'Content-Security-Policy', value: "default-src 'self'; connect-src 'self' https://u.example.com" },
];

/**
 * A self-contained server's folder: manifests like Next.js's, static files with their `.br`, and a stand-in server.js.
 * With `archive`, the server keeps the static files of earlier builds in that folder.
 */
async function standalone(t, { manifests = true, archive } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'precompressed-static-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, '.next'), { recursive: true });
  await writeFile(join(root, '.next/BUILD_ID'), 'current\n');
  const chunks = join(root, '.next/static/chunks');
  await mkdir(chunks, { recursive: true });
  await mkdir(join(root, '.next/server'), { recursive: true });
  for (const name of ['app.js', 'conditional.js', 'proxied.js', 'moved.js', 'named.js']) await writeFile(join(chunks, name), script);
  await writeFile(join(chunks, 'app.css'), style);
  await writeFile(join(chunks, 'font.woff2'), 'font');
  assert.equal(await precompress(join(root, '.next/static')), 6);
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
        {
          source: '/_next/static/chunks/:file(named\\.js)',
          regex: '^/_next/static/chunks/(named\\.js)(?:/)?$',
          headers: [{ key: 'Link', value: '</_next/static/chunks/:file>; rel=preload' }],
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
    // Next.js's own compression of the answers it sends.
    const compress = require(${JSON.stringify(compression)})();
    const next = (request, response) => compress(request, response, () => {
      response.setHeader('X-Served-By', 'next');
      if (!request.url.startsWith('/packed')) return response.end('next');
      const ready = globalThis[Symbol.for('peek.packed-answers')] && request.headers['accept-encoding'].includes('br');
      response.setHeader('Content-Type', ready ? 'application/x-brotli' : 'application/json');
      if (ready) { response.setHeader('X-Packed-Type', 'application/json'); response.setHeader('Vary', 'Accept-Encoding'); }
      response.write(ready ? Buffer.from(${JSON.stringify(packedList.toString('base64'))}, 'base64') : ${JSON.stringify(list)});
      response.end();
    });
    const first = http.createServer(next).listen(0, '127.0.0.1', () => {
      const second = http.createServer(next).listen(0, '127.0.0.1', () => {
        console.log(JSON.stringify([first.address().port, second.address().port]));
      });
    });
  `);
  await copyFile(preload, join(root, 'precompressed-static.mjs'));
  await copyFile(archiveModule, join(root, 'static-archive.mjs'));
  const env = { ...process.env, STATIC_ARCHIVE_DIR: archive ?? '' };
  const child = spawn(process.execPath, ['--import', './precompressed-static.mjs', 'server.js'], { cwd: root, env });
  t.after(() => child.kill());
  let errors = '';
  let output = '';
  child.stderr.on('data', (chunk) => { errors += chunk; });
  // The stand-in prints its ports once both servers listen, after whatever the preload logs.
  let ports;
  while (!ports) {
    output += (await once(child.stdout, 'data'))[0];
    ports = output.split('\n').find((line) => line.startsWith('['));
  }
  const [port, otherPort] = JSON.parse(ports);
  const ask = (path, { method = 'GET', headers = { 'accept-encoding': 'gzip, deflate, br' }, on = port } = {}) => new Promise((done, fail) => {
    const sent = request({ host: '127.0.0.1', port: on, path, method, headers }, (response) => {
      const parts = [];
      response.on('data', (part) => parts.push(part));
      response.on('end', () => done({ status: response.statusCode, headers: response.headers, body: Buffer.concat(parts) }));
    });
    sent.on('error', fail);
    sent.end();
  });
  return { ask, otherPort, errors: () => errors, output: () => output, stderr: child.stderr };
}

test('an answer a route compressed itself goes out once, under its own type', async (t) => {
  const { ask } = await standalone(t);
  const packed = await ask('/packed');
  assert.equal(packed.headers['content-encoding'], 'br');
  assert.equal(packed.headers['content-type'], 'application/json');
  assert.equal(packed.headers['x-packed-type'], undefined);
  assert.equal(packed.headers.vary, 'Accept-Encoding');
  assert.equal(brotliDecompressSync(packed.body).toString(), list);
  // Next.js compresses any other answer, and this one for a client without Brotli.
  const zipped = await ask('/packed', { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(zipped.headers['content-encoding'], 'gzip');
  assert.equal(gunzipSync(zipped.body).toString(), list);
});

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
  assert.equal(scriptAnswer.headers['content-security-policy'], "default-src 'self'; connect-src 'self' https://u.example.com");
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
    ['/_next/static/chunks/named.js', {}],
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

/** Static files of another build, each with its `.br` copy where it compresses, put in `archive` as its server would. */
async function otherBuild(t, archive, build, files) {
  const root = await mkdtemp(join(tmpdir(), 'other-build-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    await mkdir(dirname(join(root, name)), { recursive: true });
    await writeFile(join(root, name), content);
  }
  await precompress(root);
  return openArchive(archive, root, build);
}

test('a file of another build comes from the folder every server shares, as Next.js would send it', async (t) => {
  const archive = await mkdtemp(join(tmpdir(), 'static-archive-'));
  t.after(() => rm(archive, { recursive: true, force: true }));
  await otherBuild(t, archive, 'earlier', {
    'chunks/earlier.js': script,
    'chunks/earlier.js.map': '{}',
    'chunks/page.html': '<p>',
    'media/earlier.woff2': 'font',
    'service-worker/earlier.js': script,
  });
  const { ask, output, errors } = await standalone(t, { archive });
  assert.match(output(), /Static files of earlier builds: 2 builds kept in .+, 14 files added, 0 removed\./);
  assert.deepEqual(JSON.parse(await readFile(join(archive, 'builds.json'), 'utf8')).map((entry) => entry.build), ['earlier', 'current']);

  const compressed = await ask('/_next/static/chunks/earlier.js');
  assert.equal(compressed.status, 200);
  assert.equal(compressed.headers['x-served-by'], undefined);
  assert.equal(compressed.headers['content-encoding'], 'br');
  assert.equal(compressed.headers['content-type'], 'application/javascript; charset=UTF-8');
  assert.equal(compressed.headers['cache-control'], 'public, max-age=31536000, immutable');
  assert.equal(compressed.headers.vary, 'Accept-Encoding');
  assert.equal(compressed.headers['x-content-type-options'], 'nosniff');
  assert.match(compressed.headers.etag, /^W\/"br-[0-9a-f]+-[0-9a-f]+"$/);
  assert.equal(brotliDecompressSync(compressed.body).toString(), script);

  const plain = await ask('/_next/static/chunks/earlier.js?dpl=earlier', { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(plain.headers['content-encoding'], undefined);
  assert.equal(plain.headers.vary, 'Accept-Encoding');
  assert.equal(plain.body.toString(), script);
  assert.notEqual(plain.headers.etag, compressed.headers.etag);

  const font = await ask('/_next/static/media/earlier.woff2');
  assert.equal(font.headers['content-type'], 'font/woff2');
  assert.equal(font.headers['content-encoding'], undefined);
  assert.equal(font.headers.vary, undefined);
  assert.equal(font.body.toString(), 'font');

  const same = await ask('/_next/static/chunks/earlier.js', { headers: { 'accept-encoding': 'br', 'if-none-match': compressed.headers.etag } });
  assert.equal(same.status, 304);
  assert.equal(same.body.length, 0);
  const head = await ask('/_next/static/chunks/earlier.js', { method: 'HEAD' });
  assert.equal(head.headers['content-length'], compressed.headers['content-length']);
  assert.equal(head.body.length, 0);

  // A server started later adds its build's files, and this one has them at once.
  await otherBuild(t, archive, 'later', { 'chunks/later.js': script, 'later-id/_buildManifest.js': 'self.__BUILD_MANIFEST={}' });
  assert.equal(brotliDecompressSync((await ask('/_next/static/chunks/later.js')).body).toString(), script);
  const manifest = await ask('/_next/static/later-id/_buildManifest.js', { headers: {} });
  assert.equal(manifest.body.toString(), 'self.__BUILD_MANIFEST={}');

  const toNext = [
    ['/_next/static/chunks/earlier.js', { method: 'POST' }],
    ['/_next/static/chunks/earlier.js.map', {}],
    ['/_next/static/chunks/earlier.js.br', {}],
    ['/_next/static/chunks/page.html', {}],
    ['/_next/static/chunks/missing.js', {}],
    ['/_next/static/chunks/../chunks/earlier.js', {}],
    ['/_next/static/chunks/%65arlier.js', {}],
    ['/_next/static/service-worker/earlier.js', {}],
    ['/_next/static/chunks/earlier.js/', {}],
    // The build's own files stay Next.js's to send, though the folder has them too.
    ['/_next/static/chunks/late.js', {}],
    ['/_next/static/chunks/font.woff2', {}],
  ];
  for (const [path, options] of toNext) {
    assert.equal((await ask(path, options)).headers['x-served-by'], 'next', `${options.method ?? 'GET'} ${path}`);
  }
  assert.equal(errors(), '');
});

test('a folder it cannot use leaves the server with its own files', async (t) => {
  const blocked = await mkdtemp(join(tmpdir(), 'static-archive-'));
  t.after(() => rm(blocked, { recursive: true, force: true }));
  await writeFile(join(blocked, 'file'), '');
  const { ask, errors, stderr } = await standalone(t, { archive: join(blocked, 'file/archive') });
  assert.equal((await ask('/_next/static/chunks/app.js')).headers['content-encoding'], 'br');
  assert.equal((await ask('/_next/static/chunks/late.js')).headers['x-served-by'], 'next');
  assert.match(errors() || String((await once(stderr, 'data'))[0]), /Serving this build's static files only/);
});
