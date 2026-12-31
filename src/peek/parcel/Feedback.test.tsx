import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiParcelFeedbackRequest } from '../../generated/apiContract';
import { GuidePagesProvider } from '../../guides/GuidePagesContext';
import { CARRIER_CLAIM_PAGES } from '../../generated/carrierClaims';
import { renderOnPeek } from '../../test/site';
import { FeedbackOverlays, FeedbackQuestion, useParcelFeedback, type FeedbackSubject } from './Feedback';
import type { FeedbackMemory, FeedbackNotes } from './feedbackModel';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../../lib/analytics', async (original) => ({ ...await original<typeof import('../../lib/analytics')>(), trackAction: mocks.track }));

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const SCAN = '3:2026-10-08T09:00:00.000Z';
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

function memoryNotes(initial: FeedbackMemory = {}): FeedbackNotes & { memory: FeedbackMemory } {
  const notes = { memory: initial, read: () => notes.memory, write(next: FeedbackMemory) { notes.memory = next; } };
  return notes;
}

/** A parcel's page; `menu`, one with a menu that opens the question again once an answer holds it back. */
function Page({ menu, ...subject }: FeedbackSubject & { menu?: boolean }) {
  const feedback = useParcelFeedback(subject);
  return <>
    <button type="button" onClick={() => feedback.visited('UPS')}>Open the UPS website</button>
    {menu && feedback.held && <button type="button" onClick={feedback.reopen}>Menu: Report a problem</button>}
    <FeedbackQuestion feedback={feedback} menu={menu} />
    <FeedbackOverlays feedback={feedback} />
  </>;
}

/** The page on Peek's own site, which asks; `onPeek` false, on a site that keeps no answers; `menu`, a page with a menu. */
function open({ menu, ...values }: Partial<FeedbackSubject> & { menu?: boolean } = {}, onPeek = true) {
  const send = vi.fn<(feedback: ApiParcelFeedbackRequest) => Promise<void>>(async () => undefined);
  const notes = memoryNotes();
  const subject: FeedbackSubject = { kind: 'found', update: SCAN, carrier: 'UPS', notes, send, ...values };
  const view = (onPeek ? renderOnPeek : render)(<Page {...subject} menu={menu} />);
  return { send: vi.mocked(subject.send), notes: subject.notes as ReturnType<typeof memoryNotes>, subject, ...view };
}

/** The reader, having opened the carrier's page, is away for `away` milliseconds and comes back. */
function awayAndBack(away = 2_000) {
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  const clock = vi.spyOn(Date, 'now');
  const left = Date.now();
  clock.mockReturnValue(left);
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  hidden.mockReturnValue(false);
  clock.mockReturnValue(left + away);
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  clock.mockRestore();
  hidden.mockRestore();
}
async function leaveAndReturn(user: ReturnType<typeof userEvent.setup>, away?: number) {
  await user.click(screen.getByRole('button', { name: 'Open the UPS website' }));
  awayAndBack(away);
}

const bubble = () => document.querySelector<HTMLElement>('.peekfb-bubble')!;

