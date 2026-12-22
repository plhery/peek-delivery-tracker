/**
 * What a notification is about, carried in its payload so that a tap on it is counted by kind (`notification-open`,
 * [ANALYTICS.md](../../docs/ANALYTICS.md)): a parcel's news to its account, a parcel link's alert, a parcel added from
 * an email or by an assistant, the reminder of a parcel's last day to collect, to its account or a link's alert, and a
 * friend's. A browser's notification has it as `data.kind`, a phone's as `push_kind`.
 * The test notification has none, and its tap is not counted.
 */
export const PUSH_KINDS = ['delivery', 'link', 'email-added', 'assistant-added', 'pickup-reminder', 'friend'] as const;
export type PushKind = typeof PUSH_KINDS[number];

/** The kind a notification opened says it was, or nothing for one that names no kind this app knows. */
export function pushKind(value: unknown): PushKind | undefined {
  return (PUSH_KINDS as readonly unknown[]).includes(value) ? value as PushKind : undefined;
}
