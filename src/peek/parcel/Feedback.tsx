import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useCarrierClaim } from '../../carriers/useCarrierClaim';
import { Icon, SmallPip } from '../../components/Icon';
import { useGuidePages } from '../../guides/GuidePagesContext';
import type { ApiParcelFeedbackReason } from '../../generated/apiContract';
import { useI18n, type MessageKey } from '../../i18n';
import { useSite } from '../../SiteContext';
import { trackAction } from '../../lib/analytics';
import {
  asksOnReturn,
  feedbackReasons,
  heldBack,
  sameUpdate,
  type FeedbackNotes,
  type FeedbackPage,
  type MissingStep,
  type ParcelFeedback,
  type SendParcelFeedback,
} from './feedbackModel';
import { Glyph } from './glyphs';
import { Sheet } from './Sheet';
import { Toast } from './Toast';

/**
 * The question a parcel's page asks its reader. For a parcel a carrier
 * answers for, Pip asks where the history ends whether he got it right, and
 * the page asks once more on the way back from the carrier's own site. For a
 * parcel no carrier was found for, a row asks whether the carrier's site
 * shows it. Both stand on every visit, for what the reader tells only later,
 * except Pip's once its reader answered him: he waits for the parcel's next
 * update, and the reader opens him again from the page's menu, or from a
 * link in his place on a page without one. An answer is given in place; a sheet takes
 * the words. A reader who hasn't received the parcel is given the next step:
 * who to ask, in the words that fit what the page says. A wrong status or estimate
 * may hide a delivery issue: Pip's reply names the carrier to contact, and so
 * does a quiet line in his place until the next update, after either answer or
 * "I haven't received it".
 */
export interface FeedbackSubject {
  /** A carrier answers for the parcel, or none was found. Null asks nothing. */
  kind: 'found' | 'unknown' | null;
  /** What the page shows of the parcel (`updateIdentity`): an answer holds the question back until it changes. */
  update: string;
  /** The carrier's name, for the line that says what an answer carries. */
  carrier: string;
  /** The carrier has scanned the parcel; until then the reasons leave out a wrong time or place. */
  scanned?: boolean;
  /** The page gives a delivery estimate, the carrier's or Peek AI's: a reader may say it was wrong. */
  estimated?: boolean;
  /** For a reader who hasn't received the parcel: what the page says and who to ask. Without it, that isn't offered. */
  missing?: MissingStep;
  /** Something else is said or asked over the page: the question on the way back waits for another visit. */
  busy?: boolean;
  /** Where to contact the carrier about a delivery issue, as the page's "Contact … support" links it. Without it, nothing points there. */
  contact?: CarrierContact | null;
  /** The page already points to the carrier's help, in the note on a parcel gone quiet: the line in Pip's place is left out. */
  helpShown?: boolean;
  /** This browser's memory of the question; the same object for as long as the parcel is the same. */
  notes: FeedbackNotes;
  send: SendParcelFeedback;
  /**
   * A parcel its reader may mark as delivered (markedDelivery.ts): whether it is marked, and the way to mark it or take
   * the mark back. "It has arrived" marks one not marked yet, and Pip's thanks offers to undo it.
   */
  delivery?: DeliveryMark;
}

export interface DeliveryMark {
  marked: boolean;
  /** Resolves false when the mark could not be saved. */
  set(delivered: boolean): Promise<boolean>;
}

/**
 * `held`: its reader answered about what the page shows, and the question waits for the next update (`heldBack`).
 * `missing`: its reader hasn't received the parcel and is shown the next step, until a note follows (`missing-noted`).
 */
type Moment = 'ask' | 'held' | 'reasons' | 'sent' | 'noted' | 'missing' | 'missing-noted' | 'right' | 'early' | 'named';
type Open =
  | { sheet: 'wrong'; id: string; reasons: readonly ApiParcelFeedbackReason[]; asked: 'page' | 'back' }
  | { sheet: 'missing'; id: string; page: FeedbackPage }
  | { sheet: 'carrier' };
type Word = { say: 'back'; site: string } | { say: 'back-right' | 'back-sent' | 'failed' };
/** The carrier's help page, named as it is linked. */
export interface CarrierContact { carrier: string; href: string }

