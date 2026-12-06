import assert from 'node:assert/strict';
import test from 'node:test';
import { checkClaims, linkState } from './check-claim-links.mjs';

test('a claim page that is gone fails the check; a refusal, an error or a timeout is only reported', () => {
  assert.equal(linkState({ status: 200 }), 'ok');
  assert.equal(linkState({ status: 301 }), 'ok');
  for (const status of [404, 410]) assert.equal(linkState({ status }), 'gone');
  for (const status of [403, 429, 500, 503]) assert.equal(linkState({ status }), 'unknown');
  assert.equal(linkState({ error: 'ENOTFOUND' }), 'gone');
  for (const error of ['TimeoutError', 'ECONNRESET', 'CERT_HAS_EXPIRED']) assert.equal(linkState({ error }), 'unknown');
});

test('only the carriers with a claim page are asked, each once', async () => {
  const asked = [];
  const results = await checkClaims([
    { id: 'b-post', claim: 'https://b.example/claims' },
    { id: 'no-claim' },
    { id: 'a-post', claim: 'https://a.example/claims' },
  ], async (url) => { asked.push(url); return url.startsWith('https://a.') ? { status: 404 } : { status: 200 }; });
  assert.deepEqual(asked.sort(), ['https://a.example/claims', 'https://b.example/claims']);
  assert.deepEqual(results.map(({ id, state }) => [id, state]), [['a-post', 'gone'], ['b-post', 'ok']]);
});
