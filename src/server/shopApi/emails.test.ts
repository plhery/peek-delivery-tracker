import { describe, expect, it, vi } from 'vitest';
import type { EmailSettings } from '../email/config';
import type { OutgoingEmail } from '../email/transport';
import { lowPackEmail, paceWords, sendShopWarnings, silentServerEmail } from './emails';
import type { ShopApiStore } from './store';

const settings = { origin: 'https://peek.example', appleRelay: false } as EmailSettings;

describe('what Peek writes to a shop', () => {
  it('says how long a pack lasts at the shop\'s pace, when it has one', () => {
    expect(paceWords(22, [{ registered: 0 }, { registered: 9 }, { registered: 5 }])).toBe('about 3 days');
    expect(paceWords(3, [{ registered: 9 }])).toBe('less than a day');
    expect(paceWords(9, [{ registered: 9 }])).toBe('about a day');
    expect(paceWords(500, [{ registered: 1 }])).toBeNull();
    expect(paceWords(22, [])).toBeNull();
    expect(lowPackEmail(1, null).subject).toBe('1 parcel left in your pack');
  });

  it('names the address that went silent without what follows its path', () => {
    expect(silentServerEmail('https://shop.example.com/peek?token=secret', '2027-01-14T07:12:00+00:00').sentence)
      .toBe('Peek has been calling shop.example.com/peek since Thursday 14 January at 07:12 UTC without an answer.');
  });

  it('writes to the shops that are due, and goes on after one that fails', async () => {
    const send = vi.fn<(email: OutgoingEmail) => Promise<void>>().mockRejectedValueOnce(new Error('no')).mockResolvedValue(undefined);
    const store = {
      warnings: async () => ({
        silent: [{ id: 'a', user_id: 'u1', callback_url: 'https://shop.example.com/peek', callback_failing_since: '2027-01-14T07:12:00Z' }],
        low: [{ id: 'a', user_id: 'u1', level: 20, left: 22 }, { id: 'b', user_id: 'u2', level: 5, left: 3 }],
      }),
      usage: async () => [{ registered: 7 }],
      service: { getAuthAccount: async (id: string) => ({ email: `${id}@shop.example.com`, emailConfirmed: id === 'u1', locale: null }) },
    } as unknown as ShopApiStore;
    expect(await sendShopWarnings(store, { settings, open: () => ({ send, close: () => undefined }) as never })).toBe(1);
    expect(send).toHaveBeenCalledTimes(2);
    const low = send.mock.calls[1]![0];
    expect(low).toMatchObject({ to: 'u1@shop.example.com', subject: '22 parcels left in your pack' });
    expect(low.text).toContain('https://peek.example/developers/account/packs');
    expect(low.html).toContain('The ones on their way carry on.');
    expect(low.headers).not.toHaveProperty('List-Unsubscribe');
  });
});
