import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AddParcelSheet } from './AddParcelSheet';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function renderSheet() {
  render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} />);
  return screen.getByRole('textbox', { name: /^Tracking number or link/ });
}

const notFound = /couldn’t find a tracking number/i;
const pickup = 'That looks like a pickup code';

describe('Add parcel feedback while typing', () => {
  it('waits for a pause before saying that typed text has no tracking number', () => {
    const tracking = renderSheet();

    fireEvent.change(tracking, { target: { value: 'LP' } });
    expect(screen.queryByText(notFound)).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(800));
    expect(screen.getByText(notFound)).toBeInTheDocument();

    fireEvent.change(tracking, { target: { value: 'LP-' } });
    expect(screen.getByText(notFound)).toBeInTheDocument();

    fireEvent.change(tracking, { target: { value: 'LP12' } });
    expect(screen.queryByText(notFound)).not.toBeInTheDocument();
  });

  it('says so in a line that stood there, empty, since the sheet opened', () => {
    const tracking = renderSheet();
    const notices = document.querySelector('.add-parcel-notices')!;
    expect(notices).toHaveAttribute('role', 'status');
    expect(notices).toBeEmptyDOMElement();
    fireEvent.paste(tracking);
    fireEvent.change(tracking, { target: { value: 'Thanks for your order!' } });
    expect(notices).toBeInTheDocument();
    expect(notices).toHaveTextContent(notFound);
  });

  it('keeps phone digits with the parcel they were entered for', () => {
    const tracking = renderSheet();
    fireEvent.change(tracking, { target: { value: 'JMX674829503162' } });
    const phone = screen.getByLabelText(/phone/i);
    fireEvent.change(phone, { target: { value: '0123' } });
    fireEvent.change(tracking, { target: { value: 'JMX674829503163' } });
    expect(screen.getByLabelText(/phone/i)).toHaveValue('');
  });

  it('answers a paste at once', () => {
    const tracking = renderSheet();

    fireEvent.paste(tracking);
    fireEvent.change(tracking, { target: { value: 'Thanks for your order!' } });

    expect(screen.getByText(notFound)).toBeInTheDocument();
  });

  it('leaves an unrecognized number to automatic detection, with the picker one tap away', () => {
    const tracking = renderSheet();

    fireEvent.change(tracking, { target: { value: 'ZZ1234' } });
    const line = screen.getByRole('button', { name: /^Detect automatically/ });
    expect(screen.queryByRole('dialog', { name: 'Carrier' })).not.toBeInTheDocument();

    fireEvent.click(line);
    expect(screen.getByRole('dialog', { name: 'Carrier' })).toBeInTheDocument();
  });

  it('adds an ID of letters alone that no carrier recognises, saying so once typing pauses', async () => {
    const onAdd = vi.fn().mockResolvedValue({ id: 'parcel' });
    render(<AddParcelSheet onAdd={onAdd} onClose={vi.fn()} />);
    const tracking = screen.getByRole('textbox', { name: /^Tracking number or link/ });
    const add = screen.getByRole('button', { name: 'Add parcel' });
    const unrecognized = /doesn’t recognize this number/;

    fireEvent.change(tracking, { target: { value: 'QvRmTzLpKw' } });
    expect(screen.getByRole('button', { name: /^Detect automatically/ })).toBeInTheDocument();
    expect(add).toBeEnabled();
    expect(screen.queryByText(unrecognized)).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(800));
    expect(screen.getByText(unrecognized)).toBeInTheDocument();
    expect(screen.queryByText(notFound)).not.toBeInTheDocument();

    await act(async () => { fireEvent.click(add); });
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: 'QvRmTzLpKw', carrier: 'unknown', carrierFrom: 'none' }));
  });

  it('still finds no number in fewer than six letters, several words or a link', () => {
    const tracking = renderSheet();
    for (const value of ['QvRmT', 'QvRmT zLpKw', 'example.com/QvRmTzLpKw']) {
      fireEvent.change(tracking, { target: { value } });
      act(() => vi.advanceTimersByTime(800));
      expect(screen.getByText(notFound)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Add parcel' })).toBeDisabled();
    }
  });

  it('takes six digits for a pickup code, and adds them only under a carrier picked by hand', () => {
    const tracking = renderSheet();
    const add = screen.getByRole('button', { name: 'Add parcel' });

    fireEvent.change(tracking, { target: { value: '204617' } });
    expect(add).toBeDisabled();
    // The start of a longer number is still being typed.
    expect(screen.queryByText(pickup)).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(800));
    expect(screen.getByText(pickup)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Detect automatically/ }));
    const picker = screen.getByRole('dialog', { name: 'Carrier' });
    fireEvent.change(within(picker).getByRole('combobox', { name: 'Search carriers' }), { target: { value: 'Pannon' } });
    fireEvent.click(within(picker).getByRole('option', { name: /^Pannon/ }));
    expect(screen.queryByText(pickup)).not.toBeInTheDocument();
    expect(add).toBeEnabled();
  });

  it('holds back a placeholder such as the demo number, under any carrier', () => {
    const tracking = renderSheet();
    const add = screen.getByRole('button', { name: 'Add parcel' });
    const placeholder = /doesn’t look like a real tracking number/;

    fireEvent.change(tracking, { target: { value: '123EXAMPLE' } });
    expect(add).toBeDisabled();
    expect(screen.queryByText(placeholder)).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(800));
    expect(screen.getByText(placeholder)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Detect automatically/ }));
    const picker = screen.getByRole('dialog', { name: 'Carrier' });
    fireEvent.change(within(picker).getByRole('combobox', { name: 'Search carriers' }), { target: { value: 'Pannon' } });
    fireEvent.click(within(picker).getByRole('option', { name: /^Pannon/ }));
    expect(screen.getByText(placeholder)).toBeInTheDocument();
    expect(add).toBeDisabled();
  });
});

describe('Add parcel opened from the app icon’s “Paste tracking number”', () => {
  it('pastes what was copied as it opens, once', async () => {
    const readText = vi.fn(async () => 'JMX674829503162');
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { readText } });
    const view = render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} pasteOnOpen />);
    await act(async () => {});
    expect(screen.getByRole('textbox', { name: /^Tracking number or link/ })).toHaveValue('JMX674829503162');
    view.rerender(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} pasteOnOpen />);
    await act(async () => {});
    expect(readText).toHaveBeenCalledOnce();
    Reflect.deleteProperty(navigator, 'clipboard');
  });

  it('says how to paste by hand where the browser keeps the clipboard, and that an empty one has nothing', async () => {
    const readText = vi.fn(async () => ' ').mockRejectedValueOnce(new DOMException('denied', 'NotAllowedError'));
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { readText } });
    render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} pasteOnOpen />);
    await act(async () => {});
    expect(screen.getByText('This browser didn’t let Peek read the clipboard. Click the field and paste there.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Paste' }));
    await act(async () => {});
    expect(screen.getByText('The clipboard is empty. Copy the tracking number or the shipping message first.')).toBeInTheDocument();
    Reflect.deleteProperty(navigator, 'clipboard');
  });
});
