import { expect, test, type Page } from '@playwright/test';
import { documentLanguage } from '../src/lib/locale';

const browserErrors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => { window.localStorage.clear(); window.localStorage.setItem('sdt.web.experience.v1', 'demo'); });
  // Wait for the scripts too: Next's async development chunks can still be
  // downloading after DOMContentLoaded, before hydration can begin.
  await page.goto('/');
  await expect(page).toHaveTitle('Peek — Universal Parcel Tracker');
  // This control is rendered only after the client repository has loaded, so
  // it is also a stable signal that hydration and the first effect completed.
  await expect(page.getByRole('button', { name: 'Search parcels' })).toBeVisible();
});

test.afterEach(async ({ page }) => {
  expect(browserErrors.get(page) ?? []).toEqual([]);
});

test('finds, filters, and opens a parcel', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: 'Search parcels' });
  await expect(search).toBeHidden();
  await page.getByRole('button', { name: 'Search parcels' }).click();
  await expect(search).toBeFocused();
  await search.fill('birthday');
  await page.keyboard.press('Escape');
  await expect(search).toBeHidden();
  const toggle = page.getByRole('button', { name: 'Search parcels' });
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAccessibleDescription('Custom view');
  await toggle.click();
  await expect(search).toHaveValue('birthday');
  // Sorting and the filters have their own button beside the search, marked once they change the list.
  const filters = page.getByRole('button', { name: 'Sort & filter' });
  await expect(filters).not.toHaveAccessibleDescription('Custom view');
  await filters.click();
  await expect(filters).toHaveAttribute('aria-expanded', 'true');
  await search.fill('birthday');
  await expect(
    page.getByRole('region', { name: 'Needs attention' }).getByText('Birthday gift 🎁'),
  ).toBeVisible();
  await expect(page.locator('.parcel-sections').getByText('Coffee beans ☕')).toHaveCount(0);
  await expect(page.getByText('1 shown')).toBeVisible();

  await search.fill('');
  await page.getByLabel('Status').selectOption('delivered');
  await expect(filters).toHaveAccessibleDescription('Custom view');
  await expect(page.getByText('Coffee beans ☕')).toBeVisible();
  await page.getByText('Coffee beans ☕').click();
  await expect(page.getByRole('dialog', { name: 'Coffee beans ☕' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Tracking history' }))
    .toHaveAttribute('aria-label', 'Tracking history');
});

test('carefully deletes an active parcel from its detail screen', async ({ page }) => {
  await page.getByRole('button', { name: /^(?:Next up: )?New trainers 👟 —/ }).click();
  const detail = page.getByRole('dialog', { name: 'New trainers 👟' });
  await detail.getByLabel('Parcel actions', { exact: true }).click();
  await page.getByRole('button', { name: 'Delete permanently' }).click();

  let confirmation = page.getByRole('dialog', {
    name: /permanently delete new trainers/i,
  });
  await expect(confirmation).toContainText('can’t be undone');
  await expect(confirmation.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await confirmation.getByRole('button', { name: 'Cancel' }).click();
  await expect(detail).toBeVisible();

  await detail.getByLabel('Parcel actions', { exact: true }).click();
  await page.getByRole('button', { name: 'Delete permanently' }).click();
  confirmation = page.getByRole('dialog', { name: /permanently delete new trainers/i });
  await confirmation.getByRole('button', { name: 'Delete permanently' }).click();

  await expect(page.getByRole('status').filter({ hasText: 'New trainers 👟 permanently deleted' })).toHaveCount(1);
  await expect(detail).toBeHidden();
});

test('adds a parcel from tracking text', async ({ page }) => {
  await page.getByRole('button', { name: 'Add a parcel' }).click();
  const sheet = page.getByRole('dialog', { name: 'Add a parcel' });
  await sheet.getByLabel(/^Name/).fill('Fondue set');
  await sheet.getByLabel('Tracking number or link').fill('Track 99.34.111111.22222222');
  await expect(sheet.getByText('Swiss Post', { exact: true })).toBeVisible();
  // Observe the short-lived animation in the page so slow tool round trips cannot miss it.
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      const burst = document.querySelector<HTMLElement>('.parcel-added-burst[data-phase="playing"]');
      if (!burst) return;
      const element = document.querySelector<HTMLElement>(`.parcel-card-swipe[data-parcel-id="${burst.dataset.parcelId}"]`);
      if (!element) return;
      const card = element.getBoundingClientRect();
      const stamp = element.querySelector('.parcel-stamp')?.getBoundingClientRect();
      const snapshot = {
        distance: Math.hypot(parseFloat(burst.style.getPropertyValue('--burst-x')) - (stamp ? stamp.x + stamp.width / 2 : card.right - 30),
          parseFloat(burst.style.getPropertyValue('--burst-y')) - (stamp ? stamp.y + stamp.height / 2 : card.y + card.height / 2)),
        hidden: burst.getAttribute('aria-hidden'),
        celebrating: element.getAttribute('data-celebrating'),
        matchingParcel: element.textContent?.includes('Fondue set'),
        focused: element.querySelector('.parcel-card') === document.activeElement,
        inViewport: card.top >= 0 && card.bottom <= innerHeight,
        pointerEvents: getComputedStyle(burst).pointerEvents,
      };
      observer.disconnect();
      document.documentElement.dataset.testBurstSnapshot = JSON.stringify(snapshot);
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
  });
  await sheet.getByRole('button', { name: 'Add parcel' }).click();
  await expect(page.getByText('Fondue set')).toBeVisible();
  await expect(sheet).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-test-burst-snapshot');
  const snapshot = JSON.parse((await page.locator('html').getAttribute('data-test-burst-snapshot'))!);
  const burst = page.locator('.parcel-added-burst');
  expect(snapshot).toMatchObject({ hidden: 'true', celebrating: 'rumble', matchingParcel: true, focused: true, inViewport: true, pointerEvents: 'none' });
  expect(snapshot.distance).toBeLessThan(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(burst).toHaveCount(0);
});

test('adds two numbers with one press, the second typed just before it', async ({ page }) => {
  // The form is sent again once the numbers are offered: a browser ignores that while the first press is still being handled.
  const cards = page.locator('.parcel-card-swipe');
  const before = await cards.count();
  await page.getByRole('button', { name: 'Add a parcel' }).click();
  const sheet = page.getByRole('dialog', { name: 'Add a parcel' });
  const field = sheet.getByLabel('Tracking number or link');
  // Neither is among the demo's own parcels.
  await field.fill('1ZDEMO202600000029');
  await expect(sheet.getByText('UPS', { exact: true })).toBeVisible();
  await field.press('Shift+Enter');
  await page.keyboard.insertText('LF123436785DE');
  await sheet.getByRole('button', { name: /^Add (?:parcel|2 parcels)$/ }).click();
  await expect(sheet).toBeHidden();
  await expect(cards).toHaveCount(before + 2);
});

test('accepts a Swiss postcode for GLS and leaves unknown carriers to detection', async ({ page }) => {
  await page.getByRole('button', { name: 'Add a parcel' }).click();
  const sheet = page.getByRole('dialog', { name: 'Add a parcel' });
  await sheet.getByLabel(/^Name/).fill('Cross-border GLS parcel');
  await sheet.getByLabel('Tracking number or link').fill('123456789018');
  await expect(sheet.getByRole('button', { name: /^Detect automatically/ })).toBeVisible();
  await sheet.getByLabel('Tracking number or link').fill('https://gls-group.eu/DE/de/paketverfolgung?match=123456789018');
  await expect(sheet.getByText('GLS', { exact: true })).toBeVisible();
  const add = sheet.getByRole('button', { name: 'Add parcel' });
  // The required field starts from the postcode the demo's GLS parcel was given.
  const postcode = sheet.getByLabel(/^Delivery postcode/);
  await expect(postcode).toHaveValue('80331');
  await postcode.fill('');
  await expect(add).toBeDisabled();
  await postcode.fill('8000');
  await expect(add).toBeEnabled();
  await add.click();
  await expect(sheet).toBeHidden();
  await page.getByRole('button', { name: /^(?:Next up: )?Cross-border GLS parcel —/ }).click();
  const detail = page.getByRole('dialog', { name: 'Cross-border GLS parcel' });
  await detail.getByRole('button', { name: 'Change carrier from GLS' }).click();
  const edit = page.getByRole('dialog', { name: 'Change carrier', exact: true });
  await expect(edit.getByLabel(/^Delivery postcode/)).toHaveValue('8000');
  await edit.getByLabel(/^Delivery postcode/).fill('1201');
  await edit.getByRole('button', { name: 'Save carrier' }).click();
  await expect(edit).toBeHidden();
});

test('adds a DPD parcel without its optional postcode', async ({ page }) => {
  await page.getByRole('button', { name: 'Add a parcel' }).click();
  const sheet = page.getByRole('dialog', { name: 'Add a parcel' });
  await sheet.getByLabel(/^Name/).fill('Postcode-free DPD parcel');
  await sheet.getByLabel('Tracking number or link')
    .fill('https://www.dpdgroup.com/ch/mydpd/my-parcels/incoming?parcelNumber=06080000000001');
  await expect(sheet.getByText('DPD Switzerland', { exact: true })).toBeVisible();
  await expect(sheet.getByText('Optional', { exact: true })).toHaveCount(2);
  await sheet.getByLabel(/^Delivery postcode/).fill('');
  const add = sheet.getByRole('button', { name: 'Add parcel' });
  await expect(add).toBeEnabled();
  await add.click();
  await expect(sheet).toBeHidden();
  await page.getByRole('button', { name: /^(?:Next up: )?Postcode-free DPD parcel —/ }).click();
  const detail = page.getByRole('dialog', { name: 'Postcode-free DPD parcel' });
  await detail.getByRole('button', { name: 'Change carrier from DPD Switzerland' }).click();
  const edit = page.getByRole('dialog', { name: 'Change carrier', exact: true });
  await expect(edit.getByLabel(/^Delivery postcode/)).toHaveValue('');
  await expect(edit.getByRole('button', { name: 'Save carrier' })).toBeDisabled();
});

test.describe('with the clock of another country', () => {
  test.use({ timezoneId: 'Europe/Paris' });

  test("adds a DPD parcel with that country's postcode", async ({ page }) => {
    await page.getByRole('button', { name: 'Add a parcel' }).click();
    const sheet = page.getByRole('dialog', { name: 'Add a parcel' });
    await sheet.getByLabel(/^Name/).fill('DPD parcel abroad');
    await sheet.getByLabel('Tracking number or link')
      .fill('https://www.dpdgroup.com/ch/mydpd/my-parcels/incoming?parcelNumber=06080000000001');
    const postcode = sheet.getByLabel(/^Delivery postcode/);
    // The example is the reader's country, not the carrier's.
    await expect(postcode).toHaveAttribute('placeholder', '75001');
    const add = sheet.getByRole('button', { name: 'Add parcel' });
    await postcode.fill('75');
    await expect(add).toBeDisabled();
    for (const national of ['75001', '8000', '1012 AB', '00-001']) {
      await postcode.fill(national);
      await expect(add).toBeEnabled();
      expect(await postcode.evaluate((field: HTMLInputElement) => field.validity.valid), national).toBe(true);
    }
    await postcode.fill('sw1a 1aa');
    await expect(postcode).toHaveCSS('text-transform', 'uppercase');
    await add.click();
    await expect(sheet).toBeHidden();
    await page.getByRole('button', { name: /^(?:Next up: )?DPD parcel abroad —/ }).click();
    const detail = page.getByRole('dialog', { name: 'DPD parcel abroad' });
    await detail.getByRole('button', { name: 'Change carrier from DPD Switzerland' }).click();
    const edit = page.getByRole('dialog', { name: 'Change carrier', exact: true });
    await expect(edit.getByLabel(/^Delivery postcode/)).toHaveValue('SW1A 1AA');
    await expect(edit.getByLabel(/^Delivery postcode/)).toHaveAttribute('placeholder', '75001');
  });
});

test('parcel celebration respects reduced motion and clears before the next interaction', async ({ page }) => {
  // Hold the short celebration while inspecting it, even on a busy CI runner.
  const now = Date.now();
  await page.clock.install({ time: now });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Search parcels' })).toBeVisible();
  await page.clock.pauseAt(now + 60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Add a parcel' }).click();
  let sheet = page.getByRole('dialog', { name: 'Add a parcel' });
  await sheet.getByLabel('Tracking number or link').fill('99.34.111111.22222222');
  await sheet.getByRole('button', { name: 'Add parcel' }).click();
  const burst = page.locator('.parcel-added-burst');
  await expect(burst).toHaveAttribute('data-reduced', 'true');
  await page.clock.runFor(150);
  const card = page.locator('.parcel-card-swipe[data-celebrating="highlight"]');
  await expect(card).toBeInViewport();
  expect(await card.evaluate((element) => element.getAnimations()
    .every((animation) => (animation.effect as KeyframeEffect).getKeyframes()
      .every((frame) => frame.transform === undefined)))).toBe(true);
  expect(await burst.evaluate((element) => element.getAnimations({ subtree: true })
    .every((animation) => (animation.effect as KeyframeEffect).getKeyframes()
      .every((frame) => frame.transform === undefined)))).toBe(true);
  // The decorative layer must let the next tap through, and leave no stale burst.
  await page.getByRole('button', { name: 'Add a parcel' }).click();
  await expect(burst).toHaveCount(0);
  sheet = page.getByRole('dialog', { name: 'Add a parcel' });
  await sheet.getByLabel('Tracking number or link').fill('99.34.111111.22222222');
  await sheet.getByRole('button', { name: 'Add parcel' }).click();
  await expect(sheet.getByRole('alert')).toContainText('already tracking this parcel');
  await expect(burst).toHaveCount(0);
  await sheet.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(burst).toHaveCount(0);
});

test('reveals the added card from another tab even when delivery filters hide it', async ({ page }) => {
  await page.getByRole('button', { name: 'Search parcels' }).click();
  await page.getByRole('searchbox', { name: 'Search parcels' }).fill('birthday');
  await page.locator('.app__navigation').getByRole('button', { name: 'Passport' }).click();
  await page.getByRole('button', { name: 'Add a parcel' }).click();
  const sheet = page.getByRole('dialog', { name: 'Add a parcel' });
  await sheet.getByLabel(/^Name/).fill('A new adventure');
  await sheet.getByLabel('Tracking number or link').fill('99.34.111111.33333333');
  await sheet.getByRole('button', { name: 'Add parcel' }).click();
  const card = page.locator('.parcel-card-swipe').filter({ hasText: 'A new adventure' });
  await expect(page.locator('.app__navigation').getByRole('button', { name: 'Deliveries' })).toHaveAttribute('aria-current', 'page');
  await expect(card).toHaveAttribute('data-celebrating', 'rumble');
  await expect(card).toBeInViewport();
  await card.locator('.parcel-card').click();
  await expect(page.getByRole('dialog', { name: 'A new adventure' })).toBeVisible();
  await expect(page.locator('.parcel-added-burst')).toHaveCount(0);
});

test('opens unknown postal tracking on 17TRACK in the selected language', async ({ page }) => {
  await page.getByRole('button', { name: 'Add a parcel' }).click();
  const sheet = page.getByRole('dialog', { name: 'Add a parcel' });
  await sheet.getByLabel(/^Name/).fill('Postal shipment');
  await sheet.getByLabel('Tracking number or link').fill('RA123456785IR');
  await expect(sheet.getByText('Unknown postal carrier', { exact: true })).toBeVisible();
  await expect(sheet.getByText(/Automatic updates aren’t available. Check 17TRACK/)).toHaveCount(0);
  await sheet.getByRole('button', { name: 'Add parcel' }).click();
  await page.getByRole('button', { name: /^(?:Next up: )?Postal shipment —/ }).click();
  let detail = page.getByRole('dialog', { name: 'Postal shipment' });
  const link = detail.getByRole('link', { name: 'Open the 17TRACK website' });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', 'https://t.17track.net/en#nums=RA123456785IR');
  await expect(detail.getByRole('button', { name: 'Check now', exact: true })).toBeVisible();
  await expect(detail.getByRole('button', { name: 'Change carrier from Unknown postal carrier' })).toBeVisible();
  await detail.getByRole('button', { name: 'Back', exact: true }).click();

  await page.locator('.account-trigger').click();
  await page.getByRole('combobox', { name: 'Language' }).selectOption('fr');
  await page.keyboard.press('Escape');
  await expect(page.locator('.settings-sheet')).toBeHidden();
  await page.getByRole('button', { name: /^(?:Next up: )?Postal shipment —/ }).click();
  detail = page.getByRole('dialog', { name: 'Postal shipment' });
  await expect(detail.getByRole('button', { name: /Transporteur postal inconnu/ })).toBeVisible();
  const frenchLink = detail.getByRole('link', { name: 'Ouvrir le site 17TRACK' });
  await expect(frenchLink).toBeVisible();
  await expect(frenchLink).toHaveAttribute('href', 'https://t.17track.net/fr#nums=RA123456785IR');
  await expect(detail.getByText(/Consultez 17TRACK ou choisissez le transporteur/)).toHaveCount(0);
  const viewport = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(viewport.scrollWidth).toBeLessThanOrEqual(viewport.clientWidth);
});

test('keeps invalid tracking input safely in the add sheet', async ({ page }) => {
  await page.getByRole('button', { name: 'Add a parcel' }).click();
  const sheet = page.getByRole('dialog', { name: 'Add a parcel' });
  await sheet.getByLabel('Tracking number or link').fill('hello there');

  await expect(sheet.getByText(/couldn’t find a tracking number/i)).toBeVisible();
  await expect(sheet.getByRole('button', { name: 'Add parcel' })).toBeDisabled();
  const viewport = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(viewport.scrollWidth).toBeLessThanOrEqual(viewport.clientWidth);
});

test('navigates nested carrier dialogs entirely by keyboard', async ({ page }) => {
  const parcel = page.getByRole('button', { name: /^(?:Next up: )?New trainers 👟 —/ });
  await parcel.click();
  const detail = page.getByRole('dialog', { name: 'New trainers 👟' });
  // The page itself takes the focus, so Tab reaches Back first.
  await expect(detail).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(detail.getByRole('button', { name: 'Back', exact: true })).toBeFocused();
  // Closed details-menu actions must not enter the Tab order.
  await page.keyboard.press('Tab');
  await expect(detail.getByLabel('Parcel actions', { exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(detail.getByRole('button', { name: 'Delete permanently' })).toBeHidden();

  const changeCarrier = detail.getByRole('button', { name: 'Change carrier from DHL' });
  await changeCarrier.click();
  const sheet = page.getByRole('dialog', { name: 'Change carrier' });
  const carrier = sheet.getByRole('button', { name: /^Carrier / });
  await expect(carrier).toBeFocused();
  await expect(carrier).toHaveAccessibleName('Carrier DHL');
  await page.keyboard.press('Enter');
  const picker = page.getByRole('dialog', { name: 'Carrier', exact: true });
  await picker.getByRole('combobox', { name: 'Search carriers' }).fill('DPD');
  await picker.getByRole('option', { name: 'DPD Switzerland', exact: true }).click();
  await expect(picker).toBeHidden();
  await expect(carrier).toBeFocused();
  await expect(carrier).toHaveAccessibleName('Carrier DPD Switzerland');
  await page.keyboard.press('Tab');
  const postcode = sheet.getByLabel(/postcode/i);
  await expect(postcode).toBeFocused();
  await postcode.fill('8000');
  // DPD Switzerland's lookup doesn't read the postcode's country, so the sheet asks for none.
  await expect(sheet.getByRole('combobox', { name: 'Delivery country', exact: true })).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(sheet.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(sheet.getByRole('button', { name: 'Save carrier', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(sheet.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(carrier).toBeFocused();
  await expect(page.getByRole('dialog')).toHaveCount(1);

  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(changeCarrier).toBeFocused();
  await expect(detail).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(detail).toBeHidden();
  await expect(parcel).toBeFocused();
});

test('keeps translated add-parcel guidance readable in every app language', async ({ page }) => {
  // Ten languages, each through the settings and the add sheet: more than the default 30 s on a busy runner.
  test.setTimeout(90_000);
  // Change away from the initial English value first: selecting an unchanged
  // option does not emit a change event or save a language preference.
  for (const [locale, action, title, close] of [
    ['de', 'Ein Paket hinzufügen', 'Paket hinzufügen', 'Schließen'],
    ['fr', 'Ajouter un colis', 'Ajouter un colis', 'Fermer'],
    ['it', 'Aggiungi un pacco', 'Aggiungi un pacco', 'Chiudi'],
    ['es', 'Añadir un paquete', 'Añadir un paquete', 'Cerrar'],
    ['pt', 'Adicionar uma encomenda', 'Adicionar uma encomenda', 'Fechar'],
    ['pt-br', 'Adicionar uma encomenda', 'Adicionar encomenda', 'Fechar'],
    ['pl', 'Dodaj przesyłkę', 'Dodaj przesyłkę', 'Zamknij'],
    ['ru', 'Добавить посылку', 'Добавить посылку', 'Закрыть'],
    ['zh', '添加包裹', '添加包裹', '关闭'],
    ['uk', 'Додати посилку', 'Додати посилку', 'Закрити'],
    ['en', 'Add a parcel', 'Add a parcel', 'Close'],
  ] as const) {
    await page.locator('.account-trigger').click();
    // The language is the first of the settings' choices, before the time format and the distance units.
    await page.locator('.language-control select').first().selectOption(locale);
    await page.keyboard.press('Escape');
    await expect(page.locator('.settings-sheet')).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('lang', documentLanguage(locale));
    await page.getByRole('button', { name: action, exact: true }).click();
    const sheet = page.getByRole('dialog', { name: title });
    await sheet.locator('#add-parcel-tracking').fill('99.34.111111.22222222');
    await expect(sheet.getByText('Swiss Post', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await sheet.getByRole('button', { name: close, exact: true }).click();
    expect(await page.evaluate(() => localStorage.getItem('deliveryTrackerLocale'))).toBe(locale);
  }
});
