import * as THREE from 'three';
import { TINTS } from './content';
import { createShots, WORDS } from './shots';

/* Runs the scroll film on one canvas: follows the scroll smoothly, draws the big words, and keeps an eye on speed.
   What each shot looks like is in shots.js. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function createFilm(canvas, { small, still, onReady, onColour }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours are written as picked
  let dead = false; let dirty = true; let ready = false; let settled = false;
  let ratio = Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene(); const camera = new THREE.Camera();
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;

  const loader = new THREE.TextureLoader();
  const load = (url) => new Promise((ok) => loader.load(url, (t) => {
    if (dead) { t.dispose(); return ok(null); }
    t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; renderer.initTexture(t); dirty = true; return ok(t);
  }, undefined, () => ok(null)));
  const shots = createShots({ small, still, load, blank }); scene.add(shots.mesh);
  shots.first.then(() => { if (!dead) { ready = true; onReady?.(); } }); shots.rest.then(() => { settled = true; dirty = true; });

  // ── big words ──
  let drawn = [];
  const letters = (text) => {
    const c = document.createElement('canvas'); const g = c.getContext('2d'); const f = `900 ultra-expanded ${small ? 260 : 420}px "Anybody", "Arial Black", sans-serif`; g.font = f;
    const b = g.measureText(text); const l = Math.ceil(b.actualBoundingBoxLeft) + 6; const asc = Math.ceil(b.actualBoundingBoxAscent) + 6;
    c.width = l + Math.ceil(b.actualBoundingBoxRight) + 6; c.height = asc + Math.ceil(b.actualBoundingBoxDescent) + 6;
    g.font = f; g.fillStyle = '#fff'; g.fillText(text, l, asc); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return [t, c.width / c.height];
  };
  const drawWords = () => { drawn.forEach((t) => t.dispose()); drawn = []; WORDS.forEach((w, i) => { if (!w) return; const [t, r] = letters(w); drawn.push(t); shots.setWord(i, t, r); }); dirty = true; };
  // The wide letters come from the web and can be late: show a stand-in after a second, swap when they land.
  const standIn = setTimeout(() => { if (!dead) drawWords(); }, 1000);
  (async () => {
    for (let i = 0; i < 200 && !dead; i++) {
      const got = await document.fonts.load('900 ultra-expanded 100px "Anybody"').catch(() => []);
      if (dead) return; if (got.length) { clearTimeout(standIn); drawWords(); return; }
      await new Promise((ok) => setTimeout(ok, 150));
    }
  })();

  let vw = 1; let vh = 1;
  const resize = () => { vw = canvas.clientWidth || 1; vh = canvas.clientHeight || 1; renderer.setSize(vw, vh, false); dirty = true; };
  resize();

  // slower graphics chips get a lighter picture instead of a stuttering one
  let slow = 0; let seen = 0;
  const pace = (ms) => {
    if (!settled || ms > 250) return; slow += ms; seen += 1; if (seen < 24) return;
    if (slow / seen > 23 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.82); renderer.setPixelRatio(ratio); renderer.setSize(vw, vh, false); }
    slow = 0; seen = 0;
  };

  const line = TINTS.map((t) => t.map((h) => new THREE.Color(h))); const now = line[0].map((x) => x.clone()); let css = '';
  let target = 0; let p = 0; let last = 0; let idle = 0; let drew = false; let moving = false; let busy = true; let odd = false;
  const draw = (t) => {
    if (drew && moving) pace(t - last); drew = false;
    const dt = Math.min(0.1, (t - last) / 1000 || 0.016); last = t;
    const move = (target - p) * (still ? 1 : 1 - Math.exp(-dt * 7)); p += move; if (Math.abs(target - p) < 1e-5) p = target;
    moving = Math.abs(target - p) > 0.0006 || busy;
    if (still && !dirty && !move) return p;
    if (!still && !moving && !dirty) { odd = !odd; if (odd) { idle += dt; return p; } } // at rest the water and the mist need only half the frames
    const da = dt + idle; idle = 0; dirty = false; drew = true;
    const s = shots.draw(p, ready ? da : 0, vw / vh, move); busy = s.busy;
    now.forEach((x, i) => x.lerp(line[s.shot][i], still ? 1 : 1 - Math.exp(-da * 4))); const next = now.map((x) => `#${x.getHexString()}`).join('|'); if (next !== css) { css = next; onColour?.(...css.split('|')); }
    renderer.render(scene, camera); return p;
  };

  return {
    set: (v) => { target = clamp(v); }, draw, resize,
    dispose: () => { dead = true; clearTimeout(standIn); drawn.forEach((t) => t.dispose()); blank.dispose(); shots.dispose(); renderer.dispose(); },
  };
}
