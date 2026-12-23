#version 300 es
// Path tracer. One soft sun, a graded sky, diffuse bounces, thin glass and still water.
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uN, uP, uM;
uniform int uCount, uFirst, uTotal, uFrame; uniform float uAlpha;
uniform vec2 uRes; uniform vec3 uFrom, uF, uR, uU; uniform vec4 uLens;  // k, shift x, shift y, aspect
uniform vec3 uSun, uSunC, uSky, uBg, uTop; uniform float uSize;
out vec4 o;
uvec4 st;
float rnd() { st = st * 1664525u + 1013904223u; st.x += st.y * st.w; st.y += st.z * st.x; st.z += st.x * st.y; st.w += st.y * st.z; st ^= st >> 16u; st.x += st.y * st.w; return float(st.x >> 8u) / 16777216.0; }
vec4 N(int i) { return texelFetch(uN, ivec2(i % 2048, i / 2048), 0); }
vec4 P(int i) { return texelFetch(uP, ivec2(i % 2000, i / 2000), 0); }

float hash(vec3 p) { ivec3 q = ivec3(floor(p)); uint h = uint(q.x) * 374761393u + uint(q.y) * 668265263u + uint(q.z) * 2246822519u; h = (h ^ (h >> 13u)) * 1274126177u; return float((h ^ (h >> 16u)) >> 8u) / 16777216.0; }
float ns(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0, 1);
  return mix(mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y), mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y), f.z); }
float pattern(int m, vec3 p, vec3 n) {
  float u = abs(n.x) > 0.5 ? p.z : p.x; bool flat_ = abs(n.y) > 0.5;
  if (m == 1) return 0.8 + 0.26 * ns(p * vec3(0.7, 1.1, 0.7)) + 0.14 * ns(p * vec3(7, 3, 7));
  if (m == 2) { float a = 0.84 + 0.2 * ns(p * vec3(0.6, 0.9, 0.6)) + 0.1 * ns(p * vec3(8, 4, 8)); if (flat_) return a; u += 0.3; return fract(u / 2.4) < 0.013 || fract(p.y / 1.2) < 0.026 ? a * 0.55 : a * (0.93 + 0.12 * hash(vec3(u / 2.4, p.y / 1.2, 7))); }
  if (m == 3) { if (flat_) return 0.9; float r = floor(p.y / 0.2); u = u / 0.4 + mod(r, 2.0) * 0.5; return fract(p.y / 0.2) < 0.1 || fract(u) < 0.05 ? 0.72 : 0.86 + 0.26 * hash(vec3(u, r, 3)); }
  if (m == 4) return 0.92 + 0.1 * ns(p * 0.5);
  if (m == 5) return 0.62 + 0.42 * ns(p * vec3(0.9, 0.6, 0.9)) + 0.16 * ns(p * vec3(5, 2.4, 5));
  if (m == 6) return 0.62 + 0.4 * ns(p * vec3(0.5, 1, 0.5)) + 0.2 * ns(p * 3.1) + 0.16 * ns(p * 11.0);
  if (m == 7) return 0.56 + 0.34 * ns(p * vec3(0.35, 4.5, 0.35)) + 0.22 * ns(p * vec3(3, 6, 3)) + 0.12 * ns(p * 14.0);
  if (m == 8) return 0.6 + 0.36 * ns(p * vec3(0.35, 1, 0.35)) + 0.2 * ns(p * 5.0) + 0.24 * ns(p * 17.0);
  if (m == 9) return 0.4 + 0.95 * ns(p * 4.5);
  if (m == 10) return 0.7 + 0.3 * ns(p * 9.0) + 0.24 * ns(p * 24.0);
  if (m == 11) return fract(p.x / 0.9) < 0.03 || fract(p.z / 0.9) < 0.03 ? 0.7 : 0.88 + 0.16 * hash(vec3(p.x / 0.9, 1, p.z / 0.9));
  if (m == 12) return 0.8 + 0.2 * ns(p * 6.0) + 0.16 * ns(p * 30.0);
  if (m == 13) return fract(p.x / 1.22) < 0.018 || fract(p.z / 2.44) < 0.01 ? 0.6 : 0.78 + 0.34 * hash(vec3(p.x / 1.22, p.y, p.z / 2.44));
  if (m == 14) return 0.74 + 0.4 * ns(p * vec3(3, 0.6, 3));
  if (m == 15) { u = abs(n.x) > 0.3 ? p.z : p.x; float r = p.y / 0.16; return (fract(r) < 0.16 ? 0.55 : 1.0) * (0.72 + 0.42 * hash(vec3(u / 0.24, r, 5))); }
  if (m == 16) return fract(u / 0.3) < 0.22 ? 0.72 : 0.98;
  if (m == 17) return fract(u / 0.3) < 0.22 ? 0.66 : 1.0;
  return 1.0;
}

