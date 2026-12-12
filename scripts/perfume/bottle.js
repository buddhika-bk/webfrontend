// Offline renderer for the perfume scroll film (/demoperfume). NOT part of the site bundle.
// It ray-traces the flacon and ray-marches the oud / amber set in WebGL2, then hands back image blobs that are saved to
// public/images/demo/perfume/. Run it from the dev server's console:  const m = await import('/scripts/perfume/bottle.js')
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const NOISE = `
float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+11.7; a*=.5; } return s; }
vec3 tonemap(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
`;

/* ── the flacon ──────────────────────────────────────────────────────────────────────────────────────────────── */
const BOTTLE = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 uRes, uJit; uniform vec4 uBox; // x0,y0,x1,y1 of the frame in bottle units
uniform float uYaw, uLift, uTip, uIn, uSeed, uWarm, uExp; uniform vec3 uLiq, uBack; uniform float uSelf; uniform sampler2D uLabel;
${NOISE}
const int N=13;
const vec3 NN[13]=vec3[13](vec3(1.,0.,0.),vec3(0.,1.,0.),vec3(0.,0.,1.),vec3(.6,0.,.8),vec3(-.6,0.,.8),vec3(.7071,.7071,0.),vec3(-.7071,.7071,0.),
  vec3(0.,.6,.8),vec3(0.,-.6,.8),vec3(.5,.55,.669),vec3(-.5,.55,.669),vec3(.5,-.55,.669),vec3(-.5,-.55,.669));
const float D[26]=float[26](1.,1.5,.5,.965,.965,1.742,1.742,1.275,1.275,1.632,1.632,1.632,1.632,
  .8,1.2,.31,.675,.675,1.31,1.31,.925,.925,1.175,1.175,1.175,1.175);
const float IY=.13, LEVEL=1.06; // chamber sits high: thick glass foot
const vec3 GOLD=vec3(1.,.72,.38);
mat3 gR;
float box(vec3 d, vec3 c, vec2 s, float k){ vec3 f=normalize(c), r=normalize(cross(vec3(0,1,0),f)), u=cross(f,r); float w=dot(d,f); if(w<=0.) return 0.;
  vec2 q=abs(vec2(dot(d,r),dot(d,u))/w)-s; return (1.-smoothstep(-k,k,q.x))*(1.-smoothstep(-k,k,q.y)); }
// studio: black limbo with strip lights, or the warm desert, blended by uWarm
vec3 env(vec3 d){
  float h=d.y;
  vec3 dark=vec3(.006,.005,.005)+vec3(.035,.018,.009)*exp(-pow((h+.12)*5.,2.))*smoothstep(.3,-.9,d.z);
  dark+=uBack*(.085*exp(-dot(d.xy-vec2(.0,-.13),(d.xy-vec2(.0,-.13))*vec2(60.,90.)))+.02*exp(-dot(d.xy,d.xy*vec2(90.,20.))))*step(d.z,0.);
  vec3 warm=mix(vec3(.66,.37,.2),vec3(.40,.20,.10),smoothstep(0.,.8,h)); warm=mix(warm,vec3(.82,.5,.28),smoothstep(-.02,-.25,h));
  warm*=.36; warm+=vec3(1.,.50,.22)*.07*exp(-dot(d.xy*vec2(2.,3.),d.xy*vec2(2.,3.)))*step(d.z,0.); warm*=.35+.65*smoothstep(1.1,-.4,d.z);
  vec3 c=mix(dark,warm,uWarm);
  c*=1.-.7*box(d,vec3(.85,.0,-.62),vec2(.11,2.),.05); c*=1.-.7*box(d,vec3(-.85,.0,-.62),vec2(.11,2.),.05);
  float s=mix(1.,.75,uWarm); vec3 w=mix(vec3(1.,.95,.9),vec3(1.,.86,.68),uWarm);
  c+=w*1.25*s*box(d,vec3(-1.,.12,-.3),vec2(.05,1.1),.04);
  c+=w*.95*s*box(d,vec3(1.,.12,-.36),vec2(.045,1.1),.04);
  c+=w*2.6*s*box(d,vec3(-.75,.85,.8),vec2(.34,.2),.05);
  c+=w*1.5*s*box(d,vec3(.95,.75,.5),vec2(.12,.5),.06);
  c+=w*1.6*s*box(d,vec3(.15,1.,-.35),vec2(.5,.12),.06);
  c+=w*.5*s*box(d,vec3(-.55,.1,1.),vec2(.06,.9),.1);
  return c;
}
bool slabs(int k, vec3 ro, vec3 rd, out float tn, out float tf, out vec3 nn, out vec3 nf, out float edge){
  tn=-1e9; tf=1e9; nn=nf=vec3(0); float t2=-1e9; vec3 n2=vec3(0);
  for(int i=0;i<N;i++){ vec3 m=NN[i]; float d=D[k*13+i], b=dot(m,rd), a=dot(m,ro); b=abs(b)<1e-5?1e-5:b; float s=b>0.?1.:-1., t0=(-s*d-a)/b, t1=(s*d-a)/b;
    if(t0>tn){ t2=tn; n2=nn; tn=t0; nn=-s*m; } else if(t0>t2){ t2=t0; n2=-s*m; } if(t1<tf){ tf=t1; nf=s*m; } }
  edge=1.-smoothstep(0.,.022,(tn-t2)*abs(dot(nn,rd))); nn=normalize(nn+n2*edge*.5); return tn<=tf; }
