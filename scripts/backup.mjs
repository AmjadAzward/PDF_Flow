// Owner-only utility for macOS. Never run against an untrusted checkout.
import { execFileSync } from 'node:child_process';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const home = join(homedir(), '.config', 'pdf-flow', 'backups');
const project = readFileSync(new URL('../supabase/config.toml', import.meta.url), 'utf8')
  .match(/^project_id = "([a-z0-9]+)"/m)[1];
const tables = ['profiles', 'deployment_licenses', 'security_audit_logs'];
const key = Buffer.from(execFileSync('/usr/bin/security',
  ['find-generic-password', '-s', 'PDF-Flow', '-a', 'backup-key', '-w'], { encoding: 'utf8' }).trim(), 'hex');
if (key.length !== 32) throw new Error('Expected a 32-byte backup key in Keychain.');

function unpack(path) {
  const bytes = readFileSync(path);
  const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12));
  decipher.setAuthTag(bytes.subarray(12, 28));
  const plain = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]);
  const snapshot = JSON.parse(plain);
  if (snapshot.project !== project || !tables.every(table => Array.isArray(snapshot.data[table]))) {
    throw new Error('Wrong project or incomplete snapshot');
  }
  return plain;
}

const [, , action, input, output] = process.argv;
if (action === 'extract' && input && output) {
  writeFileSync(output, unpack(input), { mode: 0o600, flag: 'wx' });
} else if (action === 'verify' && input) {
  unpack(input);
  console.log('Authenticated snapshot for', project);
} else if (!action) {
  const query = 'select ' + tables.map(table =>
    `(select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.${table} t) as ${table}`).join(', ');
  const raw = execFileSync('npx', ['--no-install', 'supabase', 'db', 'query',
    '--remote=' + project, '--read-only', query], { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });
  const data = JSON.parse(raw).rows[0];
  const created = new Date().toISOString();
  const plain = Buffer.from(JSON.stringify({ project, created, data }));
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
  mkdirSync(home, { mode: 0o700, recursive: true });
  const path = join(home, created.replaceAll(':', '-') + '.enc');
  writeFileSync(path, Buffer.concat([iv, cipher.getAuthTag(), encrypted]), { mode: 0o600, flag: 'wx' });
  if (!unpack(path).equals(plain)) throw new Error('Snapshot verification failed');
  console.log('Verified encrypted snapshot', path);
} else throw new Error('Use no arguments, verify FILE, or extract FILE NEW_OUTPUT');
