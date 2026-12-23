import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { COLOURS, DIR, OFFICIAL, PLACES, SCENES, SPECS, TECH } from './jetour/content';
import useScrub from './jetour/useScrub';
import DriverAids from './jetour/DriverAids';
import Photos from './jetour/Photos';
import Beneath from './jetour/Beneath';
import MeetT1 from './jetour/MeetT1';
import Compare from './jetour/Compare';
import './DemoJetour.css';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* A dial that fills once the car has powered up. */
function Gauge({ value, max, unit, label, on }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return undefined; if (reduced()) { setN(value); return undefined; }
    let raf; const t0 = performance.now() + 900;
    const run = (t) => { const k = clamp((t - t0) / 1500); setN(value * (1 - (1 - k) ** 3)); if (k < 1) raf = requestAnimationFrame(run); };
    raf = requestAnimationFrame(run); return () => cancelAnimationFrame(raf);
  }, [on, value]);
  const len = 2 * Math.PI * 50 * 0.75;
  return (
    <div className="jt-gauge">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="50" className="jt-g-track" strokeDasharray={`${len} 999`} />
        <circle cx="60" cy="60" r="50" className="jt-g-fill" strokeDasharray={`${(len * n) / max} 999`} />
        {Array.from({ length: 28 }, (_, i) => <line key={i} x1="60" y1="17" x2="60" y2={i % 9 ? 20 : 23} transform={`rotate(${-135 + i * 10} 60 60)`} />)}
      </svg>
      <p><b>{Math.round(n)}</b><span>{unit}</span></p>
      <small>{label}</small>
    </div>
  );
}

const CHAPTERS = [['Start', 0], ['Front', 0.2], ['Side', 0.38], ['Back', 0.535], ['Steel', 0.735], ['Drive', 0.88]];

