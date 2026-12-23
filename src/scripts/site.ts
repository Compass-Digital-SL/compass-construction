export {};
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

/* menu */
const menu = $<HTMLDialogElement>('[data-menu]');
$('[data-open-menu]')?.addEventListener('click', () => menu?.showModal());
menu?.addEventListener('click', (e) => { if (e.target === menu || (e.target as Element).closest('[data-shut], a')) menu.close(); });
matchMedia('(min-width: 1081px)').addEventListener('change', () => menu?.close());

/* hero: three states of the same building, from the same camera */
const views = $$('.views picture'), tabs = $$('.switch button');
const ready = () => views.forEach((v) => { v.hidden = false; });
if (views.length) { if (document.readyState === 'complete') setTimeout(ready, 600); else addEventListener('load', () => setTimeout(ready, 600)); }
tabs.forEach((b, i) => b.addEventListener('click', async () => {
  ready(); tabs.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)));
  try { await $<HTMLImageElement>('img', views[i])!.decode(); } catch { /* show it anyway */ }
  if (tabs[i].getAttribute('aria-pressed') === 'true') { views.forEach((v, k) => v.classList.toggle('on', k === i)); $('[data-view-text]')!.textContent = b.dataset.text!; }
}));

/* services: the picture follows the row in hand */
const rows = $$('.svc-list > li');
rows.forEach((li) => ['pointerenter', 'focusin'].forEach((ev) => li.addEventListener(ev, () => rows.forEach((r) => r.classList.toggle('on', r === li)))));

/* method: the model follows the step being read */
const steps = $$('.steps > li'), stage = $$('.stage img'), ruler = $$('.ruler span');
if (steps.length) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const n = steps.indexOf(e.target as HTMLElement); stage.forEach((s, i) => s.classList.toggle('on', i === n)); ruler.forEach((s, i) => s.classList.toggle('on', i <= n)); }), { rootMargin: '-48% 0px -48% 0px' });
  steps.forEach((s) => io.observe(s));
}

/* portfolio filter */
const filters = $$('.filter button');
if (filters.length) {
  const items = $$('.all > li'), status = $('[data-count]')!;
  const apply = (cat: string, push = true) => {
    if (!filters.some((b) => b.dataset.cat === cat)) cat = 'all';
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    const shown = items.filter((li) => { li.hidden = cat !== 'all' && li.dataset.cat !== cat; return !li.hidden; });
    // odd one out goes full width, so rows always close
    items.forEach((li) => li.classList.toggle('wide', li === shown[0] && (shown.length % 2 === 1 || cat === 'all') || (cat === 'all' && li === shown.at(-1) && shown.length % 2 === 0)));
    status.textContent = `Showing ${shown.length} of ${items.length} concepts`;
    if (push) history.replaceState(null, '', cat === 'all' ? location.pathname : `?type=${encodeURIComponent(cat)}`);
  };
  filters.forEach((b) => b.addEventListener('click', () => apply(b.dataset.cat!)));
  apply(new URLSearchParams(location.search).get('type') ?? 'all', false);
}

/* gallery */
const box = $<HTMLDialogElement>('.box');
if (box) {
  const reel = $('.reel', box)!, slides = $$('li', reel), count = $('[data-at]', box)!, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 0, goal = -1;
  const say = () => { count.textContent = `${at + 1} of ${slides.length}`; };
  const go = (i: number, jump = false) => { at = goal = (i + slides.length) % slides.length; reel.scrollTo({ left: at * reel.clientWidth, behavior: jump || calm.matches ? 'instant' : 'smooth' }); say(); };
  $$('[data-shot]').forEach((b, i) => b.addEventListener('click', () => { box.showModal(); go(i, true); }));
  $('[data-prev]', box)!.addEventListener('click', () => go(at - 1));
  $('[data-next]', box)!.addEventListener('click', () => go(at + 1));
  $('[data-shut]', box)!.addEventListener('click', () => box.close());
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); } });
  // a swipe updates the count, a button press already has
  ['pointerdown', 'wheel', 'touchstart'].forEach((ev) => reel.addEventListener(ev, () => { goal = -1; }, { passive: true }));
  let t = 0; reel.addEventListener('scroll', () => { clearTimeout(t); t = window.setTimeout(() => { if (goal < 0) { at = Math.round(reel.scrollLeft / reel.clientWidth); say(); } }, 120); }, { passive: true });
}
