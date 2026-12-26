import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { CARRIER_HANDOFF_SHOWN } from '../lib/carrierHandoffConfig';
import { ownScripts } from '../test/ownScripts';
import { LandingPage } from './LandingPage';

vi.mock('next/server', async (original) => ({ ...await original<typeof import('next/server')>(), connection: async () => undefined }));
vi.mock('next/headers', () => ({ headers: async () => new Headers({ host: 'peek.example' }), cookies: async () => new Map() }));
vi.mock('../DoorClientApplication', () => ({ DoorClientApplication: () => 'the door' }));

it('ends with the script that shows a handed number in the door’s field, which the site’s policy lets the browser run', async () => {
  const html = renderToStaticMarkup(await LandingPage({ language: 'de', landingRoute: true }));
  expect(ownScripts(html)).toEqual([{ code: CARRIER_HANDOFF_SHOWN, allowed: true }]);
  expect(html.indexOf('the door')).toBeLessThan(html.indexOf('<script>'));
});
