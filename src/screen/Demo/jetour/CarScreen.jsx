import { useEffect, useRef, useState } from 'react';
import { DIR, TECH } from './content';
import useScrub from './useScrub';

/* The dashboard at night. Each feature is shown on the car's own screen: its picture is bent to fit the glass in the photograph. */
const PW = 900; const PH = 640; // size a screen page is drawn at before it is bent
const GLASS = [[0.3074, 0.2095], [0.8335, 0.1785], [0.7797, 0.7315], [0.2505, 0.6582]]; // the glass in the photo: top left, then clockwise

// CSS matrix that carries a PW × PH rectangle onto four points
function bend(w, h) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = GLASS.map(([x, y]) => [x * w, y * h]);
  const sx = x0 - x1 + x2 - x3; const sy = y0 - y1 + y2 - y3; const ax = x1 - x2; const ay = y1 - y2; const bx = x3 - x2; const by = y3 - y2; const d = ax * by - bx * ay;
  const g = (sx * by - bx * sy) / d; const k = (ax * sy - sx * ay) / d;
  return `matrix3d(${[(x1 - x0 + g * x1) / PW, (y1 - y0 + g * y1) / PW, 0, g / PW, (x3 - x0 + k * x3) / PH, (y3 - y0 + k * y3) / PH, 0, k / PH, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
}

const Power = () => (
  <svg viewBox="0 0 900 640" aria-hidden="true">
    <text x="70" y="150" className="is-big">3.3 kW</text><text x="72" y="198">from the car to your equipment</text>
    <path className="is-wire" d="M330 430H470M470 430C540 430 540 330 610 330H640M470 430H640M470 430C540 430 540 530 610 530H640" />
    <path className="is-flow" d="M330 430H470C540 430 540 330 610 330H640M470 430H640M470 430C540 430 540 530 610 530H640" />
    <g className="is-cell"><rect x="72" y="350" width="240" height="160" rx="18" /><rect x="316" y="400" width="14" height="60" rx="5" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} className="is-bar" x={92 + i * 41} y="370" width="32" height="120" rx="6" style={{ '--i': i }} />)}</g>
    {[['Lamp', 330], ['Cooler', 430], ['Laptop', 530]].map(([t, y]) => <g key={t}><circle cx="668" cy={y} r="22" /><text x="712" y={y + 10} className="is-name">{t}</text></g>)}
  </svg>
);

export default function CarScreen() {
  const [on, setOn] = useState(0); const photo = useRef(null); const pages = useRef(null);
  const ref = useScrub((p, el) => { setOn(Math.min(TECH.length - 1, Math.floor(p * TECH.length))); el.style.setProperty('--p', p); });
  useEffect(() => { const fit = () => { const b = photo.current; pages.current.style.transform = bend(b.clientWidth, b.clientHeight); }; const ro = new ResizeObserver(fit); ro.observe(photo.current); fit(); return () => ro.disconnect(); }, []);
  const jump = (i) => { const el = ref.current; window.scrollTo({ top: el.offsetTop + ((i + 0.5) / TECH.length) * (el.offsetHeight - window.innerHeight), behavior: 'auto' }); };
  return (
    <section className="jt-screen" ref={ref}>
      <div className="jt-screen-pin">
        <div className="jt-screen-photo" ref={photo}>
          <img src={`${DIR}/screen.webp`} srcSet={`${DIR}/screen-m.webp 1500w, ${DIR}/screen.webp 2800w`} sizes="(max-width: 820px) 170vw, 84vw" alt="The T2’s 15.6-inch centre screen at night" loading="lazy" />
          <div className="jt-screen-pages" ref={pages} style={{ width: PW, height: PH }}>
            <div className={on === 1 ? 'is-on' : ''}><img src={`${DIR}/view/camera.webp`} alt="" loading="lazy" /></div>
            <div className={on === 2 ? 'is-on' : ''}><img src={`${DIR}/view/radar.webp`} alt="" loading="lazy" /></div>
            <div className={on === 3 ? 'is-on is-power' : 'is-power'}><Power /></div>
          </div>
        </div>
        <div className="jt-screen-copy">
          <h2>What it does for you</h2>
          <ul>{TECH.map(([h, p], i) => <li key={h} className={i === on ? 'is-on' : ''}><button type="button" aria-expanded={i === on} onClick={() => jump(i)}>{h}</button><div><p>{p}</p></div></li>)}</ul>
        </div>
      </div>
    </section>
  );
}
