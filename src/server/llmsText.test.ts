import { describe, expect, it } from 'vitest';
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
  });
});
