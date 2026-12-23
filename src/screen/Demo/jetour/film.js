import * as THREE from 'three';
import { DIR, KEYS, PLATES, SIGNS } from './content';

/* The scroll film: real landscape photographs with the car standing in them.
   Each photograph is lined up on its horizon and swings past as the camera walks around.
   The car is 36 photographs taken every 10°. As the camera walks around it we show the
   photograph for that angle, so it turns like a solid object. */

const TAU = Math.PI * 2;
const W = 6.21; const H = W * 540 / 1280; const GROUND = 1 - 440 / 540; // metres; where the tyres touch, from the bottom of the frame
const FOV = 26; const T = Math.tan((FOV / 2) * Math.PI / 180);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const EYE = 1.3; const SWING = 0.075; // metres from ground to horizon line; screens the view slides per 10°
const ease = (t) => t * t * (3 - 2 * t);
const KEY3 = KEYS.map((k) => ({ ...k, c: [k.line, k.line2, k.tint, PLATES[k.bg].sun].map((h) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace)) }));

export function createFilm(canvas, { small, still, onReady, onColour }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours are written as picked
  let dead = false; let dirty = true; let ready = false;
  let ratio = Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 400);

  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
  const u = { line: { value: new THREE.Color() }, line2: { value: new THREE.Color() }, time: { value: 0 }, on: { value: 0 }, dist: { value: 0 } };

  // ── the place: two photographs at most, cross-faded while the camera swings ──
  const bu = { A: { value: blank }, B: { value: blank }, ra: { value: new THREE.Vector4(1, 1, 0.5, 0.5) }, rb: { value: new THREE.Vector4(1, 1, 0.5, 0.5) }, mixv: { value: 0 }, sh: { value: 0.5 }, pan: { value: new THREE.Vector2() }, blur: { value: 0 }, drive: { value: 0 }, run: { value: 0 }, nd: { value: new THREE.Vector2() }, drop: { value: new THREE.Vector2() }, dark: { value: 0 }, on: u.on, time: u.time };
  const land = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: bu,
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: `uniform sampler2D A,B; uniform vec4 ra,rb; uniform vec2 pan,nd,drop; uniform float mixv,sh,blur,drive,run,dark,on,time; varying vec2 v;
      float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      // r = picture size in screens (x,y; negative x = mirrored), centre, horizon
      vec3 grade(vec3 c,float dy,float k){ float m=k*(1.-smoothstep(-.03,.1,dy)); return mix(c,pow(c,vec3(1.75,1.7,1.6))*vec3(.74,.75,.79),m); } // graduated filter over the sky
      vec3 look(sampler2D t,vec4 r,float shift,float k,float low){ float y=1.-v.y; float dy=(y-sh-low)/r.y; float near=max(dy,0.);
        float go=run*(.012+near*1.6), sm=blur+drive*(.004+near*.34); vec2 q=vec2(r.z+(v.x-.5-shift)/r.x-go,1.-(r.w+dy));
        if(sm<.0015) return grade(texture2D(t,q).rgb,dy,k);
        vec3 c=vec3(0.); float j=hash(gl_FragCoord.xy)-.5; for(int i=0;i<8;i++) c+=texture2D(t,q+vec2(((float(i)+j)/7.-.5)*sm,0.)).rgb; return grade(c/8.,dy,k); }
      void main(){ vec3 c=mixv<.999?look(A,ra,pan.x,nd.x,drop.x):vec3(0.); if(mixv>.001) c=mix(c,look(B,rb,pan.y,nd.y,drop.y),mixv);
        c+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.006; // just enough to stop banding in smooth skies
        c*=mix(.12,1.,on*on*(3.-2.*on)); gl_FragColor=vec4(mix(c,vec3(.035,.039,.078),dark),1.); }`,
  }));
  land.frustumCulled = false; land.renderOrder = -10; scene.add(land);

  // ── car ──
  const cu = { a: { value: blank }, b: { value: blank }, steel: { value: blank }, mixv: { value: 0 }, scan: { value: 0 }, tint: { value: new THREE.Color() }, spin: { value: 0 }, blur: { value: 0 }, fade: { value: 0 }, boot: { value: 0 }, line: u.line, line2: u.line2, time: u.time, sun: { value: new THREE.Color() }, wet: { value: 0 } };
  const carMat = (mirror) => new THREE.ShaderMaterial({ defines: mirror ? { MIRROR: 1 } : {},
    transparent: true, depthTest: false, depthWrite: false, uniforms: cu,
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D a,b,steel; uniform float mixv,scan,spin,blur,fade; uniform vec3 tint,line,line2,sun; uniform float boot,time,wet; varying vec2 v;
      vec2 turn(vec2 p,vec2 c,float t){ p-=c; float s=sin(t),k=cos(t); return c+vec2(p.x*k-p.y*s,p.x*s+p.y*k); }
      vec4 pm(vec4 c){ return vec4(c.rgb*c.a,c.a); }
      void main(){
        #ifdef MIRROR
          vec2 v=v; float deep=max(0.,v.y-.185); v.x+=sin(v.y*70.+time*1.1)*.0022*deep*4.+sin(v.y*31.-time*.7)*.0016; v.y+=sin(v.y*120.-time*1.6)*.004*deep;
        #endif
        vec4 A=pm(texture2D(a,v)), B=pm(texture2D(b,v)); vec4 c=mix(A,B,mixv);
        if(blur>.001){ // side view only: turn the wheels
          vec2 px=vec2(v.x*1280.,(1.-v.y)*540.);
          for(int i=0;i<2;i++){ vec2 h=i==0?vec2(319.5,353.5):vec2(933.5,353.5); float r=length(px-h);
            if(r<63.){ vec4 s=vec4(0.); for(int j=0;j<9;j++){ vec2 q=turn(px,h,spin+float(j)*.1*blur); s+=pm(texture2D(a,vec2(q.x/1280.,1.-q.y/540.))); }
              c=mix(c,s/9.,blur*(1.-smoothstep(60.,63.,r))); } } }
        if(scan>.001){ float x=mix(.06,.94,scan); vec4 S=pm(texture2D(steel,v)); c=mix(c,S,1.-step(x,v.x)*1.);
          float beam=exp(-abs(v.x-x)*150.)*step(.001,1.-scan); float on=smoothstep(.12,.2,v.y)*(1.-smoothstep(.9,1.,v.y)); 
          c.rgb+=vec3(.86,.95,.3)*beam*on; c.a=max(c.a,beam*on*.8); }
        vec3 rgb=c.rgb/max(c.a,.001); float l=dot(rgb,vec3(.3,.59,.11));
        rgb*=mix(tint,vec3(1.),smoothstep(.86,.98,l)*.8);
        #ifdef MIRROR
          float dn=.185-v.y; gl_FragColor=vec4(rgb*.62,c.a*fade*boot*.8*wet*(1.-.5*smoothstep(.2,1.,v.y))); if(dn>0.) gl_FragColor.a*=.0;
        #else
          float up=texture2D(a,v+vec2(0.,.011)).a, lf=texture2D(a,v+vec2(-.0035,.003)).a, rt=texture2D(a,v+vec2(.0035,.003)).a; float body=smoothstep(.6,1.,c.a)*smoothstep(.2,.3,v.y)*(1.-smoothstep(.0,.05,mixv*(1.-mixv)));
          rgb+=sun*(clamp(1.-min(up,lf),0.,1.)+clamp(1.-rt,0.,1.)*.5)*.32*body; // daylight on the edges
          // start-up: a drawn outline first, then the paint rises through it
          float lx=dot(texture2D(a,v+vec2(.0012,0.)).rgb-texture2D(a,v-vec2(.0012,0.)).rgb,vec3(.33)), ly=dot(texture2D(a,v+vec2(0.,.0028)).rgb-texture2D(a,v-vec2(0.,.0028)).rgb,vec3(.33));
          float ed=smoothstep(.035,.16,length(vec2(lx,ly))); float y=mix(.05,1.02,boot); float in2=1.-smoothstep(y-.004,y+.004,v.y);
          float al=c.a; vec3 holo=mix(line,line2,v.x); float ha=smoothstep(.7,1.,al)*(ed*.95+.10+.07*step(.5,fract(v.y*110.-time*2.)));
          rgb=mix(holo,rgb,in2); al=mix(ha,al,in2); float bm=exp(-abs(v.y-y)*90.)*step(boot,.995)*smoothstep(.4,1.,c.a); rgb+=vec3(1.)*bm; al=max(al,bm);
          gl_FragColor=vec4(rgb,al*fade);
        #endif
      }`,
  });
  const quad = new THREE.PlaneGeometry(W, H);
  const mirror = new THREE.Mesh(quad, carMat(true)); mirror.renderOrder = 4; mirror.scale.y = -1; mirror.material.side = THREE.DoubleSide; scene.add(mirror);
  const car = new THREE.Mesh(quad, carMat(false)); car.renderOrder = 10; scene.add(car);

  // ── standing words ──
  const font = '"Anybody", "Arial Black", sans-serif';
  const signs = SIGNS.map((s) => {
    const mat = new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, opacity: 0, side: THREE.DoubleSide });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.renderOrder = 5; m.visible = false; scene.add(m);
    return { ...s, m, ratio: 3 };
  });
  const drawSigns = () => signs.forEach((s) => {
    const c = document.createElement('canvas'); const g = c.getContext('2d'); const px = small ? 260 : 420;
    const f = `900 ultra-expanded ${px}px ${font}`; g.font = f;
    const b = g.measureText(s.text); const l = Math.ceil(b.actualBoundingBoxLeft) + 6; const asc = Math.ceil(b.actualBoundingBoxAscent) + 6;
    c.width = l + Math.ceil(b.actualBoundingBoxRight) + 6; c.height = asc + Math.ceil(b.actualBoundingBoxDescent) + 6;
    g.font = f; { const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0.25, s.color[0]); gr.addColorStop(1, s.color[1]); g.fillStyle = gr; } g.fillText(s.text, l, asc);
    s.m.material.map?.dispose(); s.m.material.map = new THREE.CanvasTexture(c); s.m.material.map.anisotropy = 4; s.m.material.needsUpdate = true; s.ratio = c.width / c.height;
  });
  // The wide letters come from the web and can be late: show a stand-in after a second, swap when they land.
  const standIn = setTimeout(() => { if (!dead) { drawSigns(); dirty = true; } }, 1000);
  (async () => {
    for (let i = 0; i < 200 && !dead; i++) {
      const got = await document.fonts.load('900 ultra-expanded 100px "Anybody"').catch(() => []);
      if (dead) return; if (got.length) { clearTimeout(standIn); drawSigns(); dirty = true; return; }
      await new Promise((ok) => setTimeout(ok, 150));
    }
  })();

  // ── photographs ──
  const tex = new Array(36); const size = small ? 's' : 'l'; const loader = new THREE.TextureLoader();
  const load = (url) => new Promise((ok) => loader.load(url, (t) => {
    if (dead) { t.dispose(); return ok(null); }
    t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; renderer.initTexture(t); dirty = true; return ok(t);
  }, undefined, () => ok(null)));
  const frame = async (i) => { tex[i] = await load(`${DIR}/360/snow/${size}/${String(i).padStart(2, '0')}.webp`); };
  (async () => {
    await frame(21); for (let i = 0; i < 80 && !plates.road && !dead; i++) await new Promise((ok) => setTimeout(ok, 50)); if (dead) return; ready = true; onReady?.();
    const order = [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 35, 34, 33, 32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22];
    let n = 0; const work = async () => { while (n < order.length && !dead) await frame(order[n++]); };
    await Promise.all([work(), work(), work(), work()]);
    const st = await load(`${DIR}/steel.webp`); if (st) cu.steel.value = st; settled = true;
  })();
  const plates = {};
  [...new Set(KEYS.map((k) => PLATES[k.bg].src))].forEach(async (n) => { const t = await load(`${DIR}/bg/${n}${small ? '-m' : ''}.webp`); if (t) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; plates[n] = t; dirty = true; } });
  const near = (i) => { for (let d = 0; d < 19; d++) { const x = tex[(i + d) % 36] || tex[(i - d + 36) % 36]; if (x) return x; } return blank; };

  // ── state ──
  let vw = 1; let vh = 1; let baseD = 11;
  const resize = () => {
    vw = canvas.clientWidth || 1; vh = canvas.clientHeight || 1; renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh; baseD = Math.max(10.6, 5.5 / (2 * T * camera.aspect)); dirty = true;
  };
  resize();

  let target = 0; let p = 0; let last = 0; let hold = 0; let time = 0; let idle = 0; const tmp = new THREE.Vector3();
  const dirOf = (f, el, out) => { const a = (f / 36) * TAU; const e = el * Math.PI / 180; return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };

  // slower graphics chips get a lighter picture instead of a stuttering one
  let slow = 0; let seen = 0; let settled = false; // judged only once every picture has loaded
  const pace = (ms) => {
    if (!settled || ms > 250) return; slow += ms; seen += 1; if (seen < 24) return;
    if (slow / seen > 23 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.82); renderer.setPixelRatio(ratio); renderer.setSize(vw, vh, false); }
    slow = 0; seen = 0;
  };

  let drew = false; let moving = false; let odd = false; let tint = '';
  let wait = 0; const vb = () => { wait += 1; return wait > 24 || p > 0.03; }; // hold the outline for a moment
  const draw = (now) => {
    if (drew && moving) pace(now - last); drew = false;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now;
    const step = still ? 1 : 1 - Math.exp(-dt * 7); const move = (target - p) * step; p += move;
    if (Math.abs(target - p) < 1e-5) p = target;
    const resting = Math.abs(target - p) < 0.0006;
    const kNext = KEY3.findIndex((k) => k.p >= p); const b = KEY3[Math.max(1, kNext < 0 ? KEY3.length - 1 : kNext)]; const a = KEY3[KEY3.indexOf(b) - 1];
    const t = clamp((p - a.p) / (b.p - a.p)); const e = ease(t); const L = (k) => a[k] + (b[k] - a[k]) * e;
    const spin = L('spin');
    moving = !resting || cu.boot.value < 1 || spin > 0.01;
    if (still && !dirty && resting && hold >= 1) return p;
    if (!still && !moving && hold >= 1) { odd = !odd; if (odd) { idle += dt; return p; } } // at rest the lights need only half the frames
    const da = dt + idle; idle = 0; if (!still) u.time.value += da;
    dirty = false; drew = true; hold = resting ? Math.min(1, hold + dt * 3) : Math.max(0, hold - dt * 6);

    [u.line, u.line2, cu.tint, cu.sun].forEach((x, i) => x.value.copy(a.c[i]).lerp(b.c[i], e));
    if (!still) time += dt * spin; u.dist.value = -(a.dist + (b.dist - a.dist) * t) - time * 11;

    // angle: settle on a whole photograph when the page stops moving
    let f = L('f'); f += (Math.round(f) - f) * ease(hold);
    const i0 = Math.floor(f); const fr = f - i0; const A = ((i0 % 36) + 36) % 36;
    cu.a.value = near(A); cu.b.value = near((A + 1) % 36); cu.mixv.value = ease(clamp((fr - 0.3) / 0.4));
    cu.scan.value = Math.abs(f + 9) < 0.02 ? L('scan') : 0;
    cu.blur.value = A === 27 && fr < 0.02 ? spin : 0; cu.spin.value = (u.dist.value / 0.39) % TAU;
    if (ready) { u.on.value = still ? 1 : Math.min(1, u.on.value + dt * 1.1); if (vb()) cu.boot.value = still ? 1 : Math.min(1, cu.boot.value + dt / 1.5); }
    cu.fade.value = ready ? Math.min(1, cu.fade.value + dt * 2.2) : 0; if (cu.fade.value < 1) dirty = true;

    const D = baseD / L('zoom'); dirOf(f, L('el'), camera.position).multiplyScalar(D); camera.position.y += 0.95;
    camera.lookAt(0, 0.95, 0);
    const portrait = vw < vh; const ox = portrait ? 0 : L('x'); const oy = portrait ? 0.13 : L('y');
    camera.setViewOffset(vw, vh, -ox * vw, oy * vh, vw, vh); // slide the picture, keep the lens
    // place: put the photograph's horizon at eye height beside the car
    const sh = 0.5 - ((EYE - 0.95) / (D * T)) / 2 - oy; const sameBg = a.bg === b.bg; const vf = L('f');
    const lay = (k, out) => { const q = PLATES[k.bg]; const im = plates[q.src]?.image; const as = im ? im.width / im.height : 1.5; const asp = vw / vh;
      const z = 1.03 + Math.abs(p - k.p) * 0.5; const ky = Math.max((sh + (q.drop || 0)) / q.hor, (1 - sh - (q.drop || 0)) / (1 - q.hor), asp / as) * z; const kx = (ky * as) / asp; const half = 0.5 / kx;
      out.set(q.flip ? -kx : kx, ky, clamp(q.at + (q.flip ? 1 : -1) * ox * half * 0.5, half, 1 - half), q.hor); return plates[q.src] || blank; };
    bu.A.value = lay(a, bu.ra.value); bu.B.value = lay(b, bu.rb.value); bu.sh.value = sh;
    bu.mixv.value = sameBg ? 0 : ease(clamp((t - 0.3) / 0.4)); bu.pan.value.set((vf - a.f) * SWING, (vf - b.f) * SWING);
    bu.blur.value = still ? 0 : clamp(Math.abs(move) * Math.abs(b.f - a.f) / (b.p - a.p) * SWING * 0.35, 0, 0.12);
    const pa = PLATES[a.bg]; const pb = PLATES[b.bg]; bu.nd.value.set(pa.nd, pb.nd); bu.drop.value.set(pa.drop || 0, pb.drop || 0);
    bu.drive.value = spin; bu.run.value = spin > 0.001 || b.spin ? (u.dist.value + 76) / 26 : 0; bu.dark.value = (a.dark || 0) + ((b.dark || 0) - (a.dark || 0)) * e;
    cu.wet.value = PLATES[a.bg].wet + (PLATES[b.bg].wet - PLATES[a.bg].wet) * bu.mixv.value;
    car.quaternion.copy(camera.quaternion); car.position.set(0, 0, 0);
    tmp.set(0, H * (0.5 - GROUND), 0).applyQuaternion(camera.quaternion); car.position.add(tmp);

    signs.forEach((s) => {
      const o = clamp((p - s.from) / 0.045) * clamp((s.to - p) / 0.035); s.m.visible = o > 0.002 && !!s.m.material.map; if (!s.m.visible) return;
      const back = 9; const vis = 2 * T * (D + back) * camera.aspect; const maxH = 2 * T * (D + back) * (portrait ? 0.125 : 0.3);
      const w = Math.min(vis * (portrait ? 0.88 : 0.8), maxH * s.ratio); const h = w / s.ratio;
      dirOf(s.f, 0, tmp); s.m.position.copy(tmp).multiplyScalar(-back);
      if (!portrait) { const side = KEY3.find((k) => k.f === s.f).x; s.m.position.x += -Math.cos((s.f / 36) * TAU) * side * vis * 0.96; s.m.position.z += Math.sin((s.f / 36) * TAU) * side * vis * 0.96; }
      s.m.position.y = (portrait ? 2.7 : 1.15) + h / 2 - (1 - ease(o)) * 1.4; s.m.rotation.y = (s.f / 36) * TAU; s.m.scale.set(w, h, 1); s.m.material.opacity = ease(o) * 0.96;
    });
    mirror.quaternion.copy(car.quaternion); tmp.set(0, -H * (0.5 - GROUND) - 0.02, 0).applyQuaternion(camera.quaternion); mirror.position.copy(tmp);
    const css = `#${u.line.value.getHexString(THREE.LinearSRGBColorSpace)}|#${u.line2.value.getHexString(THREE.LinearSRGBColorSpace)}`; if (css !== tint) { tint = css; onColour?.(...css.split('|')); }
    renderer.render(scene, camera);
    return p;
  };

  return {
    set: (v) => { target = clamp(v); }, draw, resize,
    dispose: () => {
      dead = true; clearTimeout(standIn); tex.forEach((t) => t?.dispose()); cu.steel.value.dispose(); blank.dispose();
      signs.forEach((s) => { s.m.material.map?.dispose(); s.m.material.dispose(); s.m.geometry.dispose(); });
      Object.values(plates).forEach((t) => t.dispose()); [land, car, mirror].forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); renderer.dispose();
    },
  };
}