bool cyl(vec3 ro, vec3 rd, float r, float y0, float y1, out float t, out vec3 n){
  t=1e9; float a=dot(rd.xz,rd.xz), b=dot(ro.xz,rd.xz), c=dot(ro.xz,ro.xz)-r*r, h=b*b-a*c;
  if(h>0.){ float q=(-b-sqrt(h))/a, y=ro.y+q*rd.y; if(q>1e-4&&y>y0&&y<y1){ t=q; n=vec3((ro.x+q*rd.x)/r,0.,(ro.z+q*rd.z)/r); } }
  for(int k=0;k<2;k++){ float yy=k==0?y0:y1, q=(yy-ro.y)/rd.y; vec2 x=ro.xz+q*rd.xz; if(q>1e-4&&q<t&&dot(x,x)<r*r){ t=q; n=vec3(0.,k==0?-1.:1.,0.); } }
  return t<1e8; }
// faceted ball stopper: 42 planes in five rings
const vec3 CS=vec3(.69,.52,.69);
bool cap(vec3 ro, vec3 rd, out float t, out vec3 n, out float edge){
  vec3 a=ro/CS, b=rd/CS; float tn=-1e9, tf=1e9, t2=-1e9; n=vec3(0); vec3 n2=vec3(0);
  for(int i=0;i<44;i++){ vec3 m; float dd=1.;
    if(i<2) { m=vec3(0.,i==0?1.:-1.,0.); dd=.95; }
    else { int j=i-2; float e,q,c; if(j<7){ e=.86; c=7.; q=float(j); } else if(j<21){ e=.36; c=14.; q=float(j-7)+.25; dd=.985; } else if(j<35){ e=-.22; c=14.; q=float(j-21)+.75; } else { e=-.8; c=7.; q=float(j-35)+.5; }
      float an=q/c*6.28318; m=vec3(cos(an)*cos(e),sin(e),sin(an)*cos(e)); }
    float x=dot(m,b), y=dd-dot(m,a); if(abs(x)<1e-6) x=1e-6; float q=y/x;
    if(x<0.){ if(q>tn){ t2=tn; n2=n; tn=q; n=m; } else if(q>t2){ t2=q; n2=m; } } else tf=min(tf,q); }
  t=tn; edge=1.-smoothstep(0.,.02,(tn-t2)*abs(dot(n,normalize(b)))); n=normalize(normalize(n/CS)+normalize(n2/CS)*edge*.45); return tn<tf&&tn>1e-3; }
