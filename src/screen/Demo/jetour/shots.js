import * as THREE from 'three';
import { CUT, DIR } from './content';

/* The film: six shots, each made from a full-size photograph and lit in the shader.
   0 studio  The car waits in the dark. Its lamps come on, then a light travels along the body and the evening comes up.
   1 tunnel  The same car at speed: the walls stream past while the car stays put.
   2 side    The whole length of the car over still water at dusk. The camera pulls back from nose to tail.
   3 rear    Tail lamps in a dark studio, then the light finds the body.
   4 steel   A gate of light crosses the car and leaves the steel cage behind it.
   5 road    A mountain road at dusk. The car comes down it with its lamps on.
   The cuts between shots run on time, not on scroll, so nobody can stop halfway through one. */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

const head = `precision highp float; varying vec2 v; uniform float time,amt,flash; uniform vec4 fit; uniform vec2 eye;
  float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  vec2 at(vec2 s){ return (s-fit.xy)*fit.zw; }                    // screen to picture, both measured from the top left
  vec4 tx(sampler2D t,vec2 q){ return texture2D(t,vec2(q.x,1.-q.y)); }
  float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }`;

// the big word, standing behind the car: it wipes on from the left with a glint at its edge
const lettering = `uniform sampler2D word; uniform vec4 wbox; uniform float wordOn; uniform vec3 ink;
  vec3 letters(vec3 c,vec2 s,float hide){ vec2 w=(s-wbox.xy)/wbox.zw; if(w.x<=0.||w.x>=1.||w.y<=0.||w.y>=1.) return c;
    float a=texture2D(word,vec2(w.x,1.-w.y)).a, o=smoothstep(w.x-.02,w.x+.22,wordOn*1.24), g=exp(-pow((w.x-wordOn*1.3+.06)/.05,2.))*step(wordOn,.999);
    return mix(c,mix(vec3(1.),ink,w.y)*(.94+g*.3),a*o*hide); }`;

// how every later shot is entered and left: a rush towards `eye` and a burst of light in the colour of the next place
const main = `uniform vec3 fc; uniform float asp,dim;
  void main(){ vec2 s=vec2(v.x,1.-v.y); float j=hash(gl_FragCoord.xy); vec3 c;
    if(amt<.002) c=shade(s,j); else { c=vec3(0.); for(int i=0;i<9;i++) c+=shade(eye+(s-eye)*(1.-(float(i)+j)/9.*.36*amt),j); c/=9.; }
    float r=length((s-eye)*vec2(asp,1.)); c=mix(c,fc,clamp(flash*1.35-r*.5*(1.-flash),0.,1.)); c+=fc*flash*.4/(1.+r*r*12.);
    c+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.009; gl_FragColor=vec4(mix(c,vec3(.035,.039,.078),dim),1.); }`;

