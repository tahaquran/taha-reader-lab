import { mushafWindowLimit, shouldStopMushafPageFetch } from './reader-window.mjs';

/**
 * Load just the records a reader needs from a supplied, cursor-based adapter.
 * The adapter owns transport, authorization, attribution and storage policy.
 * @param {{includeThroughPage:number, stopAfterVerseKey?:string, maxBatches?:number,
 * signal?:AbortSignal, loadBatch:(input:{cursor:string|null,signal?:AbortSignal})=>
 * Promise<{records:{verse_key:string,pageNumbers:number[]}[], nextCursor:string|null}>}} input
 */
export async function loadReaderWindow(input) {
  const { includeThroughPage, stopAfterVerseKey, loadBatch, signal } = input;
  const maxBatches = input.maxBatches ?? 8;
  if (!Number.isSafeInteger(includeThroughPage) || includeThroughPage < 1) {
    throw new RangeError('includeThroughPage must be a positive integer');
  }
  if (!Number.isSafeInteger(maxBatches) || maxBatches < 1) {
    throw new RangeError('maxBatches must be a positive integer');
  }
  if (typeof loadBatch !== 'function') throw new TypeError('loadBatch must be a function');
  const records = new Map();
  const usedCursors = new Set();
  let cursor = null;

  for (let batches = 1; batches <= maxBatches; batches += 1) {
    signal?.throwIfAborted();
    const batch = await loadBatch({ cursor, signal });
    signal?.throwIfAborted();
    if (!batch || !Array.isArray(batch.records) || !(batch.nextCursor === null || typeof batch.nextCursor === 'string')) {
      throw new TypeError('Invalid reader batch');
    }
    for (const record of batch.records) {
      if (!record || typeof record.verse_key !== 'string' || !record.verse_key || !Array.isArray(record.pageNumbers) ||
          record.pageNumbers.some(page => !Number.isSafeInteger(page) || page < 1)) {
        throw new TypeError('Invalid reader record');
      }
      const merged = new Set(records.get(record.verse_key) ?? []);
      for (const page of record.pageNumbers) merged.add(page);
      records.set(record.verse_key, [...merged].sort((a, b) => a - b));
    }
    const verses = [...records].map(([verse_key, pageNumbers]) => ({ verse_key, pageNumbers }));
    const window = { includeThroughPage, stopAfterVerseKey, verses };
    const requiredThroughPage = mushafWindowLimit(window);
    const targetFound = stopAfterVerseKey ? Boolean(records.get(stopAfterVerseKey)?.length) : null;
    const covered = shouldStopMushafPageFetch(window);
    let stopReason;
    if (covered) stopReason = 'window-covered';
    else if (batch.nextCursor === null) stopReason = 'source-exhausted';
    else if (batch.nextCursor === cursor || usedCursors.has(batch.nextCursor)) throw new Error('Repeated reader cursor');
    else if (batches === maxBatches) stopReason = 'batch-limit';
    if (stopReason) return { requiredThroughPage, verses, targetFound, batches, stopReason };
    usedCursors.add(batch.nextCursor);
    cursor = batch.nextCursor;
  }
}
