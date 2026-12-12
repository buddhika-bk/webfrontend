import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCalendar, FiCheck, FiClock, FiMapPin, FiPhone, FiStar, FiInstagram } from 'react-icons/fi';
import { Accordion, Counter, DemoShell, Magnetic, Marquee, Stars, Tilt, img, useReveal, useToast } from './kit/demoKit';
import './DemoSaloon.css';

const Stage3D = lazy(() => import('./kit/Stage3D'));
const P = {
  interior: '1560066984-138dadb4c035', styling: '1562322140-8baeececf3df', chair: '1521590832167-7bcbfaa6381f', makeup: '1487412947147-5cebf100ffc2',
  brushes: '1516975080664-ed2fc6a32937', facial: '1570172619644-dfd03ed5d881', portrait: '1519699047748-de8e457a634e', wash: '1595476108010-b4d1f102b1b1',
  hair: '1522337360788-8b13dee7a37e', dark: '1600948836101-f9ffda59d250', nails: '1604654894610-df63bc536371', salon: '1633681926022-84c23e8cb2d6',
  blow: '1580618672591-eb180b1a973f', pastel: '1607779097040-26e80aa78e66', mani: '1457972729786-0411a3b2b626', spa: '1540555700478-4be289fbecef',
  massage: '1544161515-4ab6ce6db874', products: '1596462502278-27bfdc403348', cosmetics: '1522335789203-aabd1fc54bc9',
};
const lkr = (n) => `LKR ${n.toLocaleString('en-US')}`;

const MENU = {
  Hair: [['Signature cut & blow-dry', 3500, '60 min'], ['Keratin smoothing', 15000, '150 min'], ['Balayage & gloss', 18500, '180 min'], ['Hair botox ritual', 14000, '120 min'], ['Blow-dry & styling', 1800, '40 min']],
  Skin: [['Hydra-glow facial', 9500, '75 min'], ['Vitamin C brightening', 4500, '60 min'], ['Gold radiance facial', 6500, '70 min'], ['Deep-cleanse clean-up', 2500, '45 min']],
  Nails: [['Gel manicure', 2800, '50 min'], ['Spa pedicure', 3200, '60 min'], ['Acrylic extensions', 6500, '90 min'], ['Nail art (per set)', 1500, '30 min']],
  Bridal: [['Bridal makeup & hair', 45000, '4 hrs'], ['Pre-bridal glow package', 32000, '3 sessions'], ['Saree draping', 2500, '30 min'], ['Party makeup', 8500, '75 min']],
  Spa: [['Aromatherapy massage', 7500, '60 min'], ['Head & shoulder ritual', 3500, '30 min'], ['Full body polish', 9000, '75 min'], ['Foot reflexology', 3000, '40 min']],
};
const MENU_IMG = { Hair: P.blow, Skin: P.facial, Nails: P.nails, Bridal: P.makeup, Spa: P.massage };
const TEAM = [
  ['Sarah Fernando', 'Creative Director · Colour', P.styling, 4.9, '12 yrs'],
  ['Emily de Silva', 'Senior Stylist · Bridal', P.makeup, 5.0, '9 yrs'],
  ['Jessica Perera', 'Skin & Spa Therapist', P.facial, 4.9, '7 yrs'],
  ['Nadeesha Jay', 'Nail Artist', P.mani, 4.8, '6 yrs'],
];
const SLOTS = ['9:30', '10:30', '11:30', '13:00', '14:00', '15:30', '16:30', '18:00'];

function BeforeAfter() {
  const [x, setX] = useState(50);
  const ref = useRef(null);
  const set = (clientX) => { const r = ref.current.getBoundingClientRect(); setX(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100))); };
  return (
    <div className="sl-ba" ref={ref} onPointerMove={(e) => (e.buttons || e.pointerType === 'mouse') && set(e.clientX)} onPointerDown={(e) => set(e.clientX)} role="slider" aria-label="Before and after" aria-valuenow={Math.round(x)} tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowLeft') setX((v) => Math.max(0, v - 5)); if (e.key === 'ArrowRight') setX((v) => Math.min(100, v + 5)); }}>
      <img src={img(P.hair, 1100, 760)} alt="After" className="sl-ba-after" draggable="false" />
      <img src={img(P.hair, 1100, 760)} alt="Before" className="sl-ba-before" draggable="false" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} />
      <span className="sl-ba-tag sl-ba-tag--l">Before</span><span className="sl-ba-tag sl-ba-tag--r">After</span>
      <div className="sl-ba-handle" style={{ left: `${x}%` }}><span>⟷</span></div>
    </div>
  );
}

