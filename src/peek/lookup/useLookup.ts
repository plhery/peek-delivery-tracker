import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { type AddFailure, trackAction } from '../../lib/analytics';
import { useDevicePostcode } from '../../lib/devicePostcode';
import { countHouseNumberGiven } from '../../lib/houseNumberAsk';
import type { GivenPostcode } from '../../lib/postcodeMemory';
import { useTypingPause } from '../../lib/typingPause';
import { changeParcelCarrier, detectCarrierPublic, lookupParcel, ParcelLinkError, parcelLinkErrorKey, type ParcelLookup } from '../links';
import { recentFor, useRecents } from '../recents';
import { openParcelLink } from '../route';
import type { DoorWorks } from './doorCode';
import type { DeviceParcel, LookupEvent, LookupJob, LookupState, LookupTrouble, Survey } from './machine';
import { initialLookup, RESTING_SURVEY, secondsLeft } from './resting';
import { LookupVerificationError } from './verification';

/** How long the carriers get to answer before the door stops waiting for them. The first check asks them again. */
export const ASK_PATIENCE_MS = 25_000;
/** The recognise beat: the label prints and the carrier's colour rises before the parcel's page takes over. */
export const RECOGNISE_BEAT_MS = 250;
/** When a refusal names no delay. */
const DEFAULT_RETRY_SECONDS = 60;
/** The hand-over replaces the door; a door still standing after this takes the field back. */
const HAND_OVER_MS = 3_000;

function troubleOf(error: unknown, now: number): LookupTrouble {
  if (error instanceof LookupVerificationError) return { kind: 'verification', reason: error.reason };
  if (!(error instanceof ParcelLinkError)) return { kind: 'server' };
  if (error.kind === 'burst') return { kind: 'burst', until: now + (error.retryAfterSeconds ?? DEFAULT_RETRY_SECONDS) * 1_000 };
  if (error.kind === 'daily' || error.kind === 'offline') return { kind: error.kind };
  if (error.kind === 'validation') return { kind: 'validation', message: parcelLinkErrorKey(error) };
  return { kind: error.down?.unanswered ? 'unanswered' : 'server' };
}

/** A lookup's trouble as `parcel-lookup` names it, in the words of every failed Add ([ANALYTICS.md](../../../docs/ANALYTICS.md)). */
const WHY: Record<LookupTrouble['kind'], AddFailure> = {
  burst: 'limit', daily: 'limit', offline: 'offline', unanswered: 'offline', server: 'server', verification: 'check', validation: 'refused',
};

const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
const NO_PARCELS: DeviceParcel[] = [];
const NO_POSTCODES: readonly GivenPostcode[] = [];
const noPostcodes = () => NO_POSTCODES;
const noChanges = () => () => undefined;
const rest = (milliseconds: number) => new Promise<void>((resolve) => { setTimeout(resolve, milliseconds); });

/** A lookup of this device's whose carrier is being chosen at the door: its number goes to that link, not to a new one. */
export interface Relinking {
  id: string;
  number: string;
}

export interface Lookup {
  state: LookupState;
  found: Survey;
  /** Whole seconds until the next lookup may go; 0 when nothing holds it. */
  retryIn: number;
  send(event: LookupEvent): void;
}

/**
 * Runs the front door's lookup: the state machine, and around it the three
 * things that take time: asking the carriers, the lookup itself, and the
 * countdown of a refusal. Each request is started by the event that calls for
 * it and happens once. A number the device already follows opens its link,
 * which `onOpened` hears of; a copy no longer updated is looked up again.
 *
 * What reads the field (`works`) is fetched after the page: until it is here,
 * the lookup stands as an empty field's, and takes no event.
 */
