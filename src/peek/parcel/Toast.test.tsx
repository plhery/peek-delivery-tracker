import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { announceNotice, NoticeToast } from './Toast';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

it('shows a notice for a few seconds, and not later on a screen that opens after its moment', () => {
  render(<NoticeToast />);
  // The region is there, empty, before the notice: a screen reader reads out what changes in it.
  const region = screen.getByRole('status');
  expect(region).toBeEmptyDOMElement();
  act(() => announceNotice('move.missed'));
  expect(region).toBeInTheDocument();
  expect(region).toHaveTextContent('Peek has forgotten these parcels.');
  act(() => { vi.advanceTimersByTime(4_000); });
  expect(region).toBeEmptyDOMElement();
  cleanup();

  // Said where no screen shows notices, such as a signed-in account before this one was there to.
  announceNotice('move.missed');
  vi.advanceTimersByTime(5_000);
  render(<NoticeToast place="top" />);
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  act(() => announceNotice('move.failed'));
  expect(screen.getByRole('status').firstElementChild).toHaveClass('peekp-toast--top');
});

it('waits in a window out of sight for the reader to be back, then goes after its few seconds', () => {
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  render(<NoticeToast />);
  act(() => announceNotice('error.signIn'));
  act(() => { vi.advanceTimersByTime(60_000); });
  expect(screen.getByRole('status')).toHaveTextContent('Your session has expired.');
  hidden.mockRestore();
  act(() => { document.dispatchEvent(new Event('visibilitychange')); vi.advanceTimersByTime(3_900); });
  expect(screen.getByRole('status')).toHaveTextContent('Your session has expired.');
  act(() => { vi.advanceTimersByTime(200); });
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
});
