import { useSyncExternalStore, type ComponentProps, type ReactNode } from 'react';
import { ToastMark } from '../../components/ToastMark';
import { ToastRegion } from '../../components/ToastRegion';
import { useI18n, type MessageKey } from '../../i18n';

type ToastKind = ComponentProps<typeof ToastMark>['kind'];

/** A short word at the edge of the screen, in a `ToastRegion`: read out, never focused. */
export function Toast({ mark, kind = 'success', children, action, place = 'bottom', tone = false }: {
  mark?: ReactNode;
  /** The standard mark, when the toast has no mark of its own. */
  kind?: ToastKind;
  children: ReactNode;
  action?: ReactNode;
  place?: 'top' | 'bottom';
  /** The mark takes the parcel's own colours. */
  tone?: boolean;
}) {
  return <div className={`peekp-toast peekp-toast--${place}`}>
    {mark !== undefined ? <span className={`peekp-toast__mark${tone ? ' peekp-toast__mark--tone' : ''}`} aria-hidden="true">{mark}</span> : <ToastMark kind={kind} />}
    <span className="peekp-toast__text">{children}</span>
    {action}
  </div>;
}

interface Notice { id: number; text: MessageKey; values?: Record<string, string | number>; kind?: ToastKind }

const NOTICE_MS = 4_000;
const listeners = new Set<() => void>();
let notice: Notice | null = null;
let serial = 0;
let ending: ReturnType<typeof setTimeout> | undefined;

function endSoon() {
  clearTimeout(ending);
  ending = setTimeout(() => show(null), NOTICE_MS);
}

function show(next: Notice | null) {
  notice = next;
  // A notice lasts its few seconds whether a screen shows it or not: it never turns up later, out of its moment. In a
  // window out of sight they begin once the reader is back at it.
  clearTimeout(ending);
  if (next && document.hidden) document.addEventListener('visibilitychange', endSoon, { once: true });
  else if (next) endSoon();
  for (const listener of [...listeners]) listener();
}

/** Says something that outlives the screen it happened on: a parcel forgotten, then the front door. */
export function announceNotice(text: MessageKey, values?: Notice['values'], kind?: Notice['kind']): void {
  show({ id: ++serial, text, values, kind });
}

/** Takes a notice back that is no longer true, so a window out of sight doesn't greet the reader with it. */
export function withdrawNotice(text: MessageKey): void {
  if (notice?.text === text) show(null);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Shows the notice wherever the visitor is now, for a few seconds. */
export function NoticeToast({ place }: { place?: 'top' | 'bottom' }) {
  const { t } = useI18n();
  const current = useSyncExternalStore(subscribe, () => notice, () => null);
  return <ToastRegion>{current && <Toast key={current.id} kind={current.kind} place={place}>{t(current.text, current.values)}</Toast>}</ToastRegion>;
}