export function useLookup(
  works: DoorWorks | undefined, onTracked: (lookup: ParcelLookup) => void, relinking?: { readonly current: Relinking | null }, onOpened?: (id: string) => void,
): Lookup {
  const recents = useRecents();
  const device = useMemo<DeviceParcel[]>(() => works ? recents.flatMap(({ id, frozen, snapshot: { parcel } }) =>
    parcel.trackingNumber && !frozen ? [{ id, number: works.normalizeTrackingNumber(parcel.trackingNumber), carrier: parcel.carrier }] : []) : NO_PARCELS, [recents, works]);
  const given = useSyncExternalStore(works?.postcodeStore.subscribe ?? noChanges, works?.postcodeStore.read ?? noPostcodes, noPostcodes);
  // The delivery postcode saved in this device's Settings first, as an account's is, then the ones it gave carriers.
  const kept = useDevicePostcode();
  const postcodes = useMemo<readonly GivenPostcode[]>(
    () => kept ? [{ carrier: null, postcode: kept.postcode, country: kept.country }, ...given] : given, [kept, given]);
  const [state, setState] = useState(() => works ? initialLookup('', works.deviceCountry(), works.deviceRegion()) : initialLookup());
  const [retryIn, setRetryIn] = useState(0);
  // The requests outlive a render: they read and move the latest state, not the one they started from.
  const live = useRef({ state, works, placed: Boolean(works), device, postcodes, onTracked, relinking, onOpened });
  useEffect(() => {
    live.current.works = works; live.current.device = device; live.current.postcodes = postcodes; live.current.onTracked = onTracked;
    live.current.relinking = relinking; live.current.onOpened = onOpened;
  });
  const asking = useRef<{ number: string; stop: () => void } | null>(null);
  const working = useRef<{ job: LookupJob; stop: () => void } | null>(null);
  const ticking = useRef<ReturnType<typeof setInterval> | null>(null);
  // The browser check its reader just saw fail as the carriers were asked: the lookup that follows makes no other one.
  const failedCheck = useRef<LookupVerificationError | null>(null);
  const sendRef = useRef<(event: LookupEvent) => void>(() => undefined);

  const send = useCallback((event: LookupEvent) => {
    const { works } = live.current;
    if (!works) return;
    // A lookup that stood before what reads the field was here did not know the device's country: it starts from it.
    if (!live.current.placed) {
      live.current.placed = true;
      live.current.state = { ...live.current.state, region: works.deviceCountry(), dialling: works.deviceRegion() };
    }
    const previous = live.current.state;
    const next = works.lookupStep(previous, event, live.current.device, live.current.postcodes);
    if (next === previous) return;
    live.current.state = next;
    setState(next);
    // The number is looked up without its reader asking again.
    if (event.type === 'checked') trackAction('door-verification-late');
    const dispatch = sendRef.current;

    // Ask the carriers about the number the state now wants asked, and nobody about any other.
    const { ask, askTyped } = works.survey(next, live.current.device, live.current.postcodes);
    if (asking.current?.number !== ask) {
      asking.current?.stop();
      asking.current = null;
      if (ask) {
        const controller = new AbortController();
        const answer = (value = works.unanswered(ask)) => { if (!controller.signal.aborted) dispatch({ type: 'answer', answer: value }); };
        const patience = setTimeout(() => { answer(); controller.abort(); }, ASK_PATIENCE_MS);
        asking.current = { number: ask, stop: () => { clearTimeout(patience); controller.abort(); } };
        // A refusal or a failure degrades quietly: the lookup works without the answer.
        detectCarrierPublic(askTyped ?? ask, controller.signal, works.startsDeviceParcel(ask, live.current.device), next.hint ?? undefined)
          .then(answer, (error: unknown) => {
            failedCheck.current = error instanceof LookupVerificationError && error.seen ? error : null;
            answer();
            failedCheck.current = null;
          }).finally(() => clearTimeout(patience));
      }
    }

    const job = next.job;
    if (job !== working.current?.job) {
      working.current?.stop();
      working.current = null;
      if (job?.type === 'open') {
        // No lookup: the number was typed again, on the door or a carrier's page, to see the parcel it follows here.
        trackAction('parcel-lookup-existing');
        live.current.onOpened?.(job.id);
        openParcelLink(job.id);
        dispatch({ type: 'done' });
      } else if (job) {
        const controller = new AbortController();
        let handOver: ReturnType<typeof setTimeout> | undefined;
        working.current = { job, stop: () => { clearTimeout(handOver); controller.abort(); } };
        const beat = still() ? Promise.resolve() : rest(RECOGNISE_BEAT_MS);
        // The number of a lookup whose carrier is being chosen moves that link, with the key this device holds for it.
        const relinked = live.current.relinking?.current;
        const key = relinked?.number === works.normalizeTrackingNumber(job.input.trackingNumber) ? recentFor(relinked.id)?.key : null;
        const action = key ? 'parcel-link-choose-carrier' : 'parcel-lookup';
        (failedCheck.current ? Promise.reject<ParcelLookup>(failedCheck.current)
          : relinked && key ? changeParcelCarrier(relinked.id, key, job.input, controller.signal) : lookupParcel(job.input, controller.signal)).then(async (lookup) => {
          await beat;
          if (controller.signal.aborted) return;
          trackAction(action, 'success');
          if (job.houseNumber) countHouseNumberGiven('door');
          // The postcode it was given is kept apart from the parcel, with its country, for the next one.
          if (job.input.carrier && job.input.dpdPostcode) {
            works.rememberPostcode(job.input.carrier, job.input.dpdPostcode, job.input.dpdPostcodeCountry);
          }
          live.current.onTracked(lookup);
          // The hand-over can close the door at once, which stops the job: nothing is left to take the field back.
          if (!controller.signal.aborted) handOver = setTimeout(() => dispatch({ type: 'done' }), HAND_OVER_MS);
        }, (error: unknown) => {
          if (controller.signal.aborted) return;
          const trouble = troubleOf(error, Date.now());
          trackAction(action, 'error', undefined, key ? undefined : WHY[trouble.kind]);
          dispatch({ type: 'failed', trouble });
        });
      }
    }

    // The countdown is the button's own text: it runs while a refusal holds lookups back.
    const trouble = next.trouble;
    if (trouble !== previous.trouble) {
      if (ticking.current) clearInterval(ticking.current);
      ticking.current = null;
      setRetryIn(secondsLeft(trouble, Date.now()));
      if (trouble?.kind === 'burst') {
        ticking.current = setInterval(() => {
          const left = secondsLeft(trouble, Date.now());
          setRetryIn(left);
          if (left <= 0) dispatch({ type: 'cooled' });
        }, 250);
      }
    }
  }, []);
  useEffect(() => { sendRef.current = send; }, [send]);

  useTypingPause(state.text, useCallback((text: string) => send({ type: 'pause', text }), [send]));

  useEffect(() => {
    const online = () => send({ type: 'online' });
    window.addEventListener('online', online);
    return () => {
      window.removeEventListener('online', online);
      asking.current?.stop();
      working.current?.stop();
      if (ticking.current) clearInterval(ticking.current);
      asking.current = working.current = ticking.current = null;
    };
  }, [send]);

  const found = useMemo(() => works ? works.survey(state, device, postcodes) : RESTING_SURVEY, [works, state, device, postcodes]);
  return { state, found, retryIn, send };
}
