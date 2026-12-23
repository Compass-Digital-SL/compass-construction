// node tests/live.mjs [address]: checks the published site. Pages, headers, 404, images, console and the main interactions.
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'https://compass-construction-phi.vercel.app', fails = []; let passed = 0;
const ok = (c, m) => { if (c) passed++; else { fails.push(m); console.log('FAIL', m); } };
const text = async (u) => (await fetch(u)).text(), urls = [...(await text(`${base}/sitemap-0.xml`)).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
ok(urls.length === 21 && urls.every((u) => u.startsWith(`${base}/`)), `sitemap has ${urls.length} pages on this address`);
ok((await text(`${base}/robots.txt`)).includes(`${base}/sitemap-index.xml`), 'robots.txt'); ok((await fetch(`${base}/nowhere/`)).status === 404, '404 status');
await Promise.all(urls.map(async (u) => { const r = await fetch(u), h = await r.text(), og = h.match(/og:image" content="(.*?)"/)?.[1]; ok(r.status === 200 && h.includes(`rel="canonical" href="${u}"`), `${u} status or canonical`); ok(r.headers.get('content-security-policy')?.includes("script-src 'self'"), `${u} security headers`); ok((await fetch(og)).headers.get('content-type')?.startsWith('image/'), `${u} share image`); }));
const b = await chromium.launch({ channel: 'chrome' }), jobs = [[1440, 900], [390, 844]].flatMap(([width, height]) => urls.map((u) => async () => {
  const p = await (await b.newContext({ viewport: { width, height } })).newPage(), errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e))); p.on('response', (r) => r.status() >= 400 && errs.push(`${r.status()} ${r.url()}`));
  await p.goto(u, { waitUntil: 'load' }); const r = await p.evaluate(async () => { const i = [...document.images].filter((x) => x.offsetWidth); i.forEach((x) => { x.loading = 'eager'; }); await Promise.race([Promise.all(i.map((x) => x.decode().catch(() => {}))), new Promise((d) => setTimeout(d, 20000))]); return { bad: i.filter((x) => !x.naturalWidth).length, over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  ok(!r.bad && r.over <= 0 && !errs.length, `${u} @${width}: ${JSON.stringify(r)} ${errs.slice(0, 2)}`); await p.context().close();
}));
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto(`${base}/projects/`); await p.getByRole('button', { name: 'Residential' }).click(); ok(await p.locator('.all > li:visible').count() === 2, 'filter');
await p.goto(`${base}/projects/five-bay-offices/`); await p.locator('[data-shot]').first().click(); ok(await p.locator('.box').isVisible(), 'gallery');
await p.goto(`${base}/quotation/?service=renovation`); ok(await p.locator('#condition').isVisible(), 'service carried into the quotation form'); await p.getByRole('button', { name: 'Continue' }).click(); ok(await p.locator('.err:visible').count() === 2, 'form checks');
console.log(`live: ${passed} checks passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0);