/* ── The film: one walk around the car, dawn to night ─────────────────── */
function Film() {
  const sec = useRef(null); const canvas = useRef(null); const hero = useRef(null); const notes = useRef([]); const pin = useRef(null); const face = useRef(null);
  const [state, setState] = useState('loading'); // loading | ready | plain
  const [at, setAt] = useState(0);

  useEffect(() => {
    let film; let raf = 0; let dead = false; let visible = true; let chapter = 0;
    const el = sec.current; const cv = canvas.current;
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    new Image().src = `${DIR}/360/snow/${small ? 's' : 'l'}/21.webp`; // first view, fetched while the 3D engine loads
    const progress = () => clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - window.innerHeight));
    const words = (p) => {
      const h = 1 - smooth(0.05, 0.11, p); hero.current.style.opacity = h; hero.current.style.visibility = h < 0.01 ? 'hidden' : 'visible';
      SCENES.forEach((s, i) => {
        const n = notes.current[i]; if (!n) return; const o = smooth(s.from, s.from + 0.035, p) * (1 - smooth(s.to - 0.03, s.to, p));
        n.style.opacity = o; n.style.visibility = o < 0.01 ? 'hidden' : 'visible'; n.style.setProperty('--turn', `${(1 - smooth(s.from, s.from + 0.05, p)) * 38 - smooth(s.to - 0.03, s.to, p) * 38}deg`);
      });
      let c = 0; CHAPTERS.forEach(([, x], i) => { if (p > x - 0.08) c = i; }); if (c !== chapter) { chapter = c; setAt(c); }
      face.current.style.opacity = 1 - smooth(0.955, 0.985, p);
    };
    const loop = (t) => { if (dead) return; if (visible) { film?.set(progress()); words(film ? film.draw(t) : progress()); } raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '10%' }); io.observe(el);
    const ro = new ResizeObserver(() => film?.resize()); ro.observe(cv);
    import('./jetour/film').then(({ createFilm }) => {
      if (dead) return;
      film = createFilm(cv, { small, still: reduced(), onReady: () => !dead && setState('ready'), onColour: (a, b) => { pin.current?.style.setProperty('--a', a); pin.current?.style.setProperty('--b', b); } });
    }).catch(() => { if (!dead) setState('plain'); });
    raf = requestAnimationFrame(loop);
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); film?.dispose(); };
  }, []);

  const jump = (x) => { const el = sec.current; window.scrollTo({ top: el.offsetTop + x * (el.offsetHeight - window.innerHeight), behavior: reduced() ? 'auto' : 'smooth' }); };
  return (
    <section className={`jt-film is-${state}`} ref={sec} id="film">
      <div className="jt-film-pin" ref={pin}>
        <canvas ref={canvas} className="jt-canvas" role="img" aria-label="The Jetour T2 turning in a hill landscape as you scroll" />
        {state === 'plain' && <img className="jt-plain" src={`${DIR}/360/snow/l/21.webp`} alt="Jetour T2 from the front corner" />}
        <div className="jt-hero" ref={hero}>
          <div className="jt-hero-copy">
            <h1><span>139 km on battery.</span> <span>1,000 km in all.</span></h1>
            <p>The Jetour T2 is a plug-in hybrid SUV with all-wheel drive. Scroll to walk around it.</p>
            <div className="jt-acts">
              <button type="button" className="jt-btn" onClick={() => jump(0.2)}>Start the walkaround</button>
              <button type="button" className="jt-btn jt-btn--glass" onClick={() => document.getElementById('colours').scrollIntoView()}>Pick a colour</button>
            </div>
          </div>
          <div className="jt-dash jt-glass">
            <Gauge value={280} max={320} unit="kW" label="Combined power" on={state !== 'loading'} />
            <Gauge value={610} max={700} unit="N·m" label="Combined torque" on={state !== 'loading'} />
            <div className="jt-cell">
              <p><b>18.5</b><span>kWh battery</span></p>
              <div className="jt-bars" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
              <small>Fast charge in 35 minutes</small>
            </div>
          </div>
        </div>
        {SCENES.map((s, i) => (
          <article key={s.id} className={`jt-note jt-glass jt-note--${s.side}`} ref={(n) => { notes.current[i] = n; }}>
            <h2>{s.h}</h2>
            <p>{s.p}</p>
            {s.facts && <dl>{s.facts.map(([v, k]) => <div key={k}><dd>{v}</dd><dt>{k}</dt></div>)}</dl>}
          </article>
        ))}
        <ol className="jt-rail" ref={face}>
          {CHAPTERS.map(([l, x], i) => <li key={l}><button type="button" aria-current={i === at ? 'step' : undefined} onClick={() => jump(x)}>{l}</button></li>)}
        </ol>
      </div>
    </section>
  );
}

/* ── Cabin: the camera drops through the roof, into the driver's seat, out over the luggage ── */
const LAYERS = [
  { z: 0, h: 'Lift the roof off', p: 'Five seats, a flat load floor behind them, and a 64-inch glass roof when the lid is back on.' },
  { z: 1900, h: 'Sit behind the wheel', p: 'One 15.6-inch screen in the middle, grab handles where you need them, and real switches within reach.' },
  { z: 3800, h: 'Pack for a week', p: 'More than 50 places to put things. The rear seats fold flat when the car has to be the tent.' },
];
function Cabin() {
  const ref = useScrub((p, el) => {
    const cam = smooth(0.24, 0.46, p) * 1900 + smooth(0.6, 0.82, p) * 1900;
    el.style.setProperty('--cam', `${cam}px`);
    el.style.setProperty('--tilt', `${(1 - smooth(0, 0.16, p)) * 62}deg`);
    el.style.setProperty('--roll', `${(1 - smooth(0.6, 0.86, p)) * -16}deg`);
    LAYERS.forEach((l, i) => {
      const d = cam - l.z; const seen = d > 0 ? 1 - smooth(200, 820, d) : smooth(-1850, -1050, d);
      el.style.setProperty(`--o${i}`, seen); el.style.setProperty(`--t${i}`, d > 0 ? 1 - smooth(20, 380, d) : smooth(-420, -20, d));
    });
  });
  const pics = [['plan', 'The T2 from above with its roof removed, showing green seats'], ['cockpit', 'Driver’s view of the T2 dashboard with green trim'], ['packed', 'The T2 from above with every door open and luggage in the back']];
  return (
    <section className="jt-cabin" ref={ref} id="cabin">
      <div className="jt-cabin-pin">
        <div className="jt-cabin-world">
          {pics.map(([k, alt], i) => <img key={k} className={`jt-lay jt-lay--${k}`} src={`${DIR}/${k}.webp`} alt={alt} loading="lazy" style={{ '--z': `${-LAYERS[i].z}px`, '--o': `var(--o${i})` }} />)}
        </div>
        {LAYERS.map((l, i) => <div className="jt-cabin-note" key={l.h} style={{ opacity: `var(--t${i})` }}><h2>{l.h}</h2><p>{l.p}</p></div>)}
      </div>
    </section>
  );
}

