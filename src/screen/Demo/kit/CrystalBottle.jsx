// A cut-crystal perfume flacon, ray-traced live in a WebGL2 fragment shader (no 3D library needed).
// Every pixel follows its light ray through the faceted glass, the liquid and the stopper with real
// refraction, total internal reflection and colour absorption — that is what gives it the photo look.
//
// Bottle, inner chamber and stopper are convex solids built from 13 pairs of parallel planes, so a ray test
// is 13 cheap "slab" checks, and the cut-crystal flacon can morph into the square black-cap one just by
// blending plane distances.
import { useEffect, useRef } from 'react';
import { reduced } from './demoKit';

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

// scene=true also draws the backdrop (used to bake the still images); the live page only traces the bottle
const frag = (scene) => `#version 300 es
${scene ? '#define SCENE' : ''}
precision highp float;
out vec4 o;
uniform vec2 uRes; uniform float uT, uYaw, uPitch, uTilt, uZoom, uLevel, uCapBlack, uTone, uLift, uSub, uDrops;
uniform vec2 uShift, uJit, uCtr, uHalf; uniform float uShow, uVig;
uniform vec3 uLiq, uSkyA, uSkyB, uFloor, uGlow;
uniform float uD[39]; // 13 plane distances each: body glass, inner chamber, stopper
uniform vec4 uNeck; // collar y0, y1, radius, stopper centre y

const int N = 13;
const vec3 NN[13] = vec3[13](
  vec3(1.,0.,0.), vec3(0.,1.,0.), vec3(0.,0.,1.),
  vec3(.6,0.,.8), vec3(-.6,0.,.8),
  vec3(.7071,.7071,0.), vec3(-.7071,.7071,0.),
  vec3(0.,.6,.8), vec3(0.,-.6,.8),
  vec3(.5,.55,.669), vec3(-.5,.55,.669), vec3(.5,-.55,.669), vec3(-.5,-.55,.669));

mat3 gR; // object -> world
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+17.; a*=.5; } return s; }

// soft rectangular light in direction space
float box(vec3 d, vec3 c, vec2 s, float k){ vec3 f=normalize(c); vec3 r=normalize(cross(vec3(0,1,0),f)); vec3 u=cross(f,r);
  float w=dot(d,f); if(w<=0.) return 0.; vec2 q=abs(vec2(dot(d,r),dot(d,u))/w)-s; return (1.-smoothstep(-k,k,q.x))*(1.-smoothstep(-k,k,q.y)); }

// studio the glass reflects and refracts: golden sky, bright floor, softboxes and black flags for contrast
vec3 env(vec3 d){
  d=normalize(d-vec3(uShift.x*.106,0.,0.)); // the studio follows the bottle across the stage
  float h = d.y;
  vec3 c = mix(uSkyB, uSkyA, smoothstep(-.1,.75,h));
  c += uGlow*.95*exp(-18.*(h+.06)*(h+.06))*(.55+.45*smoothstep(.6,-1.,d.z));
  c = mix(c, uFloor*(1.1+.5*smoothstep(-.9,-.2,h)), smoothstep(-.08,-.3,h));
  c += uGlow*.55*exp(-5.*dot(d.xy-vec2(0.,.08),d.xy-vec2(0.,.08)))*step(d.z,0.);
  // black flags: give every facet a dark neighbour, like a product photographer would
  c *= 1.-.86*box(d, vec3(.95,.1,-.55), vec2(.26,1.5), .07);
  c *= 1.-.86*box(d, vec3(-.95,.1,-.5), vec2(.24,1.5), .07);
  c *= 1.-.72*box(d, vec3(.1,1.,-.35), vec2(.9,.22), .08);
  c *= 1.-.8*box(d, vec3(0.,.1,1.), vec2(.55,.9), .25);
  // lights
  c += vec3(1.,.95,.86)*5.2*box(d, vec3(-.8,.75,.55), vec2(.3,.42), .05);
  c += vec3(1.,.92,.78)*3.6*box(d, vec3(1.,.35,.42), vec2(.1,.85), .04);
  c += vec3(1.,.9,.72)*2.4*box(d, vec3(-.35,.25,-1.), vec2(.14,.5), .12);
  c += vec3(1.,.97,.9)*2.2*box(d, vec3(.45,1.,-.1), vec2(.16,.16), .06);
  return c;
}

// k: 0 body, 1 chamber, 2 stopper
bool slabs(int k, vec3 ro, vec3 rd, out float tn, out float tf, out vec3 nn, out vec3 nf, out float edge){
  tn=-1e9; tf=1e9; nn=vec3(0); nf=vec3(0); float t2=-1e9; vec3 n2=vec3(0); bool miss=false;
  for(int i=0;i<N;i++){
    vec3 m=NN[i]; float d=uD[k*13+i], b=dot(m,rd), a=dot(m,ro);
    b=abs(b)<1e-5?1e-5:b;
    float s=b>0.?1.:-1.; float t0=(-s*d-a)/b, t1=(s*d-a)/b;
    if(t0>tn){ t2=tn; n2=nn; tn=t0; nn=-s*m; } else if(t0>t2){ t2=t0; n2=-s*m; }
    if(t1<tf){ tf=t1; nf=s*m; }
  }
  // tiny rounded bevel where two facets meet
  edge=1.-smoothstep(0.,.03,(tn-t2)*abs(dot(nn,rd))); nn=normalize(nn+n2*edge*.5);
  return tn<=tf;
}
// capped cylinder around y
bool cyl(vec3 ro, vec3 rd, float r, float y0, float y1, out float t, out vec3 n){
  t=1e9; float a=dot(rd.xz,rd.xz), b=dot(ro.xz,rd.xz), c=dot(ro.xz,ro.xz)-r*r, h=b*b-a*c;
  if(h>0.){ float q=(-b-sqrt(h))/a; float y=ro.y+q*rd.y; if(q>1e-4&&y>y0&&y<y1){ t=q; n=vec3((ro.xz+q*rd.xz)/r,0.).xzy; } }
  for(int k=0;k<2;k++){ float yy=k==0?y0:y1; float q=(yy-ro.y)/rd.y; vec2 x=ro.xz+q*rd.xz; if(q>1e-4&&q<t&&dot(x,x)<r*r){ t=q; n=vec3(0.,k==0?-1.:1.,0.); } }
  return t<1e8;
}
float fres(float c, float r0){ c=clamp(1.-c,0.,1.); float c2=c*c; return r0+(1.-r0)*c2*c2*c; }

const vec3 GOLD=vec3(1.,.74,.36);

// One loop, one call site each for planes, cylinders and studio light: keeps the Windows shader compiler fast.
vec3 trace(vec3 ro, vec3 rd, out float hit){
  vec3 col=vec3(0), thr=vec3(1); hit=0.;
  int med=0; // 0 air, 1 body glass, 2 chamber, 3 stopper
  vec3 absorb=-log(clamp(uLiq,vec3(.02),vec3(.995)))*1.15;
  const float IG=1.5, IL=1.36;
  for(int i=0;i<11;i++){
    // ── nearest solid surface
    float tb=1e8, ed=0.; vec3 nb=vec3(0); int what=0; // 1 body in, 2 stopper in, 3 chamber in, 4 exit, 5 liquid top, 6+ cylinders
    for(int k=0;k<3;k++){
      bool skip = med==0?k==1 : med==1?k==2 : med==2?k!=1 : k!=2;
      if(skip) continue;
      float tn,tf,e; vec3 nn,nf; bool h=slabs(k,ro-vec3(0.,k==2?uNeck.w:0.,0.),rd,tn,tf,nn,nf,e);
      bool inside = (med==1&&k==0)||(med==2)||(med==3);
      if(inside){ if(tf<tb){ tb=tf; nb=-nf; what=4; ed=0.; } }
      else if(h&&tn>1e-3&&tn<tb){ tb=tn; nb=nn; ed=e; what=k==0?1:(k==2?2:3); }
    }
    bool liq=ro.y<uLevel;
    if(med==2){ float ts=(uLevel-ro.y)/rd.y; if(ts>1e-3&&ts<tb){ tb=ts; nb=vec3(0.,rd.y>0.?-1.:1.,0.); what=5; } }
    for(int k=0;k<6;k++){ // 0-2 collar, 3 neck insert, 4 sprayer core, 5 dip tube
      int need=k<3?0:(k==3?1:(k==4?3:2)); if(need!=med) continue;
      float r=k==0?uNeck.z:k==1?uNeck.z*1.17:k==2?uNeck.z*1.08:k==3?uNeck.z*.8:k==4?uNeck.z*.42:.028;
      float a=k==0?uNeck.x:k==1?uNeck.x-.02:k==2?uNeck.y-.06:k==3?uD[14]-.02:k==4?uNeck.y-.05:-uD[14]*.94;
      float b=k==0?uNeck.y:k==1?uNeck.x+.075:k==2?uNeck.y+.01:k==3?uD[1]+.05:k==4?uNeck.w+uD[27]*.35:uD[14];
      float tc; vec3 nc; if(cyl(ro,rd,r,a,b,tc,nc)&&tc<tb){ tb=tc; nb=nc; what=6+k; ed=0.; }
    }
    // ── what happens to the light there
    vec3 ld=rd, lw=vec3(0); bool done=false; vec3 p=ro+rd*tb;
    if(what==0){ if(i==0) return vec3(0); lw=thr; done=true; }
    else {
      hit=1.;
      if(med==1||med==3) thr*=exp(-tb*vec3(.035,.045,.08)); else if(med==2&&liq) thr*=exp(-tb*absorb);
      bool black = what==2&&uCapBlack>.5;
      if(what>=6&&what<=10){ // gold, with fine knurling on the collar
        vec3 n=nb; if(what==6&&abs(n.y)<.5&&p.y>uNeck.x+.08&&p.y<uNeck.y-.07){ float a=atan(p.z,p.x); n=normalize(n+vec3(-sin(a),0.,cos(a))*.1*sin(a*110.)); }
        ld=reflect(rd,n); lw=thr*GOLD*1.1*(what<9?.5+.5*smoothstep(uNeck.x,uNeck.x+.2,p.y):.85); done=true;
      } else if(what==11){ // dip tube: translucent, catches a highlight
        float g=pow(1.-abs(dot(nb,rd)),2.); ld=reflect(rd,nb); lw=thr*(.1+.5*g); thr*=mix(.86,.45,g); ro=p+rd*.06;
      } else if(black){ // lacquered black cap with a gold edge line
        float f=fres(-dot(nb,rd),.06); ld=reflect(rd,nb); col+=thr*vec3(.01,.008,.006); lw=thr*mix(vec3(f),GOLD*1.1,ed*.9); done=true;
      } else {
        float ia=med==0?1.:(med==2?(liq?IL:1.):IG), ib;
        if(what==1||what==2) ib=IG; else if(what==3) ib=p.y<uLevel?IL:1.; else if(what==5) ib=liq?1.:IL; else ib=med==2?IG:1.;
        vec3 r=refract(rd,nb,ia/ib);
        if(dot(r,r)<.5){ rd=reflect(rd,nb); ro=p+rd*2e-3; } // total internal reflection
        else {
          float q=(ia-ib)/(ia+ib); float f=fres(ia>ib?-dot(r,nb):-dot(nb,rd),q*q);
          ld=reflect(rd,nb); lw=thr*f*(1.+ed*1.2)*(med==0?1.:.6); thr*=1.-f; rd=r; ro=p+rd*2e-3;
          med = what==1?1 : what==2?3 : what==3?2 : what==5?2 : (med==2?1:0);
        }
      }
    }
    if(lw.x+lw.y+lw.z>.002) col+=lw*env(gR*ld);
    if(done) return col;
    if(thr.x+thr.y+thr.z<.01) return col;
  }
  return col;
}

#ifdef SCENE
// backdrop the camera sees: light rays, sparkling sand, caustic glow and bottle shadow
vec3 backdrop(vec3 ro, vec3 rd, vec2 uv, vec2 c){
  float fy=-1.62; vec3 col;
  float hz=rd.y;
  col=mix(uSkyB,uSkyA,smoothstep(-.12,.42,hz));
  // soft studio clouds + diagonal light shafts from the upper left
  col*=.82+.36*fbm(uv*1.3+vec2(uT*.015,3.));
  vec2 q=uv-vec2(-1.5,1.35); float an=atan(q.y,q.x);
  float sh=fbm(vec2(an*5.,uT*.04))*.8+.35*noise(vec2(an*17.,uT*.06));
  col+=uGlow*.5*sh*exp(-length(q)*.55);
  col+=uGlow*.9*exp(-pow((hz+.1)*9.,2.))*exp(-pow((uv.x-c.x)*.7,2.));
  col+=uGlow*.5*exp(-dot((uv-c)*vec2(.9,1.),(uv-c)*vec2(.9,1.))*1.5);
  if(rd.y<0.){
    float t=(fy-ro.y)/rd.y; vec3 p=ro+rd*t; vec2 x=p.xz-vec2(uShift.x,0.);
    float far=smoothstep(22.,5.,t);
    float d1=fbm(x*vec2(.34,.5)+4.+.6*fbm(x*.5)), d2=mix(.47,fbm(x*vec2(2.1,4.2)),smoothstep(14.,3.5,t-4.));
    vec2 hp=x*vec2(.5,.8)+4.; float slope=fbm(hp+vec2(-.16,-.1))-fbm(hp+vec2(.16,.1));
    vec3 f=uFloor*(.36+.62*d1+.36*d2)*(1.+1.5*slope*far); f+=uGlow*.5*max(slope,0.)*far;
    float g=noise(x*70.)*noise(x*37.+9.); f*=.86+.4*g*far;
    // light pooling around the bottle, its shadow falling to the viewer and the caustic inside it
    float r=length(x*vec2(.8,1.05));
    f+=uGlow*1.5*exp(-r*r*.55);
    float w=1.+x.y*.34; float sd=(1.-smoothstep(w*.72,w*1.12,abs(x.x)))*smoothstep(-.15,.35,x.y)*smoothstep(5.4,1.4,x.y);
    f*=1.-.72*sd;
    vec2 cu=x*vec2(2.6,1.7)+vec2(0.,-uT*.06); float ca=pow(1.-abs(2.*fbm(cu)-1.),7.);
    f+=mix(uGlow,uLiq,.45)*3.4*ca*exp(-pow(x.x*1.35,2.))*exp(-pow((x.y-1.1)*.85,2.));
    f+=vec3(1.,.93,.8)*2.6*exp(-pow(x.x*2.3,2.)-pow((x.y-.36)*4.5,2.));
    // glitter
    vec2 gi=floor(x*34.); float s=hash(gi); float tw=.5+.5*sin(uT*2.+s*90.);
    vec2 gf=fract(x*34.)-.5; f+=step(.965,s)*tw*smoothstep(.36,.0,length(gf))*uGlow*2.6*smoothstep(12.,3.,t);
    col=mix(col,f,smoothstep(.0,-.13,rd.y));
  }
  return col*(1.-uVig*smoothstep(.45,1.9,length((uv-c*.7)*vec2(.8,1.1))));
}

// floating beads and out-of-focus bokeh, drawn over / behind the bottle
void beads(vec2 uv, float front, inout vec3 col){
  for(int i=0;i<16;i++){
    float k=float(i)+front*31.; float a=hash(vec2(k,1.7)), b=hash(vec2(k,5.1)), s=hash(vec2(k,9.3));
    vec2 c=vec2((a-.5)*3.6, fract(b+uT*(.006+.012*s))*2.5-1.2); c.x+=.05*sin(uT*.4+k);
    if(uShift.x>1.&&c.x<.25&&abs(c.y)<.5) continue; // keep the copy readable
    float blur=hash(vec2(k,3.3));
    if(blur>.55){ float r=.02+.055*s*s; float d=length(uv-c); col+=uGlow*(.22+.5*front*s)*uDrops*(1.-smoothstep(r*.6,r,d))*(.65+.5*smoothstep(0.,r,d)); }
    else { float r=.008+.026*s; vec2 q=(uv-c)/r; float d=dot(q,q); if(d<1.){ float z=sqrt(1.-d); vec3 n=vec3(q,z);
        vec3 v=refract(vec3(0,0,-1),n,.75); vec3 e=env(normalize(vec3(-v.x*1.8,-v.y*1.8,-1.)))*.75;
        float f=fres(z,.05); e=mix(e,env(reflect(vec3(0,0,-1),n)),f); e+=vec3(1.,.96,.85)*2.4*smoothstep(.16,.02,length(q-vec2(-.35,.42)));
        col=mix(col,e,(1.-smoothstep(.82,1.,d))*uDrops); } }
  }
}

#endif

const float FL=3.1;
void cam(out vec3 ro, out vec3 f, out vec3 r, out vec3 u){
  ro=vec3(0.,.55,9.2/uZoom); f=normalize(-ro); r=normalize(cross(f,vec3(0,1,0))); u=cross(r,f); }
vec4 shade(vec2 fc){
  vec3 ro,f,r,u; cam(ro,f,r,u);
#ifdef SCENE
  vec2 uv=(fc*2.-uRes)/min(uRes.y,uRes.x*1.25);
#else
  vec2 uv=uCtr+(fc/uRes*2.-1.)*uHalf;
#endif
  vec3 rd=normalize(f*FL+r*uv.x+u*uv.y);
  vec3 bc=vec3(uShift.x,uShift.y+uLift,0.);
  vec4 col=vec4(0);
#ifdef SCENE
  vec3 cp=bc-ro; vec3 bg=backdrop(ro,rd,uv,vec2(dot(cp,r),dot(cp,u))/dot(cp,f)*FL); beads(uv,0.,bg); col=vec4(bg,1.);
#endif
  if(uShow>.5){
    mat3 iR=transpose(gR); vec3 lo=iR*(ro-bc), ld=iR*rd, q=lo-vec3(0,.42,0);
    float b=dot(q,ld), h=b*b-dot(q,q)+4.2;
    if(h>0.){ float hit; vec3 c=trace(lo,ld,hit); if(hit>.5) col=vec4(c,1.); }
  }
#ifdef SCENE
  beads(uv,1.,col.rgb);
#endif
  return col;
}
vec3 tonemap(vec3 x){ x*=uTone; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  float cy=cos(uYaw), sy=sin(uYaw), cx=cos(uPitch), sx=sin(uPitch), cz=cos(uTilt), sz=sin(uTilt);
  mat3 Ry=mat3(cy,0,-sy, 0,1,0, sy,0,cy), Rx=mat3(1,0,0, 0,cx,sx, 0,-sx,cx), Rz=mat3(cz,sz,0, -sz,cz,0, 0,0,1);
  gR=Rz*Rx*Ry;
  vec4 c=vec4(0); int n=int(uSub);
  for(int i=0;i<n;i++) for(int j=0;j<n;j++){ vec2 q=(vec2(float(i),float(j))+.5)/float(n)-.5; vec4 k=shade(gl_FragCoord.xy+q+uJit); c+=vec4(pow(tonemap(k.rgb),vec3(1./2.2))*k.a,k.a); }
  o=c/float(n*n);
}`;

