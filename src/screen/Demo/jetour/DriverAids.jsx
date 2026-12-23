import { useEffect, useRef, useState } from 'react';
import { AIDS, DIR, PARK_TITLES } from './content';

const STOPS = [0.02, 0.3, 0.38, 0.72, 0.99];
const KEY = { ArrowLeft: ['s', -1], ArrowRight: ['s', 1], ArrowUp: ['g', 1], ArrowDown: ['g', -1] };

/* Intelligent technology: a live 3D street, and a car park where you can do the parking yourself. */
export default function DriverAids() {
  const box = useRef(null); const cv = useRef(null); const inset = useRef(null); const api = useRef(null); const drag = useRef(null); const bar = useRef(null); const gear = useRef(0);
  const [state, setState] = useState('idle'); const [aid, setAid] = useState('park'); const [hand, setHand] = useState(false); const [playing, setPlaying] = useState(true);
  const [step, setStep] = useState(0); const [steer, setSteer] = useState(0); const [say, setSay] = useState({ m: '', tone: '' }); const [won, setWon] = useState(false);

  useEffect(() => {
    let dead = false; let raf = 0; let seen = false; let asked = false; let up = false;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches; if (still) setPlaying(false);
    const loop = (t) => { raf = 0; if (dead || !seen) return; if (up) api.current?.draw(t); raf = requestAnimationFrame(loop); };
    const load = () => {
      asked = true;
      import('./assist').then(({ createAssist }) => {
        if (dead) return;
        api.current = createAssist(cv.current, {
          small: Math.min(window.innerWidth, window.innerHeight) < 700, still, inset,
          onStatus: (m, tone) => setSay({ m, tone }), onParked: () => setWon(true),
          onProgress: (s, i) => { if (bar.current) bar.current.value = s; setStep(i); },
        });
        return api.current.ready().then(() => { if (dead) return; up = true; setState('ready'); });
      }).catch(() => { if (!dead) setState('plain'); });
    };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !asked) load(); }, { rootMargin: '300% 0px' });
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop); });
    near.observe(box.current); view.observe(box.current);
    const ro = new ResizeObserver(() => api.current?.resize()); ro.observe(cv.current);
    return () => { dead = true; cancelAnimationFrame(raf); near.disconnect(); view.disconnect(); ro.disconnect(); api.current?.dispose(); api.current = null; };
  }, []);

  const play = (on) => { setPlaying(on); api.current?.play(on); };
  const turnWheel = (v) => { const n = Math.max(-1, Math.min(1, v)); setSteer(n); api.current?.steer(n); };
  const press = (v) => { gear.current = v; api.current?.go(v); };
  const release = (v) => { if (gear.current === v) press(0); }; // only the button that is held may stop the car
  const drive = (on) => { setHand(on); setWon(false); turnWheel(0); press(0); api.current?.drive(on); };
  const choose = (k) => { if (hand) drive(false); setAid(k); api.current?.mode(k); };
  const again = () => { setWon(false); turnWheel(0); press(0); api.current?.reset(); };
  const onKey = (e) => { const k = KEY[e.key]; if (!hand || !k) return; if (k[0] === 's') { if (e.type === 'keyup') return; e.preventDefault(); turnWheel(steer + k[1] * 0.2); } else { e.preventDefault(); if (e.type === 'keyup') release(k[1]); else press(k[1]); } };
  const hold = (v) => ({
    onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); press(v); }, onPointerUp: () => release(v), onPointerCancel: () => release(v), onLostPointerCapture: () => release(v), onContextMenu: (e) => e.preventDefault(),
    onKeyDown: (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(v); } }, onKeyUp: (e) => { if (e.key === ' ' || e.key === 'Enter') release(v); }, onBlur: () => release(v),
  });
  const now = AIDS.find((a) => a.key === aid); const park = aid === 'park';

  return (
    <section className={`jt-ast is-${state}`} id="technology" ref={box}>
      <div className="jt-ast-view">
      <canvas
        ref={cv} className="jt-ast-stage" role="img" aria-label={`3D scene: ${now.name}. ${say.m}`}
        onPointerDown={(e) => { drag.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (!drag.current) return; api.current?.turn(e.clientX - drag.current[0], e.clientY - drag.current[1]); drag.current = [e.clientX, e.clientY]; }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      />
      {state === 'plain' && <img className="jt-ast-plain" src={`${DIR}/view/radar.webp`} alt="The T2 with its sensor zones drawn around it" />}
      {park && state !== 'plain' && <figure className="jt-ast-screen"><div ref={inset} /><figcaption>On the car’s screen</figcaption></figure>}
      </div>
      <div className="jt-ast-copy">
        <h2>Intelligence built in</h2>
        <p className="jt-ast-lead">Level 2 driver assistance watches the road with radar and cameras. Pick one to see it work.</p>
        <div className="jt-ast-list" role="group" aria-label="Driver aids">
          {AIDS.map((a) => <button key={a.key} type="button" aria-pressed={aid === a.key} onClick={() => choose(a.key)}><b>{a.name}</b><span>{a.codes}</span></button>)}
        </div>
        <p className="jt-ast-what">{now.p}</p>
      </div>
      <div className="jt-ast-deck jt-glass" onKeyDown={onKey} onKeyUp={onKey}>
        <p className={`jt-ast-say${say.tone ? ` is-${say.tone}` : ''}`} role="status">{state === 'plain' ? 'The 3D scene could not start in this browser.' : say.m || 'Loading the 3D scene.'}</p>
        {park && (
          <div className="jt-ast-tabs" role="group" aria-label="Parking demo">
            <button type="button" aria-pressed={!hand} onClick={() => drive(false)}>Watch how</button>
            <button type="button" aria-pressed={hand} onClick={() => drive(true)}>Try it yourself</button>
          </div>
        )}
        {park && !hand && (
          <div className="jt-ast-time">
            <button type="button" className="jt-btn jt-btn--glass" onClick={() => play(!playing)}>{playing ? 'Pause' : 'Play'}</button>
            <div>
              <input ref={bar} type="range" min="0" max="1" step="0.001" defaultValue="0" aria-label="Move through the parking demo" onPointerDown={() => play(false)} onChange={(e) => { play(false); api.current?.seek(+e.target.value); }} />
              <ol>{PARK_TITLES.map((t, i) => <li key={t}><button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => { play(false); api.current?.seek(STOPS[i]); }}>{t}</button></li>)}</ol>
            </div>
          </div>
        )}
        {park && hand && (
          <div className="jt-ast-drive">
            <svg viewBox="0 0 100 100" aria-hidden="true" style={{ transform: `rotate(${steer * 200}deg)` }}><circle cx="50" cy="50" r="42" /><path d="M9 46h26l8-8h14l8 8h26M50 62v29M35 46l8 16h14l8-16" /></svg>
            <label>Steering<input type="range" min="-1" max="1" step="0.02" value={steer} onChange={(e) => turnWheel(+e.target.value)} aria-valuetext={steer === 0 ? 'straight' : `${Math.round(Math.abs(steer) * 100)}% ${steer < 0 ? 'left' : 'right'}`} /><span><i>Left</i><button type="button" onClick={() => turnWheel(0)}>Centre</button><i>Right</i></span></label>
            {won
              ? <button type="button" className="jt-btn" onClick={again}>Park again</button>
              : <><button type="button" className="jt-btn" {...hold(-1)}>Hold to reverse</button><button type="button" className="jt-btn jt-btn--glass" {...hold(1)}>Forward</button><button type="button" className="jt-ast-again" onClick={again}>Start over</button></>}
          </div>
        )}
        {!park && <button type="button" className="jt-btn jt-btn--glass" onClick={() => play(!playing)}>{playing ? 'Pause' : 'Play'}</button>}
      </div>
    </section>
  );
}