float fres(float c, float r0){ c=clamp(1.-c,0.,1.); float q=c*c; return r0+(1.-r0)*q*q*c; }

vec3 trace(vec3 ro, vec3 rd, out float hit){
  vec3 col=vec3(0), thr=vec3(1); hit=0.; int med=0; // 0 air, 1 glass, 2 chamber
  vec3 absorb=-log(clamp(uLiq,vec3(.004),vec3(.995))); const float IG=1.5, IL=1.36;
  float ct=cos(uTip), st=sin(uTip); mat3 tip=mat3(ct,st,0., -st,ct,0., 0.,0.,1.);
  for(int i=0;i<14;i++){
    float tb=1e8, ed=0.; vec3 nb=vec3(0); int what=0;
    for(int k=0;k<2;k++){ if(med==0&&k==1||med==2&&k==0) continue; float tn,tf,e; vec3 nn,nf; bool h=slabs(k,ro-vec3(0.,k==1?IY:0.,0.),rd,tn,tf,nn,nf,e);
      if(med==1&&k==0||med==2){ if(tf<tb){ tb=tf; nb=-nf; what=3; ed=0.; } } else if(h&&tn>1e-3&&tn<tb){ tb=tn; nb=nn; ed=e; what=k==0?1:2; } }
    bool liq=ro.y<LEVEL;
    if(med==2){ float ts=(LEVEL-ro.y)/rd.y; if(ts>1e-3&&ts<tb){ tb=ts; nb=vec3(0.,rd.y>0.?-1.:1.,0.); what=4; } }
    for(int k=0;k<8;k++){ int need=k<6?0:(k==6?1:2); if(need!=med) continue;
      // 0 black collar, 1-2 gold rings, 3 nozzle stem, 4 nozzle head, 5 shoulder ring, 6 neck in glass, 7 dip tube
      float r=k==0?.425:k==1?.45:k==2?.445:k==3?.15:k==4?.205:k==5?.47:k==6?.33:.026;
      float a=k==0?1.5:k==1?1.565:k==2?1.93:k==3?1.95:k==4?2.06:k==5?1.5:k==6?1.32:-1.02;
      float b=k==0?1.97:k==1?1.6:k==2?1.985:k==3?2.1:k==4?2.42:k==5?1.53:k==6?1.5:1.32;
      float t; vec3 n; if(cyl(ro,rd,r,a,b,t,n)&&t<tb){ tb=t; nb=n; what=10+k; ed=0.; } }
    if(med==0){
      float t; vec3 n; float e; vec3 cr=tip*(ro-vec3(0.,2.50+uLift,0.)), cd=tip*rd; if(cap(cr,cd,t,n,e)&&t<tb){ tb=t; nb=n*tip; what=5; ed=e; }
      t=(.512-ro.z)/rd.z; vec3 q=ro+rd*t; if(t>1e-3&&t<tb&&abs(q.x)<.5&&abs(q.y-.36)<.52){ tb=t; nb=vec3(0.,0.,-sign(rd.z)); what=6; } }
    vec3 ld=rd, lw=vec3(0), p=ro+rd*tb; bool done=false;
    if(what==0){ if(i==0) return vec3(0); lw=thr; done=true; }
    else { hit=1.;
      if(med==1) thr*=exp(-tb*vec3(.05,.055,.075));
      else if(med==2&&liq){
        if(uIn>.001){ float a=0.; for(int k=0;k<14;k++){ vec3 x=ro+rd*tb*(float(k)+.5)/14.; x.y*=.8; vec3 w=x*1.5+vec3(uSeed,-uSeed*.6,0.); w+=1.1*vec3(fb(w+3.),fb(w+9.),fb(w+17.)); float f=1.-abs(2.*fb(w*1.15)-1.); a+=pow(f,9.)*exp(-tb*(float(k)+.5)/14.*1.1)*(.35+.65*smoothstep(1.2,-1.,x.y)); }
          col+=thr*uIn*(vec3(1.,.5,.12)*2.6*a/14.*tb*2.2+vec3(1.,.36,.07)*.16*tb); }
        col+=thr*uLiq*uLiq*uSelf*tb*(.35+1.3*exp(-pow((ro.y+rd.y*tb*.5+.95)*.9,2.)))*(1.-.35*uWarm);
        thr*=exp(-tb*absorb); }
      if(what==5){ float f=fres(-dot(nb,rd),.085); ld=reflect(rd,nb); col+=thr*vec3(.004)+thr*vec3(.05,.048,.046)*pow(max(dot(gR*nb,normalize(vec3(-.5,.75,.45))),0.),3.)*(.4+.6*h3(floor(nb*7.))); lw=thr*(f+ed*.12); done=true; }
      else if(what==6){ if(rd.z>0.){ col+=thr*vec3(.004,.003,.002); return col; } vec2 uv=vec2((p.x+.5),(p.y-.36+.52)/1.04); vec4 L=texture(uLabel,uv); ld=reflect(rd,nb);
        col+=thr*vec3(.006,.0055,.005); col+=thr*L.r*GOLD*vec3(1.,1.02,1.1)*(.42+.3*uWarm); lw=thr*mix(vec3(fres(-dot(nb,rd),.03)),GOLD*.6,L.r); done=true; }
      else if(what>=10&&what<17){ bool gold=what!=10; vec3 n=nb; if(!gold&&abs(n.y)<.5){ float a=atan(p.z,p.x); n=normalize(n+vec3(-sin(a),0.,cos(a))*.05*sin(a*80.)); }
        ld=reflect(rd,n); lw=thr*(gold?GOLD*1.15:vec3(fres(-dot(n,rd),.07))); col+=thr*(gold?GOLD*.02:vec3(.005)); done=true; }
      else if(what==17){ float g=pow(1.-abs(dot(nb,rd)),2.); ld=reflect(rd,nb); lw=thr*(.1+.4*g); thr*=mix(.85,.4,g); ro=p+rd*.055; }
      else { float ia=med==0?1.:(med==2?(liq?IL:1.):IG), ib=what==1?IG:what==2?(p.y<LEVEL?IL:1.):what==4?(liq?1.:IL):(med==2?IG:1.);
        vec3 r=refract(rd,nb,ia/ib);
        if(dot(r,r)<.5){ rd=reflect(rd,nb); ro=p+rd*2e-3; }
        else { float q=(ia-ib)/(ia+ib), f=fres(ia>ib?-dot(r,nb):-dot(nb,rd),q*q); ld=reflect(rd,nb); lw=thr*f*(1.+ed*1.5)*(med==0?1.:.6); thr*=1.-f; rd=r; ro=p+rd*2e-3; med=what==1?1:what==2?2:what==4?2:(med==2?1:0); } } }
    if(lw.x+lw.y+lw.z>.002) col+=lw*env(gR*ld);
    if(done||thr.x+thr.y+thr.z<.01) return col; }
  return col; }
