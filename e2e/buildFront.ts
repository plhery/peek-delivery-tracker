import { once } from 'node:events';
import { createServer, request as forward } from 'node:http';
import type { AddressInfo } from 'node:net';

/** What a front answers for a path otherwise than the server behind it: another file's content, or its text rewritten. */
export interface Rewrite { path?: string; text: (body: string) => string }

/** A front for the server at `target`, which answers some paths as the server of another build would. */
export async function buildFront(target: string, rewrite: (path: string) => Rewrite | null) {
  const upstream = new URL(target);
  const front = createServer((incoming, answer) => {
    const change = rewrite(new URL(incoming.url ?? '/', target).pathname);
    const outgoing = forward({
      host: upstream.hostname,
      port: upstream.port,
      path: change?.path ?? incoming.url,
      method: incoming.method,
      headers: { ...incoming.headers, ...(change ? { 'accept-encoding': 'identity' } : {}) },
    }, (response) => {
      if (!change || !/text\/|javascript/.test(String(response.headers['content-type']))) {
        answer.writeHead(response.statusCode ?? 502, response.headers);
        response.pipe(answer);
        return;
      }
      const parts: Buffer[] = [];
      response.on('data', (part: Buffer) => parts.push(part));
      response.on('end', () => {
        const headers = { ...response.headers };
        delete headers['content-length'];
        delete headers['transfer-encoding'];
        delete headers.etag;
        answer.writeHead(response.statusCode ?? 502, headers);
        answer.end(change.text(Buffer.concat(parts).toString('utf8')));
      });
    });
    outgoing.on('error', () => {
      if (!answer.headersSent) answer.writeHead(502);
      answer.end();
    });
    // A refused installation drops the files it was fetching: the server behind is not left sending them to no one.
    answer.on('close', () => { outgoing.destroy(); });
    incoming.pipe(outgoing);
  });
  front.listen(0, '127.0.0.1');
  await once(front, 'listening');
  let open = true;
  return {
    url: `http://127.0.0.1:${(front.address() as AddressInfo).port}`,
    // The page is still open, and may be waiting for an answer.
    close: async () => {
      if (!open) return;
      open = false;
      await new Promise<void>((resolve) => {
        front.close(() => resolve());
        front.closeAllConnections();
      });
    },
  };
}
