import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';

const scraperEntryPoints = [{
  group: ['universal-parcel-scraper/*', '!universal-parcel-scraper/app', '!universal-parcel-scraper/node', '!universal-parcel-scraper/pages', '!universal-parcel-scraper/places', '!universal-parcel-scraper/data', '!universal-parcel-scraper/data/*'],
  message: 'Use a published Universal Parcel Scraper entry point.',
}];

const config = [
  ...nextVitals,
  ...nextTypeScript,
  {
    ignores: [
      '.next/**',
      '.claude/**',
      'coverage/**',
      'test-results/**',
      'playwright-report/**',
      'dist/**',
      'out/**',
      'public/sw.js',
      'src/generated/**',
      'android/**/build/**',
    ],
  },
  {
    files: ['src/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}', 'scripts/*.{js,mjs}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: scraperEntryPoints }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', 'src/test/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: scraperEntryPoints,
        paths: [{
          name: 'universal-parcel-scraper', importNames: ['CARRIERS', 'SELECTABLE_CARRIERS'],
          message: 'Every browser that loads the catalog would build this table: use isCatalogCarrier or selectableCarriers (src/lib/carriers).',
        }],
      }],
    },
  },
];

export default config;
