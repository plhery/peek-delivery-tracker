import { describe, expect, it } from 'vitest';
import { namesOnly } from './builtFiles';

const files = new Set([
  '/_next/static/chunks/0aaa.js',
  '/_next/static/chunks/turbopack-0bbb.js',
  '/_next/static/chunks/0ccc.css',
  '/_next/static/build-id_1/_buildManifest.js',
]);

describe('namesOnly', () => {
  it('accepts a page whose scripts and stylesheets are all of the build', () => {
    expect(namesOnly([
      '<link rel="stylesheet" href="/_next/static/chunks/0ccc.css" data-precedence="next"/>',
      '<script src="/_next/static/chunks/turbopack-0bbb.js" async=""></script>',
      '<script>self.__next_f.push([1,"3:I[964893,[\\"/_next/static/chunks/0aaa.js\\"],\\"default\\"]\\n"])</script>',
      '<script src="/_next/static/build-id_1/_buildManifest.js"></script>',
    ].join(''), files)).toBe(true);
  });

  it('refuses a page that names a script of another build, in a tag or in the data React reads', () => {
    expect(namesOnly('<script src="/_next/static/chunks/0aaa.js"></script><script src="/_next/static/chunks/0ddd.js"></script>', files)).toBe(false);
    expect(namesOnly('<script>self.__next_f.push([1,"3:I[1,[\\"/_next/static/chunks/0ddd.js\\"],\\"default\\"]"])</script>', files)).toBe(false);
    expect(namesOnly('<link rel="stylesheet" href="/_next/static/chunks/0ddd.css"/>', files)).toBe(false);
    expect(namesOnly('<script src="/_next/static/another-build/_buildManifest.js"></script>', files)).toBe(false);
  });

  it('reads nothing into files that are no script or stylesheet, nor into a page without any', () => {
    expect(namesOnly('<link rel="preload" href="/_next/static/media/font.woff2" as="font"/>', files)).toBe(true);
    expect(namesOnly('<a href="/_next/static/chunks/0ddd.js.map">map</a> <a href="/_next/static/data.json">data</a>', files)).toBe(true);
    expect(namesOnly('<script src="/push-sw.js"></script><link rel="stylesheet" href="/theme.css"/>', files)).toBe(true);
    expect(namesOnly('<!doctype html><title>Privacy</title>', files)).toBe(true);
  });
});
