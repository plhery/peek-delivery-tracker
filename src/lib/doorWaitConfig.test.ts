import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { takeCarrierHandoff, writeCarrierHandoff } from './carrierHandoff';
import { DOOR_FIELD_ID } from './carrierHandoffConfig';
import { DOOR_BOOTSTRAP, DOOR_WAIT_ATTRIBUTE, DOOR_WAIT_NUMBER } from './doorWaitConfig';

// Every number here is fictional.
const NUMBER = '1ZDEMO202600000001';
let field: HTMLTextAreaElement;
let track: HTMLButtonElement;
const wait = () => document.documentElement.getAttribute(DOOR_WAIT_ATTRIBUTE);

function serve() {
  document.body.innerHTML = `<form><textarea id="${DOOR_FIELD_ID}"></textarea><button>Track</button></form><form id="other"><textarea></textarea></form>`;
  field = document.querySelector('textarea')!;
  track = document.querySelector('button')!;
  window.eval(DOOR_BOOTSTRAP);
}
function type(text: string) {
  field.value = text;
  field.dispatchEvent(new InputEvent('input', { bubbles: true }));
}
const enter = (more: KeyboardEventInit = {}) => field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...more }));

beforeEach(() => vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false }))));
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
  document.documentElement.removeAttribute(DOOR_WAIT_ATTRIBUTE);
});

it('takes for a number what is written like one, words and links aside', () => {
  for (const text of [NUMBER, 'RR 123 456 785 CH', '112-0000000-0000000', '0034 0434 1610 9404 2557']) expect(text).toMatch(DOOR_WAIT_NUMBER);
  for (const text of [`UPS ${NUMBER}`, `${NUMBER} and ${NUMBER}`, `${NUMBER}\n${NUMBER}`, `https://example.com/${NUMBER}`, 'my parcel']) expect(text).not.toMatch(DOOR_WAIT_NUMBER);
});

describe('the script behind the landing’s field', () => {
  it('shows a handed number with its wait, and takes nothing', () => {
    serve();
    expect([field.value, wait()]).toEqual(['', null]);
    // One whose carrier is to be picked waits for the picker, and one left long ago is not looked up.
    writeCarrierHandoff(NUMBER, Date.now(), { pick: true });
    serve();
    expect([field.value, wait()]).toEqual(['', null]);
    writeCarrierHandoff(NUMBER, Date.now() - 11 * 60_000);
    serve();
    expect([field.value, wait()]).toEqual(['', null]);
    writeCarrierHandoff(NUMBER, Date.now(), { carrier: 'brt' });
    serve();
    expect([field.value, wait()]).toEqual([NUMBER, 'number']);
    expect(takeCarrierHandoff()).toEqual({ text: NUMBER, pick: false, carrier: 'brt' });
    writeCarrierHandoff(`Your parcel ${NUMBER} is on its way: https://example.com`);
    serve();
    expect(wait()).toBe('text');
  });

  it('waits with what is tracked before the page is live, until it is changed', () => {
    serve();
    type(NUMBER);
    expect(wait()).toBeNull();
    track.click();
    expect(wait()).toBe('number');
    type(`${NUMBER}2`);
    expect(wait()).toBeNull();
    // A new line in a message takes Shift, and an input method's Enter picks its word.
    enter({ shiftKey: true });
    enter({ isComposing: true });
    expect(wait()).toBeNull();
    enter();
    expect(wait()).toBe('number');
  });

  it('leads to the field when there is nothing to track', () => {
    serve();
    type('  ');
    track.click();
    expect(wait()).toBeNull();
    expect(field).toHaveFocus();
  });

  it('puts the keyboard away on a touch screen alone', () => {
    serve();
    type(NUMBER);
    field.focus();
    enter();
    expect(field).toHaveFocus();
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: query === '(pointer: coarse)' })));
    enter();
    expect(field).not.toHaveFocus();
  });

  it('leaves a page that is live, and any other form, to themselves', () => {
    serve();
    type(NUMBER);
    document.querySelector('form')!.addEventListener('submit', (event) => event.preventDefault());
    track.click();
    expect(wait()).toBeNull();
    const elsewhere = new SubmitEvent('submit', { bubbles: true, cancelable: true });
    document.querySelector('#other')!.dispatchEvent(elsewhere);
    expect(elsewhere.defaultPrevented).toBe(false);
    expect(wait()).toBeNull();
  });
});
