import { createPublicKey } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { issue } from './license.mjs';

const key = readFileSync(join(homedir(), '.config', 'pdf-flow', 'signing.pem'));
const expected = readFileSync(new URL('./public.pem', import.meta.url), 'utf8');
if (createPublicKey(key).export({ type: 'spki', format: 'pem' }).trim() !== expected.trim()) {
  throw new Error('The signing key does not match this project.');
}
console.log(issue(process.argv[2], key));
