import { useEffect, useLayoutEffect, useRef, type RefObject, type MouseEvent } from 'react';

/** Safari leaves clicked buttons unfocused; preserve the actual modal launcher. */
export function focusClickedButton(event: MouseEvent<HTMLElement>) {
  const target = event.target instanceof Element ? event.target.closest<HTMLElement>('button, summary') : null;
  if (!target || target.matches(':disabled')) return;
  // Enter in a field presses its form's button: the keyboard stays in the field. A phone's own keyboard goes, for the answer to be seen.
  if (event.detail === 0 && target instanceof HTMLButtonElement && target.type === 'submit' && target.form?.contains(document.activeElement)
    && !window.matchMedia?.('(pointer: coarse)').matches) return;
  target.focus({ preventScroll: true });
}

/**
 * After a button in a field's label filled the field, and goes with its offer: a keyboard that pressed it stays with the
 * field. A tap opens no keyboard.
 */
export function focusFilledField(event: MouseEvent<HTMLButtonElement>) {
  if (event.detail === 0) event.currentTarget.closest('label')?.querySelector('input')?.focus();
}

/**
 * Closes a page's ••• menu, a `<details data-menu>`. A keyboard that was in it goes to the menu's button, so that the
 * sheet a choice opens gives it back there.
 */
export function closeMenu(menu: HTMLDetailsElement | null) {
  if (!menu?.open) return;
  const inside = menu.contains(document.activeElement);
  menu.open = false;
  if (inside) menu.querySelector('summary')?.focus({ preventScroll: true });
}

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

type HiddenState = { inert: boolean; ariaHidden: string | null };
const modals: Array<{ element: HTMLElement; original: HiddenState }> = [];

function hiddenState(element: HTMLElement): HiddenState {
  return { inert: element.hasAttribute('inert'), ariaHidden: element.getAttribute('aria-hidden') };
}

function restore(element: HTMLElement, state: HiddenState) {
  element.toggleAttribute('inert', state.inert);
  if (state.ariaHidden === null) element.removeAttribute('aria-hidden');
  else element.setAttribute('aria-hidden', state.ariaHidden);
}

const isPage = (modal: HTMLElement) => modal.classList.contains('detail');

function updateModalStack() {
  // A sheet lies over any page, until a page opens on top of it, as a parcel's does from its notification: it waits
  // behind that page then (`data-behind`, AppFrame.css).
  const topPage = modals.map(({ element }) => isPage(element)).lastIndexOf(true);
  modals.forEach((entry, index) => {
    if (entry === modals.at(-1)) restore(entry.element, entry.original);
    else {
      entry.element.setAttribute('inert', '');
      entry.element.setAttribute('aria-hidden', 'true');
    }
    entry.element.closest('.sheet-backdrop')?.toggleAttribute('data-behind', index < topPage && !isPage(entry.element));
  });
}

/** Elements that hold nothing anyone reads or reaches. */
const UNSEEN = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TEMPLATE', 'NOSCRIPT']);
/** A region that announces changes, such as a toast, goes on announcing them while a modal is open. */
const LIVE = '[aria-live], [role="alert"], [role="status"], [role="log"]';

/**
 * What lies behind `modal`: at each level up to the body, the elements beside it and beside what holds it. It is found
 * from the modal, never by a screen's name, so that whatever screen is open behind it is shut off.
 */
function backgroundOf(modal: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  for (let node: HTMLElement = modal; node !== document.body && node.parentElement; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || !(sibling instanceof HTMLElement) || UNSEEN.has(sibling.tagName) || sibling.matches(LIVE)) continue;
      found.push(sibling);
    }
  }
  return found;
}

