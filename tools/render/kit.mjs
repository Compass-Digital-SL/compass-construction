// Materials, building parts and the scene container. Units are metres.
// Each material has a base colour and a pattern number; the patterns are drawn in shader.glsl.
export const rgb = (hex) => { const n = parseInt(hex.slice(1), 16), f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return [f(n >> 16), f((n >> 8) & 255), f(n & 255)]; };
const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mat = (hex, pattern = 0) => ({ c: Array.isArray(hex) ? hex : rgb(hex), pattern });

export const M = {
  conc: mat('#B9B9B4', 1),
  panel: mat('#BDBCB6', 2),
  block: mat('#A9A59C', 3),
  render: mat('#E4E0D6', 4),
  old: mat('#CFC3AC', 5),
  earth: mat('#9C7A62', 6),
  cut: mat('#7C5A45', 7),
  grass: mat('#858B70', 8),
  leaf: mat('#6F7D54', 9),
  gravel: mat('#A8A294', 10),
  paving: mat('#B4B1A8', 11),
  road: mat('#4B4E50', 12),
  ply: mat('#C0935F', 13),
  timber: mat('#A07A55', 14),
  tile: mat('#96523A', 15),
  clad: mat('#C6CACB', 16),
  cladBlue: mat('#526879', 17),
  steel: mat('#5E7689'), galv: mat('#A9AFB3'), dark: mat('#2B3035'), rebar: mat('#6E4636'),
  orange: mat('#E8702A'), white: mat('#EDEBE4'), lamp: mat('#F4DDB2'),
  water: mat('#5C7680', 30), glass: mat([0.72, 0.8, 0.82], 31),
};

export class Scene {
  constructor() { this.prims = []; }
  slab(axes, m, mat) { // three axes, half sizes and a centre
    const n = [], hi = [], lo = [], ext = [0, 0, 0];
    for (const [a, r] of axes) { const o = a[0] * m[0] + a[1] * m[1] + a[2] * m[2]; n.push(a); hi.push(o + r); lo.push(o - r); for (let k = 0; k < 3; k++) ext[k] += Math.abs(a[k]) * r; }
    this.prims.push({ t: 0, n, dh: hi, dl: lo, lo: m.map((c, k) => c - ext[k]), hi: m.map((c, k) => c + ext[k]), mat }); return this;
  }
  box(x0, y0, z0, x1, y1, z1, mat) {
    if (x1 < x0) [x0, x1] = [x1, x0]; if (y1 < y0) [y0, y1] = [y1, y0]; if (z1 < z0) [z0, z1] = [z1, z0];
    return this.slab([[[1, 0, 0], (x1 - x0) / 2], [[0, 1, 0], (y1 - y0) / 2], [[0, 0, 1], (z1 - z0) / 2]], [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], mat);
  }
  beam(p, q, w, h, mat) { // bar between two points
    const d = q.map((c, i) => c - p[i]), L = Math.hypot(...d), a = d.map((c) => c / L), up = Math.abs(a[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0];
    let b = [a[1] * up[2] - a[2] * up[1], a[2] * up[0] - a[0] * up[2], a[0] * up[1] - a[1] * up[0]]; const l = Math.hypot(...b); b = b.map((c) => c / l);
    return this.slab([[a, L / 2], [b, w / 2], [[b[1] * a[2] - b[2] * a[1], b[2] * a[0] - b[0] * a[2], b[0] * a[1] - b[1] * a[0]], h / 2]], p.map((c, i) => (c + q[i]) / 2), mat);
  }
  sphere(x, y, z, r, mat) { this.prims.push({ t: 1, c: [x, y, z, r], lo: [x - r, y - r, z - r], hi: [x + r, y + r, z + r], mat }); return this; }
  cylinder(x, z, r, y0, y1, mat) { this.prims.push({ t: 2, c: [x, z, r, 0], y: [y0, y1], lo: [x - r, y0, z - r], hi: [x + r, y1, z + r], mat }); return this; }

  pack() { // bounding volume tree and shapes as float textures
    const P = this.prims, order = [], nodes = [], mats = [...new Set(P.map((p) => p.mat))];
    const build = (ids) => {
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], me = nodes.length, node = { lo, hi, a: 0, n: 0, skip: 0 };
      for (const i of ids) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i].lo[k]); hi[k] = Math.max(hi[k], P[i].hi[k]); }
      nodes.push(node);
      if (ids.length <= 2) { node.a = order.length; node.n = ids.length; order.push(...ids); } else {
        const e = hi.map((h, k) => h - lo[k]), ax = e.indexOf(Math.max(...e)); ids.sort((p, q) => P[p].lo[ax] + P[p].hi[ax] - P[q].lo[ax] - P[q].hi[ax]);
        const m = ids.length >> 1; build(ids.slice(0, m)); build(ids.slice(m));
      }
      nodes[me].skip = nodes.length;
    };
    // endless ground is tested first and kept out of the tree
    const big = P.map((_, i) => i).filter((i) => P[i].hi[0] - P[i].lo[0] > 200 || P[i].hi[2] - P[i].lo[2] > 200), rest = P.map((_, i) => i).filter((i) => !big.includes(i));
    build(rest); const first = order.length; order.push(...big);
    return {
      nodes: nodes.flatMap((n) => [...n.lo, n.skip, ...n.hi, n.a * 4 + n.n]), count: nodes.length, first, total: order.length,
      prims: order.flatMap((i) => { const p = P[i], m = mats.indexOf(p.mat); return p.t === 0 ? [0, m, 0, 0, ...p.n[0], p.dh[0], ...p.n[1], p.dh[1], ...p.n[2], p.dh[2], ...p.dl, 0] : [p.t, m, ...(p.y ?? [0, 0]), ...p.c, ...Array(12).fill(0)]; }),
      mats: mats.flatMap((m) => [...m.c, m.pattern]),
    };
  }
}

