import { useEffect, useRef, useState } from 'react';
import { DUO, LOOKS, T1_PLACES } from './models';

/* Turn your head inside the T1: a full all-round photo wrapped around the camera. */
function Inside() {
  const box = useRef(null); const cv = useRef(null); const api = useRef(null); const drag = useRef(null);
  const [state, setState] = useState('wait'); const [on, setOn] = useState(0);
  useEffect(() => {
    let dead = false; const el = box.current; const ro = new ResizeObserver(() => api.current?.resize());
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      import('./lookAround').then(({ createLook }) => {
        if (dead) return; const small = Math.min(window.innerWidth, window.innerHeight) < 700;
        api.current = createLook(cv.current, { src: `${DUO}/t1-inside${small ? '-m' : ''}.webp`, still: window.matchMedia('(prefers-reduced-motion: reduce)').matches, onReady: () => setState('ready'), onError: () => setState('plain') });
        ro.observe(cv.current);
      }).catch(() => { if (!dead) setState('plain'); });
    }, { rootMargin: '80%' }); io.observe(el);
    return () => { dead = true; io.disconnect(); ro.disconnect(); api.current?.dispose(); api.current = null; };
  }, []);
  const look = (i) => { setOn(i); api.current?.look(LOOKS[i][1], LOOKS[i][2]); };
  return (
    <div className={`jt-in is-${state}`} ref={box}>
      {state === 'plain' ? <img src={`${DUO}/t1-seats.webp`} alt="The T1 cabin from the side" /> : (
        <canvas
          ref={cv} tabIndex={0} role="img" aria-label="All-round view inside the T1. Drag, or use the arrow keys, to look around."
          onPointerDown={(e) => { drag.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (!drag.current) return; api.current?.drag(e.clientX - drag.current[0], e.pointerType === 'touch' ? 0 : e.clientY - drag.current[1]); drag.current = [e.clientX, e.clientY]; setOn(-1); }}
          onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
          onKeyDown={(e) => { const d = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (d) { e.preventDefault(); setOn(-1); api.current?.drag(...d); } }}
        />
      )}
      <div className="jt-in-bar">
        <div><h2>Look around inside</h2>{state !== 'plain' && <p>Drag to turn your head, or jump to a seat.</p>}</div>
        {state !== 'plain' && <div className="jt-in-go" role="group" aria-label="Look at">{LOOKS.map(([l], i) => <button key={l} type="button" aria-pressed={i === on} onClick={() => look(i)}>{l}</button>)}</div>}
      </div>
    </div>
  );
}

export default function MeetT1() {
  return (
    <section className="jt-one" id="t1">
      <div className="jt-one-top">
        <picture><source media="(max-width: 820px), (orientation: portrait)" srcSet={`${DUO}/t1-hero-m.webp`} /><img src={`${DUO}/t1-hero.webp`} alt="A white Jetour T1 on wet sand at sunset" loading="lazy" /></picture>
        <div>
          <h2>Meet the T1</h2>
          <p>The same 2,800 mm between the wheels as the T2, under a lower and narrower body. Its design won a Red Dot award.</p>
          <dl>{[['200 mm', 'ground clearance, Comfort'], ['600 mm', 'wading depth'], ['7', 'drive modes on the dial']].map(([v, k]) => <div key={k}><dd>{v}</dd><dt>{k}</dt></div>)}</dl>
        </div>
      </div>
      <Inside />
      <ul className="jt-one-pics">{T1_PLACES.map(([id, h, p]) => <li key={id}><img src={`${DUO}/${id}.webp`} alt={`Jetour T1: ${h.toLowerCase()}`} loading="lazy" /><p><b>{h}</b>{p}</p></li>)}</ul>
    </section>
  );
}
