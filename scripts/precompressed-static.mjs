// Serves the build's scripts and stylesheets from the Brotli files `prepare-standalone.mjs` writes
// next to them, to browsers that take Brotli. Next.js compresses with gzip only, as each request
// comes in; Brotli at its highest level makes these files about a fifth smaller, but is far too slow
// to run per request, so the build runs it once.
//
// The server loads it before Next.js starts (`node --import ./precompressed-static.mjs server.js`,
// from the self-contained server's folder). It wraps the request listener of the first HTTP server
// the process creates, which is Next.js's, and answers only a GET or HEAD without a Range of a
// `/_next/static/…` script or stylesheet that has its `.br` file, from a client whose
// Accept-Encoding takes `br`. The answer carries the headers Next.js gives that file (next.config.ts's
// header rules, read from the routes manifest, and the year-long immutable Cache-Control) with
// `Content-Encoding: br`. Every other request goes to Next.js unchanged, and so does a file a rule
// Next.js applies at request time could change: a redirect, a rewrite, the proxy, or a header rule
// with conditions, parameters or a cookie. Without the flag or the `.br` files, or when a manifest
// can't be read, Next.js serves everything as before, with gzip.
//
// It also gives an answer a route has compressed itself its real headers back: Next.js drops the Content-Encoding a
// route sets, and would compress the answer once more. Such a route sends it as `application/x-brotli`, which Next.js
// leaves as it is, with its own type in `X-Packed-Type`, and only where this file is loaded, which it says in
// `globalThis[Symbol.for('peek.packed-answers')]`.
//
// With `STATIC_ARCHIVE_DIR`, it also keeps the build's static files in that folder, shared by every container
// of the site, and answers a request for a static file of another build there, which Next.js would answer
// with a 404 (`static-archive.mjs`).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { openArchive } from './static-archive.mjs';

const CONTENT_TYPES = { '.js': 'application/javascript; charset=UTF-8', '.css': 'text/css; charset=UTF-8' };
/** What an archived file of another build is sent as, by its extension; any other file is left to Next.js. */
const ARCHIVED_TYPES = {
  ...CONTENT_TYPES,
  '.json': 'application/json; charset=UTF-8',
  '.txt': 'text/plain; charset=UTF-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
};
/** Plain path segments only, none starting with a dot: anything else is left to Next.js. */
const SERVED_PATH = /^\/_next\/static\/(?:[\w~-][\w.~-]*\/)*[\w~-][\w.~-]*\.(?:js|css)$/;
const ARCHIVED_PATH = /^\/_next\/static\/((?:[\w~-][\w.~-]*\/)*[\w~-][\w.~-]*)$/;
const IMMUTABLE = 'public, max-age=31536000, immutable';

/**
 * The `.br` files under `<root>/.next/static`, each with the headers of its answer, by request path; and the headers
 * Next.js gives any static file by its request path, or null for one a rule applied at request time could change.
 */
