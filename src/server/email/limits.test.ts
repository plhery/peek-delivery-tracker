import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import * as observability from '../observability';
import { SupabaseServiceClient, type OutgoingEmailsToday } from '../supabase';
import {
  emailWatchSettings, FAILED_SENDS_QUERY, forgetEmailLimitReports, OutgoingEmailWatch, REPORT_EVERY_MS, reportEmailLimit, WATCH_EVERY_MS,
} from './limits';

// Synthetic values only: no account, address or network stands behind them.
const start = new Date('2026-12-06T18:00:00Z');
const loki = 'http://loki.example:3100';

let reported: MockInstance<typeof observability.captureOutgoingEmailLimit>;
let client: SupabaseServiceClient;
let today: MockInstance<SupabaseServiceClient['outgoingEmailsToday']>;
let clock: Date;

beforeEach(() => {
  forgetEmailLimitReports();
  reported = vi.spyOn(observability, 'captureOutgoingEmailLimit').mockReturnValue(null);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  client = new SupabaseServiceClient('https://database.example', 'test-service-key');
  today = vi.spyOn(client, 'outgoingEmailsToday').mockResolvedValue({ deliverySent: 40, signInCodes: 10, passedAt: null });
  clock = start;
});
afterEach(() => { vi.restoreAllMocks(); });

const minutes = (count: number) => new Date(start.getTime() + count * 60_000);
const nanoseconds = (time: Date) => String(BigInt(time.getTime()) * 1_000_000n);
const sends = (passedAt: Date | null, deliverySent = 70, signInCodes = 11): OutgoingEmailsToday => ({ deliverySent, signInCodes, passedAt });

/** Loki's answer to the failed sends' query: one stream per set of fields, each line a failed send of a code to `reader`. */
function lokiAnswer(streams: { error: string; lines: number; reader?: string }[]) {
  return vi.fn<typeof fetch>(async () => Response.json({
    status: 'success',
    data: {
      resultType: 'streams',
      result: streams.map(({ error, lines, reader = 'sam.reader@example.com' }) => ({
        stream: { app: 'delivery-tracker-auth', path: '/otp', status: '500', error, auth_event_actor_username: reader, remote_addr: '192.0.2.7' },
        values: Array.from({ length: lines }, (_, index) => [nanoseconds(new Date(start.getTime() + index)), '{"msg":"request completed"}']),
      })),
    },
  }));
}

function watch(fetcher: typeof fetch = lokiAnswer([]), lokiUrl: string | null = loki) {
  return new OutgoingEmailWatch(client, { warningPerDay: 80, counted: 'all', lokiUrl }, fetcher, () => clock);
}

describe('a limit on outgoing emails', () => {
  it('is reported at most once an hour for each kind', () => {
    const now = start.getTime();
    expect(reportEmailLimit('service_cap', { emails: 2 }, now)).toBe(true);
    expect(reportEmailLimit('service_cap', { emails: 5 }, now + REPORT_EVERY_MS - 1)).toBe(false);
    expect(reportEmailLimit('account_cap', { emails: 1 }, now + 1)).toBe(true);
    expect(reportEmailLimit('service_cap', { emails: 1 }, now + REPORT_EVERY_MS)).toBe(true);
    expect(reported.mock.calls).toEqual([
      ['service_cap', { emails: 2 }], ['account_cap', { emails: 1 }], ['service_cap', { emails: 1 }],
    ]);
  });

  it('reads its warning line and Loki from the settings, and keeps the defaults for a bad value', () => {
    expect(emailWatchSettings({})).toEqual({ warningPerDay: 80, counted: 'all', lokiUrl: null });
    expect(emailWatchSettings({ OUTGOING_EMAILS_WARNING_PER_DAY: '400', LOKI_URL: `${loki}/` }))
      .toEqual({ warningPerDay: 400, counted: 'all', lokiUrl: loki });
    expect(emailWatchSettings({ OUTGOING_EMAILS_WARNING_PER_DAY: 'many', LOKI_URL: 'loki:3100' }))
      .toEqual({ warningPerDay: 80, counted: 'all', lokiUrl: null });
  });

  it('counts one kind of email when the settings name it, and both for any other word', () => {
    expect(emailWatchSettings({ OUTGOING_EMAILS_WARNING_COUNTS: ' sign_in_codes ' }).counted).toBe('sign_in_codes');
    expect(emailWatchSettings({ OUTGOING_EMAILS_WARNING_COUNTS: 'delivery_emails' }).counted).toBe('delivery_emails');
    expect(emailWatchSettings({ OUTGOING_EMAILS_WARNING_COUNTS: 'codes' }).counted).toBe('all');
  });
});

