// Scroll film for the perfume page. Three layers share one coordinate system:
//   set     – the oud wood and amber dunes (pictures, the wood on its own layer for parallax)
//   bottle  – 96 ray-traced frames scrubbed by the scroll: cap lifts, a full turn, dusk, amber light, back to black
//   effects – live smoke, gold dust, liquid gold (perfumeFx.js); without WebGL the film simply plays without them
// The pictures are rendered offline by scripts/perfume/*.
import { useEffect, useRef } from 'react';
import { reduced } from './demoKit';
import { createFx } from './perfumeFx';

const DIR = '/images/demo/perfume';
const FRAMES = 96;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// scroll position → film frame
const TRACK = [[0, 0], [0.02, 0], [0.16, 15], [0.4, 70], [0.6, 77], [0.665, 85], [0.79, 86], [0.87, 95], [1, 95]];
const frameAt = (p) => {
  let i = 1; while (i < TRACK.length - 1 && p > TRACK[i][0]) i += 1;
  const [a, x] = TRACK[i - 1]; const [b, y] = TRACK[i];
  return x + (y - x) * Math.min(1, Math.max(0, (p - a) / (b - a)));
};
// same curves as scripts/perfume/bottle.js: the effects need to know where the bottle and cap are
const yawAt = (f) => -0.12 + 0.32 * ss(0, 14, f) + (Math.PI * 2 - 0.5) * (0.35 * ss(12, 70, f) + 0.65 * Math.min(1, Math.max(0, (f - 13) / 54))) + 0.18 * ss(68, 80, f) + 0.12 * ss(86, 95, f);
const liftAt = (f) => 0.72 * ss(2, 15, f) * (1 - ss(24, 42, f));

// Keeps every compressed frame but only a few decoded ones, so memory stays small.
function filmStrip(dir, onFrame) {
  const blobs = new Array(FRAMES); const ready = new Map(); const busy = new Set(); const ctl = new AbortController();
  let dead = false; let at = 0;
  const order = [0];
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) if (!order.includes(i)) order.push(i);
  const decode = async (i) => {
    if (dead || busy.has(i) || ready.has(i) || !blobs[i]) return;
    busy.add(i);
    try {
      const b = await createImageBitmap(blobs[i]);
      if (dead) { b.close(); return; }
      ready.set(i, b);
      if (ready.size > 26) {
        let far = -1; let d = -1;
        ready.forEach((_, k) => { if (Math.abs(k - at) > d) { d = Math.abs(k - at); far = k; } });
        ready.get(far).close(); ready.delete(far);
      }
      onFrame();
    } catch { /* broken frame: its neighbour stays on screen */ } finally { busy.delete(i); }
  };
  const worker = async () => {
    while (order.length && !dead) {
      const i = order.shift();
      try {
        const r = await fetch(`${dir}/f${String(i).padStart(2, '0')}.webp`, { signal: ctl.signal });
        if (r.ok) { blobs[i] = await r.blob(); if (Math.abs(i - at) < 12) decode(i); }
      } catch { /* offline, or the visitor left the page */ }
    }
  };
  for (let i = 0; i < 5; i += 1) worker();
  return {
    seek(i, dir2) { at = i; for (const d of [0, 1, 2, 3, 4, 5, 6, 7, -1, -2, -3]) { const k = i + d * dir2; if (k >= 0 && k < FRAMES) decode(k); } },
    best(i) { for (let d = 0; d < FRAMES; d += 1) { if (ready.has(i - d)) return [i - d, ready.get(i - d)]; if (ready.has(i + d)) return [i + d, ready.get(i + d)]; } return null; },
    destroy() { dead = true; ctl.abort(); ready.forEach((b) => b.close()); ready.clear(); },
  };
}