void main(){
  float c=cos(uYaw), s=sin(uYaw); gR=mat3(c,0.,-s, 0.,1.,0., s,0.,c);
  vec2 q=mix(uBox.xy,uBox.zw,(gl_FragCoord.xy+uJit)/uRes); vec3 ro=vec3(0.,.7,15.), rd=normalize(vec3(q,0.)-ro); mat3 iR=transpose(gR);
  float hit; vec3 k=trace(iR*ro,iR*rd,hit); o=vec4(pow(tonemap(k*uExp),vec3(1./2.2))*hit,hit); }`;

/* ── the set: driftwood, dunes, haze ─────────────────────────────────────────────────────────────────────────── */
const SET = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uRes, uJit; uniform float uLit, uWood; // uLit 0 dusk … 1 amber, uWood 1 = wood only (alpha)
${NOISE}
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
// tapered limb from a to b; returns distance, axis position and angle in q
float limb(vec3 p, vec3 a, vec3 b, float r0, float r1, out vec3 q){ vec3 ab=b-a; float L=length(ab); vec3 w=ab/L; float h=clamp(dot(p-a,w)/L,0.,1.); vec3 d=p-a-w*h*L;
  vec3 u=normalize(cross(w,abs(w.y)<.9?vec3(0,1,0):vec3(1,0,0))), v=cross(w,u); q=vec3(atan(dot(d,v),dot(d,u)),h*L,0.); return length(d)-mix(r0,r1,h); }
float grain(vec3 p, float s, vec3 along){ vec3 w=p+.35*vec3(fb(p*1.3),fb(p*1.3+5.),fb(p*1.3+9.)); vec3 g=w-along*dot(w,along)*.86; float a=1.-abs(2.*fb(g*s)-1.); return a; }
vec2 wood(vec3 p){ // distance, material tint (0 dark, 1 red)
  vec3 q; float d=1e9, m=0.; vec3 up=normalize(vec3(.06,1.,.0));
  vec3 t=p; t.x+=.16*sin(p.y*1.3+1.)*.6; t.xz*=1.; 
  float a=limb(t,vec3(-1.75,-1.7,-1.5),vec3(-1.42,3.1,-1.6),.46,.015,q);
  a=sm(a,limb(t,vec3(-2.15,-1.7,-1.45),vec3(-2.3,1.45,-1.4),.4,.02,q),.22); a=sm(a,limb(t,vec3(-1.25,-1.7,-1.3),vec3(-.98,1.7,-1.5),.36,.02,q),.2);
  a=sm(a,limb(t,vec3(-1.6,-1.7,-1.2),vec3(-1.78,.65,-1.05),.36,.03,q),.2);
  a-=.16*grain(p,2.6,up)-.05; a-=.035*grain(p,9.,up);
  float s; { vec3 e=p-vec3(-1.95,-1.22,.35); e.xy*=rot(.35); e.xy+=.18*vec2(sin(e.y*5.+1.),sin(e.x*4.)); s=(length(e/vec3(.56,.5,.42))-1.)*.4; vec3 lq;
    s=sm(s,limb(p,vec3(-2.1,-1.2,.4),vec3(-2.95,-.78,.5),.2,.03,lq),.25); s=sm(s,limb(p,vec3(-1.85,-1.,.3),vec3(-1.75,-.35,.1),.22,.04,lq),.25); s=sm(s,limb(p,vec3(-1.9,-1.4,.5),vec3(-1.2,-1.52,.95),.2,.05,lq),.22);
    vec3 al=normalize(vec3(.8,.45,.1)); s-=.15*grain(p+4.,3.1,al)-.055; s-=.03*grain(p,10.,al); }
  float l; { vec3 al=normalize(vec3(1.9,-.72,.2)); vec3 b=p; b.y+=.12*sin(p.x*2.6); l=limb(b,vec3(.75,-.62,-.95),vec3(3.2,-1.42,-.1),.34,.2,q); l=sm(l,limb(b,vec3(1.2,-.75,-.9),vec3(.75,.12,-1.2),.2,.02,q),.2); l=sm(l,limb(b,vec3(2.5,-1.2,-.4),vec3(3.35,-.72,-.35),.17,.02,q),.18); l=sm(l,limb(b,vec3(1.6,-1.2,-.5),vec3(2.3,-1.62,.45),.2,.09,q),.2);
    l-=.15*grain(p+8.,3.,al)-.05; l-=.03*grain(p,10.,al); }
  d=min(a,min(s,l)); m=d==s?1.:d==l?.32:.12; return vec2(d*.62,m); }
float dune(vec2 x){ float h=0.; h+=1.5*smoothstep(-2.5,-9.,x.y)*(.45+.9*n3(vec3(x*.22,1.))); h+=.9*exp(-pow((x.x-4.6)*.42,2.)-pow((x.y+3.6)*.7,2.)); h+=1.25*exp(-pow((x.x+6.)*.4,2.)-pow((x.y+4.4)*.6,2.)); h+=.07*fb(vec3(x*.9,2.)); return h-1.66; }
float ripple(vec2 x){ return .010*sin(x.y*15.+5.*fb(vec3(x*.8,4.))+x.x*2.)*smoothstep(1.,-2.5,x.y); }
float ao(vec3 p, vec3 n){ float s=0.; for(int i=1;i<5;i++){ float h=.11*float(i); s+=(h-min(wood(p+n*h).x/.62,h))/h*.3; } return clamp(1.-s,0.,1.); }
void main(){
  vec2 uv=((gl_FragCoord.xy+uJit)*2.-uRes)/uRes.y; vec3 ro=vec3(0.,.35,13.), rd=normalize(vec3(uv.x*.2778,uv.y*.2778+.012,-1.)); // 16:10 frame, 7.2 units tall at z=0
  vec3 sun=normalize(vec3(-.62,.62,.5)), rim=normalize(vec3(.75,.35,-.6));
  float t=9.; vec2 m=vec2(1.); bool hit=false; for(int i=0;i<190;i++){ m=wood(ro+rd*t); if(m.x<.0012*t*.3){ hit=true; break; } t+=m.x; if(t>19.) break; }
  vec3 key=mix(vec3(.30,.27,.27),vec3(2.7,1.55,.82),uLit), sky=mix(vec3(.028,.026,.03),vec3(.36,.2,.12),uLit), bk=mix(vec3(.42,.36,.36),vec3(1.5,.8,.4),uLit);
  // air
  float y=rd.y*13.+.35; vec3 bgTop=mix(vec3(.010,.009,.010),vec3(.185,.082,.036),uLit), bgLow=mix(vec3(.040,.034,.033),vec3(.56,.27,.12),uLit);
  vec3 bg=mix(bgLow,bgTop,smoothstep(-1.2,3.6,y)); bg+=mix(vec3(.03,.026,.026),vec3(.40,.20,.085),uLit)*exp(-pow((uv.x-.15)*.95,2.)-pow((y+.2)*.42,2.));
  vec3 col=bg; float alpha=0.;
  if(uWood<.5){
    float g=6.; bool gr=false; for(int i=0;i<150;i++){ vec3 p=ro+rd*g; float h=p.y-dune(p.xz); if(h<.004){ gr=true; break; } g+=max(h*.55,.012); if(g>42.) break; }
    if(gr){ vec3 p=ro+rd*g; vec2 e=vec2(.03,0.); float f0=dune(p.xz)+ripple(p.xz); vec3 n=normalize(vec3(f0-dune(p.xz+e.xy)-ripple(p.xz+e.xy),e.x,f0-dune(p.xz+e.yx)-ripple(p.xz+e.yx)));
      float sh=1.; { float k=.1; for(int i=0;i<44;i++){ vec3 x=p+n*.02+sun*k; float w=wood(x).x/.62; sh=min(sh,9.*w/k); k+=clamp(w,.04,.35); if(sh<.02||k>7.) break; } sh=smoothstep(0.,1.,sh); }
      float con=1.; for(int i=1;i<5;i++){ float h=.13*float(i); con-=(h-min(wood(p+vec3(0,h,0)).x/.62,h))/h*.22; }
      vec3 alb=vec3(.62,.40,.25)*(.86+.22*fb(p*vec3(3.,1.,9.))+.08*h3(floor(p*60.)));
      vec3 c=alb*(key*max(dot(n,sun),0.)*sh+sky*(.6+.4*n.y)*1.4+bk*.22*max(dot(n,rim),0.)); c*=mix(.35,1.,clamp(con,0.,1.));
      c+=mix(vec3(.02),vec3(.34,.17,.07),uLit)*exp(-dot(p.xz*vec2(.55,.5),p.xz*vec2(.55,.5))); // light gathered by the bottle
      float fog=1.-exp(-max(g-12.,0.)*.11); col=mix(c,bg*1.08,fog); }
    // drifting dust banks low over the sand
    float dst=fb(vec3(uv.x*1.5+3.,uv.y*2.6,1.)+1.4*fb(vec3(uv*1.2,7.))); float lowb=smoothstep(.1,-.45,uv.y)*smoothstep(-.95,-.45,uv.y); col+=mix(vec3(.05,.045,.045),vec3(.55,.30,.14),uLit)*pow(dst,2.2)*1.5*lowb*smoothstep(.05,.75,abs(uv.x));
    alpha=1.;
  } else if(hit){
    vec3 p=ro+rd*t; vec2 e=vec2(.0045,-.0045); vec3 n=normalize(e.xyy*wood(p+e.xyy).x+e.yyx*wood(p+e.yyx).x+e.yxy*wood(p+e.yxy).x+e.xxx*wood(p+e.xxx).x);
    float sh=1.,k=.06; for(int i=0;i<40;i++){ float w=wood(p+n*.015+sun*k).x/.62; sh=min(sh,10.*w/k); k+=clamp(w,.03,.3); if(sh<.02||k>5.) break; } sh=smoothstep(0.,1.,sh);
    float A=ao(p,n); float f=fb(p*vec3(14.,3.,14.)), cr=smoothstep(.3,.62,fb(p*vec3(7.,1.4,7.)+3.));
    vec3 alb=mix(vec3(.050,.028,.020),vec3(.23,.085,.042),m.y)*(.45+1.1*f)*mix(.55,1.15,cr); alb=mix(alb,vec3(.34,.19,.11),.16*smoothstep(.55,.8,f));
    vec3 h=normalize(sun-rd); float sp=pow(max(dot(n,h),0.),26.)*.16;
    col=alb*(key*1.25*max(dot(n,sun),0.)*sh+sky*(1.2+.8*n.y)*A+bk*1.1*pow(max(dot(n,rim),0.),1.5)*A+mix(vec3(.02),vec3(.42,.2,.09),uLit)*max(-n.y,0.)*A)+key*sp*sh+bk*.10*pow(1.-max(dot(n,-rd),0.),4.)*A;
    float foot=smoothstep(-1.75,-1.38,p.y); col=mix(col,mix(vec3(.03),vec3(.42,.22,.11),uLit)*.8,(1.-foot)*.75); alpha=smoothstep(-1.80,-1.60,p.y); col=mix(col,bg,(1.-exp(-max(t-12.8,0.)*.10)));
  }
  col+=(h3(vec3(gl_FragCoord.xy,uJit.x*9.))-.5)*.004;
  o=vec4(pow(tonemap(col*mix(1.25,1.12,uLit)),vec3(1./2.2))*alpha,alpha); }`;