const STUDIO = `${head}${lettering}
  uniform sampler2D pic,mask; uniform float lamp,run,day,sheen,asp;
  vec3 shade(vec2 s,out float car){
    vec2 q=at(s); vec3 c=tx(pic,q).rgb; vec3 m=tx(mask,q).rgb; car=m.r; float l=lum(c);
    float d=q.x+(q.y-.5)*-.16;                                    // the light leans back a little as it travels
    float lit=smoothstep(run+.02,run-.24,d);                      // what it has passed stays lit
    float beam=exp(-pow((d-run)/.055,2.))*smoothstep(-.1,.1,run)*(1.-smoothstep(.95,1.2,run));
    // the place: the photograph brought down to dusk, darker towards the lens
    vec3 dusk=pow(c,vec3(1.55,1.45,1.3))*vec3(.52,.56,.66); dusk*=mix(1.,.42,smoothstep(.62,1.05,q.y)); dusk*=mix(.72,1.,smoothstep(-.05,.45,q.y));
    vec3 place=dusk*(.035+.965*day)+c*beam*.16*smoothstep(.5,.7,q.y);
    place=letters(place,s,1.);                                       // the word stands behind the car
    vec3 body=c*(.02+.06*day)+c*lit*vec3(.97,.98,1.)*(.9+.1*day);
    body+=(c*.9+pow(l,3.)*.5)*beam*vec3(.92,.97,1.);              // the light itself, strongest on bright paint
    float sh=exp(-pow((d-sheen)/.04,2.)); body+=c*l*sh*.42;       // now and then a softer one goes by
    vec3 o=mix(place,body,car);
    o+=c*m.g*lamp*.9+vec3(.78,.9,1.)*m.b*lamp*(.34-.16*day);       // lamps and the glow round them
    return o; }
  void main(){ vec2 s=vec2(v.x,1.-v.y); float car; vec3 c;
    if(amt<.002) c=shade(s,car);
    else { c=vec3(0.); float j=hash(gl_FragCoord.xy); for(int i=0;i<10;i++){ float k=1.-(float(i)+j)/10.*.34*amt; c+=shade(eye+(s-eye)*k,car); } c/=10.; }
    vec2 e=(s-eye)*vec2(asp,1.); float r=length(e); c+=vec3(.8,.91,1.)*flash*(.55/(1.+r*r*9.)+.75*flash*exp(-r*1.1));
    c+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.008; gl_FragColor=vec4(c,1.); }`;

const TUNNEL = `${head}
  uniform sampler2D pic,mask,plate; uniform float go,asp,spin; const vec2 VP=vec2(.914,.597);
  vec3 wall(vec2 q,float j){ vec2 d=q-VP; vec3 o=vec3(0.); float near=smoothstep(.03,.3,length(d*vec2(1.5,1.))); // .34 = two pillar gaps, so both passes always line up
    for(int p=0;p<2;p++){ float f=fract(go+float(p)*.5); vec3 c=vec3(0.); for(int i=0;i<6;i++){ float s=(f-.5)*.34+(float(i)+j)/6.*.055-.03; c+=tx(plate,VP+d*exp(-s*near)).rgb; } o+=c/6.*(1.-abs(2.*f-1.)); }
    float wallpart=smoothstep(.45,.25,q.x)*smoothstep(.02,.16,q.y)*(1.-smoothstep(.68,.74,q.y)); o=mix(o,clamp((o-.52)*1.5+.5,0.,1.2),wallpart*.8); // keep the pillars crisp
    return o; }
  vec2 hub(vec2 q,vec2 c,vec2 r,float a){ vec2 p=(q-c)/r; float s=sin(a),k=cos(a); return c+vec2(p.x*k-p.y*s,p.x*s+p.y*k)*r; }
  vec3 shade(vec2 s,float j){ vec2 q=at(s); vec3 m=tx(mask,q).rgb; vec3 c=vec3(0.);
    if(m.r<.995) c=wall(q,j);
    if(m.r>.005){ vec3 car=tx(pic,q).rgb;
      for(int w=0;w<2;w++){ vec2 h=w==0?vec2(.6093,.6715):vec2(.6917,.6485), r=w==0?vec2(.0158,.0785):vec2(.0098,.0625); float e=length((q-h)/r); // turning wheels
        if(e<1.){ vec3 t=vec3(0.); for(int i=0;i<8;i++) t+=tx(pic,hub(q,h,r,spin+(float(i)+j)*.085)).rgb; car=mix(car,t/8.,1.-smoothstep(.9,1.,e)); } }
      float b=sin(6.2832*(q.x*2.1+q.y*.5-go*2.)); float l=lum(car); car*=1.+m.b*(smoothstep(.1,.95,b)*.42*smoothstep(.1,.55,l)-.07); // roof lights slide back over the paint
      car+=tx(pic,q).rgb*m.g*.35; c=mix(c,car,m.r); }
    return c; }
  void main(){ vec2 s=vec2(v.x,1.-v.y); float j=hash(gl_FragCoord.xy); vec3 c;
    if(amt<.002) c=shade(s,j); else { c=vec3(0.); for(int i=0;i<9;i++) c+=shade(eye+(s-eye)*(1.-(float(i)+j)/9.*.42*amt),j); c/=9.; }
    c*=mix(1.,.5,smoothstep(.55,1.02,s.y)); c=mix(c,c*c*(3.-2.*c),.35);
    float r=length((s-eye)*vec2(asp,1.)); vec3 sun=vec3(1.,.93,.87); c=mix(c,sun,clamp(flash*1.35-r*.5*(1.-flash),0.,1.)); c+=sun*flash*.4/(1.+r*r*14.);
    c+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.01; gl_FragColor=vec4(c,1.); }`;

