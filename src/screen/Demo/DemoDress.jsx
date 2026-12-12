import { useState } from 'react';
import ProductPage from './kit/ProductPage';
import { Tilt, img, useScrollProgress } from './kit/demoKit';
import './DemoDress.css';

const SHOTS = ['1515372039744-b8f02a3ae446', '1595777457583-95e059d581b8', '1434389677669-e08b4cac3105', '1506634572416-48cdfe530110', '1581044777550-4cfa60707c03'];
const VARIANTS = [
  { name: 'Blush Rose', hex: '#e8a6b0', img: SHOTS[0] },
  { name: 'Sunset Coral', hex: '#f08a6c', img: SHOTS[1] },
  { name: 'Ivory', hex: '#f1ebe0', img: SHOTS[2] },
  { name: 'Sage', hex: '#9cae94', img: SHOTS[3] },
];
const PRODUCT = {
  id: 'dress-chiffon',
  name: 'Sleeveless Empire-Line Chiffon Dress',
  price: 129, was: 165, rating: 4.7, reviews: 862, sold: 'Trending in Colombo',
  img: SHOTS[0],
  badges: ['DressPoint exclusive', 'Breathable chiffon'],
  blurb: 'A floaty empire-line silhouette in double-layer chiffon, with a softly gathered bodice and a hem that moves with you. Made for garden weddings, brunch and golden-hour photos.',
  variants: VARIANTS,
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  soldOut: ['XXL'],
  stock: 'Low stock in M and L',
  details: [
    ['Fabric & care', 'Double-layer polyester chiffon with a soft satin lining. Gentle hand wash, cool iron, hang to dry.'],
    ['Size & fit', 'Relaxed through the waist, falls to mid-calf. Model is 5′7″ and wears S.'],
    ['Made in Sri Lanka', 'Designed in Colombo and stitched by our partner atelier in Kandy.'],
    ['Delivery & returns', 'Free next-day delivery in Colombo, 48h island-wide. Free exchanges within 30 days.'],
  ],
  reviewsList: [
    ['Nethmi A.', 5, 'Wore it to a wedding in Negombo — so light in the heat and the colour photographs beautifully.', 'Blush Rose · S'],
    ['Shehani K.', 5, 'The fit finder recommended M and it was spot on. Fabric feels far more expensive than the price.', 'Ivory · M'],
    ['Chamodi V.', 4, 'Gorgeous drape. A little long for me at 5′2″ but easy to hem.', 'Sage · XS'],
  ],
};
const RELATED = [
  { name: 'Ponte Top & Skirt Set', price: 98, img: '1434389677669-e08b4cac3105' },
  { name: 'Floral Summer Midi', price: 89, img: '1506634572416-48cdfe530110' },
  { name: 'Evening Satin Gown', price: 249, img: '1581044777550-4cfa60707c03' },
  { name: 'Milano Shoulder Bag', price: 189, img: '1584917865442-de89df76afd3', to: '/demobag' },
];

