import { describe, expect, it } from 'vitest';
import { GET } from '../../app/track/[number]/route';
import { metricsText } from './metrics';

/** Prometheus sees a new series at 0 first; the next scrape carries its count. */
const scraped = async () => { await metricsText(); return metricsText(); };

// Every number here is fictional.
describe('/track/<number>', () => {
  it('leads to the link that holds the number after its `#`, which nothing keeps or indexes, and is counted without it', async () => {
    const visits = async () => Number(/^track_address_total (\d+)$/m.exec(await scraped())?.[1] ?? 0);
    const before = await visits();
    const response = GET(new Request('https://peek.example.test/track/0123%204567%208901?utm_source=chatgpt.com&q=TEST0001'));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('/track?utm_source=chatgpt.com#/0123%204567%208901');
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(response.headers.get('referrer-policy')).toBe('no-referrer');
    expect(await response.text()).toBe('');
    expect(await visits()).toBe(before + 1);
    // A check of the address alone is no visit, and what is no number leads nowhere.
    GET(new Request('https://peek.example.test/track/TEST0001', { method: 'HEAD' }));
    expect(GET(new Request('https://peek.example.test/track/hello')).status).toBe(404);
    expect(await visits()).toBe(before + 1);
    // A number could only leak into a series' name or labels: a sample's value may hold any digits by chance.
    const named = (await metricsText()).split('\n').map(line => line.startsWith('#') ? line : line.slice(0, line.lastIndexOf(' ')));
    expect(named).toContain('track_address_total');
    expect(named.filter(line => /0123|4567|8901|TEST0001/.test(line))).toEqual([]);
  });
});