export default function PerfumeFilm({ progressRef }) {
  const root = useRef(null);

  useEffect(() => {
    const el = root.current; const $ = (s) => el.querySelector(s);
    const bottle = $('.pfv-bottle'); const main = $('.pfv-film'); const mirror = $('.pfv-mirror');
    const dusk = $('.pfv-dusk'); const amber = $('.pfv-amber'); const halo = $('.pfv-halo'); const fxc = $('.pfv-fx');
    const woods = el.querySelectorAll('.pfv-wood');
    const small = window.matchMedia('(max-width: 900px)').matches; const calm = reduced();
    let raf = 0; let shown = -1; let cur = progressRef.current; let last = 0; let visible = true; let view = null;
    let mx = 0; let sx = 0; let dirn = 1; let was = 0; let fx = null; let poll = 0;

    const size = () => {
      const W = el.clientWidth; const H = el.clientHeight; const phone = W <= 900;
      const ph = phone ? Math.min(H * 0.67, W * 1.5) : Math.max(H, W / 2.1);
      const top = phone ? H * 0.07 : H * 0.045 - (ph - H) * 0.5;
      const U = ph / 7.2; const oy = top + ph / 2 + 0.506 * U; // pixels per world unit, height of the world origin
      el.style.setProperty('--ph', `${ph}px`); el.style.setProperty('--top', `${top}px`);
      Object.assign(bottle.style, { left: `${W / 2 - 1.3 * U}px`, top: `${oy - 3.9 * U}px`, width: `${2.6 * U}px`, height: `${5.65 * U}px` });
      const dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.25) * Math.min(1, Math.sqrt(1500000 / (W * H)));
      fxc.width = Math.round(W * dpr); fxc.height = Math.round(H * dpr);
      view = { cx: 0, cy: 1 - (2 * oy) / H, sx: (2 * U) / W, sy: (2 * U) / H, px: U * dpr };
    };

    const g1 = main.getContext('2d'); const g2 = mirror.getContext('2d');
    const draw = (strip, f) => {
      const hit = strip.best(f); if (!hit || hit[0] === shown) return;
      const [k, b] = hit; shown = k;
      if (main.width !== b.width) { main.width = b.width; main.height = b.height; mirror.width = b.width; mirror.height = b.height; }
      for (const g of [g1, g2]) { g.clearRect(0, 0, b.width, b.height); g.drawImage(b, 0, 0); }
      el.classList.add('is-live');
    };

    const frame = (now) => {
      raf = 0; if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      const target = progressRef.current; const gap = target - cur;
      cur = calm || Math.abs(gap) < 0.0002 ? target : cur + gap * (1 - Math.exp(-dt * 9));
      sx += (mx - sx) * Math.min(1, dt * 4);
      const p = cur; const f = frameAt(p); const i = Math.round(f);
      if (f !== was) dirn = f > was ? 1 : -1; was = f;
      strip.seek(i, dirn); draw(strip, i);

      const set = ss(0.385, 0.45, p) * (1 - ss(0.795, 0.865, p)); const lit = ss(0.6, 0.665, p);
      dusk.style.opacity = set; amber.style.opacity = set * lit; mirror.style.opacity = 0.34 * (1 - set);
      halo.style.opacity = (0.25 + 0.75 * ss(0.15, 0.24, p) * (1 - ss(0.34, 0.42, p))) * (1 - set);
      const push = ss(0.385, 0.8, p);
      for (const w of woods) w.style.transform = `translate3d(${sx * -10}px,0,0) scale(${1 + 0.035 * push})`;

      if (fx && fx.ready()) {
        const yaw = yawAt(f); const open = ss(0.05, 0.11, p) * (1 - ss(0.27, 0.35, p)); const incense = set * ss(0.42, 0.47, p); const nozzle = open > 0;
        fx.draw({ ...view, t: calm ? 3 : now / 1000, half: Math.abs(Math.cos(yaw)) + Math.abs(Math.sin(yaw)) * 0.5, lift: liftAt(f) }, {
          smoke: nozzle ? open * 0.95 : incense * 0.72, srcX: nozzle ? 0.04 : 0.5, srcY: nozzle ? 2.36 : 1.45,
          smokeCol: nozzle ? [0.86, 0.84, 0.82] : [0.86 + 0.14 * lit, 0.84 + 0.06 * lit, 0.82],
          dust: ss(0.15, 0.2, p) * (1 - ss(0.37, 0.43, p)), open: ss(0.15, 0.33, p), spin: p * 16,
          rib: p > 0.712 && p < 0.9 ? 1 : 0, go: Math.min(1, Math.max(0, (p - 0.712) / 0.185)),
          bead: ss(0.79, 0.83, p), beadGo: ss(0.79, 0.93, p),
        });
      }
      if ((!calm && fx && p > 0.045) || Math.abs(progressRef.current - cur) > 0.0002 || Math.abs(mx - sx) > 0.002) kick();
    };
    function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }
    const strip = filmStrip(`${DIR}/${small ? 's' : 'l'}`, kick);

    const onMove = (e) => { if (e.pointerType === 'mouse' && !calm) { mx = (e.clientX / window.innerWidth) * 2 - 1; kick(); } };
    const onResize = () => { size(); kick(); };
    const onLost = (e) => { e.preventDefault(); fx = null; fxc.style.display = 'none'; };
    size(); kick();
    window.addEventListener('scroll', kick, { passive: true }); const ro = new ResizeObserver(onResize); ro.observe(el);
    window.addEventListener('pointermove', onMove, { passive: true }); document.addEventListener('visibilitychange', kick);
    fxc.addEventListener('webglcontextlost', onLost);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { rootMargin: '10%' });
    io.observe(el);
    // the effects start after the first picture is up, so they never delay it
    const boot = setTimeout(() => {
      try { fx = createFx(fxc, { light: small || (navigator.hardwareConcurrency || 8) < 6 }); } catch { fx = null; }
      poll = setInterval(() => { if (!fx || fx.ready()) { clearInterval(poll); kick(); } }, 120);
    }, 350);
    return () => {
      visible = false; cancelAnimationFrame(raf); clearTimeout(boot); clearInterval(poll); io.disconnect(); ro.disconnect(); strip.destroy();
      fxc.removeEventListener('webglcontextlost', onLost); window.removeEventListener('scroll', kick);
      window.removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', kick);
    };
  }, [progressRef]);

  return (
    <div className="pfv" ref={root} aria-hidden="true">
      <div className="pfv-halo" />
      <div className="pfv-set pfv-dusk"><div className="pfv-in"><img src={`${DIR}/dusk.webp`} alt="" /><img className="pfv-wood" src={`${DIR}/dusk-wood.webp`} alt="" /></div></div>
      <div className="pfv-set pfv-amber"><div className="pfv-in"><img src={`${DIR}/amber.webp`} alt="" /><img className="pfv-wood" src={`${DIR}/amber-wood.webp`} alt="" /></div></div>
      <div className="pfv-bottle">
        <canvas className="pfv-mirror" width="10" height="10" />
        <img className="pfv-poster" src={`${DIR}/s/f00.webp`} alt="" />
        <canvas className="pfv-film" width="10" height="10" />
      </div>
      <canvas className="pfv-fx" />
    </div>
  );
}