function readFiles(root) {
  const next = path.join(root, '.next');
  const read = (file) => JSON.parse(fs.readFileSync(path.join(next, file), 'utf8'));
  const routes = read('routes-manifest.json');
  const middleware = read('server/middleware-manifest.json');
  const functions = read('server/functions-config-manifest.json');
  if (routes.onMatchHeaders?.length) return { files: new Map(), headersFor: () => null, basePath: routes.basePath ?? '' };
  const flags = routes.caseSensitive ? '' : 'i';
  const regex = (source) => new RegExp(source, flags);
  const elsewhere = [
    ...routes.redirects ?? [],
    ...Array.isArray(routes.rewrites) ? routes.rewrites : routes.rewrites?.beforeFiles ?? [],
  ].map((rule) => regex(rule.regex));
  const proxy = [
    ...Object.values(middleware.middleware ?? {}).flatMap((entry) => entry.matchers ?? []),
    ...Object.values(functions.functions ?? {}).flatMap((entry) => entry.matchers ?? []),
  ].map((matcher) => new RegExp(matcher.regexp));
  // Next.js puts in a key or value what a `:name` of the rule matched: such a rule is left to it.
  const parameter = /:\w/;
  const rules = (routes.headers ?? []).map((rule) => ({
    regex: regex(rule.regex),
    headers: rule.headers,
    plain: !rule.has && !rule.missing && rule.headers.every(({ key, value }) => (
      key.toLowerCase() !== 'set-cookie' && !parameter.test(key) && !parameter.test(value)
    )),
  }));

  const basePath = routes.basePath ?? '';
  const headersFor = (pathname) => {
    if (pathname.slice(basePath.length).startsWith('/_next/static/service-worker/')) return null;
    if (elsewhere.some((pattern) => pattern.test(pathname)) || proxy.some((pattern) => pattern.test(pathname))) return null;
    const matched = rules.filter((rule) => rule.regex.test(pathname));
    if (matched.some((rule) => !rule.plain)) return null;
    const headers = new Map();
    for (const rule of matched) for (const { key, value } of rule.headers) headers.set(key.toLowerCase(), [key, value]);
    if (!headers.has('cache-control')) headers.set('cache-control', ['Cache-Control', IMMUTABLE]);
    return [...headers.values()];
  };

  const staticDirectory = path.join(next, 'static');
  const files = new Map();
  for (const name of fs.readdirSync(staticDirectory, { recursive: true })) {
    if (!name.endsWith('.br')) continue;
    const pathname = `${basePath}/_next/static/${name.slice(0, -3).split(path.sep).join('/')}`;
    const type = CONTENT_TYPES[path.extname(pathname)];
    if (!type || !SERVED_PATH.test(pathname.slice(basePath.length))) continue;
    const headers = headersFor(pathname);
    if (!headers) continue;
    const file = path.join(staticDirectory, name);
    const original = fs.statSync(file.slice(0, -3));
    const body = fs.readFileSync(file);
    const etag = `W/"br-${body.length.toString(16)}-${Math.trunc(original.mtimeMs).toString(16)}"`;
    files.set(pathname, {
      body,
      etag,
      modified: Math.floor(original.mtimeMs / 1000) * 1000,
      headers: [
        ...headers,
        ['Vary', 'Accept-Encoding'],
        ['ETag', etag],
        ['Last-Modified', original.mtime.toUTCString()],
      ],
      type,
    });
  }
  return { files, headersFor, basePath };
}

/** Whether Accept-Encoding takes `br`, given by name with a weight above zero. */
function takesBrotli(header) {
  if (typeof header !== 'string') return false;
  return header.split(',').some((part) => {
    const [name, ...parameters] = part.split(';').map((piece) => piece.trim().toLowerCase());
    if (name !== 'br') return false;
    const weight = parameters.find((parameter) => parameter.startsWith('q='));
    return weight === undefined || Number(weight.slice(2)) > 0;
  });
}

