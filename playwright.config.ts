import { defineConfig } from '@playwright/test';
import { PEEK_ENV } from './src/test/peekSettings';

const port = process.env.PLAYWRIGHT_PORT ?? '4173';
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  // Next's development compiler can leave chunk responses pending when every
  // desktop CPU is used for a cold, fully parallel browser run. Two workers
  // keep the test server responsive while still exercising concurrent pages.
  workers: 2,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    // CI keeps neither, and recording every test's trace took its runners as much work as the tests.
    screenshot: process.env.CI ? 'off' : 'only-on-failure',
    trace: process.env.CI ? 'off' : 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { viewport: { width: 1280, height: 900 } },
    },
    {
      name: 'mobile-chromium',
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'mobile-webkit',
      use: { browserName: 'webkit', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
  ],
  webServer: {
    // CI exercises the self-contained production server; test:dev separately
    // verifies that the development compiler can serve a real page.
    // CI and PLAYWRIGHT_PRODUCTION start the build already in .next, and Next
    // writes NEXT_PUBLIC_ values into the bundle at build time: make that build
    // with `NEXT_PUBLIC_USE_API=false npm run build`, as the env below reaches
    // only `npm start` (CI builds so in a step of its own, ci.yml, so the
    // timeout below covers the server's start alone).
    command: process.env.CI || process.env.PLAYWRIGHT_PRODUCTION
      ? 'npm start'
      : `npm run dev -- --hostname 127.0.0.1 --port ${port}`,
    env: {
      // The journeys walk Peek's own site: its name, apps, author links, documents, guides and carriers' pages.
      ...PEEK_ENV,
      // No version of the iPhone app held back: the journeys never depend on the App Store's live version.
      APP_STORE_HELD_BACK: '',
      // Nor on its rating there, which the landing states; and they read what the landing says of assistants, which
      // the canonical origin turns on, and of adding parcels by email, as on Peek's site.
      APP_STORE_RATING: '4.9',
      CANONICAL_ORIGIN: baseURL,
      INBOUND_EMAIL_ADDRESS: 'add+{token}@in.example.com',
      INBOUND_EMAIL_SECRET: 'a-secret-for-the-browser-journeys-only',
      // The tracking API for shops has its pages, which need no database.
      PEEK_SHOP_API: 'invited',
      HOSTNAME: '127.0.0.1',
      NEXT_PUBLIC_USE_API: 'false',
      PORT: port,
    },
    reuseExistingServer: !process.env.CI,
    timeout: process.env.CI ? 120_000 : 30_000,
    url: baseURL,
  },
});
