// Live layer of the perfume film: incense smoke, a veil of gold dust, ribbons of liquid gold and gold beads.
// Raw WebGL2, one transparent canvas over the bottle. Everything has a real depth, so whatever passes behind the
// bottle is hidden by its silhouette. World units: the bottle is 2 wide, its foot stands at y = -1.5.
const NOISE_SIZE = 256;

const HEAD = `#version 300 es
precision highp float;
uniform vec2 uC, uS; // clip position of world origin, clip units per world unit
uniform float uT, uA, uBeat; uniform vec4 uSil; // half width, cap lift, dpr·px per unit, unused
`;
const PROJ = `vec4 proj(vec3 p){ float k=13./(13.-p.z); vec2 q=(p.xy-vec2(0.,.35))*k+vec2(0.,.35); vP=vec3(q,p.z); return vec4(uC+q*uS,-p.z*.1*.999,1.); }`;
const SIL = `
bool hidden(vec3 p){ if(p.z>.05) return false; vec2 q=p.xy;
  if(abs(q.x)<uSil.x&&q.y>-1.56&&q.y<1.54) return true; if(abs(q.x)<.45&&q.y>1.5&&q.y<2.) return true; if(abs(q.x)<.2&&q.y>1.9&&q.y<2.42) return true;
  vec2 c=(q-vec2(0.,2.5+uSil.y))/vec2(.71,.54); return dot(c,c)<1.; }`;

const SMOKE_V = `${HEAD} uniform vec2 uSrc; out vec2 vQ;
void main(){ vec2 c=vec2(gl_VertexID&1,(gl_VertexID>>1)&1); vec2 w=mix(vec2(-1.15,-.15),vec2(2.35,3.1),c); vQ=w; gl_Position=vec4(uC+(uSrc+w)*uS,0.,1.); }`;
const SMOKE_F = `${HEAD} uniform vec2 uSrc; uniform sampler2D uN; uniform vec3 uCol; in vec2 vQ; out vec4 o; ${SIL}
void main(){
  vec2 q=vQ; if(hidden(vec3(q+uSrc,-.4))) discard; float h=q.y, t=uT;
  vec2 w1=texture(uN,vec2(q.x*.16+.1,q.y*.13-t*.028)).rg-.5, w2=texture(uN,vec2(q.x*.31+w1.y*.5,q.y*.24-t*.05)+w1*.35).ba-.5;
  float k=smoothstep(.0,1.3,h); vec2 p=q+(w1*1.7+w2*.75)*k;
  float cx=.42*h*smoothstep(-.1,.9,h)+.13*sin(h*2.6-t*.55)*k; float wd=.035+.30*pow(max(h,0.),1.15);
  float x=(p.x-cx)/wd; float env=exp(-x*x)*smoothstep(-.06,.05,h)*(1.-smoothstep(1.3,2.9,h));
  float n=texture(uN,vec2(p.x*.42-t*.006,p.y*.17-t*.036)).g; float f=1.-abs(2.*n-1.); float n2=texture(uN,vec2(p.x*.75+.4,p.y*.3-t*.05)).r; float f2=1.-abs(2.*n2-1.);
  // curling sheets: bright folded edges with a thin body between them
  float sheet=1.-abs(abs(x)-.75*k)*1.5; float d=env*(.10+.95*pow(f,7.)+.45*pow(f2,9.)*k+.42*pow(max(sheet,0.),3.)*(.4+n));
  d*=mix(1.9,.85,k); float a=clamp(d*uA,0.,.82); o=vec4(uCol*a,a*.72); }`;