function focusableElements(modal: HTMLElement): HTMLElement[] {
  return Array.from(modal.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((element) => {
    if (element.tabIndex < 0 || element.matches(':disabled')) return false;
    for (let ancestor: HTMLElement | null = element; ancestor; ancestor = ancestor.parentElement) {
      const style = getComputedStyle(ancestor);
      if (ancestor.hidden || ancestor.hasAttribute('inert')
        || style.display === 'none' || style.visibility === 'hidden') return false;
      if (ancestor instanceof HTMLDetailsElement && !ancestor.open) {
        const summary = ancestor.querySelector(':scope > summary');
        if (!summary?.contains(element)) return false;
      }
    }
    return true;
  });
}

/** As long as a double click may take. */
const SECOND_PRESS_MS = 500;

/**
 * The second press of a double click on what opened a sheet falls on the sheet's backdrop, and closes nothing: one the
 * browser counts as a second, or one where `opener` stands. Returns what ends it.
 */
function leaveSecondPress(modal: HTMLElement, opener: HTMLElement | null): () => void {
  const backdrop = modal.closest<HTMLElement>('.sheet-backdrop');
  const opened = performance.now();
  const leave = (event: globalThis.MouseEvent) => {
    if (event.target !== backdrop || event.timeStamp - opened > SECOND_PRESS_MS) return;
    const place = opener?.getBoundingClientRect();
    if (event.detail > 1 || (place && event.clientX >= place.left && event.clientX <= place.right
      && event.clientY >= place.top && event.clientY <= place.bottom)) event.stopPropagation();
  };
  backdrop?.addEventListener('mousedown', leave);
  backdrop?.addEventListener('click', leave);
  return () => {
    backdrop?.removeEventListener('mousedown', leave);
    backdrop?.removeEventListener('click', leave);
  };
}

let unlockBackground: (() => void) | null = null;

/** Shared modal behavior for portal-rendered dialogs. */
export function useModalDialog<T extends HTMLElement>(
  open: boolean,
  onClose: () => void,
  initialFocus?: RefObject<HTMLElement | null>,
  /**
   * What takes the focus back when the control that opened the dialog is gone by the time it closes, or when nothing on
   * the page opened it: that control's place in the page as it is then.
   */
  openerNow?: () => HTMLElement | null,
): RefObject<T | null> {
  const dialog = useRef<T>(null);
  const closeRef = useRef(onClose);
  const openerNowRef = useRef(openerNow);

  useEffect(() => {
    closeRef.current = onClose;
    openerNowRef.current = openerNow;
  }, [onClose, openerNow]);

  useEffect(() => {
    if (!open || !dialog.current) return;

    const modal = dialog.current;
    // Nothing on the page opened it when nothing has the focus, such as a parcel's page by its address.
    const returnFocus = document.activeElement instanceof HTMLElement && document.activeElement !== document.body
      ? document.activeElement
      : null;
    // Where that control sat, in case the sheet takes it away (an estimate that ends, a switch turned off inside).
    const returnPlaces: HTMLElement[] = [];
    for (let place = returnFocus?.parentElement; place && place !== document.body; place = place.parentElement) {
      returnPlaces.push(place);
    }
    const entry = { element: modal, original: hiddenState(modal) };
    modals.push(entry);
    // A sheet may still be on its way in from below the screen; nothing scrolls to meet it.
    (initialFocus?.current ?? modal).focus({ preventScroll: true });
    if (modals.length === 1) {
      const previousOverflow = document.body.style.overflow;
      const background = backgroundOf(modal).map((element) => ({ element, original: hiddenState(element) }));
      for (const { element } of background) {
        element.setAttribute('inert', '');
        element.setAttribute('aria-hidden', 'true');
      }
      document.body.style.overflow = 'hidden';
      unlockBackground = () => {
        document.body.style.overflow = previousOverflow;
        for (const { element, original } of background) restore(element, original);
      };
    }
    updateModalStack();

    const activeModal = () => modal.querySelector<HTMLDialogElement>('dialog[open]') ?? modal;

    const onKeyDown = (event: KeyboardEvent) => {
      if (modals.at(-1) !== entry) return;
      const active = activeModal();
      // Native modal dialogs already own focus and Escape. The fallback is
      // needed only in environments without showModal (including JSDOM).
      if (active instanceof HTMLDialogElement && typeof active.showModal === 'function') return;
      // Let Passport bubbles consume Escape before dismissing their parent sheet.
      if (typeof HTMLElement.prototype.showPopover === 'function' && modal.querySelector(':popover-open')) return;
      // A field that cancels its own edit on Escape keeps the key: what lies around it stays open.
      if (event.key === 'Escape' && event.target instanceof Element && event.target.closest('[data-escape="own"]')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        // An open ••• menu closes alone.
        const menu = active.querySelector<HTMLDetailsElement>('details[data-menu][open]');
        if (menu) {
          closeMenu(menu);
          return;
        }
        if (active instanceof HTMLDialogElement) active.dispatchEvent(new Event('cancel', { cancelable: true }));
        else closeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = focusableElements(active);
      event.preventDefault();
      if (focusable.length === 0) {
        active.focus();
        return;
      }
      const index = focusable.indexOf(document.activeElement as HTMLElement);
      const next = index < 0 ? (event.shiftKey ? focusable.length - 1 : 0)
        : (index + (event.shiftKey ? -1 : 1) + focusable.length) % focusable.length;
      focusable[next].focus();
    };

    const onFocus = (event: FocusEvent) => {
      if (modals.at(-1) !== entry || modal.contains(event.target as Node)) return;
      const active = activeModal();
      (focusableElements(active)[0] ?? active).focus();
    };
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('focusin', onFocus);
    const pressesLeft = leaveSecondPress(modal, returnFocus);
    return () => {
      pressesLeft();
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('focusin', onFocus);
      const wasTopmost = modals.at(-1) === entry;
      modals.splice(modals.indexOf(entry), 1);
      restore(modal, entry.original);
      updateModalStack();
      if (modals.length === 0) {
        unlockBackground?.();
        unlockBackground = null;
      }
      if (wasTopmost) {
        const opener = returnFocus?.isConnected ? returnFocus : openerNowRef.current?.() ?? null;
        if (opener && !opener.closest('[inert]')) opener.focus({ preventScroll: true });
        // Gone, or no longer to be focused, such as a card now in the closed archive: what stands nearest to it is.
        if (!opener || opener.closest('[inert]') || document.activeElement === document.body) {
          for (const place of returnPlaces) {
            if (!place.isConnected || place.closest('[inert]')) continue;
            const near = focusableElements(place)[0];
            if (near) {
              near.focus({ preventScroll: true });
              break;
            }
          }
        }
        if (document.activeElement === document.body && modals.length > 0) {
          const parent = modals.at(-1)!.element;
          (focusableElements(parent)[0] ?? parent).focus();
        }
      }
    };
  }, [open, initialFocus]);

  return dialog;
}

/** A question in a native `<dialog>`, open for as long as it is drawn, with the keyboard on `first`. */
export function useQuestionDialog(first: RefObject<HTMLElement | null>): RefObject<HTMLDialogElement | null> {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (typeof element.showModal === 'function') element.showModal();
    else element.setAttribute('open', '');
    // Only an open dialog's buttons take focus, so autoFocus would come too early.
    first.current?.focus();
    // Closed before React takes it off the page, which a layout effect is: a dialog closed later, or only removed, does
    // not give the keyboard back to the button that asked.
    return () => { if (typeof element.close === 'function' && element.open) element.close(); };
  }, [first]);
  return dialog;
}

