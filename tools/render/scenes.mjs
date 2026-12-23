// One building, seen at six stages, plus the concept projects.
// None of these is a real project. They are models made for this website.
import { Scene, rgb, M, tree, person, crane, starters, scaffold, day } from './kit.mjs';

/* ================= the frame building: grid A to F, 1 to 4 ================= */
export const GX = [0, 6, 12, 18, 24, 30], GZ = [0, -6, -12, -18], LV = [0, 4.2, 7.8, 11.4, 15, 18.6];

const land = (s, hole, m = M.earth) => { // endless ground, with an optional rectangular pit
  const R = 400; if (!hole) return s.box(-R, -2, -R, R, 0, R, m);
  const [x0, x1, z0, z1, d] = hole;
  s.box(-R, -9, -R, x0, 0, R, m).box(x1, -9, -R, R, 0, R, m).box(x0, -9, -R, x1, 0, z0, m).box(x0, -9, z1, x1, 0, R, m).box(x0, -9, z0, x1, -d, z1, M.cut);
};
const plate = (s, hole, m = M.earth, B = [-11, 45, -29, 11], t = 3.4) => { // a cut block of ground
  const [a, b, c, d] = B, put = (x0, x1, z0, z1, y1 = 0) => { s.box(x0, -t, z0, x1, y1 - 0.25, z1, M.cut).box(x0, y1 - 0.25, z0, x1, y1, z1, m); };
  if (!hole) return put(a, b, c, d);
  const [x0, x1, z0, z1, h] = hole; put(a, x0, c, d); put(x1, b, c, d); put(x0, x1, c, z0); put(x0, x1, z1, d); s.box(x0, -t, z0, x1, -h, z1, M.cut);
};

