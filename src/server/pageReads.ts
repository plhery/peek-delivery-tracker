import { HttpError } from './api';
import { CARRIER_LINKS } from '../generated/carriers';
import { PAGE_LANGUAGES, type PageLanguage } from '../lib/locale';
import type { JsonObject } from './types';

/** The most parts a page counts: its opening, its lead and its `## ` sections ([SectionReads](../carriers/SectionReads.tsx)). */
export const MOST_PARTS = 30;

/** What a carrier's page sends of a reading: its id and language, and the parts read. Nothing names the reader. */
export interface PageReads {
  page: string;
  language: PageLanguage;
  sections: number[];
}

export function readPageReads(body: JsonObject): PageReads {
  const { page, language, sections } = body;
  if (typeof language !== 'string' || !(PAGE_LANGUAGES as readonly string[]).includes(language)
    || typeof page !== 'string' || !CARRIER_LINKS[language as PageLanguage].some((link) => link.id === page)
    || !Array.isArray(sections) || !sections.length || sections.length > MOST_PARTS + 1
    || sections.some((part) => typeof part !== 'number' || !Number.isInteger(part) || part < 0 || part > MOST_PARTS)
    || new Set(sections).size !== sections.length) {
    throw new HttpError(400, 'Send a carrier page written in its language, and the parts of it read');
  }
  return { page, language: language as PageLanguage, sections: sections as number[] };
}
