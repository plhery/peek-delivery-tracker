import 'server-only';
import { readFileSync } from 'node:fs';
import { open } from 'node:fs/promises';
import path from 'node:path';
import { pageSummary, typeset, type CarrierText, type PageSummary } from '../guides/markdown';
import type { PageLanguage } from '../lib/locale';
import { shownDay, shownDays } from './buildDay';
import { remembered } from './remembered';

/**
 * How many texts stay in memory. A page asks for its own two or three times as it is written, and reads any other in
 * about a millisecond; robots read them all, and all of them together weigh hundreds of megabytes.
 */
const TEXTS_KEPT = 100;
/** The start of a file its fields fit in: their title and description are as short as a search result shows. */
const FIELDS_BYTES = 1_024;
/** How many files a list's summaries read at a time. */
const READ_AT_ONCE = 4;

/**
 * The guides' files, or the carriers' pages': a Markdown file a page and language, which `fileOf` finds.
 * `outputFileTracingIncludes` in `next.config.ts` ships them beside the server: left to find them here, the build would
 * ship the whole project (`turbopackIgnore`). While developing they are read every time, so an edit shows.
 */
export function pageFiles<Text extends CarrierText>(fileOf: (language: PageLanguage, id: string) => string, parse: (source: string, where: string) => Text) {
  const summaries = new Map<PageLanguage, Promise<ReadonlyMap<string, PageSummary>>>();

  function load(language: PageLanguage, id: string): Text {
    const file = fileOf(language, id);
    return shownDays(typeset(parse(readFileSync(/* turbopackIgnore: true */ file, 'utf8'), path.relative(process.cwd(), file)), language));
  }
  const loadOnce = remembered(load, TEXTS_KEPT);

  async function summarize(language: PageLanguage, id: string): Promise<PageSummary> {
    const file = fileOf(language, id);
    const opened = await open(/* turbopackIgnore: true */ file);
    try {
      const { buffer, bytesRead } = await opened.read(Buffer.alloc(FIELDS_BYTES), 0, FIELDS_BYTES, 0);
      const summary = pageSummary(buffer.toString('utf8', 0, bytesRead), language, path.relative(process.cwd(), file));
      return { ...summary, updated: shownDay(summary.updated) };
    } finally {
      await opened.close();
    }
  }

  async function summarizeAll(language: PageLanguage, ids: readonly string[]) {
    const read = new Map<string, PageSummary>();
    const waiting = ids.values();
    await Promise.all(Array.from({ length: READ_AT_ONCE }, async () => {
      for (const id of waiting) read.set(id, await summarize(language, id));
    }));
    return read;
  }

  return {
    /** A page's text, set as its language sets it, dated no later than the build. */
    text: (language: PageLanguage, id: string): Text => (process.env.NODE_ENV === 'production' ? loadOnce : load)(language, id),

    /**
     * What a list says of each page of a language, `ids`, without reading their texts: the server answers its other
     * readers in the meantime. Read once.
     */
    summaries(language: PageLanguage, ids: readonly string[]): Promise<ReadonlyMap<string, PageSummary>> {
      const kept = summaries.get(language);
      if (kept) return kept;
      const reading = summarizeAll(language, ids);
      if (process.env.NODE_ENV === 'production') {
        summaries.set(language, reading);
        reading.catch(() => summaries.delete(language));
      }
      return reading;
    },
  };
}