// gold dust: a folded veil that winds around the bottle
const DUST_V = `${HEAD} in vec4 aS; in float aR; uniform float uSpin, uOpen; out vec3 vP; out vec3 vC; ${PROJ}
void main(){
  float s=aS.x, t=uT*.22; float lane=aS.y*30.; float v=mix((floor(lane)+.5)/30.,aS.y,step(.72,fract(aS.z*9.)))*2.-1.; /* most grains run in fine threads */ float w=floor(aS.w*3.); // three veils
  float th=s*6.2832*(1.05+.2*w)+w*2.1+uSpin+t*(.8+.3*w);
  float fold=.34*sin(s*9.+w*2.+t*2.)+.16*sin(s*21.-t*3.+w); float wave=.30*sin(th*2.+s*5.+t);
  float r=mix(.75,1.28+.34*w,uOpen)+(.30+.30*s)*v*cos(fold*3.+th)+.22*sin(s*13.+w*4.+t*1.6);
  float y=mix(-1.35,2.1+.35*w,s)+v*(.34+.22*sin(s*6.+w+t))+wave+fold*.6;
  vec3 p=vec3(cos(th)*r*1.22,y,sin(th)*r); p.x+=(p.x>0.?.5:-.5)*uOpen*uOpen*s*s*1.1;
  float far=pow(aR,16.); p+=(vec3(fract(aS.z*17.),fract(aS.z*71.),fract(aS.z*133.))-.5)*(.022+1.7*far);
  gl_Position=proj(p); float edge=pow(abs(v),4.); float tw=.55+.45*sin(uT*2.4+aS.z*80.);
  float big=step(.988,aR)*tw; gl_PointSize=uSil.z*(.0095+.010*aR*aR+.026*big)*(13./(13.-p.z)); 
  float b=(.34+1.25*edge+.75*smoothstep(.2,1.,sin(s*17.+v*3.5+w*9.-t*2.)))*(.55+.45*tw)*(1.-.7*far)+big*1.2; float born=smoothstep(0.,.25,uOpen*1.35-s*.55-.1*aR);
  vC=mix(vec3(1.,.50,.12),vec3(1.,.84,.48),clamp(edge+big,0.,1.))*b*uA*born*(p.z<0.?.75:1.); }`;
const DUST_F = `${HEAD} in vec3 vP; in vec3 vC; out vec4 o; ${SIL}
void main(){ if(hidden(vP)) discard; vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; float g=(1.-d)*(1.-d); o=vec4(vC*g,g*.16*vC.r); }`;

// ribbons of liquid gold: swept tubes, flattened and twisted
const RIB_V = `${HEAD} in vec3 aG; uniform float uGo; out vec3 vP, vN; out vec2 vI; ${PROJ}
vec3 path(float s, float i){ float c=s-.5; float g=exp(-c*c/(.030+.012*i)); float a=c*15.+i*2.3+uT*.12; float t=uT*.5;
  vec3 far=vec3(c*12.,.55+.95*sin(s*8.+i*1.9+t*.7)*(.5+abs(c))+(i-1.8)*.42+c*(i<1.5?1.6:-1.2),-.5+1.3*sin(s*6.+i*2.));
  vec3 near=vec3(sin(a)*(1.42+.16*i),-.55+.62*i*.8+c*3.2+.22*sin(a*.5+t),cos(a)*(1.25+.1*i)); return mix(far,near,smoothstep(.05,.75,g)); }
void main(){ float s=aG.x, i=aG.z, ph=aG.y; vec3 p=path(s,i), q=path(s+.003,i); vec3 T=normalize(q-p); vec3 U=normalize(cross(T,vec3(.15,1.,.2))), V=cross(T,U);
  float tw=s*9.+i*2.+uT*.25; vec3 A=U*cos(tw)+V*sin(tw), B=V*cos(tw)-U*sin(tw);
  float head=uGo*2.1-i*.09, tail=head-1.05; float k=smoothstep(tail,tail+.45,s)*(1.-smoothstep(head-.22,head,s));
  float R=(.085+.12*pow(.5+.5*sin(s*13.+i*3.-uT*.6),2.))*(i<2.5?1.:.42)*k; float ca=cos(ph), sa=sin(ph);
  p+=(A*ca*R*1.45+B*sa*R*.48); vN=normalize(A*ca*.48+B*sa*1.45); vI=vec2(i,k); gl_Position=proj(p); if(k<.02) gl_Position=vec4(2.,2.,2.,1.); }`;