const AVG = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex; uniform float uN; void main(){ o=texelFetch(uTex,ivec2(gl_FragCoord.xy),0)/uN; }`;

export function renderer(kind) {
  const canvas = document.createElement('canvas'); const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); gl.getExtension('EXT_color_buffer_float');
  const make = (fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); p.s = s; }); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; return { p, u: (n) => (u[n] ??= gl.getUniformLocation(p, n)) }; };
  const ext = gl.getExtension('KHR_parallel_shader_compile'); const main = make({ bottle: BOTTLE, set: SET }[kind]); const avg = make(AVG);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); const fb = gl.createFramebuffer(); let label = null; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const px = new Uint8Array(4);
  return {
    canvas,
    async ready() { while (ext && !gl.getProgramParameter(main.p, ext.COMPLETION_STATUS_KHR)) await wait(100); if (!gl.getProgramParameter(main.p, gl.LINK_STATUS)) throw new Error(`${gl.getProgramInfoLog(main.p)} ${gl.getShaderInfoLog(main.p.s)}`); },
    setLabel(c) { label = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, label); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); },
    // small tiles with a sync after each one, so the graphics driver never sees a long job
    async render(w, h, uniforms, samples = 8, tile = 200) {
      canvas.width = w; canvas.height = h; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(main.p); gl.uniform2f(main.u('uRes'), w, h); Object.entries(uniforms).forEach(([k, v]) => (Array.isArray(v) ? gl[`uniform${v.length}fv`](main.u(k), v) : gl.uniform1f(main.u(k), v)));
      if (label) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, label); gl.uniform1i(main.u('uLabel'), 1); gl.activeTexture(gl.TEXTURE0); } gl.bindTexture(gl.TEXTURE_2D, null);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST); let last = performance.now();
      for (let n = 0; n < samples; n += 1) { gl.uniform2f(main.u('uJit'), ((n * 0.7549 + 0.5) % 1) - 0, ((n * 0.5698 + 0.5) % 1) - 0); for (let y = 0; y < h; y += tile) for (let x = 0; x < w; x += tile) { gl.scissor(x, y, tile, tile); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4)); if (performance.now() - last > 60) { await wait(0); last = performance.now(); } } }
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(avg.p); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(avg.u('uTex'), 0); gl.uniform1f(avg.u('uN'), samples); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return canvas;
    },
  };
}

export async function label(brand = 'L’ESSENCE', sub = 'PARFUM') {
  const font = '"Cormorant Garamond"'; await document.fonts.load(`600 90px ${font}`).catch(() => {});
  const c = document.createElement('canvas'); c.width = 1000; c.height = 1040; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1000, 1040); g.strokeStyle = '#fff'; g.lineWidth = 12; g.strokeRect(22, 22, 956, 996);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.letterSpacing = '10px'; let s = 190; do { s -= 4; g.font = `600 ${s}px ${font}, Georgia, serif`; } while (g.measureText(brand).width > 800); g.fillText(brand, 505, 540); g.letterSpacing = '26px'; g.font = `500 64px ${font}, Georgia, serif`; g.fillText(sub, 513, 650); g.fillRect(440, 730, 120, 4); return c;
}
export const BOX = [-1.3, -1.75, 1.3, 3.9];

// the film: cap lifts → gold turns the bottle a full circle → dusk → amber light → back to black
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const FRAMES = 96;
export const film = (f) => ({
  uBox: BOX, uExp: 1.1, uLiq: [0.66, 0.265, 0.055], uBack: [1, 0.55, 0.26], uSelf: 0.32, uSeed: f * 0.03,
  uYaw: -0.12 + 0.32 * ss(0, 14, f) + (Math.PI * 2 - 0.5) * (0.35 * ss(12, 70, f) + 0.65 * Math.min(1, Math.max(0, (f - 13) / 54))) + 0.18 * ss(68, 80, f) + 0.12 * ss(86, 95, f),
  uLift: 0.72 * ss(2, 15, f) * (1 - ss(24, 42, f)), uTip: 0.09 * ss(3, 15, f) * (1 - ss(24, 42, f)),
  uIn: 0.85 * ss(12, 32, f) * (1 - ss(52, 72, f)) + 0.6 * ss(87, 91, f) * (1 - ss(92, 95, f)), uWarm: ss(77, 85, f) * (1 - ss(87, 94, f)),
});
export const SHOTS = {
  soleil: { uLiq: [0.85, 0.36, 0.05], uBack: [1, 0.62, 0.3], uSelf: 0.34 }, blanc: { uLiq: [0.93, 0.84, 0.44], uBack: [1, 0.92, 0.74], uSelf: 0.2 },
  noir: { uLiq: [0.05, 0.035, 0.03], uBack: [0.5, 0.5, 0.52], uSelf: 0.5 }, rose: { uLiq: [0.94, 0.56, 0.45], uBack: [1, 0.8, 0.72], uSelf: 0.24 }, vert: { uLiq: [0.82, 0.88, 0.58], uBack: [0.95, 1, 0.84], uSelf: 0.2 },
};
export const shot = (k) => ({ uBox: BOX, uYaw: 0.14, uLift: 0, uTip: 0, uIn: 0, uSeed: 0, uWarm: 0, uExp: 1.15, ...SHOTS[k] });