function Editorial({ variant, setVariant }) {
  const start = Math.max(0, SHOTS.indexOf(variant?.img));
  const [active, setActive] = useState(start);
  const [zoom, setZoom] = useState(null);
  const [last, setLast] = useState(variant?.name);
  if (variant?.name !== last) { setLast(variant?.name); setActive(Math.max(0, SHOTS.indexOf(variant?.img))); }

  return (
    <div className="dr-gal">
      <div className="dr-rail">
        {SHOTS.map((s, i) => (
          <button key={s} type="button" className={`dr-thumb ${i === active ? 'is-on' : ''}`} onClick={() => { setActive(i); const v = VARIANTS.find((x) => x.img === s); if (v) setVariant(v); }} aria-label={`Photo ${i + 1}`}>
            <img src={img(s, 160, 210)} alt="" />
          </button>
        ))}
      </div>
      <div
        className="dr-main"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
        onMouseLeave={() => setZoom(null)}
      >
        {SHOTS.map((s, i) => (
          <img
            key={s}
            src={img(s, 1000, 1300)}
            alt={i === active ? PRODUCT.name : ''}
            className={`dr-shot ${i === active ? 'is-on' : ''}`}
            style={i === active && zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%`, transform: 'scale(1.75)' } : undefined}
          />
        ))}
        <div className="dr-label"><span>DP / SS26</span><b>{String(active + 1).padStart(2, '0')}</b></div>
        <div className="dr-tag-float dk-glass">✦ Model wears S · 5′7″</div>
        <div className="dr-dots">{SHOTS.map((s, i) => <i key={s} className={i === active ? 'is-on' : ''} />)}</div>
      </div>
    </div>
  );
}

function FitFinder() {
  const [h, setH] = useState(163);
  const [w, setW] = useState(58);
  const [fit, setFit] = useState('Regular');
  const bmi = w / ((h / 100) ** 2);
  const base = bmi < 18.5 ? 0 : bmi < 21 ? 1 : bmi < 24 ? 2 : bmi < 27 ? 3 : 4;
  const size = ['XS', 'S', 'M', 'L', 'XL', 'XXL'][Math.min(5, base + (fit === 'Relaxed' ? 1 : 0) + (h > 172 ? 1 : 0))];
  return (
    <div className="dr-fit dk-glass" data-rv="right">
      <h3>Find your size in 10 seconds</h3>
      <label>Height <b>{h} cm</b><input type="range" min="145" max="190" value={h} onChange={(e) => setH(+e.target.value)} /></label>
      <label>Weight <b>{w} kg</b><input type="range" min="40" max="100" value={w} onChange={(e) => setW(+e.target.value)} /></label>
      <div className="dr-fit-pref">{['Fitted', 'Regular', 'Relaxed'].map((f) => <button key={f} type="button" className={`dk-chip ${fit === f ? 'is-on' : ''}`} onClick={() => setFit(f)}>{f}</button>)}</div>
      <div className="dr-fit-out"><span>Your DressPoint size</span><b key={size}>{size}</b><small>94% of shoppers with your measurements kept this size.</small></div>
    </div>
  );
}

function Story() {
  const p = useScrollProgress();
  return (
    <section className="dk-section dr-story">
      <div className="dk-wrap dr-story-grid">
        <div data-rv="left">
          <span className="dk-eyebrow">The fit finder</span>
          <h2 className="dk-h2">Made to move.<br /><span className="dk-grad">Sized for you.</span></h2>
          <p className="dk-lead">Tell us your height, weight and how you like to wear it — we’ll match you to the right size, so returns become a thing of the past.</p>
          <div className="dr-parallax">
            <Tilt max={10} className="dr-par dr-par--a" style={{ translate: `0 ${-p * 120}px` }}><img src={img(SHOTS[1], 500, 640)} alt="" loading="lazy" /></Tilt>
            <Tilt max={10} className="dr-par dr-par--b" style={{ translate: `0 ${p * 90}px` }}><img src={img(SHOTS[3], 400, 520)} alt="" loading="lazy" /></Tilt>
          </div>
        </div>
        <FitFinder />
      </div>
    </section>
  );
}

export default function DemoDress() {
  return (
    <ProductPage
      theme="light"
      className="dr"
      label="Product page demo · DressPoint"
      brand={{ name: 'DressPoint', mark: 'D', home: '/demoshop', links: [['Dresses', '/demodress'], ['Sets', '/demodress'], ['Occasion', '/demodress'], ['Bags', '/demobag']] }}
      crumbs={['Home', 'Dresses', 'Occasion', 'Chiffon']}
      product={PRODUCT}
      related={RELATED}
      sizeNote="Size chart"
      gallery={({ variant, setVariant }) => <Editorial variant={variant} setVariant={setVariant} />}
      extra={<Story />}
    />
  );
}