const ACTIONS = {
  right: 'parcel-feedback-right', wrong: 'parcel-feedback-wrong', found_elsewhere: 'parcel-feedback-carrier', not_received: 'parcel-feedback-not-received',
} as const;
/** What is off, said, may be a delivery issue rather than Peek's reading: the reply and the line after it name the carrier to contact. */
const ISSUE_REASONS: readonly ApiParcelFeedbackReason[] = ['status', 'estimate'];
const mayHideIssue = (feedback: ParcelFeedback) =>
  feedback.answer === 'not_received' || (feedback.answer === 'wrong' && !!feedback.reasons?.some((reason) => ISSUE_REASONS.includes(reason)));
const MISSING_KEYS: Record<FeedbackPage, MessageKey> = {
  delivered: 'feedback.missing.delivered',
  written_ahead: 'feedback.missing.writtenAhead',
  in_transit: 'feedback.missing.inTransit',
};
const REASON_KEYS: Record<ApiParcelFeedbackReason, MessageKey> = {
  arrived: 'feedback.reason.arrived',
  status: 'feedback.reason.status',
  steps: 'feedback.reason.steps',
  time_place: 'feedback.reason.timePlace',
  estimate: 'feedback.reason.estimate',
  carrier: 'feedback.reason.carrier',
  other: 'feedback.reason.other',
};
/** The question on the way back waits this long for an answer, a word of thanks stays this long. */
const BACK_MS = 12_000;
const WORD_MS = 4_000;
/** A page left for less than this was not compared with the carrier's. */
const AWAY_MS = 1_500;
const NOTE_LIMIT = 4_000;
/** A note this close to its limit shows how many characters are left, so nothing is cut off unseen. */
const NOTE_WARNING = 200;
const CARRIER_LIMIT = 120;
const PAGE_LIMIT = 500;

export interface ParcelFeedbackState {
  kind: 'found' | 'unknown' | null;
  carrier: string;
  /** What a reader may say is off. */
  reasons: readonly ApiParcelFeedbackReason[];
  /** The next step for a reader who hasn't received the parcel, when that is offered. */
  missing?: MissingStep;
  moment: Moment;
  /** The question is held back by an answer; `reopen` brings it back. */
  held: boolean;
  /** Held back after an answer that may hide a delivery issue: the carrier to contact, said quietly in Pip's place. */
  contactLine: CarrierContact | null;
  /** Pip's reply to a wrong status or estimate, just given: the carrier to contact beside the details. */
  contactReply: CarrierContact | null;
  /** "It has arrived" just marked the parcel as delivered: Pip says so, and `undoMark` takes the mark back. */
  arrivedMarked: boolean;
  undoMark(): void;
  open: Open | null;
  word: Word | null;
  /** Where the standing question stands on the page: what a sheet hands the focus back to. */
  place: RefObject<HTMLDivElement | null>;
  /** The reader leaves for a carrier's own page, named as its link names it. */
  visited(site: string): void;
  right(asked: 'page' | 'back'): void;
  notQuite(): void;
  /** The reader opens the held-back question by choice, at what is off. */
  reopen(): void;
  pick(reason: ApiParcelFeedbackReason): void;
  /** The reader hasn't received the parcel. */
  notReceived(): void;
  addNote(): void;
  wrongOnReturn(): void;
  elsewhere(): void;
  notYet(): void;
  sendWords(reasons: readonly ApiParcelFeedbackReason[], note: string): Promise<boolean>;
  sendCarrier(name: string, page: string): Promise<boolean>;
  close(): void;
}

