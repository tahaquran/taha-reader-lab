import { mushafWindowLimit, shouldStopMushafPageFetch } from '../src/reader-window.mjs';

const openingPage = Number(process.env.TAHA_DEMO_INITIAL_PAGE ?? '4');
if (!Number.isSafeInteger(openingPage) || openingPage < 1) {
  throw new Error('TAHA_DEMO_INITIAL_PAGE must be a positive integer.');
}
const input = {
  includeThroughPage: openingPage,
  stopAfterVerseKey: 'example:target',
  verses: [
    { verse_key: 'example:start', pageNumbers: [openingPage] },
    { verse_key: 'example:target', pageNumbers: [openingPage + 2] },
    { verse_key: 'example:later', pageNumbers: [openingPage + 4] },
  ],
};
console.log(JSON.stringify({
  initialPage: openingPage,
  requiredThroughPage: mushafWindowLimit(input),
  stopFetching: shouldStopMushafPageFetch(input),
}, null, 2));
