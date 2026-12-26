import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../shared/locales/en.json';
import { I18nProvider } from '../i18n';
import { SUPPORTED_LOCALES } from '../lib/locale';
import { userErrorMessage } from '../lib/userMessages';
import { messagesFor } from '../server/requestLocale';
import { createApiRepo } from '../store/apiRepo';
import { ParcelsProvider, useParcels } from '../store/ParcelsContext';
import { MaintenanceStrip } from './MaintenanceStrip';

vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }));

const NOTHING_ANNOUNCED = { planned: false, mode: null, since: null, backAround: null };
const listed = () => Response.json({ packages: [] });
const noAnswer = () => { throw new TypeError('Failed to fetch'); };
/** Cloudflare's own answer while the server is down. */
const cloudflare = () => new Response('error code: 1033', { status: 530, headers: { 'Content-Type': 'text/plain' } });

/** The deliveries' notice, from what the network answers to what the reader is told. */
function List() {
  const { down, error, readAt } = useParcels();
  return <>{down ? <MaintenanceStrip notice={down} at={readAt} /> : <p>{error ?? 'no notice'}</p>}</>;
}

describe('the notice above the deliveries', () => {
  let list: () => Response;
  let edge: () => Response;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date(2026, 10, 17, 9, 5) });
    vi.stubGlobal('fetch', vi.fn(async (path: string) => (path === '/maintenance.json' ? edge() : list())));
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  const start = async () => {
    list = listed;
    render(<ParcelsProvider repo={createApiRepo()}><List /></ParcelsProvider>);
    expect(await screen.findByText('no notice')).toBeVisible();
  };
  /** The reader comes back to the page, which reads the list; then its own quiet retries. */
  const readAgain = async () => { await act(async () => { document.dispatchEvent(new Event('visibilitychange')); await vi.advanceTimersByTimeAsync(0); }); };
  const again = async () => { await act(async () => { await vi.advanceTimersByTimeAsync(60_000); }); };

  it('asks to check the connection when only the reader’s line failed, whether or not the edge can be asked', async () => {
    edge = noAnswer;
    await start();
    list = noAnswer;
    await readAgain();
    expect(screen.getByRole('status')).toHaveTextContent(/^Check your internet connection and try again\. Last checked: 0?9:05(\sAM)?$/);
    // The line is back for the edge's answer, which says nothing of the server: it is still no maintenance.
    edge = () => Response.json(NOTHING_ANNOUNCED);
    await again();
    expect(screen.getByRole('status')).toHaveTextContent(/^Check your internet connection/);
    list = listed;
    await again();
    expect(screen.getByText('no notice')).toBeVisible();
  });

  it('speaks of maintenance once something answers in the server’s place, and keeps to it through a lost request', async () => {
    edge = () => Response.json(NOTHING_ANNOUNCED);
    await start();
    list = cloudflare;
    await readAgain();
    expect(screen.getByRole('status')).toHaveTextContent(/^Peek is down for a few minutes of maintenance\. Your parcels below are from 0?9:05(\sAM)?\.$/);
    list = noAnswer;
    await again();
    expect(screen.getByRole('status')).toHaveTextContent(/^Peek is down for a few minutes of maintenance\./);
  });

  it('speaks of maintenance when the server goes down after the line failed, and when one is announced', async () => {
    edge = noAnswer;
    await start();
    list = noAnswer;
    await readAgain();
    expect(screen.getByRole('status')).toHaveTextContent(/^Check your internet connection/);
    list = cloudflare;
    await again();
    expect(screen.getByRole('status')).toHaveTextContent(/^Peek is down for a few minutes of maintenance\./);
    list = listed;
    await again();
    list = noAnswer;
    edge = () => Response.json({ ...NOTHING_ANNOUNCED, planned: true, mode: 'soft', backAround: new Date(2026, 10, 17, 11, 30).toISOString() });
    await readAgain();
    expect(screen.getByRole('status')).toHaveTextContent(/^Scheduled maintenance, back around 11:30(\sAM)?\./);
  });

  it('says of an action what the list says: the connection, or the maintenance', async () => {
    edge = noAnswer;
    list = listed;
    const repo = createApiRepo();
    const t = (key: string) => (en as Record<string, string>)[key]!;
    const told = async () => userErrorMessage(await repo.list().catch((reason: unknown) => reason), t as never, 'app.loadFailed');
    list = noAnswer;
    expect(await told()).toBe(en['error.connection']);
    list = cloudflare;
    expect(await told()).toBe(en['maintenance.short']);
  });
});

it.each(SUPPORTED_LOCALES)('has the sentence about the connection in %s, with when the list was last checked and without', async (locale) => {
  const messages = messagesFor(locale);
  const notice = { planned: false, backAround: null, unanswered: true } as const;
  const told = (at: string | null) => {
    render(<I18nProvider initialLocale={locale} initialWords={messages}><MaintenanceStrip notice={notice} at={at} /></I18nProvider>);
    const text = screen.getByRole('status').textContent;
    cleanup();
    return text;
  };
  expect(told(null)).toBe(messages['error.connection']);
  const dated = told(new Date().toISOString())!;
  expect(dated.startsWith(messages['error.connection'])).toBe(true);
  expect(dated).toContain(messages['detail.lastChecked'].split('{{date}}')[0]!.trim());
  expect(dated).not.toContain('{{');
});
