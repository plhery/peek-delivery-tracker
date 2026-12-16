import { describe, expect, it } from 'vitest';

import { peekAiBlobFrom, type PeekAiBlob } from './peekAi';
import {
  encodingKeys, orderedScans, predictArrival, snapshotFeatures, withCarrierDay, withEncodings, type AiParcel, type AiScan,
} from './peekAiModel';
import { shippedPeekAiModel } from './peekAiShipped';
import { isRecord } from './types';

/** Every `parcels` count under a node, outside the trees. */
function counts(node: unknown, found: number[] = []): number[] {
  if (Array.isArray(node)) node.forEach((item) => counts(item, found));
  if (!isRecord(node)) return found;
  for (const [key, item] of Object.entries(node)) {
    if (key === 'model') continue;
    if (key !== 'parcels') counts(item, found);
    else if (typeof item === 'number') found.push(item);
    else if (isRecord(item)) found.push(...Object.values(item) as number[]);
  }
  return found;
}

describe('the model that comes with the code', async () => {
  const document = await shippedPeekAiModel();
  const blob = peekAiBlobFrom(document) as PeekAiBlob;

  it('holds every part Peek AI reads, read on the hour, with its doubt on the carrier’s day', () => {
    expect(blob).not.toBeNull();
    expect(blob.hourly?.doubt?.behind?.steps.length).toBeGreaterThan(0);
    expect(Object.keys(blob.model.encodings ?? {}).sort()).toEqual(['kl', 'kp', 'ks']);
  });

  it('is the public one: named so, with round counts, and only keys of the shapes the training lets out', () => {
    // The document Peek's own server stores must never be committed in its place: its version and its counts tell them apart.
    expect(blob.version).toMatch(/^\d{4}-\d{2}-\d{2}\.public$/);
    expect(blob.parcels).toBe(1000);
    expect(new Set(counts(document))).toEqual(new Set([24, 100, 1000]));
    const carriers = new Set(blob.model.categories.c);
    // A carrier, then a status code, a wording with its digits masked, a place to a tenth of a degree, none, or the rest.
    const shape = /^(\?|[a-z0-9-]+\|(\?|-|c:.{1,40}|d:[^0-9@]{1,50}|-?\d{1,2}\.\d,-?\d{1,3}\.\d))$/u;
    for (const [name, encoding] of Object.entries(blob.model.encodings!)) {
      for (const key of Object.keys(encoding.keys)) {
        expect(key, name).toMatch(shape);
        expect(key, name).not.toMatch(/@|https?:|www\.|\d{8,}/);
        if (key !== '?') expect(carriers.has(key.slice(0, key.indexOf('|'))), key).toBe(true);
      }
    }
  });

  it('gives a parcel chances of arriving by each delivery day, never falling', () => {
    const at = (iso: string) => Date.parse(iso) / 1000;
    const parcel: AiParcel = { c: 'dhl', destinationCountry: 'DE', serviceName: null, weightKg: null, lookup: false, offset: 3600 };
    const scan = (stage: string, iso: string, description: string): AiScan => ({
      stage, ts: at(iso), description, providerCode: null, source: 'dhl', country: 'DE', lat: 52.5, lon: 13.4, precision: 'city',
    });
    const scans = orderedScans([
      scan('accepted', '2026-11-17T09:00:00Z', 'Die Sendung wurde abgeholt.'),
      scan('in_transit', '2026-11-18T03:00:00Z', 'Die Sendung wurde in das Zustellfahrzeug geladen.'),
    ]);
    const t = at('2026-11-18T07:00:00Z');
    const local = t + parcel.offset;
    const snapDay = Math.floor(local / 86_400);
    const read = snapshotFeatures(parcel, scans, t, snapDay, Math.floor((local % 86_400) / 3600), blob)!;
    const chances = predictArrival(blob.model, withCarrierDay(withEncodings(read, encodingKeys(scans, t), blob.model), null, snapDay, () => true));
    expect(chances).toHaveLength(blob.model.horizon + 1);
    chances.forEach((chance, h) => {
      expect(chance).toBeGreaterThan(0);
      expect(chance).toBeLessThan(1);
      if (h > 0) expect(chance).toBeGreaterThanOrEqual(chances[h - 1]!);
    });
    // Loaded into the delivery vehicle in the morning: it likely comes within two delivery days, and nearly surely in the end.
    expect(chances[2]).toBeGreaterThan(0.5);
    expect(chances.at(-1)).toBeGreaterThan(0.9);
  });

  it('is none on a copy that took the file out', async () => {
    expect(await shippedPeekAiModel('/nonexistent/peek-ai.json')).toBeNull();
  });
});
