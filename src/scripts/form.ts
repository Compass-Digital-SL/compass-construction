// Drives both forms: conditional questions, checks, steps, the file list and the summary.
// Nothing here sends data. To connect a real service, post `entries()` in `finish()`, show the
// done box only after the service confirms it, and allow its address in vercel.json.
import { fieldError, fileError } from '../lib/validate.js';
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const form = document.querySelector<HTMLFormElement>('[data-form]')!;
const all = <T extends HTMLElement>(s: string, r: ParentNode = form) => [...r.querySelectorAll<T>(s)];
const fields = all('.field'), steps = all<HTMLFieldSetElement>('[data-step]'), files: File[] = [];
const stepped = form.hasAttribute('data-stepped'); let at = 0;
const active = (el: HTMLElement) => !el.closest('[data-when][hidden]');
const labelOf = (f: HTMLElement) => f.dataset.label!;
const controls = (f: HTMLElement) => all<Control>('input, select, textarea', f);

/* questions that depend on an earlier answer */
const update = () => all('[data-when]').forEach((el) => {
  const [name, list] = el.dataset.when!.split('='), v = (form.elements.namedItem(name) as HTMLSelectElement).value, show = list.split('|').includes(v);
  el.hidden = !show; controls(el).forEach((c) => { c.disabled = !show; });
});

const setError = (f: HTMLElement, msg: string) => {
  const e = f.querySelector<HTMLElement>('.err')!; e.textContent = msg; e.hidden = !msg;
  controls(f).forEach((c) => { if (msg) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); });
};
const check = (f: HTMLElement) => {
  if (!active(f) || f.dataset.kind === 'file') return true;
  let msg: string;
  if (f.dataset.kind === 'checks') msg = f.dataset.required && !all<HTMLInputElement>('input:checked', f).length ? 'Choose at least one.' : '';
  else { const c = controls(f)[0]; msg = (c as HTMLInputElement).validity.badInput ? 'Check this value.' : fieldError({ label: labelOf(f), kind: f.dataset.kind!, value: c.value, required: c.required, min: Number(f.dataset.min) || undefined }); }
  setError(f, msg); return !msg;
};
const validate = (scope: ParentNode) => {
  const bad = fields.filter((f) => scope.contains(f)).filter((f) => !check(f)), live = document.querySelector('[data-live]')!;
  live.textContent = bad.length ? `${bad.length} ${bad.length === 1 ? 'answer needs' : 'answers need'} attention.` : '';
  if (bad.length) controls(bad[0])[0].focus();
  return !bad.length;
};
/* Checking a field can add or remove a line and move the page. If that happens while a button is being pressed, the click is lost, so wait for the release. */
let pressed = false;
addEventListener('pointerdown', () => { pressed = true; }, true);
['pointerup', 'pointercancel'].forEach((ev) => addEventListener(ev, () => { pressed = false; }, true));
const settle = (fn: () => void) => { if (pressed) addEventListener('pointerup', () => setTimeout(fn), { once: true }); else setTimeout(fn); };
form.addEventListener('focusout', (e) => { const f = (e.target as HTMLElement).closest<HTMLElement>('.field'), c = e.target as Control; if (f && f.dataset.kind !== 'checks' && (c.value || c.hasAttribute('aria-invalid'))) settle(() => check(f)); });
form.addEventListener('change', (e) => { update(); const f = (e.target as HTMLElement).closest<HTMLElement>('.field'); if (f?.querySelector('[aria-invalid]')) settle(() => check(f)); });