const PROFILE = `${head}${lettering}
  uniform sampler2D pic,under,bg; uniform vec4 bgfit; uniform float run,day,sheen,scan,cage; const float G=.812;
  vec4 body(vec2 q){ if(q.x<=0.||q.x>=1.||q.y<=0.||q.y>=1.) return vec4(0.); vec4 c=tx(pic,q); c.rgb*=c.a; if(cage>.5){ vec4 k=tx(under,q); k.rgb*=k.a; c=mix(k,c,smoothstep(scan-.004,scan+.004,q.x)); } return c; }
  vec3 light(vec4 c,vec2 q){ vec3 o=c.rgb/max(c.a,.001); float l=lum(o), d=q.x+(q.y-.5)*-.12;
    float lit=smoothstep(run+.02,run-.26,d), beam=exp(-pow((d-run)/.06,2.))*smoothstep(-.1,.1,run)*(1.-smoothstep(.95,1.2,run)), sh=exp(-pow((d-sheen)/.04,2.));
    vec3 r=o*(.02+.07*day)+o*lit*mix(vec3(.93,.96,1.),vec3(.86,.93,1.04),cage)*mix(.92,.86,cage)+(o*.9+pow(l,3.)*.5)*beam*vec3(.94,.97,1.)+o*l*sh*.4;
    if(cage>.5){ float g=abs(q.x-scan); r*=mix(1.,.62,smoothstep(.0,.05,q.x-scan)); r+=(o*.9+.05)*exp(-g*16.)*vec3(.75,.9,1.)*step(.001,scan)*step(scan,.999); }
    return r; }
  vec3 place(vec2 s,vec2 q){ vec2 b=(s-bgfit.xy)*bgfit.zw; float down=max(0.,q.y-G); b.x+=sin(b.y*420.+time*1.3)*.0009*smoothstep(.0,.12,down);
    vec3 c=tx(bg,b).rgb*mix(1.,.55,cage); c*=mix(.62,1.,smoothstep(-.05,.5,s.y)); c*=mix(1.,.5,smoothstep(.72,1.,s.y));
    c*=.03+.97*day; c+=vec3(.7,.85,1.)*exp(-abs(q.x-run)*11.)*.1*smoothstep(-.1,.1,run)*(1.-smoothstep(.95,1.2,run))*(1.-day*.6); return c; }
  float gate(vec2 q){ if(cage<.5||scan<.001||scan>.999) return 0.; float g=abs(q.x-scan); return exp(-g*620.)+exp(-g*34.)*.2; }
  vec3 shade(vec2 s,float j){ vec2 q=at(s); vec3 c=place(s,q); vec3 gl=vec3(.8,.92,1.);
    float top=smoothstep(-.16,.02,q.y); c=letters(c,s,1.); c+=gl*gate(q)*top*smoothstep(G+.07,G,q.y);
    if(q.y>G-.03){ float d=q.y-G; vec2 m=vec2(q.x+sin(q.y*190.+time*1.2)*.0016*(1.+d*14.)+sin(q.y*71.-time*.8)*.0013,2.*G-q.y+.006); // the reflection
      vec4 r=body(m); r.a*=smoothstep(.0,.05,G+.02-m.y+.03); c=mix(c,light(r,m)*vec3(.5,.56,.66),r.a*.72*(1.-.75*smoothstep(0.,.5,d))*step(0.,d)); c+=gl*gate(m)*.35*step(0.,d)*(1.-smoothstep(0.,.35,d)); }
    vec4 b=body(q); if(b.a>.002) c=mix(c,light(b,q),b.a);
    c+=gl*gate(q)*.28*b.a; return c; }
  ${main}`;

