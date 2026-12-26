/**
 * The kinds of assistant a grant is counted under, in metrics labels and in the parcels it adds
 * (`packages.added_by_assistant`): read from where its sign-in returned to, never naming the grant or the account.
 * `local` is an app on the user's computer, which signs in through a loopback address; `personal` a personal token.
 */
export const ASSISTANT_FAMILIES = ['claude', 'chatgpt', 'google', 'le_chat', 'muse', 'home_assistant', 'local', 'personal', 'other'] as const;
export type AssistantFamily = typeof ASSISTANT_FAMILIES[number];

const HOSTS: ReadonlyArray<readonly [RegExp, AssistantFamily]> = [
  [/(^|\.)(claude\.ai|claude\.com|anthropic\.com)$/, 'claude'],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, 'chatgpt'],
  [/(^|\.)(google\.com|googleusercontent\.com)$/, 'google'],
  [/(^|\.)mistral\.ai$/, 'le_chat'],
  [/(^|\.)(meta\.ai|muse\.ai)$/, 'muse'],
  [/(^|\.)home-assistant\.io$/, 'home_assistant'],
];

/** The kind of a token's assistant, from its grant's redirect host (`redirectHost`: a hostname, `localhost` or `scheme://`). */
export function assistantFamily(kind: 'access' | 'personal', redirectHost: string | null): AssistantFamily {
  if (kind === 'personal') return 'personal';
  if (redirectHost === 'localhost') return 'local';
  const host = redirectHost?.toLowerCase() ?? '';
  return HOSTS.find(([pattern]) => pattern.test(host))?.[1] ?? 'other';
}
