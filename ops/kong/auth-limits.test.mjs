import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { LuaFactory } from 'wasmoon';

const source = readFileSync(new URL('./auth-limits.lua', import.meta.url), 'utf8');

// Kong's PDK and the shared counters, as far as the function uses them. Each call returns
// what the function did with the request: refused it (status) or passed it on to Auth.
const harness = `
local counters = {}
local shared = {
  get = function(_, key) return counters[key] end,
  incr = function(_, key, value, init) counters[key] = (counters[key] or init) + value end,
}
local request, outcome
kong = {
  request = {
    get_header = function(name) return request.headers[name] end,
    get_path = function() return request.path end,
    get_method = function() return request.method end,
  },
  service = { request = {
    set_header = function(name, value) outcome.headers[name] = value end,
    clear_header = function(name) outcome.headers[name] = false end,
  } },
  response = {
    exit = function(status, body, headers)
      outcome.status, outcome.code, outcome.retry = status, body.error_code, headers and headers["Retry-After"]
    end,
  },
}
ngx = { shared = { kong_rate_limiting_counters = shared }, time = function() return clock end }
clock = 1765800100
local handler = load(SOURCE)()

function call(method, path, address)
  request = { method = method, path = path, headers = { ["cf-connecting-ip"] = address ~= "" and address or nil } }
  outcome = { headers = {} }
  handler()
  return (outcome.status or "") .. "|" .. (outcome.code or "") .. "|" .. (outcome.retry or "")
    .. "|" .. tostring(outcome.headers["x-client-network"])
end

function counted()
  local total = 0
  for _, value in pairs(counters) do total = total + value end
  return total
end
`;

async function gateway() {
  const lua = await new LuaFactory().createEngine();
  lua.global.set('SOURCE', source);
  await lua.doString(harness);
  const call = lua.global.get('call');
  const counted = lua.global.get('counted');
  return {
    call(method, path, address = '203.0.113.7') {
      // No address (null) stands for a call from inside the stack.
      const [status, code, retry, network] = call(method, path, address ?? '').split('|');
      return { status: status ? Number(status) : null, code: code || null, retry: retry || null, network };
    },
    /** Emails counted across every window. */
    counted: () => counted(),
    close: () => lua.global.close(),
  };
}

const passed = network => ({ status: null, code: null, retry: null, network });
const refused = { status: 422, code: 'signup_disabled', retry: null, network: 'nil' };

test('refuses password sign-up for every caller, method and spelling of the path', async () => {
  const kong = await gateway();
  for (const path of ['/auth/v1/signup', '/auth/v1/SignUp', '/auth/v1/signup/', '/auth/v1//signup']) {
    assert.deepEqual(kong.call('POST', path), refused, path);
  }
  assert.deepEqual(kong.call('GET', '/auth/v1/signup'), refused);
  // Calls from inside the stack, without Cloudflare's address, are refused too.
  assert.deepEqual(kong.call('POST', '/auth/v1/signup', null), refused);
  assert.equal(kong.counted(), 0);
  kong.close();
});

test('email codes pass: asking for one is counted, checking it is not', async () => {
  const kong = await gateway();
  assert.deepEqual(kong.call('POST', '/auth/v1/otp'), passed('203.0.113.7'));
  assert.equal(kong.counted(), 3);
  assert.deepEqual(kong.call('POST', '/auth/v1/verify'), passed('203.0.113.7'));
  assert.deepEqual(kong.call('GET', '/auth/v1/verify'), passed('203.0.113.7'));
  assert.equal(kong.counted(), 3);
  kong.close();
});

test('the review account, Apple and Google sign-ins pass untouched', async () => {
  const kong = await gateway();
  // Every grant (password, id_token, pkce, refresh_token) is a query on the same path,
  // and Kong gives the path without its query.
  assert.deepEqual(kong.call('POST', '/auth/v1/token'), passed('203.0.113.7'));
  // Web sign-in with Google or Apple goes out by /authorize and back by /callback, which
  // Apple posts to.
  assert.deepEqual(kong.call('GET', '/auth/v1/authorize'), passed('203.0.113.7'));
  assert.deepEqual(kong.call('GET', '/auth/v1/callback'), passed('203.0.113.7'));
  assert.deepEqual(kong.call('POST', '/auth/v1/callback'), passed('203.0.113.7'));
  for (const [method, path] of [['GET', '/auth/v1/user'], ['PUT', '/auth/v1/user'], ['POST', '/auth/v1/logout'],
    ['PUT', '/auth/v1/admin/users/0b5f3c3e-1d2a-4f7e-9c1b-2a3d4e5f6a7b'], ['GET', '/auth/v1/settings']]) {
    assert.deepEqual(kong.call(method, path), passed('203.0.113.7'), `${method} ${path}`);
  }
  assert.equal(kong.counted(), 0);
  kong.close();
});

test('names the network: an IPv4 address or an IPv6 /64, and nothing without Cloudflare', async () => {
  const kong = await gateway();
  assert.equal(kong.call('POST', '/auth/v1/token', '2001:db8:aa:bb:1:2:3:4').network, '2001:db8:aa:bb::/64');
  assert.equal(kong.call('POST', '/auth/v1/token', '2001:db8::1').network, '2001:db8:0:0::/64');
  assert.equal(kong.call('POST', '/auth/v1/token', '::ffff:198.51.100.4').network, '198.51.100.4');
  assert.equal(kong.call('POST', '/auth/v1/token', null).network, 'false');
  kong.close();
});

test('caps the emails a network asks for at 5 in 5 minutes, with Auth\'s own answer', async () => {
  const kong = await gateway();
  for (let i = 0; i < 5; i += 1) assert.equal(kong.call('POST', '/auth/v1/otp').status, null);
  assert.deepEqual(kong.call('POST', '/auth/v1/recover'),
    { status: 429, code: 'over_request_rate_limit', retry: '200', network: '203.0.113.7' });
  // Another network, and sign-ins that send no email, still pass.
  assert.equal(kong.call('POST', '/auth/v1/otp', '198.51.100.9').status, null);
  assert.equal(kong.call('POST', '/auth/v1/token').status, null);
  kong.close();
});
