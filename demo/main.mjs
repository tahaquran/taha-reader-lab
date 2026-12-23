import { loadReaderWindow } from '/src/load-reader-window.mjs';
import { loadSyntheticBatch } from '/demo/fixture.mjs';

const copy = {
  ar: { brand:'شبكة طه القرآنية',eyebrow:'عرض محلي ببيانات تجريبية',title:'مختبر تخطيط القارئ',intro:'جرّب كيف يحدد القارئ الصفحات اللازمة للعرض الأول، وكيف يصل لرابط بعيد دون تحميل كل الصفحات.',controls:'إعداد المحاكاة',start:'الصفحة المطلوبة أولًا',target:'هدف الرابط',none:'بدون هدف',near:'مرجع تجريبي قريب',far:'مرجع تجريبي بعيد',missing:'مرجع تجريبي غير موجود',budget:'أقصى عدد دفعات',run:'شغّل المحاكاة',result:'نتيجة المحاكاة',through:'آخر صفحة مطلوبة',batches:'الدفعات المقروءة',timeline:'الصفحات التجريبية',note:'الأرقام والمراجع في العرض مصطنعة للتجربة. لا يوجد نص قرآني أو اتصال بأي خدمة خارجية.',covered:'اكتمل النطاق المطلوب، وتوقف جلب الدفعات.',limit:'بلغ القارئ حد الدفعات قبل اكتمال النطاق.',exhausted:'انتهت الدفعات المتاحة قبل اكتمال النطاق.',notFound:'لم يظهر المرجع المطلوب.',error:'تعذّر تشغيل المحاكاة.',loaded:'صفحة جرى تحميلها',required:'صفحة مطلوبة جرى تحميلها',unloaded:'صفحة لم تُحمّل',targetPage:'صفحة المرجع المطلوب' },
  en: { brand:'Taha Quran',eyebrow:'Local demo with synthetic data',title:'Reader planning lab',intro:'See how a reader loads just enough pages for the opening view or follows a deeper link without loading the whole source.',controls:'Simulation settings',start:'Opening page',target:'Link target',none:'No target',near:'Nearby synthetic reference',far:'Deeper synthetic reference',missing:'Missing synthetic reference',budget:'Maximum batches',run:'Run simulation',result:'Simulation result',through:'Required through page',batches:'Batches loaded',timeline:'Synthetic pages',note:'All page numbers and references in this demo are synthetic. No Quran text or external service is used.',covered:'The requested window is covered. Loading stopped.',limit:'The batch limit was reached before the window was covered.',exhausted:'The source ran out before the window was covered.',notFound:'The target was not found.',error:'The simulation could not run.',loaded:'Loaded page',required:'Loaded required page',unloaded:'Unloaded page',targetPage:'Target page' },
};
const $ = (selector) => document.querySelector(selector);
const language = $('#language');
let lang = 'ar';
let request = 0;
function translate() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  language.textContent = lang === 'ar' ? 'English' : 'العربية';
  language.lang = lang === 'ar' ? 'en' : 'ar';
  for (const node of document.querySelectorAll('[data-copy]')) node.textContent = copy[lang][node.dataset.copy];
}
async function simulate() {
  const id = ++request;
  const t = copy[lang];
  const value = $('#target').value || undefined;
  try {
    const summary = await loadReaderWindow({ includeThroughPage: Number($('#start').value), stopAfterVerseKey: value, maxBatches: Number($('#budget').value), loadBatch: loadSyntheticBatch });
    if (request !== id) return;
    $('#through').textContent = summary.requiredThroughPage;
    $('#batches').textContent = summary.batches;
    const stop = { 'source-exhausted': t.exhausted, 'batch-limit': t.limit, 'window-covered': t.covered }[summary.stopReason];
    $('#outcome').textContent = (summary.targetFound === false ? `${t.notFound} ` : '') + stop;
    const loaded = new Set(summary.verses.flatMap(record => record.pageNumbers));
    const target = summary.verses.find(record => record.verse_key === value)?.pageNumbers[0];
    $('#pages').replaceChildren(...Array.from({ length: 12 }, (_, index) => {
      const page = index + 1;
      const item = document.createElement('li');
      const label = page === target ? 'targetPage' : !loaded.has(page) ? 'unloaded' : page <= summary.requiredThroughPage ? 'required' : 'loaded';
      item.className = { targetPage: 'target', required: 'required', loaded: 'extra', unloaded: '' }[label];
      item.textContent = String(page);
      item.setAttribute('aria-label', `${t[label]} ${page}`);
      return item;
    }));
  } catch {
    if (request === id) $('#outcome').textContent = t.error;
  }
}
$('#settings').addEventListener('submit', (event) => { event.preventDefault(); void simulate(); });
language.addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; translate(); void simulate(); });
translate();
void simulate();