/* ── Terrain: four places on a turning drum ───────────────────────────── */
function Terrain() {
  const [on, setOn] = useState(0);
  const ref = useScrub((p, el) => {
    const x = p * (PLACES.length - 1); const i = Math.min(PLACES.length - 1, Math.floor(x + 1e-6)); const at = Math.min(PLACES.length - 1, i + smooth(0.3, 0.7, x - i));
    el.style.setProperty('--spin', `${-at * 90}deg`); setOn(Math.round(at));
  });
  return (
    <section className={`jt-places jt-places--${PLACES[on].img}`} ref={ref} id="terrain">
      <div className="jt-places-pin">
        <div className="jt-drum-view"><div className="jt-drum">
          {PLACES.map((x, i) => <figure key={x.img} style={{ '--a': `${i * 90}deg` }}><img src={`${DIR}/${x.img}.webp`} alt={`Jetour T2: ${x.p.toLowerCase()}`} loading="lazy" style={{ objectPosition: x.pos }} /></figure>)}
        </div></div>
        <div className="jt-places-list">
          <h2>Where it goes</h2>
          <ul>{PLACES.map((x, i) => <li key={x.h} className={i === on ? 'is-on' : ''}><b>{x.h}</b><span>{x.p}</span></li>)}</ul>
        </div>
      </div>
    </section>
  );
}

/* ── Colours: drag to turn ────────────────────────────────────────────── */
function Turntable() {
  const box = useRef(null); const cv = useRef(null); const store = useRef({}); const angle = useRef(21); const drag = useRef(null); const colour = useRef('snow'); const draw = useRef(() => {});
  const [pick, setPick] = useState('snow'); const [near, setNear] = useState(false); const [deg, setDeg] = useState(210);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '60%' }); io.observe(box.current); return () => io.disconnect(); }, []);
  useEffect(() => {
    const c = cv.current; const g = c.getContext('2d');
    draw.current = () => {
      const set = store.current[colour.current] || []; const want = ((Math.round(angle.current) % 36) + 36) % 36; let im;
      for (let d = 0; d < 19 && !im; d++) im = [set[(want + d) % 36], set[(want - d + 36) % 36]].find((x) => x?.complete && x.naturalWidth);
      setDeg(want * 10); if (!im) return; if (c.width !== im.naturalWidth) { c.width = im.naturalWidth; c.height = im.naturalHeight; }
      g.clearRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0);
    };
  }, []);
  useEffect(() => {
    if (!near) return; colour.current = pick; draw.current(); if (store.current[pick]) return;
    const size = window.innerWidth < 700 ? 's' : 'l'; const set = (store.current[pick] = new Array(36));
    const start = ((Math.round(angle.current) % 36) + 36) % 36; const get = (i) => { const im = new Image(); im.onload = () => draw.current(); im.src = `${DIR}/360/${pick}/${size}/${String(i).padStart(2, '0')}.webp`; set[i] = im; return im; };
    const first = get(start); const rest = () => { for (let k = 0; k < 36; k++) if (!set[k]) get(k); }; first.addEventListener('load', rest, { once: true }); first.addEventListener('error', rest, { once: true });
  }, [pick, near]);
  const turn = (n) => { angle.current += n; draw.current(); };
  return (
    <section className={`jt-colour jt-colour--${pick}`} id="colours" ref={box}>
      <h2>Turn it around yourself</h2>
      <div
        className="jt-table" role="slider" tabIndex={0} aria-label="Rotate the car" aria-valuemin={0} aria-valuemax={350} aria-valuenow={deg} aria-valuetext={`${deg} degrees`}
        onPointerDown={(e) => { drag.current = { x: e.clientX, a: angle.current }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) { angle.current = drag.current.a - (e.clientX - drag.current.x) / (e.currentTarget.clientWidth / 30); draw.current(); } }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        onKeyDown={(e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); turn(d); } }}
      >
        <canvas ref={cv} width="1280" height="540" />
      </div>
      <div className="jt-swatches" role="group" aria-label="Body colour">
        {COLOURS.map((c) => <button key={c.key} type="button" aria-pressed={pick === c.key} onClick={() => setPick(c.key)}><i style={{ background: c.c }} />{c.name}</button>)}
      </div>
      <p className="jt-colour-tip">Drag the car, or use the left and right arrow keys.</p>
    </section>
  );
}

