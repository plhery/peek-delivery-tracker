import type { ReactNode } from 'react';

/** An email address in a page's text. Its letters hold nothing HTML would read as markup. */
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;

/**
 * Text with each email address in it between `email_off` comments, which Cloudflare's email obfuscation
 * leaves alone: it would make the address a link to /cdn-cgi/l/email-protection, which answers crawlers
 * with a 404. The address stays text, as the page writes it.
 */
export function withEmails(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let from = 0;
  for (const { 0: email, index } of text.matchAll(EMAIL)) {
    if (index > from) parts.push(text.slice(from, index));
    parts.push(<span key={index} dangerouslySetInnerHTML={{ __html: `<!--email_off-->${email}<!--/email_off-->` }} />);
    from = index + email.length;
  }
  if (from === 0) return text;
  if (from < text.length) parts.push(text.slice(from));
  return parts;
}