beforeEach(() => { mocks.track.mockReset(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe('Pip’s question about a parcel a carrier answers for', () => {
  it('takes a yes in place, sends it without a word, and remembers the scan it was about', async () => {
    const user = userEvent.setup();
    const { send, notes } = open();
    expect(within(bubble()).getByText('Did I get this one right?')).toBeVisible();
    await user.click(within(bubble()).getByRole('button', { name: 'Yes' }));
    expect(within(bubble()).getByRole('status')).toHaveTextContent('Good to know, thanks!');
    expect(within(bubble()).queryByRole('button')).toBeNull();
    // The answer replaced the buttons: the focus stays on the question.
    expect(bubble()).toHaveFocus();
    expect(send).toHaveBeenCalledExactlyOnceWith({ id: expect.stringMatching(UUID), answer: 'right', asked: 'page', app: 'web', locale: 'en' });
    await waitFor(() => expect(notes.memory).toEqual({ at: expect.any(String), scan: SCAN }));
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-feedback-right', 'success');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('asks what is off, sends the reason picked, and lets a note follow it under the same id', async () => {
    const user = userEvent.setup();
    const { send } = open();
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    expect(within(bubble()).getByText('What’s off?')).toBeVisible();
    expect(within(bubble()).getAllByRole('button').map((button) => button.textContent))
      .toEqual(['It has arrived', 'Wrong status', 'Missing steps', 'Wrong time or place', 'Wrong carrier', 'Something else']);
    expect(send).not.toHaveBeenCalled();

    await user.click(within(bubble()).getByRole('button', { name: 'Missing steps' }));
    expect(within(bubble()).getByRole('status')).toHaveTextContent('Thanks! I’ll look into it.');
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ answer: 'wrong', reasons: ['steps'], asked: 'page' }));
    const id = send.mock.calls[0][0].id;
    await waitFor(() => expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-feedback-wrong', 'success'));

    await user.click(within(bubble()).getByRole('button', { name: 'Add details' }));
    const sheet = screen.getByRole('dialog', { name: 'What’s off?' });
    expect(within(sheet).getByRole('button', { name: 'Missing steps' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(sheet).getByText('Sent with this parcel’s number and what UPS answered. Nothing about you.')).toBeVisible();
    await user.click(within(sheet).getByRole('button', { name: 'Wrong status' }));
    await user.type(within(sheet).getByLabelText('Anything to add? Optional'), '  Delivered on Monday.  ');
    await user.click(within(sheet).getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(send).toHaveBeenLastCalledWith({ id, answer: 'wrong', reasons: ['steps', 'status'], note: 'Delivered on Monday.', asked: 'page', app: 'web', locale: 'en' });
    // The note was offered once; the same answer is counted once.
    await waitFor(() => expect(within(bubble()).queryByRole('button', { name: 'Add details' })).toBeNull());
    expect(within(bubble()).getByRole('status')).toHaveTextContent('Thanks! I’ll look into it.');
    expect(mocks.track).toHaveBeenCalledTimes(1);
  });

  it('tells a reader who hasn’t received the parcel what to do, sends it as its own answer, and lets a note follow', async () => {
    const user = userEvent.setup();
    const { send, notes } = open({ missing: { page: 'delivered', carrier: 'UPS', help: { carrier: 'UPS', href: 'https://ups.example/help' } } });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    expect(within(bubble()).getAllByRole('button').map((button) => button.textContent)).toEqual(
      ['I haven’t received it', 'It has arrived', 'Wrong status', 'Missing steps', 'Wrong time or place', 'Wrong carrier', 'Something else']);

    await user.click(within(bubble()).getByRole('button', { name: 'I haven’t received it' }));
    expect(within(bubble()).getByRole('status')).toHaveTextContent(
      'UPS says it was delivered. Check with your neighbours, your letterbox or reception. Still nothing? Contact UPS and ask the seller.');
    const help = within(bubble()).getByRole('link', { name: 'Get help from UPS' });
    expect(help).toHaveAttribute('href', 'https://ups.example/help');
    expect(help).toHaveAttribute('target', '_blank');
    expect(send).toHaveBeenCalledExactlyOnceWith({ id: expect.stringMatching(UUID), answer: 'not_received', pageSaid: 'delivered', asked: 'page', app: 'web', locale: 'en' });
    const id = send.mock.calls[0][0].id;
    await waitFor(() => expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-feedback-not-received', 'success'));
    // Not a yes: the question stands on the next visit.
    expect(notes.memory).toEqual({ at: expect.any(String), scan: SCAN, contact: true });

    await user.click(within(bubble()).getByRole('button', { name: 'Add details' }));
    const sheet = screen.getByRole('dialog', { name: 'Add details' });
    expect(within(sheet).queryByRole('button', { name: 'Wrong status' })).toBeNull();
    expect(within(sheet).getByRole('button', { name: 'Send' })).toBeDisabled();
    await user.type(within(sheet).getByLabelText('What happened?'), ' Asked the neighbours. ');
    await user.click(within(sheet).getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(send).toHaveBeenLastCalledWith({ id, answer: 'not_received', pageSaid: 'delivered', note: 'Asked the neighbours.', asked: 'page', app: 'web', locale: 'en' });
    await waitFor(() => expect(within(bubble()).queryByRole('button', { name: 'Add details' })).toBeNull());
    expect(within(bubble()).getByText('Thanks, noted.')).toBeVisible();
    expect(within(bubble()).getByText(/^UPS says it was delivered/)).toBeVisible();
    expect(mocks.track).toHaveBeenCalledTimes(1);
  });

  it('links the claim page of the first carrier whose page cites one, where the site serves the carriers’ pages', async () => {
    const user = userEvent.setup();
    const missing: FeedbackSubject['missing'] = { page: 'delivered', carrier: 'Colis Privé',
      claimants: [{ id: 'no-such-carrier', name: 'Nobody' }, { id: 'colis-prive', name: 'Colis Privé' }] };
    const subject: FeedbackSubject = { kind: 'found', update: SCAN, carrier: 'Colis Privé', notes: memoryNotes(), send: vi.fn(async () => undefined), missing };
    const served = renderOnPeek(<GuidePagesProvider on><Page {...subject} /></GuidePagesProvider>);
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'I haven’t received it' }));
    const claim = await within(bubble()).findByRole('link', { name: 'Claims and complaints at Colis Privé' });
    expect(claim).toHaveAttribute('href', CARRIER_CLAIM_PAGES['colis-prive'].url);
    expect(claim).toHaveAttribute('target', '_blank');
    expect(mocks.track.mock.calls.filter(([name]) => name === 'parcel-carrier-claim-shown')).toHaveLength(1);
    expect(mocks.track).not.toHaveBeenCalledWith('parcel-carrier-claim');
    await user.click(claim);
    expect(mocks.track).toHaveBeenCalledWith('parcel-carrier-claim');
    served.unmount();
    mocks.track.mockClear();

    // Another browser: this one's answer holds its question back.
    renderOnPeek(<GuidePagesProvider on={false}><Page {...subject} notes={memoryNotes()} /></GuidePagesProvider>);
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'I haven’t received it' }));
    await act(async () => { await import('../../generated/carrierClaims'); });
    expect(within(bubble()).queryByRole('link', { name: /^Claims and complaints/ })).toBeNull();
    expect(mocks.track).not.toHaveBeenCalledWith('parcel-carrier-claim-shown');
  });

  it('words the next step for steps written in advance and for a parcel on its way, with no link where the carrier has no help page', async () => {
    const user = userEvent.setup();
    const ahead = open({ missing: { page: 'written_ahead', carrier: 'GZYL' } });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'I haven’t received it' }));
    expect(within(bubble()).getByRole('status')).toHaveTextContent('GZYL writes these steps in advance, so they aren’t real scans. Ask the seller where your parcel is.');
    expect(within(bubble()).queryByRole('link')).toBeNull();
    expect(ahead.send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ answer: 'not_received', pageSaid: 'written_ahead' }));
    ahead.unmount();

    const moving = open({ missing: { page: 'in_transit', carrier: 'UPS' } });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'I haven’t received it' }));
    expect(within(bubble()).getByRole('status')).toHaveTextContent('UPS hasn’t delivered it yet. If it’s late, ask the seller or contact UPS.');
    expect(moving.send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ answer: 'not_received', pageSaid: 'in_transit' }));
  });

  it('puts the choices back when an answer that the parcel hasn’t come could not be sent', async () => {
    const user = userEvent.setup();
    const { notes } = open({ missing: { page: 'in_transit', carrier: 'UPS' }, send: vi.fn(async () => { throw new Error('offline'); }) });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'I haven’t received it' }));
    expect(await screen.findByText('Couldn’t send that. Try again.')).toBeVisible();
    expect(within(bubble()).getByRole('button', { name: 'I haven’t received it' })).toBeVisible();
    expect(notes.memory).toEqual({});
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-feedback-not-received', 'error');
  });

  it('leaves out a wrong time or place before the carrier’s first scan, when the only row is the app’s own', async () => {
    const user = userEvent.setup();
    open({ scanned: false });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    expect(within(bubble()).getAllByRole('button').map((button) => button.textContent))
      .toEqual(['It has arrived', 'Wrong status', 'Missing steps', 'Wrong carrier', 'Something else']);
    await user.click(within(bubble()).getByRole('button', { name: 'Missing steps' }));
    await user.click(await within(bubble()).findByRole('button', { name: 'Add details' }));
    const sheet = screen.getByRole('dialog', { name: 'What’s off?' });
    expect(within(sheet).queryByRole('button', { name: 'Wrong time or place' })).toBeNull();
  });

  it('offers a wrong estimate only on a page that gives one, the carrier’s date or Peek AI’s', async () => {
    const user = userEvent.setup();
    const { send, unmount } = open({ estimated: true });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    expect(within(bubble()).getAllByRole('button').map((button) => button.textContent))
      .toEqual(['It has arrived', 'Wrong status', 'Missing steps', 'Wrong time or place', 'Wrong estimate', 'Wrong carrier', 'Something else']);
    await user.click(within(bubble()).getByRole('button', { name: 'Wrong estimate' }));
    await waitFor(() => expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ answer: 'wrong', reasons: ['estimate'] })));
    unmount();
    open();
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    expect(within(bubble()).queryByRole('button', { name: 'Wrong estimate' })).toBeNull();
  });

  it('puts the question back and says so when an answer given in place could not be sent', async () => {
    const user = userEvent.setup();
    const { send, notes } = open({ send: vi.fn(async () => { throw new Error('offline'); }) });
    await user.click(within(bubble()).getByRole('button', { name: 'Yes' }));
    expect(await screen.findByText('Couldn’t send that. Try again.')).toBeVisible();
    expect(within(bubble()).getByRole('button', { name: 'Yes' })).toBeVisible();
    expect(notes.memory).toEqual({});
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-feedback-right', 'error');

    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Wrong carrier' }));
    await waitFor(() => expect(within(bubble()).getByRole('button', { name: 'Wrong carrier' })).toBeVisible());
    expect(send).toHaveBeenCalledTimes(2);
    expect(notes.memory).toEqual({});
  });

  it('keeps the sheet open with what was written when its words could not be sent', async () => {
    const user = userEvent.setup();
    const send = vi.fn<(feedback: ApiParcelFeedbackRequest) => Promise<void>>(async () => undefined);
    open({ send });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Something else' }));
    await user.click(await within(bubble()).findByRole('button', { name: 'Add details' }));
    const sheet = screen.getByRole('dialog', { name: 'What’s off?' });
    send.mockRejectedValueOnce(new Error('offline'));
    await user.type(within(sheet).getByLabelText('Anything to add? Optional'), 'A note');
    await user.click(within(sheet).getByRole('button', { name: 'Send' }));
    expect(await within(sheet).findByRole('alert')).toHaveTextContent('Couldn’t send that. Try again.');
    expect(within(sheet).getByLabelText('Anything to add? Optional')).toHaveValue('A note');
    await user.click(within(sheet).getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(send).toHaveBeenCalledTimes(3);
  });

  it('says how much room a long note has left before its limit stops it', async () => {
    const user = userEvent.setup();
    open();
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Something else' }));
    await user.click(await within(bubble()).findByRole('button', { name: 'Add details' }));
    const sheet = screen.getByRole('dialog', { name: 'What’s off?' });
    const field = within(sheet).getByLabelText('Anything to add? Optional');
    expect(field).toHaveAttribute('maxLength', '4000');
    fireEvent.change(field, { target: { value: 'a'.repeat(3_700) } });
    expect(within(sheet).queryByText(/characters? left/)).toBeNull();
    fireEvent.change(field, { target: { value: 'a'.repeat(3_850) } });
    expect(within(sheet).getByText('150 characters left')).toBeVisible();
    expect(field).toHaveAccessibleDescription('150 characters left');
    fireEvent.change(field, { target: { value: 'a'.repeat(3_999) } });
    expect(within(sheet).getByText('1 character left')).toBeVisible();
  });

  it('waits for the next update once answered, and opens again at what is off from the page’s menu', async () => {
    const user = userEvent.setup();
    const { send } = open({ menu: true, notes: memoryNotes({ at: hoursAgo(1), scan: SCAN }) });
    expect(document.querySelector('.peekfb')).toBeNull();
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-feedback-held');
    await user.click(screen.getByRole('button', { name: 'Menu: Report a problem' }));
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-feedback-reopen');
    expect(within(bubble()).getByText('What’s off?')).toBeVisible();
    expect(bubble()).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Menu: Report a problem' })).toBeNull();
    await user.click(within(bubble()).getByRole('button', { name: 'Wrong status' }));
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ answer: 'wrong', reasons: ['status'], asked: 'page' }));
  });

  it('keeps a way to report a problem in its place on a page without a menu', async () => {
    const user = userEvent.setup();
    const { send } = open({ notes: memoryNotes({ at: hoursAgo(30), scan: SCAN }) });
    expect(bubble()).toBeNull();
    expect(screen.queryByText('Did I get this one right?')).toBeNull();
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-feedback-held');
    await user.click(screen.getByRole('button', { name: 'Report a problem' }));
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-feedback-reopen');
    expect(within(bubble()).getByText('What’s off?')).toBeVisible();
    expect(bubble()).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Report a problem' })).toBeNull();
    await user.click(within(bubble()).getByRole('button', { name: 'Wrong status' }));
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ answer: 'wrong', reasons: ['status'], asked: 'page' }));
  });

  it('asks again after a live scan replaces the one just answered yes', async () => {
    const { subject, rerender } = open();
    await userEvent.setup().click(within(bubble()).getByRole('button', { name: 'Yes' }));
    expect(within(bubble()).getByRole('status')).toHaveTextContent('Good to know, thanks!');
    rerender(<Page {...subject} update="new-scan" />);
    expect(within(bubble()).getByRole('button', { name: 'Yes' })).toBeVisible();
  });

  it('asks again once there is a new scan, on a later visit or while the page is open', () => {
    const later = open({ update: '4:2026-10-09T09:00:00.000Z', notes: memoryNotes({ at: hoursAgo(30), scan: SCAN }) });
    expect(within(bubble()).getByText('Did I get this one right?')).toBeVisible();
    later.unmount();
    const { subject, rerender } = open({ notes: memoryNotes({ at: hoursAgo(30), scan: SCAN }) });
    expect(screen.getByRole('button', { name: 'Report a problem' })).toBeVisible();
    rerender(<Page {...subject} update="4:2026-10-09T09:00:00.000Z" />);
    expect(within(bubble()).getByText('Did I get this one right?')).toBeVisible();
  });

  it('holds back after any answer, a no as a yes, until the next update', async () => {
    const user = userEvent.setup();
    const first = open();
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Missing steps' }));
    await waitFor(() => expect(first.notes.memory).toEqual({ at: expect.any(String), scan: SCAN }));
    // The thanks stay for as long as the page is open.
    expect(within(bubble()).getByRole('status')).toHaveTextContent('Thanks');
    first.unmount();
    const again = open({ notes: first.notes });
    expect(bubble()).toBeNull();
    expect(screen.getByRole('button', { name: 'Report a problem' })).toBeVisible();
    again.unmount();
    open({ notes: first.notes, update: '4:2026-10-09T09:00:00.000Z' });
    expect(within(bubble()).getByText('Did I get this one right?')).toBeVisible();
  });

  it('smiles once an answer is taken', async () => {
    const user = userEvent.setup();
    open();
    const pip = document.querySelector<HTMLElement>('.peekfb-pip')!;
    expect(pip).not.toHaveAttribute('data-mood');
    await user.click(within(bubble()).getByRole('button', { name: 'Yes' }));
    expect(pip).toHaveAttribute('data-mood', 'happy');
  });

  it('asks nothing when the page has no question to ask', () => {
    open({ kind: null });
    expect(bubble()).toBeNull();
  });

  it('asks nothing, on the page or on the way back from the carrier’s site, where the site keeps no answers', async () => {
    const user = userEvent.setup();
    const { send, notes } = open({}, false);
    const before = notes.memory;
    expect(bubble()).toBeNull();
    await leaveAndReturn(user);
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
    expect(document.querySelector('.peekp-toast')).toBeNull();
    expect(send).not.toHaveBeenCalled();
    expect(notes.memory).toBe(before);
  });

  it('starts over for another parcel', async () => {
    const user = userEvent.setup();
    const { subject, rerender } = open();
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    expect(within(bubble()).getByText('What’s off?')).toBeVisible();
    rerender(<Page {...subject} notes={memoryNotes()} />);
    expect(within(bubble()).getByText('Did I get this one right?')).toBeVisible();
  });
});