/** Whether the client's copy is this one, by ETag or else by date, as Next.js's static files answer. */
function unchanged(request, file) {
  const tags = request.headers['if-none-match'];
  if (tags) {
    const bare = file.etag.slice(2);
    return tags.trim() === '*' || tags.split(',').some((tag) => tag.trim().replace(/^W\//, '') === bare);
  }
  const since = Date.parse(request.headers['if-modified-since'] ?? '');
  return !Number.isNaN(since) && file.modified <= since;
}

function answer(request, response, file) {
  for (const [key, value] of file.headers) response.setHeader(key, value);
  if (unchanged(request, file)) {
    response.statusCode = 304;
    response.end();
    return;
  }
  response.statusCode = 200;
  response.setHeader('Content-Type', file.type);
  if (file.encoding !== null) response.setHeader('Content-Encoding', file.encoding ?? 'br');
  response.setHeader('Content-Length', file.body.length);
  response.end(request.method === 'HEAD' ? undefined : file.body);
}

/**
 * A file of another build from the archive, as Next.js would send it: its Brotli copy to a client that takes it, or
 * else the file itself. It reads the file before it answers, so that one gone meanwhile is left to Next.js.
 */
async function archived(request, file, type, headers) {
  const text = path.extname(file) in CONTENT_TYPES;
  const compressed = text && takesBrotli(request.headers['accept-encoding']) && fs.existsSync(`${file}.br`);
  const sent = compressed ? `${file}.br` : file;
  const [stats, body] = await Promise.all([fs.promises.stat(sent), fs.promises.readFile(sent)]);
  const etag = `W/"${compressed ? 'br-' : ''}${stats.size.toString(16)}-${Math.trunc(stats.mtimeMs).toString(16)}"`;
  return {
    body,
    etag,
    modified: Math.floor(stats.mtimeMs / 1000) * 1000,
    headers: [
      ...headers,
      ...text ? [['Vary', 'Accept-Encoding']] : [],
      ['ETag', etag],
      ['Last-Modified', stats.mtime.toUTCString()],
    ],
    type,
    encoding: compressed ? 'br' : null,
  };
}

function precompressed(listener, files, earlier) {
  return function precompressedStatic(request, response) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return listener.call(this, request, response);
    const query = request.url.indexOf('?');
    const pathname = query === -1 ? request.url : request.url.slice(0, query);
    const file = files.get(pathname);
    if (file) {
      if (request.headers.range !== undefined || !takesBrotli(request.headers['accept-encoding'])) return listener.call(this, request, response);
      return answer(request, response, file);
    }
    // A file of another build: Next.js knows only its own.
    const name = earlier && pathname.startsWith(earlier.basePath) ? ARCHIVED_PATH.exec(pathname.slice(earlier.basePath.length))?.[1] : undefined;
    const type = name && ARCHIVED_TYPES[path.extname(name)];
    const kept = type && earlier.archive.file(name);
    const headers = kept && earlier.headersFor(pathname);
    if (!headers) return listener.call(this, request, response);
    archived(request, kept, type, headers).then(
      (found) => answer(request, response, found),
      () => listener.call(this, request, response),
    );
  };
}

/** Names an answer's own type and its compression just before its headers leave, after Next.js has let it through. */
function unpacked(listener) {
  return function unpackedAnswer(request, response) {
    const { writeHead } = response;
    response.writeHead = function writeRealHead(...parts) {
      const type = response.getHeader('X-Packed-Type');
      if (type !== undefined && !response.headersSent) {
        response.removeHeader('X-Packed-Type');
        response.setHeader('Content-Type', type);
        response.setHeader('Content-Encoding', 'br');
      }
      return writeHead.apply(this, parts);
    };
    return listener.call(this, request, response);
  };
}

/** The build's static files kept in the shared folder `directory`, or null without one. */
function archiveIn(directory, root) {
  if (!directory) return null;
  try {
    const build = fs.readFileSync(path.join(root, '.next/BUILD_ID'), 'utf8').trim();
    const archive = openArchive(directory, path.join(root, '.next/static'), build);
    console.log(`Static files of earlier builds: ${archive.builds} builds kept in ${directory}, ${archive.added} files added, ${archive.removed} removed.`);
    return archive;
  } catch (error) {
    console.warn(`Serving this build's static files only: ${directory} could not be used (${error.message}).`);
    return null;
  }
}

const createServer = http.createServer;
http.createServer = function createServerOnce(...parts) {
  http.createServer = createServer;
  const at = parts.findIndex((part) => typeof part === 'function');
  if (at !== -1) {
    parts[at] = unpacked(parts[at]);
    globalThis[Symbol.for('peek.packed-answers')] = true;
    try {
      const { files, headersFor, basePath } = readFiles(import.meta.dirname);
      const archive = archiveIn(process.env.STATIC_ARCHIVE_DIR, import.meta.dirname);
      if (files.size || archive) parts[at] = precompressed(parts[at], files, archive && { archive, headersFor, basePath });
    } catch (error) {
      console.warn(`Serving the scripts with gzip only: the Brotli files could not be read (${error.message}).`);
    }
  }
  return createServer.apply(this, parts);
};
