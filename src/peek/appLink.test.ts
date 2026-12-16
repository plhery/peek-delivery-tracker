import { afterEach, describe, expect, it } from 'vitest';
import { LINK_ID, OWNER_KEY } from '../test/parcelLinks';
import { androidAddURL, appAddURL, appParcelURL, appStoreVisited, noteAppStoreVisit } from './appLink';

afterEach(() => localStorage.clear());

describe('the way into the iPhone app', () => {
  it('opens a link in the app through another of the server’s sites, with the owner key and the name after the #', () => {
    expect(appParcelURL(LINK_ID, { key: OWNER_KEY, name: ' New sneakers 👟 ', origin: 'https://old.example/' }))
      .toBe(`https://old.example/p/${LINK_ID}#k=${OWNER_KEY}&n=New%20sneakers%20%F0%9F%91%9F`);
    expect(appParcelURL(LINK_ID, { key: null, name: 'Boots', origin: 'https://old.example' })).toBe(`https://old.example/p/${LINK_ID}#n=Boots`);
  });

  it('falls back to the app’s own scheme without another site, and writes no # with nothing to carry', () => {
    expect(appParcelURL(LINK_ID, { key: OWNER_KEY, name: null, origin: null })).toBe(`peekdeliverytracker://p/${LINK_ID}#k=${OWNER_KEY}`);
    expect(appParcelURL(LINK_ID, { key: null, name: '  ', origin: undefined })).toBe(`peekdeliverytracker://p/${LINK_ID}`);
  });

  it('remembers that this browser went to the App Store', () => {
    expect(appStoreVisited()).toBe(false);
    noteAppStoreVisit();
    expect(appStoreVisited()).toBe(true);
  });
});

describe('the way into Add in the apps', () => {
  it('fills Add with the text through the apps’ own scheme', () => {
    expect(appAddURL('1Z999 AA&b=1')).toBe('peekdeliverytracker://add?tracking=1Z999%20AA%26b%3D1');
  });

  it('goes through an intent link on Android, which falls back to the app’s page without the app', () => {
    expect(androidAddURL('1Z999 AA', 'com.example.peek', 'https://play.google.com/store/apps/details?id=com.example.peek'))
      .toBe('intent://add?tracking=1Z999%20AA#Intent;scheme=peekdeliverytracker;package=com.example.peek;'
        + 'S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.example.peek;end');
  });
});
