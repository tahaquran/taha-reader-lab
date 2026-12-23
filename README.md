# Taha Quran Reader Lab | مختبر قارئ طه

A small, runnable reader toolkit extracted from [Taha Quran](https://tahaquran.com/) and extended with a cursor-based loader. It demonstrates how a reader can load enough metadata for the opening view or follow a deeper reference without traversing the whole source. It is **not** the full production website and does not display Quran text.

أداة مستقلة لتجربة تحميل صفحات القارئ حسب الحاجة والوصول إلى موضع بعيد. يعمل العرض محليًا باللغتين العربية والإنجليزية، ببيانات مصطنعة فقط. هذه ليست نسخة الموقع الكامل.

## Quick start | التشغيل

Use Node.js 22 or newer. No package installation, provider account, credentials, or internet access is needed.

```sh
npm test
npm run demo
```

Open `http://127.0.0.1:4173/`. Try a deeper link, then set the batch limit to 2 and compare what the reader loads. Use the language button to switch between Arabic and English. Stop the local server with `Ctrl+C`. The server binds only to localhost. If needed, copy `.env.example` to `.env` and change `TAHA_DEMO_PORT`. The optional `npm run demo:cli` prints a synthetic example without a browser.

## Use the toolkit

```js
import { loadReaderWindow } from './src/index.mjs';

const initialView = await loadReaderWindow({
  includeThroughPage: 4,
  stopAfterVerseKey: 'sample:target',
  maxBatches: 6,
  loadBatch: async ({ cursor }) => cursor === null
    ? { records: [{ verse_key: 'sample:target', pageNumbers: [4] }], nextCursor: 'end' }
    : { records: [{ verse_key: 'sample:next', pageNumbers: [5] }], nextCursor: null },
});
```

The caller supplies the adapter and owns transport, authorization, storage, and data rights. The adapter returns page metadata in source order and a distinct cursor for each subsequent batch, or `null` when exhausted. A `signal` can cancel loading. The result reports `stopReason` (`window-covered`, `source-exhausted` or `batch-limit`), `requiredThroughPage`, `targetFound` (`null` without a target), the loaded metadata, and the batch count. Check the reason before assuming loading completed.

For adapters that already manage fetching, `mushafWindowLimit` returns the highest page required for the view and `shouldStopMushafPageFetch` checks whether a later page has been seen. A target beyond the opening window extends the limit one page beyond its first page; an unknown target does not mark the window covered.

The core engine has no network or persistence. The localhost demo serves its own synthetic files only. Do not commit production data or credentials. See [contributing](CONTRIBUTING.md), [security reporting](SECURITY.md), [third-party notices](THIRD_PARTY_NOTICES.md), and [MIT license](LICENSE).
Done.