// present pass: average the accumulated samples, smooth edges while the image is still rough
const POST = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex; uniform vec2 uRes, uOut; uniform float uN, uAA;
vec4 T(vec2 u){ return texture(uTex,u)/uN; }
float L(vec4 c){ return dot(c.rgb,vec3(.299,.587,.114)); }
void main(){
  vec2 uv=gl_FragCoord.xy/uOut, px=1./uRes; vec4 m=T(uv);
  if(uAA>.5){
    float nw=L(T(uv+vec2(-1,1)*px)), ne=L(T(uv+px)), sw=L(T(uv-px)), se=L(T(uv+vec2(1,-1)*px)), c=L(m);
    float lo=min(c,min(min(nw,ne),min(sw,se))), hi=max(c,max(max(nw,ne),max(sw,se)));
    if(hi-lo>.05){ vec2 d=vec2((nw+ne)-(sw+se),(nw+sw)-(ne+se));
      d=clamp(d/(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03125,.0078)),-6.,6.)*px;
      vec4 a=.5*(T(uv-d/6.)+T(uv+d/6.)), b=a*.5+.25*(T(uv-d*.5)+T(uv+d*.5)); float l=L(b); m=(l<lo||l>hi)?a:b; }
  }
  o=m;
}`;

const lin = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2); };
const mix = (a, b, k) => a + (b - a) * k;

//                  x     y     z    chamfer(2)   corner cut(2)  front bevel(2)  gem corners(4)
const CRYSTAL = {
  o: [1.02, 1.2, 0.62, 0.86, 0.86, 1.30, 1.30, 1.06, 1.06, 1.30, 1.30, 1.30, 1.30],
  i: [0.74, 0.96, 0.40, 0.62, 0.62, 1.02, 1.02, 0.82, 0.82, 1.00, 1.00, 1.00, 1.00],
  s: [0.72, 0.32, 0.50, 0.64, 0.64, 0.60, 0.60, 0.50, 0.50, 0.585, 0.585, 0.585, 0.585],
  neck: [1.18, 1.5, 0.36, 1.83], black: 0,
};
const SQUARE = {
  o: [1.0, 1.1, 0.56, 0.99, 0.99, 1.40, 1.40, 1.04, 1.04, 1.36, 1.36, 1.36, 1.36],
  i: [0.86, 0.90, 0.42, 0.80, 0.80, 1.16, 1.16, 0.82, 0.82, 1.10, 1.10, 1.10, 1.10],
  s: [0.70, 0.19, 0.44, 0.75, 0.75, 0.60, 0.60, 0.445, 0.445, 0.70, 0.70, 0.70, 0.70],
  neck: [1.08, 1.46, 0.35, 1.64], black: 1,
};
export const MOODS = {
  gold: { skyA: '#7d5f3c', skyB: '#e0a052', floor: '#c98030', glow: '#ffc274', tone: 0.66, vig: 0.5 },
  white: { skyA: '#f6efe3', skyB: '#fff9ee', floor: '#fbeed6', glow: '#ffe0a8', tone: 0.98, vig: 0.1 },
  black: { skyA: '#040302', skyB: '#0d0804', floor: '#241505', glow: '#a3682a', tone: 0.92, vig: 0.85 },
};

// where the bottle stands in the baked 16:10 backdrops, and the box (in view units) that always contains it
const STAND = { x: 1.95, y: -0.28 };
const HALF = [0.5, 0.7];
const CAM_Y = 0.55; const CAM_Z = 9.2; const FL = 3.1;
export const project = (x, y) => { // world point (z=0) → view units, -1..1 over the backdrop height
  const l = Math.hypot(CAM_Y, CAM_Z); const f = [-CAM_Y / l, -CAM_Z / l]; // forward (y,z)
  const dy = y - CAM_Y; const depth = dy * f[0] + -CAM_Z * f[1];
  return [(x / depth) * FL, ((dy * -f[1] + -CAM_Z * f[0]) / depth) * FL];
};

/** Low-level renderer. `scene: true` includes the backdrop — used to bake /images/demo/perfume-*.webp. */
export function createBottle(canvas, { scene = false } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: !scene, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  gl.getExtension('OES_texture_float_linear');
  const make = (fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s); });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    const cache = {};
    return { p, u: (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))) };
  };
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  const main = make(frag(scene)); const post = make(POST);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const target = () => ({ tex: gl.createTexture(), fb: gl.createFramebuffer(), w: 0, h: 0 });
  const fit = (r, w, h) => {
    if (r.w === w && r.h === h) return;
    r.w = w; r.h = h; gl.bindTexture(gl.TEXTURE_2D, r.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, r.tex, 0);
  };
  const quick = target(); const fine = target();
  const uniforms = (s, w, h, jx, jy) => {
    gl.useProgram(main.p);
    const f = (n, v) => gl.uniform1f(main.u(n), v);
    const k = s.morph || 0; const blend = (a, b) => new Float32Array(a.map((v, i) => mix(v, b[i], k)));
    gl.uniform1fv(main.u('uD[0]'), blend([...CRYSTAL.o, ...CRYSTAL.i, ...CRYSTAL.s], [...SQUARE.o, ...SQUARE.i, ...SQUARE.s]));
    gl.uniform4fv(main.u('uNeck'), blend(CRYSTAL.neck, SQUARE.neck)); f('uCapBlack', k > 0.5 ? 1 : 0);
    const x = s.x || 0; const y = s.y ?? STAND.y; const c = project(x, y + 0.42);
    gl.uniform2f(main.u('uRes'), w, h); gl.uniform2f(main.u('uShift'), x, y); gl.uniform2f(main.u('uJit'), jx, jy);
    gl.uniform2f(main.u('uCtr'), c[0], c[1]); gl.uniform2f(main.u('uHalf'), HALF[0], HALF[1]);
    f('uShow', s.show === false ? 0 : 1); f('uT', s.t || 0); f('uYaw', s.yaw || 0); f('uPitch', s.pitch || 0); f('uTilt', s.tilt || 0); f('uZoom', s.zoom || 1);
    f('uLevel', s.level ?? 0.62); f('uLift', 0); f('uSub', s.sub || 1); f('uDrops', s.drops ?? 1); f('uTone', s.mood.tone); f('uVig', s.mood.vig);
    gl.uniform3fv(main.u('uLiq'), s.liquid);
    ['SkyA', 'SkyB', 'Floor', 'Glow'].forEach((n) => gl.uniform3fv(main.u(`u${n}`), s.mood[n[0].toLowerCase() + n.slice(1)]));
  };
  const present = (r, n, aa) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(post.p);
    gl.bindTexture(gl.TEXTURE_2D, r.tex); gl.uniform1i(post.u('uTex'), 0); gl.uniform1f(post.u('uN'), n); gl.uniform1f(post.u('uAA'), aa ? 1 : 0);
    gl.uniform2f(post.u('uRes'), r.w, r.h); gl.uniform2f(post.u('uOut'), canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const size = (k) => [Math.max(2, Math.round(canvas.width * k)), Math.max(2, Math.round(canvas.height * k))];
  // back-pressure: never queue more work while the GPU is still busy with the last piece (integrated GPUs get reset otherwise)
  let fence = null;
  const mark = () => { if (fence) gl.deleteSync(fence); fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); };
  return {
    idle() { if (!fence) return true; const r = gl.clientWaitSync(fence, 0, 0); if (r === gl.TIMEOUT_EXPIRED) return false; gl.deleteSync(fence); fence = null; return true; },
    ready: () => !ext || gl.getProgramParameter(main.p, ext.COMPLETION_STATUS_KHR),
    ok: () => { const good = gl.getProgramParameter(main.p, gl.LINK_STATUS) && gl.getProgramParameter(post.p, gl.LINK_STATUS); if (!good) console.error('CrystalBottle:', gl.getProgramInfoLog(main.p), gl.getShaderInfoLog?.(gl.getAttachedShaders(main.p)[1])); return good; },
    // one complete frame at a fraction of full resolution
    draw(s, k = 1) { const [w, h] = size(k); fit(quick, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, quick.fb); gl.viewport(0, 0, w, h); uniforms(s, w, h, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); present(quick, 1, true); mark(); },
    // strip `i` of `of` for sample number `n` at full resolution, added onto the samples so far
    refine(s, n, i, of) {
      const [w, h] = size(1); fit(fine, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, fine.fb); gl.viewport(0, 0, w, h);
      const y0 = Math.floor((h * i) / of); const y1 = Math.floor((h * (i + 1)) / of);
      gl.enable(gl.SCISSOR_TEST); gl.scissor(0, y0, w, y1 - y0);
      if (n === 0) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      uniforms(s, w, h, ((n * 0.7549) % 1) - 0.5, ((n * 0.5698) % 1) - 0.5);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
      if (i === of - 1) present(fine, n + 1, n < 2);
      mark();
    },
    sync() { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); },
    dispose() { [quick, fine].forEach((r) => { gl.deleteTexture(r.tex); gl.deleteFramebuffer(r.fb); }); gl.deleteBuffer(buf); gl.deleteProgram(main.p); gl.deleteProgram(post.p); },
  };
}

export const linearMood = (m) => ({ skyA: lin(m.skyA), skyB: lin(m.skyB), floor: lin(m.floor), glow: lin(m.glow), tone: m.tone, vig: m.vig });
export const linear = lin;
const toward = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => toward(v, b[i], k)) : Math.abs(b - a) < 1e-4 ? b : mix(a, b, k));
const ASPECT = 1.6; // baked backdrops are 16:10

/**
 * scenes: [{ mood, liquid, side: 1 (right) | -1 (left), morph, still }] — one per scroll chapter. `still` is a baked
 *   cut-out of the bottle: shown while the shader compiles, and for good on devices without WebGL2.
 * backdrops: { gold, white, black } image urls, baked with the bottle standing on the right (mirrored for the left).
 * progressRef.current (0..1) picks the scene and turns the bottle; dragging turns it too.
 */
export default function CrystalBottle({ scenes, backdrops, progressRef, className = '' }) {
  const host = useRef(null); const wrapRef = useRef(null); const canvasRef = useRef(null); const dustRef = useRef(null);

  useEffect(() => {
    const el = host.current; const wrap = wrapRef.current; const canvas = canvasRef.current; const dust = dustRef.current;
    const layers = [...el.querySelectorAll('.cb-bg')]; const stills = [...el.querySelectorAll('.cb-still')];
    const still = reduced(); const N = scenes.length;
    const list = scenes.map((s) => ({ ...s, mood: linearMood(MOODS[s.mood]), liquid: lin(s.liquid), morph: s.morph || 0 }));
    const b = createBottle(canvas);
    const dctx = dust.getContext('2d');
    let W = 1; let H = 1; let narrow = false; let dpr = 1; let unit = 1; // px per view unit
    let alive = false; let live = false; let scale = 0.45; let n = 0; let strip = 0; let settled = 0; const SAMPLES = 12; const STRIPS = 10;

    const idxOf = (p) => Math.min(N - 1, Math.floor(p * N * 0.999));
    let idx = idxOf(progressRef?.current ?? 0);
    const cur = { ...list[idx], yaw: 0, p: progressRef?.current ?? 0 };
    const drag = { on: false, x: 0, yaw: 0, v: 0 };
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };

    // place backdrop images so their light pool sits exactly under the bottle, at any screen shape
    const spot = (side) => {
      const [ux, uy] = project(STAND.x, STAND.y + 0.42);
      const base = Math.max(W / ASPECT, H) * (narrow ? 1.12 : 1); const iw = base * ASPECT; // displayed image size
      const fx = side > 0 ? 0.5 + (ux / ASPECT) / 2 : 0.5 - (ux / ASPECT) / 2; const fy = 0.5 - uy / 2;
      const wantX = narrow ? W / 2 : W * (side > 0 ? 0.695 : 0.305); const wantY = narrow ? H * 0.52 : H * 0.49;
      const left = Math.min(0, Math.max(W - iw, wantX - fx * iw)); const top = Math.min(0, Math.max(H - base, wantY - fy * base));
      return { left, top, w: iw, h: base, cx: left + fx * iw, cy: top + fy * base, u: base / 2 };
    };
    const layout = () => {
      W = el.clientWidth || 1; H = el.clientHeight || 1; narrow = W < 900; dpr = Math.min(window.devicePixelRatio || 1, 2);
      layers.forEach((l, i) => { const s = spot(list[i].side); Object.assign(l.style, { width: `${s.w}px`, height: `${s.h}px`, left: `${s.left}px`, top: `${s.top}px` }); });
      unit = spot(1).u; const bw = HALF[0] * 2 * unit; const bh = HALF[1] * 2 * unit;
      Object.assign(wrap.style, { width: `${bw}px`, height: `${bh}px` });
      canvas.width = Math.round(bw * dpr); canvas.height = Math.round(bh * dpr);
      dust.width = Math.round(W * Math.min(dpr, 1.5)); dust.height = Math.round(H * Math.min(dpr, 1.5));
      cur.cx = spot(cur.side).cx; cur.cy = spot(cur.side).cy; n = 0; strip = 0; settled = 0;
    };
    layout();
    const state = () => ({ yaw: cur.yaw, pitch: 0.03, tilt: 0, x: cur.side * STAND.x * (narrow ? 0.15 : 1), level: cur.level, morph: cur.morph, liquid: cur.liquid, mood: cur.mood });

    // drifting gold motes and bokeh, drawn with two cheap sprites
    const motes = Array.from({ length: narrow ? 26 : 46 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random(), v: 0.004 + Math.random() * 0.012, p: Math.random() * 6.3 }));
    const drawDust = (t) => {
      const k = dust.width / W; dctx.clearRect(0, 0, dust.width, dust.height);
      motes.forEach((m) => {
        const y = (((m.y - t * m.v) % 1) + 1) % 1; const x = (m.x + Math.sin(t * 0.3 + m.p) * 0.012 + ptr.x * 0.02 * m.s) * W;
        const big = m.s > 0.72; const r = (big ? 6 + m.s * 14 : 1 + m.s * 2.6) * k; const a = (0.55 + 0.45 * Math.sin(t * 1.4 + m.p * 3)) * (big ? 0.2 : 0.9);
        const X = x * k; const Y = y * H * k; const g = dctx.createRadialGradient(X, Y, 0, X, Y, r);
        if (big) { g.addColorStop(0, `rgba(255,214,130,${a * 0.6})`); g.addColorStop(0.85, `rgba(255,226,160,${a})`); g.addColorStop(1, 'rgba(255,214,130,0)'); } else { g.addColorStop(0, `rgba(255,248,224,${a})`); g.addColorStop(0.4, `rgba(236,178,74,${a * 0.8})`); g.addColorStop(1, 'rgba(220,150,40,0)'); }
        dctx.fillStyle = g; dctx.beginPath(); dctx.arc(X, Y, r, 0, 6.283); dctx.fill();
      });
    };
    const place = (t) => {
      const fl = still ? 0 : Math.sin(t * 0.9) * unit * 0.012;
      wrap.style.transform = `translate3d(${cur.cx - (HALF[0] * unit) + ptr.x * 14}px, ${cur.cy - HALF[1] * unit + fl + ptr.y * 8}px, 0)`;
    };
    const showBg = () => [layers, stills].forEach((set) => set.forEach((l, i) => l.classList.toggle('is-on', i === idx)));
    showBg();

    let raf = 0; let visible = true; let last = 0; let t = 0; let slow = 0;
    const step = (dt, snap) => {
      const target = progressRef?.current ?? 0; const ni = idxOf(target); if (ni !== idx) { idx = ni; showBg(); }
      const s = list[idx]; const k = snap ? 1 : 1 - Math.exp(-dt * 4.2); const before = [cur.yaw, cur.side, cur.morph, cur.level, cur.mood.tone, ...cur.liquid].join();
      const sp = spot(s.side); cur.cx = toward(cur.cx, sp.cx, k); cur.cy = toward(cur.cy, sp.cy, k);
      cur.side = toward(cur.side, s.side, k); cur.morph = toward(cur.morph, s.morph, k); cur.liquid = toward(cur.liquid, s.liquid, k);
      const m = {}; Object.keys(s.mood).forEach((q) => { m[q] = toward(cur.mood[q], s.mood[q], k); }); cur.mood = m;
      if (!drag.on) { drag.yaw += drag.v; drag.v *= 0.93; if (Math.abs(drag.v) < 2e-4) drag.v = 0; }
      const sway = live ? Math.sin(t * 0.35) * 0.3 : 0.14;
      cur.yaw = toward(cur.yaw, target * Math.PI * (N - 1) + sway + drag.yaw, snap ? 1 : 1 - Math.exp(-dt * 6));
      cur.level = toward(cur.level ?? 0.62, mix(0.62, 0.34, target), k);
      ptr.x = mix(ptr.x, ptr.tx, 0.06); ptr.y = mix(ptr.y, ptr.ty, 0.06);
      return snap || before !== [cur.yaw, cur.side, cur.morph, cur.level, cur.mood.tone, ...cur.liquid].join();
    };
    const boot = () => {
      if (!b.ok()) return false;
      // time one full-resolution frame: quick GPUs stay live, the rest trace coarse in motion and refine at rest
      b.draw(state(), 0.1); b.sync(); const t0 = performance.now(); b.draw(state(), 0.35); b.sync(); const ms = (performance.now() - t0) * 8; // full-size cost, estimated from a small frame
      live = ms < 9 && !still; scale = live ? 1 : Math.min(1, Math.max(0.26, Math.sqrt(17 / ms)));
      alive = true; n = 0; strip = 0; wrap.classList.add('is-live'); el.dataset.ready = '1'; el.dataset.ms = ms.toFixed(1);
      return true;
    };
    let failed = !b; let dirty = false;
    const frame = (now) => {
      raf = 0;
      if (!visible || document.hidden) { last = 0; return; }
      const raw = last ? now - last : 16; const dt = Math.min(0.1, raw / 1000); last = now; t += dt;
      if (!failed && !alive && b.ready()) failed = !boot();
      const moved = step(dt, false); place(t); drawDust(t);
      if (alive && !failed && (moved || live || dirty || n < SAMPLES) && b.idle()) {
        if (moved || live || dirty) {
          dirty = false;
          b.draw(state(), scale); n = 0; strip = 0; settled = 0;
          if (raw > 34) slow += 1; else slow = Math.max(0, slow - 0.5);
          if (slow > 8) { slow = 0; if (live) { live = false; scale = 0.7; } else scale = Math.max(0.24, scale * 0.85); }
        } else {
          settled += 1; if (settled > 3) { b.refine(state(), n, strip, STRIPS); strip += 1; if (strip === STRIPS) { strip = 0; n += 1; } }
        }
      } else if (moved) dirty = true; // skipped a moving frame: draw it as soon as the GPU is free
      raf = requestAnimationFrame(frame);
    };
    // GPU reset or 3D switched off: fall back to the baked pictures
    const onLost = () => { failed = true; alive = false; wrap.classList.remove('is-live'); };
    canvas.addEventListener('webglcontextlost', onLost);
    const kick = () => { if (!raf && !still) raf = requestAnimationFrame(frame); };
    // reduced motion: sharp stills that only change when the reader scrolls
    const calm = () => { step(0, true); place(0); drawDust(0); if (!failed && (alive || boot())) for (let i = 0; i < 4; i += 1) for (let j = 0; j < 6; j += 1) { b.refine(state(), i, j, 6); } };
    let calmRaf = 0; const onScroll = () => { if (!calmRaf) calmRaf = requestAnimationFrame(() => { calmRaf = 0; calm(); }); };

    const onPtr = (e) => {
      ptr.tx = e.clientX / window.innerWidth - 0.5; ptr.ty = e.clientY / window.innerHeight - 0.5;
      if (drag.on) { const d = (e.clientX - drag.x) * 0.009; drag.x = e.clientX; drag.yaw += d; drag.v = d; if (still) calm(); }
    };
    const down = (e) => { drag.on = true; drag.x = e.clientX; drag.v = 0; wrap.classList.add('is-drag'); };
    const up = () => { drag.on = false; wrap.classList.remove('is-drag'); };
    wrap.addEventListener('pointerdown', down); window.addEventListener('pointermove', onPtr, { passive: true });
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }); io.observe(el);
    const ro = new ResizeObserver(() => { layout(); if (still) calm(); else if (alive && !failed) b.draw(state(), scale); }); ro.observe(el);
    document.addEventListener('visibilitychange', kick);
    if (still) { window.addEventListener('scroll', onScroll, { passive: true }); calm(); } else { step(0, true); place(0); kick(); }
    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(calmRaf); io.disconnect(); ro.disconnect(); b?.dispose();
      canvas.removeEventListener('webglcontextlost', onLost); wrap.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', onPtr); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      window.removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', kick);
    };
    // scenes / backdrops are module constants in the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={host} className={`cb ${className}`} aria-hidden="true">
      {scenes.map((s, i) => <div key={i} className="cb-bg"><img src={backdrops[s.mood]} alt="" style={s.side < 0 ? { transform: 'scaleX(-1)' } : undefined} draggable="false" /></div>)}
      <canvas ref={dustRef} className="cb-dust" />
      <div ref={wrapRef} className="cb-bottle">
        {scenes.map((s, i) => <img key={i} className="cb-still" src={s.still} alt="" draggable="false" />)}
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
