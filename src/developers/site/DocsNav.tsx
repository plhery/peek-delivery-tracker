'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import { SHOP_CARRIERS_PATH, SHOP_DOCS_PATH } from '../paths';

/** A section is the one being read once its top is this close to the window's. */
const READ_FROM = 120;

/**
 * The section being read: the last one whose title went past the top. At the foot of the page the short ones at the end
 * never get there, so it is the one the address names, or the last.
 */
function sectionRead(ids: readonly string[]): string | undefined {
  const tops = ids.flatMap((id) => { const top = document.getElementById(id)?.getBoundingClientRect().top; return top === undefined ? [] : [{ id, top }]; });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    const named = tops.find(({ id, top }) => `#${id}` === window.location.hash && top >= 0 && top < window.innerHeight);
    return (named ?? tops.at(-1))?.id;
  }
  return (tops.filter(({ top }) => top <= READ_FROM).at(-1) ?? tops[0])?.id;
}

/**
 * The docs' list of contents, which follows the reader down the page; on the carriers' page it leads back to them. On a
 * phone the docs' folds into one line, and the carriers' page has none. `icon` is that line's, and `children` stands under
 * the list.
 */
export function DocsNav({ sections, carriers = false, icon, children }: {
  sections: readonly { id: string; title: string }[]; carriers?: boolean; icon?: ReactNode; children?: ReactNode;
}) {
  const [read, setRead] = useState(carriers ? undefined : sections[0]?.id);
  const [open, setOpen] = useState(false);
  const menu = useId();
  useEffect(() => {
    if (carriers) return;
    const ids = sections.map(({ id }) => id);
    let frame = 0;
    const follow = () => { frame ||= requestAnimationFrame(() => { frame = 0; setRead(sectionRead(ids)); }); };
    follow();
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    window.addEventListener('hashchange', follow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
      window.removeEventListener('hashchange', follow);
    };
  }, [carriers, sections]);
  return <div className="dev-docs__side" data-open={open || undefined}>
    <div className="dev-docs__menu">
      {!carriers && <button type="button" className="dev-docs__open" aria-expanded={open} aria-controls={menu} onClick={() => setOpen(!open)}>On this page{icon}</button>}
      <div id={menu}>
        <nav aria-label="Docs">
          {sections.map(({ id, title }) => <a key={id} href={`${carriers ? SHOP_DOCS_PATH : ''}#${id}`} aria-current={id === read ? 'location' : undefined} onClick={() => setOpen(false)}>{title}</a>)}
          <hr />
          <a href={SHOP_CARRIERS_PATH} aria-current={carriers ? 'page' : undefined}>Carriers</a>
        </nav>
        {children}
      </div>
    </div>
  </div>;
}
