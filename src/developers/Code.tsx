import type { ReactNode } from 'react';
import './shared.css';

export type CodeLanguage = 'json' | 'shell' | 'js' | 'php' | 'python';

const WORDS: Record<Exclude<CodeLanguage, 'json'>, string> = {
  shell: 'curl|export', js: 'const|await|async|import|from|export|function|new|return|if',
  php: 'use|new|function|return|if|echo|const', python: 'import|from|def|return|if|as|with|const',
};

const JSON_PARTS = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(?:true|false|null)\b|-?\b\d[\d.]*\b/g;

/** One line of code in Peek's few inks: text, names and words of the language, and comments. */
function painted(line: string, language: CodeLanguage): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = language === 'json' ? JSON_PARTS
    : new RegExp(`(^\\s*(?:#|//).*|\\s(?:#|//)\\s.*$)|('(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*")|(?<![\\w$.-])(?:${WORDS[language]})(?![\\w-])`, 'g');
  let end = 0;
  for (const found of line.matchAll(pattern)) {
    if (found.index > end) parts.push(line.slice(end, found.index));
    end = found.index + found[0].length;
    const kind = language === 'json' ? (found[2] ? 'name' : found[1] ? 'text' : 'word') : found[1] ? 'name' : found[2] ? 'text' : 'word';
    parts.push(<span key={found.index} className={`code__${kind}`}>{found[0]}</span>);
  }
  parts.push(line.slice(end));
  return parts;
}

/**
 * Code in a page on the tracking API. `marked` names the lines, from 0, that the page speaks of: those side by side share
 * one ground. A long line scrolls inside, which the keyboard reaches.
 */
export function Code({ children, language, marked = [], label, wrap = false }: {
  children: string; language: CodeLanguage; marked?: readonly number[]; label: string; wrap?: boolean;
}) {
  const lines = children.replace(/\n$/, '').split('\n');
  const rows: ReactNode[] = [];
  for (let at = 0; at < lines.length; at += 1) {
    const from = at;
    const isMarked = marked.includes(at);
    while (isMarked && marked.includes(at + 1) && at + 1 < lines.length) at += 1;
    const text = lines.slice(from, at + 1).flatMap((line, index) => [...(index ? ['\n'] : []), <span key={from + index}>{painted(line, language)}</span>]);
    rows.push(isMarked ? <mark key={`m${from}`} className="code__marked">{text}</mark> : text, at + 1 < lines.length ? '\n' : '');
  }
  return <pre className={`code${wrap ? ' code--wrap' : ''}`} tabIndex={0} role="region" aria-label={label}><code>{rows}</code></pre>;
}
