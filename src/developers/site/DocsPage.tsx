import { Fragment, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import type { Site } from '../../lib/site';
import { Code } from '../Code';
import { Choice, ChoiceSwitch, When } from './Choice';
import { CopyButton } from './CopyButton';
import { DOCS_LEAD, docsMarkdown, WRITE_TO_PEEK, type DocsBlock, type DocsSection } from './docs';
import { DocsNav } from './DocsNav';
import { LANGUAGES, PAINT } from './samples';
import { ShopFrame } from './ShopFrame';
import { contactOf, type Contact } from './support';
import { WriteToPeek } from './WriteToPeek';
import './docs.css';

/** The docs' words: `code` and [links](address), as Markdown writes them. */
function Rich({ text, contact }: { text: string; contact: Contact }) {
  return text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, index): ReactNode => {
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    const [, words, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part) ?? [];
    if (!words || !href) return <Fragment key={index}>{part}</Fragment>;
    if (href === WRITE_TO_PEEK) return <WriteToPeek key={index} className="dev-link" contact={contact}>{words}</WriteToPeek>;
    return <a key={index} className="dev-link" href={href} {...(href.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{words}</a>;
  });
}

function Card({ card }: { card: Extract<DocsBlock, { kind: 'card' }> }) {
  const title = <h3 className={card.address ? 'dev-docs__address' : undefined}>{card.title}</h3>;
  if ('samples' in card) {
    return <div className="dev-card dev-docs__card">{LANGUAGES.map(({ value, label }) => <When key={value} is={value}>
      <div className="dev-card__head">{title}<CopyButton text={card.samples[value]} what={`the ${label} code for “${card.title}”`}><Icon name="copy" /></CopyButton></div>
      <Code language={PAINT[value]} label={`${card.title}, in ${label}`}>{card.samples[value]}</Code>
    </When>)}</div>;
  }
  return <div className="dev-card dev-docs__card">
    <div className="dev-card__head">{title}
      {card.copied && <CopyButton text={card.text} what={`the code for “${card.title}”`}><Icon name="copy" /></CopyButton>}
      {card.answer && <span className="dev-docs__answer" data-refused={card.answer.startsWith('4') || undefined}>{card.answer}</span>}
      {card.signed && <span className="dev-signed"><Icon name="lock" />Signed</span>}
    </div>
    <Code language={card.language ?? 'shell'} label={card.title}>{card.text}</Code>
  </div>;
}

function Block({ block, contact }: { block: DocsBlock; contact: Contact }) {
  if (block.kind === 'words') return <p><Rich text={block.text} contact={contact} /></p>;
  if (block.kind === 'way') return <a className="button button--primary dev-docs__way" href={block.href}>{block.text}</a>;
  if (block.kind === 'card') return <Card card={block} />;
  return <table className="dev-table">
    <thead><tr>{block.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
    <tbody>{block.rows.map(([name, text]) => <tr key={name}><th scope="row">{name}</th><td><Rich text={text} contact={contact} /></td></tr>)}</tbody>
  </table>;
}

/** The docs: words beside code, in a parcel's order, with one language chosen for every sample. */
export function DocsPage({ site, api, home, sections }: { site: Site; api: string; home: URL; sections: readonly DocsSection[] }) {
  const contact = contactOf(site);
  return <ShopFrame site={site} screen="developers/docs" docs>
    <Choice first="curl">
      <main id="content" className="dev-docs">
        <div className="dev-docs__head">
          <div><h1>How it works</h1><p>{DOCS_LEAD}</p></div>
          <ChoiceSwitch label="Language" options={LANGUAGES} />
        </div>
        <DocsNav sections={sections.map(({ id, title }) => ({ id, title }))} icon={<Icon name="chevron" />}>
          <div className="dev-docs__tools">
            <CopyButton className="dev-docs__tool" text={docsMarkdown(sections, { api, home, contact: new URL(contact.page, home).href })} label="Copy for an assistant"><Icon name="copy" /></CopyButton>
            <a className="dev-docs__tool" href={`${api}/openapi.json`} download="peek-openapi.json"><Icon name="download" />OpenAPI file</a>
          </div>
        </DocsNav>
        <div className="dev-docs__body">
          {sections.map(({ id, title, words, beside }) => <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <div className="dev-docs__words"><h2 id={`${id}-title`}>{title}</h2>{words.map((block, index) => <Block key={index} block={block} contact={contact} />)}</div>
            <div className="dev-docs__beside">{beside.map((block, index) => <Block key={index} block={block} contact={contact} />)}</div>
          </section>)}
        </div>
      </main>
    </Choice>
  </ShopFrame>;
}
