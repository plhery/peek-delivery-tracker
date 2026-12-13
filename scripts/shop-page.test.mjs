import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { masked, readPage, siteOf } from './shop-page.mjs';

const shared = join(import.meta.dirname, '..', 'shared', 'shop-import');
const rules = (shop) => JSON.parse(readFileSync(join(shared, `${shop}.json`), 'utf8'));
const fixture = (shop, name) => readFileSync(join(shared, 'fixtures', shop, name), 'utf8');
const temuOrders = 'https://www.temu.com/bgt_orders.html';

test('reads a saved page with a shop\'s rules, on the site whose hosts hold its address', () => {
  assert.equal(siteOf(rules('shein'), 'https://m.shein.com/fr/user/orders/list'), 'fr.shein.com');
  const answer = readPage(fixture('temu', 'orders-mobile.html'), { url: temuOrders, rules: rules('temu') });
  assert.equal(answer.page, 'orders');
  assert.equal(answer.understood, true);
  assert.equal(answer.orders.length, 2);
});

test('masks the page and the state it reads from a script, and keeps their shape', () => {
  const answer = readPage(fixture('temu', 'orders-mobile.html'), { url: temuOrders, rules: rules('temu'), sample: true });
  const layout = answer.sample.layout;

  assert.doesNotMatch(layout, /Wool socks|PO-211|SynthPkg/);
  assert.match(layout, /<script>window\.rawData = \{"stores":/);
  assert.match(layout, /"parentOrderSn":"xx-000-0{17}"/);
  // Read again, the masked state is still the orders page's, though no masked number fits the rules' order numbers.
  assert.deepEqual(readPage(layout, { url: temuOrders, rules: rules('temu') }).orders, []);
});

test('keeps field names, codes, locales and time zones, and masks every other word and number', () => {
  assert.deepEqual(masked({ status: 'IN_TRANSIT', lang: 'fr-FR', zone: 'Europe/Paris', code: 2, at: 1797152400, '12345678': 'Rue 9' }),
    { status: 'IN_TRANSIT', lang: 'fr-FR', zone: 'Europe/Paris', code: 2, at: 0, '00000000': 'xxx 0' });
});
