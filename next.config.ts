import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // The day of the build, in UTC: no page or sitemap entry is dated after it (src/server/buildDay.ts).
  env: { PEEK_BUILD_DAY: new Date().toISOString().slice(0, 10) },
  serverExternalPackages: ['universal-parcel-scraper', 'playwright-core', 'onnxruntime-web', 'node-app-attest', 'cbor'],
  // OCR runs in a file-backed worker outside Next's import graph. Include its
  // model and Node WASM runtime so the standalone server can start it locally.
  // Playwright reads its browser list from a path it computes, which Turbopack
  // does not trace. The standalone server is one folder for every route, so one
  // route brings them, and the scraper's files no other lists: tens of thousands
  // in the list of every route took the build as long as compiling. The build
  // fails when one of them is left out (scripts/prepare-standalone.mjs).
  outputFileTracingExcludes: { '/*': ['./node_modules/universal-parcel-scraper/**/*'] },
  outputFileTracingIncludes: {
    '/health/live': [
      './node_modules/playwright-core/browsers.json',
      './node_modules/universal-parcel-scraper/dist/**/*',
      './node_modules/universal-parcel-scraper/data/**/*',
      './node_modules/universal-parcel-scraper/package.json',
      './node_modules/onnxruntime-web/package.json',
      './node_modules/onnxruntime-web/dist/ort.node.min.{js,mjs}',
      './node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs',
      './node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm',
      './node_modules/onnxruntime-common/package.json',
      './node_modules/onnxruntime-common/dist/{cjs,esm}/*.js',
      // The guides' and the carriers' pages' text, which those pages and the sitemap read when asked for.
      './content/guides/**/*.md',
      './content/carriers/**/*.md',
      // Peek AI's public model, which a server whose database stores none reads at start.
      './models/peek-ai.json',
    ],
  },
  poweredByHeader: false,
  // Sentry reads the browser's stack traces through these maps, served beside the
  // scripts: the source is public anyway. The service worker leaves them out.
  productionBrowserSourceMaps: true,
  reactStrictMode: true,
  // Link previews may use browser-like user agents and only inspect the head.
  // Keep social metadata in the initial HTML for every client.
  htmlLimitedBots: /.*/,
  typescript: {
    // The browser journeys' builds in CI (ci.yml), whose types `npm run typecheck` checks once for all.
    ignoreBuildErrors: process.env.BUILD_WITHOUT_TYPES === 'true',
  },
  experimental: {
    // A page names the stylesheets it imports, and no other page's for the sake of one request fewer: the browser draws
    // nothing before they are all in.
    cssChunking: { type: 'graph', requestCost: 1000 },
    // Code of this size (in bytes of source) and more gets a file of its own, which every screen that needs it shares. Under
    // the default of 200,000 it is merged into each of theirs, and the service worker downloads all the copies.
    turbopackChunking: { maxMergeChunkSize: 30_000 },
    // CI's builds and the image's start from nothing and keep nothing for the next one.
    turbopackFileSystemCacheForBuild: !process.env.CI,
    // Keep the server's production stack traces actionable.
    serverSourceMaps: true,
  },
  async redirects() {
    // English has no address of its own beside the other languages': its landing is `/`.
    return [{ source: '/en', destination: '/', permanent: true }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(), payment=(), usb=()' },
        ],
      },
      {
        source: '/invite/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // Another device's parcels arrive here, their keys after the `#`.
        source: '/move',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/i/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // A parcel link's address is the capability to read the parcel.
        source: '/p/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // A file of a parcel's private note: its signed address is the capability to read it.
        source: '/api/files/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
      {
        // The way out of the delivery email: its link names one account, after the `#`.
        source: '/email/off',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // The map's tiles: their address carries the version of the set, so a tile never changes under its address.
        source: '/atlas/:tile',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // The guides' pictures. One may be redrawn under its name, so a day at most.
        source: '/guide-pictures/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400' },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      // The link preview, in each language it is drawn in.
      ...['', '-de', '-fr', '-it', '-es', '-pt', '-pl'].map((language) => ({
        source: `/og${language}.png`,
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=3600, must-revalidate' },
        ],
      })),
    ];
  },
};

export default nextConfig;
