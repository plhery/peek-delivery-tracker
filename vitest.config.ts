import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// Tests run in UTC, as CI's runners do: the browser clock then names no country (timeZoneRegion) unless a test
// sets a time zone.
process.env.TZ = 'UTC';

export default defineConfig({
  resolve: {
    // Next.js replaces this marker at build time. Tests intentionally exercise
    // the server modules directly, so map the marker to an inert module here.
    alias: {
      'server-only': fileURLToPath(new URL('./src/test/serverOnly.ts', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    // The server's tests run under Node, with vitest.server.config.ts.
    exclude: ['src/server/**'],
    environment: 'jsdom',
    environmentOptions: {
      jsdom: { url: 'http://localhost/' },
    },
    globalSetup: ['./scripts/checks/keep.mjs'],
    setupFiles: ['src/test/setup.ts'],
    css: false,
    // A run took every core of the shared machine beside other projects' suites. Four is the scraper's
    // cap, and as many as a CI runner has.
    maxWorkers: 4,
    // Several of Testing Library's waits (see src/test/setup.ts) fit in one test.
    testTimeout: 20_000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      reportsDirectory: 'coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/test/**',
        'src/generated/**',
        'src/server/**',
        'src/ClientApplication.tsx',
        'src/types.ts',
        // Design studies render fictional fixtures; their Playwright specs cover them.
        'src/design/**',
      ],
      thresholds: {
        statements: 85,
        branches: 80,
        functions: 85,
        lines: 85,
      },
    },
  },
});
