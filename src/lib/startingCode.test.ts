import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { takeCodeReload } from './codeReloads';
import { reloadForNewCode } from './laterCode';
import { STARTING_CODE_BOOTSTRAP } from './startingCode';

const reload = vi.fn();
const server = vi.fn<typeof fetch>();
let line: { onLine: boolean };
let listening: [string, EventListenerOrEventListenerObject, (boolean | AddEventListenerOptions)?][];

/** Opens a page on this markup: the script runs in its head, as the browser would run it. */
function open(markup: string) {
  document.head.innerHTML = markup;
  new Function('navigator', 'location', 'fetch', STARTING_CODE_BOOTSTRAP)(line, { reload }, server);
}
const script = '<script async="" src="/_next/static/chunks/a.js" type="text/plain"></script>';
const fails = (selector: string) => document.querySelector(selector)!.dispatchEvent(new Event('error'));
const pass = (milliseconds: number) => vi.advanceTimersByTimeAsync(milliseconds);

beforeEach(() => {
  vi.useFakeTimers();
  line = { onLine: true };
  server.mockResolvedValue(new Response('{}'));
  listening = [];
  const add = window.addEventListener.bind(window);
  vi.spyOn(window, 'addEventListener').mockImplementation((...args: Parameters<typeof add>) => { listening.push(args as never); add(...args); });
});
afterEach(() => {
  for (const args of listening) window.removeEventListener(...args as Parameters<typeof window.removeEventListener>);
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  sessionStorage.clear();
  document.head.innerHTML = '';
});

describe('a page whose starting files did not all come', () => {
  it('loads again once the server answers, and says why', async () => {
    server.mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(new Response('', { status: 502 }));
    open(script + script);
    await pass(10_000);
    expect(server).not.toHaveBeenCalled();
    fails('script');
    fails('script:last-child');
    await pass(5_900);
    expect(server).toHaveBeenCalledTimes(2);
    expect(reload).not.toHaveBeenCalled();
    await pass(200);
    expect(server).toHaveBeenCalledTimes(3);
    expect(reload).toHaveBeenCalledOnce();
    expect(takeCodeReload()).toBe('start');
  });

  it('waits for a device that is offline to be back', async () => {
    line.onLine = false;
    open(script);
    fails('script');
    await pass(60_000);
    expect(server).not.toHaveBeenCalled();
    line.onLine = true;
    window.dispatchEvent(new Event('online'));
    await pass(0);
    expect(reload).toHaveBeenCalledOnce();
  });

  it('does so for a style sheet that failed before this script could run', async () => {
    open('<link rel="stylesheet" data-precedence="next" href="/_next/static/chunks/a.css">');
    await pass(0);
    expect(reload).toHaveBeenCalledOnce();
  });

  it('loads again at most once a minute, whatever asked first', async () => {
    reloadForNewCode('screens', vi.fn());
    open(script);
    fails('script');
    await pass(60_000);
    expect(server).toHaveBeenCalledOnce();
    expect(reload).not.toHaveBeenCalled();
  });

  it('leaves alone the files the page asks for itself, other sites’, and pictures', async () => {
    open(`<script src="/_next/static/chunks/later.js" type="text/plain"></script>${script.replace('/_next', 'https://elsewhere.example/_next')}<img src="/_next/static/media/a.png">`);
    for (const element of document.head.querySelectorAll('*')) element.dispatchEvent(new Event('error'));
    window.dispatchEvent(new Event('error'));
    await pass(5_000);
    expect(server).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });
});