function frame(s, top, { deck = true } = {}) {
  for (const x of GX) for (const z of GZ) s.box(x - 0.27, 0, z - 0.27, x + 0.27, LV[top], z + 0.27, M.conc);
  for (let l = 1; l <= top; l++) {
    const y = LV[l];
    s.box(-0.7, y - 0.26, -18.7, 30.7, y, 0.7, M.panel);
    for (const z of GZ) s.box(-0.2, y - 0.68, z - 0.2, 30.2, y - 0.26, z + 0.2, M.conc);
    for (const x of GX) s.box(x - 0.2, y - 0.66, -18.2, x + 0.2, y - 0.26, 0.2, M.conc);
  }
  if (deck) s.box(0.3, 0, -12, 0.55, LV[top], -6, M.panel).box(5.45, 0, -12, 5.7, LV[top], -6, M.panel); // stair and lift core
}
function rising(s) { // formwork and props for the next floor
  const l = 3, y = LV[l], n = LV[l + 1];
  for (const x of GX) for (const z of GZ) { if (x <= 18) s.box(x - 0.27, y, z - 0.27, x + 0.27, n - 0.7, z + 0.27, M.conc); else starters(s, x, z, y, 1.5); }
  s.box(-0.9, n - 0.42, -18.9, 18.9, n - 0.3, 0.9, M.ply);
  for (let x = -0.6; x <= 18.6; x += 1.6) { s.box(x - 0.06, n - 0.62, -18.8, x + 0.06, n - 0.42, 0.8, M.timber); for (let z = 0.3; z > -18.6; z -= 2.35) s.cylinder(x, z, 0.045, y, n - 0.62, M.orange); }
  for (let x = -0.7; x < 18.8; x += 0.6) s.box(x, n - 0.24, -18.7, x + 0.035, n - 0.2, 0.7, M.rebar);
  for (let z = 0.6; z > -18.7; z -= 0.6) s.box(-0.7, n - 0.2, z, 18.7, n - 0.16, z + 0.035, M.rebar);
  for (const x of [0, 6, 12, 18]) for (const z of GZ) starters(s, x, z, n - 0.3, 1.2);
  for (const z of [0.85, -18.85]) for (let x = 19.4; x <= 30.7; x += 1.9) s.box(x - 0.03, y, z - 0.03, x + 0.03, y + 1.1, z + 0.03, M.orange);
  for (const h of [0.55, 1.1]) s.box(18.9, y + h - 0.03, 0.6, 30.7, y + h + 0.03, 0.66, M.orange).box(30.6, y + h - 0.03, -18.7, 30.66, y + h + 0.03, 0.66, M.orange);
  s.box(23, y, -8, 26.4, y + 0.55, -6.6, M.timber); person(s, 21, -2, y, M.orange); person(s, 27.6, -4.4, y, M.orange); person(s, 9, -1.4, n - 0.2, M.orange); person(s, 14.8, -3.2, n - 0.2, M.orange);
}
function infill(s, from, to, glazed) { // blockwork and windows on the front and right faces
  for (let l = from; l < to; l++) {
    const y0 = LV[l], y1 = LV[l + 1] - 0.68;
    for (let i = 0; i < 5; i++) { const a = GX[i] + 0.27, b = GX[i + 1] - 0.27, z = -0.12;
      s.box(a, y0, z - 0.2, b, y0 + 0.9, z, M.block).box(a, y1 - 0.5, z - 0.2, b, y1, z, M.block).box(a, y0 + 0.9, z - 0.2, a + 1, y1 - 0.5, z, M.block).box(b - 1, y0 + 0.9, z - 0.2, b, y1 - 0.5, z, M.block);
      if (glazed) s.box(a + 1, y0 + 0.9, z - 0.13, b - 1, y1 - 0.5, z - 0.1, M.glass); }
    for (let i = 0; i < 3; i++) s.box(30.0, y0, GZ[i + 1] + 0.27, 30.2, y1, GZ[i] - 0.27, M.block);
  }
}
function site(s, x = 0) { // compound: hoarding, cabins, stacked materials
  for (let i = 0; i < 9; i++) s.box(-9.6 + i * 6, 0, -27, -9.7 + (i + 1) * 6, 2.4, -26.85, M.cladBlue);
  s.box(37.4, 0.2, -1, 43.6, 2.9, 1.6, M.white).box(37.4, 2.9, -1, 43.6, 3.02, 1.6, M.dark).box(38.4, 1.1, 1.6, 39.8, 2.2, 1.63, M.dark).box(41, 0.3, 1.6, 42, 2.4, 1.63, M.steel);
  for (let i = 0; i < 5; i++) s.box(33.6 + x, 0.1 + i * 0.24, 5.4, 39.6 + x, 0.3 + i * 0.24, 6.8, M.ply);
  for (let i = 0; i < 12; i++) s.cylinder(-7.2 + (i % 6) * 0.42, 4.2, 0.17, 0, 0.35, M.rebar).box(-9, 0.05 + (i % 3) * 0.09, 6 + i * 0.13, -2.4, 0.11 + (i % 3) * 0.09, 6.06 + i * 0.13, M.rebar);
}
function strings(s, y, m = M.orange) { // setting-out lines on profile boards
  for (const x of GX) { s.box(x - 0.045, y, -21.4, x + 0.045, y + 0.05, 3.4, m); for (const z of [3.4, -21.4]) s.box(x - 0.7, 0, z - 0.05, x - 0.62, y + 0.15, z + 0.05, M.timber).box(x + 0.62, 0, z - 0.05, x + 0.7, y + 0.15, z + 0.05, M.timber).box(x - 0.8, y - 0.12, z - 0.04, x + 0.8, y + 0.04, z + 0.04, M.white); }
  for (const z of GZ) { s.box(-3.4, y, z - 0.045, 33.4, y + 0.05, z + 0.045, m); for (const x of [-3.4, 33.4]) s.box(x - 0.05, 0, z - 0.7, x + 0.05, y + 0.15, z - 0.62, M.timber).box(x - 0.05, 0, z + 0.62, x + 0.05, y + 0.15, z + 0.7, M.timber).box(x - 0.04, y - 0.12, z - 0.8, x + 0.04, y + 0.04, z + 0.8, M.white); }
}
function foundations(s, d, beams) {
  for (const x of GX) for (const z of GZ) { s.box(x - 1.25, -d, z - 1.25, x + 1.25, -d + 0.55, z + 1.25, M.conc).box(x - 0.27, -d + 0.55, z - 0.27, x + 0.27, beams ? 0 : -0.55, z + 0.27, M.conc); starters(s, x, z, beams ? 0 : -0.55, 1.3); }
  if (beams) { for (const z of GZ) s.box(0, -0.5, z - 0.18, 30, 0, z + 0.18, M.conc); for (const x of GX) s.box(x - 0.18, -0.5, -18, x + 0.18, 0, 0, M.conc); }
}
function finished(s) {
  frame(s, 5); s.box(-3, 0, -21, 33, 0.12, 5, M.paving);
  for (let l = 0; l < 5; l++) {
    const y0 = LV[l] + (l ? 0 : 0.12), y1 = LV[l + 1] - 0.26, g = l ? -0.45 : -1.6;
    s.box(6, y0, g - 0.04, 30.1, y1, g, M.glass).box(30.05, y0, -18, 30.09, y1, g, M.glass);
    for (let x = 6; x <= 30.1; x += 1.5) s.box(x - 0.035, y0, g - 0.08, x + 0.035, y1, g + 0.05, M.dark);
    if (l) { for (let x = 6.75; x < 30.6; x += 1.5) s.box(x - 0.09, y0, -0.35, x + 0.09, y1, 0.62, M.render); for (let z = -0.6; z > -18.6; z -= 1.5) s.box(30.1, y0, z - 0.09, 30.62, y1, z + 0.09, M.render); }
    if (l % 2) s.box(9, y1 - 0.12, -6, 27, y1 - 0.06, -5.6, M.lamp);
  }
  s.box(-0.7, 0.12, -18.7, 5.8, 19.8, 0.72, M.panel).box(2.2, 3.2, 0.6, 2.9, 17.4, 0.76, M.dark);    // solid stair bay with a slot window
  s.box(5.8, 18.6, 0.4, 30.7, 19.4, 0.7, M.panel).box(30.4, 18.6, -18.7, 30.7, 19.4, 0.7, M.panel).box(8, 18.6, -14, 17, 21, -7, M.clad);
  s.box(10.4, 3.1, -1.6, 19.6, 3.34, 3.4, M.orange); for (const x of [10.9, 19.1]) s.box(x - 0.08, 0.12, 3, x + 0.08, 3.1, 3.16, M.dark);
  for (const [x, z] of [[-6, 3], [36, 4], [38, -8], [-6.4, -11]]) tree(s, x, z, 7.4);
  for (const [x, z] of [[8, 4], [15.4, 2.2], [16.2, 2.5], [24, 3.6]]) person(s, x, z, 0.12);
  s.box(22, 0.12, 3.4, 28, 0.62, 4.4, M.panel).box(22.2, 0.6, 3.6, 27.8, 0.95, 4.2, M.leaf);
}
const PIT = [-2.2, 32.2, -20.2, 2.2, 1.7];
function stage(n, ground) {
  const s = new Scene();
  if (n === 1) { ground(s, null, M.grass); for (const [x, z] of [[-7, -20], [4, -24], [38, -22], [41, -9], [-6, -4], [22, -23]]) tree(s, x, z, 6.4);
    for (const [x, z] of [[-9, 9], [43, 9], [43, -27], [-9, -27]]) s.box(x - 0.09, 0, z - 0.09, x + 0.09, 1.5, z + 0.09, M.orange);
    s.box(-9, 1.2, 8.97, 43, 1.25, 9.03, M.white).box(42.97, 1.2, -27, 43.03, 1.25, 9, M.white).box(-9.03, 1.2, -27, -8.97, 1.25, 9, M.white);
    for (const a of [0, 2.1, 4.2]) s.beam([14, 1.45, -4], [14 + Math.cos(a) * 0.8, 0, -4 + Math.sin(a) * 0.8], 0.09, 0.09, M.timber); s.box(13.75, 1.45, -4.2, 14.25, 2, -3.8, M.orange); person(s, 14.9, -3.6, 0, M.orange); person(s, 27, -13, 0, M.orange); s.box(27.6, 0, -13.05, 27.7, 2.6, -12.95, M.white);
    for (const [x, z, r] of [[6, -12, 1.8], [30, -4, 1.4], [18, -17, 1.6]]) for (let i = 0; i < 7; i++) s.sphere(x + Math.cos(i * 2.4) * r * 0.5, 0.05, z + Math.sin(i * 2.4) * r * 0.5, 0.5 + (i % 3) * 0.16, M.leaf); }
  if (n === 2) { ground(s, null, M.earth); strings(s, 0.75); person(s, 9, -3, 0, M.orange); person(s, 21, -9, 0, M.orange); person(s, 34.6, -5, 0, M.orange); s.box(37.4, 0.2, -1, 43.6, 2.9, 1.6, M.white).box(37.4, 2.9, -1, 43.6, 3.02, 1.6, M.dark).box(41, 0.3, 1.6, 42, 2.4, 1.63, M.steel); }
  if (n === 3) { ground(s, PIT); foundations(s, 1.7, false); site(s); strings(s, 0.75); person(s, 9, -2.8, -1.7, M.orange); person(s, 21, -9, -1.7, M.orange); person(s, 26.6, -3.2, -1.7, M.orange); s.box(34, 0, -22, 42, 1.2, -13, M.cut); }
  if (n === 4) { ground(s, null); frame(s, 3); rising(s); site(s); scaffold(s, -18.6, 0.6, -0.8, 12, 'z', -1); const [hx, hy, hz] = crane(s, 37, -11, 28.5, 34, 11, -1, 0.62); s.beam([hx, 21.6, hz], [hx, hy + 0.4, hz], 0.06, 0.06, M.dark); s.box(hx - 2, 20.8, hz - 0.5, hx + 2, 21.3, hz + 0.5, M.rebar).beam([hx - 1.8, 21.3, hz], [hx, 22.6, hz], 0.05, 0.05, M.dark).beam([hx + 1.8, 21.3, hz], [hx, 22.6, hz], 0.05, 0.05, M.dark); person(s, 33.4, 3, 0, M.orange); person(s, 3, 3, 0, M.orange); }
  if (n === 5) { ground(s, null); frame(s, 5); infill(s, 0, 3, true); infill(s, 3, 5, false); scaffold(s, 6.2, 30.6, 0.7, 18); site(s); s.box(-0.7, 0, -18.7, 5.8, 19.8, 0.72, M.panel).box(5.8, 18.6, 0.4, 30.7, 19.4, 0.7, M.panel); crane(s, 37, -11, 28.5, 34, 11, -1, 0.3); for (const x of [10, 19.4, 27]) person(s, x, 1.6, x > 15 ? 10.1 : 6.1, M.orange); person(s, 3.4, 3.6, 0, M.orange); person(s, 4.4, 3.4, 0, M.white); }
  if (n === 6) { ground(s, null, M.grass); s.box(-11, 0, 5.6, 45, 0.06, 11, M.road); finished(s); }
  return s;
}

