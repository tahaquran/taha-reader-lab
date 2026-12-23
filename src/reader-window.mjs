/**
 * @typedef {{verse_key: string, pageNumbers: number[]}} PageRecord
 * @typedef {{includeThroughPage?: number, stopAfterVerseKey?: string, verses: PageRecord[]}} ReaderWindow
 */

/**
 * Highest source page that must be kept for the initial render.
 * @param {ReaderWindow} input
 */
export function mushafWindowLimit(input) {
  let limit = input.includeThroughPage
  if (input.stopAfterVerseKey) {
    const target = input.verses.find((verse) => verse.verse_key === input.stopAfterVerseKey)
    if (target && target.pageNumbers.length) {
      const targetPage = Math.min(...target.pageNumbers)
      // Same rule as the surah page: only extend past the opening window.
      if (limit == null || targetPage > limit) limit = targetPage + 1
    }
  }
  return limit
}

/**
 * True once the fetched verses already cover the initial window.
 * A deep ayah link keeps paging until that verse's page is included.
 * @param {ReaderWindow} input
 */
export function shouldStopMushafPageFetch(input) {
  if (input.stopAfterVerseKey) {
    const target = input.verses.find((verse) => verse.verse_key === input.stopAfterVerseKey)
    if (!target || !target.pageNumbers.length) return false
  }
  const seen = input.verses.flatMap((verse) => verse.pageNumbers)
  if (!seen.length) return false
  const limit = mushafWindowLimit(input)
  if (limit == null) return false
  return Math.max(...seen) > limit
}