function Booking() {
  const toast = useToast();
  const all = useMemo(() => Object.entries(MENU).flatMap(([c, l]) => l.map(([n, p, t]) => ({ c, n, p, t }))), []);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; }), []);
  const [svc, setSvc] = useState(all[0].n);
  const [who, setWho] = useState('Any stylist');
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState(null);
  const [done, setDone] = useState(false);
  const taken = useMemo(() => SLOTS.filter((_, i) => (i * 7 + day * 3) % 5 === 0), [day]);
  const s = all.find((x) => x.n === svc);

  if (done) {
    return (
      <div className="sl-book dk-glass sl-book-done">
        <div className="sl-book-ok"><FiCheck /></div>
        <h3>You’re booked!</h3>
        <p><b>{svc}</b> with {who}<br />{days[day].toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at {slot}</p>
        <small>A WhatsApp reminder would be sent the day before. (Demo — no booking made.)</small>
        <button type="button" className="dk-btn dk-btn--ghost" onClick={() => { setDone(false); setSlot(null); }}>Book another</button>
      </div>
    );
  }
  return (
    <form className="sl-book dk-glass" onSubmit={(e) => { e.preventDefault(); if (!slot) { toast('Pick a time slot', '!'); return; } setDone(true); toast('Appointment reserved', '✿'); }}>
      <h3><FiCalendar /> Book in 30 seconds</h3>
      <label>Treatment<select value={svc} onChange={(e) => setSvc(e.target.value)}>{Object.entries(MENU).map(([c, l]) => <optgroup key={c} label={c}>{l.map(([n]) => <option key={n}>{n}</option>)}</optgroup>)}</select></label>
      <label>Stylist<select value={who} onChange={(e) => setWho(e.target.value)}><option>Any stylist</option>{TEAM.map(([n]) => <option key={n}>{n}</option>)}</select></label>
      <div className="sl-days">
        {days.map((d, i) => (
          <button key={d.toISOString()} type="button" className={`sl-day ${day === i ? 'is-on' : ''}`} onClick={() => { setDay(i); setSlot(null); }}>
            <small>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</small><b>{d.getDate()}</b>
          </button>
        ))}
      </div>
      <div className="sl-slots">
        {SLOTS.map((t) => <button key={t} type="button" disabled={taken.includes(t)} className={`sl-slot ${slot === t ? 'is-on' : ''}`} onClick={() => setSlot(t)}>{t}</button>)}
      </div>
      <div className="sl-book-foot"><div><small>{s.t}</small><b>{lkr(s.p)}</b></div><button className="dk-btn" type="submit">Confirm booking</button></div>
    </form>
  );
}

