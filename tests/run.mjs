// npm test (after npm run build). Serves dist with the headers from vercel.json, then checks
// the HTML, links, layout, accessibility and every interactive part in Chrome.
// Parts run on their own too: node tests/run.mjs html | rules | layout [width] | axe [width] | use [words]
// `use hero` runs only the interaction checks whose name contains "hero". DIST=folder tests another build.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = process.env.DIST ?? 'dist', site = 'https://compass-construction-phi.vercel.app', fails = []; let passed = 0;
const ok = (c, msg) => { if (c) passed++; else { fails.push(msg); console.log('FAIL', msg); } };
const part = process.argv[2], only = Number(process.argv[3]) || 0, want = (p) => !part || part === p;

/* ---- server ---- */
const headers = Object.fromEntries(JSON.parse(readFileSync('vercel.json')).headers.at(-1).headers.map((h) => [h.key, h.value]));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain' };
const server = createServer((q, r) => {
  let f = join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)), code = 200;
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { f = join(root, '404.html'); code = 404; }
  r.writeHead(code, { ...headers, 'Content-Type': types[extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f));
});
await new Promise((d) => server.listen(0, d));
const base = `http://localhost:${server.address().port}`;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const pages = walk(root).filter((f) => f.endsWith('index.html')).map((f) => f.slice(root.length).replaceAll('\\', '/').replace('index.html', '')).sort();

