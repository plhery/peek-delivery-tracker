import type { LookupAddress } from 'node:dns';
import { Agent } from 'undici';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { publicFetcher, publicLink, publicLookup } from './publicFetch';
import { shopLinkNumbers } from './shopLinks';

const dispatcher = new Agent();
afterEach(() => { vi.restoreAllMocks(); });

function answering(...responses: Response[]) {
  const base = vi.fn<typeof fetch>(async () => responses.shift() ?? new Response('', { status: 500 }));
  return { base, fetcher: publicFetcher(base, dispatcher) };
}

describe('the fetch for links that readers and emails bring', () => {
  it('asks only public hosts, on their default port, with no credentials', async () => {
    for (const link of [
      'http://127.0.0.1/ls/click?upn=1', 'http://10.0.0.8/u/nrd.php', 'http://[::1]/ss/c/1', 'http://[::ffff:192.168.1.1]/_t/c/1',
      'http://169.254.169.254/latest/meta-data/?u=1234&orderNo=1&s=1', 'http://localhost/', 'http://db.internal/', 'http://supabase-kong/',
      'http://0x7f.1/', 'https://shop.example.com:8443/', 'https://user:secret@shop.example.com/', 'file:///etc/passwd',
    ]) {
      const { base, fetcher } = answering();
      await expect(fetcher(link)).rejects.toThrow('public host');
      expect(base).not.toHaveBeenCalled();
    }
    expect(publicLink(new URL('https://hm.delivery-status.com/pl/?orderNo=1'))).toBe(true);
  });

  it('follows a redirect only to a public host, and hands one back as it came when asked to', async () => {
    const away = () => new Response(null, { status: 302, headers: { Location: 'http://10.1.2.3/admin' } });
    const followed = answering(away());
    await expect(followed.fetcher('https://shop.example.com/track?u=1234&orderNo=1&s=1')).rejects.toThrow('public host');
    expect(followed.base).toHaveBeenCalledOnce();

    const manual = answering(away());
    const answer = await manual.fetcher('https://click.example.com/ls/click?upn=1', { redirect: 'manual', credentials: 'omit' });
    expect([answer.status, answer.headers.get('location')]).toEqual([302, 'http://10.1.2.3/admin']);
    expect(manual.base).toHaveBeenCalledExactlyOnceWith('https://click.example.com/ls/click?upn=1',
      expect.objectContaining({ redirect: 'manual', credentials: 'omit', dispatcher }));
  });

  it('gives the address a page landed on after its redirects, and stops after five', async () => {
    const hop = (to: string) => new Response(null, { status: 301, headers: { Location: to } });
    const { fetcher } = answering(hop('/ch/fr/'), new Response('<p>page</p>'));
    const page = await fetcher('https://shop.example.com/ch/fr');
    expect([page.url, await page.text()]).toEqual(['https://shop.example.com/ch/fr/', '<p>page</p>']);

    const looping = answering(...Array.from({ length: 7 }, (_, index) => hop(`/${index}`)));
    await expect(looping.fetcher('https://shop.example.com/')).rejects.toThrow('Too many redirects');
    expect(looping.base).toHaveBeenCalledTimes(6);
  });

  it('reads an answer no further than a megabyte', async () => {
    const { fetcher } = answering(new Response(new Uint8Array(1024 * 1024 + 1)));
    await expect((await fetcher('https://shop.example.com/')).text()).rejects.toThrow('larger');
  });

  it('connects only to a name whose addresses are all public', async () => {
    const resolve = (addresses: LookupAddress[]) => new Promise<{ error: NodeJS.ErrnoException | null; address: unknown }>((done) => {
      publicLookup(async () => addresses)('shop.example.com', { all: true }, (error, address) => done({ error, address }));
    });
    expect(await resolve([{ address: '93.184.215.14', family: 4 }])).toEqual({ error: null, address: [{ address: '93.184.215.14', family: 4 }] });
    const mixed = await resolve([{ address: '93.184.215.14', family: 4 }, { address: '10.0.0.8', family: 4 }]);
    expect(mixed.error?.code).toBe('ENOTFOUND');
  });

  it('leaves an email’s click redirect to a private host unasked', async () => {
    const fetcher = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('No request in tests'));
    const reading = await shopLinkNumbers('', undefined, [{ platform: 'redirect', url: 'http://10.0.0.8/ls/click?upn=1' }]);
    expect(reading.unresolved).toEqual([expect.objectContaining({ platform: 'redirect', reason: 'unavailable' })]);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
