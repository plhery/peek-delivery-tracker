import { createHmac } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { callbackAddress, deliverCallback, makeCall, nextTry, RETRY_AFTER_SECONDS, signedHeaders, type PostCallback } from './callbacks';
import type { CallbackPayload } from './parcel';
import type { ClaimedCallback, ShopApiStore } from './store';
import { sampleParcel } from './testParcels';

const SECRET = 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw';
const payload: CallbackPayload = { type: 'parcel.updated', timestamp: '2027-01-14T06:44:52Z', data: sampleParcel(new Date('2027-01-14T06:44:52Z')) };

describe('the calls to a shop\'s server', () => {
  it('signs as Standard Webhooks writes it, with each secret that still holds', () => {
    // The specification's own example.
    const headers = signedHeaders('msg_p5jXN8AQM9LWM0D4loKWxJek', '{"test": 2432232314}', new Date(1_614_265_330_000), [SECRET]);
    expect(headers).toEqual({ 'webhook-id': 'msg_p5jXN8AQM9LWM0D4loKWxJek', 'webhook-timestamp': '1614265330', 'webhook-signature': 'v1,g0hM9SsE+OTPJTGt/tmIKtSyZlE3uFJELVlNIOLJ1OE=' });
    expect(signedHeaders('msg_1', '{}', new Date(0), [SECRET, `whsec_${Buffer.from('other').toString('base64')}`])['webhook-signature']?.split(' ')).toHaveLength(2);
  });

  it('takes public HTTPS addresses alone', () => {
    expect(callbackAddress(' shop.example.com/peek#top ')).toBe('https://shop.example.com/peek');
    for (const bad of ['', null, 'http://shop.example.com', 'https://localhost/x', 'https://10.0.0.1/x', 'https://[::1]/', 'https://me:pw@shop.example.com/', 'ftp://shop.example.com']) {
      expect(() => callbackAddress(bad), String(bad)).toThrow();
    }
  });

  it('sends the parcel as the docs give it, whatever order the database keeps its keys in', async () => {
    const post = vi.fn<PostCallback>(async () => 204);
    const shuffled = { data: Object.fromEntries(Object.entries(payload.data).reverse()), timestamp: payload.timestamp, type: payload.type } as unknown as CallbackPayload;
    expect(await makeCall('https://shop.example.com/peek', 'msg_1', shuffled, [SECRET], { post })).toMatchObject({ answered: true, status: 204, error: null });
    const [url, { body, headers }] = post.mock.calls[0]!;
    const sent = Buffer.from(body as Uint8Array).toString();
    expect(url).toBe('https://shop.example.com/peek');
    expect(Object.keys(JSON.parse(sent) as object)).toEqual(['type', 'timestamp', 'data']);
    expect(Object.keys((JSON.parse(sent) as CallbackPayload).data).slice(0, 5)).toEqual(['id', 'number', 'reference', 'label', 'status']);
    const signed = headers as Record<string, string>;
    expect(signed['webhook-signature']).toBe(`v1,${createHmac('sha256', Buffer.from(SECRET.slice(6), 'base64')).update(`msg_1.${signed['webhook-timestamp']}.${sent}`).digest('base64')}`);
  });

  it('says in words why there was no answer', async () => {
    const failing = (error: Error) => makeCall('https://shop.example.com/', 'msg_1', payload, [SECRET], { post: () => Promise.reject(error) });
    expect(await failing(Object.assign(new Error('x'), { code: 'ENOTFOUND' }))).toMatchObject({ answered: false, status: null, error: 'No server has this name.' });
    expect(await failing(Object.assign(new Error('x'), { name: 'TimeoutError' }))).toMatchObject({ error: 'No answer within ten seconds.' });
    expect(await failing(Object.assign(new Error('x'), { code: 'CERT_HAS_EXPIRED' }))).toMatchObject({ error: 'The server\'s certificate isn\'t valid.' });
  });

  it('tries again for three days, then gives up', () => {
    const now = new Date('2027-01-14T00:00:00Z');
    expect(nextTry(1, now)).toBe('2027-01-14T00:00:05.000Z');
    expect(nextTry(RETRY_AFTER_SECONDS.length + 1, now)).toBeNull();
    const hours = RETRY_AFTER_SECONDS.reduce((sum, wait) => sum + wait, 0) / 3600;
    expect(hours).toBeGreaterThan(72);
    expect(hours).toBeLessThan(80);
  });

  it('keeps what the server said', async () => {
    const recordCallback = vi.fn(async () => undefined);
    const claimed = { callback: { id: 'msg_1', attempts: 2, payload }, url: 'https://shop.example.com/peek', secret: SECRET, previous_secret: null } as unknown as ClaimedCallback;
    const now = () => new Date('2027-01-14T00:00:00Z');
    await deliverCallback({ recordCallback } as unknown as ShopApiStore, claimed, { now, post: async () => 503 });
    expect(recordCallback).toHaveBeenLastCalledWith('msg_1', { answered: false, status: 503, error: null, ms: 0, nextAttemptAt: '2027-01-14T00:05:00.000Z' });
    await deliverCallback({ recordCallback } as unknown as ShopApiStore, claimed, { now, post: async () => 200 });
    expect(recordCallback).toHaveBeenLastCalledWith('msg_1', expect.objectContaining({ answered: true, nextAttemptAt: null }));
  });
});
