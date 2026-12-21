import { useEffect, useRef, type RefObject } from 'react';

/** For a button whose form takes its place while `editing`: once the form closes, the keyboard is back on the button. */
export function useFocusBack<T extends HTMLElement>(editing: boolean): RefObject<T | null> {
  const button = useRef<T>(null);
  const edited = useRef(false);
  useEffect(() => {
    if (editing) edited.current = true;
    else if (edited.current) button.current?.focus({ preventScroll: true });
  }, [editing]);
  return button;
}