/* ---- html ---- */
if (want('html')) {
  const html = Object.fromEntries(pages.map((p) => [p, readFileSync(join(root, p, 'index.html'), 'utf8')]));
  const seen = { title: {}, desc: {} }, map = readFileSync(join(root, 'sitemap-0.xml'), 'utf8');
  for (const [p, h] of Object.entries(html)) {
    const title = h.match(/<title>(.*?)<\/title>/)?.[1], desc = h.match(/name="description" content="(.*?)"/)?.[1];
    ok(title && !seen.title[title], `${p} title missing or repeated`); seen.title[title] = p;
    ok(desc?.length > 40 && !seen.desc[desc], `${p} description missing or repeated`); seen.desc[desc] = p;
    ok((h.match(/<h1[\s>]/g) ?? []).length === 1, `${p} needs exactly one h1`);
    ok(h.includes(`rel="canonical" href="${site}${p}"`), `${p} canonical`);
    const og = h.match(/og:image" content="https:\/\/[^/]+(.*?)"/)?.[1]; ok(og && existsSync(join(root, og)), `${p} og image ${og}`);
    ok(!/<img(?![^>]*\salt)/.test(h), `${p} image without alt`); ok(!/<img(?![^>]*\swidth=)/.test(h), `${p} image without size`);
    for (const m of h.matchAll(/ld\+json">(.*?)<\/script>/g)) { try { JSON.parse(m[1]); passed++; } catch { ok(false, `${p} structured data`); } }
    ok(!/"@type":"(LocalBusiness|Organization|GeneralContractor|Review|AggregateRating)"/.test(h), `${p} claims a real business in structured data`);
    ok(map.includes(`<loc>${site}${p}</loc>`), `${p} not in sitemap`);
    ok(!/\b(undefined|null|NaN|\[object)\b/.test(h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')), `${p} prints an empty value`);
    ok(!/\b(CIDA|ICTAD|ISO \d|award-winning|\d+\+? years|\d+\+ projects)\b/i.test(h.replace(/<[^>]+>/g, ' ')), `${p} makes an unverified claim`);
    for (const [, href] of h.matchAll(/<a[^>]*\shref="([^"]*)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(href)) { ok(false, `${p} unexpected external link ${href}`); continue; }
      const [path, hash] = href.replace(/\?[^#]*/, '').split('#'), target = path || p;
      ok(html[target] || (extname(target) && existsSync(join(root, target))), `${p} broken link ${href}`);
      if (hash && html[target]) ok(html[target].includes(`id="${hash}"`), `${p} broken anchor ${href}`);
    }
  }
  const jobs = Object.entries(html).filter(([p]) => /^\/projects\/./.test(p));
  for (const [p, h] of jobs) for (const s of ['Illustrative concept', 'Category', 'Location', 'The brief we set', 'Scope and status', 'Engineering considerations', 'How it would be built', 'Materials and structure', 'Gallery', 'Related concepts', 'Discuss a similar project']) ok(h.includes(s), `${p} missing "${s}"`);
  ok(jobs.length === 6, 'six project pages'); ok(Object.keys(html).filter((p) => /^\/services\/./.test(p)).length === 6, 'six service pages');
  for (const s of ['We build what moves the future forward', 'Engineering the details. Building the big picture', 'Built projects. Real progress', 'Have a project in mind?', 'Request a Project Consultation', 'Request a Quotation', 'Discuss Your Project', 'Explore Our Projects']) ok(html['/'].toLowerCase().includes(s.toLowerCase()), `homepage missing "${s}"`);
  ok((html['/'].match(/<details/g) ?? []).length === 10, 'ten questions on the homepage');
  ok(readFileSync(join(root, '404.html'), 'utf8').includes('noindex'), '404 is noindex'); ok(!map.includes('404'), '404 not in the sitemap');
  ok(readFileSync(join(root, 'robots.txt'), 'utf8').includes(`${site}/sitemap-index.xml`), 'robots.txt sitemap');
}

/* ---- form rules ---- */
if (want('rules')) {
  const { emailOk, phoneOk, fieldError, fileError } = await import('../src/lib/validate.js');
  for (const v of ['a@b.lk', ' name.x+1@mail.example.com ']) ok(emailOk(v), `email accepted: ${v}`);
  for (const v of ['a@b', 'a b@c.com', '@c.com', 'a@@b.com']) ok(!emailOk(v), `email refused: ${v}`);
  for (const v of ['077 123 4567', '+94 77 123 4567', '(011) 234-5678']) ok(phoneOk(v), `phone accepted: ${v}`);
  for (const v of ['12345', 'call me', '+94 77 123 4567 890 12']) ok(!phoneOk(v), `phone refused: ${v}`);
  const f = (o) => fieldError({ label: 'Size', kind: 'text', value: '', required: false, ...o });
  ok(f({}) === '' && f({ required: true }) !== '' && f({ required: true, value: '   ' }) !== '', 'required rule'); ok(f({ kind: 'number', value: '0' }) && f({ kind: 'number', value: '-2' }) && !f({ kind: 'number', value: '2.5' }), 'number rule'); ok(f({ value: 'short', min: 20 }) && !f({ value: 'x'.repeat(20), min: 20 }), 'length rule');
  const mb = 1048576, one = (name, size = mb, had = []) => fileError({ name, size }, had);
  ok(!one('Plan.PDF') && !one('a.dwg') && !one('a.b.jpeg', 10 * mb), 'files accepted'); ok(one('a.exe') && one('pdf') && one('a.pdf.js') && one('a.pdf', 10 * mb + 1) && one('a.pdf', 0), 'files refused'); ok(one('a.pdf', mb, [{ name: 'a.pdf', size: mb }]) && one('f.pdf', mb, Array.from({ length: 5 }, (_, i) => ({ name: `${i}.pdf`, size: 1 }))), 'repeat and sixth file refused');
}

/* ---- browser ---- */
const browser = !part || ['layout', 'axe', 'use'].includes(part) ? await chromium.launch({ channel: 'chrome' }) : null;
// A check that throws or gets stuck is reported by name as a failure, and the others carry on.
const named = (job) => String(job).match(/\/\/ (.*)/)?.[1] ?? job.page ?? 'check';
const run = async (job, ms = 120000) => { let t; try { await Promise.race([job(), new Promise((_, no) => { t = setTimeout(() => no(new Error(`no answer after ${ms / 1000}s`)), ms); })]); } catch (e) { ok(false, `${named(job)}: ${e.message.split('\n')[0]}`); } finally { clearTimeout(t); } };
const pool = async (jobs, n = 4) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await run(q.shift()); })); };
const open = async (w, h, path, opts = {}) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, ...opts }), p = await c.newPage(); p.errs = [];
  p.on('console', (m) => m.type() === 'error' && !path.includes('nowhere') && p.errs.push(m.text())); p.on('pageerror', (e) => p.errs.push(String(e)));
  p.on('response', (r) => r.status() >= 400 && !path.includes('nowhere') && p.errs.push(`${r.status()} ${r.url()}`));
  await p.goto(base + path, { waitUntil: 'load' }); return p;
};

