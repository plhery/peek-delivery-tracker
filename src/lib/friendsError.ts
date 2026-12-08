import type { MessageKey } from '../i18n';

/** A friends action the server refused, with the message that says why. Its own module, so an invitation's page reads it without the passport. */
export class FriendsError extends Error {
  constructor(readonly key: MessageKey) { super(key); }
}