float best; vec3 hn; int hm;
bool prim(int k, vec3 ro, vec3 rd, bool any) {
  int b = k * 5; vec4 h = P(b); int m = int(h.y);
  if (any && texelFetch(uM, ivec2(m, 0), 0).w == 31.0) return false;       // sun passes through glazing
  if (h.x == 0.0) {
    vec4 a0 = P(b + 1), a1 = P(b + 2), a2 = P(b + 3); vec3 dl = P(b + 4).xyz;
    vec3 dn = vec3(dot(a0.xyz, rd), dot(a1.xyz, rd), dot(a2.xyz, rd)), q = vec3(dot(a0.xyz, ro), dot(a1.xyz, ro), dot(a2.xyz, ro));
    dn = mix(dn, vec3(1e-7), lessThan(abs(dn), vec3(1e-7)));
    vec3 t0 = (dl - q) / dn, t1 = (vec3(a0.w, a1.w, a2.w) - q) / dn, lo = min(t0, t1), hi = max(t0, t1);
    float tn = max(lo.x, max(lo.y, lo.z)), tf = min(hi.x, min(hi.y, hi.z));
    if (tn > tf || tn < 1e-4 || tn >= best) return false;
    best = tn; hm = m; if (lo.x == tn) hn = a0.xyz * -sign(dn.x); else if (lo.y == tn) hn = a1.xyz * -sign(dn.y); else hn = a2.xyz * -sign(dn.z);
    return true;
  }
  vec4 c = P(b + 1);
  if (h.x == 1.0) { vec3 e = ro - c.xyz; float B = dot(e, rd), d = B * B - dot(e, e) + c.w * c.w; if (d <= 0.0) return false; float t = -B - sqrt(d); if (t < 1e-4 || t >= best) return false; best = t; hm = m; hn = (e + rd * t) / c.w; return true; }
  vec2 e = ro.xz - c.xy; float A = dot(rd.xz, rd.xz), B = dot(e, rd.xz), C = dot(e, e) - c.z * c.z, d = B * B - A * C; bool f = false;
  if (d > 0.0 && A > 1e-9) { float t = (-B - sqrt(d)) / A, y = ro.y + rd.y * t; if (t > 1e-4 && t < best && y > h.z && y < h.w) { best = t; hm = m; vec2 g = (e + rd.xz * t) / c.z; hn = vec3(g.x, 0, g.y); f = true; } }
  float yc = rd.y < 0.0 ? h.w : h.z, t = (yc - ro.y) / rd.y; vec2 g = e + rd.xz * t; if (t > 1e-4 && t < best && dot(g, g) < c.z * c.z) { best = t; hm = m; hn = vec3(0, -sign(rd.y), 0); f = true; }
  return f;
}
bool hit(vec3 ro, vec3 rd, bool any) {
  best = 1e6; bool f = false; vec3 inv = 1.0 / mix(rd, vec3(1e-8), lessThan(abs(rd), vec3(1e-8))); int i = 0;
  for (int k = uFirst; k < uTotal; k++) if (prim(k, ro, rd, any)) { f = true; if (any) return true; }
  while (i < uCount) {
    vec4 a = N(i * 2), b = N(i * 2 + 1); vec3 t0 = (a.xyz - ro) * inv, t1 = (b.xyz - ro) * inv, lo = min(t0, t1), hi = max(t0, t1);
    float tn = max(lo.x, max(lo.y, lo.z)), tf = min(hi.x, min(hi.y, hi.z));
    if (tf < max(tn, 0.0) || tn > best) { i = int(a.w); continue; }
    int c = int(b.w), n = c & 3; c >>= 2;
    for (int k = 0; k < n; k++) if (prim(c + k, ro, rd, any)) { f = true; if (any) return true; }
    i++;
  }
  return f;
}
vec3 sky(vec3 d) { return mix(uBg, uTop, pow(clamp(d.y / 0.55, 0.0, 1.0), 0.7)); }

