export const fixtures = [
  [{ verse_key: 'sample:A', pageNumbers: [1, 2] }, { verse_key: 'sample:B', pageNumbers: [3, 4] }],
  [{ verse_key: 'sample:C', pageNumbers: [5] }, { verse_key: 'sample:D', pageNumbers: [6, 7] }],
  [{ verse_key: 'sample:E', pageNumbers: [8, 9] }, { verse_key: 'sample:F', pageNumbers: [10] }],
  [{ verse_key: 'sample:G', pageNumbers: [11, 12] }],
];

export async function loadSyntheticBatch({ cursor, signal }) {
  signal?.throwIfAborted();
  const batch = cursor === null ? 0 : Number(cursor);
  if (!Number.isSafeInteger(batch) || batch < 0 || batch >= fixtures.length) throw new RangeError('Invalid demo batch');
  return { records: fixtures[batch], nextCursor: batch + 1 < fixtures.length ? String(batch + 1) : null };
}
