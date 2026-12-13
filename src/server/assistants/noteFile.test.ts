import { Agent } from 'undici';
import { describe, expect, it, vi } from 'vitest';
import { HttpError } from '../api';
import { publicFetcher } from '../publicFetch';
import { downloadedFile } from './noteFile';

const PDF = new TextEncoder().encode('%PDF-1.4 synthetic');
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);

function answering(...responses: Response[]) {
  return vi.fn<typeof fetch>(async () => responses.shift() ?? new Response('', { status: 500 }));
}

async function refusal(promise: Promise<unknown>): Promise<[number, string]> {
  const error = await promise.then(() => null, (thrown: unknown) => thrown);
  expect(error).toBeInstanceOf(HttpError);
  return [(error as HttpError).status, (error as HttpError).message];
}

describe('a photo or PDF an assistant adds to a note', () => {
  it('is downloaded from its https link, typed by its first bytes and named as given, else by its link', async () => {
    const fetcher = answering(new Response(PDF, { headers: { 'content-type': 'application/octet-stream' } }));
    expect(await downloadedFile('https://files.example/download/Invoice%20March.pdf?sig=1', undefined, fetcher))
      .toEqual({ bytes: PDF, type: 'application/pdf', name: 'Invoice March.pdf' });
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(new URL('https://files.example/download/Invoice%20March.pdf?sig=1'), expect.objectContaining({
      headers: { accept: 'image/jpeg,image/png,image/webp,application/pdf' }, signal: expect.any(AbortSignal),
    }));

    // The name given wins, with the extension its bytes show; a link without a last segment leaves the type's word.
    expect((await downloadedFile('https://files.example/f/file_1', ' Receipt.jpg ', answering(new Response(PNG)))).name).toBe('Receipt.png');
    expect((await downloadedFile('https://files.example/', undefined, answering(new Response(PNG)))).name).toBe('photo.png');
  });

  it('is refused when its link is no https address, does not answer, or answers with what Peek does not keep', async () => {
    const unused = answering();
    expect(await refusal(downloadedFile('not a link', undefined, unused))).toEqual([400, 'The file\'s link is not a web address']);
    expect(await refusal(downloadedFile('http://files.example/a.pdf', undefined, unused))).toEqual([400, 'Give the file as an https link']);
    expect(unused).not.toHaveBeenCalled();

    expect(await refusal(downloadedFile('https://files.example/a.pdf', undefined, answering(new Response('gone', { status: 410 })))))
      .toEqual([502, 'The file\'s link answered 410. A link to a file shared in the chat lasts a few minutes: give the file again']);
    const failing = vi.fn<typeof fetch>(async () => { throw new TypeError('fetch failed'); });
    expect(await refusal(downloadedFile('https://files.example/a.pdf', undefined, failing))).toEqual([502, 'Peek could not download the file: try again']);
    expect(await refusal(downloadedFile('https://files.example/a.heic', undefined, answering(new Response('ftypheic')))))
      .toEqual([415, 'Peek takes photos (JPEG, PNG or WebP) and PDFs']);
    const big = new Response(PDF, { headers: { 'content-length': String(11 * 1024 * 1024) } });
    expect(await refusal(downloadedFile('https://files.example/a.pdf', undefined, answering(big)))).toEqual([413, 'Files can be up to 10 MB']);
  });

  it('comes from the public internet only, and is read no further than its cap', async () => {
    const dispatcher = new Agent();
    const base = answering(new Response(new Uint8Array(17)));
    const capped = publicFetcher(base, dispatcher, { mostBytes: 16 });
    expect(await refusal(downloadedFile('https://files.example.com/a.pdf', undefined, capped))).toEqual([413, 'Files can be up to 10 MB']);
    expect(await refusal(downloadedFile('https://10.0.0.8/a.pdf', undefined, capped))).toEqual([400, 'Peek downloads files from public links only']);
    expect(base).toHaveBeenCalledOnce();
    await dispatcher.close();
  });
});
