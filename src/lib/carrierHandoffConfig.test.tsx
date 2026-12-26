import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import type { ReactElement } from 'react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { CarrierTracker } from '../carriers/CarrierTracker';
import { NumberChecker, type CheckerWords } from '../guides/NumberChecker';
import { takeCarrierHandoff, writeCarrierHandoff } from './carrierHandoff';
import { CARRIER_HANDOFF_BOOTSTRAP, CARRIER_HANDOFF_SHOWN, DOOR_FIELD_ID } from './carrierHandoffConfig';

vi.mock('./analytics', () => ({ trackAction: vi.fn() }));
vi.mock('./landingAhead', () => ({ fetchLandingAhead: vi.fn() }));

// Every number here is fictional.
const NUMBER = '1ZDEMO202600000001';
const words = { label: 'Which carrier?', placeholder: '', action: 'Track', hint: '' } as CheckerWords;
const tracker = <CarrierTracker locale="en" carrier="brt" color="#dc0032" label="Track a BRT parcel" placeholder="" action="Track" note="" />;
/** The submits the browser itself would answer, by opening the landing. */
const opened = vi.fn();

beforeAll(() => {
  window.eval(CARRIER_HANDOFF_BOOTSTRAP);
  window.addEventListener('submit', (event) => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    opened((event.target as HTMLFormElement).getAttribute('action'));
  });
});
afterEach(() => {
  opened.mockClear();
  sessionStorage.clear();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

/** The page as the server sent it, which React has not reached yet. */
function sent(page: ReactElement) {
  const container = document.body.appendChild(document.createElement('div'));
  container.innerHTML = renderToString(page);
  const field = container.querySelector('textarea')!;
  const press = (init: KeyboardEventInit) => field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...init }));
  return { container, field, press, track: container.querySelector('button')! };
}

it('hands what was typed before the page was live to the landing, with the page’s carrier', () => {
  const { field, track } = sent(tracker);
  field.value = ` ${NUMBER} `;
  track.click();
  expect(opened).toHaveBeenCalledExactlyOnceWith('/home');
  expect(takeCarrierHandoff()).toEqual({ text: NUMBER, pick: false, carrier: 'brt' });
});

it('does so for a guide’s number checker, which may name no carrier', () => {
  const { field, track } = sent(<NumberChecker locale="de" words={words} />);
  field.value = NUMBER;
  track.click();
  expect(opened).toHaveBeenCalledExactlyOnceWith('/de');
  expect(takeCarrierHandoff()).toEqual({ text: NUMBER, pick: false });
});

it('tracks on Enter, not on the one that adds a line or picks an input method’s candidate', () => {
  const { field, press } = sent(tracker);
  field.value = NUMBER;
  expect(press({ shiftKey: true })).toBe(true);
  expect(press({ isComposing: true })).toBe(true);
  expect(press({ keyCode: 229 })).toBe(true);
  expect(opened).not.toHaveBeenCalled();
  expect(press({})).toBe(false);
  expect(opened).toHaveBeenCalledOnce();
  expect(takeCarrierHandoff()?.text).toBe(NUMBER);
});

it('stays on the page, in the field, while nothing is typed', () => {
  const { field, track } = sent(tracker);
  field.value = '  ';
  track.click();
  expect(opened).not.toHaveBeenCalled();
  expect(field).toHaveFocus();
});

it('leaves a page that is live, and any other form, to themselves', () => {
  const assign = vi.fn();
  vi.stubGlobal('location', { ...window.location, assign });
  const { container, field, press } = sent(tracker);
  render(tracker, { container, hydrate: true });
  field.value = NUMBER;
  press({});
  expect(assign).toHaveBeenCalledExactlyOnceWith('/home');
  expect(opened).not.toHaveBeenCalled();
  sessionStorage.clear();
  document.body.innerHTML = `<form action="/search"><textarea>${NUMBER}</textarea><button>Search</button></form>`;
  document.querySelector('button')!.click();
  expect(opened).toHaveBeenCalledExactlyOnceWith('/search');
  expect(takeCarrierHandoff()).toBeNull();
});

it('shows a handed number in the landing’s field, and takes nothing', () => {
  const field = document.body.appendChild(document.createElement('textarea'));
  field.id = DOOR_FIELD_ID;
  const shown = () => { window.eval(CARRIER_HANDOFF_SHOWN); return field.value; };
  expect(shown()).toBe('');
  // One whose carrier is to be picked waits for the picker, and one left long ago is not looked up.
  writeCarrierHandoff(NUMBER, Date.now(), { pick: true });
  expect(shown()).toBe('');
  writeCarrierHandoff(NUMBER, Date.now() - 11 * 60_000);
  expect(shown()).toBe('');
  writeCarrierHandoff(NUMBER, Date.now(), { carrier: 'brt' });
  expect(shown()).toBe(NUMBER);
  expect(takeCarrierHandoff()).toEqual({ text: NUMBER, pick: false, carrier: 'brt' });
  // What stands in the field stays.
  writeCarrierHandoff('something else');
  expect(shown()).toBe(NUMBER);
});
