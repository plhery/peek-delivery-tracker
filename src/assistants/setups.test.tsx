import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ASSISTANT_SETUPS, assistantSetups, DIRECTORY_SERVER, selfHosted, type SetupLine, type SetupLines, SetupText } from './setups';

const locales = path.resolve(import.meta.dirname, '../../shared/locales');
const catalogs = Object.fromEntries(readdirSync(locales).filter((file) => file.endsWith('.json'))
  .map((file) => [file.replace(/\.json$/, ''), JSON.parse(readFileSync(path.join(locales, file), 'utf8')) as Record<string, string>]));

const setupLines = ({ lead, who, steps, fallback }: SetupLines): SetupLine[] => [lead, who, ...steps, ...(fallback ? [fallback] : [])];
// Peek's own setups, and what a self-hosted server shows instead.
const elsewhere = ASSISTANT_SETUPS.flatMap(({ elsewhere }) => (elsewhere ? [elsewhere] : []));
const lines = [...ASSISTANT_SETUPS, ...elsewhere].flatMap(setupLines);
const SELF_HOSTED = 'https://peek.example.test/mcp';
/** Whether a line leads to Peek's listing in an assistant's directory, which connects to peektracker.com. */
const connectsToPeek = (line: SetupLine) => Object.values(line[1] ?? {}).some((label) => typeof label === 'object' && 'href' in label
  && /^https:\/\/(?:claude\.ai\/directory|chatgpt\.com\/plugins)\//.test(label.href));

describe('the assistants’ setups (shared/assistant-setups.json)', () => {
  it('name a copy key every language has, with a label for each of its {{…}}', () => {
    for (const [key, labels = {}] of lines) {
      for (const [language, catalog] of Object.entries(catalogs)) {
        const text = catalog[key];
        expect(text, `${language}: ${key}`).toBeTypeOf('string');
        const names = [...new Set([...text!.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]))].sort();
        expect(names, `${language}: ${key}`).toEqual(Object.keys(labels).sort());
      }
    }
  });

  it('give each assistant one thing to do, under its name', () => {
    for (const { name, lead } of [...ASSISTANT_SETUPS, ...assistantSetups(SELF_HOSTED)]) expect(lead?.[0], name).toMatch(/\.lead$/);
  });

  it('are Peek’s own on Peek’s server', () => {
    expect(selfHosted(DIRECTORY_SERVER)).toBe(false);
    expect(assistantSetups(DIRECTORY_SERVER)).toEqual(ASSISTANT_SETUPS);
  });

  it('on a self-hosted server, lead to no listing, which connects to peektracker.com, and point Home Assistant at the server', () => {
    expect(selfHosted(SELF_HOSTED)).toBe(true);
    // Each setup that goes through a listing or Home Assistant's integration says what to do instead.
    for (const setup of ASSISTANT_SETUPS) {
      const throughPeek = setupLines(setup).some(connectsToPeek) || setup.name === 'Home Assistant';
      expect(Boolean(setup.elsewhere), setup.name).toBe(throughPeek);
    }
    const setups = assistantSetups(SELF_HOSTED);
    expect(setups.map(({ name }) => name)).toEqual(ASSISTANT_SETUPS.map(({ name }) => name));
    expect(setups.flatMap(setupLines).filter(connectsToPeek)).toEqual([]);
    const [config, labels] = setups.find(({ name }) => name === 'Home Assistant')!.steps[0]!;
    expect(config).toBe('assistants.setup.homeAssistant.server.config');
    const html = renderToStaticMarkup(<SetupText text="Add {{config}}." labels={labels} address={SELF_HOSTED} />);
    expect(html).toBe('Add <code class="assistants__command" translate="no">peek: {url: &quot;https://peek.example.test&quot;}</code>.');
    // ChatGPT says it can't connect: no steps to follow.
    expect(setups.find(({ name }) => name === 'ChatGPT')!.steps).toEqual([]);
  });

  it('give each label a name, a page or a command', () => {
    for (const [, labels = {}] of lines) {
      for (const label of Object.values(labels)) {
        if (typeof label === 'string') expect(label.trim()).not.toBe('');
        else if ('href' in label) expect(new URL(label.href).protocol).toBe('https:');
        else expect(label.command).toMatch(/^\S/);
      }
    }
  });
});