function Salon() {
  const [stuck, setStuck] = useState(false);
  const [tab, setTab] = useState('Hair');
  useReveal([tab]);
  useEffect(() => { const on = () => setStuck(window.scrollY > 40); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <nav className={`dk-nav ${stuck ? 'is-stuck' : ''}`}>
        <Link to="/demosaloon" className="dk-logo"><i>✿</i>Blossom<span className="sl-logo-sub">Beauty</span></Link>
        <div className="dk-links">
          <button type="button" onClick={() => go('sl-menu')}>Services</button>
          <button type="button" onClick={() => go('sl-team')}>Stylists</button>
          <button type="button" onClick={() => go('sl-work')}>Our work</button>
          <button type="button" onClick={() => go('sl-visit')}>Visit</button>
        </div>
        <div className="dk-actions"><a href="tel:+94707312180" className="dk-icon" aria-label="Call"><FiPhone /></a><button type="button" className="dk-btn dk-btn--sm" onClick={() => go('sl-book')}>Book now</button></div>
      </nav>

      <header className="sl-hero">
        <Suspense fallback={null}><Stage3D variant="petals" color="#f2a7b8" accent="#e8b4a0" /></Suspense>
        <div className="dk-wrap sl-hero-grid">
          <div className="sl-hero-copy">
            <span className="dk-tag">✿ Colombo 07 · Since 2014</span>
            <h1>
              <span className="dk-rise"><span style={{ '--d': '.05s' }}>Where beauty</span></span><br />
              <span className="dk-rise"><span style={{ '--d': '.2s' }}><em>blossoms</em>.</span></span>
            </h1>
            <p className="dk-lead">Award-winning hair, skin, nails and bridal artistry in a calm, light-filled studio. Book online in seconds — we’ll take it from there.</p>
            <div className="sl-cta">
              <Magnetic className="dk-btn" onClick={() => go('sl-book')}>Book an appointment <FiArrowRight /></Magnetic>
              <Magnetic className="dk-btn dk-btn--ghost" onClick={() => go('sl-menu')}>View services</Magnetic>
            </div>
            <div className="sl-proof">
              <div className="sl-avatars">{[P.portrait, P.makeup, P.hair].map((a) => <img key={a} src={img(a, 80, 80)} alt="" />)}</div>
              <div><Stars value={4.9} /><small><b>4.9</b> from 2,300+ Google reviews</small></div>
            </div>
          </div>
          <div className="sl-hero-art">
            <Tilt max={10} className="sl-arch"><img src={img(P.portrait, 700, 900)} alt="Salon client after styling" /></Tilt>
            <div className="sl-float sl-float--a dk-glass"><FiStar /> <div><b>Best Salon 2025</b><small>Colombo Lifestyle Awards</small></div></div>
            <div className="sl-float sl-float--b dk-glass"><span className="sl-live" /> <div><b>3 slots left today</b><small>Next: 2:00 PM</small></div></div>
            <Tilt max={14} className="sl-mini"><img src={img(P.nails, 300, 300)} alt="" /></Tilt>
          </div>
        </div>
      </header>

      <Marquee className="sl-marquee" items={['Keratin', '✿', 'Balayage', '✿', 'Hydra-glow facials', '✿', 'Bridal artistry', '✿', 'Gel nails', '✿', 'Aromatherapy', '✿']} speed={34} />

      <section className="dk-section" id="sl-menu">
        <div className="dk-wrap">
          <div className="dk-head"><div data-rv><span className="dk-eyebrow">Services & prices</span><h2 className="dk-h2">A menu of <em className="sl-em">little luxuries</em>.</h2></div>
            <div className="sl-tabs" data-rv>{Object.keys(MENU).map((t) => <button key={t} type="button" className={`dk-chip ${tab === t ? 'is-on' : ''}`} onClick={() => setTab(t)}>{t}</button>)}</div>
          </div>
          <div className="sl-menu">
            <Tilt max={6} className="sl-menu-img" key={tab}><img src={img(MENU_IMG[tab], 800, 900)} alt={tab} /><span>{tab}</span></Tilt>
            <ul className="sl-menu-list" key={`${tab}-l`}>
              {MENU[tab].map(([n, p, t], i) => (
                <li key={n} style={{ '--d': `${i * 0.06}s` }}>
                  <div><b>{n}</b><small><FiClock /> {t}</small></div><i /><span>{lkr(p)}</span>
                  <button type="button" className="sl-add" onClick={() => go('sl-book')} aria-label={`Book ${n}`}>Book</button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="dk-section sl-offer-wrap">
        <div className="dk-wrap">
          <Tilt max={4} scale={1} className="sl-offer" data-rv="zoom">
            <div><span className="dk-tag">Spring beauty special</span><h2 className="dk-h2">30% off your <em className="sl-em">first visit</em>.</h2><p className="dk-lead">Any hair or skin treatment, Monday to Thursday. Mention code <b>BLOOM30</b> when you book.</p><Magnetic className="dk-btn" onClick={() => go('sl-book')}>Claim the offer</Magnetic></div>
            <div className="sl-offer-art"><img src={img(P.products, 600, 600)} alt="" loading="lazy" /><span className="sl-offer-badge">-30%</span></div>
          </Tilt>
        </div>
      </section>

      <section className="dk-section" id="sl-team">
        <div className="dk-wrap">
          <div className="dk-head"><div data-rv><span className="dk-eyebrow">Meet the artists</span><h2 className="dk-h2">Hands you can <em className="sl-em">trust</em>.</h2></div><p className="dk-lead" data-rv>Internationally trained, endlessly curious, and genuinely kind.</p></div>
          <div className="sl-team">
            {TEAM.map(([n, r, ph, rating, yrs], i) => (
              <Tilt key={n} max={10} className="sl-member" data-rv style={{ '--d': `${i * 0.08}s` }}>
                <div className="sl-member-img"><img src={img(ph, 500, 640)} alt={n} loading="lazy" /></div>
                <div className="sl-member-body"><h3>{n}</h3><p>{r}</p><div><span><FiStar /> {rating}</span><span>{yrs}</span><a href="#sl-team" aria-label={`${n} on Instagram`}><FiInstagram /></a></div></div>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="dk-section sl-work" id="sl-work">
        <div className="dk-wrap sl-work-grid">
          <div data-rv="left">
            <span className="dk-eyebrow">Our work</span>
            <h2 className="dk-h2">Drag to see the <em className="sl-em">transformation</em>.</h2>
            <p className="dk-lead">A keratin smoothing ritual on frizz-prone, humidity-loving Colombo hair. 150 minutes, three months of glossy calm.</p>
            <div className="sl-stats">
              <div><b><Counter to={18} suffix="k+" /></b><span>Happy clients</span></div>
              <div><b><Counter to={12} /></b><span>Expert artists</span></div>
              <div><b><Counter to={11} /></b><span>Years in Colombo</span></div>
            </div>
          </div>
          <div data-rv="right"><BeforeAfter /></div>
        </div>
        <div className="dk-wrap sl-gallery">
          {[P.interior, P.blow, P.pastel, P.spa, P.brushes, P.salon].map((g, i) => (
            <Tilt key={g} max={10} className={`sl-g sl-g--${i}`} data-rv="zoom" style={{ '--d': `${i * 0.06}s` }}><img src={img(g, 600, 600)} alt="" loading="lazy" /></Tilt>
          ))}
        </div>
      </section>

      <section className="dk-section sl-book-sec" id="sl-book">
        <div className="dk-wrap sl-book-grid">
          <div data-rv="left">
            <span className="dk-eyebrow">Book online</span>
            <h2 className="dk-h2">Your chair is <em className="sl-em">waiting</em>.</h2>
            <p className="dk-lead">Pick a treatment, a stylist and a time. Instant confirmation, free rescheduling up to 4 hours before.</p>
            <Accordion items={[
              ['Do you take walk-ins?', 'Yes, when we have space — but booking guarantees your stylist and time.'],
              ['Is parking available?', 'Free valet parking for clients, plus street parking on Flower Road.'],
              ['Which products do you use?', 'Kérastase, Olaplex, Dermalogica and OPI — all sourced from authorised distributors.'],
              ['Can I book bridal trials?', 'Absolutely. Bridal trials are included in every bridal package.'],
            ]} />
          </div>
          <div data-rv="right"><Booking /></div>
        </div>
      </section>

      <section className="dk-section" id="sl-visit">
        <div className="dk-wrap">
          <div className="sl-visit dk-glass" data-rv="zoom">
            <div className="sl-map" aria-hidden="true"><div className="sl-map-grid" /><span className="sl-pin"><FiMapPin /></span><span className="sl-map-label">Blossom Beauty</span></div>
            <div className="sl-visit-info">
              <h3>Visit the studio</h3>
              <p><FiMapPin /> 42 Flower Road, Colombo 07</p>
              <p><FiPhone /> <a href="tel:+94707312180">+94 70 731 2180</a></p>
              <p><FiClock /> Mon–Sat 9:00–20:00 · Sun 10:00–18:00</p>
              <Magnetic className="dk-btn" onClick={() => go('sl-book')}>Book your visit</Magnetic>
            </div>
          </div>
        </div>
      </section>

      <footer className="dk-foot">
        <div className="dk-wrap dk-foot-bottom" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
          <span>© 2026 Blossom Beauty · A WebPoint.lk salon website demo</span>
          <span>Need online booking for your salon? <Link to="/salonflow" style={{ textDecoration: 'underline' }}>See SalonFlow</Link></span>
        </div>
      </footer>
    </>
  );
}

export default function DemoSaloon() {
  return <DemoShell theme="light" className="sl" label="Salon website demo"><Salon /></DemoShell>;
}