/* ================= concept projects ================= */
function house(s, full) { // courtyard house
  s.box(-1, 0, -17, 25, 0.35, 1, M.paving);
  const col = [[0, 0], [6, 0], [12, 0], [18, 0], [24, 0], [0, -8], [6, -8], [18, -8], [24, -8], [0, -16], [6, -16], [12, -16], [18, -16], [24, -16]];
  for (const [x, z] of col) s.box(x - 0.15, 0.35, z - 0.15, x + 0.15, 3.35, z + 0.15, M.conc);
  s.box(-0.9, 3.35, -16.9, 7, 3.6, 0.9, M.panel).box(17, 3.35, -16.9, 24.9, 3.6, 0.9, M.panel).box(7, 3.35, -16.9, 17, 3.6, -11.6, M.panel).box(7, 3.35, -3.4, 17, 3.6, 0.9, M.panel); // slab around the court
  for (const x of [0.2, 6, 12, 18]) for (const z of [-0.6, -8, -16]) if (x < 13 && (z !== -8 || x < 7)) s.box(x - 0.15, 3.6, z - 0.15, x + 0.15, 6.5, z + 0.15, M.conc);
  s.box(-1.6, 6.5, -17.2, 8.2, 6.75, 1.4, M.panel).box(8.2, 6.5, -17.2, 13.4, 6.75, -10.6, M.panel).box(8.2, 6.5, -3.8, 13.4, 6.75, 1.4, M.panel);
  if (!full) { tree(s, 12, -7.6, 6.2, 0.35); return; }
  s.box(-0.15, 0.35, -16, 0.1, 3.35, 0, M.render).box(0, 0.35, -16.1, 24, 3.35, -15.9, M.render).box(18.2, 0.35, -0.12, 24.1, 3.35, 0.1, M.render).box(23.9, 0.35, -16, 24.1, 3.35, 0, M.render);
  s.box(0.2, 0.35, -0.35, 11.8, 3.35, -0.31, M.glass); for (let x = 0.2; x < 12; x += 1.95) s.box(x, 0.35, -0.4, x + 0.07, 3.35, -0.24, M.dark);
  s.box(12, 0.35, -0.4, 18, 3.35, -0.2, M.timber); for (let x = 12.1; x < 18; x += 0.22) s.box(x, 0.35, -0.2, x + 0.09, 3.35, -0.06, M.timber);
  s.box(-0.05, 3.6, -16, 0.2, 6.5, -0.8, M.render).box(0, 3.6, -16.1, 12, 6.5, -15.9, M.render).box(12, 3.6, -16, 12.2, 6.5, -10.8, M.render);
  s.box(0, 3.6, -1.1, 12, 6.5, -1.06, M.glass); for (let x = 5.2; x < 12.6; x += 0.27) s.box(x, 3.6, -0.55, x + 0.1, 6.5, -0.35, M.timber);
  s.box(0, 3.6, 0.7, 12.4, 4.6, 0.76, M.glass).box(0, 4.6, 0.68, 12.4, 4.66, 0.8, M.dark);
  s.box(2, 3.15, -7, 5, 3.2, -4, M.lamp).box(2, 6.3, -6, 9, 6.35, -4, M.lamp);
  s.box(3, 0, 1, 15, 0.42, 5.4, M.paving).box(3.3, 0.36, 1.8, 14.7, 0.44, 5.1, M.water);
  for (const [x, z, h] of [[12, -7.6, 7], [21.4, 4.6, 6], [-4.4, -2, 7.4], [29, -8, 8], [-5, -14, 8], [17.6, -21, 9], [4, -21, 8]]) tree(s, x, z, h);
  person(s, 9.4, 0.4, 0.35); person(s, 20, 2.6, 0);
}
function flats(s, full) { // apartments that step back floor by floor
  const n = 6, H = 3.2, w = 6.4; s.box(-2, 0, -20, 34, 0.15, 4, M.paving);
  for (let l = 0; l < n; l++) {
    const y = 0.15 + l * H, back = -l * 1.35, x1 = 32 - Math.max(0, l - 3) * w;
    for (let x = 0; x <= x1 + 0.1; x += w) { for (const z of [back - 1.2, -9.6, -17]) s.box(x - 0.2, y, z - 0.35, x + 0.2, y + H, z + 0.35, M.conc); if (full) s.box(x - 0.11, y, -17, x + 0.11, y + H, back + 0.9, M.render); }
    s.box(-0.4, y + H - 0.24, -17.6, x1 + 0.4, y + H, back + 1.1, M.panel);
    if (!full) { for (const z of [back - 1.2, -9.6, -17]) s.box(0, y + H - 0.6, z - 0.15, x1, y + H - 0.24, z + 0.15, M.conc); continue; }
    s.box(0.1, y, back - 1.5, x1 - 0.1, y + H - 0.24, back - 1.46, M.glass); s.box(-0.2, y, -17.2, x1 + 0.2, y + H, -17, M.render);
    for (let x = 0; x < x1 - 1; x += w) { s.box(x + 3.2, y, back - 1.55, x + 3.3, y + H - 0.24, back - 1.38, M.dark); const k = (x / w + l) % 3; if (k === 0) for (let i = 0; i < 9; i++) s.box(x + 0.4 + i * 0.3, y, back + 0.62, x + 0.5 + i * 0.3, y + H - 0.24, back + 0.78, M.timber); if (l) { if (k === 1) s.box(x + 0.3, y, back + 1.1, x + w - 0.3, y + 0.45, back + 1.9, M.panel).box(x + 0.4, y + 0.4, back + 1.2, x + w - 0.4, y + 0.85, back + 1.75, M.leaf); } }
    s.box(0, y, back + 0.92, x1, y + 0.95, back + 1.04, l % 2 ? M.render : M.panel);
  }
  if (full) { s.box(11.6, 3.1, 0, 20.4, 3.32, 4.4, M.orange).box(12, 0.15, 4, 12.15, 3.1, 4.15, M.dark).box(19.9, 0.15, 4, 20.05, 3.1, 4.15, M.dark); for (const [x, z, h] of [[-5, 2, 7], [37, 3, 7.4], [4, 6.6, 5.4], [27, 7, 6], [40, -10, 9], [-7, -12, 9]]) tree(s, x, z, h); for (const [x, z] of [[14, 5.4], [15, 5.7], [23, 4.8]]) person(s, x, z, 0.1); }
}
function shed(s, full) { // steel portal frames, clad from one end
  const n = 9, B = 6, W = 30, E = 8, R = 10.6; s.box(-1.5, 0, -W - 1.5, n * B - B + 1.5, 0.2, 1.5, M.conc);
  for (let i = 0; i < n; i++) { const x = i * B; for (const z of [0, -W]) { s.box(x - 0.15, 0.2, z - 0.32, x + 0.15, E, z + 0.32, M.steel).box(x - 0.45, 0.2, z - 0.55, x + 0.45, 0.32, z + 0.55, M.galv); s.beam([x, E - 0.1, z], [x, R, -W / 2], 0.28, 0.6, M.steel); s.beam([x, E - 1.4, z], [x, E + 0.33, z + (z ? 3 : -3)], 0.18, 0.3, M.steel); } }
  for (let k = 0; k <= 7; k++) { const f = k / 7, y = E + 0.36 + (R - E) * f; for (const z of [-f * W / 2, -W + f * W / 2]) s.box(-0.2, y - 0.02, z - 0.06, (n - 1) * B + 0.2, y + 0.18, z + 0.06, M.galv); }
  for (const y of [2, 3.8, 5.6, 7.3]) for (const z of [0.42, -W - 0.42]) s.box(-0.2, y, z - 0.06, (n - 1) * B + 0.2, y + 0.16, z + 0.06, M.galv);
  for (const i of [0, n - 2]) { const x = i * B; s.beam([x, 0.4, 0.1], [x + B, E - 0.4, 0.1], 0.09, 0.09, M.orange).beam([x + B, 0.4, 0.1], [x, E - 0.4, 0.1], 0.09, 0.09, M.orange); s.beam([x, E + 0.1, 0], [x + B, R, -W / 2], 0.08, 0.08, M.orange).beam([x + B, E + 0.1, 0], [x, R, -W / 2], 0.08, 0.08, M.orange); }
  const c0 = full ? 3 : n, X0 = c0 * B, X1 = (n - 1) * B + 0.4; if (!full) return;
  s.box(X0, 0.2, 0.5, X1, 2.4, 0.66, M.block).box(X0, 2.4, 0.5, X1, 8.2, 0.62, M.clad).box(X1, 0.2, -W - 0.5, X1 + 0.12, 8.2, 0.6, M.clad).box(X0, 0.2, -W - 0.62, X1, 8.2, -W - 0.5, M.clad);
  s.beam([(X0 + X1) / 2, E + 0.62, 0.9], [(X0 + X1) / 2, R + 0.62, -W / 2], X1 - X0, 0.08, M.clad).beam([(X0 + X1) / 2, E + 0.62, -W - 0.9], [(X0 + X1) / 2, R + 0.62, -W / 2], X1 - X0, 0.08, M.clad);
  for (let i = 0; i < 4; i++) { const x = X0 + 3 + i * 7; s.box(x, 0.2, 0.6, x + 4, 4.6, 0.72, i === 1 ? M.dark : M.orange).box(x - 0.2, 0.2, 0.6, x, 4.8, 0.86, M.dark).box(x + 4, 0.2, 0.6, x + 4.2, 4.8, 0.86, M.dark).box(x - 0.2, 4.6, 0.6, x + 4.2, 4.8, 1.9, M.dark); }
  s.box(X0, 5.6, 0.6, X1 - 0.4, 6.7, 0.68, M.glass);
  s.box(-14, 0, 2, 64, 0.08, 16, M.road); for (let i = 0; i < 6; i++) s.box(-10 + i * 12, 0.08, 9, -5 + i * 12, 0.1, 9.2, M.white);
  s.box(33, 0.9, 2.4, 35.5, 3.5, 11, M.white).box(33.1, 0.6, 11.3, 35.4, 3.1, 13.2, M.cladBlue).box(33, 0.5, 2.4, 35.5, 0.9, 13, M.dark); for (const z of [3.6, 4.8, 9.8, 12.3]) for (const x of [33.1, 35.1]) s.box(x - 0.1, 0.1, z - 0.45, x + 0.4, 1, z + 0.45, M.dark);
  for (const [x, z] of [[8, 3], [9, 3.4], [22, 4.4]]) person(s, x, z, 0.1, M.orange); for (const [x, z, h] of [[-7, -6, 8], [-9, -22, 9], [58, -6, 8]]) tree(s, x, z, h);
}
function road(s, full, block) { // access road held into a slope, with its drainage
  const L = block ? 26 : 120, b = block ? -13 : -30, D = 6; const far = block ? -24 : -300;
  s.box(-L, -D, 9.4, L, -2.4, block ? 16 : 300, M.cut).box(-L, -D, 6.4, L, -2.4, 9.4, M.cut); if (full) s.box(-L, -2.4, 9.4, L, -2.2, block ? 16 : 300, M.grass);
  s.box(-L, -D, b + 6, L, -0.55, 6.4, M.cut);
  s.box(-L, -0.55, -5, L, -0.25, 5.2, M.gravel); s.box(-L, -0.25, -4, block && full ? 12 : L, -0.1, 4, M.conc); s.box(-L, -0.1, -3.8, block ? 2 : L, 0, 3.8, M.road); // courses left exposed at the end of the block
  for (let x = -L + 1; x < (block ? 0 : L); x += 6) s.box(x, 0, -0.07, x + 3, 0.012, 0.07, M.white);
  s.box(-L, -0.55, 5.2, L, 0.15, 5.6, M.conc).box(-L, -1.4, 6.2, L, 0.15, 6.4, M.conc);                    // valley side kerb
  s.box(-L, -0.9, -6.2, L, -0.75, -5, M.conc).box(-L, -0.75, -5.15, L, 0.05, -5, M.conc);                       // open drain
  for (let i = 0, x = -L; x < L; x += 5.2, i++) { s.box(x + 0.03, -1, -6.7, x + 5.17, 4.6, -6.2, M.panel); for (const y of [0.7, 2.1, 3.5]) for (const u of [1.3, 3.9]) s.box(x + u - 0.07, y, -6.21, x + u + 0.07, y + 0.14, -6.17, M.dark); s.box(x + 2.4, -1, -8.7, x + 2.8, 3.6, -6.7, M.conc); }
  s.box(-L, -1.5, -9.8, L, -1, -5.6, M.conc);
  s.box(-L, -D, far, L, -1.5, -5.6, M.cut);
  if (full) { const g = 9; for (let i = 0; i < g; i++) s.box(-L, -1.5, -7.9 - (i + 1) * 1.7, L, 4.2 + i * 0.5, -7.9 - i * 1.7, M.grass); s.box(-L, -1.5, far, L, 4.2 + g * 0.5, -7.9 - g * 1.7, M.grass).box(-L, -1.5, -7.9, L, 4.2, -6.7, M.gravel); }
  for (let i = 0; i < 6; i++) s.box(-L, -2.4, 6.4 + i * 0.65, L, -0.1 - i * 0.36, 7.05 + i * 0.65, M.grass);
  const c = 6; s.box(c - 1.5, -2.9, -5, c + 1.5, -2.6, 10.4, M.conc).box(c - 1.5, -2.6, -5, c - 1.2, -0.95, 10.4, M.conc).box(c + 1.2, -2.6, -5, c + 1.5, -0.95, 10.4, M.conc).box(c - 1.5, -0.95, -5, c + 1.5, -0.6, 10.4, M.conc).box(c - 3.4, -2.9, 10.4, c + 3.4, -0.3, 10.8, M.conc).box(c - 1.2, -2.6, 10.8, c + 1.2, -0.95, 10.84, M.dark); // culvert
  for (let x = -L + 1; x < L; x += 2.5) s.box(x - 0.08, 0.15, 5.32, x + 0.08, 1.15, 5.48, M.galv); s.box(-L, 0.72, 5.26, L, 1.05, 5.33, M.galv);
  if (full) { for (const [x, z, h, y] of [[-20, -13, 7, 5.6], [-9, -17, 9, 6.6], [4, -13.5, 7.6, 5.7], [15, -18, 9, 7], [23, -13, 6.5, 5.6]]) tree(s, x, z, h, y); if (!block) for (const [x, z, h, y] of [[-34, -15, 9, 6], [-48, -20, 10, 8.4], [34, -20, 10, 8.4], [48, -16, 9, 6.6], [-26, -24, 10, 8.4], [27, -26, 11, 8.4]]) tree(s, x, z, h, y); person(s, -6, 4.6, 0, M.orange); person(s, -5, 4.4, 0, M.orange); }
}
function shop(s, full) { // two-storey shophouse kept, steel and glass added behind
  const wall = full ? M.render : M.old, nB = 5, w = 3.6, X = nB * w;
  for (let i = 0; i <= nB; i++) s.box(i * w - 0.25, 0, -0.25, i * w + 0.25, 3.7, 0.25, wall).box(i * w - 0.36, 0, -0.36, i * w + 0.36, 0.4, 0.36, M.conc).box(i * w - 0.36, 3.3, -0.36, i * w + 0.36, 3.7, 0.36, wall);
  s.box(-0.25, 3.7, -0.3, X + 0.25, 4.4, 0.3, wall).box(-0.4, 4.4, -0.5, X + 0.4, 4.56, 0.5, wall);
  for (let i = 0; i < nB; i++) { const a = i * w; s.box(a - 0.02, 4.56, -0.2, a + 1.1, 7.9, 0.18, wall).box(a + 2.5, 4.56, -0.2, a + w + 0.02, 7.9, 0.18, wall).box(a + 1.1, 4.56, -0.2, a + 2.5, 5.3, 0.18, wall).box(a + 1.1, 7.2, -0.2, a + 2.5, 7.9, 0.18, wall).box(a + 0.95, 5.18, 0.18, a + 2.65, 5.3, 0.34, wall).box(a + 0.95, 7.2, 0.18, a + 2.65, 7.34, 0.36, wall);
    if (full) { s.box(a + 1.1, 5.3, -0.1, a + 2.5, 7.2, -0.06, M.glass).box(a + 1.77, 5.3, -0.1, a + 1.83, 7.2, 0.02, M.dark).box(a + 0.42, 5.3, 0.18, a + 1.08, 7.2, 0.26, M.steel).box(a + 2.52, 5.3, 0.18, a + 3.18, 7.2, 0.26, M.steel).box(a + 0.3, 0.1, -3, a + w - 0.3, 3.4, -2.96, M.glass).box(a + 1.7, 0.1, -3.03, a + 1.8, 3.4, -2.9, M.dark); } }
  s.box(-0.2, 0, -10, 0, 7.9, 0, wall).box(X, 0, -10, X + 0.2, 7.9, 0, wall).box(0, 3.9, -10, X, 4.3, 0, full ? M.conc : M.timber);
  const s1 = (z0, z1, y0, y1, m, x0 = -0.7, x1 = X + 0.7) => s.beam([(x0 + x1) / 2, y0, z0], [(x0 + x1) / 2, y1, z1], x1 - x0, 0.14, m);
  if (full) { s1(0.9, -5, 7.8, 10.6, M.tile); s1(-10.9, -5, 7.8, 10.6, M.tile); s.box(-0.7, 10.6, -5.15, X + 0.7, 10.82, -4.85, M.tile); }
  for (let x = 0; x <= X + 0.1; x += 1.2) { s.beam([x, 7.85, 0.6], [x, 10.45, -5], 0.09, 0.18, M.timber).beam([x, 7.85, -10.6], [x, 10.45, -5], 0.09, 0.18, M.timber); if (!full) s.box(x - 0.05, 7.8, -10, x + 0.05, 7.95, 0, M.timber); }
  if (!full) for (let k = 0; k < 7; k++) { const f = k / 7; s.box(-0.5, 7.98 + 2.6 * f, 0.6 - 5.6 * f - 0.04, X + 0.5, 8.04 + 2.6 * f, 0.6 - 5.6 * f + 0.04, M.timber).box(-0.5, 7.98 + 2.6 * f, -10.6 + 5.6 * f - 0.04, X + 0.5, 8.04 + 2.6 * f, -10.6 + 5.6 * f + 0.04, M.timber); }
  for (const x of [0, 6, 12, 18]) for (const z of [-11.5, -17, -22.5]) s.box(x - 0.1, 0, z - 0.1, x + 0.1, 6.8, z + 0.1, M.steel); // the new frame stands clear of the old wall
  for (const y of [3.7, 6.8]) { for (const z of [-11.5, -17, -22.5]) s.box(-0.1, y, z - 0.09, 18.1, y + 0.32, z + 0.09, M.steel); for (const x of [0, 6, 12, 18]) s.box(x - 0.09, y, -22.6, x + 0.09, y + 0.32, -11.4, M.steel); }
  s.box(-0.1, 4.02, -22.6, 18.1, 4.2, -11.4, M.conc); s.beam([-0.5, 6.7, -11.5], [6, 3.9, -11.5], 0.06, 0.06, M.orange);
  if (full) { s.box(-0.5, 7.12, -23.2, 18.5, 7.3, -10.9, M.clad); s.box(-0.16, 0, -22.5, -0.12, 6.8, -11.5, M.glass).box(18.12, 0, -22.5, 18.16, 6.8, -11.5, M.glass).box(0, 0, -22.66, 18, 6.8, -22.62, M.glass); s.box(-3, 0, -0.6, X + 3, 0.1, 3, M.paving); person(s, 5, 1.8, 0.1); person(s, 5.8, 2, 0.1); person(s, 14.2, -1.6, 0.1); }
  else { for (let i = 0; i < nB; i += 2) for (const y of [0.1]) for (const x of [0.9, 1.8, 2.7]) s.cylinder(i * w + x, -1.4, 0.05, y, 3.9, M.orange); }
}

