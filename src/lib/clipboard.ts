import { trackAction, type PasteReason } from './analytics';

/**
 * What the reader copied, for a Paste button, or why there is nothing to paste: the browser kept the clipboard
 * (`blocked`: refused once, a prompt dismissed, or a browser that never gives it), or it holds no text. Counts the paste.
 */
export async function pasteClipboard(): Promise<{ text: string } | { failure: PasteReason }> {
  let text = '';
  let failure: PasteReason | null = null;
  try {
    text = await navigator.clipboard.readText();
    if (!text.trim()) failure = 'empty';
  } catch {
    failure = 'blocked';
  }
  if (failure) trackAction('parcel-paste', 'error', undefined, failure);
  else trackAction('parcel-paste', 'success');
  return failure ? { failure } : { text };
}

/** What the reader can do after a paste that failed: a browser that kept the clipboard still pastes into the field itself. */
export function pasteAdvice(failure: PasteReason) {
  if (failure === 'empty') return 'door.paste.empty';
  return window.matchMedia?.('(pointer: coarse)').matches ? 'door.paste.blocked.touch' : 'door.paste.blocked.keys';
}
