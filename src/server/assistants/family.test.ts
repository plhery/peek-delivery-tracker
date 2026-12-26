import { describe, expect, it } from 'vitest';
import { assistantFamily } from './family';

describe('the kind of assistant a grant counts under', () => {
  it('reads it from where the grant\'s sign-in returned to', () => {
    expect(assistantFamily('access', 'claude.ai')).toBe('claude');
    expect(assistantFamily('access', 'claude.com')).toBe('claude');
    expect(assistantFamily('access', 'chatgpt.com')).toBe('chatgpt');
    expect(assistantFamily('access', 'chat.openai.com')).toBe('chatgpt');
    expect(assistantFamily('access', 'oauth-redirect.googleusercontent.com')).toBe('google');
    expect(assistantFamily('access', 'chat.mistral.ai')).toBe('le_chat');
    expect(assistantFamily('access', 'agent.meta.ai')).toBe('muse');
    expect(assistantFamily('access', 'my.home-assistant.io')).toBe('home_assistant');
    expect(assistantFamily('access', 'localhost')).toBe('local');
  });

  it('names a personal token, an app\'s scheme and any other site no further', () => {
    expect(assistantFamily('personal', null)).toBe('personal');
    expect(assistantFamily('access', 'cursor://')).toBe('other');
    expect(assistantFamily('access', 'assistant.example.com')).toBe('other');
    expect(assistantFamily('access', 'notclaude.ai')).toBe('other');
    expect(assistantFamily('access', 'notmeta.ai')).toBe('other');
    expect(assistantFamily('access', null)).toBe('other');
  });
});
