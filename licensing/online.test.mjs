import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authorize, verificationUrl, registry } from './online.mjs';
import { handle } from '../supabase/functions/deployment-licenses/handler.ts';

const verified = 'Bearer test.' + Buffer.from(JSON.stringify({
  sub: 'admin', aal: 'aal2', exp: Math.ceil(Date.now() / 1000) + 300,
})).toString('base64url') + '.mock';
const host = 'pdf.example.com';
const expires_at = new Date(Date.now() + 86400000).toISOString();
const id = crypto.randomUUID();
const post = (body, token = '') => new Request(registry, {
  method: 'POST', headers: { authorization: token }, body: JSON.stringify(body),
});
function caller(role, status) {
  return {
    auth: { getUser: async () => ({ data: { user: { id: 'admin' } } }) },
    from(table) {
      assert.equal(table, 'profiles');
      return { select: () => ({ eq: () => ({ single: () => ({ data: { role, status } }) }) }) };
    },
  };
}

test('only active administrators can manage licenses', async () => {
  for (const action of ['list', 'issue', 'pause', 'activate', 'renew', 'revoke']) {
    assert.equal((await handle(post({ action }), {})).status, 401);
    for (const profile of [caller('user', 'active'), caller('admin', 'suspended'), caller('admin', 'active')]) {
      assert.equal((await handle(post({ action }, 'Bearer test'), profile)).status, 403);
    }
  }
});

test('one-time key is hashed in storage and omitted from public verification', async () => {
  const admin = caller('admin', 'active');
  let stored;
  const db = {
    ...admin,
    from(table) {
      if (table === 'profiles') return admin.from(table);
      return { insert(row) {
        stored = row;
        return { select: () => ({ single: () => ({ data: { id, host, expires_at } }) }) };
      } };
    },
    rpc(name, args) {
      assert.equal(name, 'authorize_pdf_build');
      return { maybeSingle: () => ({ data: args.p_hash === stored.key_hash && args.p_host === host
        ? { id, host, expires_at } : null }) };
    },
  };
  const response = await handle(post({ action: 'issue', host, expires_at }, verified), db);
  const { key } = await response.json();
  assert.match(key, /^pdf_[a-f0-9]{64}$/);
  assert.match(stored.key_hash, /^[a-f0-9]{64}$/);
  assert.equal(JSON.stringify(stored).includes(key), false);
  const send = (url, options) => handle(new Request(url, options), db);
  const result = await authorize(host, key, send);
  assert.deepEqual(result, { host, id });
  assert.equal(verificationUrl(result).includes(key), false);
  await assert.rejects(authorize('other.example.com', key, send));
  await assert.rejects(authorize(host, 'pdf_' + '0'.repeat(64), send));
  await assert.rejects(authorize(host, key, async () => new Response(null, { status: 503 })));
  await assert.rejects(authorize(host, key, async () => Response.json({ host, id, expires_at: '2000-01-01' })));
});
