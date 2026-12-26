import { afterEach, describe, expect, it, vi } from 'vitest';
import { readCarrierHandoff, takeCarrierHandoff, writeCarrierHandoff } from './carrierHandoff';
import { CARRIER_HANDOFF_STORAGE_KEY as KEY } from './carrierHandoffConfig';

afterEach(() => {
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe('the text a carrier’s page hands to the tracker', () => {
  it('is taken once, as it was typed', () => {
    writeCarrierHandoff('JJD000390012345678', 1_000);
    expect(takeCarrierHandoff(2_000)).toEqual({ text: 'JJD000390012345678', pick: false });
    // The landing opened again later starts empty.
    expect(takeCarrierHandoff(3_000)).toBeNull();
    expect(sessionStorage.getItem(KEY)).toBeNull();
  });

  it('is known to wait, and still there to take', () => {
    const handed = { text: 'JJD000390012345678', pick: false };
    expect(readCarrierHandoff(1_000)).toBeNull();
    writeCarrierHandoff('JJD000390012345678', 1_000);
    expect(readCarrierHandoff(2_000)).toEqual(handed);
    expect(readCarrierHandoff(1_000 + 10 * 60_000)).toBeNull();
    expect(takeCarrierHandoff(2_000)).toEqual(handed);
    expect(readCarrierHandoff(2_000)).toBeNull();
  });

  it('says when a parcel’s page hands its number over to choose its carrier', () => {
    writeCarrierHandoff('JJD000390012345678', 1_000, { pick: true });
    expect(takeCarrierHandoff(2_000)).toEqual({ text: 'JJD000390012345678', pick: true });
    sessionStorage.setItem(KEY, JSON.stringify({ text: 'JJD000390012345678', at: 1_000, pick: 'yes' }));
    expect(takeCarrierHandoff(2_000)).toEqual({ text: 'JJD000390012345678', pick: false });
  });

  it('names the link whose carrier is chosen, only for a choice', () => {
    writeCarrierHandoff('JJD000390012345678', 1_000, { pick: true, link: 'k7Qm2xHd9RtW' });
    expect(takeCarrierHandoff(2_000)).toEqual({ text: 'JJD000390012345678', pick: true, link: 'k7Qm2xHd9RtW' });
    writeCarrierHandoff('JJD000390012345678', 1_000, { link: 'k7Qm2xHd9RtW' });
    expect(takeCarrierHandoff(2_000)).toEqual({ text: 'JJD000390012345678', pick: false });
    sessionStorage.setItem(KEY, JSON.stringify({ text: 'JJD000390012345678', at: 1_000, pick: true, link: 42 }));
    expect(takeCarrierHandoff(2_000)).toEqual({ text: 'JJD000390012345678', pick: true });
  });

  it('names the carrier whose page the text was typed on, or the one a parcel\'s page has chosen', () => {
    writeCarrierHandoff('JJD000390012345678', 1_000, { carrier: 'brt' });
    expect(takeCarrierHandoff(2_000)).toEqual({ text: 'JJD000390012345678', pick: false, carrier: 'brt' });
    writeCarrierHandoff('JT0805136742918', 1_000, { pick: true, link: 'k7Qm2xHd9RtW', carrier: 'j-and-t-cn' });
    expect(takeCarrierHandoff(2_000)).toEqual({ text: 'JT0805136742918', pick: true, link: 'k7Qm2xHd9RtW', carrier: 'j-and-t-cn' });
    sessionStorage.setItem(KEY, JSON.stringify({ text: 'JJD000390012345678', at: 1_000, carrier: 'BRT parcel' }));
    expect(takeCarrierHandoff(2_000)).toEqual({ text: 'JJD000390012345678', pick: false });
  });

  it('is dropped unread when it is ten minutes old, or dated after now', () => {
    writeCarrierHandoff('JJD000390012345678', 0);
    expect(takeCarrierHandoff(10 * 60_000)).toBeNull();
    expect(sessionStorage.getItem(KEY)).toBeNull();
    writeCarrierHandoff('JJD000390012345678', 5_000);
    expect(takeCarrierHandoff(4_000)).toBeNull();
    writeCarrierHandoff('JJD000390012345678', 0);
    expect(takeCarrierHandoff(10 * 60_000 - 1)).toEqual({ text: 'JJD000390012345678', pick: false });
  });

  it('is nothing when the note is blank, not a note, or not readable', () => {
    sessionStorage.setItem(KEY, JSON.stringify({ text: '   ', at: Date.now() }));
    expect(takeCarrierHandoff()).toBeNull();
    sessionStorage.setItem(KEY, JSON.stringify({ text: 12, at: Date.now() }));
    expect(takeCarrierHandoff()).toBeNull();
    sessionStorage.setItem(KEY, JSON.stringify({ text: 'JJD000390012345678' }));
    expect(takeCarrierHandoff()).toBeNull();
    sessionStorage.setItem(KEY, 'null');
    expect(takeCarrierHandoff()).toBeNull();
    sessionStorage.setItem(KEY, '{');
    expect(takeCarrierHandoff()).toBeNull();
    expect(sessionStorage.getItem(KEY)).toBeNull();
    expect(takeCarrierHandoff()).toBeNull();
  });

  it('keeps a long pasted message to what the landing’s field is handed', () => {
    writeCarrierHandoff(`  ${'x'.repeat(20_000)}`, 0);
    expect(takeCarrierHandoff(1)?.text).toHaveLength(10_000);
  });

  it('leaves the landing to open without it when session storage is out of reach', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Blocked', 'SecurityError'); });
    expect(() => writeCarrierHandoff('JJD000390012345678')).not.toThrow();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('Blocked', 'SecurityError'); });
    expect(takeCarrierHandoff()).toBeNull();
  });
});
