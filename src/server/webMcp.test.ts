import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { proxy } from '../../proxy';
import { stubPeekEnv } from '../test/peekEnv';
import { webMcpOriginTrialToken } from './webMcp';

const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv;
// Made up, in the shape Chrome's origin trials console gives: base64.
const TOKEN = `A${'b3JpZ2luLXRyaWFsLXRva2Vu'.repeat(20)}==`;

describe("WebMCP's origin trial", () => {
  beforeEach(stubPeekEnv);
  afterEach(() => { vi.unstubAllEnvs(); });

  it('is the configured token, trimmed, and nothing that is not one token', () => {
    expect(webMcpOriginTrialToken(env({ WEBMCP_ORIGIN_TRIAL_TOKEN: ` ${TOKEN}\n` }))).toBe(TOKEN);
    expect(webMcpOriginTrialToken(env({}))).toBeNull();
    expect(webMcpOriginTrialToken(env({ WEBMCP_ORIGIN_TRIAL_TOKEN: ' ' }))).toBeNull();
    expect(webMcpOriginTrialToken(env({ WEBMCP_ORIGIN_TRIAL_TOKEN: 'two words' }))).toBeNull();
    expect(webMcpOriginTrialToken(env({ WEBMCP_ORIGIN_TRIAL_TOKEN: 'a\r\nSet-Cookie: x=1' }))).toBeNull();
    expect(webMcpOriginTrialToken(env({ WEBMCP_ORIGIN_TRIAL_TOKEN: 'A'.repeat(4097) }))).toBeNull();
  });

  it("goes with each page while the site has a token, and with none until then", () => {
    const page = (path: string) => proxy(new NextRequest(`https://peek.example.test${path}`, { headers: { host: 'peek.example.test' } }));
    expect(page('/').headers.get('origin-trial')).toBeNull();
    vi.stubEnv('WEBMCP_ORIGIN_TRIAL_TOKEN', TOKEN);
    for (const path of ['/', '/p/23456789ABCD', '/de', '/demo']) expect(page(path).headers.get('origin-trial'), path).toBe(TOKEN);
  });
});
