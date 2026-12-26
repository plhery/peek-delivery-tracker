import { createHash } from 'node:crypto';
import { NextRequest } from 'next/server';
import { proxy } from '../../proxy';

/** The scripts written in a page's own markup, each with whether the site's content policy lets the browser run it. */
export function ownScripts(html: string): { code: string; allowed: boolean }[] {
  const policy = proxy(new NextRequest('https://peek.example/', { headers: { host: 'peek.example' } })).headers.get('Content-Security-Policy')!;
  return Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), ([, code]) => ({
    code: code!, allowed: policy.includes(`'sha256-${createHash('sha256').update(code!).digest('base64')}'`),
  }));
}
