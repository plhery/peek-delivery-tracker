import { describe, expect, it } from 'vitest';
import { PEEK_ENV } from '../test/peekSettings';
import { llmsText } from './llmsText';

const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv;

describe('llms.txt', () => {
  it('names the site, and points assistants to their page and the MCP server where they can connect', () => {
    const text = llmsText(new URL('https://colis.example'), env({ SITE_NAME: 'Colis', CANONICAL_ORIGIN: 'https://colis.example' }));
    expect(text.startsWith('# Colis\n')).toBe(true);
    expect(text).toContain('automated browsers usually fail');
    expect(text).toContain('link to https://colis.example/track#<number>, the number percent-encoded');
    expect(text).toContain('(https://colis.example/assistants)');
    expect(text).toContain('MCP server: https://colis.example/mcp');
  });

  it('says nothing of assistants where none can connect', () => {
    const text = llmsText(new URL('https://colis.example'), env({}));
    expect(text.startsWith('# Parcel Tracker\n')).toBe(true);
    expect(text).not.toMatch(/assistant|MCP/i);
    expect(text).not.toContain('## Pages');
  });

  it('lists the guides, the carrier pages and the apps the site has', () => {
    const text = llmsText(new URL('https://peek.example.test'), env({ ...PEEK_ENV, ANDROID_TEST_GROUP: '' }));
    expect(text).toContain('(https://peek.example.test/guides)');
    expect(text).toContain('(https://peek.example.test/carriers)');
    expect(text).toContain('(https://apps.apple.com/app/id6823615370)');
    expect(text).toContain('(https://play.google.com/store/apps/details?id=com.plhery.peekdeliverytracker), also [on F-Droid](https://f-droid.org/packages/com.plhery.peekdeliverytracker/)');
    expect(text).toContain('(https://apps.microsoft.com/detail/9MWQCVHZZBLQ)');
    // Not while Google Play's test is closed.
    expect(llmsText(new URL('https://peek.example.test'), env(PEEK_ENV))).not.toContain('Android app');
  });
});