/* ================= views ================= */
const shot = (from, to, fov, shift) => ({ from, to, fov, shift });
const dusk = { bg: rgb('#8E9AA3'), bgTop: rgb('#262C32') }, low = day([-0.62, 0.5, 0.72], 1.12), paper = { bg: rgb('#F3F2ED') };
export const heroCam = shot([-15, 7.4, 37], [9.3, 7.4, -8], 45, [-0.34, 0.16]);                         // level camera, so uprights stay upright
export const tallCam = shot([-15, 7.4, 37], [13.4, 7.4, -8], 62, [0, 0.02]);
const tall = (n) => ({ ...hero(n), w: 1000, h: 1400, cam: tallCam });
const hero = (n) => ({ w: 2200, h: 1240, make: () => stage(n, land), ...low, ...dusk, cam: heroCam });
const iso = shot([-46, 52, 72], [17.4, 6.6, -9], 32), sun = day([-0.72, 0.8, 0.36], 1.05);
const step = (n) => ({ w: 1500, h: 1230, alpha: true, make: () => stage(n, plate), ...sun, ...paper, cam: iso });
const proj = (fn, cam, o = {}) => ({ w: 2000, h: 1125, make: () => { const s = new Scene(); land(s, null, o.ground ?? M.grass); fn(s, true); return s; }, ...low, ...dusk, cam, ...o });
const axo = (fn, B, cam, o = {}) => ({ w: 1500, h: 1125, alpha: true, make: () => { const s = new Scene(); if (B) plate(s, null, M.gravel, B, 1.6); fn(s, false, true); return s; }, ...sun, ...paper, cam, ...o });
const bare = (fn) => { const s = new Scene(); fn(s, true); return s; };
const near = { w: 1500, h: 1125 };