const REAR = `${head}${lettering}
  uniform sampler2D pic,mask; uniform float lamp,run,day,sheen;
  vec3 shade(vec2 s,float j){ vec2 q=at(s); vec3 c=tx(pic,clamp(q,.002,.998)).rgb, m=tx(mask,clamp(q,.0,1.)).rgb; float l=lum(c), d=q.x*2.-.5+(q.y-.5)*-.14; float in_=step(0.,q.y)*step(q.y,1.);
    float lit=smoothstep(run+.02,run-.26,d), beam=exp(-pow((d-run)/.06,2.))*smoothstep(-.1,.1,run)*(1.-smoothstep(1.1,1.3,run)), sh=exp(-pow((d-sheen)/.045,2.));
    vec3 far=c*mix(1.5,1.,smoothstep(.0,.5,q.y))*(.05+.95*day)*vec3(1.05,1.,1.12); far+=vec3(1.,.12,.03)*lamp*.05*exp(-pow((q.y-.9)/.12,2.))*exp(-pow((q.x-.62)/.13,2.)); // red on the floor
    far=letters(far,s,1.); vec3 o=c*(.02+.05*day)+c*lit*1.12+(c*1.1+pow(l,3.)*.5)*beam+c*l*sh*.6;
    o=mix(far,o,m.r); o+=c*m.g*lamp*.9+vec3(1.,.13,.04)*m.b*lamp*.38; return o*mix(1.,.6,smoothstep(.75,1.05,s.y)); }
  ${main}`;

const ROAD = `${head}${lettering}
  uniform sampler2D pic,mask,car; uniform vec3 pos; uniform float turn,lampOn;               // pos = car centre in picture pixels, and its scale
  float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }
  vec3 shade(vec2 s,float j){ vec2 q=at(s); q=vec2(clamp(q.x,.001,.999),abs(q.y)); float low=q.y; q.y=min(q.y,.998); vec3 c=tx(pic,q).rgb; float sky=tx(mask,q).r;
    c=pow(c,vec3(1.62,1.5,1.36))*vec3(.68,.74,.84); c*=mix(1.,.74,sky);                          // the photograph, an hour later
    float band=smoothstep(.17,.3,q.y)*(1.-smoothstep(.42,.6,q.y))*(1.-smoothstep(.55,.75,q.x)*.7); vec2 f=vec2(q.x*5.-time*.03,q.y*13.+time*.004); // mist in the valley
    float mist=n2(f)*.55+n2(f*2.1+vec2(time*.02,3.))*.3+n2(f*4.3)*.15; c=mix(c,vec3(.5,.62,.74),band*smoothstep(.42,.85,mist)*.55); c=letters(c,s,sky);
    vec2 px=q*vec2(2500.,1406.)-pos.xy; float a=sin(turn),b=cos(turn); vec2 w=vec2(px.x*b-px.y*a,px.x*a+px.y*b)*2./pos.z+vec2(340.,380.); vec2 k=w/vec2(740.,520.);
    vec2 ahead=w-vec2(20.,452.); float pool=exp(-pow(dot(ahead,vec2(.9,-.43))/190.,2.)-pow(dot(ahead,vec2(.43,.9))/62.,2.)); c+=c*vec3(1.,.95,.84)*pool*2.6*lampOn; // light on the tarmac
    if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.){ vec4 t=tx(car,k); vec3 o=pow(t.rgb,vec3(1.25))*vec3(.86,.93,1.04); c=mix(c,o,t.a); }
    float g1=length(w-vec2(230.,337.)), g2=length(w-vec2(113.,287.)); c+=vec3(1.,.95,.86)*lampOn*(exp(-g1*.12)*1.1+exp(-g2*.14)*.9+exp(-g1*.022)*.2+exp(-g2*.024)*.14);
    return mix(c,vec3(.02,.026,.04),smoothstep(.86,1.06,low)); }
  ${main}`;