if (want('layout')) await pool([[360, 740], [768, 1024], [1100, 800], [1440, 900], [1920, 1080]].filter(([w]) => !only || w === only).flatMap(([w, h]) => pages.map((path) => Object.assign(async () => {
  const p = await open(w, h, path, { reducedMotion: 'reduce' });
  const r = await p.evaluate(async (phone) => {
    const imgs = [...document.images].filter((i) => i.offsetWidth); imgs.forEach((i) => { i.loading = 'eager'; });
    for (let n = 0; n < 200 && imgs.some((i) => !i.complete); n++) await new Promise((r) => setTimeout(r, 50));
    const vw = document.documentElement.clientWidth, away = 'dialog,.sr,.skip,.shots,.scroll';
    const out = [...document.querySelectorAll('h1,h2,h3,p,a,li,button,input,select,textarea,label,dd,dt,td,th')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > vw + 1 || b.left < -1) && !e.closest(away); }).map((e) => e.tagName + ':' + e.textContent.trim().slice(0, 30));
    const small = phone ? [...document.querySelectorAll('button,.btn,input:not([type=checkbox]),select,summary,.opt')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && b.height < 40; }).map((e) => `${e.tagName}.${e.className} ${Math.round(e.getBoundingClientRect().height)}`) : [];
    return { over: document.documentElement.scrollWidth - vw, broken: imgs.filter((i) => !i.naturalWidth).length, out, small };
  }, w < 800);
  ok(r.over <= 0, `${path} @${w} overflows by ${r.over}px`); ok(!r.out.length, `${path} @${w} off screen: ${r.out.slice(0, 3)}`);
  ok(!r.broken, `${path} @${w} ${r.broken} broken images`); ok(!p.errs.length, `${path} @${w} console: ${p.errs.slice(0, 2)}`); ok(!r.small.length, `${path} @${w} small touch targets: ${r.small.slice(0, 3)}`);
  await p.context().close();
}, { page: `${path} @${w}` }))));

if (want('axe')) {
  const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
  await pool([1440, 390].filter((w) => !only || w === only).flatMap((w) => [...pages, '/nowhere/'].map((path) => Object.assign(async () => {
    const p = await open(w, 860, path, { reducedMotion: 'reduce', bypassCSP: true });
    await p.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.removeAttribute('name'); d.open = true; }));
    await p.evaluate(axe);
    const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((x) => `${x.id} (${x.nodes.length}) ${x.nodes[0].target} ${x.nodes[0].any[0]?.message?.slice(0, 120) ?? ''}`));
    ok(!v.length, `${path} @${w} axe: ${v.join(' | ')}`); await p.context().close();
  }, { page: `${path} @${w}` }))));
}