export const scenes = {
  'hero-ground': hero(3), 'hero-frame': hero(4), 'hero-finish': hero(6), 'tall-ground': tall(3), 'tall-frame': tall(4), 'tall-finish': tall(6),
  'stage-1': step(1), 'stage-2': step(2), 'stage-3': step(3), 'stage-4': step(4), 'stage-5': step(5), 'stage-6': step(6),
  'office-main': { ...hero(6), w: 2000, h: 1125, ...day([0.5, 0.5, 0.7], 1.12), cam: shot([49, 2.6, 31], [16.6, 2.6, -8], 38, [0, 0.4]) },
  'office-detail': { ...hero(6), ...near, cam: shot([1, 4, 21], [16, 10.6, -1], 40) },
  'house-main': proj(house, shot([-7.5, 2.1, 20.5], [10.6, 2.1, -6], 42, [0, 0.14])), 'house-frame': axo(house, [-5, 29, -21, 6], shot([-32, 36, 44], [12, 1.8, -7.6], 24)), 'house-detail': proj(house, shot([17, 5.2, 15], [6, 3.9, -2], 38), near),
  'flats-main': proj(flats, shot([-13, 2.6, 30], [15, 2.6, -7], 43, [0, 0.42])), 'flats-frame': axo(flats, [-5, 37, -24, 8], shot([-44, 48, 62], [16, 7.6, -7], 25)), 'flats-detail': proj(flats, shot([38, 13, 21], [18, 9, -4], 33), near),
  'shed-main': proj(shed, shot([-14, 3.4, 26], [19, 3.4, -8], 47, [0.03, 0.16]), { ground: M.gravel }), 'shed-frame': axo(shed, [-6, 54, -36, 6], shot([-48, 52, 62], [23, 1.8, -15], 27)), 'shed-detail': proj(shed, shot([-7, 1.8, -10], [30, 4.6, -16], 58), { ...near, ground: M.gravel }),
  'road-main': proj((s) => road(s, true, false), shot([-22, 5.2, 13], [9, 1.6, -6], 46), { make: () => bare((s) => road(s, true, false)) }), 'road-frame': axo((s) => road(s, true, true), null, shot([33, 27, 38], [0, -0.6, -4], 39)), 'road-detail': { ...proj(null, shot([21, 1.4, 21], [3, 0.2, 0], 34), near), make: () => bare((s) => road(s, true, false)) },
  'shop-main': proj(shop, shot([-6, 2, 18.5], [8.8, 2, -4], 42, [0, 0.36]), { ground: M.paving }), 'shop-frame': axo(shop, [-4, 22, -27, 5], shot([-30, 34, 36], [9, 2.4, -10.6], 27)), 'shop-detail': proj(shop, shot([30, 7.5, -30], [9, 4.4, -13], 38), { ...near, ...day([0.8, 0.6, -0.3], 1.1), ground: M.paving }),
};