export function useParcelFeedback({
  kind: subject, update, carrier, scanned = true, estimated = false, missing, busy = false, contact = null, helpShown = false, notes, send, delivery,
}: FeedbackSubject): ParcelFeedbackState {
  const { locale } = useI18n();
  // A site that doesn't keep answers (`PARCEL_FEEDBACK`) asks nothing: no question, no question on the way back.
  const kind = useSite().parcelFeedback ? subject : null;
  // Answered about what the page shows: the question waits for the parcel's next update.
  const [held, issue] = useMemo(() => {
    const memory = notes.read();
    const back = kind === 'found' && heldBack(memory, update);
    return [back, back && !!memory.contact];
  }, [kind, notes, update]);
  const start: Moment = held ? 'held' : 'ask';
  const [flow, setFlow] = useState<{ notes: FeedbackNotes; update: string; kind: FeedbackSubject['kind']; moment: Moment }>({ notes, kind, update, moment: start });
  // Another parcel, or a carrier found while the page was open, starts over; a new update brings the question back.
  const moment = flow.notes === notes && flow.kind === kind && sameUpdate(flow.update, update) && !(flow.moment === 'held' && !held) ? flow.moment : start;
  const go = (next: Moment) => setFlow({ notes, kind, update, moment: next });
  // Counted as the page opens on it, once for each update.
  useEffect(() => { if (start === 'held') trackAction('parcel-feedback-held'); }, [start, notes, update]);
  // The line in Pip's place, counted as it shows, as its tap counts as followed.
  const line = issue && !helpShown && contact ? contact : null;
  const lineShown = start === 'held' && !!line;
  useEffect(() => { if (lineShown) trackAction('parcel-feedback-contact-line-shown'); }, [lineShown, notes, update]);
  // The reason picked in place was a wrong status or estimate: Pip's reply names the carrier.
  const [reply, setReply] = useState(false);
  // "It has arrived" marked this parcel, whose memory it is, while the parcel stays marked.
  const [markedFor, setMarkedFor] = useState<FeedbackNotes | null>(null);
  const offersMark = !!delivery && !delivery.marked;
  const markShown = moment === 'reasons' && offersMark && feedbackReasons(scanned, estimated).includes('arrived');
  useEffect(() => { if (markShown) trackAction('parcel-mark-delivered-answer-shown'); }, [markShown, notes]);
  const [open, setOpen] = useState<Open | null>(null);
  const [word, setWord] = useState<Word | null>(null);
  // The answer given in place, for the note that may follow it.
  const given = useRef<Exclude<Open, { sheet: 'carrier' }> | null>(null);
  const place = useRef<HTMLDivElement>(null);
  // What the question says once its sheet has closed. Said earlier, it would take away the button the sheet
  // hands the focus back to, and the page would jump to its first control instead.
  const after = useRef<Moment | null>(null);

  // What was answered about, and whether a delivery issue may lie behind it; the question asked on the way back stays known.
  const remember = (feedback: ParcelFeedback) => {
    const { back } = notes.read();
    notes.write({ ...back ? { back } : {}, at: new Date().toISOString(), scan: update, ...mayHideIssue(feedback) ? { contact: true } : {} });
  };

  async function deliver(feedback: ParcelFeedback, first = true): Promise<boolean> {
    try {
      await send({ ...feedback, app: 'web', locale });
      if (first) trackAction(ACTIONS[feedback.answer], 'success');
      remember(feedback);
      return true;
    } catch {
      if (first) trackAction(ACTIONS[feedback.answer], 'error');
      return false;
    }
  }

  useEffect(() => {
    if (!word) return;
    const timer = setTimeout(() => setWord((current) => current === word ? null : current), word.say === 'back' ? BACK_MS : WORD_MS);
    return () => clearTimeout(timer);
  }, [word]);

  // On the way back from the carrier's own site, the reader has just seen what it says.
  const away = useRef<{ site: string; left: number | null } | null>(null);
  const askable = kind === 'found' && !busy && !open && (moment === 'ask' || moment === 'reasons');
  useEffect(() => {
    const seen = () => {
      const visit = away.current;
      if (!visit) return;
      if (document.hidden) {
        visit.left ??= Date.now();
        return;
      }
      if (visit.left === null) return;
      away.current = null;
      if (!askable || Date.now() - visit.left < AWAY_MS || !asksOnReturn(notes.read(), update)) return;
      notes.write({ ...notes.read(), back: update });
      setWord({ say: 'back', site: visit.site });
    };
    document.addEventListener('visibilitychange', seen);
    return () => document.removeEventListener('visibilitychange', seen);
  }, [askable, notes, update]);

  return {
    kind,
    carrier,
    reasons: feedbackReasons(scanned, estimated),
    missing,
    moment,
    held: moment === 'held',
    contactLine: moment === 'held' ? line : null,
    contactReply: reply && contact && (moment === 'sent' || moment === 'noted') ? contact : null,
    arrivedMarked: markedFor === notes && !!delivery?.marked && (moment === 'sent' || moment === 'noted'),
    undoMark() {
      if (!delivery) return;
      void delivery.set(false).then((undone) => {
        trackAction('parcel-mark-delivered-undo', undone ? 'success' : 'error');
        if (undone) setMarkedFor(null);
      });
    },
    open,
    word,
    place,
    visited(site) {
      if (kind === 'found') away.current = { site, left: null };
    },
    right(asked) {
      go('right');
      setWord(asked === 'back' ? { say: 'back-right' } : null);
      void deliver({ id: crypto.randomUUID(), answer: 'right', asked }).then((sent) => {
        if (sent) return;
        go('ask');
        setWord({ say: 'failed' });
      });
    },
    notQuite: () => go('reasons'),
    reopen() {
      trackAction('parcel-feedback-reopen');
      go('reasons');
    },
    pick(reason) {
      const id = crypto.randomUUID();
      given.current = { sheet: 'wrong', id, reasons: [reason], asked: 'page' };
      const named = ISSUE_REASONS.includes(reason) && !!contact;
      setReply(named);
      if (named) trackAction('parcel-feedback-contact-reply-shown');
      go('sent');
      // The reader has the parcel: the answer marks it as delivered once it is taken.
      const marks = reason === 'arrived' && offersMark ? delivery : null;
      void deliver({ id, answer: 'wrong', reasons: [reason], asked: 'page' }).then(async (sent) => {
        if (!sent) {
          go('reasons');
          setWord({ say: 'failed' });
          return;
        }
        if (!marks) return;
        const marked = await marks.set(true);
        trackAction('parcel-mark-delivered-answer', marked ? 'success' : 'error');
        if (marked) setMarkedFor(notes);
      });
    },
    notReceived() {
      if (!missing) return;
      const id = crypto.randomUUID();
      given.current = { sheet: 'missing', id, page: missing.page };
      go('missing');
      void deliver({ id, answer: 'not_received', pageSaid: missing.page, asked: 'page' }).then((sent) => {
        if (sent) return;
        go('reasons');
        setWord({ say: 'failed' });
      });
    },
    addNote() {
      if (given.current) setOpen(given.current);
    },
    wrongOnReturn() {
      // The question at the edge of the screen leaves with its buttons: the sheet returns to the standing one.
      place.current?.focus({ preventScroll: true });
      setWord(null);
      setReply(false);
      setOpen({ sheet: 'wrong', id: crypto.randomUUID(), reasons: [], asked: 'back' });
    },
    elsewhere: () => setOpen({ sheet: 'carrier' }),
    // Nothing to send: tomorrow the carrier's site may show it, and the row asks again.
    notYet: () => go('early'),
    async sendWords(reasons, note) {
      const words = note.trim();
      if (open?.sheet === 'missing') {
        if (!words || !await deliver({ id: open.id, answer: 'not_received', pageSaid: open.page, note: words, asked: 'page' }, false)) return false;
        after.current = 'missing-noted';
        return true;
      }
      if (open?.sheet !== 'wrong') return false;
      const sent = await deliver({ id: open.id, answer: 'wrong', reasons: [...reasons], ...(words ? { note: words } : {}), asked: open.asked }, open.asked === 'back');
      if (!sent) return false;
      after.current = 'noted';
      if (open.asked === 'back') setWord({ say: 'back-sent' });
      return true;
    },
    async sendCarrier(name, page) {
      const [who, where] = [name.trim(), page.trim()];
      const sent = await deliver({
        id: crypto.randomUUID(), answer: 'found_elsewhere', ...(who ? { carrierName: who } : {}), ...(where ? { trackingPage: where } : {}), asked: 'page',
      });
      if (sent) after.current = 'named';
      return sent;
    },
    close() {
      setOpen(null);
      const next = after.current;
      after.current = null;
      if (next) setTimeout(() => go(next));
    },
  };
}