/* Where the car can be on the road: `u` runs up the hill from the camera. The two curves are the kerb and the centre line. */
const lane = (u) => { const kerb = ((-3.4927e-8 * u - 5.2018e-6) * u - 0.418918) * u + 655.23; const line = ((-6.45615e-8 * u + 5.843e-5) * u - 0.484816) * u + 889.88; return kerb + 0.75 * (line - kerb); };
const slope = (u) => Math.atan2(lane(u + 20) - lane(u - 20), 40);
const V = (...n) => ({ value: new THREE.Vector4(...n) });
const rgb = (h) => ({ value: new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace) });

export const WORDS = ['JETOUR', null, '4,785', 'T2', '80%', '1,000 km'];

export function createShots({ small, still, load, blank }) {
  const pics = (...k) => Object.fromEntries(k.map((x) => [x, { value: blank }])); const nums = (...k) => Object.fromEntries(k.map((x) => [x, { value: 0 }]));
  const common = () => ({ ...nums('time', 'amt', 'flash', 'dim'), asp: { value: 1 }, fit: V(0, 0, 1, 1), eye: { value: new THREE.Vector2(0.5, 0.5) } });
  const worded = (ink, fc) => ({ ...common(), ...pics('word'), wbox: V(0, 0, 1, 1), wordOn: { value: 0 }, ink: rgb(ink), fc: rgb(fc) });
  const lit = () => nums('lamp', 'run', 'day', 'sheen');
  const U = [
    { ...worded('#bdd6f2', '#fff'), ...pics('pic', 'mask'), ...lit() },
    { ...common(), ...pics('pic', 'mask', 'plate'), ...nums('go', 'spin') },
    { ...worded('#b9cdf0', '#ffede0'), ...pics('pic', 'under', 'bg'), bgfit: V(0, 0, 1, 1), ...lit(), ...nums('scan', 'cage') },
    { ...worded('#ff9a6b', '#ff5a36'), ...pics('pic', 'mask'), ...lit() },
    { ...worded('#9fd4ff', '#dcecff'), ...pics('pic', 'under', 'bg'), bgfit: V(0, 0, 1, 1), ...lit(), scan: { value: 0 }, cage: { value: 1 } },
    { ...worded('#cfe2f5', '#e8f1fb'), ...pics('pic', 'mask', 'car'), pos: { value: new THREE.Vector3() }, ...nums('turn', 'lampOn') },
  ];
  const mats = [STUDIO, TUNNEL, PROFILE, REAR, PROFILE, ROAD].map((fragmentShader, i) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U[i], fragmentShader, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }' }));
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mats[0]); mesh.frustumCulled = false;

  // each shot's pictures, fetched in the order they are seen
  const m = small ? '-m' : ''; const own = {}; const ready = [false, false, false, false, false, false];
  const FILES = [{ pic: `studio${m}`, mask: 'studio-mask' }, { pic: `tunnel${m}`, mask: 'tunnel-mask', plate: 'tunnel-plate' }, { pic: `side${m}`, bg: `dusk${m}` }, { pic: `rear${m}`, mask: 'rear-mask' }, { pic: `paint${m}`, under: `steel${m}`, bg: `dusk${m}` }, { pic: `road${m}`, mask: 'road-mask', car: 'roadcar' }];
  const fetchShot = async (i) => { const got = await Promise.all(Object.entries(FILES[i]).map(async ([k, n]) => { own[n] ||= load(`${DIR}/open/${n}.webp`); const t = await own[n]; if (t) U[i][k].value = t; return !!t; })); ready[i] = got.every(Boolean); };
  const first = fetchShot(0); const rest = first.then(async () => { for (let i = 1; i < FILES.length; i++) await fetchShot(i); });

  const c = CUT.map(() => 0); let cur = -1; let st = 0; let clock = 0; const ratios = WORDS.map(() => 4);
  // where a photograph sits: k = its width in screens, (px,py) = the point in it that lands on (sx,sy)
  const fit = (u, k, shape, asp, px, py, sx, sy, key = 'fit') => { const h = (k * asp) / shape; u[key].value.set(sx - px * k, sy - py * h, 1 / k, 1 / h); u.asp.value = asp; };
  const spot = (u, px, py) => { const f = u.fit.value; u.eye.value.set(f.x + px / f.z, f.y + py / f.w); };
  const word = (u, i, asp, high, wide, cx, y) => { const w = Math.min(wide, (high * ratios[i]) / asp); u.wbox.value.set(cx - w / 2, y, w, (w * asp) / ratios[i]); };
  const sweep = (from, secs, every) => { const x = (st - from) % every; return still || st < from || x > secs ? -1 : mix(0.02, 0.98, x / secs); }; // a soft light that goes by now and then

  const shots = [
    ({ u, p, asp, tall, lv }) => { // studio
      const push = smooth(0, CUT[0], p); const dash = lv ** 2.4; const drift = still ? 0 : smooth(0, 9, st) * 0.025;
      const car = tall ? 0.99 : Math.min(0.51, 0.98 / asp); // how much of the screen the car fills
      const k = (car / 0.4432) * (0.965 + drift + push * 0.16 + dash * 0.5) * (1 + (1 - smooth(0, 2.8, st)) * 0.05); // 0.4432 = the car's share of the picture
      fit(u, k, 3260 / 1350, asp, 0.5774, 0.53, (tall ? 0.5 : 0.6) - (tall ? 0 : push * 0.05), tall ? 0.355 : 0.43 + push * 0.03); spot(u, 0.485, 0.513);
      u.lamp.value = still ? 0.6 : (st < 0.42 ? smooth(0.12, 0.2, st) * 0.7 * (st > 0.24 && st < 0.32 ? 0.25 : 1) : mix(0.7, 1.15, smooth(0.42, 0.8, st))) * mix(1, 0.6, smooth(2, 3.4, st)) + dash * 1.5;
      u.run.value = mix(0.28, 1.25, smooth(0.7, 3, st)); u.day.value = smooth(1.2, 3.4, st); u.wordOn.value = smooth(1.3, 3, st);
      const loop = (st - 6) % 8; u.sheen.value = still || st < 6 || loop > 2.6 ? -1 : mix(0.3, 0.9, loop / 2.6);
      word(u, 0, asp, 0.215, tall ? 0.9 : 0.84, (tall ? 0.5 : 0.47) - push * 0.03, (tall ? 0.15 : 0.125) - push * 0.02);
      u.amt.value = still ? 0 : dash; u.flash.value = dash * 1.15;
    },
    ({ u, p, dt, asp, tall, lv, settle, move }) => { // tunnel
      const l2 = lv * lv; const along = smooth(CUT[0], CUT[1], p); if (!still) { u.go.value = (u.go.value + dt * (0.95 + Math.min(1.1, Math.abs(move) * 26) + l2 * 1.4)) % 100; u.spin.value = (u.spin.value - dt * 21) % 6.2832; }
      const car = (tall ? 0.98 : Math.min(0.5, 1.02 / asp)) * (0.94 + along * 0.1 + (1 - settle) * 0.16 + l2 * 0.5);
      const k = Math.max(car / 0.41, tall ? 0 : 1.16); const h = (k * asp) / 1.5023; const shake = still ? 0 : 0.0011;
      const sx = tall ? 0.5 : Math.min(0.62, 0.5 * k - 0.002) - l2 * 0.12; const sy = tall ? 0.41 : clamp(0.485, 1 - 0.433 * h + 0.004, 0.567 * h - 0.004);
      fit(u, k, 1.5023, asp, 0.5, 0.567, sx + Math.sin(clock * 9.1) * shake * 0.6, sy + (Math.sin(clock * 13.7) + Math.sin(clock * 21.3)) * shake); spot(u, lv > 0 ? 0.914 : 0.47, lv > 0 ? 0.597 : 0.54);
      u.amt.value = still ? 0 : Math.max((1 - settle) * 0.9, l2); u.flash.value = Math.max((1 - settle) ** 2 * 0.62, l2 * 1.2);
    },
    (o) => profile(o, 2), // side
    ({ u, p, asp, tall, lv, settle }) => { // rear
      const along = smooth(CUT[2], CUT[3], p); const l2 = lv ** 2.2; const car = tall ? 1.02 : Math.min(0.5, 0.96 / asp);
      const k = (car / 0.462) * (0.97 + along * 0.1 + (1 - settle) * 0.14 + l2 * 0.6);
      fit(u, k, 3800 / 1800, asp, 0.505, 0.55, tall ? 0.5 : 0.37 + along * 0.02, tall ? 0.42 : 0.49); spot(u, 0.561, 0.56);
      u.lamp.value = still ? 0.7 : mix(1.25, 0.7, smooth(0.8, 2.6, st)) * smooth(0, 0.25, st) + l2; u.run.value = mix(-0.15, 1.35, smooth(0.2, 2.3, st)); u.day.value = smooth(0.3, 2.2, st); u.wordOn.value = smooth(0.7, 2.1, st); u.sheen.value = sweep(6, 2.8, 8);
      word(u, 3, asp, tall ? 0.15 : 0.34, 0.8, tall ? 0.5 : 0.5, tall ? 0.135 : 0.115);
      u.amt.value = still ? 0 : Math.max((1 - settle) * 0.9, l2); u.flash.value = Math.max((1 - settle) ** 2 * 0.7, l2 * 1.1); u.fc.value.setStyle(lv > 0 ? '#ff6a45' : '#ff5a36', THREE.LinearSRGBColorSpace);
    },
    (o) => profile(o, 4), // steel
    ({ u, p, asp, tall, settle }) => { // road
      const along = smooth(CUT[4], 0.93, p); const far = still ? 1 : 1 - Math.exp(-st / 4.5); const x = mix(1560, tall ? 1190 : 1180, far) - along * 60 - (still ? 0 : Math.min(60, st * 1.2));
      u.pos.value.set(1500 + x / 2, 900 + lane(x) / 2, 1 - (x - 600) * 0.0003); u.turn.value = -(slope(x) - slope(600)); u.lampOn.value = still ? 0.8 : smooth(0, 0.5, st) * 0.85;
      const wide = still ? 1 : smooth(0.1, 4.2, st); // starts close on the car, ends on the whole valley
      const cx = u.pos.value.x / 2500; const cy = u.pos.value.y / 1406;
      if (tall) { const h = mix(0.98, 0.75, wide); const k = (h * 1.778) / asp; fit(u, k, 1.778, asp, cx, 0, Math.max(0.5, 1.002 - (1 - cx) * k), mix(-0.04, 0.05, wide)); } else {
        const base = Math.max(1, 1.778 / asp); const k = base * (mix(1.62, 1, wide) + (1 - along) * 0.02 * wide + (1 - settle) * 0.12); const h = (k * asp) / 1.778;
        const left = clamp(mix(0.6, cx, wide * 0.7) - cx * k, 1 - k, 0); const top = clamp(0.56 - cy * h, 1 - h, 0); fit(u, k, 1.778, asp, 0, 0, left, mix(top, 0.125, wide)); // the sky above the photo is its own reflection
      }
      spot(u, cx, cy); u.wordOn.value = smooth(1.4, 3, st); word(u, 5, asp, tall ? 0.1 : 0.15, tall ? 0.88 : 0.46, tall ? 0.5 : 0.275, tall ? 0.115 : 0.11);
      u.amt.value = still ? 0 : (1 - settle) * 0.9; u.flash.value = (1 - settle) ** 2 * 0.8; u.dim.value = smooth(0.955, 1, p);
    },
  ];
  // the car side-on over still water: whole for the length, opened up for the steel
  function profile({ u, p, asp, tall, lv, settle }, i) {
    const steel = i === 4; const along = smooth(CUT[i - 1], CUT[i], p); const l2 = lv ** 2.2; const out = steel || still ? 1 : smooth(0, 3.4, st);
    const car = tall ? 0.97 : Math.min(0.56, 1.1 / asp); const k = (car / 0.768) * (steel ? 0.98 + along * 0.05 : mix(1.5, 1, out) + along * 0.03) * (1 + (1 - settle) * 0.12 + l2 * 0.5);
    const hold = steel ? 0.5 : mix(0.72, 0.5, out); const gy = tall ? 0.565 : steel ? 0.735 : 0.765; const sx = tall ? 0.5 : 0.6;
    fit(u, k, 1920 / 810, asp, hold, 0.812, sx + (tall ? 0 : (0.5 - along) * 0.02), gy + (1 - out) * 0.05);
    const hy = gy - (tall ? 0.075 : 0.13); const sc = Math.max(hy / 0.652, (1 - hy) / 0.348, asp / 1.5) * 1.02; fit(u, (sc * 1.5) / asp, 1.5, asp, (steel ? 0.46 : 0.56) + (hold - 0.5) * 0.25 + along * 0.03, 0.652, 0.5, hy, 'bgfit');
    spot(u, steel ? 0.5 : 0.13, 0.5); u.eye.value.x = clamp(u.eye.value.x, 0.05, 0.95);
    u.run.value = 1.3; u.day.value = 1; u.sheen.value = steel ? -1 : sweep(1.2, 2.8, 8); u.wordOn.value = smooth(0.6, 2.2, st);
    if (steel) u.scan.value = still ? (p > 0.66 ? 1 : 0) : mix(0, 1, smooth(0.632, 0.728, p));
    word(u, i, asp, tall ? 0.12 : steel ? 0.27 : 0.235, tall ? 0.9 : 0.6, tall ? 0.5 : 0.55, tall ? 0.15 : steel ? 0.12 : 0.105);
    u.amt.value = still ? 0 : Math.max((1 - settle) * 0.9, l2); u.flash.value = Math.max((1 - settle) ** 2, l2 * 1.1);
    u.fc.value.setStyle(steel ? (lv > 0 ? '#e8f1fb' : '#ffb39a') : (lv > 0 ? '#ff5a36' : '#ffede0'), THREE.LinearSRGBColorSpace);
  }

  return {
    mesh, first, rest,
    setWord: (i, tex, r) => { U[i].word.value = tex; ratios[i] = r; },
    draw: (p, dt, asp, move) => {
      clock += dt;
      CUT.forEach((at, i) => { // one timer per cut; cuts far from the current place finish at once
        const on = p > at && ready[i + 1]; c[i] = still ? +on : clamp(c[i] + (on ? dt : -dt) / 1.2);
        if (on && i + 1 < CUT.length && p > CUT[i + 1] && ready[i + 2]) c[i] = 1; if (i > 0 && p <= CUT[i - 1]) c[i] = 0;
      });
      let now = 0; c.forEach((x, i) => { if (x >= 0.42) now = i + 1; });
      if (now !== cur) { cur = now; st = 0; mesh.material = mats[cur]; } st = still ? 99 : st + dt;
      const inn = cur ? clamp((c[cur - 1] - 0.42) / 0.58) : 1; const lv = cur < c.length ? clamp(c[cur] / 0.42) : 0;
      const u = U[cur]; u.time.value = clock; shots[cur]({ u, p, dt, asp, tall: asp < 1, lv, settle: 1 - (1 - inn) ** 3, move });
      return { shot: cur, busy: !still && (cur === 1 || st < 9 || lv > 0) };
    },
    dispose: () => { Object.values(own).forEach((t) => t.then((x) => x?.dispose())); mats.forEach((x) => x.dispose()); mesh.geometry.dispose(); },
  };
}
