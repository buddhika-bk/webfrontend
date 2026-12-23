import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* A stand-in T2 built from simple shapes at the real outside size (4,785 x 2,006 x 1,875 mm).
   Origin = middle of the rear axle on the ground, nose towards +z. */
export const WB = 2.8; export const REAR = 1.055; export const FRONT = 3.73; export const HALF = 1.003; const WR = 0.385;

const clean = (g) => { const n = g.index ? g.toNonIndexed() : g; Object.keys(n.attributes).forEach((k) => { if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); }); return n; };
const box = (w, h, d, x, y, z, r = 0.04, rx = 0) => { const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)); if (rx) g.rotateX(rx); g.translate(x, y, z); return clean(g); };
// a block whose top face may be shorter and narrower than its bottom face
const taper = (y0, w0, a0, b0, y1, w1, a1, b1, x0 = 0, x1 = 0) => {
  const p = [[x0 - w0, y0, a0], [x0 + w0, y0, a0], [x0 + w0, y0, b0], [x0 - w0, y0, b0], [x1 - w1, y1, a1], [x1 + w1, y1, a1], [x1 + w1, y1, b1], [x1 - w1, y1, b1]];
  const f = [[0, 1, 2, 3], [7, 6, 5, 4], [4, 5, 1, 0], [6, 7, 3, 2], [5, 6, 2, 1], [7, 4, 0, 3]]; const v = [];
  f.forEach(([a, b, c, d]) => [a, b, c, a, c, d].forEach((i) => v.push(...p[i])));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
};
const side = (shape, width, bevel) => { // side profile (z along, y up) pushed out across the car
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 });
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return clean(g);
};
const arch = (s, z, r) => { s.lineTo(z + r, 0.4); s.absarc(z, WR, r, 0.04, Math.PI - 0.04, false); };

function parts() {
  const paint = []; const black = []; const glass = []; const silver = []; const lamp = []; const tail = []; const yellow = [];
  // lower body with wheel openings, bonnet and squared shoulders
  const b = new THREE.Shape(); b.moveTo(-0.72, 0.46); b.lineTo(-0.76, 1.12); b.lineTo(1.98, 1.13); b.lineTo(3.42, 1.07); b.lineTo(3.5, 0.98); b.lineTo(3.5, 0.5); arch(b, WB, 0.49); arch(b, 0, 0.49); b.lineTo(-0.72, 0.46);
  paint.push(side(b, 1.88, 0.05));
  const lid = new THREE.Shape(); lid.moveTo(2.02, 1.1); lid.lineTo(2.02, 1.175); lid.lineTo(3.3, 1.125); lid.lineTo(3.4, 1.05); lid.lineTo(2.02, 1.1); paint.push(side(lid, 1.3, 0.02));
  // cabin: dark glass, then painted pillars and roof over it
  glass.push(taper(1.1, 0.88, -0.74, 2.06, 1.74, 0.79, -0.64, 1.68));
  [[1.93, 2.09, 1.58, 1.72], [0.93, 1.05, 0.88, 0.99], [-0.22, -0.06, -0.2, -0.05], [-0.78, -0.52, -0.64, -0.42]].forEach(([a, c, d, e], i) => [-1, 1].forEach((s) => (i === 1 || i === 2 ? black : paint).push(taper(1.1, 0.035, a, c, 1.75, 0.035, d, e, s * 0.865, s * 0.755))));
  paint.push(box(1.64, 0.09, 2.42, 0, 1.775, 0.5, 0.04)); black.push(box(1.1, 0.012, 1.15, 0, 1.822, 0.72, 0.005));
  [-1, 1].forEach((s) => { silver.push(box(0.06, 0.05, 2.0, s * 0.7, 1.86, 0.42, 0.02)); [0.95, 0.42, -0.1].forEach((z) => yellow.push(box(0.066, 0.03, 0.26, s * 0.703, 1.862, z, 0.01))); });
  // flares, sills, bumpers
  [0, WB].forEach((z) => { const s = new THREE.Shape(); s.absarc(z, WR, 0.6, -0.02, Math.PI + 0.02, false); s.absarc(z, WR, 0.47, Math.PI + 0.02, -0.02, true); black.push(side(s, 2.0, 0.025)); });
  black.push(box(1.98, 0.13, 1.72, 0, 0.42, 1.4, 0.04), box(1.92, 0.36, 0.46, 0, 0.6, 3.47, 0.07), box(1.92, 0.34, 0.34, 0, 0.6, -0.76, 0.06), box(1.6, 0.16, 4.0, 0, 0.36, 1.4, 0.03));
  silver.push(box(1.0, 0.14, 0.08, 0, 0.5, 3.69, 0.03)); [-0.42, 0.42].forEach((x) => yellow.push(box(0.12, 0.055, 0.08, x, 0.57, 3.71, 0.02)));
  // face
  black.push(box(1.74, 0.27, 0.07, 0, 0.93, 3.53, 0.03)); [-1, 1].forEach((s) => { lamp.push(box(0.3, 0.035, 0.03, s * 0.66, 1.02, 3.57, 0.01), box(0.3, 0.035, 0.03, s * 0.66, 0.86, 3.57, 0.01), box(0.17, 0.045, 0.03, s * 0.66, 0.94, 3.575, 0.01), box(0.05, 0.16, 0.03, s * 0.86, 0.66, 3.7, 0.01)); });
  // back door, hard case, lamps
  paint.push(box(0.76, 0.76, 0.24, 0.05, 1.02, -0.93, 0.12)); black.push(box(0.4, 0.56, 0.03, 0.05, 1.04, -1.045, 0.02));
  [-1, 1].forEach((s) => { black.push(box(0.2, 0.5, 0.05, s * 0.82, 0.98, -0.78, 0.02)); tail.push(box(0.05, 0.32, 0.03, s * 0.82, 0.99, -0.815, 0.01), box(0.1, 0.03, 0.03, s * 0.82, 1.19, -0.815, 0.01), box(0.1, 0.03, 0.03, s * 0.82, 0.79, -0.815, 0.01)); });
  tail.push(box(0.8, 0.03, 0.03, 0, 1.76, -0.72, 0.01));
  // mirrors and door handles
  [-1, 1].forEach((s) => { paint.push(box(0.2, 0.15, 0.11, s * 1.0, 1.2, 1.82, 0.04)); [0.72, -0.28].forEach((z) => black.push(box(0.03, 0.035, 0.2, s * 0.945, 1.0, z + 0.02, 0.012))); });
  return { paint, black, glass, silver, lamp, tail, yellow };
}
const wheel = () => {
  const tyre = clean(new THREE.CylinderGeometry(WR, WR, 0.25, 36)); const lip = clean(new THREE.TorusGeometry(WR - 0.04, 0.04, 8, 36)); lip.rotateX(Math.PI / 2); lip.translate(0, 0.1, 0);
  const rubber = mergeGeometries([tyre, lip]); rubber.rotateZ(-Math.PI / 2);
  const m = [clean(new THREE.TorusGeometry(0.265, 0.022, 8, 30))]; for (let i = 0; i < 6; i++) { const s = box(0.055, 0.26, 0.04, 0, 0.135, 0, 0.012); s.rotateZ((i / 6) * Math.PI * 2); m.push(s); }
  const rim = mergeGeometries(m); rim.rotateY(Math.PI / 2); rim.translate(0.13, 0, 0);
  const cap = clean(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16)); cap.rotateZ(Math.PI / 2); cap.translate(0.145, 0, 0);
  return { rubber, rim, cap };
};

