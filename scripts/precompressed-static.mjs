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
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const CONTENT_TYPES = { '.js': 'application/javascript; charset=UTF-8', '.css': 'text/css; charset=UTF-8' };
/** Plain path segments only, none starting with a dot: anything else is left to Next.js. */
const SERVED_PATH = /^\/_next\/static\/(?:[\w~-][\w.~-]*\/)*[\w~-][\w.~-]*\.(?:js|css)$/;
const IMMUTABLE = 'public, max-age=31536000, immutable';

/** The `.br` files under `<root>/.next/static`, each with the headers of its answer, by request path. */
function readFiles(root) {
  const next = path.join(root, '.next');
  const read = (file) => JSON.parse(fs.readFileSync(path.join(next, file), 'utf8'));
  const routes = read('routes-manifest.json');
  const middleware = read('server/middleware-manifest.json');
  const functions = read('server/functions-config-manifest.json');
  if (routes.onMatchHeaders?.length) return new Map();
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
  const rules = (routes.headers ?? []).map((rule) => ({
    regex: regex(rule.regex),
    headers: rule.headers,
    plain: !rule.has && !rule.missing && rule.headers.every(({ key, value }) => (
      key.toLowerCase() !== 'set-cookie' && !key.includes(':') && !value.includes(':')
    )),
  }));

  const staticDirectory = path.join(next, 'static');
  const files = new Map();
  for (const name of fs.readdirSync(staticDirectory, { recursive: true })) {
    if (!name.endsWith('.br')) continue;
    const pathname = `${routes.basePath ?? ''}/_next/static/${name.slice(0, -3).split(path.sep).join('/')}`;
    const type = CONTENT_TYPES[path.extname(pathname)];
    const local = pathname.slice((routes.basePath ?? '').length);
    if (!type || !SERVED_PATH.test(local) || local.startsWith('/_next/static/service-worker/')) continue;
    if (elsewhere.some((pattern) => pattern.test(pathname)) || proxy.some((pattern) => pattern.test(pathname))) continue;
    const matched = rules.filter((rule) => rule.regex.test(pathname));
    if (matched.some((rule) => !rule.plain)) continue;
    const file = path.join(staticDirectory, name);
    const original = fs.statSync(file.slice(0, -3));
    const body = fs.readFileSync(file);
    const headers = new Map();
    for (const rule of matched) for (const { key, value } of rule.headers) headers.set(key.toLowerCase(), [key, value]);
    if (!headers.has('cache-control')) headers.set('cache-control', ['Cache-Control', IMMUTABLE]);
    const etag = `W/"br-${body.length.toString(16)}-${Math.trunc(original.mtimeMs).toString(16)}"`;
    files.set(pathname, {
      body,
      etag,
      modified: Math.floor(original.mtimeMs / 1000) * 1000,
      headers: [
        ...headers.values(),
        ['Vary', 'Accept-Encoding'],
        ['ETag', etag],
        ['Last-Modified', original.mtime.toUTCString()],
      ],
      type,
    });
  }
  return files;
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
  response.setHeader('Content-Encoding', 'br');
  response.setHeader('Content-Length', file.body.length);
  response.end(request.method === 'HEAD' ? undefined : file.body);
}

function precompressed(listener, files) {
  return function precompressedStatic(request, response) {
    const query = request.url.indexOf('?');
    const file = files.get(query === -1 ? request.url : request.url.slice(0, query));
    if (
      !file
      || (request.method !== 'GET' && request.method !== 'HEAD')
      || request.headers.range !== undefined
      || !takesBrotli(request.headers['accept-encoding'])
    ) {
      return listener.call(this, request, response);
    }
    answer(request, response, file);
  };
}

const createServer = http.createServer;
http.createServer = function createServerOnce(...parts) {
  http.createServer = createServer;
  const at = parts.findIndex((part) => typeof part === 'function');
  if (at !== -1) {
    try {
      const files = readFiles(import.meta.dirname);
      if (files.size) parts[at] = precompressed(parts[at], files);
    } catch (error) {
      console.warn(`Serving the scripts with gzip only: the Brotli files could not be read (${error.message}).`);
    }
  }
  return createServer.apply(this, parts);
};
