import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiGift, FiShoppingBag } from 'react-icons/fi';
import { DemoShell, Magnetic, Stars, Tilt, money, reduced, useDemoCart, useReveal, useScrollProgress, useToast } from './kit/demoKit';
import PerfumeFilm from './kit/PerfumeFilm';
import './PerfumeShop.css';

const DIR = '/images/demo/perfume';
const HERO = { id: 'pf-lumiere', name: 'Lumière No. 7', price: 210, k: 'lumiere' };
// the scroll film: `to` is where a slide ends, `at` is where the arrows and dashes land
const SLIDES = [
  { to: 0.17, at: 0, tone: 'black', l: ['Find your', 'signature.'], k: 'Eau de parfum · 100 ml', r: ['Saffron', 'Palissandre'], d: 'Lift the stopper. The first breath is warm saffron and rosewood, rising like smoke in a dark room.' },
  { to: 0.4, at: 0.27, tone: 'black', l: ['Poured', 'in gold.'], k: 'Top notes', r: ['Golden', 'Saffron'], d: 'Saffron threads, bergamot and a trace of Ceylon lime, turning slowly until the whole bottle lights up.' },
  { to: 0.6, at: 0.51, tone: 'dusk', l: ['Oud', 'saffron'], k: 'Heart', r: ['Smoked', 'Oud'], d: 'Aged oud wood and incense. Dry, deep and quiet, with cinnamon bark from the south coast.' },
  { to: 0.8, at: 0.7, tone: 'amber', l: ['Warm', 'resin.'], k: 'Base notes', r: ['Amber', 'Dunes'], d: 'Amber, tonka and sandalwood hold the light for twelve hours, long after the day has cooled.' },
  { to: 1, at: 0.97, tone: 'black', l: ['Made for', 'your skin.'], k: 'The full bottle', r: ['Lumière', 'No. 7'], d: 'Hand-poured in small batches, with free engraving on every full-size bottle.', buy: true },
];
const PAIR = [
  { id: 'pf-soleil', name: 'Soleil d’Or', notes: 'Neroli · saffron · musk', price: 165, k: 'soleil' },
  { id: 'pf-blanc', name: 'Blanc Royale', notes: 'White rose · lychee · cedar', price: 175, k: 'blanc' },
];
const CARDS = [
  { id: 'pf-noir', name: 'Noir Absolu', notes: 'Leather · amber · tonka', price: 189, rating: 4.9, k: 'noir', c: '#8d8478' },
  { id: 'pf-rose', name: 'Rose Nacrée', notes: 'Damask rose · pink pepper · musk', price: 179, rating: 4.8, k: 'rose', c: '#e7a58f' },
  { id: 'pf-vert', name: 'Vert Vétiver', notes: 'Vetiver · green fig · tea leaf', price: 169, rating: 4.7, k: 'vert', c: '#bfcf94' },
];
const FACTS = [['48', 'rare ingredients'], ['12 h', 'on skin'], ['100%', 'vegan, cruelty-free'], ['Free', 'engraving and gift wrap']];

function Story({ onAdd }) {
  const ref = useRef(null);
  const p = useScrollProgress(ref);
  const pRef = useRef(0);
  pRef.current = p;
  const idx = SLIDES.findIndex((s) => p <= s.to + 1e-6);
  const go = (i) => {
    const el = ref.current; const top = el.getBoundingClientRect().top + window.scrollY;
    const at = SLIDES[(i + SLIDES.length) % SLIDES.length].at;
    window.scrollTo({ top: top + at * (el.offsetHeight - window.innerHeight), behavior: reduced() ? 'auto' : 'smooth' });
  };

  return (
    <section className="pf-story" ref={ref} aria-label="Lumière No. 7, the film">
      <div className={`pf-sticky pf-sticky--${SLIDES[idx].tone}`}>
        <PerfumeFilm progressRef={pRef} />
        {SLIDES.map((s, i) => (
          <div key={s.k} className={`pf-slide ${i === idx ? 'is-on' : ''} ${i < idx ? 'is-past' : ''}`} aria-hidden={i !== idx}>
            <div className="pf-l">
              <h2>{s.l[0]}<br />{s.l[1]}</h2>
              <a href="#pf-collection" className="pf-link">Shop the collection <FiArrowRight /></a>
            </div>
            <div className="pf-r">
              <span className="pf-kicker">{s.k}</span>
              <h3>{s.r[0]} <br />{s.r[1]}</h3>
              <p>{s.d}</p>
              <button type="button" className="pf-btn" onClick={() => onAdd(HERO)}>{s.buy ? <>Add to bag · {money(HERO.price)}</> : 'Shop now'}</button>
            </div>
          </div>
        ))}
        <button type="button" className="pf-arrow pf-arrow--l" aria-label="Previous scene" onClick={() => go(idx - 1)}><FiChevronLeft /></button>
        <button type="button" className="pf-arrow pf-arrow--r" aria-label="Next scene" onClick={() => go(idx + 1)}><FiChevronRight /></button>
        <div className="pf-dashes">
          {SLIDES.map((s, i) => <button key={s.k} type="button" aria-label={`Scene ${i + 1}: ${s.r.join(' ')}`} aria-current={i === idx} className={i === idx ? 'is-on' : ''} onClick={() => go(i)} />)}
        </div>
        <span className={`pf-hint ${p > 0.015 ? 'is-hidden' : ''}`}>Scroll to open</span>
      </div>
    </section>
  );
}