describe('the carrier to contact after an answer a delivery issue may lie behind', () => {
  const contact = { carrier: 'UPS', href: 'https://ups.example/help' };
  const shown = (name: string) => mocks.track.mock.calls.filter(([action]) => action === name).length;

  it('names the carrier in Pip’s reply to a wrong status, beside the details, and counts the link shown and followed', async () => {
    const user = userEvent.setup();
    const { send, notes } = open({ contact });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Wrong status' }));
    expect(within(bubble()).getByRole('status')).toHaveTextContent('Tell us what Peek got wrong, or contact UPS about a delivery issue.');
    const link = within(bubble()).getByRole('link', { name: 'Contact UPS support' });
    expect(link).toHaveAttribute('href', contact.href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(shown('parcel-feedback-contact-reply-shown')).toBe(1);
    await waitFor(() => expect(notes.memory).toEqual({ at: expect.any(String), scan: SCAN, contact: true }));
    await user.click(link);
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-feedback-contact-reply');

    // The details follow under the same answer; the carrier stays named, and the link is counted shown once.
    await user.click(within(bubble()).getByRole('button', { name: 'Add details' }));
    const sheet = screen.getByRole('dialog', { name: 'What’s off?' });
    await user.type(within(sheet).getByLabelText('Anything to add? Optional'), 'Says delivered, it isn’t.');
    await user.click(within(sheet).getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ reasons: ['status'], note: 'Says delivered, it isn’t.' }));
    await waitFor(() => expect(within(bubble()).queryByRole('button', { name: 'Add details' })).toBeNull());
    expect(within(bubble()).getByText('Thanks, noted.')).toBeVisible();
    expect(within(bubble()).getByRole('link', { name: 'Contact UPS support' })).toBeVisible();
    expect(shown('parcel-feedback-contact-reply-shown')).toBe(1);
  });

  it('names it after a wrong estimate too, and says nothing new after other reasons or without a support page', async () => {
    const user = userEvent.setup();
    const estimate = open({ contact, estimated: true });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Wrong estimate' }));
    expect(within(bubble()).getByRole('link', { name: 'Contact UPS support' })).toBeVisible();
    estimate.unmount();

    const steps = open({ contact });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Missing steps' }));
    expect(within(bubble()).getByRole('status')).toHaveTextContent('Thanks! I’ll look into it.');
    expect(within(bubble()).queryByRole('link')).toBeNull();
    await waitFor(() => expect(steps.notes.memory).toEqual({ at: expect.any(String), scan: SCAN }));
    steps.unmount();

    const none = open();
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Wrong status' }));
    expect(within(bubble()).getByRole('status')).toHaveTextContent('Thanks! I’ll look into it.');
    expect(within(bubble()).queryByRole('link')).toBeNull();
    // Still remembered: a support page found later is linked on the next visit.
    await waitFor(() => expect(none.notes.memory).toEqual({ at: expect.any(String), scan: SCAN, contact: true }));
    expect(shown('parcel-feedback-contact-reply-shown')).toBe(1);
  });

  it('says who to ask under the thanks for something else, with the support page, and counts it shown and followed', async () => {
    const user = userEvent.setup();
    const { send, notes } = open({ contact });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Something else' }));
    const said = () => within(bubble()).getAllByRole('status').map((line) => line.textContent);
    expect(said()).toEqual(['Thanks! I’ll look into it.', 'If it’s about the parcel itself, ask UPS or the seller.']);
    // The way to a note first, then the support page.
    const link = within(bubble()).getByRole('link', { name: 'Contact UPS support' });
    expect(link).toHaveAttribute('href', contact.href);
    expect(within(bubble()).getByRole('button', { name: 'Add details' }).compareDocumentPosition(link)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(shown('parcel-feedback-other-reply-shown')).toBe(1);
    expect(shown('parcel-feedback-contact-reply-shown')).toBe(0);
    await user.click(link);
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-feedback-other-reply');

    // The details sent, the thanks, the sentence and the support page stay, counted shown once.
    await user.click(within(bubble()).getByRole('button', { name: 'Add details' }));
    const sheet = screen.getByRole('dialog', { name: 'What’s off?' });
    await user.type(within(sheet).getByLabelText('Anything to add? Optional'), 'The shop sent two boxes.');
    await user.click(within(sheet).getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(within(bubble()).queryByRole('button', { name: 'Add details' })).toBeNull());
    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ reasons: ['other'], note: 'The shop sent two boxes.' }));
    expect(said()).toEqual(['Thanks! I’ll look into it.', 'If it’s about the parcel itself, ask UPS or the seller.']);
    expect(within(bubble()).getByRole('link', { name: 'Contact UPS support' })).toBeVisible();
    expect(shown('parcel-feedback-other-reply-shown')).toBe(1);
    // No line on the next visit: only an answer a delivery issue may lie behind leaves one.
    expect(notes.memory).toEqual({ at: expect.any(String), scan: SCAN });
  });

  it('says who to ask without a support page too, and sends a reader of steps written in advance to the seller alone', async () => {
    const user = userEvent.setup();
    const plain = open({ missing: { page: 'in_transit', carrier: 'UPS' } });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Something else' }));
    expect(within(bubble()).getByText('If it’s about the parcel itself, ask UPS or the seller.')).toBeVisible();
    expect(within(bubble()).getByRole('button', { name: 'Add details' })).toBeVisible();
    expect(within(bubble()).queryByRole('link')).toBeNull();
    expect([shown('parcel-feedback-other-reply-plain-shown'), shown('parcel-feedback-other-reply-shown')]).toEqual([1, 0]);
    plain.unmount();

    const written = open({ missing: { page: 'written_ahead', carrier: 'Example Post' } });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Something else' }));
    expect(within(bubble()).getByText('Example Post writes these steps in advance, so they aren’t real scans. Ask the seller where your parcel is.')).toBeVisible();
    expect(within(bubble()).queryByText(/^If it’s about/)).toBeNull();
    written.unmount();

    // An answer that could not be sent takes the reply back.
    const failed = open({ contact, send: vi.fn(async () => { throw new Error('offline'); }) });
    await user.click(within(bubble()).getByRole('button', { name: 'Not quite' }));
    await user.click(within(bubble()).getByRole('button', { name: 'Something else' }));
    await waitFor(() => expect(within(bubble()).getByText('What’s off?')).toBeVisible());
    // Another reason then gets the thanks alone.
    vi.mocked(failed.send).mockResolvedValue(undefined);
    await user.click(within(bubble()).getByRole('button', { name: 'Missing steps' }));
    expect(within(bubble()).getByText('Thanks! I’ll look into it.')).toBeVisible();
    expect(within(bubble()).queryByText(/^If it’s about/)).toBeNull();
  });

  it('says it quietly in Pip’s place on the next visit, without him, until the next update', async () => {
    const user = userEvent.setup();
    const issue = () => memoryNotes({ at: hoursAgo(1), scan: SCAN, contact: true });
    const withMenu = open({ menu: true, contact, notes: issue() });
    expect(bubble()).toBeNull();
    const line = screen.getByRole('link', { name: 'Don’t hesitate to contact UPS in case of a delivery issue.' });
    expect(line).toHaveAttribute('href', contact.href);
    expect(line).toHaveAttribute('target', '_blank');
    expect(document.querySelector('.peekfb')).not.toHaveTextContent('Report a problem');
    expect(mocks.track.mock.calls.map(([action]) => action)).toEqual(['parcel-feedback-held', 'parcel-feedback-contact-line-shown']);
    await user.click(line);
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-feedback-contact-line');
    // Opened again by choice, the question takes its place.
    await user.click(screen.getByRole('button', { name: 'Menu: Report a problem' }));
    expect(within(bubble()).getByText('What’s off?')).toBeVisible();
    expect(screen.queryByRole('link', { name: /^Don’t hesitate/ })).toBeNull();
    withMenu.unmount();

    // Without a menu, the way to report a problem stays beside it.
    const linkPage = open({ contact, notes: issue() });
    expect(screen.getByRole('link', { name: /^Don’t hesitate/ })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Report a problem' })).toBeVisible();
    linkPage.unmount();

    // The next update asks again.
    open({ contact, update: '4:2026-10-09T09:00:00.000Z', notes: issue() });
    expect(within(bubble()).getByText('Did I get this one right?')).toBeVisible();
    expect(screen.queryByRole('link', { name: /^Don’t hesitate/ })).toBeNull();
  });

  it('leaves the line out after other answers, without a support page, or where the page links the carrier’s help already', () => {
    for (const subject of [
      { contact, notes: memoryNotes({ at: hoursAgo(1), scan: SCAN }) },
      { notes: memoryNotes({ at: hoursAgo(1), scan: SCAN, contact: true }) },
      { contact, helpShown: true, notes: memoryNotes({ at: hoursAgo(1), scan: SCAN, contact: true }) },
    ]) {
      const page = open({ menu: true, ...subject });
      expect(document.querySelector('.peekfb')).toBeNull();
      page.unmount();
    }
    expect(mocks.track).not.toHaveBeenCalledWith('parcel-feedback-contact-line-shown');
  });
});

