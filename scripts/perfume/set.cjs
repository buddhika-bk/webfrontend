// Offline CPU ray-marcher for the perfume film's set: driftwood, dunes and haze (/demoperfume). Not part of the site bundle.
// node scripts/perfume/set.cjs <outDir> <width> <samples>   → raw RGBA files, converted to webp afterwards
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'); const fs = require('fs'); const path = require('path');
const P = new Float32Array(65536); { let s = 1337; for (let i = 0; i < 65536; i += 1) { s = (Math.imul(s, 1664525) + 1013904223) | 0; P[i] = ((s >>> 8) & 0xffffff) / 0x1000000; } }
const H = (x, y, z) => P[(x * 7393 + y * 1931 + z * 31337) & 65535];
const n3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = H(i, j, k), b = H(i + 1, j, k), c = H(i, j + 1, k), d = H(i + 1, j + 1, k), e = H(i, j, k + 1), f = H(i + 1, j, k + 1), g = H(i, j + 1, k + 1), h = H(i + 1, j + 1, k + 1);
  const p = a + (b - a) * u, q = c + (d - c) * u, r = e + (f - e) * u, s = g + (h - g) * u; const t = p + (q - p) * v, o = r + (s - r) * v; return t + (o - t) * w; };
const fb = (x, y, z, n = 5) => { let a = 0.5, s = 0; for (let i = 0; i < n; i += 1) { s += a * n3(x, y, z); x = x * 2.03 + 11.7; y = y * 2.03 + 11.7; z = z * 2.03 + 11.7; a *= 0.5; } return s; };
const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x); const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }; const mx = (a, b, t) => a + (b - a) * t; const mix3 = (a, b, t) => [mx(a[0], b[0], t), mx(a[1], b[1], t), mx(a[2], b[2], t)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const sm = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const limb = (x, y, z, L) => { const [ax, ay, az, bx, by, bz, r0, r1] = L; const dx = bx - ax, dy = by - ay, dz = bz - az; const h = cl(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - mx(r0, r1, h); };
// ridged grain running along a direction: long splits and sinew, the look of weathered oud
const grain = (x, y, z, s, d) => { const wx = x + 0.32 * fb(x * 1.3, y * 1.3, z * 1.3, 3), wy = y + 0.32 * fb(x * 1.3 + 5, y * 1.3 + 5, z * 1.3 + 5, 3), wz = z + 0.32 * fb(x * 1.3 + 9, y * 1.3 + 9, z * 1.3 + 9, 3); const k = (wx * d[0] + wy * d[1] + wz * d[2]) * 0.87; return 1 - Math.abs(2 * fb((wx - d[0] * k) * s, (wy - d[1] * k) * s, (wz - d[2] * k) * s, 4) - 1); };
const TRUNK = [[-1.85, -1.8, -1.5, -1.30, 3.55, -1.65, 0.33, -0.10], [-2.2, -1.8, -1.4, -2.42, 1.95, -1.5, 0.28, -0.10], [-1.5, -1.8, -1.3, -0.98, 2.1, -1.5, 0.27, -0.10], [-1.75, -1.8, -1.2, -1.88, 0.72, -1.05, 0.28, 0.01], [-1.65, 0.2, -1.55, -1.78, 2.9, -1.75, 0.16, -0.10], [-2.0, -1.6, -1.2, -2.75, -0.1, -1.25, 0.24, 0.01]];
const STUMP = [[-2.3, -1.42, 0.35, -1.55, -1.2, 0.45, 0.34, 0.3], [-2.1, -1.2, 0.35, -2.85, -0.85, 0.45, 0.2, 0.02], [-1.9, -1.1, 0.3, -1.82, -0.45, 0.1, 0.22, 0.03], [-1.7, -1.35, 0.5, -1.2, -1.58, 1.0, 0.2, 0.04], [-2.2, -1.4, 0.5, -2.62, -1.6, 0.95, 0.2, 0.05], [-2.25, -1.1, 0.2, -2.45, -0.55, 0.0, 0.16, 0.02]];
const LOG = [[0.7, -0.55, -1.0, 3.2, -1.42, 0.0, 0.3, 0.17], [1.15, -0.75, -0.9, 0.72, 0.2, -1.25, 0.17, 0.01], [2.4, -1.15, -0.35, 3.45, -0.7, -0.4, 0.15, 0.01], [1.6, -1.1, -0.5, 2.35, -1.66, 0.55, 0.18, 0.06], [1.4, -0.85, -0.7, 2.3, -0.42, -0.95, 0.14, 0.01]];
const dT = nrm([0.07, 1, 0]), dS = nrm([0.8, 0.4, 0.1]), dL = nrm([1.9, -0.72, 0.2]); let tint = 0;
const wood = (x, y, z) => {
  const bx = x + 0.12 * Math.sin(y * 1.5 + 1) + 0.05 * Math.sin(y * 4.1); let a = 1e9; for (const L of TRUNK) a = sm(a, limb(bx, y, z, L), 0.16);
  const ex = x + 0.09 * Math.sin(y * 6 + z * 3), ey = y + 0.08 * Math.sin(x * 5); let s = 1e9; for (const L of STUMP) s = sm(s, limb(ex, ey, z, L), 0.2);
  const ly = y + 0.12 * Math.sin(x * 2.6), lz = z + 0.08 * Math.sin(x * 4); let l = 1e9; for (const L of LOG) l = sm(l, limb(x, ly, lz, L), 0.17);
  const m = Math.min(a, s, l); if (m > 0.4) return m - 0.2; // far away: skip the expensive detail
  if (a < 0.4) a += 0.10 - 0.25 * grain(x, y, z, 2.7, dT) - 0.05 * grain(x, y, z, 8, dT) - 0.012 * grain(x, y, z, 24, dT);
  if (s < 0.4) s += 0.10 - 0.22 * grain(x + 4, y, z, 3.1, dS) - 0.055 * grain(x, y, z, 9, dS) - 0.014 * grain(x, y, z, 26, dS);
  if (l < 0.4) l += 0.09 - 0.21 * grain(x + 8, y, z, 3.1, dL) - 0.05 * grain(x, y, z, 9, dL) - 0.013 * grain(x, y, z, 26, dL);
  tint = s < a && s < l ? 1 : l < a ? 0.4 : 0.14; return Math.min(a, s, l);
};
const g2 = (v) => Math.exp(-v * v);
const dune = (x, z) => 1.5 * ss(-2.5, -9, z) * (0.45 + 0.9 * n3(x * 0.22, z * 0.22, 1)) + 0.95 * Math.exp(-(((x - 4.7) * 0.42) ** 2) - ((z + 3.6) * 0.7) ** 2) + 1.3 * Math.exp(-(((x + 6.1) * 0.4) ** 2) - ((z + 4.4) * 0.6) ** 2) + 0.07 * fb(x * 0.9, z * 0.9, 2, 4) - 1.60;
const ground = (x, z) => dune(x, z) + 0.011 * Math.sin(z * 15 + 5 * fb(x * 0.8, z * 0.8, 4, 4) + x * 2) * ss(1, -2.5, z) + 0.004 * fb(x * 9, z * 9, 3, 3);
const SUN = nrm([-0.62, 0.62, 0.5]), RIM = nrm([0.75, 0.35, -0.6]);
const shadow = (x, y, z, d, k0, kh, max) => { let k = k0, s = 1; for (let i = 0; i < 60; i += 1) { const w = wood(x + d[0] * k, y + d[1] * k, z + d[2] * k); s = Math.min(s, kh * w / k); if (s < 0.01) return 0; k += cl(w * 0.8, 0.025, 0.4); if (k > max) break; } return ss(0, 1, s); };
function shade(ux, uy, L, woodOnly, out) {
  const pick = (a, b) => mix3(a, b, L); const ro = [0, 0.35, 13], rd = nrm([ux * 0.2778, uy * 0.2778 + 0.012, -1]);
  const key = pick([0.42, 0.36, 0.34], [2.5, 1.42, 0.78]), sky = pick([0.030, 0.027, 0.030], [0.34, 0.185, 0.105]), bk = pick([0.50, 0.42, 0.40], [1.7, 0.88, 0.42]);
  const y0 = rd[1] * 13 + 0.35; const bg = mix3(pick([0.040, 0.033, 0.031], [0.315, 0.142, 0.062]), pick([0.010, 0.009, 0.010], [0.150, 0.064, 0.027]), ss(-1.2, 3.6, y0)); const hb = g2((ux - 0.15) * 0.95) * g2((y0 + 0.2) * 0.42), hc = pick([0.034, 0.028, 0.027], [0.20, 0.092, 0.038]); for (let c = 0; c < 3; c += 1) bg[c] += hc[c] * hb;
  let col = bg, al = 0;
  if (!woodOnly) {
    al = 1; let g = 6, hit = false; for (let i = 0; i < 260; i += 1) { const h = ro[1] + rd[1] * g - dune(rd[0] * g, ro[2] + rd[2] * g); if (h < 0.003) { hit = true; break; } g += Math.max(h * 0.5, 0.008); if (g > 42) break; }
    if (hit) {
      const x = rd[0] * g, z = ro[2] + rd[2] * g, y = ground(x, z), e = 0.02; const n = nrm([y - ground(x + e, z), e, y - ground(x, z + e)]);
      const sh = shadow(x, y + 0.02, z, SUN, 0.06, 7, 7); let con = 1; for (let i = 1; i < 6; i += 1) { const h = 0.12 * i; con -= (h - Math.min(wood(x, y + h, z), h)) / h * 0.2; } con = cl(con);
      const gr = 0.84 + 0.24 * fb(x * 3, z * 9, 1) + 0.12 * (P[(Math.floor(x * 90) * 71 + Math.floor(z * 60) * 1327) & 65535] - 0.5); const gk = mx(0.20, 0.50, L), alb = [0.60 * gr * gk, 0.35 * gr * gk, 0.215 * gr * gk]; const d = Math.max(dot(n, SUN), 0) * sh, r = 0.22 * Math.max(dot(n, RIM), 0), pool = Math.exp(-(x * x * 0.42 + z * z * 0.3)), pc = pick([0.030, 0.016, 0.008], [0.22, 0.10, 0.036]); const fog = 1 - Math.exp(-Math.max(g - 12, 0) * 0.10);
      col = [0, 1, 2].map((c) => mx((alb[c] * (key[c] * d + sky[c] * (0.85 + 0.55 * n[1]) + bk[c] * r)) * mx(0.28, 1, con) + pc[c] * pool, bg[c] * 1.06, fog));
    }
    // dust rolling low over the sand, parted around the bottle
    const q = fb(ux * 1.3, uy * 1.3, 7), dst = fb(ux * 1.5 + 3 + 1.5 * q, uy * 2.4 + 1.2 * q, 1, 6); const band = ss(0.22, -0.4, uy) * ss(-0.98, -0.45, uy) * ss(0.05, 0.8, Math.abs(ux)); const amt = cl((dst ** 2.1) * 2.3 * band); const dc = pick([0.062, 0.052, 0.047], [0.62, 0.325, 0.155]); col = [0, 1, 2].map((c) => mx(col[c], dc[c] * (0.65 + 0.7 * dst), amt));
  } else {
    let t = 9.5, hit = false; for (let i = 0; i < 420; i += 1) { const w = wood(rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t); if (w < 0.0035) { hit = true; break; } t += w * 0.5; if (t > 16.5) break; }
    if (hit) {
      const p = [rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t]; const f = (x, y, z) => wood(p[0] + x, p[1] + y, p[2] + z); f(0, 0, 0); const m = tint, e = 0.004; const n = nrm([f(e, 0, 0) - f(-e, 0, 0), f(0, e, 0) - f(0, -e, 0), f(0, 0, e) - f(0, 0, -e)]);
      const o = p.map((v, c) => v + n[c] * 0.015); const sh = shadow(o[0], o[1], o[2], SUN, 0.03, 9, 5); let A = 1; for (let i = 1; i < 6; i += 1) { const h = 0.07 * i; A -= (h - Math.min(wood(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h), h)) / h * 0.22; } A = cl(A);
      const dir = m === 1 ? dS : m > 0.3 ? dL : dT; const fine = grain(p[0], p[1], p[2], 20, dir), big = fb(p[0] * 2.5, p[1] * 1.2, p[2] * 2.5, 4); const base = mix3([0.026, 0.015, 0.011], [0.185, 0.062, 0.028], cl(m * 0.8 + (big - 0.45) * 0.6)); const k = (0.30 + 1.0 * fine ** 2) * (0.7 + 0.7 * big); const dust = 0.28 * ss(0.35, 0.95, n[1]) * ss(0.45, 0.65, big);
      const alb = mix3(base.map((v) => v * k), [0.26, 0.145, 0.08], dust); const hv = nrm([SUN[0] - rd[0], SUN[1] - rd[1], SUN[2] - rd[2]]); const sp = (Math.max(dot(n, hv), 0) ** 24) * 0.09 * fine; const d = Math.max(dot(n, SUN), 0) * sh, r = Math.max(dot(n, RIM), 0) ** 1.5 * A, bn = Math.max(-n[1], 0) * A, edge = (1 - Math.max(-dot(n, rd), 0)) ** 4 * A; const bc = pick([0.02, 0.017, 0.016], [0.44, 0.21, 0.09]); const foot = 1 - ss(-1.72, -1.34, p[1]), fc = pick([0.016, 0.012, 0.010], [0.24, 0.115, 0.052]); const fog = (1 - Math.exp(-Math.max(t - 13, 0) * 0.12));
      col = [0, 1, 2].map((c) => mx(mx(alb[c] * (key[c] * 1.25 * d + sky[c] * (1.1 + 0.7 * n[1]) * A * 1.3 + bk[c] * 1.2 * r + bc[c] * bn) + key[c] * sp * sh + bk[c] * 0.07 * edge, fc[c] * 0.8, foot * 0.72), bg[c], fog)); al = ss(-1.74, -1.55, p[1]);
    }
  }
  const E = mx(1.35, 0.90, L); for (let c = 0; c < 3; c += 1) { const x = col[c] * E; out[c] += cl((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)) ** (1 / 2.2) * al; } out[3] += al;
}
if (!isMainThread) {
  const { W, Hh, S, buf, row, L, woodOnly } = workerData; const px = new Uint8ClampedArray(buf), next = new Int32Array(row); const n = Math.round(Math.sqrt(S));
  for (let y = Atomics.add(next, 0, 1); y < Hh; y = Atomics.add(next, 0, 1)) for (let x = 0; x < W; x += 1) { const o = [0, 0, 0, 0]; for (let s = 0; s < n * n; s += 1) shade(((x + ((s % n) + 0.5) / n) * 2 - W) / Hh, -(((y + (Math.floor(s / n) + 0.5) / n) * 2 - Hh) / Hh), L, woodOnly, o); const a = o[3] || 1, i = (y * W + x) * 4; const dn = (H(x, y, 3) - 0.5) * 1.2; for (let c = 0; c < 3; c += 1) px[i + c] = o[c] / a * 255 + dn; px[i + 3] = o[3] / (n * n) * 255; }
  parentPort.close();
} else (async () => {
  const [out, w, s] = [process.argv[2], +process.argv[3], +process.argv[4]]; const Hh = Math.round(w / 2.1); fs.mkdirSync(out, { recursive: true });
  for (const [name, L, woodOnly] of [['amber', 1, false], ['amber-wood', 1, true], ['dusk', 0, false], ['dusk-wood', 0, true]]) { const t = Date.now(); const buf = new SharedArrayBuffer(w * Hh * 4), row = new SharedArrayBuffer(4); await Promise.all(Array.from({ length: 7 }, () => new Promise((r, j) => new Worker(__filename, { workerData: { W: w, Hh, S: s, buf, row, L, woodOnly } }).on('exit', r).on('error', j)))); fs.writeFileSync(path.join(out, `${name}-${w}x${Hh}.rgba`), Buffer.from(buf)); console.log(name, Date.now() - t, 'ms'); }
})();
