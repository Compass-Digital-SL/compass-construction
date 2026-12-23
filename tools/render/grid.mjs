// node tools/render/grid.mjs
// Projects the building's grid lines and floor levels through the hero cameras, so the lines
// drawn over the hero land on the real columns. Values are percentages of the image.
import { writeFileSync } from 'node:fs';
import { scenes, heroCam, tallCam, GX, LV } from './scenes.mjs';
const norm = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a.reduce((s, c, i) => s + c * b[i], 0);
const view = (cam, cfg) => { const f = norm(cam.to.map((c, i) => c - cam.from[i])), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), k = Math.tan((cam.fov * Math.PI) / 360), [sx, sy] = cam.shift ?? [0, 0];
  return (p) => { const d = p.map((c, i) => c - cam.from[i]), z = dot(d, f); return [((dot(d, r) / z / k / (cfg.w / cfg.h) - sx + 1) / 2) * 100, ((1 - (dot(d, u) / z / k - sy)) / 2) * 100].map((v) => +v.toFixed(2)); }; };
const out = Object.fromEntries([['wide', heroCam, scenes['hero-frame']], ['tall', tallCam, scenes['tall-frame']]].map(([n, cam, cfg]) => { const at = view(cam, cfg);
  return [n, { w: cfg.w, h: cfg.h, cols: GX.map((x, i) => ({ id: 'ABCDEF'[i], x: at([x, 0, 0])[0], base: at([x, 0, 0.3])[1], top: at([x, LV[5], 0])[1] })), levels: LV.slice(1).map((y, i) => ({ id: i === 4 ? 'Roof' : `L${i + 1}`, a: at([0, y, 0.7]), b: at([30.7, y, 0.7]) })) }]; }));
writeFileSync(new URL('../../src/data/grid.json', import.meta.url), JSON.stringify(out, null, 1) + '\n'); console.log(JSON.stringify(out.wide.cols), JSON.stringify(out.tall.cols), JSON.stringify(out.wide.levels.at(-1)));
