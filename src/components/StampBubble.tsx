import { useEffect, useId, useState, type ReactNode } from 'react';
import { placeBubble } from '../lib/bubble';

/**
 * A stamp on a friend's page: a tap opens what it stands for, in a bubble that grows out of it, as on the reader's own
 * Passport. A scroll, a resize, Escape or a tap elsewhere closes it.
 */
export function StampBubble({ title, explanation, progress, className, children }: { title: string; explanation: string; progress?: string | null; className: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const bubble = document.getElementById(id);
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && bubble?.contains(event.target)) return;
      if (bubble?.matches(':popover-open')) bubble.hidePopover();
    };
    window.addEventListener('resize', dismiss);
    window.addEventListener('scroll', dismiss, true);
    return () => {
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('scroll', dismiss, true);
    };
  }, [id, open]);
  return <>
    <button type="button" className={`stamp-card ${className}`} aria-label={[title, progress].filter(Boolean).join(', ')} popoverTarget={id} aria-haspopup="dialog" aria-expanded={open} aria-controls={id}>{children}</button>
    <div id={id} className="passport-bubble" popover="auto" role="dialog" tabIndex={-1} aria-labelledby={`${id}-title`} onToggle={(event) => {
      const bubble = event.currentTarget;
      const shown = bubble.matches(':popover-open');
      setOpen(shown);
      if (!shown) { delete bubble.dataset.positioned; return; }
      const anchor = document.querySelector(`[popovertarget="${CSS.escape(id)}"]`);
      if (!anchor) return;
      placeBubble(bubble, anchor.getBoundingClientRect());
      bubble.dataset.positioned = 'true';
      bubble.focus({ preventScroll: true });
    }}><h3 id={`${id}-title`}>{title}</h3><p>{explanation}{progress && `\n${progress}`}</p></div>
  </>;
}
