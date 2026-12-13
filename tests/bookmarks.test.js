import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, generateSlug, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.js';

test('URLs with and without https normalize to the same saved value', () => {
  assert.equal(normalizeUrl('https://www.example.com'), normalizeUrl('www.example.com'));
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com/');
});

test('empty, corrupted, legacy, and non-array storage values recover without throwing', () => {
  for (const value of [null, '', '{not json', '"legacy value"', '["https://legacy.example"]', '{"url":"https://example.com"}']) {
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('loading drops malformed entries instead of returning raw parsed storage', () => {
  const loaded = loadBookmarks(JSON.stringify([
    { url: 'example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-abcd' },
    { url: 'https://example.org', slug: 'bad-slug' },
    null,
  ]));

  assert.deepEqual(loaded, [{ url: 'https://example.com/', slug: 'mona-7fk2' }]);
});

test('saved bookmarks use the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});

test('generated slugs use four base62 characters and avoid existing slugs', () => {
  const values = [0, 0.5];
  const slug = generateSlug(() => values.shift(), ['mona-0000']);

  assert.match(slug, /^mona-[0-9A-Za-z]{4}$/);
  assert.notEqual(slug, 'mona-0000');
});
