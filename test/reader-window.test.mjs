import assert from 'node:assert/strict';
import test from 'node:test';
import { mushafWindowLimit, shouldStopMushafPageFetch } from '../src/reader-window.mjs';

const row = (verse_key, ...pageNumbers) => ({ verse_key, pageNumbers });

test('stops only once a later page has been observed', () => {
  const input = { includeThroughPage: 8, verses: [row('sample:a', 2), row('sample:b', 8)] };
  assert.equal(mushafWindowLimit(input), 8);
  assert.equal(shouldStopMushafPageFetch(input), false);
  assert.equal(shouldStopMushafPageFetch({ ...input, verses: [...input.verses, row('sample:c', 9)] }), true);
});

test('an in-window target does not extend the opening window', () => {
  const input = { includeThroughPage: 8, stopAfterVerseKey: 'sample:a', verses: [row('sample:a', 3)] };
  assert.equal(mushafWindowLimit(input), 8);
  assert.equal(shouldStopMushafPageFetch(input), false);
});

test('a deeper target extends by one page from its first page', () => {
  const input = { includeThroughPage: 8, stopAfterVerseKey: 'sample:b', verses: [row('sample:a', 2), row('sample:b', 14, 15), row('sample:c', 17)] };
  assert.equal(mushafWindowLimit(input), 15);
  assert.equal(shouldStopMushafPageFetch(input), true);
});

test('does not stop when a target is missing or has no page metadata', () => {
  for (const verses of [[row('sample:a', 20)], [row('sample:a', 20), row('sample:b')]]) {
    assert.equal(shouldStopMushafPageFetch({ includeThroughPage: 8, stopAfterVerseKey: 'sample:b', verses }), false);
  }
});

test('without metadata or a limit there is nothing to stop on', () => {
  assert.equal(mushafWindowLimit({ verses: [] }), undefined);
  assert.equal(shouldStopMushafPageFetch({ includeThroughPage: 9, verses: [] }), false);
  assert.equal(shouldStopMushafPageFetch({ verses: [row('sample:a', 20)] }), false);
});