const RIB_F = `${HEAD} in vec3 vP, vN; in vec2 vI; out vec4 o; ${SIL}
void main(){ if(hidden(vP)) discard; vec3 n=normalize(vN); if(n.z<0.) n=-n; vec3 r=reflect(vec3(0.,0.,-1.),n); float f=pow(1.-n.z,2.5);
  float sky=smoothstep(-.1,.9,r.y), key=pow(max(dot(r,normalize(vec3(-.5,.7,.55))),0.),22.), rim=pow(max(dot(r,normalize(vec3(.8,.15,.3))),0.),9.), band=smoothstep(.10,.0,abs(r.y-.22))*.55;
  bool gold=vI.x>1.5; vec3 base=gold?vec3(.80,.43,.10):vec3(.62,.21,.025); vec3 hi=gold?vec3(1.,.80,.42):vec3(1.,.58,.20);
  vec3 c=base*(.42+.85*sky)+hi*(key*1.5+rim*.75+band+f*.55); float a=uA*(gold?.96:mix(.74,.97,f+key))*smoothstep(.02,.22,vI.y); o=vec4(min(c,1.2)*a,a); }`;

// beads of gold thrown off the bottle
const BEAD_V = `${HEAD} in vec4 aS; in float aR; uniform float uGo; out vec3 vP; out vec2 vB; ${PROJ}
void main(){ float a=aS.x*6.2832, o=smoothstep(0.,1.,uGo); vec3 d=vec3(cos(a)*(1.3+2.9*aS.y),.9+sin(a)*1.0+1.5*aS.z,sin(a*1.7+aS.w*6.)*1.6);
  vec3 p=mix(vec3(0.,.4,0.),d,1.-pow(1.-o,3.)); p.y+=.07*sin(uT*.6+aS.w*20.)-.25*o*aS.y; p.x+=.05*cos(uT*.4+aS.z*20.);
  gl_Position=proj(p); float bl=step(.88,aR); float R=mix(.028+.058*aR*aR,.15,bl); vB=vec2(bl,smoothstep(0.,.2,uGo)); gl_PointSize=uSil.z*R*2.*(13./(13.-p.z)); }`;
const BEAD_F = `${HEAD} in vec3 vP; in vec2 vB; out vec4 o; ${SIL}
void main(){ if(hidden(vP)) discard; vec2 q=gl_PointCoord*2.-1.; q.y=-q.y; float d=dot(q,q); if(d>1.) discard; float A=uA*vB.y;
  if(vB.x>.5){ float g=(1.-smoothstep(.2,1.,d))*.22*A; o=vec4(vec3(1.,.68,.28)*g,g*.4); return; }
  vec3 n=vec3(q,sqrt(1.-d)), r=reflect(vec3(0.,0.,-1.),n); float key=pow(max(dot(r,normalize(vec3(-.5,.7,.5))),0.),26.), band=smoothstep(.2,.0,abs(r.y-.05))*.35, rim=pow(1.-n.z,2.);
  vec3 c=vec3(.78,.43,.11)*(.30+.95*smoothstep(-.6,.8,r.y))+vec3(1.,.82,.48)*(key*1.7+band+rim*.5); float a=(1.-smoothstep(.86,1.,d))*A; o=vec4(min(c,1.1)*a,a); }`;

// tileable value noise, four independent channels
function noiseTexture(gl) {
  const S = NOISE_SIZE; const px = new Uint8Array(S * S * 4); let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let c = 0; c < 4; c += 1) {
    const acc = new Float32Array(S * S); let amp = 0.5;
    for (let cells = 4; cells <= 64; cells *= 2) {
      const g = Float32Array.from({ length: cells * cells }, rnd); const st = cells / S;
      for (let y = 0; y < S; y += 1) { const fy = y * st; const j = Math.floor(fy); let v = fy - j; v = v * v * (3 - 2 * v); const j1 = (j + 1) % cells; for (let x = 0; x < S; x += 1) { const fx = x * st; const i = Math.floor(fx); let u = fx - i; u = u * u * (3 - 2 * u); const i1 = (i + 1) % cells; const a = g[j * cells + i], b = g[j * cells + i1], d = g[j1 * cells + i], e = g[j1 * cells + i1]; const p = a + (b - a) * u; acc[y * S + x] += amp * (p + (d + (e - d) * u - p) * v); } }
      amp *= 0.5;
    }
    for (let i = 0; i < S * S; i += 1) px[i * 4 + c] = Math.max(0, Math.min(255, ((acc[i] / 0.97 - 0.5) * 1.35 + 0.5) * 255));
  }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); return t;
}