export default function DemoJetour() {
  useEffect(() => {
    const title = document.title; document.title = 'Jetour T2 in 3D | WebPoint.lk demo';
    const pad = document.body.style.paddingTop; document.body.style.paddingTop = '0'; // the main site leaves room for its own header
    const id = 'jt-font'; if (!document.getElementById(id)) {
      const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,300..900&family=Hanken+Grotesk:wght@400;500;600&display=swap'; document.head.append(l);
    }
    return () => { document.title = title; document.body.style.paddingTop = pad; };
  }, []);
  const go = (e) => { const t = document.querySelector(e.currentTarget.getAttribute('href')); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'auto', block: 'start' }); } };
  return (
    <div className="jt">
      <header className="jt-nav">
        <a href="#film" onClick={go} className="jt-mark">T2</a>
        <nav aria-label="Page">{[['cabin', 'Cabin'], ['terrain', 'Terrain'], ['technology', 'Technology'], ['photos', 'Photos'], ['colours', 'Colours'], ['specs', 'Specs'], ['t1', 'T1'], ['compare', 'Compare']].map(([k, l]) => <a key={k} href={`#${k}`} onClick={go}>{l}</a>)}</nav>
        <Link to="/webservice" className="jt-by">Demo by WebPoint.lk</Link>
      </header>
      <main>
        <Film />
        <Cabin />
        <Terrain />
        <section className="jt-tech">
          <img src={`${DIR}/tech.webp`} alt="The T2 dashboard with its 15.6-inch centre screen" loading="lazy" />
          <div>
            <h2>What it does for you</h2>
            <dl>{TECH.map(([h, p]) => <div key={h}><dt>{h}</dt><dd>{p}</dd></div>)}</dl>
          </div>
        </section>
        <DriverAids />
        <Photos />
        <Turntable />
        <section className="jt-specs" id="specs">
          <h2>T2 i-DM specifications</h2>
          <div className="jt-spec-grid">{SPECS.map(([h, rows]) => <table key={h}><caption>{h}</caption><tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>)}</div>
        </section>
        <Beneath />
        <MeetT1 />
        <Compare />
      </main>
      <footer className="jt-end">
        <div className="jt-end-in">
          <h2>Want to drive one?</h2>
          <p>Test drives and prices are handled by Euro Motors, who list the T2 in Sri Lanka.</p>
          <div className="jt-acts">
            <a className="jt-btn" href={OFFICIAL} target="_blank" rel="noopener noreferrer">Open the Euro Motors T2 page</a>
            <Link className="jt-btn jt-btn--line" to="/contact">Ask WebPoint for a site like this</Link>
          </div>
          <small>This is a design demo by WebPoint.lk. It is not an official Jetour or Euro Motors website. Names, photographs and vehicle data belong to their owners; check the specification with the dealer before you buy.</small>
        </div>
      </footer>
    </div>
  );
}