/** Keep focus trapped until the panel has finished its short dismissal. */
export function useSheetDialog<T extends HTMLElement>(
  open: boolean,
  onClose: () => void,
  initialFocus?: RefObject<HTMLElement | null>,
  dismissDisabled = false,
  openerNow?: () => HTMLElement | null,
): readonly [RefObject<T | null>, () => void] {
  const finish = useRef(onClose);
  const closing = useRef(false);
  const alive = useRef(true);
  useEffect(() => { finish.current = onClose; }, [onClose]);
  useEffect(() => {
    alive.current = true;
    closing.current = false;
    return () => { alive.current = false; };
  }, [open]);
  const dialog = useModalDialog<T>(open, dismiss, initialFocus, openerNow);
  function dismiss() {
    if (dismissDisabled || closing.current) return;
    const element = dialog.current;
    if (!element?.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      finish.current();
      return;
    }
    closing.current = true;
    const visible = getComputedStyle(element);
    // A sheet that rose from the bottom edge leaves the same way; a centred one fades back.
    const rose = visible.animationName.includes('sheet-rise');
    const duration = rose ? 260 : 160;
    if (rose) element.setAttribute('data-leaving', '');
    const animation = element.animate(rose ? [
      { transform: visible.transform },
      { transform: 'translateY(100%)' },
    ] : [
      { opacity: visible.opacity, transform: visible.transform },
      { opacity: 0, transform: 'translateY(28px)' },
    ], { duration, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    element.closest('.sheet-backdrop')?.animate([
      { backgroundColor: 'rgba(15,22,15,.28)' },
      { backgroundColor: 'rgba(15,22,15,0)' },
    ], { duration, fill: 'forwards' });
    void animation.finished.catch(() => undefined).then(() => {
      if (alive.current) finish.current();
    });
  }
  return [dialog, dismiss] as const;
}
