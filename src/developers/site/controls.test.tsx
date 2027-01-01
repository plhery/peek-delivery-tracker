import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readableAddress, scrambledAddress } from '../../lib/mailLinkConfig';
import { Choice, ChoiceSwitch, When } from './Choice';
import { CopyButton } from './CopyButton';
import { NoDeveloper } from './NoDeveloper';
import { contactOf } from './support';
import { WriteToPeek } from './WriteToPeek';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('a choice for a page', () => {
  it('holds for everything below it, and hides the rest', () => {
    render(<Choice first="node">
      <ChoiceSwitch label="Language" options={[{ value: 'node', label: 'Node' }, { value: 'php', label: 'PHP' }]} />
      <When is="node">first in Node</When><When is="php">first in PHP</When>
      <When is="node" inline>second in Node</When><When is="php" inline>second in PHP</When>
    </Choice>);
    expect(screen.getByText('first in PHP')).not.toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'PHP' }));
    for (const words of ['first in PHP', 'second in PHP']) expect(screen.getByText(words)).toBeVisible();
    for (const words of ['first in Node', 'second in Node']) expect(screen.getByText(words)).not.toBeVisible();
    expect(screen.getByRole('button', { name: 'PHP' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Node' })).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('a copy button', () => {
  const press = () => act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Copy the code' })); });

  it('copies its text and says so for a moment', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<CopyButton text="curl" what="the code">{null}</CopyButton>);
    await press();
    expect(writeText).toHaveBeenCalledWith('curl');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
    act(() => { vi.advanceTimersByTime(2_000); });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('says what to do where the browser refuses', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: async () => { throw new Error('refused'); } } });
    render(<CopyButton text="curl" what="the code">{null}</CopyButton>);
    await press();
    expect(screen.getByRole('status')).toHaveTextContent('Select it to copy');
  });
});

describe('writing to Peek', () => {
  const contact = { mail: scrambledAddress('someone@example.test'), page: '/support.html' };

  it('reads back the address a page carries scrambled', () => {
    expect(readableAddress(contact.mail)).toBe('someone@example.test');
  });

  it('leads to the help page until the page runs, then to a mail', () => {
    const served = renderToString(<WriteToPeek contact={contact} />);
    expect(served).toContain('href="/support.html"');
    expect(served).not.toContain('someone');
    render(<WriteToPeek contact={contact} subject="More than 10,000 parcels" />);
    expect(screen.getByRole('link', { name: 'someone@example.test' })).toHaveAttribute('href', 'mailto:someone@example.test?subject=More%20than%2010%2C000%20parcels');
  });

  it('leads to the code’s issues on a site without a help page', () => {
    render(<WriteToPeek contact={contactOf({ legalPages: false, source: 'https://example.test/code' })} />);
    expect(screen.getByRole('link', { name: 'Write to Peek' })).toHaveAttribute('href', 'https://example.test/code/issues');
  });

  it('names what the shop runs on', () => {
    render(<NoDeveloper contact={contact} />);
    const subject = () => decodeURIComponent(screen.getByRole('link').getAttribute('href')!.split('subject=')[1]!);
    expect(subject()).toBe('A plugin for WooCommerce');
    fireEvent.click(screen.getByRole('radio', { name: 'Shopify' }));
    expect(subject()).toBe('A plugin for Shopify');
    fireEvent.click(screen.getByRole('radio', { name: 'Something else' }));
    expect(subject()).toBe('A plugin for my shop');
  });
});
