import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { issue, validate } from './license.mjs';

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const host = 'pdf.example.com';
const token = issue(host, privateKey);

test('accepts the signed hostname regardless of case', () => {
  assert.equal(validate(token, host.toUpperCase(), publicKey).host, host);
});

test('rejects missing, forged and altered certificates', () => {
  const other = generateKeyPairSync('ed25519');
  for (const value of [undefined, 'bad', issue(host, other.privateKey), 'a' + token]) {
    assert.throws(() => validate(value, host, publicKey));
  }
});

test('rejects different hosts, wildcards and paths', () => {
  assert.throws(() => validate(token, 'other.example.com', publicKey));
  for (const value of ['*.example.com', 'example.com/path', '', 'https://example.com']) {
    assert.throws(() => issue(value, privateKey));
  }
});
