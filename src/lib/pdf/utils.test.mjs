import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeFileName } from './utils.js';

test('keeps accented letters and non-Latin scripts', () => {
  assert.equal(sanitizeFileName('Résumé 2026.pdf'), 'Résumé 2026');
  assert.equal(sanitizeFileName('ஆவணம்.pdf'), 'ஆவணம்');
  assert.equal(sanitizeFileName('සිංහල ලිපිය.pdf'), 'සිංහල ලිපිය');
  assert.equal(sanitizeFileName('合同.pdf'), '合同');
  assert.equal(sanitizeFileName('عقد.pdf'), 'عقد');
});

test('keeps safe punctuation', () => {
  assert.equal(sanitizeFileName('Report (final) v1.2.pdf'), 'Report (final) v1.2');
});

test('removes characters that are unsafe in file names', () => {
  assert.equal(sanitizeFileName('a/b\\c:d*e?f"g<h>i|j.pdf'), 'abcdefghij');
  assert.equal(sanitizeFileName('line\nbreak\u0000.pdf'), 'linebreak');
  assert.equal(sanitizeFileName('../../etc/passwd'), 'etcpasswd');
});

test('trims edge dots and spaces and collapses whitespace', () => {
  assert.equal(sanitizeFileName('  ..hidden  name..  .pdf'), 'hidden name');
});

test('normalizes decomposed characters to NFC', () => {
  assert.equal(sanitizeFileName('Résumé.pdf'), 'Résumé');
});

test('falls back when nothing usable is left', () => {
  assert.equal(sanitizeFileName(''), 'document');
  assert.equal(sanitizeFileName(undefined), 'document');
  assert.equal(sanitizeFileName('???.pdf'), 'document');
  assert.equal(sanitizeFileName('.pdf', 'scan'), 'scan');
});

test('limits length to 80 characters without splitting a character', () => {
  assert.equal(sanitizeFileName(`${'a'.repeat(100)}.pdf`), 'a'.repeat(80));
  const emoji = sanitizeFileName(`${'📄'.repeat(100)}.pdf`);
  assert.equal(Array.from(emoji).length, 80);
  assert.equal(emoji, '📄'.repeat(80));
});
