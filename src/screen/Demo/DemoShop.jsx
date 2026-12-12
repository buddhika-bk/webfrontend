import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiHeart, FiSearch, FiShoppingBag, FiStar, FiTruck, FiRefreshCw, FiShield, FiZap } from 'react-icons/fi';
import { Accordion, Counter, DemoShell, Magnetic, Marquee, Stars, Tilt, img, money, useDemoCart, useReveal, useToast } from './kit/demoKit';
import './DemoShop.css';

const Stage3D = lazy(() => import('./kit/Stage3D'));

const PRODUCTS = [
  { id: 'jk1', name: 'Vector Leather Jacket', cat: 'Outerwear', price: 299, was: 399, rating: 4.8, img: '1551028719-00167b16eac5', tag: 'New', colors: ['#1f2430', '#5a4636', '#8b8f9c'] },
  { id: 'dr1', name: 'Solstice Midi Dress', cat: 'Dresses', price: 159, was: 199, rating: 4.6, img: '1595777457583-95e059d581b8', tag: 'New', colors: ['#c2410c', '#f59e0b', '#fde68a'], to: '/demodress' },
  { id: 'sn1', name: 'Aero Knit Runner', cat: 'Shoes', price: 129, rating: 4.9, img: '1549298916-b41d501d3772', tag: 'Hot', colors: ['#f4f4f5', '#111827', '#ef4444'], to: '/demoshoe' },
  { id: 'wt1', name: 'Chrono Atelier 40', cat: 'Accessories', price: 449, rating: 4.9, img: '1523170335258-f5ed11844a49', tag: 'Limited', colors: ['#d4af37', '#c0c0c0', '#111'] },
  { id: 'bg1', name: 'Milano Shoulder Bag', cat: 'Bags', price: 189, was: 239, rating: 4.7, img: '1584917865442-de89df76afd3', tag: '-20%', colors: ['#7c4a2d', '#111', '#d6c3a5'], to: '/demobag' },
  { id: 'sg1', name: 'Halo Polar Shades', cat: 'Accessories', price: 99, rating: 4.5, img: '1572635196237-14b3f281503f', colors: ['#111', '#7c2d12'] },
  { id: 'sh1', name: 'Indigo Denim Shirt', cat: 'Tops', price: 79, rating: 4.4, img: '1596755094514-f87e34085b2c', colors: ['#1e3a8a', '#60a5fa'] },
  { id: 'hl1', name: 'Rouge Stiletto', cat: 'Shoes', price: 139, rating: 4.6, img: '1543163521-1bf539c55dd2', tag: 'New', colors: ['#b91c1c', '#111'] },
  { id: 'ts1', name: 'Essential Tee Pack', cat: 'Tops', price: 49, rating: 4.7, img: '1521572163474-6864f9cf17ab', colors: ['#fafafa', '#111', '#9ca3af'] },
  { id: 'jn1', name: 'Raw Selvedge Jeans', cat: 'Bottoms', price: 119, rating: 4.8, img: '1542272604-787c3835535d', colors: ['#1e293b', '#334155'] },
  { id: 'ct1', name: 'Nordic Wool Coat', cat: 'Outerwear', price: 329, was: 389, rating: 4.9, img: '1539109136881-3be0616acf4b', tag: '-15%', colors: ['#78716c', '#1c1917'] },
  { id: 'rn1', name: 'Pulse Trail Runner', cat: 'Shoes', price: 149, rating: 4.7, img: '1606107557195-0e29a4b5b4aa', colors: ['#f97316', '#111'], to: '/demoshoe' },
];
const CATS = [
  ['Outerwear', '1551028719-00167b16eac5', '124 pieces'], ['Dresses', '1515372039744-b8f02a3ae446', '86 pieces'], ['Shoes', '1549298916-b41d501d3772', '210 pairs'],
  ['Bags', '1553062407-98eeb64c6a62', '64 styles'], ['Accessories', '1523170335258-f5ed11844a49', '132 pieces'], ['Tops', '1434389677669-e08b4cac3105', '178 pieces'],
];
const LOOKS = ['1496747611176-843222e1e57c', '1515372039744-b8f02a3ae446', '1434389677669-e08b4cac3105', '1506634572416-48cdfe530110', '1539109136881-3be0616acf4b', '1594938298603-c8148c4dae35', '1551488831-00ddcb6c6bd3', '1595777457583-95e059d581b8'];
const REVIEWS = [
  ['Dilini P.', 'Colombo', 5, 'The jacket fits like it was made for me. Delivery in Colombo was next-day and the packaging felt premium.'],
  ['Ravindu K.', 'Kandy', 5, 'The 3D try-on preview is genuinely useful. What I saw is exactly what arrived.'],
  ['Amaya S.', 'Galle', 4, 'Gorgeous dress, true to size. Returns were painless when I swapped for another colour.'],
  ['Nimesh F.', 'Negombo', 5, 'Fast checkout, real-time tracking and the quality is better than brands twice the price.'],
  ['Sachini W.', 'Kurunegala', 5, 'Love the weekly drops. I set alerts and grabbed the limited watch in seconds.'],
  ['Tharindu L.', 'Matara', 5, 'Customer support replied on WhatsApp within minutes. Best online shopping experience in SL.'],
];