describe("the watch on a day's sends", () => {
  it('warns once on the day the line is passed', async () => {
    const watcher = watch();
    clock = minutes(10);
    await watcher.look();
    expect(today).toHaveBeenLastCalledWith(80, 'all');
    expect(reported).not.toHaveBeenCalled();

    today.mockResolvedValue(sends(minutes(15)));
    clock = minutes(20);
    await watcher.look();
    expect(reported).toHaveBeenCalledExactlyOnceWith('day_warning', {
      line: 80, counted: 'all', sent: 81, delivery_sent: 70, sign_in_codes: 11, passed_at: minutes(15).toISOString(),
    });
    // The rest of the day it is not asked again.
    clock = minutes(30);
    await watcher.look();
    expect(today).toHaveBeenCalledTimes(2);
    // The next day is watched again.
    clock = new Date('2026-12-07T00:05:00Z');
    today.mockResolvedValue(sends(new Date('2026-12-07T00:01:00Z')));
    await watcher.look();
    expect(reported).toHaveBeenCalledTimes(2);
  });

  it('counts the one kind whose mail service has the allowance, when the two kinds go through two services', async () => {
    const codes = new OutgoingEmailWatch(client, { warningPerDay: 80, counted: 'sign_in_codes', lokiUrl: null }, fetch, () => clock);
    today.mockResolvedValue(sends(minutes(5), 300, 81));
    clock = minutes(10);
    await codes.look();
    expect(today).toHaveBeenLastCalledWith(80, 'sign_in_codes');
    expect(reported).toHaveBeenCalledExactlyOnceWith('day_warning', {
      line: 80, counted: 'sign_in_codes', sent: 81, delivery_sent: 300, sign_in_codes: 81, passed_at: minutes(5).toISOString(),
    });

    reported.mockClear();
    const emails = new OutgoingEmailWatch(client, { warningPerDay: 80, counted: 'delivery_emails', lokiUrl: null }, fetch, () => clock);
    today.mockResolvedValue(sends(minutes(5), 81, 300));
    await emails.look();
    expect(today).toHaveBeenLastCalledWith(80, 'delivery_emails');
    expect(reported).toHaveBeenCalledExactlyOnceWith('day_warning', expect.objectContaining({ counted: 'delivery_emails', sent: 81 }));
  });

  it('stays quiet when the line was passed before the server started, which the one before it warned of', async () => {
    today.mockResolvedValue(sends(minutes(-12)));
    const watcher = watch();
    clock = minutes(1);
    await watcher.look();
    expect(reported).not.toHaveBeenCalled();
    clock = minutes(11);
    await watcher.look();
    expect(today).toHaveBeenCalledOnce();
  });

  it('warns when the line was passed while the server was being replaced', async () => {
    today.mockResolvedValue(sends(minutes(-5)));
    clock = minutes(1);
    await watch().look();
    expect(reported).toHaveBeenCalledExactlyOnceWith('day_warning', expect.objectContaining({ sent: 81 }));
  });
});