void main() {
  uvec2 px = uvec2(gl_FragCoord.xy); st = uvec4(px, uint(uFrame) * 7919u + 17u, px.x * 1973u + px.y * 9277u); rnd(); rnd(); rnd();
  vec2 j = gl_FragCoord.xy - 0.5 + vec2(rnd(), rnd()), s = j / uRes * 2.0 - 1.0;
  s = vec2((s.x + uLens.y) * uLens.x * uLens.w, (s.y + uLens.z) * uLens.x);
  vec3 rd = normalize(uF + uR * s.x + uU * s.y), ro = uFrom, thr = vec3(1), col = vec3(0); bool spec = true, seen = true; float a = 1.0;
  vec3 lu = normalize(cross(uSun, vec3(0, 1, 0))), lv = cross(uSun, lu);
  for (int b = 0; b < 8; b++) {
    if (!hit(ro, rd, false)) { if (b == 0 && uAlpha > 0.5) { a = 0.0; break; } col += thr * (seen ? sky(rd) : uSky * (spec ? 0.35 + 0.9 * max(0.0, rd.y) : 1.0)); break; }
    vec3 p = ro + rd * best, n = hn; vec4 m = texelFetch(uM, ivec2(hm, 0), 0); int pt = int(m.w); vec3 c = min(m.rgb * pattern(pt, p, n), vec3(0.92));
    float eps = 1e-3 + best * 4e-6;
    if (pt >= 30) { // glass and water
      float F = (pt == 31 ? 0.09 : 0.2) + (pt == 31 ? 0.91 : 0.8) * pow(1.0 - clamp(-dot(rd, n), 0.0, 1.0), 5.0);
      if (rnd() < F) { ro = p + n * eps; rd = reflect(rd, n); spec = true; seen = false; continue; }
      if (pt == 31) { ro = p + rd * eps; thr *= c; continue; }
      c *= 0.35;
    }
    ro = p + n * eps;
    float r1 = sqrt(rnd()) * uSize, r2 = rnd() * 6.2831853; vec3 L = normalize(uSun + lu * r1 * cos(r2) + lv * r1 * sin(r2)); float nl = dot(n, L);
    if (nl > 0.0 && !hit(ro, L, true)) col += min(thr * c * uSunC * nl, vec3(b == 0 ? 50.0 : 4.0));
    thr *= c; if (b > 2) { float q = max(thr.x, max(thr.y, thr.z)); if (rnd() > q) break; thr /= q; }
    float z = 1.0 - 2.0 * rnd(), ph = rnd() * 6.2831853, rr = sqrt(max(0.0, 1.0 - z * z)); rd = normalize(n + vec3(rr * cos(ph), rr * sin(ph), z) * 0.9999); spec = false; seen = false;
  }
  if (any(isnan(col)) || any(isinf(col))) col = vec3(0);
  o = vec4(col, a);
}
