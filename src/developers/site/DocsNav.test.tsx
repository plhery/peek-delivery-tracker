import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DocsNav } from './DocsNav';

const SECTIONS = [{ id: 'start', title: 'Your first parcel' }, { id: 'send', title: 'Send a parcel' }, { id: 'test', title: 'Test parcels' }, { id: 'keeps', title: 'What Peek keeps' }];
/** Where each section's title stands in the window, which is 800 high over a page of 4,000. */
let tops: Record<string, number>;

beforeEach(() => {
  tops = { start: 100, send: 900, test: 3_000, keeps: 3_400 };
  vi.stubGlobal('requestAnimationFrame', (run: () => void) => { run(); return 0; });
  vi.stubGlobal('innerHeight', 800);
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(4_000);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect(this: HTMLElement) { return { top: (tops[this.id] ?? 0) - window.scrollY } as DOMRect; });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); window.location.hash = ''; });

const scrollTo = (y: number) => act(() => { vi.stubGlobal('scrollY', y); window.dispatchEvent(new Event('scroll')); });
const read = () => screen.getAllByRole('link').filter((link) => link.hasAttribute('aria-current')).map((link) => link.textContent);
const page = (carriers = false) => render(<><DocsNav sections={SECTIONS} carriers={carriers} />{!carriers && SECTIONS.map(({ id }) => <section key={id} id={id} />)}</>);

describe('the docs’ list of contents', () => {
  it('follows the reader down the page', () => {
    page();
    scrollTo(0);
    expect(read()).toEqual(['Your first parcel']);
    scrollTo(700);
    expect(read()).toEqual(['Your first parcel']);
    scrollTo(800);
    expect(read()).toEqual(['Send a parcel']);
  });

  it('marks the one that was asked for at the foot, where none of the last can reach the top', () => {
    page();
    scrollTo(3_200);
    expect(read()).toEqual(['What Peek keeps']);
    window.location.hash = 'test';
    tops.test = 3_300;
    scrollTo(3_200);
    expect(read()).toEqual(['Test parcels']);
  });

  it('folds on a phone, and again once a section is chosen', () => {
    page();
    const button = screen.getByRole('button', { name: 'On this page' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('link', { name: 'Send a parcel' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('leads back to the docs from the carriers’ page', () => {
    page(true);
    expect(read()).toEqual(['Carriers']);
    expect(screen.getByRole('link', { name: 'Send a parcel' })).toHaveAttribute('href', '/developers/docs#send');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
