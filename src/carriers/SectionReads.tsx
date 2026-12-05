'use client';

import { useEffect } from 'react';
import { optedOut } from '../lib/analytics';

/** How long a part of the page holds the reading band before it counts as read. */
export const READ_MS = 3_000;
/** The band's lower edge, as a share of the window's height from its top: the part a reader's eyes rest on. */
const BAND = 0.4;
const TICK_MS = 500;

/**
 * The part of a page the reading band shows: 1 for its lead and tracker, above its first `## ` heading, then 2 for
 * the first section, 3 for the next and so on. `tops` are the headings' tops from the window's top.
 */
export function readPart(tops: readonly number[], height: number): number {
  let part = 1;
  tops.forEach((top, index) => { if (top <= height * BAND) part = index + 2; });
  return part;
}

/**
 * Counts which parts of a carrier's page are read, in the counts the server keeps by day (`/api/public/page-reads`):
 * 0 for the page opened, then `readPart`'s parts. A part counts once it has held the reading band for `READ_MS`
 * while the page shows. Nothing names the reader: the page sends its id, its language and the parts read, as the
 * reader hides or leaves it, and again for parts read after they come back. A reader who asked not to be counted,
 * and a browser a program drives, sends nothing.
 */
export function SectionReads({ page, language }: { page: string; language: string }) {
  useEffect(() => {
    if (optedOut()) return;
    const headings = () => [...document.querySelectorAll<HTMLElement>('article.guide .guide-body:not(.guide-lead) > h2')];
    const read = new Map<number, number>();
    const sent = new Set<number>();
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      const spent = Math.min(now - last, TICK_MS * 2);
      last = now;
      if (document.visibilityState !== 'visible') return;
      const part = readPart(headings().map((heading) => heading.getBoundingClientRect().top), window.innerHeight);
      read.set(part, (read.get(part) ?? 0) + spent);
    };
    const send = () => {
      const parts = [0, ...[...read].filter(([, spent]) => spent >= READ_MS).map(([part]) => part)].filter((part) => !sent.has(part));
      if (!parts.length) return;
      parts.forEach((part) => sent.add(part));
      // A request that outlives the page, as a note saved on leaving does; a count that cannot go is dropped.
      try {
        void fetch('/api/public/page-reads', {
          method: 'POST', body: JSON.stringify({ page, language, sections: parts }), keepalive: true, credentials: 'omit',
          headers: { 'Content-Type': 'application/json' },
        }).catch(() => undefined);
      } catch { /* No fetch: nothing to count with. */ }
    };
    const timer = setInterval(tick, TICK_MS);
    const hidden = () => { tick(); if (document.visibilityState === 'hidden') send(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', send);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', send);
      send();
    };
  }, [page, language]);
  return null;
}