describe('the question on the way back from the carrier’s site', () => {
  it('asks once per scan whether the carrier says the same, and takes a yes as an answer to the standing question too', async () => {
    const user = userEvent.setup();
    const { send, notes } = open();
    await leaveAndReturn(user);
    const toast = screen.getByText('Does UPS say the same?').closest<HTMLElement>('[role=status]')!;
    expect(notes.memory).toEqual({ back: SCAN });
    await user.click(within(toast).getByRole('button', { name: 'Yes' }));
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
    expect(screen.getByText('Thanks, good to know.')).toBeVisible();
    expect(within(bubble()).getByRole('status')).toHaveTextContent('Good to know, thanks!');
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ answer: 'right', asked: 'back' }));
    await waitFor(() => expect(notes.memory).toEqual({ back: SCAN, at: expect.any(String), scan: SCAN }));
    // Another visit to the carrier asks nothing more.
    await leaveAndReturn(user);
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
  });

  it('takes a no in a sheet, sends what was picked there, and thanks at the edge of the screen', async () => {
    const user = userEvent.setup();
    const { send } = open();
    await leaveAndReturn(user);
    await user.click(screen.getByRole('button', { name: 'No' }));
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
    const sheet = screen.getByRole('dialog', { name: 'What’s off?' });
    expect(within(sheet).getByRole('button', { name: 'Send' })).toBeDisabled();
    expect(send).not.toHaveBeenCalled();
    await user.click(within(sheet).getByRole('button', { name: 'It has arrived' }));
    await user.click(within(sheet).getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(send).toHaveBeenCalledExactlyOnceWith({ id: expect.stringMatching(UUID), answer: 'wrong', reasons: ['arrived'], asked: 'back', app: 'web', locale: 'en' });
    expect(screen.getByText('Thanks, noted. It helps Peek get this right.')).toBeVisible();
    await waitFor(() => expect(within(bubble()).getByRole('status')).toHaveTextContent('Thanks! I’ll look into it.'));
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('parcel-feedback-wrong', 'success');
  });

  it('leaves the standing question as it was when the sheet is closed without an answer', async () => {
    const user = userEvent.setup();
    const { send } = open();
    await leaveAndReturn(user);
    await user.click(screen.getByRole('button', { name: 'No' }));
    await user.click(within(screen.getByRole('dialog', { name: 'What’s off?' })).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(bubble()).getByText('Did I get this one right?')).toBeVisible();
    expect(send).not.toHaveBeenCalled();
  });

  it('stays quiet after a glance away, without a visit to the carrier, while something else is over the page, and for a reader who answered', async () => {
    const user = userEvent.setup();
    const glance = open();
    await leaveAndReturn(user, 800);
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
    // The visit was spent: coming back again asks nothing either.
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
    expect(glance.notes.memory).toEqual({});
    glance.unmount();

    const unvisited = open();
    awayAndBack();
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
    unvisited.unmount();

    const busy = open({ busy: true });
    await leaveAndReturn(user);
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
    busy.unmount();

    const answered = open({ notes: memoryNotes({ at: hoursAgo(2), scan: SCAN }) });
    await leaveAndReturn(user);
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
    answered.unmount();

    // A parcel with nothing to ask about is never asked on the way back.
    open({ kind: null });
    await leaveAndReturn(user);
    expect(screen.queryByText(/say the same/)).toBeNull();
  });

  it('leaves on its own after a while', () => {
    vi.useFakeTimers();
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Open the UPS website' }));
    awayAndBack();
    expect(screen.getByText('Does UPS say the same?')).toBeVisible();
    act(() => { vi.advanceTimersByTime(11_000); });
    expect(screen.getByText('Does UPS say the same?')).toBeVisible();
    act(() => { vi.advanceTimersByTime(1_000); });
    expect(screen.queryByText('Does UPS say the same?')).toBeNull();
  });
});
