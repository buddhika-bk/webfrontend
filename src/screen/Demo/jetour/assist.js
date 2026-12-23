import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createCars, FRONT, HALF, REAR, WB } from './carModel';

/* The driver-assistance stage: a street for the driving aids and a car park for the parking demo.
   Everything is measured in metres; the parking car obeys real steering geometry. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const R = 5.2; const END = 7.2; const BAY = 2.75; const LANE = 3.6; const LOOP = 10;
const BLUE = new THREE.Color('#4fd2f2'); const RED = new THREE.Color('#ff5a5f'); const AMBER = new THREE.Color('#ffc23d'); const GREEN = new THREE.Color('#7dffb0'); const PALE = new THREE.Color('#aab3c0');
const BLOCKS = [[3.6, 8.4, BAY - 1, BAY + 1], [3.6, 8.4, -BAY - 1, -BAY + 1], [3.6, 8.4, BAY * 2 - 1, BAY * 2 + 1], [3.6, 8.4, -BAY * 2 - 1, -BAY * 2 + 1], [8.95, 10, -30, 30], [-6, -5, -30, 30]]; // x0 x1 z0 z1

// where each driving aid looks from: turn, height angle, distance, point looked at
const VIEWS = {
  park: [-1.8, 0.68, 19.2, [2.9, 0.4, 2.3]], cross: [-2.3, 0.6, 16, [2.6, 0.4, 0.4]],
  brake: [-2.45, 0.44, 19, [0.4, 0.4, 5]], lane: [-2.95, 0.55, 13, [0, 0.4, 3.4]], gap: [-2.3, 0.42, 20, [0.4, 0.4, 5.6]], blind: [0.62, 0.5, 14, [-1.4, 0.4, 0.6]],
};

export const PARK_STEPS = [0, 0.26, 0.36, 0.7, 0.93];
export function parkAt(s) { // the whole manoeuvre as a function of 0-1
  if (s < 0.26) { const u = ease(0, 0.25, s); return { x: 0, z: lerp(-7.5, R, u), h: 0, k: 0, d: u * 12.7, step: 0, go: 1 }; }
  if (s < 0.36) return { x: 0, z: R, h: 0, k: ease(0.28, 0.35, s) / R, d: 12.7, step: 1, go: 0 };
  if (s < 0.7) { const a = ease(0.36, 0.7, s) * Math.PI / 2; return { x: R - R * Math.cos(a), z: R - R * Math.sin(a), h: -a, k: 1 / R, d: 12.7 - a * R, step: 2, go: -1 }; }
  const u = ease(0.75, 0.92, s); return { x: lerp(R, END, u), z: 0, h: -Math.PI / 2, k: (1 - ease(0.7, 0.75, s)) / R, d: 12.7 - R * Math.PI / 2 - u * (END - R), step: s < 0.93 ? 3 : 4, go: s < 0.93 ? -1 : 0 };
}

export function createAssist(canvas, { small, still, inset, onStatus, onProgress, onParked }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5); renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = false;
  const SKY = new THREE.Color('#0b0f18'); const scene = new THREE.Scene(); scene.background = SKY; scene.fog = new THREE.Fog(SKY, 24, 58);
  const pm = new THREE.PMREMGenerator(renderer); const room = new RoomEnvironment(); const env = pm.fromScene(room, 0.04); pm.dispose(); room.dispose?.();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.5, 120); cam.layers.enable(1); const top = new THREE.OrthographicCamera(-4, 4, 4, -4, 0.5, 40); top.layers.enable(2);
  const hemi = new THREE.HemisphereLight('#cfe0ff', '#2a2c36', 0.9); const sun = new THREE.DirectionalLight('#fff1dc', 2.1); sun.position.set(-7, 12, -5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 40 }); sun.shadow.camera.layers.enable(1); [hemi, sun].forEach((l) => l.layers.enableAll()); scene.add(hemi, sun, sun.target);

  const trash = [env]; const keep = (x) => { trash.push(x); return x; };
  const flat = (w, d, color, x, z, y, parent, o = {}) => { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2)), keep(new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...o }))); m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m; };
  const slab = (w, h, d, color, x, z, parent) => { const m = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), keep(new THREE.MeshStandardMaterial({ color, roughness: 0.9 }))); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const speckle = (base, n, tile) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${Math.random() * 0.12})`; g.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6); } if (tile) { g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { g.strokeRect(i, -4, 64, 300); g.strokeRect(-4, i, 300, 64); } } const t = keep(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const tar = speckle('#464b57', 9000); tar.repeat.set(24, 24); const paving = speckle('#8d95a3', 3000, true); paving.repeat.set(2.5, 32);

  // ── street ──
  const street = new THREE.Group(); scene.add(street); const ground = flat(120, 120, '#ffffff', 0, 0, 0, street, { map: tar });
  [-1, 1].forEach((s) => { slab(8, 0.16, 120, '#ffffff', s * (LANE * 1.5 + 4.4), 0, street).material.map = paving; flat(0.14, 120, '#f4f6fa', s * (LANE * 1.5 - 0.1), 0, 0.012, street, { emissive: '#ffffff', emissiveIntensity: 0.25 }); });
  const dash = [-1, 1].map((s) => { const m = keep(new THREE.MeshStandardMaterial({ color: '#f4f6fa', emissive: '#ffffff', emissiveIntensity: 0.3 })); const im = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(0.15, 3).rotateX(-Math.PI / 2)), m, 14); const q = new THREE.Matrix4(); for (let i = 0; i < 14; i++) im.setMatrixAt(i, q.makeTranslation(s * LANE / 2, 0.013, (i - 6) * 8)); im.frustumCulled = false; im.receiveShadow = true; street.add(im); return im; });
  const lamps = new THREE.Group(); street.add(lamps); for (let i = 0; i < 6; i++) [1].forEach((s) => { const post = slab(0.12, 3.4, 0.12, '#59606e', s * 6.4, (i - 2) * 16, lamps); post.position.y = 1.7; });
  // ── car park ──
  const lot = new THREE.Group(); scene.add(lot); flat(120, 120, '#ffffff', 0, 0, 0, lot, { map: tar });
  for (let i = -5; i <= 6; i++) flat(5.4, 0.12, '#f4f6fa', 6.1, (i - 0.5) * BAY, 0.012, lot, { emissive: '#ffffff', emissiveIntensity: 0.2 });
  slab(5, 0.18, 90, '#ffffff', 11.4, 0, lot).material.map = paving; slab(6, 0.18, 90, '#ffffff', -8, 0, lot).material.map = paving; for (let i = -4; i <= 4; i++) slab(0.16, 0.12, 1.7, '#d7dce3', 8.6, i * BAY, lot);
  const bay = flat(5.2, BAY - 0.2, '#7dffb0', 6.1, 0, 0.016, lot, { transparent: true, opacity: 0, emissive: '#35e08a', emissiveIntensity: 0.9, depthWrite: false }); bay.receiveShadow = false;

  // ── cars ──
  const cars = createCars(env.texture); const ego = cars.root; scene.add(ego);
  [-3, -2, -1, 1, 2, 3].forEach((i) => { const g = cars.ghost(PALE); g.position.set(i % 2 ? END - 0.05 : 4.95, 0, i * BAY); g.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; lot.add(g); });
  const other = cars.ghost(BLUE, 0.62); const third = cars.ghost(PALE, 0.5); scene.add(other, third);

  // ── what the sensors see ──
  const zone = (uniforms, frag, w, d) => { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2)), keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, amt: { value: 0 }, col: { value: new THREE.Color() }, ...uniforms }, vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float time,amt; uniform vec3 col; varying vec2 p; ${frag}` }))); m.renderOrder = 2; ego.add(m); return m; };
  const beam = zone({ reach: { value: 18 } }, `uniform float reach; void main(){ float r=length(p),a=abs(atan(p.x,p.y)); float e=1.-smoothstep(.2,.27,a); float f=smoothstep(.4,1.5,p.y)*(1.-smoothstep(reach*.92,reach,r)); float ring=smoothstep(.55,1.,sin(r*2.6-time*7.)*.5+.5); gl_FragColor=vec4(col,(.13+.34*ring)*e*f*(1.-r/(reach*1.35))*amt); }`, 60, 60); beam.position.set(0, 0.03, FRONT - 0.6);
  const halo = zone({}, `void main(){ vec2 q=vec2(max(abs(p.x)-1.,0.),max(abs(p.y)-2.4,0.)); float d=length(q); float ring=smoothstep(.6,1.,sin(d*6.-time*4.)*.5+.5); gl_FragColor=vec4(col,(.12+.3*ring)*(1.-smoothstep(.2,2.6,d))*step(.02,d)*amt); }`, 9, 11); halo.position.set(0, 0.03, (FRONT - REAR) / 2);
  const wing = [-1, 1].map((s) => { const m = zone({}, `void main(){ float e=(1.-smoothstep(1.2,1.5,abs(p.x)))*(1.-smoothstep(2.9,3.3,abs(p.y))); float ln=smoothstep(.7,1.,sin((p.y)*5.+time*5.)*.5+.5); gl_FragColor=vec4(col,(.2+.3*ln)*e*amt); }`, 3.2, 7); m.position.set(s * 2.75, 0.03, -1.9); return m; });
  // bumper distance arcs: three behind, three in front
  const arcs = [0, 1, 2, 3, 4, 5].map((i) => { const back = i < 3; const n = (i % 3) - 1; const mid = (back ? -Math.PI / 2 : Math.PI / 2) + n * 0.62; const g = new THREE.Group(); const rings = [0, 1, 2].map((j) => { const m = new THREE.Mesh(keep(new THREE.RingGeometry(0.62 + j * 0.27, 0.8 + j * 0.27, 14, 1, -mid - 0.27, 0.54).rotateX(-Math.PI / 2)), keep(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))); m.position.set(0, 0.035, back ? -REAR + 0.42 : FRONT - 0.42); m.scale.x = 1.35; m.renderOrder = 3; g.add(m); return m; }); ego.add(g); return { rings, at: [n * 0.85, back ? -REAR : FRONT] }; });
  // guide lines that bend with the steering wheel
  const SEG = 26; const guide = [-1, 1].map((s) => { const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 6), 3)); const col = new Float32Array((SEG + 1) * 6); for (let i = 0; i <= SEG; i++) { const c = i < 6 ? RED : i < 13 ? AMBER : GREEN; [0, 1].forEach((j) => c.toArray(col, (i * 2 + j) * 3)); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const ix = []; for (let i = 0; i < SEG; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); const m = new THREE.Mesh(g, keep(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))); m.frustumCulled = false; m.renderOrder = 3; m.position.y = 0.04; ego.add(m); return { s, g, m }; });
  const bend = (k, show) => guide.forEach(({ s, g, m }) => { m.visible = show > 0.01; m.material.opacity = show; if (!m.visible) return; const a = g.attributes.position; for (let i = 0; i <= SEG; i++) { const d = -(REAR * 0.75 + i * 0.17); const h = d * k; const cx = Math.abs(k) < 1e-4 ? 0 : (1 - Math.cos(h)) / k; const cz = Math.abs(k) < 1e-4 ? d : Math.sin(h) / k; [0.96, 1.07].forEach((w, j) => a.setXYZ(i * 2 + j, cx + Math.cos(h) * w * s, 0, cz - Math.sin(h) * w * s)); } a.needsUpdate = true; });
  const link = flat(0.5, 1, '#4fd2f2', 0, 0, 0.03, scene, { transparent: true, opacity: 0.7, emissive: '#4fd2f2', emissiveIntensity: 0.8, depthWrite: false }); link.receiveShadow = false;

  // ── parking by hand ──
  const pose = { x: 0, z: R, h: 0, k: 0, d: 12.7, v: 0 }; const hand = { steer: 0, go: 0, done: false, hit: 0 };
  const world = (q, lx, lz) => [q.x + Math.cos(q.h) * lx + Math.sin(q.h) * lz, q.z - Math.sin(q.h) * lx + Math.cos(q.h) * lz];
  const gapAt = (x, z) => BLOCKS.reduce((m, [a, b, c, d]) => Math.min(m, Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - d))), 99);
  const RIM = []; for (let i = 0; i <= 8; i++) { const z = lerp(-REAR, FRONT, i / 8); RIM.push([-HALF, z], [HALF, z]); } [-0.5, 0, 0.5].forEach((x) => RIM.push([x, -REAR], [x, FRONT]));
  const hits = (q) => RIM.some(([x, z]) => { const [a, b] = world(q, x, z); return gapAt(a, b) <= 0; }) || BLOCKS.slice(0, 4).some(([a, b, c, d]) => [[a, c], [a, d], [b, c], [b, d]].some(([x, z]) => { const dx = x - q.x; const dz = z - q.z; const lx = Math.cos(q.h) * dx - Math.sin(q.h) * dz; const lz = Math.sin(q.h) * dx + Math.cos(q.h) * dz; return Math.abs(lx) < HALF && lz > -REAR && lz < FRONT; }));
  const resetHand = () => { Object.assign(pose, { x: -0.3, z: 5.05, h: 0, k: 0, d: 0, v: 0 }); Object.assign(hand, { go: 0, done: false, hit: 0 }); };

  let mode = 'park'; let auto = true; let playing = !still; let s = still ? 0.55 : 0; let rest = 0; let t = 0; let last = 0; let time = 0; let said = ''; let orbit = [0, 0]; let vw = 1; let vh = 1; let fresh = 1; let sent = -1; let near = 9;
  const eye = { a: VIEWS.park[0], e: VIEWS.park[1], r: VIEWS.park[2], p: new THREE.Vector3(...VIEWS.park[3]) };
  const say = (m, tone = '') => { if (said !== m) { said = m; onStatus?.(m, tone); } };
  const tint = (o, c) => { o.material.color.copy(c); o.material.emissive.copy(c); };
  const resize = () => { vw = canvas.clientWidth || 1; vh = canvas.clientHeight || 1; renderer.setSize(vw, vh, false); cam.aspect = vw / vh; cam.updateProjectionMatrix(); fresh = 1; };
  resize();

  const setEgo = (q) => { ego.position.set(q.x, 0, q.z); ego.rotation.y = q.h; cars.wheels(Math.atan(WB * q.k), q.d); };
  const sense = (q, on) => { near = 9; arcs.forEach((a) => { const g = gapAt(...world(q, ...a.at)); near = Math.min(near, g); const lit = on && g < 1.7 ? (g < 0.55 ? 3 : g < 1 ? 2 : 1) : 0; a.rings.forEach((m, j) => { m.visible = on > 0 && lit > 0; m.material.opacity = j >= 3 - lit ? 0.95 : 0.16; m.material.color.copy(lit === 3 ? RED : lit === 2 ? AMBER : GREEN); }); }); };

  const drawPark = (dt) => {
    let q; let step; let go;
    if (auto) {
      if (playing) { if (s < 1) s = Math.min(1, s + dt / 17); else { rest += dt; if (rest > 3.5) { s = 0; rest = 0; } } }
      q = parkAt(s); step = q.step; go = q.go; if (Math.abs(s - sent) > 0.002) { sent = s; onProgress?.(s, step); }
      say(['Driving past. The cameras look for a free space.', 'Space found. Select reverse and turn the wheel.', 'Reversing. Follow the coloured lines into the space.', 'Straighten up. The see-through view shows the lines under the car.', 'Parked.'][step], step === 4 ? 'good' : '');
    } else {
      pose.k += clamp(-hand.steer / 4.9 - pose.k, -dt * 0.35, dt * 0.35); pose.v += (hand.go * 1.35 - pose.v) * Math.min(1, dt * 5); const ds = pose.v * dt;
      if (Math.abs(ds) > 1e-5 && !hand.done) { const n = { ...pose, h: pose.h + ds * pose.k }; const m = (pose.h + n.h) / 2; n.x += Math.sin(m) * ds; n.z += Math.cos(m) * ds; n.d += ds;
        const e = n.h + Math.PI / 2; if (n.x > 3.9 && Math.abs(e) < 0.26 && Math.abs(n.z) < 0.7) { const g = Math.min(1, Math.abs(ds) * 1.1); n.h -= e * g; n.z -= n.z * g * 0.6; } // a nudge into line, so the last part is not fiddly
        if (hits(n)) { pose.v = 0; hand.hit = 1.6; } else Object.assign(pose, n); }
      hand.hit = Math.max(0, hand.hit - dt); q = pose; go = hand.done ? 0 : -1; step = 2;
      const off = Math.abs(Math.atan2(Math.sin(pose.h + Math.PI / 2), Math.cos(pose.h + Math.PI / 2)));
      if (!hand.done && !hand.go && Math.abs(pose.v) < 0.06 && pose.x > 6.35 && Math.abs(pose.z) < 0.4 && off < 0.13) { hand.done = true; onParked?.(); }
    }
    setEgo(q); lot.visible = true; other.visible = third.visible = link.visible = false; street.visible = false;
    const found = auto ? (step === 0 ? ease(0.13, 0.17, s) : 1) : 1; const good = (auto && step === 4) || hand.done; bay.material.opacity = found * (good ? 0.6 : 0.24 + 0.1 * Math.sin(time * 4)); bay.material.color.copy(GREEN);
    halo.material.uniforms.amt.value = good ? 0 : step === 0 ? 1 : 0.35; halo.material.uniforms.col.value.copy(BLUE); beam.visible = wing[0].visible = wing[1].visible = false;
    bend(q.k, go < 0 || step === 1 ? 0.95 : 0); sense(q, step > 0 && !good);
    const turned = Math.abs(Math.atan2(Math.sin(q.h + Math.PI / 2), Math.cos(q.h + Math.PI / 2)));
    if (!auto) say(hand.done ? 'Parked. Nicely done.' : hand.hit > 0 ? 'Stop. Too close. Go the other way.' : near < 0.55 ? 'Very close. Go slowly.' : turned < 0.16 ? 'Lined up. Centre the wheel and reverse the last part.' : turned < 1.35 ? 'Keep reversing. Follow the lines into the green space.' : 'Turn the wheel left, then hold reverse.', hand.done ? 'good' : hand.hit > 0 || near < 0.55 ? 'bad' : '');
    cars.tail.emissiveIntensity = good || step === 1 ? 2.4 : 0.8;
    return q;
  };

  const drawCross = () => {
    const u = t % LOOP; const x = 4.65 - ease(1, 2.6, u) * 0.75 - ease(6.6, 9, u) * 2.6; const q = { x, z: 0, h: Math.PI / 2, k: 0, d: x }; setEgo(q); lot.visible = true; street.visible = false; bay.material.opacity = 0; third.visible = link.visible = false;
    other.visible = true; other.position.set(0.1, 0, lerp(17, -20, clamp((u - 1.4) / 5.6))); other.rotation.y = Math.PI; const danger = ease(2.2, 2.7, u) * (1 - ease(5.2, 6, u)); tint(other, BLUE.clone().lerp(RED, danger));
    halo.material.uniforms.amt.value = 1; halo.material.uniforms.col.value.copy(BLUE).lerp(RED, danger); beam.visible = wing[0].visible = wing[1].visible = false; bend(0, 0); sense(q, false); cars.tail.emissiveIntensity = danger > 0.5 ? 3 : 0.8;
    say(danger > 0.5 ? 'A car is crossing behind you. Wait.' : u > 6.4 ? 'Clear. Carry on reversing.' : 'Reversing out between parked cars.', danger > 0.5 ? 'bad' : ''); return q;
  };

  const roll = [0]; // how far the street has moved
  const drawRoad = (dt) => {
    const u = t % LOOP; let speed = 13; const q = { x: 0, z: 0, h: 0, k: 0, d: 0 }; lot.visible = false; street.visible = true; bend(0, 0); sense(q, false); halo.material.uniforms.amt.value = 0; wing.forEach((w) => { w.visible = false; }); link.visible = false; beam.visible = true; third.visible = true; other.visible = true; other.rotation.y = third.rotation.y = 0;
    dash.forEach((d) => { d.material.color.set('#f4f6fa'); d.material.emissive.set('#ffffff'); d.material.emissiveIntensity = 0.3; }); let tailLight = 0.8; let hue = BLUE; third.position.set(-LANE, 0, 9 + Math.sin(t * 0.5) * 3); third.material.opacity = 0.5;
    if (mode === 'brake') {
      const g = lerp(17, 5.4, ease(1.6, 5, u)) + ease(7.6, 10, u) * 11.6; const warn = u > 2.2 && u < 3.3; const brake = u >= 3.3 && u < 7.4; speed = 13 * (1 - ease(3.3, 5.2, u) * 1) + 13 * ease(7.6, 9.6, u);
      other.position.set(0, 0, FRONT + g + REAR - 1); hue = brake ? RED : warn ? AMBER : BLUE; tint(other, hue); tailLight = brake ? 3.4 : 0.8; say(brake ? 'No reaction in time, so the car brakes.' : warn ? 'Warning: the car ahead is slowing.' : 'Radar and camera watch the road ahead.', brake ? 'bad' : warn ? 'warn' : '');
    } else if (mode === 'lane') {
      const f = (v) => 1.05 * (ease(1.4, 4, v) - ease(4.2, 7, v)); q.x = f(u); q.h = Math.atan((f(u + 0.05) - f(u - 0.05)) / 0.1 / 7); const hot = ease(2.6, 3.4, u) * (1 - ease(5.2, 6, u)); dash[1].material.color.lerp(AMBER, hot); dash[1].material.emissive.lerp(AMBER, hot); dash[1].material.emissiveIntensity = 0.3 + hot * 1.4;
      other.position.set(0, 0, 21); tint(other, BLUE); say(hot > 0.5 && u < 4.4 ? 'Drifting over the line. The car warns you.' : u >= 4.2 && u < 7 ? 'Steering back to the middle of the lane.' : 'Holding the middle of the lane.', hot > 0.5 && u < 4.4 ? 'warn' : '');
    } else if (mode === 'gap') {
      const slow = ease(2, 4, u) * (1 - ease(6.4, 8.6, u)); speed = lerp(13, 2.2, slow); const g = lerp(9.5, 6, slow); other.position.set(0, 0, FRONT + g + REAR); tint(other, BLUE); link.visible = true; link.position.set(0, 0.03, FRONT + g / 2); link.scale.set(1, 1, Math.max(0.1, g - 0.7)); third.position.z = lerp(3, 14, (u / LOOP)); tailLight = u > 2 && u < 4 ? 2.6 : 0.8;
      say(slow > 0.5 ? 'Traffic slows down, so the T2 slows down too.' : u > 6.4 ? 'Traffic moves again. The gap stays the same.' : 'Following at a set distance.');
    } else {
      const z = lerp(-19, 15, u / LOOP); other.position.set(-LANE, 0, z); const hot = ease(-9.5, -7.5, z) * (1 - ease(2, 3.6, z)); wing.forEach((w, i) => { w.visible = true; const on = i === 0 ? hot : 0; w.material.uniforms.amt.value = 0.55 + on * 0.6; w.material.uniforms.col.value.copy(BLUE).lerp(AMBER, on); }); tint(other, BLUE.clone().lerp(AMBER, hot)); beam.visible = false; third.position.set(LANE, 0, 16);
      say(hot > 0.5 ? 'A car is beside you, where the mirror cannot see it.' : 'Watching both rear corners.', hot > 0.5 ? 'warn' : '');
    }
    roll[0] += speed * dt; q.d = roll[0]; setEgo(q); const off = roll[0] % 8; dash.forEach((d) => { d.position.z = -off; }); lamps.position.z = -(roll[0] % 16); lamps.visible = mode !== 'blind'; tar.offset.y = (roll[0] / 5) % 1; paving.offset.y = 0; ground.position.z = 0;
    beam.material.uniforms.amt.value = 1; beam.material.uniforms.col.value.copy(hue); beam.material.uniforms.reach.value = mode === 'lane' ? 13 : 18; cars.tail.emissiveIntensity = tailLight; return q;
  };

  let slow = 0; let seen = 0;
  const draw = (now) => {
    const ms = now - last; const dt = Math.min(0.05, ms / 1000 || 0.016); last = now; if (ms < 200) { slow += ms; seen += 1; } if (seen > 40) { if (slow / seen > 24 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.84); renderer.setPixelRatio(ratio); resize(); } slow = 0; seen = 0; }
    if (!still || playing) { time += dt; if (mode !== 'park' && playing) t += dt; }
    [beam, halo, ...wing].forEach((m) => { m.material.uniforms.time.value = time; });
    const q = mode === 'park' ? drawPark(dt) : mode === 'cross' ? drawCross() : drawRoad(playing ? dt : 0);
    // camera glides to the view for this aid; dragging adds to it
    const v = VIEWS[mode]; const k = fresh ? 1 : 1 - Math.exp(-dt * 3.2); const tall = vw < vh * 1.1; const zoom = tall ? 1.32 : 1;
    eye.a += (v[0] - eye.a) * k; eye.e += (v[1] - eye.e) * k; eye.r += (v[2] * zoom - eye.r) * k; const f = mode === 'park' ? (tall ? 0.45 : 0.15) : 0; eye.p.lerp(new THREE.Vector3(lerp(v[3][0], q.x, f), v[3][1], lerp(v[3][2], q.z, f)), k); fresh = 0;
    const a = eye.a + orbit[0]; const e = clamp(eye.e + orbit[1], 0.12, 1.45); cam.position.set(eye.p.x + Math.sin(a) * Math.cos(e) * eye.r, Math.sin(e) * eye.r, eye.p.z + Math.cos(a) * Math.cos(e) * eye.r); cam.lookAt(eye.p);
    if (tall) cam.clearViewOffset(); else cam.setViewOffset(vw, vh, -vw * 0.15, vh * (mode === 'park' ? 0.045 : 0.05), vw, vh);
    sun.position.set(q.x - 7, 12, q.z - 5); sun.target.position.set(q.x, 0, q.z);
    renderer.setViewport(0, 0, vw, vh); renderer.setScissorTest(false); renderer.clear(); renderer.render(scene, cam);
    const box = inset.current; if (mode === 'park' && box) { // the picture on the car's own screen: straight down, car see-through
      const c = canvas.getBoundingClientRect(); const b = box.getBoundingClientRect(); const x = b.left - c.left; const y = c.bottom - b.bottom; const as = b.width / b.height; const span = 4.1;
      const mid = world(q, 0, (FRONT - REAR) / 2 - 0.5); top.left = -span * as; top.right = span * as; top.top = span; top.bottom = -span; top.position.set(mid[0], 20, mid[1]); top.up.set(Math.sin(q.h), 0, Math.cos(q.h)); top.lookAt(mid[0], 0, mid[1]); top.updateProjectionMatrix();
      renderer.setViewport(x, y, b.width, b.height); renderer.setScissor(x, y, b.width, b.height); renderer.setScissorTest(true); renderer.clear(); const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; const fog = scene.fog; scene.fog = null; renderer.render(scene, top); scene.fog = fog; renderer.shadowMap.autoUpdate = au; renderer.setScissorTest(false);
    }
  };

  return {
    draw, resize,
    ready: async () => { // prepare the graphics in the background, so the first picture does not freeze the page
      await renderer.compileAsync(scene, cam);
      const { fog } = scene; scene.fog = null; const inside = renderer.compileAsync(scene, top); scene.fog = fog; await inside; // the car's own screen has no fog
    },
    mode: (m) => { mode = m; t = 0; said = ''; orbit = [0, 0]; if (m === 'park' && auto) { s = still ? 0.55 : 0; rest = 0; sent = -1; } },
    play: (on) => { playing = on; if (on && s >= 1) { s = 0; rest = 0; } },
    seek: (v) => { s = clamp(v); rest = 0; sent = s; const p = parkAt(s); onProgress?.(s, p.step); },
    drive: (on) => { auto = !on; said = ''; if (on) resetHand(); else { s = 0; rest = 0; sent = -1; } },
    steer: (v) => { hand.steer = v; }, go: (v) => { hand.go = v; }, reset: resetHand,
    turn: (dx, dy) => { orbit[0] -= dx * 0.006; orbit[1] += dy * 0.004; orbit[1] = clamp(orbit[1], -0.5, 0.8); },
    peek: () => ({ ...pose, s, near, done: hand.done, calls: renderer.info.render.calls, ratio }),
    dispose: () => { trash.forEach((x) => x.dispose()); cars.dispose(); dash.forEach((d) => d.dispose()); renderer.dispose(); },
  };
}
