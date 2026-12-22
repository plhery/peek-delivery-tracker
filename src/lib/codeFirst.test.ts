import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { closeSentCodeSheet, codeComesFirst, forgetSentCode, noteSentCode, SENT_CODE_STORAGE_KEY, sentCodeAddress, sentCodeSheet } from './codeFirst';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1';
const onAgent = (agent: string) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(agent);
const PAGE = '/p/abcdefghijklmnopqrstuv';
const NOW = Date.UTC(2026, 11, 22, 20);
const MINUTE = 60_000;
/** A page load from this address and referrer, as the page's own code starts. */
async function load(address: string, referrer = '') {
  vi.resetModules();
  history.replaceState(null, '', address);
  vi.spyOn(document, 'referrer', 'get').mockReturnValue(referrer);
  await import('./analytics');
  return import('./codeFirst');
}

beforeEach(() => { onAgent(IPHONE); });
afterEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

describe('who gets the emailed code first', () => {
  it.each([
    ['a link that names ChatGPT', '/?utm_source=chatgpt.com', ''],
    ['a page that ChatGPT sent', PAGE, 'https://chatgpt.com/c/1'],
  ])('is an iPhone reader of %s, for the rest of the visit', async (_, address, referrer) => {
    expect((await load(address, referrer)).codeComesFirst()).toBe(true);
    // The next page of the same tab came from Peek itself.
    expect((await load('/', `${location.origin}/`)).codeComesFirst()).toBe(true);
    // Another tab is another visit.
    sessionStorage.clear();
    expect((await load('/')).codeComesFirst()).toBe(false);
  });

  it.each([
    ['another assistant', '/?utm_source=perplexity.ai', ''],
    ['a search', PAGE, 'https://www.google.com/'],
    ['nowhere', '/', ''],
    ['a site that only names ChatGPT', '/', 'https://chatgpt.com.example/'],
  ])('is not a reader from %s', async (_, address, referrer) => {
    expect((await load(address, referrer)).codeComesFirst()).toBe(false);
  });

  it('is not a reader on another device', async () => {
    onAgent('Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 Chrome/149.0.0.0 Mobile Safari/537.36');
    expect((await load('/?utm_source=chatgpt.com')).codeComesFirst()).toBe(false);
  });

  it('lasts as long as the page where the tab keeps nothing', async () => {
    const denied = () => { throw new Error('denied'); };
    for (const storage of [sessionStorage, localStorage]) {
      for (const use of ['getItem', 'setItem', 'removeItem'] as const) vi.spyOn(storage, use).mockImplementation(denied);
    }
    const { codeComesFirst: first, noteSentCode: note, sentCodeAddress: address } = await load('/?utm_source=chatgpt.com');
    expect(first()).toBe(true);
    note('reader@example.test');
    expect(address()).toBeNull();
  });
});

describe('the address a code went to', () => {
  beforeEach(() => { sessionStorage.setItem('sdt.web.chatgptVisit.v1', '1'); });

  it('is kept as long as the code works', () => {
    noteSentCode('reader@example.test', undefined, NOW);
    expect(sentCodeAddress(NOW + 29 * MINUTE)).toBe('reader@example.test');
    expect(sentCodeSheet(NOW)).toBeNull();
    expect(sentCodeAddress(NOW + 30 * MINUTE)).toBeNull();
    expect(localStorage.getItem(SENT_CODE_STORAGE_KEY)).toBeNull();
  });

  it('brings its sheet back on the page that asked, until the reader closes it', () => {
    history.replaceState(null, '', PAGE);
    noteSentCode('reader@example.test', 'email', NOW);
    expect(sentCodeSheet(NOW + MINUTE)).toBe('email');
    history.replaceState(null, '', '/p/another');
    expect(sentCodeSheet(NOW + MINUTE)).toBeNull();
    history.replaceState(null, '', PAGE);
    closeSentCodeSheet(NOW + 2 * MINUTE);
    expect(sentCodeSheet(NOW + 2 * MINUTE)).toBeNull();
    // Closing neither forgets the address nor makes the code last longer.
    expect(sentCodeAddress(NOW + 29 * MINUTE)).toBe('reader@example.test');
    expect(sentCodeAddress(NOW + 31 * MINUTE)).toBeNull();
  });

  it('goes with the code, and with an unreadable note', () => {
    noteSentCode('reader@example.test');
    forgetSentCode();
    expect(sentCodeAddress()).toBeNull();
    for (const written of ['{', '[]', '{"email":3,"at":1}', 'null']) {
      localStorage.setItem(SENT_CODE_STORAGE_KEY, written);
      expect(sentCodeAddress()).toBeNull();
    }
  });

  it('is nothing to a reader the code does not come first for', () => {
    noteSentCode('reader@example.test', 'keep');
    sessionStorage.clear();
    expect(codeComesFirst()).toBe(false);
    expect(sentCodeAddress()).toBeNull();
    expect(sentCodeSheet()).toBeNull();
  });
});
