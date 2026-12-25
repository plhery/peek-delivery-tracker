import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseCarrierText } from '../guides/markdown';
import { pageFiles } from './pageFiles';

let directory: string;
beforeEach(() => { directory = mkdtempSync(path.join(tmpdir(), 'peek-pages-')); });
afterEach(() => { vi.unstubAllEnvs(); rmSync(directory, { recursive: true }); });

const fileOf = (language: string, id: string) => path.join(directory, id, `${language}.md`);
const write = (id: string, language: string, description: string, body = 'Text.') => {
  mkdirSync(path.join(directory, id), { recursive: true });
  writeFileSync(fileOf(language, id), `---\ntitle: ${id}\ndescription: ${description}\nslug: ${id}\npublished: 2020-01-01\nupdated: 2020-01-02\n---\n\n${body}\n`);
};

describe('the files of the guides and the carriers’ pages', () => {
  it('summarizes the pages of a language by the start of their files, set as the language sets them', async () => {
    // A body longer than what is read of the file, and cut inside a character of several bytes.
    write('a', 'fr', 'Où est-il ?', '包裹'.repeat(2_000));
    write('b', 'fr', 'Un colis');
    const files = pageFiles(fileOf, parseCarrierText);
    const summaries = await files.summaries('fr', ['a', 'b']);
    expect(Object.fromEntries(summaries)).toEqual({ a: { description: 'Où est-il\u202f?', updated: '2020-01-02' }, b: { description: 'Un colis', updated: '2020-01-02' } });
    expect(files.text('fr', 'a').description).toBe(summaries.get('a')!.description);
  });

  it('reads a language’s summaries once in production, and again after a failure', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    write('a', 'en', 'First');
    const files = pageFiles(fileOf, parseCarrierText);
    await expect(files.summaries('en', ['a', 'missing'])).rejects.toThrow('ENOENT');
    write('missing', 'en', 'Found');
    const kept = files.summaries('en', ['a', 'missing']);
    expect(files.summaries('en', ['a', 'missing'])).toBe(kept);
    expect((await kept).get('missing')!.description).toBe('Found');
  });

  it('keeps the texts last read, not every one', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const ids = Array.from({ length: 101 }, (_, index) => `page-${index}`);
    for (const id of ids) write(id, 'en', 'A page');
    const parse = vi.fn(parseCarrierText);
    const files = pageFiles(fileOf, parse);
    for (const id of [ids[0], ids[0], ...ids]) files.text('en', id);
    expect(parse).toHaveBeenCalledTimes(101);
    files.text('en', ids[100]);
    expect(parse).toHaveBeenCalledTimes(101);
    files.text('en', ids[0]);
    expect(parse).toHaveBeenCalledTimes(102);
  });

  it('names the file whose fields are wrong', async () => {
    mkdirSync(path.join(directory, 'a'), { recursive: true });
    writeFileSync(fileOf('en', 'a'), 'No fields');
    await expect(pageFiles(fileOf, parseCarrierText).summaries('en', ['a'])).rejects.toThrow('a/en.md: ');
  });
});
