import { useEffect, useRef, useState } from 'react';
import { DIR } from './content';
import { DUO, PARTS } from './models';

/* The running gear on its own in the dark, then every other part as a row of cards. */
const TAGS = [ // x, y in the 1230 × 856 photograph, then where the words sit
  { x: 262, y: 188, tx: 0, ty: 56, h: 'Front struts', p: 'MacPherson, one each side' },
  { x: 612, y: 330, tx: 700, ty: 130, h: 'Driveshaft', p: 'Moves power between the axles' },
  { x: 876, y: 486, tx: 960, ty: 690, h: 'Electronic differential', p: 'Shares it between the back wheels' },
];
export default function Beneath() {
  const stage = useRef(null); const row = useRef(null); const [seen, setSeen] = useState(false); const [ends, setEnds] = useState([true, false]);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 }); io.observe(stage.current); return () => io.disconnect(); }, []);
  const look = () => { const r = row.current; setEnds([r.scrollLeft < 8, r.scrollLeft > r.scrollWidth - r.clientWidth - 8]); };
  const move = (d) => row.current.scrollBy({ left: d * (row.current.firstChild.offsetWidth + 20) * 2, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return (
    <section className="jt-under" id="underneath">
      <div className={`jt-gear ${seen ? 'is-seen' : ''}`}>
        <div className="jt-gear-copy">
          <h2>See what drives it</h2>
          <p>Take the body off and this is left: four driven wheels and one shaft between them. This four-wheel drive comes with the Luxury Plus package.</p>
        </div>
        <figure ref={stage}>
          <img src={`${DIR}/driveline.webp`} alt="The T2’s four wheels, axles and driveshaft without the body" loading="lazy" width="1230" height="856" />
          <svg viewBox="0 0 1230 856" aria-hidden="true">
            <path className="is-power" d="M386 214L806 450" />
            {TAGS.map((t) => <g key={t.h}><path className="is-lead" d={`M${t.x} ${t.y}L${t.tx} ${t.ty + (t.ty > t.y ? -12 : 62)}`} pathLength="1" /><circle cx={t.x} cy={t.y} r="7" /></g>)}
          </svg>
          {TAGS.map((t) => <figcaption key={t.h} style={{ left: `${t.tx / 12.3}%`, top: `${t.ty / 8.56}%` }}><b>{t.h}</b><span>{t.p}</span></figcaption>)}
        </figure>
        <dl>{[['39°', 'slope it can drive up to'], ['25°', 'crest it can pass over'], ['33°', 'slope it can leave behind']].map(([v, k]) => <div key={v}><dd>{v}</dd><dt>{k}</dt></div>)}</dl>
      </div>
      <div className="jt-parts-head">
        <h2>Part by part</h2>
        <div><button type="button" aria-label="Earlier parts" disabled={ends[0]} onClick={() => move(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button><button type="button" aria-label="More parts" disabled={ends[1]} onClick={() => move(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button></div>
      </div>
      <ul className="jt-parts" ref={row} onScroll={look} tabIndex={0} aria-label="Parts of the T2">
        {PARTS.map((p) => <li key={p.id}><img src={`${DUO}/${p.id}.webp`} alt="" loading="lazy" /><h3>{p.h}</h3><p>{p.p}</p></li>)}
      </ul>
    </section>
  );
}
