import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../../app/.well-known/windows-app-web-link/route';
import { config } from '../../proxy';
import { stubPeekEnv } from '../test/peekEnv';
import { windowsAppPackageFamilyName, windowsAppWebLink } from './windowsAppLinks';

const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv;
const familyName = 'Example.Parcels_8wekyb3d8bbwe';

afterEach(() => { vi.unstubAllEnvs(); });

describe('windowsAppPackageFamilyName', () => {
  it('names the configured package', () => {
    expect(windowsAppPackageFamilyName(env({ WINDOWS_APP_PACKAGE_FAMILY_NAME: ` ${familyName} ` }))).toBe(familyName);
  });

  it('has no app without a name or with a malformed one', () => {
    expect(windowsAppPackageFamilyName(env({}))).toBeNull();
    for (const name of ['Example.Parcels', 'Example.Parcels_8WEKYB3D8BBWE', 'Example.Parcels_8wekyb3d', 'Example/Parcels_8wekyb3d8bbwe', '9NPEEKSTORE1']) {
      expect(windowsAppPackageFamilyName(env({ WINDOWS_APP_PACKAGE_FAMILY_NAME: name }))).toBeNull();
    }
  });
});

describe('the Windows app web link', () => {
  it('opens parcel links and invitations in the app, and nothing else', () => {
    expect(windowsAppWebLink(env({ WINDOWS_APP_PACKAGE_FAMILY_NAME: familyName }))).toEqual([
      { packageFamilyName: familyName, paths: ['/p/*', '/i/*', '/invite'] },
    ]);
    expect(windowsAppWebLink(env({}))).toBeNull();
  });

  it("is served as cacheable JSON, without a session, naming Peek's own app", async () => {
    stubPeekEnv();
    const response = GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/json');
    expect(response.headers.get('cache-control')).toBe('public, max-age=3600');
    expect(response.headers.get('content-security-policy')).toBeNull();
    expect(await response.json()).toEqual([
      { packageFamilyName: 'plhery.PeekPackageDeliveryTracker_1f6gag3gpa3k6', paths: ['/p/*', '/i/*', '/invite'] },
    ]);
  });

  it('does not exist until an app is configured', async () => {
    vi.stubEnv('WINDOWS_APP_PACKAGE_FAMILY_NAME', '');
    const response = GET();
    expect(response.status).toBe(404);
    expect(await response.text()).toBe('');
  });

  it('is left alone by the page proxy, which would mark it private and give it a page policy', () => {
    const pages = new RegExp(`^${config.matcher[0].source}$`);
    expect(pages.test('/.well-known/windows-app-web-link')).toBe(false);
    expect(pages.test('/.well-known/security.txt')).toBe(true);
  });
});