const fill = async (p, o) => { for (const [k, v] of Object.entries(o)) { const e = p.locator(`#${k}`); if (await e.evaluate((x) => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); } };
if (want('use')) { const checks = [
  async () => { // mobile menu
    const p = await open(390, 844, '/'), d = p.locator('[data-menu]'), b = p.locator('[data-open-menu]');
    await b.click(); ok(await d.isVisible(), 'menu opens'); await p.keyboard.press('Escape'); await d.waitFor({ state: 'hidden' });
    ok(await p.evaluate(() => document.activeElement.hasAttribute('data-open-menu')), 'focus returns to the menu button');
    await b.click(); await d.getByRole('link', { name: 'Projects', exact: true }).click(); await p.waitForURL('**/projects/'); ok(true, 'menu link navigates'); await p.context().close();
  },
  async () => { // desktop navigation and header
    const p = await open(1440, 900, '/'); for (const [n, u] of [['About Us', 'about'], ['Services', 'services'], ['Projects', 'projects'], ['Our Approach', 'approach'], ['Contact', 'contact']]) { await p.locator('.links').getByRole('link', { name: n, exact: true }).click(); await p.waitForURL(`**/${u}/`); ok((await p.locator('.links [aria-current]').textContent()).trim() === n, `${n} marked as current`); }
    await p.locator('.top').getByRole('link', { name: 'Request a Quotation' }).first().click(); await p.waitForURL('**/quotation/'); ok(true, 'header button opens the quotation page');
    await p.goto(base + '/'); await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(500); ok(await p.locator('.top').evaluate((e) => Math.abs(e.getBoundingClientRect().top) < 1), 'header stays in view'); await p.context().close();
  },
  async () => { // keyboard: skip link
    const p = await open(1280, 800, '/'); await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.className === 'skip'), 'first stop is the skip link'); await p.keyboard.press('Enter'); ok(await p.evaluate(() => document.activeElement.id === 'main'), 'skip link moves focus'); await p.context().close();
  },
  async () => { // hero views, and setting-out lines that match the picture
    const p = await open(1440, 900, '/'); for (const [n, i] of [['Finish', 2], ['Ground', 0], ['Frame', 1]]) { await p.locator('.switch').getByRole('button', { name: n }).click(); await p.waitForFunction((k) => document.querySelectorAll('.views picture')[k].classList.contains('on'), i); ok(await p.locator('.switch [aria-pressed=true]').count() === 1, `hero shows ${n}`); }
    for (const [w, h] of [[901, 700], [1024, 768], [1100, 800], [1195, 908], [1280, 1024], [1366, 768], [1440, 900], [1920, 1080], [2560, 1200], [3440, 1440], [360, 740], [390, 844], [700, 900], [768, 1024], [900, 640], [1000, 1300]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150);
      const g = await p.evaluate(() => { const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; }, cs = [...document.querySelectorAll('.lines circle')].map(r).filter((c) => c.r > c.l && c.r > 0 && c.l < innerWidth), hits = (a, c) => a.l < c.r && a.r > c.l && a.t < c.b && a.b > c.t, range = document.createRange(); range.selectNodeContents(document.querySelector('h1')); const h1 = [...range.getClientRects()].map((b) => ({ l: b.left, r: b.right, t: b.top, b: b.bottom })); return { n: cs.length, hit: cs.filter((c) => h1.some((x) => hits(x, c)) || hits(r(document.querySelector('.top')), c)).length, cut: document.querySelector('.hero-foot').getBoundingClientRect().bottom - document.querySelector('.hero').getBoundingClientRect().bottom }; });
      ok(g.n >= 4 && !g.hit && g.cut <= 0, `hero @${w}x${h}: ${JSON.stringify(g)}`);
      // the building fills the picture from 48.3% across, and down to 67% (tall) or 81% (wide): text must sit beside or below it
      const clear = await p.evaluate(() => { const v = document.querySelector('.views').getBoundingClientRect(), tall = v.height > v.width, x = v.left + v.width * (tall ? 0.08 : 0.483), y = v.top + v.height * (tall ? 0.67 : 0.81), text = (s) => { const r = document.createRange(); r.selectNodeContents(document.querySelector(s)); return [...r.getClientRects()]; }; return [...text('.hero h1'), ...text('.hero .lede'), ...[...document.querySelectorAll('.hero .btns a')].map((e) => e.getBoundingClientRect())].filter((b) => b.width && b.right > x + 2 && b.top < y).map((b) => `${Math.round(b.right - x)}px`); });
      ok(!clear.length, `hero @${w}x${h}: text runs over the building by ${clear}`);
    }
    await p.context().close();
  },
  async () => { // services follow keyboard focus, method follows the scroll
    const p = await open(1440, 900, '/'); await p.locator('.svc-list a').nth(3).focus(); ok(await p.locator('.svc-list > li').nth(3).evaluate((e) => e.classList.contains('on')), 'service picture follows focus');
    for (const n of [2, 5]) { await p.locator('.steps > li').nth(n).evaluate((e) => { const b = e.getBoundingClientRect(); scrollTo({ top: scrollY + b.top + b.height / 2 - innerHeight / 2, behavior: 'instant' }); }); await p.waitForFunction((k) => document.querySelectorAll('.stage img')[k].classList.contains('on'), n); const y = await p.locator('.stage').evaluate((e) => e.getBoundingClientRect()); ok(y.top >= 0 && y.bottom <= 901, `building in view at stage ${n + 1}`); }
    const q = p.locator('details'); await q.nth(0).locator('summary').click(); await q.nth(1).locator('summary').click(); ok(await p.locator('details[open]').count() === 1, 'one answer open at a time'); await p.context().close();
  },
  async () => { // filter
    const p = await open(1440, 900, '/projects/'), seen = p.locator('.all > li:visible');
    for (const [n, c] of [['Residential', 2], ['Commercial', 1], ['Industrial', 1], ['Infrastructure', 1], ['Renovation', 1], ['All Projects', 6]]) { await p.getByRole('button', { name: n }).click(); ok(await seen.count() === c, `${n} shows ${await seen.count()}, expected ${c}`); ok((await p.locator('[data-count]').textContent()).startsWith(`Showing ${c} of 6`), `${n} count`); }
    await p.goto(`${base}/projects/?type=Industrial`); ok(await seen.count() === 1 && await p.locator('.filter [aria-pressed=true]').textContent() === 'Industrial', 'filter from the address'); await p.goto(`${base}/projects/?type=nonsense`); ok(await seen.count() === 6, 'unknown filter shows all'); await p.context().close();
  },
  async () => { // gallery
    const p = await open(1280, 800, '/projects/five-bay-offices/'), at = p.locator('[data-at]'); await p.locator('[data-shot]').nth(1).click(); ok(await at.textContent() === '2 of 3', 'gallery opens on the chosen image');
    await p.keyboard.press('ArrowRight'); ok(await at.textContent() === '3 of 3', 'arrow key moves on'); await p.locator('[data-next]').click(); ok(await at.textContent() === '1 of 3', 'gallery wraps'); await p.waitForTimeout(900);
    ok(await p.locator('.reel').evaluate((e) => e.scrollLeft < 5), 'picture matches the count'); await p.keyboard.press('Escape'); ok(!await p.locator('.box').isVisible(), 'gallery closes'); ok(await p.evaluate(() => document.activeElement.hasAttribute('data-shot')), 'focus returns to the image'); await p.context().close();
  },
  async () => { // enquiry
    const p = await open(1280, 900, '/contact/'), go = p.getByRole('button', { name: 'Prepare my enquiry' }); await go.click();
    ok(await p.locator('.err:visible').count() === 8, `empty form shows ${await p.locator('.err:visible').count()} messages, expected 8`); ok(await p.evaluate(() => document.activeElement.id === 'name'), 'focus goes to the first problem');
    for (const [t, a, b] of [['residential', 'floors', 'use'], ['commercial', 'use', 'floors'], ['industrial', 'facility', 'use'], ['civil-works', 'ground', 'facility'], ['renovation', 'condition', 'ground']]) { await p.locator('#type').selectOption(t); ok(await p.locator(`#${a}`).isVisible() && !await p.locator(`#${b}`).isVisible(), `${t} questions`); }
    await p.locator('#type').selectOption('residential'); await fill(p, { name: 'Test Person', email: 'not-an-email', phone: '077 123 4567', location: 'Kandy', status: 'Just an idea', floors: '2', about: '<b>Two-storey house</b> with a small garden' }); await p.getByLabel('New construction').check(); await go.click();
    ok(await p.locator('.err:visible').count() === 1 && await p.locator('#email-e').isVisible(), 'only the bad email is left'); await p.locator('#email').fill('test@example.com');
    // a slow press near the bottom edge: the error above disappears, and the click must still count
    const sent = []; p.on('request', (r) => sent.push(r.url())); await go.scrollIntoViewIfNeeded(); const b = await go.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height - 3); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(100); const d = p.locator('.done-box'); ok(await d.isVisible() && (await d.textContent()).includes('It has not been sent'), 'summary says it was not sent'); ok(await d.locator('.sum div').count() === 9 && await d.locator('.sum b').count() === 0, `summary has ${await d.locator('.sum div').count()} answers and treats them as text`);
    ok(!sent.length, `nothing is sent: ${sent}`); const [f] = await Promise.all([p.waitForEvent('download'), p.locator('[data-save]').click()]); const txt = readFileSync(await f.path(), 'utf8'); ok(txt.includes('Number of floors: 2') && !txt.includes('Intended use'), 'download has the right answers');
    await p.locator('[data-edit]').click(); ok(await p.locator('#name').inputValue() === 'Test Person', 'answers survive editing'); ok(!p.errs.length, `enquiry console ${p.errs}`); await p.context().close();
  },
  async () => { // quotation
    const p = await open(390, 844, '/quotation/?service=industrial'), next = p.getByRole('button', { name: 'Continue' }), step = () => p.locator('[data-step]:visible legend').first().textContent(); ok(await p.locator('#type').inputValue() === 'industrial', 'service carried over from the link');
    await next.click(); ok(await p.locator('.err:visible').count() === 2 && await step() === 'Project and scope', 'cannot skip the first step'); await fill(p, { about: 'A clear-span store with two loading bays' }); await p.getByLabel('New construction').check(); await next.click(); ok(await step() === 'Site and size', 'second step');
    await fill(p, { location: 'Horana', property: 'Bare land', area: '18000', unit: 'Square feet' }); await next.click(); await p.locator('#files').setInputFiles([{ name: 'site.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') }, { name: 'bad.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('x') }]);
    ok(await p.locator('.files li').count() === 1 && (await p.locator('#files-e').textContent()).includes('bad.exe'), 'file rules'); await p.locator('.files button').click(); ok(await p.locator('.files li').count() === 0, 'file removed'); await p.locator('#files').setInputFiles({ name: 'site.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') });
    await p.locator('#timeline').selectOption('Within 3 months'); await next.click(); await p.getByRole('button', { name: 'Back' }).click(); ok(await p.locator('.files li').count() === 1, 'going back keeps files'); await next.click(); await fill(p, { name: 'Test Person', email: 'test@example.com', phone: '+94 77 123 4567' });
    const sent = []; p.on('request', (r) => sent.push(r.url())); await p.keyboard.press('Enter'); const d = p.locator('.done-box'); await d.waitFor(); const t = await d.textContent(); ok(t.includes('site.pdf') && t.includes('has not been sent') && !/LKR \d|total|estimate/i.test(t), 'quotation summary, with no price'); ok(!sent.length, 'nothing is uploaded'); ok(!p.errs.length, `quotation console ${p.errs}`); await p.context().close();
  },
  async () => { // no JavaScript
    const p = await open(1280, 800, '/', { javaScriptEnabled: false }); ok(await p.locator('h1').isVisible() && await p.locator('.svc-list a').first().isVisible(), 'homepage reads without JavaScript'); await p.goto(`${base}/contact/`); ok(await p.locator('[data-send]').isDisabled(), 'form cannot be submitted without JavaScript'); await p.context().close();
  },
  async () => { // reduced motion
    const p = await open(1440, 900, '/', { reducedMotion: 'reduce' }); const n = await p.evaluate(() => document.getAnimations().filter((a) => (a.effect?.getComputedTiming().duration ?? 0) > 50 || a.timeline?.constructor.name === 'ViewTimeline').length); ok(n === 0, `reduced motion leaves ${n} animations`); await p.context().close();
  },
  async () => { // missing page
    const c = await browser.newContext(), p = await c.newPage(), r = await p.goto(`${base}/nowhere/`); ok(r.status() === 404 && (await p.locator('h1').textContent()).includes('Nothing has been built'), '404 page'); await c.close(); },
], words = (process.argv[3] ?? '').toLowerCase(), picked = checks.filter((c) => named(c).toLowerCase().includes(words)); ok(picked.length, `no interaction check is called "${words}"`); await pool(picked); }
await browser?.close(); server.close();
console.log(`${[part ?? 'all', process.argv[3]].filter(Boolean).join(' ')}: ${passed} checks passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0);