export function createFx(canvas, { light = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: !light, powerPreference: 'low-power' });
  if (!gl) return null;
  const build = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); p.log = p.log || []; p.log.push(s); }); ['aS', 'aR', 'aG'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
  const progs = { smoke: build(SMOKE_V, SMOKE_F), dust: build(DUST_V, DUST_F), rib: build(RIB_V, RIB_F), bead: build(BEAD_V, BEAD_F) };
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  const vao = (fn) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); fn(); gl.bindVertexArray(null); return a; };
  const attr = (loc, size, data) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); };
  let s0 = 11; const rnd = () => { s0 = (Math.imul(s0, 48271) >>> 0) % 2147483647; return s0 / 2147483647; }; const seeds = (n, k) => Float32Array.from({ length: n * k }, rnd);
  const N = light ? 14000 : 36000; const BEADS = 34; const SEG = light ? 150 : 260; const SIDES = light ? 12 : 18; const RIBS = 5;
  const dustSeeds = seeds(N, 4); for (let i = 0; i < N; i += 1) if (i % 3) dustSeeds[i * 4 + 1] = 0.5 - 0.5 * Math.cos(dustSeeds[i * 4 + 1] * Math.PI); // crowd the folds at the edges of each veil
  const empty = vao(() => {}); const dust = vao(() => { attr(0, 4, dustSeeds); attr(1, 1, seeds(N, 1)); }); const bead = vao(() => { attr(0, 4, seeds(BEADS, 4)); attr(1, 1, seeds(BEADS, 1)); });
  let count = 0;
  const rib = vao(() => { const v = []; const ix = []; for (let r = 0; r < RIBS; r += 1) for (let i = 0; i <= SEG; i += 1) for (let j = 0; j <= SIDES; j += 1) { v.push(i / SEG, (j / SIDES) * Math.PI * 2, r); if (i < SEG && j < SIDES) { const a = r * (SEG + 1) * (SIDES + 1) + i * (SIDES + 1) + j; ix.push(a, a + 1, a + SIDES + 1, a + 1, a + SIDES + 2, a + SIDES + 1); } } attr(2, 3, new Float32Array(v)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); count = ix.length; });
  const noise = noiseTexture(gl); let ready = false; let dirty = true;
  const use = (g, v, A) => { gl.useProgram(g.p); gl.uniform2f(g.u('uC'), v.cx, v.cy); gl.uniform2f(g.u('uS'), v.sx, v.sy); gl.uniform1f(g.u('uT'), v.t); gl.uniform1f(g.u('uA'), A); gl.uniform4f(g.u('uSil'), v.half, v.lift, v.px, 0); };
  return {
    ready() { // asks the driver without blocking the page
      if (ready) return true; const list = Object.values(progs); if (ext && !list.every((g) => gl.getProgramParameter(g.p, ext.COMPLETION_STATUS_KHR))) return false;
      list.forEach((g) => { if (!gl.getProgramParameter(g.p, gl.LINK_STATUS) && !gl.isContextLost()) console.warn('perfume fx', gl.getProgramInfoLog(g.p), ...g.p.log.map((s) => gl.getShaderInfoLog(s))); }); ready = true; return true;
    },
    // v: view (cx, cy, sx, sy, px, half, lift, t) · e: effect strengths
    draw(v, e) {
      const on = e.smoke > 0.004 || e.dust > 0.004 || e.rib > 0.004 || e.bead > 0.004; if (!on && !dirty) return; dirty = on;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!on) return; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (e.smoke > 0.004) { const g = progs.smoke; use(g, v, e.smoke); gl.uniform2f(g.u('uSrc'), e.srcX, e.srcY); gl.uniform3f(g.u('uCol'), ...e.smokeCol); gl.bindTexture(gl.TEXTURE_2D, noise); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      if (e.dust > 0.004) { const g = progs.dust; use(g, v, e.dust); gl.uniform1f(g.u('uSpin'), e.spin); gl.uniform1f(g.u('uOpen'), e.open); gl.bindVertexArray(dust); gl.drawArrays(gl.POINTS, 0, N); }
      if (e.rib > 0.004) { const g = progs.rib; use(g, v, e.rib); gl.uniform1f(g.u('uGo'), e.go); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(rib); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); gl.disable(gl.DEPTH_TEST); }
      if (e.bead > 0.004) { const g = progs.bead; use(g, v, e.bead); gl.uniform1f(g.u('uGo'), e.beadGo); gl.bindVertexArray(bead); gl.drawArrays(gl.POINTS, 0, BEADS); }
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
