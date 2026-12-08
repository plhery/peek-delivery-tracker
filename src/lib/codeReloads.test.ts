import { afterEach, describe, expect, it } from 'vitest';
import { noteCodeReload, takeCodeReload } from './codeReloads';

afterEach(() => sessionStorage.clear());

describe('reloads for code a newer build replaced', () => {
  it('are told to the page the reload brings, once', () => {
    noteCodeReload('language', 1_000);
    expect(takeCodeReload(3_000)).toBe('language');
    expect(takeCodeReload(3_000)).toBeUndefined();
  });

  it('leave out a note from an earlier load, one from later, and one this page did not write', () => {
    noteCodeReload('screens', 1_000);
    expect(takeCodeReload(61_000)).toBeUndefined();
    noteCodeReload('screens', 5_000);
    expect(takeCodeReload(4_000)).toBeUndefined();
    sessionStorage.setItem('sdt.code-reload.cause', '1000 tracking-number');
    expect(takeCodeReload(2_000)).toBeUndefined();
    expect(sessionStorage.length).toBe(0);
  });
});
