import assert from 'node:assert/strict';
import test from 'node:test';
import { loadReaderWindow } from '../src/index.mjs';
import { loadSyntheticBatch } from '../demo/fixture.mjs';

test('ordinary first view stops without traversing the full source', async () => {
  const out = await loadReaderWindow({ includeThroughPage: 4, loadBatch: loadSyntheticBatch });
  assert.deepEqual([out.requiredThroughPage, out.batches, out.stopReason, out.targetFound], [4, 2, 'window-covered', null]);
});
test('a deep link extends the window and stops once it is covered', async () => {
  const out = await loadReaderWindow({ includeThroughPage: 4, stopAfterVerseKey: 'sample:E', loadBatch: loadSyntheticBatch });
  assert.deepEqual([out.requiredThroughPage, out.batches, out.stopReason, out.targetFound], [9, 3, 'window-covered', true]);
});
test('reports missing target when source is exhausted', async () => {
  const out = await loadReaderWindow({ includeThroughPage: 4, stopAfterVerseKey: 'sample:missing', loadBatch: loadSyntheticBatch });
  assert.deepEqual([out.batches, out.stopReason, out.targetFound], [4, 'source-exhausted', false]);
});
test('respects the batch budget without pretending it covered the window', async () => {
  let calls = 0;
  const out = await loadReaderWindow({ includeThroughPage: 4, stopAfterVerseKey: 'sample:E', maxBatches: 2,
    loadBatch(input) { calls++; return loadSyntheticBatch(input); } });
  assert.equal(calls, 2);
  assert.deepEqual([out.stopReason, out.targetFound], ['batch-limit', false]);
});
test('merges repeated records without duplicate page numbers', async () => {
  const loadBatch = ({ cursor }) => cursor === null ? { records: [{ verse_key: 'sample:A', pageNumbers: [2, 1, 2] }], nextCursor: 'next' }
    : { records: [{ verse_key: 'sample:A', pageNumbers: [3, 2] }], nextCursor: null };
  const out = await loadReaderWindow({ includeThroughPage: 2, loadBatch });
  assert.deepEqual(out.verses, [{ verse_key: 'sample:A', pageNumbers: [1, 2, 3] }]);
});
test('rejects pagination cycles and invalid data', async () => {
  await assert.rejects(loadReaderWindow({ includeThroughPage: 3, loadBatch: async () => ({ records: [], nextCursor: 'same' }) }), /Repeated/);
  await assert.rejects(loadReaderWindow({ includeThroughPage: 3, loadBatch: async () => ({ records: [{ verse_key: 'sample:A', pageNumbers: [0] }], nextCursor: null }) }), /Invalid reader record/);
});
test('does not fetch when cancelled before the first batch or keep data after cancellation', async () => {
  const first = new AbortController(); first.abort();
  let calls = 0;
  await assert.rejects(loadReaderWindow({ includeThroughPage: 2, signal: first.signal, loadBatch: async () => { calls++; } }), { name: 'AbortError' });
  assert.equal(calls, 0);
  const second = new AbortController();
  await assert.rejects(loadReaderWindow({ includeThroughPage: 2, signal: second.signal, loadBatch: async () => {
    second.abort(); return { records: [], nextCursor: null };
  } }), { name: 'AbortError' });
});