describe('the watch on sign-in codes Auth could not send', () => {
  it("reports them once, with Auth's words but never a reader's network", async () => {
    const fetcher = lokiAnswer([
      { error: '500: Error sending magic link email', lines: 2 },
      { error: '500: Error sending confirmation email', lines: 1 },
    ]);
    const watcher = watch(fetcher);
    clock = minutes(10);
    await watcher.look();
    const url = new URL(String(fetcher.mock.calls[0]![0]));
    expect(url.origin + url.pathname).toBe(`${loki}/loki/api/v1/query_range`);
    expect(url.searchParams.get('query')).toBe(FAILED_SENDS_QUERY);
    // From the end of the look before a start, a minute early for lines that arrive late, to now, in nanoseconds.
    expect(url.searchParams.get('start')).toBe(nanoseconds(new Date(start.getTime() - WATCH_EVERY_MS - 60_000)));
    expect(url.searchParams.get('end')).toBe(nanoseconds(minutes(10)));
    expect(reported).toHaveBeenCalledExactlyOnceWith('sign_in_send', {
      failed_sends: 3,
      since: new Date(start.getTime() - WATCH_EVERY_MS - 60_000).toISOString(),
      errors: '500: Error sending magic link email | 500: Error sending confirmation email',
    });
    expect(JSON.stringify(reported.mock.calls)).not.toContain('192.0.2.7');

    // The next look starts where this one ended, a minute early; within the hour it reports nothing more.
    clock = minutes(20);
    await watcher.look();
    expect(new URL(String(fetcher.mock.calls[1]![0])).searchParams.get('start')).toBe(nanoseconds(minutes(9)));
    expect(reported).toHaveBeenCalledOnce();
  });

  it("counts an address the mail service refused as the sender's typo, not a code Auth could not send", async () => {
    const logged = vi.spyOn(observability, 'logOperationalEvent');
    // Resend's answer for an address at a domain kept for examples, and an SMTP server's for a mailbox that does not exist.
    const typos = lokiAnswer([
      { error: '500: Error sending confirmation email: 550 Invalid `to` field. Please use our testing email address instead of domains like `example.com`.', lines: 2 },
      { error: '500: Error sending magic link email: 550 5.1.1 The email account that you tried to reach does not exist', lines: 1 },
      // Resend's answer for an address it cannot read as one, such as a mistyped domain.
      { error: '500: Error sending magic link email: gomail: could not send email 1: 550 "Invalid recipient address. The email address needs to follow the `email@example.com` format."', lines: 1 },
    ]);
    clock = minutes(10);
    await watch(typos).look();
    expect(reported).not.toHaveBeenCalled();
    expect(logged).toHaveBeenCalledWith('sign_in_sends_address_refused', { refused: 4 }, 'info');
    expect(logged).not.toHaveBeenCalledWith('sign_in_sends_failed', expect.anything(), expect.anything());

    // Beside a send that failed for Peek's side, such as the mail service refusing Peek's own sender, only that one counts.
    const mixed = lokiAnswer([
      { error: '500: Error sending magic link email: 550 Invalid `to` field.', lines: 1 },
      { error: '500: Error sending magic link email: 550 5.1.8 Bad sender address', lines: 2 },
    ]);
    await watch(mixed).look();
    expect(reported).toHaveBeenCalledExactlyOnceWith('sign_in_send', expect.objectContaining({
      failed_sends: 2,
      errors: '500: Error sending magic link email: 550 5.1.8 Bad sender address',
    }));
  });

  it("counts an address Auth's own mailer cannot read as the sender's typo, unless it is Peek's own", async () => {
    const logged = vi.spyOn(observability, 'logOperationalEvent');
    const unreadable = (address: string, why: string) =>
      `gomail: could not send email 1: gomail: invalid address "${address}": mail: ${why}`;
    const typos = lokiAnswer([
      { error: unreadable('.sam.reader@mailprovider', "missing '@' or angle-addr"), lines: 1, reader: '.sam.reader@mailprovider' },
      { error: unreadable('sam..reader@example.com', 'double dot in atom'), lines: 2, reader: 'sam..reader@example.com' },
    ]);
    clock = minutes(10);
    await watch(typos).look();
    expect(reported).not.toHaveBeenCalled();
    expect(logged).toHaveBeenCalledExactlyOnceWith('sign_in_sends_address_refused', { refused: 3 }, 'info');

    // The address the emails come from, mistyped in Auth's settings: no code goes out until it is mended.
    const sender = lokiAnswer([{ error: unreadable('codes.@peek.example', 'trailing dot in atom'), lines: 4 }]);
    await watch(sender).look();
    expect(reported).toHaveBeenCalledExactlyOnceWith('sign_in_send', expect.objectContaining({ failed_sends: 4 }));
  });

  it('leaves out every address that Auth or the mail service quotes', async () => {
    const logged = vi.spyOn(observability, 'logOperationalEvent');
    const fetcher = lokiAnswer([
      { error: 'gomail: could not send email 1: 552 5.2.2 <sam.reader@example.com>: mailbox full', lines: 1 },
      { error: "gomail: could not send email 1: 552 5.2.2 <pat.o'reader@example.com>: mailbox full", lines: 1, reader: "pat.o'reader@example.com" },
      { error: 'gomail: could not send email 1: 451 "robin+peek@example.com" deferred, ask postmaster@mail.example', lines: 1, reader: 'robin+peek@example.com' },
      // Longer than the report keeps, with the address where it is cut.
      { error: `${'deferred '.repeat(21)}for alex.reader@example.com`, lines: 1, reader: 'alex.reader@example.com' },
    ]);
    clock = minutes(10);
    await watch(fetcher).look();
    const errors = 'gomail: could not send email 1: 552 5.2.2 <(address)>: mailbox full'
      + ' | gomail: could not send email 1: 451 "(address)" deferred, ask (address)'
      + ` | ${'deferred '.repeat(21)}for (addres`;
    expect(reported).toHaveBeenCalledExactlyOnceWith('sign_in_send', expect.objectContaining({ failed_sends: 4, errors }));
    expect(logged).toHaveBeenCalledExactlyOnceWith('sign_in_sends_failed', { failed: 4, errors }, 'error');
  });

  it('looks for nothing without Loki, and one failing part does not stop the other', async () => {
    const fetcher = lokiAnswer([{ error: '500: Error sending magic link email', lines: 1 }]);
    clock = minutes(10);
    await watch(fetcher, null).look();
    expect(fetcher).not.toHaveBeenCalled();

    today.mockRejectedValue(new Error('database unavailable'));
    await watch(fetcher).look();
    expect(reported).toHaveBeenCalledExactlyOnceWith('sign_in_send', expect.objectContaining({ failed_sends: 1 }));

    const down = vi.fn<typeof fetch>(async () => new Response('', { status: 502 }));
    today.mockResolvedValue(sends(minutes(9)));
    forgetEmailLimitReports();
    reported.mockClear();
    await watch(down).look();
    expect(reported).toHaveBeenCalledExactlyOnceWith('day_warning', expect.objectContaining({ sent: 81 }));
  });
});