export const tree = (s, x, z, h = 6, y = 0) => {
  s.cylinder(x, z, 0.022 * h, y, y + h * 0.62, M.cut);
  for (let i = 0; i < 34; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 34), up = hash(i, Math.round(x * 7), Math.round(z * 7)); s.sphere(x + Math.cos(a) * r * h * 0.27, y + h * (0.56 + 0.36 * up * (1.15 - r * 0.6)), z + Math.sin(a) * r * h * 0.27, h * (0.075 + 0.05 * hash(i, 3, 9)), M.leaf); }
};
export const person = (s, x, z, y = 0, m = M.dark) => { s.cylinder(x, z, 0.19, y + 0.75, y + 1.45, m); s.cylinder(x - 0.08, z, 0.08, y, y + 0.8, M.dark); s.cylinder(x + 0.08, z, 0.08, y, y + 0.8, M.dark); s.sphere(x, y + 1.62, z, 0.13, m === M.orange ? M.white : M.earth); };

// lattice between two points: four chords and zig-zag bracing
export const lattice = (s, p, q, w, step, mat, t = 0.12) => {
  const d = q.map((c, i) => c - p[i]), L = Math.hypot(...d), vert = Math.abs(d[1]) > L * 0.9;
  const A = vert ? [1, 0, 0] : [0, 1, 0], B = vert ? [0, 0, 1] : (Math.abs(d[0]) > Math.abs(d[2]) ? [0, 0, 1] : [1, 0, 0]);
  const at = (k, i, j) => p.map((c, n) => c + d[n] * k + A[n] * (i - 0.5) * w + B[n] * (j - 0.5) * w), n = Math.round(L / step);
  const cs = [[0, 0], [0, 1], [1, 1], [1, 0]];
  for (const [i, j] of cs) s.beam(at(0, i, j), at(1, i, j), t, t, mat);
  for (let k = 0; k < n; k++) for (let f = 0; f < 4; f++) { const a = cs[f], b = cs[(f + 1) % 4], z = k % 2; s.beam(at(k / n, ...(z ? a : b)), at((k + 1) / n, ...(z ? b : a)), t * 0.55, t * 0.55, mat); s.beam(at(k / n, ...a), at(k / n, ...b), t * 0.55, t * 0.55, mat); }
};
export const crane = (s, x, z, H, reach, back = 13, dir = -1, hook = 0.6) => {
  s.box(x - 2.4, 0, z - 2.4, x + 2.4, 0.7, z + 2.4, M.conc);
  lattice(s, [x, 0.7, z], [x, H, z], 1.7, 1.9, M.orange, 0.2);
  s.box(x - 1.2, H, z - 1.2, x + 1.2, H + 0.6, z + 1.2, M.orange);
  lattice(s, [x + dir * 1.2, H + 1.3, z], [x + dir * reach, H + 1.3, z], 1.3, 1.7, M.orange, 0.16);
  lattice(s, [x - dir * 1.2, H + 1.1, z], [x - dir * back, H + 1.1, z], 1.0, 1.7, M.orange, 0.16);
  s.beam([x, H + 0.6, z], [x, H + 7.5, z], 0.5, 0.5, M.orange);
  for (const [r, w] of [[dir * reach * 0.72, 0.09], [dir * reach * 0.34, 0.09], [-dir * back * 0.9, 0.11]]) s.beam([x, H + 7.4, z], [x + r, H + 1.9, z], w, w, M.dark);
  s.box(Math.min(x - dir * back, x - dir * (back - 3)), H - 1.6, z - 0.9, Math.max(x - dir * back, x - dir * (back - 3)), H + 0.7, z + 0.9, M.conc);
  s.box(x + (dir < 0 ? -2.7 : 1.1), H - 1.7, z + 0.3, x + (dir < 0 ? -1.1 : 2.7), H + 0.5, z + 1.9, M.white);
  const hx = x + dir * reach * hook; s.box(hx - 0.7, H + 0.3, z - 0.6, hx + 0.7, H + 0.7, z + 0.6, M.dark);
  return [hx, H, z];
};
export const starters = (s, x, z, y, h = 0.9, r = 0.18) => { for (const a of [-r, 0, r]) for (const b of [-r, 0, r]) if (a || b) s.box(x + a - 0.02, y, z + b - 0.02, x + a + 0.02, y + h, z + b + 0.02, M.rebar); };
// scaffold along x on the face at z, or along z on the face at x
export const scaffold = (s, a0, a1, face, h, axis = 'x', out = 1) => {
  const P = (a, y, d) => (axis === 'x' ? [a, y, face + out * d] : [face + out * d, y, a]), n = Math.round((a1 - a0) / 2.1), st = (a1 - a0) / n, t = 0.055;
  for (let i = 0; i <= n; i++) for (const d of [0.35, 1.35]) s.beam(P(a0 + i * st, 0, d), P(a0 + i * st, h + 1.1, d), t, t, M.galv);
  for (let y = 2; y <= h + 0.1; y += 2) {
    for (const [dy, d] of [[0, 0.35], [0, 1.35], [0.5, 1.35], [1, 1.35]]) s.beam(P(a0, y + dy, d), P(a1, y + dy, d), t, t, M.galv);
    const b0 = P(a0, y + 0.04, 0.4), b1 = P(a1, y + 0.1, 1.3); s.box(Math.min(b0[0], b1[0]), b0[1], Math.min(b0[2], b1[2]), Math.max(b0[0], b1[0]), b1[1], Math.max(b0[2], b1[2]), M.timber);
    for (let i = 0; i < n; i += 3) s.beam(P(a0 + i * st, y - 2, 1.35), P(a0 + (i + 1) * st, y, 1.35), t, t, M.galv);
  }
};
export const day = (dir, k = 1) => ({ sun: { dir, c: [1.32 * k, 1.2 * k, 1.02 * k], size: 0.018 }, sky: [0.38, 0.42, 0.47] });
