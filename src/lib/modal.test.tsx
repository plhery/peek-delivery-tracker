import { fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useModalDialog, useQuestionDialog, useSheetDialog } from './modal';

function Sheet() {
  const dialog = useModalDialog<HTMLDivElement>(true, vi.fn());
  return createPortal(<div className="sheet-backdrop">
    <div ref={dialog} role="dialog" aria-label="A sheet" tabIndex={-1}><button type="button">Done</button></div>
  </div>, document.body);
}

function Screen({ open }: { open: boolean }) {
  return <>
    <div className="any-screen"><button type="button">Behind</button></div>
    {open && <Sheet />}
  </>;
}

describe('useModalDialog', () => {
  it('shuts off whatever screen lies behind it, whatever it is called, and gives each part back as it was', () => {
    const view = render(<Screen open={false} />);
    // Something beside the screen that was hidden from screen readers already, such as a picture.
    const outside = document.createElement('aside');
    outside.setAttribute('aria-hidden', 'true');
    document.body.append(outside);
    view.rerender(<Screen open />);
    expect(screen.getByRole('dialog', { name: 'A sheet' })).toHaveFocus();
    // The sheet sits beside the screen's own root, so the root is shut off, and so is anything else beside it.
    expect(view.container).toHaveAttribute('inert');
    expect(view.container).toHaveAttribute('aria-hidden', 'true');
    expect(outside).toHaveAttribute('inert');
    expect(document.querySelector('.sheet-backdrop')).not.toHaveAttribute('inert');
    view.rerender(<Screen open={false} />);
    expect(view.container).not.toHaveAttribute('inert');
    expect(view.container).not.toHaveAttribute('aria-hidden');
    expect(outside).not.toHaveAttribute('inert');
    expect(outside).toHaveAttribute('aria-hidden', 'true');
    outside.remove();
  });

  it('shuts off what lies beside it at every level, and leaves a region that announces changes announcing', () => {
    function Inline() {
      const dialog = useModalDialog<HTMLDivElement>(true, vi.fn());
      return <main>
        <section className="beside"><button type="button">Behind</button></section>
        <div className="toast" role="status">Saved</div>
        <div ref={dialog} role="dialog" aria-label="A sheet" tabIndex={-1}><button type="button">Done</button></div>
      </main>;
    }
    const view = render(<><header className="top" /><Inline /></>);
    expect(document.querySelector('.beside')).toHaveAttribute('inert');
    expect(document.querySelector('.top')).toHaveAttribute('inert');
    expect(screen.getByRole('status')).not.toHaveAttribute('inert');
    expect(screen.getByRole('status')).not.toHaveAttribute('aria-hidden');
    expect(document.querySelector('main')).not.toHaveAttribute('inert');
    view.unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('gives focus back near the control that opened it when the sheet took that control away', () => {
    function Gone({ onClose }: { onClose: () => void }) {
      const dialog = useModalDialog<HTMLDivElement>(true, onClose);
      return createPortal(<div ref={dialog} role="dialog" aria-label="A sheet" tabIndex={-1}>
        <button type="button" onClick={onClose}>Done</button>
      </div>, document.body);
    }
    function Card() {
      const [open, setOpen] = useState(false);
      const [shown, setShown] = useState(true);
      return <section>
        <button type="button">Back</button>
        <div>{shown && <button type="button" onClick={() => setOpen(true)}>About</button>}</div>
        {open && <Gone onClose={() => { setShown(false); setOpen(false); }} />}
      </section>;
    }
    render(<Card />);
    const about = screen.getByRole('button', { name: 'About' });
    about.focus();
    fireEvent.click(about);
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('button', { name: 'About' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Back' })).toHaveFocus();
  });
});

describe('useQuestionDialog', () => {
  const native = HTMLDialogElement.prototype;
  const { showModal, close } = native;
  afterEach(() => { Object.assign(native, { showModal, close }); });

  it('closes while it is still on the page, where a browser gives the keyboard back to the button that asked', () => {
    // As browsers do, and jsdom doesn't: closing gives the focus back, unless the dialog has left the page.
    let before: Element | null = null;
    native.showModal = function showNative() { before = document.activeElement; this.setAttribute('open', ''); };
    native.close = function closeNative() { this.removeAttribute('open'); if (this.isConnected) (before as HTMLElement).focus(); };
    function Question({ onCancel }: { onCancel: () => void }) {
      const cancel = useRef<HTMLButtonElement>(null);
      return <dialog ref={useQuestionDialog(cancel)}><button type="button" ref={cancel} onClick={onCancel}>Cancel</button></dialog>;
    }
    function Page() {
      const [asking, setAsking] = useState(false);
      return <main>
        <button type="button">Back</button>
        <button type="button" onClick={() => setAsking(true)}>Forget it now</button>
        {asking && <Question onCancel={() => setAsking(false)} />}
      </main>;
    }
    render(<Page />);
    const forget = screen.getByRole('button', { name: 'Forget it now' });
    forget.focus();
    fireEvent.click(forget);
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(document.querySelector('dialog')).toBeNull();
    expect(forget).toHaveFocus();
  });
});

describe('useSheetDialog', () => {
  function Opener() {
    const [open, setOpen] = useState(false);
    return <><button type="button" onClick={() => setOpen(true)}>Settings</button>{open && <Settings onClose={() => setOpen(false)} />}</>;
  }
  function Settings({ onClose }: { onClose: () => void }) {
    const [dialog, dismiss] = useSheetDialog<HTMLDivElement>(true, onClose);
    return createPortal(<div className="sheet-backdrop" data-testid="backdrop" onClick={dismiss}>
      <div ref={dialog} role="dialog" aria-label="Settings" tabIndex={-1} onClick={(event) => event.stopPropagation()}>
        <button type="button" onClick={dismiss}>Done</button>
      </div>
    </div>, document.body);
  }

  it('stays when the second press of a double click falls on its backdrop, and closes on any other', () => {
    let now = 1_000;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
    const place = vi.spyOn(HTMLButtonElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(300, 10, 40, 40));
    const press = (after: number, clientX: number, detail = 1) => {
      now += after;
      const click = new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY: 20, detail });
      Object.defineProperty(click, 'timeStamp', { value: now });
      fireEvent(screen.getByTestId('backdrop'), click);
      return screen.queryByRole('dialog', { name: 'Settings' }) !== null;
    };
    const open = () => {
      const button = screen.getByRole('button', { name: 'Settings' });
      button.focus();
      fireEvent.click(button);
    };
    render(<Opener />);
    open();
    // Where the button stands, or counted as a second press by the browser.
    expect(press(200, 320)).toBe(true);
    expect(press(100, 20, 2)).toBe(true);
    // Later, the same place closes it.
    expect(press(400, 320)).toBe(false);
    // Beside it, at once.
    open();
    expect(press(50, 20)).toBe(false);
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    clock.mockRestore();
    place.mockRestore();
  });
});