function useCountdown(hours = 30) {
  const [end] = useState(() => Date.now() + hours * 3600e3);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const s = Math.max(0, Math.floor((end - now) / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}

function ProductCard({ p, i, onAdd, liked, onLike }) {
  const navigate = useNavigate();
  return (
    <Tilt as="article" max={8} className="sh-card" data-rv style={{ '--d': `${(i % 4) * 0.07}s` }}>
      <div className="sh-card-media" onClick={() => p.to && navigate(p.to)} role={p.to ? 'link' : undefined}>
        <img src={img(p.img, 600, 750)} alt={p.name} loading="lazy" />
        {p.tag && <span className="sh-card-tag">{p.tag}</span>}
        <button type="button" className={`sh-like ${liked ? 'is-on' : ''}`} onClick={(e) => { e.stopPropagation(); onLike(p); }} aria-label="Save to wishlist"><FiHeart /></button>
        <div className="sh-card-quick">
          <button type="button" className="dk-btn dk-btn--sm" onClick={(e) => { e.stopPropagation(); onAdd(p); }}><FiShoppingBag /> Quick add</button>
          {p.to && <span className="sh-card-view">View 3D <FiArrowUpRight /></span>}
        </div>
      </div>
      <div className="sh-card-body">
        <div className="sh-card-row"><span className="sh-card-cat">{p.cat}</span><Stars value={p.rating} /></div>
        <h3>{p.name}</h3>
        <div className="sh-card-row">
          <div className="sh-price"><b>{money(p.price)}</b>{p.was && <s>{money(p.was)}</s>}</div>
          <div className="sh-dots">{p.colors.map((c) => <i key={c} style={{ background: c }} />)}</div>
        </div>
      </div>
    </Tilt>
  );
}

function Shop() {
  const cart = useDemoCart();
  const toast = useToast();
  const [stuck, setStuck] = useState(false);
  const [filter, setFilter] = useState('All');
  const [likes, setLikes] = useState([]);
  const [query, setQuery] = useState('');
  const [d, h, m, s] = useCountdown();
  const [spin, setSpin] = useState(0);
  const [paused, setPaused] = useState(false);

  const list = useMemo(() => PRODUCTS.filter((p) => (filter === 'All' || p.cat === filter) && p.name.toLowerCase().includes(query.toLowerCase())), [filter, query]);
  useReveal([list.length, filter]);
  useEffect(() => { const on = () => setStuck(window.scrollY > 40); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  useEffect(() => { if (paused) return undefined; const id = setInterval(() => setSpin((v) => v - 45), 3200); return () => clearInterval(id); }, [paused]);

  const add = (p) => { cart.add({ id: p.id, name: p.name, price: p.price, img: p.img, variant: 'Default', meta: p.cat }); toast(`${p.name} added to bag`); };
  const like = (p) => setLikes((l) => { const on = l.includes(p.id); toast(on ? 'Removed from wishlist' : 'Saved to wishlist', '♥'); return on ? l.filter((x) => x !== p.id) : [...l, p.id]; });
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <nav className={`dk-nav ${stuck ? 'is-stuck' : ''}`}>
        <Link to="/demoshop" className="dk-logo"><i>A</i>AURA<span className="sh-logo-dot">.studio</span></Link>
        <div className="dk-links">
          <button type="button" onClick={() => go('sh-new')}>New in</button>
          <button type="button" onClick={() => go('sh-cats')}>Collections</button>
          <button type="button" onClick={() => go('sh-look')}>Lookbook</button>
          <button type="button" onClick={() => go('sh-sale')}>Sale</button>
        </div>
        <div className="dk-actions">
          <label className="sh-search"><FiSearch /><input value={query} onChange={(e) => { setQuery(e.target.value); if (e.target.value) go('sh-new'); }} placeholder="Search pieces…" /></label>
          <button type="button" className="dk-icon" aria-label="Wishlist"><FiHeart />{likes.length > 0 && <b>{likes.length}</b>}</button>
          <Link to="/democard" className="dk-icon" aria-label="Bag"><FiShoppingBag />{cart.count > 0 && <b key={cart.count}>{cart.count}</b>}</Link>
        </div>
      </nav>

      {/* HERO */}
      <header className="sh-hero">
        <div className="dk-blob" style={{ width: 520, height: 520, background: '#7c5cff', top: -120, left: -140 }} />
        <div className="dk-blob" style={{ width: 460, height: 460, background: '#22d3ee', bottom: -160, right: -100, animationDelay: '-6s' }} />
        <Suspense fallback={null}><Stage3D variant="orbs" color="#8b5cf6" accent="#22d3ee" /></Suspense>
        <div className="dk-wrap sh-hero-grid">
          <div className="sh-hero-copy">
            <span className="dk-tag"><FiZap /> Drop 07 · Spring / Summer 2026</span>
            <h1>
              <span className="dk-rise"><span style={{ '--d': '.05s' }}>Wear</span></span>{' '}
              <span className="dk-rise"><span style={{ '--d': '.15s' }}>the</span></span><br />
              <span className="dk-rise"><span className="dk-grad" style={{ '--d': '.28s' }}>future.</span></span>
            </h1>
            <p className="dk-lead">Designer pieces engineered for everyday Colombo life. Preview every item in 3D, try colours live, and get it at your door tomorrow.</p>
            <div className="sh-hero-cta">
              <Magnetic className="dk-btn" onClick={() => go('sh-new')}>Shop the drop <FiArrowRight /></Magnetic>
              <Magnetic className="dk-btn dk-btn--ghost" onClick={() => go('sh-look')}>Explore lookbook</Magnetic>
            </div>
            <div className="sh-stats">
              <div><b><Counter to={48} suffix="k+" /></b><span>Happy customers</span></div>
              <div><b><Counter to={4.9} decimals={1} /></b><span>Average rating</span></div>
              <div><b><Counter to={24} suffix="h" /></b><span>Island-wide delivery</span></div>
            </div>
          </div>
          <div className="sh-hero-art" aria-hidden="true">
            <Tilt max={14} className="sh-float sh-float--a"><img src={img('1496747611176-843222e1e57c', 520, 680)} alt="" /></Tilt>
            <Tilt max={14} className="sh-float sh-float--b"><img src={img('1551028719-00167b16eac5', 400, 500)} alt="" /></Tilt>
            <Tilt max={14} className="sh-float sh-float--c"><img src={img('1549298916-b41d501d3772', 360, 360)} alt="" /></Tilt>
            <div className="sh-chip-float dk-glass"><FiStar /> <b>4.9</b> · 12k reviews</div>
            <div className="sh-chip-float sh-chip-float--2 dk-glass"><span className="sh-pulse" /> 318 people shopping now</div>
          </div>
        </div>
      </header>

      <Marquee className="sh-marquee" items={['FREE DELIVERY OVER $80', '✦', '30-DAY RETURNS', '✦', '3D PRODUCT PREVIEW', '✦', 'PAY WITH KOKO · MINTPAY', '✦', 'NEW DROP EVERY FRIDAY', '✦']} speed={28} />

      {/* CATEGORIES */}
      <section className="dk-section" id="sh-cats">
        <div className="dk-wrap">
          <div className="dk-head">
            <div data-rv><span className="dk-eyebrow">Collections</span><h2 className="dk-h2">Curated by <span className="dk-grad">mood</span>.</h2></div>
            <p className="dk-lead" data-rv>Six edits, refreshed weekly by our stylists — from boardroom to beach.</p>
          </div>
          <div className="sh-bento">
            {CATS.map(([name, id, n], i) => (
              <Tilt key={name} max={6} scale={1.01} className={`sh-cat sh-cat--${i}`} data-rv="zoom" style={{ '--d': `${i * 0.06}s` }} onClick={() => { setFilter(PRODUCTS.some((p) => p.cat === name) ? name : 'All'); go('sh-new'); }}>
                <img src={img(id, 900, 900)} alt={name} loading="lazy" />
                <div className="sh-cat-info"><span>{n}</span><h3>{name}</h3></div>
                <span className="sh-cat-go"><FiArrowUpRight /></span>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="dk-section sh-new" id="sh-new">
        <div className="dk-wrap">
          <div className="dk-head">
            <div data-rv><span className="dk-eyebrow">New in</span><h2 className="dk-h2">This week’s <span className="dk-grad">arrivals</span></h2></div>
            <div className="sh-filters" data-rv>
              {['All', 'Outerwear', 'Dresses', 'Shoes', 'Bags', 'Accessories', 'Tops'].map((c) => (
                <button key={c} type="button" className={`dk-chip ${filter === c ? 'is-on' : ''}`} onClick={() => setFilter(c)}>{c}</button>
              ))}
            </div>
          </div>
          {list.length ? (
            <div className="sh-grid">{list.map((p, i) => <ProductCard key={p.id} p={p} i={i} onAdd={add} liked={likes.includes(p.id)} onLike={like} />)}</div>
          ) : <p className="sh-empty">No pieces match “{query}”. Try another search.</p>}
        </div>
      </section>

      {/* 3D LOOKBOOK CAROUSEL */}
      <section className="dk-section sh-look" id="sh-look">
        <div className="dk-wrap sh-look-grid">
          <div data-rv="left">
            <span className="dk-eyebrow">Lookbook</span>
            <h2 className="dk-h2">Spin the <span className="dk-grad">collection</span>.</h2>
            <p className="dk-lead">A 360° carousel of the season’s key looks. Hover to pause, use the arrows to step through.</p>
            <div className="sh-look-ctrl">
              <button type="button" className="dk-icon" onClick={() => setSpin((v) => v + 45)} aria-label="Previous">←</button>
              <button type="button" className="dk-icon" onClick={() => setSpin((v) => v - 45)} aria-label="Next">→</button>
            </div>
          </div>
          <div className="sh-ring-stage" data-rv="zoom" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <div className="sh-ring" style={{ transform: `translateZ(-420px) rotateY(${spin}deg)` }}>
              {LOOKS.map((id, i) => (
                <figure key={id} style={{ transform: `rotateY(${i * 45}deg) translateZ(420px)` }}>
                  <img src={img(id, 420, 560)} alt={`Look ${i + 1}`} loading="lazy" />
                  <figcaption>Look {String(i + 1).padStart(2, '0')}</figcaption>
                </figure>
              ))}
            </div>
            <div className="sh-ring-floor" />
          </div>
        </div>
      </section>

      {/* SALE */}
      <section className="dk-section" id="sh-sale">
        <div className="dk-wrap">
          <Tilt max={4} scale={1} className="sh-sale" data-rv="zoom">
            <div className="sh-sale-copy">
              <span className="dk-tag">Flash sale · ends soon</span>
              <h2 className="dk-h2">Up to <span className="dk-grad">40% off</span><br />outerwear & bags.</h2>
              <div className="sh-timer">
                {[[d, 'Days'], [h, 'Hours'], [m, 'Min'], [s, 'Sec']].map(([v, l]) => <div key={l}><b>{String(v).padStart(2, '0')}</b><span>{l}</span></div>)}
              </div>
              <Magnetic className="dk-btn" onClick={() => { setFilter('Outerwear'); go('sh-new'); }}>Shop the sale <FiArrowRight /></Magnetic>
            </div>
            <div className="sh-sale-art">
              <img src={img('1539109136881-3be0616acf4b', 600, 760)} alt="Wool coat on sale" loading="lazy" />
              <span className="sh-sale-badge">-40%</span>
            </div>
          </Tilt>
        </div>
      </section>

      {/* PERKS */}
      <section className="sh-perks">
        <div className="dk-wrap sh-perks-grid">
          {[[FiTruck, 'Next-day delivery', 'Colombo & suburbs, island-wide in 48h'], [FiRefreshCw, '30-day returns', 'Free pick-up, no questions asked'], [FiShield, 'Secure checkout', 'Cards, KOKO, MintPay & COD'], [FiZap, '3D preview', 'Rotate, zoom and recolour every item']].map(([I, t, d2], i) => (
            <div key={t} className="sh-perk" data-rv style={{ '--d': `${i * 0.08}s` }}><span><I /></span><h4>{t}</h4><p>{d2}</p></div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="dk-section">
        <div className="dk-wrap">
          <div className="dk-head"><div data-rv><span className="dk-eyebrow">Reviews</span><h2 className="dk-h2">Loved across <span className="dk-grad">the island</span>.</h2></div></div>
          <div className="sh-reviews">
            {REVIEWS.map(([n, c, r, t], i) => (
              <Tilt key={n} max={6} className="sh-review dk-glass" data-rv style={{ '--d': `${(i % 3) * 0.08}s` }}>
                <Stars value={r} /><p>“{t}”</p>
                <div className="sh-review-who"><span>{n[0]}</span><div><b>{n}</b><small>{c} · Verified buyer</small></div></div>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ + NEWSLETTER */}
      <section className="dk-section sh-faq">
        <div className="dk-wrap sh-faq-grid">
          <div data-rv="left">
            <span className="dk-eyebrow">Help</span><h2 className="dk-h2">Questions, <span className="dk-grad">answered</span>.</h2>
            <form className="sh-news dk-glass" onSubmit={(e) => { e.preventDefault(); toast('You’re on the list — welcome to AURA'); e.currentTarget.reset(); }}>
              <h3>Get first access to every drop</h3>
              <div><input type="email" required placeholder="you@email.com" aria-label="Email" /><button className="dk-btn" type="submit">Join</button></div>
              <small>Demo form — nothing is sent.</small>
            </form>
          </div>
          <div data-rv="right">
            <Accordion items={[
              ['How fast is delivery?', 'Orders before 2pm reach Colombo and suburbs the next day. The rest of the island receives orders within 48 hours.'],
              ['Can I return an item?', 'Yes — 30 days, free courier pick-up. Refunds land within 3 working days of pick-up.'],
              ['Which payment methods do you accept?', 'Visa, Mastercard, Amex, KOKO and MintPay instalments, bank transfer and cash on delivery.'],
              ['How does the 3D preview work?', 'Open any product with the “View 3D” label to rotate it, zoom in and switch colours in real time.'],
            ]} />
          </div>
        </div>
      </section>

      <footer className="dk-foot">
        <div className="dk-wrap">
          <div className="dk-foot-grid">
            <div><Link to="/demoshop" className="dk-logo"><i>A</i>AURA</Link><p style={{ marginTop: 16, maxWidth: 280, lineHeight: 1.7 }}>Future-ready fashion, designed in Colombo. A WebPoint.lk e-commerce demo.</p></div>
            <div><h4>Shop</h4><ul><li><Link to="/demodress">Dresses</Link></li><li><Link to="/demoshoe">Shoes</Link></li><li><Link to="/demobag">Bags</Link></li><li><Link to="/demophone">Tech</Link></li></ul></div>
            <div><h4>Help</h4><ul><li>Shipping</li><li>Returns</li><li>Size guide</li><li><Link to="/democard">Your bag</Link></li></ul></div>
            <div><h4>Visit</h4><ul><li>Liberty Plaza, Colombo 03</li><li>+94 70 731 2180</li><li>Open daily 10–9</li></ul></div>
          </div>
          <div className="dk-foot-bottom"><span>© 2026 AURA Studio · Demo by WebPoint.lk</span><span>Prices and products are for demonstration only.</span></div>
        </div>
      </footer>
    </>
  );
}

export default function DemoShop() {
  return <DemoShell theme="dark" className="sh" label="E-commerce demo"><Shop /></DemoShell>;
}