function Answers({ yes, no, onYes, onNo }: { yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return <span className="peekfb-answers">
    <button type="button" className="peekfb-pill" onClick={onYes}>{yes}</button>
    <button type="button" className="peekfb-pill" onClick={onNo}>{no}</button>
  </span>;
}

function Said({ children }: { children: ReactNode }) {
  return <p className="peekfb-said" role="status"><Icon name="check" />{children}</p>;
}

/**
 * What to do about a parcel that hasn't come, in the words that fit what the page says: who to ask, and a note after it.
 * For a parcel a scan says delivered, the carrier's own page for a claim or complaint, where its page cites one.
 */
function NextStep({ feedback }: { feedback: ParcelFeedbackState }) {
  const { t } = useI18n();
  const step = feedback.missing;
  const claim = useCarrierClaim(step?.claimants, useGuidePages());
  // The claim link counts as shown once as it appears, as its tap counts as followed.
  const claimHref = claim?.href;
  useEffect(() => { if (claimHref) trackAction('parcel-carrier-claim-shown'); }, [claimHref]);
  if (!step) return <Said>{t('feedback.pip.sent')}</Said>;
  return <>
    <p className="peekfb-next" role="status">{t(MISSING_KEYS[step.page], { carrier: step.carrier })}</p>
    <span className="peekfb-then">
      {step.help && <a className="peekfb-help" href={step.help.href} target="_blank" rel="noopener noreferrer"
        onClick={() => trackAction('parcel-carrier-help')}><span>{t('link.help', { carrier: step.help.carrier })}</span><Icon name="arrow" /></a>}
      {claim && <a className="peekfb-help" href={claim.href} target="_blank" rel="noopener noreferrer"
        onClick={() => trackAction('parcel-carrier-claim')}><span>{t('feedback.missing.claim', { carrier: claim.carrier })}</span><Icon name="arrow" /></a>}
      {feedback.moment === 'missing'
        ? <button type="button" className="peekfb-beside" onClick={feedback.addNote}>{t('feedback.addNote')}</button>
        : <Said>{t('feedback.missing.noted')}</Said>}
    </span>
  </>;
}

/** Pip's reply to a wrong status or estimate: where Peek may be wrong, a note says; a delivery issue, the carrier. */
function ContactReply({ feedback, contact }: { feedback: ParcelFeedbackState; contact: CarrierContact }) {
  const { t } = useI18n();
  return <>
    <p className="peekfb-next" role="status">{t('feedback.contact.reply', { carrier: contact.carrier })}</p>
    <span className="peekfb-then">
      {feedback.moment === 'sent'
        ? <button type="button" className="peekfb-beside" onClick={feedback.addNote}>{t('feedback.addNote')}</button>
        : <Said>{t('feedback.missing.noted')}</Said>}
      <a className="peekfb-help" href={contact.href} target="_blank" rel="noopener noreferrer"
        onClick={() => trackAction('parcel-feedback-contact-reply')}><span>{t('detail.contactCarrier', { carrier: contact.carrier })}</span><Icon name="arrow" /></a>
    </span>
  </>;
}

const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
/** Out, a little past, and back. */
const SPRING = 'cubic-bezier(.34, 1.36, .64, 1)';
const SETTLE = 'cubic-bezier(.22, 1, .36, 1)';
/** Pip's moments of relief: an answer was taken. */
const HAPPY: readonly Moment[] = ['right', 'sent', 'noted'];

/**
 * The first time the question is in view, Pip hops up and what he says opens from beside him; the row rises.
 * Until then it waits out of sight, so nothing is seen to vanish and come back.
 */
function useArrival(stand: RefObject<HTMLDivElement | null>, kind: ParcelFeedbackState['kind'], held: boolean) {
  useLayoutEffect(() => {
    const element = stand.current;
    if (!element?.animate || still()) return;
    const pip = element.querySelector('.small-pip');
    const said = element.querySelector('.peekfb-bubble, .peekfb-ask');
    const moves = [
      pip?.animate({ opacity: [0, 1, 1], transform: ['translateY(10px) scale(.9)', 'translateY(-5px) scale(1.03)', 'none'] },
        { duration: 520, easing: SETTLE, fill: 'backwards' }),
      said?.animate(pip
        ? { opacity: [0, 1], transform: ['scale(.84)', 'none'] }
        : { opacity: [0, 1], transform: ['translateY(10px)', 'none'] }, { duration: 460, delay: pip ? 150 : 0, easing: pip ? SPRING : SETTLE, fill: 'backwards' }),
    ].filter((move): move is Animation => !!move);
    if (!moves.length) return;
    for (const move of moves) move.pause();
    const play = () => { for (const move of moves) move.play(); };
    const box = element.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) {
      play();
      return () => { for (const move of moves) move.cancel(); };
    }
    if (typeof IntersectionObserver === 'undefined') {
      for (const move of moves) move.cancel();
      return;
    }
    const watch = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      watch.disconnect();
      play();
    });
    watch.observe(element);
    return () => {
      watch.disconnect();
      for (const move of moves) move.cancel();
    };
  }, [stand, kind, held]);
}

