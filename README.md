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

## Demo scenario: deep link stops at the batch cap

To see the loader stop before it reaches a deep link, keep the opening page at **4**, choose **Deeper synthetic reference** (`sample:E`), and set **Maximum batches** to **2**. Run the simulation. The first two synthetic batches contain pages 1–4 and 5–7; the target is in the next batch, on page 8.

The result reports **Required through page: 9** and **Batches loaded: 2**. In Arabic, the status reads **لم يظهر المرجع المطلوب. بلغ القارئ حد الدفعات قبل اكتمال النطاق.** (the target has not appeared, and the batch cap was reached before the required window was covered). The page strip marks pages 1–7 as loaded required pages and pages 8–12 as not loaded; page 8 is not highlighted as the target because it has not been fetched. This is a batch-limit outcome, not proof that the reference is absent. Raising the cap to 4 lets the demo fetch the target batch and show the target page.

### سيناريو العرض: توقف الرابط العميق عند حد الدفعات

لمشاهدة توقف التحميل قبل الوصول إلى الرابط العميق، اترك صفحة البداية على **4**، واختر **مرجع تجريبي بعيد** (`sample:E`)، واضبط **أقصى عدد دفعات** على **2**، ثم شغّل المحاكاة. الدفعتان الأوليان تحتويان الصفحات 1–4 ثم 5–7؛ أما الهدف فيقع في الدفعة التالية على الصفحة 8.

ستظهر النتيجة **آخر صفحة مطلوبة: 9** و**الدفعات المقروءة: 2**، مع رسالة تفيد بأن الهدف لم يظهر وأن حد الدفعات انتهى قبل تغطية النطاق. يوضح شريط الصفحات أن الصفحات 1–7 حُمّلت، والصفحات 8–12 لم تُحمّل؛ ولن تُميّز الصفحة 8 كهدف لأنها لم تصل بعد. هذا يعني أن حد الدفعات أوقف المحاكاة، وليس أن المرجع غير موجود. عند رفع الحد إلى 4، تُحمّل الدفعة التي تضم الهدف وتظهر صفحة المرجع.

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