function Perfume() {
  const cart = useDemoCart();
  const toast = useToast();
  const [stuck, setStuck] = useState(false);
  useReveal([]);
  useEffect(() => { const on = () => setStuck(window.scrollY > 40); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  const add = (pf) => {
    cart.add({ id: pf.id, name: pf.name, price: pf.price, img: `${DIR}/card-${pf.k}.webp`, variant: pf.variant || '100 ml', meta: "L'ESSENCE" });
    toast(`${pf.name} added to bag`, '✦');
  };

  return (
    <>
      <header className={`pf-top ${stuck ? 'is-stuck' : ''}`}>
        <div className="pf-bar"><span>Free engraving on every full-size bottle.</span><a href="#pf-gift">See the gift set</a></div>
        <nav className="pf-nav">
          <Link to="/demoperfume" className="pf-logo">L’ESSENCE<small>PARFUM</small></Link>
          <div className="pf-links"><a href="#pf-collection">Collection</a><a href="#pf-bottles">Bottles</a><a href="#pf-gift">Gifting</a><a href="#pf-atelier">Atelier</a></div>
          <Link to="/democard" className="pf-bag" aria-label={`Bag, ${cart.count} items`}><FiShoppingBag />{cart.count > 0 && <b key={cart.count}>{cart.count}</b>}</Link>
        </nav>
      </header>

      <Story onAdd={add} />

      <section className="pf-collection" id="pf-collection">
        <div className="dk-wrap pf-duo">
          <div data-rv>
            <h2 className="pf-h">Five bottles,<br />one house.</h2>
            <p>Composed in Grasse and finished in Colombo with Ceylon spices and oud.</p>
            <a href="#pf-bottles" className="pf-link">Shop the collection <FiArrowRight /></a>
          </div>
          {PAIR.map((b, i) => (
            <Tilt key={b.id} max={14} scale={1} className="pf-stand" data-rv style={{ '--d': `${0.1 + i * 0.1}s` }}>
              <div className="pf-stand-img">
                <img src={`${DIR}/${b.k}.webp`} alt={`${b.name} perfume bottle`} width="480" height="1043" loading="lazy" />
                <img className="pf-stand-mirror" src={`${DIR}/${b.k}.webp`} alt="" width="480" height="1043" loading="lazy" />
              </div>
              <div className="pf-stand-info"><h3>{b.name}</h3><p>{b.notes}</p><button type="button" className="pf-btn pf-btn--line" onClick={() => add(b)}>Add · {money(b.price)}</button></div>
            </Tilt>
          ))}
        </div>
        <div className="dk-wrap pf-cards" id="pf-bottles">
          {CARDS.map((b, i) => (
            <Tilt key={b.id} max={9} className="pf-card" data-rv style={{ '--d': `${i * 0.08}s`, '--c': b.c }}>
              <div className="pf-card-img"><img src={`${DIR}/${b.k}.webp`} alt={`${b.name} perfume bottle`} width="480" height="1043" loading="lazy" /></div>
              <div className="pf-card-body">
                <div><h3>{b.name}</h3><Stars value={b.rating} /></div>
                <p>{b.notes}</p>
                <div><b>{money(b.price)}</b><button type="button" className="pf-btn" onClick={() => add(b)}>Add to bag</button></div>
              </div>
            </Tilt>
          ))}
        </div>
      </section>

      <section className="pf-gift" id="pf-gift">
        <div className="pf-gift-set"><img src={`${DIR}/card-set-wide.webp`} alt="The five L’ESSENCE bottles on amber sand" loading="lazy" /></div>
        <div className="dk-wrap pf-gift-in">
          <div data-rv>
            <span className="pf-kicker"><FiGift /> Discovery set</span>
            <h2 className="pf-h">Can’t choose?<br />Try all five.</h2>
            <p>Five 10 ml vials in a hand-made box, plus a {money(40)} voucher towards your full-size bottle.</p>
            <Magnetic className="pf-btn" onClick={() => add({ id: 'pf-set', name: 'Discovery Set', price: 59, variant: '5 × 10 ml', k: 'set' })}>Get the set · {money(59)}</Magnetic>
          </div>
        </div>
      </section>

      <section className="dk-wrap pf-facts" id="pf-atelier">
        {FACTS.map(([n, l], i) => <div key={l} data-rv style={{ '--d': `${i * 0.08}s` }}><b>{n}</b><span>{l}</span></div>)}
      </section>

      <footer className="pf-foot"><div className="dk-wrap"><span>© 2026 L’ESSENCE Parfums</span><span>A WebPoint.lk 3D scroll demo</span></div></footer>
    </>
  );
}

export default function PerfumeShop() {
  return <DemoShell className="pf" label="3D scroll demo"><Perfume /></DemoShell>;
}