/**
 * The standing question, where the history ends: Pip's for a parcel a carrier answers for, a row for one none was found
 * for. Held back by an answer, it leaves nothing on a page whose menu opens it again (`menu`), and a link to report a
 * problem on one without.
 */
export function FeedbackQuestion({ feedback, menu = false }: { feedback: ParcelFeedbackState; menu?: boolean }) {
  const { t } = useI18n();
  const { kind, moment, place, held } = feedback;
  const stand = useRef<HTMLDivElement>(null);
  // Pip comes when he is asked for, as he does when the page opens on him.
  useArrival(stand, kind, held);
  // What is said after an answer comes in; what the page opened on was simply there.
  const [opened, setOpened] = useState<Moment | null>(moment);
  if (opened !== null && moment !== opened) setOpened(null);
  const moved = opened === null || undefined;

  // The height the question stands at, kept as it changes, for the change an answer brings to grow from.
  const height = useRef(0);
  useLayoutEffect(() => {
    const element = place.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => { height.current = element.offsetHeight; });
    watch.observe(element);
    return () => watch.disconnect();
  }, [place, kind, held]);

  // An answer replaces the buttons it was given with: the bubble or the row grows or shrinks to it from where it
  // stood, the focus stays where the reader was, and what follows is in view. The focus and the scroll wait for a
  // sheet that was over the page to have handed it back.
  const answered = useRef(moment);
  useLayoutEffect(() => {
    const element = place.current;
    if (answered.current === moment || answered.current === 'held' || !element) return;
    const [from, to] = [height.current, element.offsetHeight];
    if (from && from !== to && element.animate && !still()) element.animate({ height: [`${from}px`, `${to}px`] }, { duration: 420, easing: SETTLE });
  }, [moment, place]);
  useEffect(() => {
    const element = place.current;
    if (answered.current === moment) return;
    answered.current = moment;
    element?.focus({ preventScroll: true });
    element?.scrollIntoView?.({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
  }, [moment, place]);
  if (!kind) return null;

  if (kind === 'unknown') {
    return <div ref={stand} className="peekfb">
      <div ref={place} className="peekfb-ask" data-moment={moment} tabIndex={-1}>
        <div key={moment} className="peekfb-say" data-moved={moved}>
          {moment === 'early' ? <Said>{t('feedback.unknown.early')}</Said>
            : moment === 'named' ? <Said>{t('feedback.unknown.sent')}</Said>
              : <>
                <p className="peekfb-question">{t('feedback.unknown.question')}</p>
                <Answers yes={t('feedback.yes')} no={t('feedback.unknown.notYet')} onYes={feedback.elsewhere} onNo={feedback.notYet} />
              </>}
        </div>
      </div>
    </div>;
  }
  if (held) {
    // After an answer that may hide a delivery issue, the carrier to contact, quietly, without Pip.
    const line = feedback.contactLine;
    return menu && !line ? null : <div ref={stand} className="peekfb">
      <div ref={place} className="peekfb-quiet" tabIndex={-1}>
        {line && <a className="peekfb-contact" href={line.href} target="_blank" rel="noopener noreferrer"
          onClick={() => trackAction('parcel-feedback-contact-line')}><span>{t('feedback.contact.line', { carrier: line.carrier })}</span><Icon name="arrow" /></a>}
        {!menu && <button type="button" className="peekfb-report" onClick={feedback.reopen}>{t('feedback.report')}</button>}
      </div>
    </div>;
  }
  return <div ref={stand} className="peekfb">
    <div className="peekfb-pip" data-moment={moment} data-mood={HAPPY.includes(moment) ? 'happy' : undefined} data-contact={feedback.contactReply ? '' : undefined}>
      <SmallPip />
      <div ref={place} className="peekfb-bubble" tabIndex={-1}>
        <div key={moment} className="peekfb-say" data-moved={moved}>
          {moment === 'right' ? <Said>{t('feedback.pip.right')}</Said>
            : moment === 'missing' || moment === 'missing-noted' ? <NextStep feedback={feedback} />
            : feedback.contactReply ? <ContactReply feedback={feedback} contact={feedback.contactReply} />
            : feedback.arrivedMarked ? <>
              <Said>{t('feedback.arrivedMarked')}</Said>
              <button type="button" className="peekfb-beside" onClick={feedback.undoMark}>{t('app.undo')}</button>
            </> : moment === 'sent' || moment === 'noted' ? <>
              <Said>{t('feedback.pip.sent')}</Said>
              {moment === 'sent' && <button type="button" className="peekfb-beside" onClick={feedback.addNote}>{t('feedback.addNote')}</button>}
            </> : moment === 'reasons' ? <>
              <p className="peekfb-question">{t('feedback.whatsOff')}</p>
              <span className="peekfb-chips">
                {feedback.missing && <button type="button" className="peekfb-pill" style={{ '--i': 0 } as CSSProperties}
                  onClick={feedback.notReceived}>{t('feedback.reason.notReceived')}</button>}
                {feedback.reasons.map((reason, index) => <button key={reason} type="button" className="peekfb-pill"
                  style={{ '--i': index + (feedback.missing ? 1 : 0) } as CSSProperties} onClick={() => feedback.pick(reason)}>{t(REASON_KEYS[reason])}</button>)}
              </span>
            </> : <>
              <p className="peekfb-question">{t('feedback.pip.question')}</p>
              <Answers yes={t('feedback.yes')} no={t('feedback.notQuite')} onYes={() => feedback.right('page')} onNo={feedback.notQuite} />
            </>}
        </div>
      </div>
    </div>
  </div>;
}

/** The words of an answer: what is off, picked again, and a note; for a parcel that hasn't come, the note alone. */
function WrongSheet({ feedback, initial, choose = true, dismiss }: {
  feedback: ParcelFeedbackState; initial: readonly ApiParcelFeedbackReason[]; choose?: boolean; dismiss: () => void;
}) {
  const { t } = useI18n();
  const field = useId();
  const [picked, setPicked] = useState(initial);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const left = NOTE_LIMIT - note.length;
  const toggle = (reason: ApiParcelFeedbackReason) => setPicked((current) => current.includes(reason) ? current.filter((one) => one !== reason) : [...current, reason]);
  async function send() {
    setSending(true);
    setFailed(false);
    if (await feedback.sendWords(picked, note)) dismiss();
    else {
      setFailed(true);
      setSending(false);
    }
  }
  return <>
    {choose && <div className="peekfb-chips">
      {feedback.reasons.map((reason) => <button key={reason} type="button" className="peekfb-chip" aria-pressed={picked.includes(reason)} onClick={() => toggle(reason)}>{t(REASON_KEYS[reason])}</button>)}
    </div>}
    <div className={choose ? 'peekfb-field' : 'peekfb-field peekfb-field--first'}>
      <label htmlFor={field}>{t(choose ? 'feedback.note' : 'feedback.missing.note')}</label>
      <textarea id={field} rows={2} maxLength={NOTE_LIMIT} value={note} onChange={(event) => setNote(event.target.value)}
        aria-describedby={left <= NOTE_WARNING ? `${field}-left` : undefined} />
      {left <= NOTE_WARNING && <p id={`${field}-left`} className="peekfb-left">{t('feedback.noteLeft.many', { count: left })}</p>}
    </div>
    {failed && <p className="sheet__error" role="alert">{t('feedback.failed')}</p>}
    <div className="peeks__actions">
      <button type="button" className="button button--primary" disabled={sending || (!picked.length && !note.trim())} onClick={() => void send()}>
        {t(sending ? 'feedback.sending' : 'feedback.send')}
      </button>
    </div>
    <p className="peeks__promise">{t('feedback.promise', { carrier: feedback.carrier })}</p>
  </>;
}

function CarrierSheet({ feedback, dismiss }: { feedback: ParcelFeedbackState; dismiss: () => void }) {
  const { t } = useI18n();
  const field = useId();
  const [who, setWho] = useState('');
  const [where, setWhere] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  async function send() {
    setSending(true);
    setFailed(false);
    if (await feedback.sendCarrier(who, where)) dismiss();
    else {
      setFailed(true);
      setSending(false);
    }
  }
  return <form onSubmit={(event) => { event.preventDefault(); if (!sending && (who.trim() || where.trim())) void send(); }}>
    <div className="peekfb-field peekfb-field--first">
      <label htmlFor={`${field}-who`}>{t('feedback.unknown.who')}</label>
      <input id={`${field}-who`} type="text" maxLength={CARRIER_LIMIT} value={who} onChange={(event) => setWho(event.target.value)} autoComplete="off" />
    </div>
    <div className="peekfb-field">
      <label htmlFor={`${field}-where`}>{t('feedback.unknown.where')}</label>
      {/* An address as the reader has it, with or without its scheme: it is read by a person, never opened. */}
      <input id={`${field}-where`} type="text" inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={PAGE_LIMIT}
        value={where} onChange={(event) => setWhere(event.target.value)} autoComplete="off" />
    </div>
    {failed && <p className="sheet__error" role="alert">{t('feedback.failed')}</p>}
    <div className="peeks__actions">
      <button type="submit" className="button button--primary" disabled={sending || (!who.trim() && !where.trim())}>
        {t(sending ? 'feedback.sending' : 'feedback.send')}
      </button>
    </div>
    <p className="peeks__promise">{t('feedback.unknown.promise')}</p>
  </form>;
}

/** What lies over the page: the question asked on the way back, the sheets, and the words that follow them. */
export function FeedbackOverlays({ feedback }: { feedback: ParcelFeedbackState }) {
  const { t } = useI18n();
  const { open, word } = feedback;
  return <>
    {/* Pip asks this one too. */}
    {word?.say === 'back' && !open && <Toast mark={<SmallPip />} action={<span className="peekfb-toastanswers">
      <button type="button" onClick={() => feedback.right('back')}>{t('feedback.yes')}</button>
      <button type="button" onClick={feedback.wrongOnReturn}>{t('feedback.no')}</button>
    </span>}>
      <strong>{t('feedback.back.question', { site: word.site })}</strong>
    </Toast>}
    {word?.say === 'back-right' && <Toast>{t('feedback.back.right')}</Toast>}
    {word?.say === 'back-sent' && <Toast>{t('feedback.back.sent')}</Toast>}
    {word?.say === 'failed' && <Toast mark={<Glyph name="info" />}>{t('feedback.failed')}</Toast>}
    {open?.sheet === 'wrong' && <Sheet title={t('feedback.whatsOff')} className="peekfb-sheet" onClose={feedback.close}>
      {(dismiss) => <WrongSheet feedback={feedback} initial={open.reasons} dismiss={dismiss} />}
    </Sheet>}
    {open?.sheet === 'missing' && <Sheet title={t('feedback.addNote')} className="peekfb-sheet" onClose={feedback.close}>
      {(dismiss) => <WrongSheet feedback={feedback} initial={[]} choose={false} dismiss={dismiss} />}
    </Sheet>}
    {open?.sheet === 'carrier' && <Sheet title={t('feedback.unknown.title')} className="peekfb-sheet" onClose={feedback.close}>
      {(dismiss) => <CarrierSheet feedback={feedback} dismiss={dismiss} />}
    </Sheet>}
  </>;
}
