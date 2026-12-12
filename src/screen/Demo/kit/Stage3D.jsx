// Real-time three.js stages for the demo sites.
//   variant 'orbs'   — floating iridescent glass shapes (shop hero)
//   variant 'phone'  — iPhone 18 Pro: drag to spin; colour and pose ('duo' | 'back' | 'front' | 'side' | 'camera') follow props
//   variant 'petals' — drifting rose-gold petals around a glowing ring (salon hero)
// three.js loads lazily, rendering pauses off-screen / in hidden tabs, reduced-motion gets a still frame.
import { useEffect, useRef } from 'react';
import { reduced } from './demoKit';

// Logo outline (react-icons / Font Awesome brands, 384 × 512)
const LOGO = 'M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z';

export default function Stage3D({ variant = 'orbs', color = '#7c5cff', accent = '#22d3ee', pose = 'duo', fallback = '', className = '', interactive = true }) {
  const host = useRef(null);
  const api = useRef({});

  // live prop updates without rebuilding the scene
  useEffect(() => { api.current.setColor?.(color); }, [color]);
  useEffect(() => { api.current.setPose?.(pose); }, [pose]);

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;
    let dead = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
      const { RoundedBoxGeometry } = await import('three/examples/jsm/geometries/RoundedBoxGeometry.js');
      const { toCreasedNormals } = await import('three/examples/jsm/utils/BufferGeometryUtils.js');
      if (dead) return;

      let renderer;
      const flat = () => { el.dataset.ready = 'flat'; }; // no WebGL: show the picture instead
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { flat(); return; }
      renderer.domElement.addEventListener('webglcontextlost', flat);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(0, 0, 9);

      const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 6); scene.add(key);
      const rim = new THREE.PointLight(new THREE.Color(accent), 30, 30); rim.position.set(-5, 2, -3); scene.add(rim);
      const fill = new THREE.PointLight(new THREE.Color(color), 25, 30); fill.position.set(5, -3, 4); scene.add(fill);
      scene.add(new THREE.AmbientLight(0xffffff, 0.35));

      const root = new THREE.Group(); scene.add(root);
      const disposables = [];
      const track = (o) => { disposables.push(o); return o; };
      let update = () => {};

      /* ── ORBS ─────────────────────────────────────────────── */
      if (variant === 'orbs') {
        const shapes = [
          [new THREE.TorusKnotGeometry(0.75, 0.26, 220, 32), [2.9, 1.1, -1.5], 1],
          [new THREE.IcosahedronGeometry(0.9, 0), [-3.8, 2.3, -3.5], 0.9],
          [new THREE.TorusGeometry(0.75, 0.28, 48, 120), [3.5, -1.9, -0.5], 1],
          [new THREE.SphereGeometry(0.62, 64, 64), [0.6, -2.6, -2.5], 1],
          [new THREE.OctahedronGeometry(0.55, 0), [-1.4, 2.8, -4], 1],
          [new THREE.CapsuleGeometry(0.32, 0.9, 12, 32), [5, 0.4, -3], 1],
        ];
        const mats = [
          new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, metalness: 0.1, transmission: 1, thickness: 1.4, ior: 1.45, iridescence: 1, iridescenceIOR: 1.3, clearcoat: 1 }),
          new THREE.MeshPhysicalMaterial({ color: accent, roughness: 0.15, metalness: 0.65, iridescence: 0.8, clearcoat: 1 }),
          new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, transmission: 1, thickness: 2, ior: 1.6, iridescence: 1 }),
        ];
        mats.forEach(track);
        const meshes = shapes.map(([g, p, s], i) => {
          track(g);
          const m = new THREE.Mesh(g, mats[i % mats.length]);
          m.position.set(...p); m.scale.setScalar(s);
          m.userData = { base: new THREE.Vector3(...p), sp: 0.4 + Math.random() * 0.5, ph: Math.random() * 6 };
          root.add(m); return m;
        });
        api.current.setColor = (c) => { mats[0].color.set(c); };
        update = (t) => meshes.forEach((m) => {
          const u = m.userData;
          m.position.y = u.base.y + Math.sin(t * u.sp + u.ph) * 0.28;
          m.rotation.x = t * u.sp * 0.5; m.rotation.y = t * u.sp * 0.7;
        });
      }

      /* ── PHONE — iPhone 18 Pro, modelled from its published size (71.9 × 150.0 × 8.75 mm; 1 unit = 44.4 mm) ── */
      if (variant === 'phone') {
        const W = 1.62; const H = 3.38; const D = 0.197; const R = 0.272;
        // dark product studio: long strip lights draw clean highlights along the metal
        const studio = new THREE.Scene(); studio.background = new THREE.Color('#1d1d20');
        const lamp = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
        lamp(1.4, 9, -7, 1, 1.5, '#ffffff', 5); lamp(1.2, 9, 7, 0, 1.5, '#ffffff', 5); lamp(8, 2, 0, 8, 1, '#ffffff', 3.5); lamp(12, 7, 0, 5, 9, '#ffffff', 1.5); lamp(12, 6, 0, -5, 9, '#ffffff', 1); lamp(3, 8, 5, 1, -6, '#ffffff', 2.5); lamp(3, 8, -5, 1, -6, '#ffffff', 2.5);
        scene.environment.dispose(); scene.environment = pmrem.fromScene(studio, 0.03).texture;
        studio.children.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
        key.intensity = 0.9; scene.remove(rim, fill);

        const rr = (w, h, r, x = 0, y = 0) => { // rounded rectangle with the softer "continuous" corner
          const s = new THREE.Shape(); const a = w / 2; const b = h / 2; const k = r * 1.28; const q = k * 0.36; // curve starts earlier and bends gently
          s.moveTo(x - a + k, y - b); s.lineTo(x + a - k, y - b); s.bezierCurveTo(x + a - q, y - b, x + a, y - b + q, x + a, y - b + k);
          s.lineTo(x + a, y + b - k); s.bezierCurveTo(x + a, y + b - q, x + a - q, y + b, x + a - k, y + b);
          s.lineTo(x - a + k, y + b); s.bezierCurveTo(x - a + q, y + b, x - a, y + b - q, x - a, y + b - k);
          s.lineTo(x - a, y - b + k); s.bezierCurveTo(x - a, y - b + q, x - a + q, y - b, x - a + k, y - b); return s;
        };
        const slab = (w, h, r, d, bev) => { // extruded plate with a rounded edge, centred on z
          const g = track(new THREE.ExtrudeGeometry(rr(w - bev * 2, h - bev * 2, r - bev), { depth: Math.max(0.001, d - bev * 2), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 8, curveSegments: 28 }));
          g.translate(0, 0, -Math.max(0.001, d - bev * 2) / 2); return toCreasedNormals(g, 0.6); // smooth corners, crisp face edges
        };
        const tone = (c, k) => new THREE.Color(c).multiplyScalar(k);
        const alu = track(new THREE.MeshStandardMaterial({ color, metalness: 0.62, roughness: 0.46, envMapIntensity: 1.1 }));
        const ceramic = track(new THREE.MeshStandardMaterial({ color: tone(color, 0.96), metalness: 0.55, roughness: 0.5, envMapIntensity: 1.05 }));
        const line = track(new THREE.MeshStandardMaterial({ color: tone(color, 0.62), metalness: 0.4, roughness: 0.7 })); // antenna bands, seams
        const black = track(new THREE.MeshPhysicalMaterial({ color: '#030305', roughness: 0.06, metalness: 0.1, envMapIntensity: 0.22 }));
        const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); root.add(m); return m; };

        add(slab(W, H, R, D, 0.055), alu); // aluminium unibody
        const rim2 = track(new THREE.MeshBasicMaterial({ color: '#040405' }));
        add(slab(W - 0.05, H - 0.05, R - 0.025, 0.02, 0.008), [black, rim2], 0, 0, D / 2 - 0.007); // front glass

        // screen — painted on a canvas, so no image files are needed
        const cv = document.createElement('canvas'); cv.width = 804; cv.height = 1748;
        const tex = track(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        // wallpaper: overlapping frosted panels with glowing edges, tinted by the finish
        const paint = (c) => {
          const g = cv.getContext('2d'); const w = cv.width; const h = cv.height; const hsl = {}; new THREE.Color(c).getHSL(hsl, THREE.SRGBColorSpace);
          const hue = hsl.h * 360; const sat = Math.min(0.4, hsl.s * 1.1) * 100; const col = (l, a = 1) => `hsla(${hue}, ${sat}%, ${l}%, ${a})`;
          g.globalCompositeOperation = 'source-over'; g.fillStyle = col(21); g.fillRect(0, 0, w, h);
          const X = (v) => v * w; const Y = (v) => v * h;
          // each panel: [path, gradient from, to, dark, light]; drawn back to front, edge glow on top
          const panel = (draw, [x0, y0], [x1, y1], lo, hi) => {
            const q = new Path2D(); draw(q); const gr = g.createLinearGradient(X(x0), Y(y0), X(x1), Y(y1)); gr.addColorStop(0, col(hi)); gr.addColorStop(0.55, col((lo + hi) / 2 - 2)); gr.addColorStop(1, col(lo)); g.fillStyle = gr; g.fill(q);
            g.save(); g.clip(q); [[70, 0.07], [38, 0.12], [16, 0.22], [7, 0.5]].forEach(([lw, a]) => { g.lineWidth = lw; g.strokeStyle = col(74, a); g.stroke(q); }); g.restore();
            g.lineWidth = 2.5; g.strokeStyle = col(86, 0.75); g.stroke(q);
          };
          const half = (f) => { // the pattern mirrors around the middle of the screen
            const y = (v) => (f ? 0.94 - v : v); const P = (q, m, a) => q[m](...a.map((v, i) => (i % 2 ? Y(y(v)) : X(v))));
            panel((q) => { P(q, 'moveTo', [-0.1, -0.1]); P(q, 'lineTo', [1.1, -0.1]); P(q, 'lineTo', [1.1, 0.165]); P(q, 'lineTo', [0.52, 0.165]); P(q, 'bezierCurveTo', [0.38, 0.165, 0.3, 0.13, 0.3, 0.07]); P(q, 'lineTo', [0.3, -0.1]); q.closePath(); }, [0.2, y(0)], [1, y(0.17)], 17, 33);
            panel((q) => { P(q, 'moveTo', [-0.1, 0.165]); P(q, 'lineTo', [0.67, 0.165]); P(q, 'lineTo', [0.67, 0.315]); P(q, 'bezierCurveTo', [0.44, 0.315, 0.3, 0.25, 0.3, 0.165]); P(q, 'lineTo', [-0.1, 0.165]); q.closePath(); }, [0.5, y(0.17)], [0.1, y(0.32)], 18, 36);
            panel((q) => { P(q, 'moveTo', [0.67, 0.165]); P(q, 'lineTo', [1.1, 0.165]); P(q, 'lineTo', [1.1, 0.315]); P(q, 'lineTo', [0.67, 0.315]); q.closePath(); }, [1, y(0.17)], [0.5, y(0.32)], 16, 31);
            panel((q) => { P(q, 'moveTo', [-0.1, 0.315]); P(q, 'lineTo', [1.1, 0.315]); P(q, 'lineTo', [1.1, 0.43]); P(q, 'bezierCurveTo', [0.98, 0.43, 0.96, 0.47, 0.8, 0.47]); P(q, 'lineTo', [-0.1, 0.47]); q.closePath(); }, [0, y(0.32)], [1, y(0.47)], 15, 33);
          };
          half(false); half(true);
          const sh = g.createRadialGradient(w * 0.55, h * 0.47, w * 0.2, w * 0.5, h * 0.5, h * 0.62); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
          g.fillStyle = '#000'; g.beginPath(); g.roundRect(w / 2 - 92, 36, 184, 60, 30); g.fill(); // smaller Dynamic Island
          const lens = g.createRadialGradient(w / 2 + 60, 66, 1, w / 2 + 60, 66, 14); lens.addColorStop(0, '#27355c'); lens.addColorStop(1, '#05060a'); g.fillStyle = lens; g.beginPath(); g.arc(w / 2 + 60, 66, 12, 0, 7); g.fill();
          tex.needsUpdate = true;
        };
        paint(color);
        const sw = W - 0.125; const sh = H - 0.125; const sg = track(new THREE.ShapeGeometry(rr(sw, sh, R - 0.06), 28));
        const pos = sg.attributes.position; const uv = sg.attributes.uv; for (let i = 0; i < pos.count; i += 1) uv.setXY(i, pos.getX(i) / sw + 0.5, pos.getY(i) / sh + 0.5);
        add(sg, track(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), 0, 0, D / 2 + 0.0045);

        // back: ceramic panel and the full-width camera plateau
        const B = -D / 2; const plateauH = 0.93; const py = H / 2 - 0.028 - plateauH / 2; const cy = py + 0.06; const pz = B - 0.026;
        const gh = H - 1.0 - 0.075; const gy = -H / 2 + 0.075 + gh / 2;
        add(slab(W - 0.15, gh, 0.2, 0.012, 0.005), line, 0, gy, B + 0.0005);
        add(slab(W - 0.157, gh - 0.007, 0.197, 0.016, 0.006), ceramic, 0, gy, B - 0.001);
        add(slab(W - 0.045, plateauH, 0.262, 0.082, 0.036), alu, 0, py, pz);
        // logo, a shade lighter than the glass
        const lc = document.createElement('canvas'); lc.width = 512; lc.height = 512; const lg = lc.getContext('2d'); lg.fillStyle = '#000'; lg.fillRect(0, 0, 512, 512); lg.fillStyle = '#fff'; lg.translate(64, 0); lg.fill(new Path2D(LOGO));
        const logoMap = track(new THREE.CanvasTexture(lc)); logoMap.anisotropy = 8;
        const logo = track(new THREE.MeshStandardMaterial({ color: tone(color, 1.3), metalness: 0.5, roughness: 0.42, alphaMap: logoMap, transparent: true, envMapIntensity: 1.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
        add(track(new THREE.PlaneGeometry(0.44, 0.44)), logo, 0, -0.33, B - 0.0105).rotation.y = Math.PI;
        const back = B - 0.066; // outer face of the plateau
        // three lenses in a triangle
        const zc = (r, d, seg = 72) => { const g = track(new THREE.CylinderGeometry(r, r, d, seg)); g.rotateX(Math.PI / 2); return g; };
        const ringG = (r, t) => track(new THREE.TorusGeometry(r, t, 20, 96));
        const steel = track(new THREE.MeshStandardMaterial({ color: tone(color, 0.8), metalness: 1, roughness: 0.26 }));
        const coat = track(new THREE.MeshPhysicalMaterial({ color: '#05070f', metalness: 0.35, roughness: 0.03, clearcoat: 1, iridescence: 0.7, iridescenceIOR: 1.8, iridescenceThicknessMinimum: 260, iridescenceThicknessMaximum: 520, envMapIntensity: 0.55 }));
        const inner = track(new THREE.MeshStandardMaterial({ color: '#101115', metalness: 0.7, roughness: 0.45, envMapIntensity: 0.5 }));
        const sheen = track(new THREE.MeshPhysicalMaterial({ color: '#8fa8ff', transparent: true, opacity: 0.14, roughness: 0.02, metalness: 0.1, clearcoat: 1, envMapIntensity: 0.8, depthWrite: false }));
        const dark = track(new THREE.MeshStandardMaterial({ color: '#020203', roughness: 0.35, envMapIntensity: 0.25 }));
        const blades = [];
        // seen from behind, +x is the left-hand side
        [[0.505, 0.205, 1], [0.505, -0.205, 0], [0.108, 0, 0]].forEach(([x, y, main]) => {
          const L = new THREE.Group(); L.position.set(x, cy + y, back); root.add(L);
          const put = (g, m, z) => { const o = new THREE.Mesh(g, m); o.position.z = z; L.add(o); return o; };
          put(zc(0.187, 0.05), steel, -0.012); put(ringG(0.178, 0.0125), steel, -0.036); put(zc(0.168, 0.012), dark, -0.037);
          put(ringG(0.128, 0.004), inner, -0.044); put(ringG(0.1, 0.0035), inner, -0.044); put(zc(0.094, 0.004), coat, -0.0445); put(ringG(0.066, 0.0025), inner, -0.047); put(zc(0.034, 0.002), dark, -0.0475);
          if (main) { // six-blade variable aperture that slowly opens and closes
            for (let i = 0; i < 6; i += 1) { const b = new THREE.Mesh(track(new THREE.PlaneGeometry(0.09, 0.036)), inner); b.rotation.y = Math.PI; const a = (i / 6) * Math.PI * 2; b.userData.a = a; b.rotation.z = -a; b.position.z = -0.0478 - i * 0.0001; L.add(b); blades.push(b); }
          }
          const gl = put(track(new THREE.SphereGeometry(0.4, 48, 24, 0, Math.PI * 2, 0, 0.42)), sheen, 0.322); gl.rotation.x = -Math.PI / 2;
        });
        // flash, mic and LiDAR on the right
        const flashY = cy + 0.205; put3(zc(0.066, 0.01, 48), track(new THREE.MeshPhysicalMaterial({ color: '#fff0cf', emissive: '#ffdf9e', emissiveIntensity: 0.32, roughness: 0.25, clearcoat: 1 })), -0.565, flashY); put3(ringG(0.068, 0.006), steel, -0.565, flashY);
        put3(zc(0.012, 0.01, 20), dark, -0.565, cy); put3(zc(0.066, 0.01, 48), dark, -0.565, cy - 0.205); put3(zc(0.04, 0.0105, 40), coat, -0.565, cy - 0.205);
        function put3(g, m, x, y) { return add(g, m, x, y, back - 0.001); }

        // antenna bands, buttons, USB-C and speaker holes
        const band = (w, h, d, x, y) => add(track(new THREE.BoxGeometry(w, h, d)), line, x, y, 0);
        [[W / 2 - 0.0015, 1.02], [W / 2 - 0.0015, -1.22], [-W / 2 + 0.0015, 1.02], [-W / 2 + 0.0015, -1.22]].forEach(([x, y]) => band(0.004, 0.028, D * 0.72, x, y));
        band(0.028, 0.004, D * 0.72, 0.42, H / 2 - 0.0015); band(0.028, 0.004, D * 0.72, -0.42, -H / 2 + 0.0015);
        const btn = (h, x, y) => { const g = track(new RoundedBoxGeometry(0.03, h, 0.072, 4, 0.014)); add(g, alu, x, y, 0); };
        btn(0.19, -W / 2 - 0.004, 1.0); btn(0.33, -W / 2 - 0.004, 0.66); btn(0.33, -W / 2 - 0.004, 0.25); btn(0.52, W / 2 + 0.004, 0.52);
        add(track(new RoundedBoxGeometry(0.2, 0.01, 0.062, 4, 0.004)), black, 0, -H / 2 + 0.002); const cc = track(new RoundedBoxGeometry(0.34, 0.006, 0.07, 4, 0.003)); add(cc, alu, W / 2 + 0.001, -0.62).rotation.z = Math.PI / 2;
        const hole = track(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 16)); for (let i = 0; i < 6; i += 1) add(hole, black, 0.24 + i * 0.052, -H / 2 + 0.002); for (let i = 0; i < 4; i += 1) add(hole, black, -0.24 - i * 0.052, -H / 2 + 0.002);

        // second phone, shown face-up beside the first in the opening view
        const twin = root.clone(true); scene.add(twin);

        // soft contact shadow / colour pool under the phone
        const sc = document.createElement('canvas'); sc.width = 256; sc.height = 256; const sg2 = sc.getContext('2d'); const sr = sg2.createRadialGradient(128, 128, 0, 128, 128, 128); sr.addColorStop(0, 'rgba(255,255,255,.75)'); sr.addColorStop(1, 'rgba(255,255,255,0)'); sg2.fillStyle = sr; sg2.fillRect(0, 0, 256, 256);
        const pool = new THREE.Mesh(track(new THREE.PlaneGeometry(4.2, 1.5)), track(new THREE.MeshBasicMaterial({ map: track(new THREE.CanvasTexture(sc)), color, transparent: true, opacity: 0.5, depthWrite: false }))); pool.position.set(0, -2.15, -0.4); pool.rotation.x = -1.25; scene.add(pool);

        api.current.setColor = (c) => { alu.color.set(c); ceramic.color.copy(tone(c, 0.96)); line.color.copy(tone(c, 0.62)); steel.color.copy(tone(c, 0.8)); logo.color.copy(tone(c, 1.3)); pool.material.color.set(c); fill.color.set(c); paint(c); };

        // views: the buttons ask for an angle; dragging takes over; left alone it sways gently
        const VIEWS = { duo: [Math.PI, 0.02, 7.5, -0.3, 1], back: [Math.PI - 0.4, 0.08, 7.6, -0.3, 0], front: [-0.36, 0.05, 7.6, -0.3, 0], side: [Math.PI / 2 + 0.2, 0.04, 7.6, -0.3, 0], camera: [Math.PI - 0.42, 0.16, 3.5, 1.1, 0] };
        let want = VIEWS.duo; let pair = 0; let spin = VIEWS.duo[0] - 1.1; let tilt = 0.1; let dist = 9; let lift = 0; let free = 0; let drag = null; let vel = 0;
        api.current.setPose = (n) => { const v = VIEWS[n] || VIEWS.duo; want = v; free = 0; vel = 0; spin = ((spin % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); const d = v[0] - spin; if (d > Math.PI) spin += Math.PI * 2; else if (d < -Math.PI) spin -= Math.PI * 2; };
        const down = (e) => { drag = { x: e.clientX, s: spin }; free = 1; el.style.cursor = 'grabbing'; };
        const mv = (e) => { if (!drag) return; const ns = drag.s + (e.clientX - drag.x) * 0.011; vel = ns - spin; spin = ns; };
        const up = () => { drag = null; el.style.cursor = 'grab'; };
        if (interactive) { el.style.cursor = 'grab'; el.style.touchAction = 'pan-y'; el.addEventListener('pointerdown', down); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); }
        const prevCleanup = cleanup;
        cleanup = () => { prevCleanup(); el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
        if (reduced()) { [spin, tilt, dist, lift, pair] = want; }
        let last = 0;
        update = (t) => {
          const dt = Math.min(0.1, Math.max(0.001, t - last)); last = t; const ease = 1 - Math.exp(-dt * 4.2); // same speed at any frame rate
          if (!drag) { if (free) { vel *= Math.exp(-dt * 3); spin += vel + dt * 0.15; } else spin += (want[0] + Math.sin(t * 0.5) * (want[4] ? 0.09 : 0.14) - spin) * ease; }
          tilt += (want[1] - tilt) * ease; dist += (want[2] - dist) * ease; lift += (want[3] - lift) * ease;
          pair += (want[4] - pair) * Math.min(1, ease * 1.5);
          const bob = Math.sin(t * 0.9) * 0.03; root.rotation.set(tilt, spin, 0.045 * (1 - pair)); root.position.set(-0.67 * pair, bob, 0.18 * pair);
          twin.visible = pair > 0.03; twin.scale.setScalar(Math.max(0.01, pair)); twin.rotation.set(tilt, spin + Math.PI, 0); twin.position.set(0.67 * pair, bob, -0.2); camera.position.set(0, lift, dist * 1.7); pool.material.opacity = 0.5 * Math.min(1, dist / 6.9);
          const o = 0.034 + 0.02 * (0.5 + 0.5 * Math.sin(t * 0.8)); blades.forEach((b) => { const a = b.userData.a; b.position.x = -Math.sin(a) * (o + 0.018); b.position.y = Math.cos(a) * (o + 0.018); b.rotation.z = -a; });
        };
      }

      /* ── PETALS ───────────────────────────────────────────── */
      if (variant === 'petals') {
        const g = track(new THREE.SphereGeometry(0.22, 24, 12)); g.scale(1, 0.12, 0.62);
        const m = track(new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, sheen: 1, sheenColor: new THREE.Color('#ffd6e0'), side: THREE.DoubleSide, clearcoat: 0.4 }));
        const N = 140; const petals = new THREE.InstancedMesh(g, m, N);
        const data = Array.from({ length: N }, () => ({ x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.5) * 9, z: (Math.random() - 0.5) * 6 - 1, r: Math.random() * 6, s: 0.6 + Math.random() * 0.9, v: 0.15 + Math.random() * 0.35 }));
        const dummy = new THREE.Object3D();
        root.add(petals);
        const ringMat = track(new THREE.MeshPhysicalMaterial({ color: '#e8b4a0', metalness: 1, roughness: 0.15, clearcoat: 1, iridescence: 0.6 }));
        const ring = new THREE.Mesh(track(new THREE.TorusGeometry(2.1, 0.06, 32, 220)), ringMat); ring.position.set(2.2, 0.2, -1.5);
        const ring2 = new THREE.Mesh(track(new THREE.TorusGeometry(1.45, 0.03, 24, 200)), ringMat); ring2.position.copy(ring.position);
        const pearl = new THREE.Mesh(track(new THREE.SphereGeometry(0.85, 64, 64)), track(new THREE.MeshPhysicalMaterial({ color: '#fff3f0', roughness: 0.12, metalness: 0.1, iridescence: 1, iridescenceIOR: 1.5, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color(color) })));
        pearl.position.copy(ring.position);
        root.add(ring, ring2, pearl);
        api.current.setColor = (c) => { m.color.set(c); fill.color.set(c); };
        update = (t) => {
          data.forEach((d, i) => {
            d.y -= d.v * 0.012; if (d.y < -5) d.y = 5;
            dummy.position.set(d.x + Math.sin(t * 0.5 + d.r) * 0.6, d.y, d.z);
            dummy.rotation.set(t * 0.6 + d.r, t * 0.4 + d.r, Math.sin(t + d.r));
            dummy.scale.setScalar(d.s); dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix);
          });
          petals.instanceMatrix.needsUpdate = true;
          ring.rotation.set(Math.sin(t * 0.3) * 0.5 + 1.1, t * 0.25, 0);
          ring2.rotation.set(-Math.sin(t * 0.35) * 0.6 + 0.6, -t * 0.3, 0.4);
          pearl.position.y = ring.position.y + Math.sin(t * 0.9) * 0.12;
        };
      }

      /* ── loop, pointer parallax, sizing, visibility ───────── */
      const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
      const onPtr = (e) => { ptr.tx = (e.clientX / window.innerWidth - 0.5) * 2; ptr.ty = (e.clientY / window.innerHeight - 0.5) * 2; };
      window.addEventListener('pointermove', onPtr, { passive: true });
      const size = () => { const w = el.clientWidth || 1; const h = el.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = (w < 640 ? 45 : 35) * (variant === 'phone' ? 0.6 : 1); camera.updateProjectionMatrix();
        if (variant === 'orbs' || variant === 'petals') { root.scale.setScalar(w < 760 ? 0.6 : 1); root.position.x = w < 760 ? 0.6 : 0; } };
      const ro = new ResizeObserver(size); ro.observe(el); size();

      // slow GPU? lower the resolution a step at a time until motion is smooth (never below 1 CSS px)
      let ratio = Math.min(window.devicePixelRatio || 1, 2); let slow = 0; let seen = 0; let prevNow = 0;
      const adapt = (now) => {
        const d = now - prevNow; prevNow = now; if (d > 250 || ratio <= 1) return;
        seen += 1; if (d > 30) slow += 1;
        if (seen < 30) return;
        if (slow > 18) { ratio = Math.max(1, ratio * 0.8); renderer.setPixelRatio(ratio); size(); }
        seen = 0; slow = 0;
      };
      let visible = true; let raf = 0; const clock = new THREE.Clock();
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf && !reduced()) raf = requestAnimationFrame(frame); }, { threshold: 0 });
      io.observe(el);
      function frame() {
        raf = 0;
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime(); adapt(performance.now());
        ptr.x += (ptr.tx - ptr.x) * 0.05; ptr.y += (ptr.ty - ptr.y) * 0.05;
        update(t);
        scene.rotation.y = ptr.x * 0.12; scene.rotation.x = ptr.y * 0.08;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      }
      const onVis = () => { if (!document.hidden && !raf && !reduced()) raf = requestAnimationFrame(frame); };
      document.addEventListener('visibilitychange', onVis);
      if (reduced()) { update(0.5); renderer.render(scene, camera); } else raf = requestAnimationFrame(frame);
      el.dataset.ready = '1';

      const prev = cleanup;
      cleanup = () => {
        prev();
        cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
        window.removeEventListener('pointermove', onPtr); document.removeEventListener('visibilitychange', onVis);
        disposables.forEach((d) => d.dispose?.());
        scene.environment?.dispose(); pmrem.dispose(); renderer.dispose();
        renderer.domElement.remove();
        api.current = {};
      };
    })();

    return () => { dead = true; cleanup(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  return <div ref={host} className={`dk-stage ${className}`} aria-hidden="true" style={fallback ? { '--flat': `url(${fallback})` } : undefined} />;
}