/* steps */
const back = document.querySelector<HTMLButtonElement>('[data-back]'), next = document.querySelector<HTMLButtonElement>('[data-next-step]'), send = document.querySelector<HTMLButtonElement>('[data-send]')!;
const show = (n: number, focus = true) => {
  at = n; steps.forEach((s, i) => { s.hidden = i !== n; });
  all('.prog li', document).forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('done', i < n); if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
  back!.hidden = n === 0; next!.hidden = n === steps.length - 1; send.hidden = n !== steps.length - 1;
  if (focus) { const l = steps[n].querySelector('legend')!; l.tabIndex = -1; l.focus({ preventScroll: true }); document.querySelector('.prog')!.scrollIntoView({ block: 'center' }); }
};
if (stepped) { next!.addEventListener('click', () => { if (validate(steps[at])) show(at + 1); }); back!.addEventListener('click', () => show(at - 1)); }

/* file list: names stay in this tab, nothing is uploaded */
const pick = form.querySelector<HTMLInputElement>('input[type=file]'), list = form.querySelector<HTMLElement>('.files');
const drawFiles = () => { list!.replaceChildren(...files.map((f, i) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button'); s.textContent = `${f.name} (${f.size < 1048576 ? Math.max(1, Math.round(f.size / 1024)) + ' KB' : (f.size / 1048576).toFixed(1) + ' MB'})`; b.type = 'button'; b.textContent = 'Remove'; b.setAttribute('aria-label', `Remove ${f.name}`); b.addEventListener('click', () => { files.splice(i, 1); drawFiles(); pick!.focus(); }); li.append(s, b); return li; })); };
pick?.addEventListener('change', () => {
  const errs: string[] = []; for (const f of pick.files ?? []) { const e = fileError(f, files); if (e) errs.push(e); else files.push(f); }
  pick.value = ''; drawFiles(); setError(pick.closest('.field')!, errs.join(' '));
});

/* the summary */
const entries = (): [string, string][] => fields.filter(active).map((f): [string, string] => {
  if (f.dataset.kind === 'file') return [labelOf(f), files.map((x) => x.name).join('\n')];
  if (f.dataset.kind === 'checks') return [labelOf(f), all<HTMLInputElement>('input:checked', f).map((c) => c.value).join(', ')];
  const c = controls(f)[0]; return [labelOf(f), c instanceof HTMLSelectElement ? (c.value ? c.selectedOptions[0].text : '') : c.value.trim()];
}).filter(([, v]) => v);
const done = document.querySelector<HTMLElement>('.done-box')!;
const asText = () => `${form.dataset.form}\nCompass Construction\n\n${entries().map(([k, v]) => `${k}: ${v.replaceAll('\n', ', ')}`).join('\n')}\n`;
const finish = () => {
  done.querySelector('.sum')!.replaceChildren(...entries().map(([k, v]) => { const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; d.append(dt, dd); return d; }));
  document.querySelector<HTMLElement>('[data-ask]')!.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'start' });
};
form.addEventListener('submit', (e) => { e.preventDefault(); if (stepped && at < steps.length - 1) { next!.click(); return; } if (validate(stepped ? steps[at] : form)) finish(); });
const said = done.querySelector('[data-said]')!;
done.querySelector('[data-copy]')!.addEventListener('click', async () => { try { await navigator.clipboard.writeText(asText()); said.textContent = 'Summary copied.'; } catch { said.textContent = 'Copying is blocked in this browser. Use the download instead.'; } });
done.querySelector('[data-save]')!.addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([asText()], { type: 'text/plain' })); a.download = 'compass-construction-summary.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); said.textContent = 'Summary saved to your downloads.'; });
done.querySelector('[data-edit]')!.addEventListener('click', () => { done.hidden = true; said.textContent = ''; document.querySelector<HTMLElement>('[data-ask]')!.hidden = false; if (stepped) show(0); else controls(fields[0])[0].focus(); });

/* start */
const want = new URLSearchParams(location.search).get('service'), type = form.elements.namedItem('type') as HTMLSelectElement;
if (want && [...type.options].some((o) => o.value === want)) type.value = want;
form.querySelectorAll<HTMLInputElement>('input[type=date]').forEach((d) => { d.min = new Date().toLocaleDateString('en-CA'); });
update(); if (stepped) show(0, false); send.disabled = false; if (next) next.disabled = false;
