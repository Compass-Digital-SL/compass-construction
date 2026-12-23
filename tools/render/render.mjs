/* global btoa */
// node tools/render/render.mjs [names...] [--preview]
// Traces the scenes on the graphics card, in the Chrome installed on this computer.
// Previews go to tools/render/out, finals to src/assets/renders.
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { scenes } from './scenes.mjs';

const args = process.argv.slice(2), preview = args.includes('--preview'), names = args.filter((a) => !a.startsWith('--'));
const dir = fileURLToPath(new URL(preview ? './out/' : '../../src/assets/renders/', import.meta.url)); mkdirSync(dir, { recursive: true });
const frag = readFileSync(new URL('./shader.glsl', import.meta.url), 'utf8');
const norm = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage();
page.on('console', (m) => console.log('  page:', m.text()));
await page.evaluate((frag) => {
  const g = window.g = document.createElement('canvas').getContext('webgl2'); g.getExtension('EXT_color_buffer_float'); g.getExtension('EXT_float_blend');
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
  const p = window.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0, 1); }')); g.attachShader(p, sh(g.FRAGMENT_SHADER, frag)); g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); g.useProgram(p); g.bindVertexArray(g.createVertexArray());
}, frag);

for (const name of names.length ? names : Object.keys(scenes)) {
  const cfg = scenes[name], q = preview ? 0.36 : 1, W = Math.round(cfg.w * q), H = Math.round(cfg.h * q), spp = preview ? 24 : cfg.spp ?? 110, t0 = Date.now();
  const f = norm(cfg.cam.to.map((c, i) => c - cfg.cam.from[i])), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const job = { ...cfg.make().pack(), W, H, spp, f, r, u, from: cfg.cam.from, lens: [Math.tan((cfg.cam.fov * Math.PI) / 360), ...(cfg.cam.shift ?? [0, 0]), W / H], sun: norm(cfg.sun.dir), sunC: cfg.sun.c, size: cfg.sun.size, sky: cfg.sky, bg: cfg.bg, top: cfg.bgTop ?? cfg.bg, alpha: cfg.alpha ? 1 : 0 };
  const b64 = await page.evaluate(async (j) => {
    const { g, p } = window, loc = (n) => g.getUniformLocation(p, n), made = [];
    const tex = (unit, name, data, w) => { const h = Math.ceil(data.length / 4 / w), a = new Float32Array(w * h * 4); a.set(data); const t = g.createTexture(); made.push(t); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, w, h, 0, g.RGBA, g.FLOAT, a); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); g.uniform1i(loc(name), unit); };
    tex(0, 'uN', j.nodes, 2048); tex(1, 'uP', j.prims, 2000); tex(2, 'uM', j.mats, 64); g.activeTexture(g.TEXTURE3);
    const t = g.createTexture(), fb = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, j.W, j.H); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
    g.viewport(0, 0, j.W, j.H); g.clearColor(0, 0, 0, 0); g.disable(g.SCISSOR_TEST); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.enable(g.SCISSOR_TEST);
    g.uniform1i(loc('uCount'), j.count); g.uniform1i(loc('uFirst'), j.first); g.uniform1i(loc('uTotal'), j.total); g.uniform1f(loc('uAlpha'), j.alpha); g.uniform2f(loc('uRes'), j.W, j.H); g.uniform1f(loc('uSize'), j.size); g.uniform4fv(loc('uLens'), j.lens);
    for (const [n, v] of [['uFrom', j.from], ['uF', j.f], ['uR', j.r], ['uU', j.u], ['uSun', j.sun], ['uSunC', j.sunC], ['uSky', j.sky], ['uBg', j.bg], ['uTop', j.top]]) g.uniform3fv(loc(n), v);
    const px = new Float32Array(4), T = 256;                                          // small tiles keep the desktop responsive
    for (let s = 0; s < j.spp; s++) { g.uniform1i(loc('uFrame'), s); for (let y = 0; y < j.H; y += T) for (let x = 0; x < j.W; x += T * 2) { g.scissor(x, y, T * 2, T); g.drawArrays(g.TRIANGLES, 0, 3); } g.readPixels(0, 0, 1, 1, g.RGBA, g.FLOAT, px); if (g.isContextLost()) throw new Error('graphics context lost'); await new Promise((d) => setTimeout(d)); }
    const o = new Float32Array(j.W * j.H * 4); g.readPixels(0, 0, j.W, j.H, g.RGBA, g.FLOAT, o); for (const m of made) g.deleteTexture(m); g.deleteTexture(t); g.deleteFramebuffer(fb);
    // soft shoulder, sRGB, a little grain
    const out = new Uint8Array(j.W * j.H * 4); let seed = 12345;
    for (let y = 0; y < j.H; y++) for (let x = 0; x < j.W; x++) { const i = ((j.H - 1 - y) * j.W + x) * 4, k = (y * j.W + x) * 4, a = o[i + 3]; seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; const n = ((seed >>> 8) / 16777216 - 0.5) * 2.4; for (let c = 0; c < 3; c++) { let v = a ? o[i + c] / a : 0; v = v < 0.6 ? v : 0.6 + 0.4 * (1 - Math.exp(-(v - 0.6) / 0.4)); v = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055; out[k + c] = Math.max(0, Math.min(255, Math.round(v * 255 + n))); } out[k + 3] = Math.round((a / j.spp) * 255); }
    let s = ''; for (let i = 0; i < out.length; i += 32768) s += String.fromCharCode(...out.subarray(i, i + 32768)); return btoa(s);
  }, job);
  const img = sharp(Buffer.from(b64, 'base64'), { raw: { width: W, height: H, channels: 4 } });
  if (cfg.alpha) await img.webp({ quality: 90, alphaQuality: 95 }).toFile(`${dir}${name}.webp`); else await img.removeAlpha().jpeg({ quality: 88, mozjpeg: true }).toFile(`${dir}${name}.jpg`);
  console.log(name, `${W}x${H}`, `${spp} samples`, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
await browser.close();