export function createCars(env) {
  const p = parts(); const geo = {}; Object.keys(p).forEach((k) => { geo[k] = mergeGeometries(p[k]); }); const w = wheel();
  const std = (o) => new THREE.MeshStandardMaterial({ envMap: env, envMapIntensity: 0.9, ...o });
  const mat = { paint: std({ color: '#76828f', metalness: 0.55, roughness: 0.34 }), black: std({ color: '#14161b', roughness: 0.62 }), glass: std({ color: '#0a0d13', metalness: 0.2, roughness: 0.08, envMapIntensity: 1.3 }), silver: std({ color: '#c5ccd3', metalness: 0.7, roughness: 0.35 }), lamp: std({ color: '#ffffff', emissive: '#eaf4ff', emissiveIntensity: 1.6 }), tail: std({ color: '#7a0f16', emissive: '#ff1f2e', emissiveIntensity: 0.7 }), yellow: std({ color: '#dff01e', emissive: '#8a9600', emissiveIntensity: 0.5 }), rubber: std({ color: '#0d0e11', roughness: 0.85 }) };
  const spots = [[0.86, 0], [-0.86, 0], [0.86, WB], [-0.86, WB]];
  // one-piece copy, for traffic and for the see-through car
  const whole = (() => { const all = Object.values(geo).map((g) => g.clone()); spots.forEach(([x, z]) => [w.rubber, w.rim].forEach((g) => { const c = g.clone(); if (x < 0) c.rotateY(Math.PI); c.translate(x, WR, z); all.push(c); })); return mergeGeometries(all); })();
  const mesh = (g, m, layer, shadow = true) => { const o = new THREE.Mesh(g, m); o.layers.set(layer); o.castShadow = shadow; return o; };
  const root = new THREE.Group(); Object.keys(geo).forEach((k) => root.add(mesh(geo[k], mat[k], 1)));
  const xray = new THREE.MeshStandardMaterial({ color: '#bfe9ff', transparent: true, opacity: 0.2, depthWrite: false, emissive: '#2b7fa8', emissiveIntensity: 0.5 });
  const line = new THREE.LineSegments(new THREE.EdgesGeometry(geo.paint, 40), new THREE.LineBasicMaterial({ color: '#cdefff', transparent: true, opacity: 0.55 })); line.layers.set(2);
  root.add(mesh(whole, xray, 2, false), line);
  const wheels = spots.map(([x, z]) => {
    const turn = new THREE.Group(); const roll = new THREE.Group(); turn.position.set(x, WR, z); turn.add(roll); const f = x < 0 ? Math.PI : 0;
    [[w.rubber, mat.rubber], [w.rim, mat.silver], [w.cap, mat.yellow]].forEach(([g, m]) => { const o = new THREE.Mesh(g, m); o.rotation.y = f; o.castShadow = true; roll.add(o); }); root.add(turn); return { turn, roll, front: z > 0 };
  });
  const extra = [];
  const ghost = (color, opacity = 1) => { const m = new THREE.MeshStandardMaterial({ color, transparent: opacity < 1, opacity, roughness: 0.55, envMap: env, envMapIntensity: 0.5, emissive: color, emissiveIntensity: opacity < 1 ? 0.35 : 0.04 }); extra.push(m); const o = new THREE.Mesh(whole, m); o.castShadow = true; return o; };
  return {
    root, ghost, tail: mat.tail,
    wheels: (steer, dist) => wheels.forEach((q) => { q.roll.rotation.x = dist / WR; if (q.front) q.turn.rotation.y = steer; }),
    dispose: () => { [...Object.values(geo), ...Object.values(w), whole, line.geometry].forEach((g) => g.dispose()); [...Object.values(mat), xray, line.material, ...extra].forEach((m) => m.dispose()); },
  };
}
