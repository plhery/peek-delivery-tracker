import { expect, test } from '@playwright/test';

/**
 * The oldest browsers the site is built for (Chrome 111, Firefox 111 and Safari 16.4) lack what came after them: one
 * such call as the code loads leaves no page, and one before a request leaves no request.
 */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const newer: [object, string[]][] = [
      [AbortSignal, ['any']], [Intl, ['Segmenter', 'DurationFormat']], [Promise, ['withResolvers', 'try']],
      [Object, ['groupBy']], [Map, ['groupBy']], [Array, ['fromAsync']], [URL, ['parse', 'canParse']], [RegExp, ['escape']],
      [Set.prototype, ['union', 'difference', 'intersection', 'symmetricDifference', 'isSubsetOf', 'isSupersetOf', 'isDisjointFrom']],
      [String.prototype, ['isWellFormed', 'toWellFormed']], [Uint8Array, ['fromBase64', 'fromHex']], [Uint8Array.prototype, ['toBase64', 'toHex']],
      [Document.prototype, ['startViewTransition']], [Element.prototype, ['checkVisibility', 'moveBefore']],
      [HTMLElement.prototype, ['showPopover', 'hidePopover', 'togglePopover']], [window, ['navigation', 'cookieStore', 'requestIdleCallback', 'scheduler']],
    ];
    for (const [holder, names] of newer) for (const name of names) Reflect.deleteProperty(holder, name);
  });
});

test('the deliveries open in an older browser, and its requests can leave', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/demo');
  await page.locator('.parcel-card').first().click();
  await expect(page.locator('.detail')).toBeVisible();
  // Each request takes its time limit and its page's cancellation as one signal; the demo sends none.
  expect(await page.evaluate(() => AbortSignal.any([new AbortController().signal, AbortSignal.abort()]).aborted)).toBe(true);
  expect(errors).toEqual([]);
});
