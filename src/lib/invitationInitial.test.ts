import { afterEach, describe, expect, it, vi } from 'vitest';
import { invitationInitial } from './invitationInitial';

afterEach(() => { vi.unstubAllGlobals(); });

describe('invitationInitial', () => {
  it('keeps joined characters together', () => {
    expect(invitationInitial(' e\u0301lodie')).toBe('É');
    expect(invitationInitial('👩‍🚀 Ada')).toBe('👩‍🚀');
    expect(invitationInitial('  ')).toBe('');
    expect(invitationInitial(null)).toBe('');
  });

  it('takes a letter with its accents in a browser that cannot tell joined characters', async () => {
    vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined });
    vi.resetModules();
    const older = await import('./invitationInitial');
    expect(older.invitationInitial(' ada')).toBe('A');
    expect(older.invitationInitial('m\u0302ary')).toBe('M\u0302');
    expect(older.invitationInitial('')).toBe('');
  });
});
