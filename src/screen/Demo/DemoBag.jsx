import { useEffect, useRef, useState } from 'react';
import ProductPage from './kit/ProductPage';
import { Tilt, img } from './kit/demoKit';
import './DemoBag.css';

const VARIANTS = [
  { name: 'Cherry Red', hex: '#b3261e', img: '1584917865442-de89df76afd3' },
  { name: 'Onyx Black', hex: '#1c1b1f', img: '1575032617751-6ddec2089882' },
  { name: 'Sand Beige', hex: '#d8c3a5', img: '1606522754091-a3bbf9ad4cb3' },
  { name: 'Cognac Brown', hex: '#8a5a3b', img: '1600857062241-98e5dba7f214' },
];

const PRODUCT = {
  id: 'bag-milano',
  name: 'Milano Structured Shoulder Bag',
  price: 189, was: 239, rating: 4.8, reviews: 1284, sold: '2.1k sold this month',
  img: VARIANTS[0].img,
  badges: ['Bestseller', 'Full-grain leather'],
  blurb: 'Hand-finished full-grain leather, a sculpted silhouette and a magnetic gold clasp. Fits a 13" tablet, folds flat for travel, and ages beautifully.',
  variants: VARIANTS,
  optionLabel: 'Size',
  options: [{ name: 'Mini', add: -40 }, { name: 'Classic', add: 0 }, { name: 'Tote', add: 50 }],
  stock: 'Only 6 left in Cherry Red — order soon',
  warranty: '2-year craftsmanship warranty',
  details: [
    ['Materials & care', 'Full-grain Italian leather, suede-touch lining, 24k gold-plated hardware. Wipe with a dry cloth; condition every 6 months.'],
    ['Dimensions', 'Classic: 28 × 20 × 10 cm · Strap drop 52 cm (adjustable) · Weight 640 g.'],
    ['Inside', 'Padded tablet sleeve, zip pocket, two slip pockets and a key leash.'],
    ['Delivery & returns', 'Free next-day delivery in Colombo, 48h island-wide. Free returns within 30 days.'],
  ],
  reviewsList: [
    ['Hiruni D.', 5, 'The leather smells and feels expensive. The cognac colour is even richer than in the photos.', 'Cognac · Classic'],
    ['Kavindi R.', 5, 'Fits my iPad and everything for the day. Compliments every single time I carry it.', 'Onyx · Tote'],
    ['Methmi P.', 4, 'Beautiful finish. Mini is small — size up if you carry a big phone.', 'Sand · Mini'],
  ],
};

const RELATED = [
  { name: 'Riviera Tote', price: 219, img: '1553062407-98eeb64c6a62' },
  { name: 'Aero Knit Runner', price: 129, img: '1549298916-b41d501d3772', to: '/demoshoe' },
  { name: 'Chrono Atelier 40', price: 449, img: '1523170335258-f5ed11844a49' },
  { name: 'Solstice Midi Dress', price: 159, img: '1595777457583-95e059d581b8', to: '/demodress' },
];

function Coverflow({ variant, setVariant }) {
  const idx = Math.max(0, VARIANTS.findIndex((v) => v.name === variant?.name));
  const [drag, setDrag] = useState(null);
  const [lens, setLens] = useState(null);
  const stage = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setVariant(VARIANTS[(idx + 1) % VARIANTS.length]);
      if (e.key === 'ArrowLeft') setVariant(VARIANTS[(idx - 1 + VARIANTS.length) % VARIANTS.length]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [idx, setVariant]);

  const down = (e) => setDrag({ x: e.clientX, moved: 0 });
  const move = (e) => {
    if (drag) { setDrag({ ...drag, moved: e.clientX - drag.x }); return; }
  };
  const up = () => {
    if (drag && Math.abs(drag.moved) > 50) {
      const n = drag.moved < 0 ? idx + 1 : idx - 1;
      setVariant(VARIANTS[(n + VARIANTS.length) % VARIANTS.length]);
    }
    setDrag(null);
  };
  const lensMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setLens({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className="bg-gal">
      <div className="bg-stage" ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}>
        <div className="bg-halo" style={{ background: `radial-gradient(circle, ${VARIANTS[idx].hex}55, transparent 65%)` }} />
        {VARIANTS.map((v, i) => {
          let off = i - idx;
          if (off > VARIANTS.length / 2) off -= VARIANTS.length;
          if (off < -VARIANTS.length / 2) off += VARIANTS.length;
          const shift = drag ? drag.moved / 4 : 0;
          const active = off === 0;
          return (
            <div
              key={v.name}
              className={`bg-card ${active ? 'is-active' : ''}`}
              style={{
                transform: `translateX(calc(${off * 58}% + ${shift}px)) translateZ(${active ? 0 : -260}px) rotateY(${off * -38}deg)`,
                zIndex: 10 - Math.abs(off), opacity: Math.abs(off) > 1 ? 0 : 1,
              }}
              onClick={() => !active && setVariant(v)}
              onMouseMove={active ? lensMove : undefined}
              onMouseLeave={() => setLens(null)}
            >
              <img src={img(v.img, 900, 900)} alt={`${PRODUCT.name} in ${v.name}`} draggable="false" style={active && lens ? { transformOrigin: `${lens.x}% ${lens.y}%`, transform: 'scale(1.9)' } : undefined} />
              {active && <span className="bg-hint">{lens ? 'Zoom' : 'Hover to zoom · drag to turn'}</span>}
            </div>
          );
        })}
        <div className="bg-floor" />
      </div>
      <div className="bg-thumbs">
        {VARIANTS.map((v, i) => (
          <Tilt key={v.name} max={12} as="button" type="button" className={`bg-thumb ${i === idx ? 'is-on' : ''}`} onClick={() => setVariant(v)} aria-label={v.name}>
            <img src={img(v.img, 200, 200)} alt="" />
          </Tilt>
        ))}
        <div className="bg-counter"><b>{String(idx + 1).padStart(2, '0')}</b> / {String(VARIANTS.length).padStart(2, '0')}</div>
      </div>
    </div>
  );
}

const Craft = (
  <section className="dk-section bg-craft">
    <div className="dk-wrap">
      <div className="bg-craft-grid">
        <div data-rv="left">
          <span className="dk-eyebrow">The craft</span>
          <h2 className="dk-h2">36 hours.<br /><span className="dk-grad">One artisan.</span></h2>
          <p className="dk-lead">Each Milano is cut, stitched and edge-painted by a single artisan. 212 hand stitches, five coats of edge paint, zero shortcuts.</p>
          <div className="bg-steps">
            {[['01', 'Hand-selected hide', 'Only the top 5% of full-grain cuts.'], ['02', 'Saddle stitching', 'Waxed linen thread that never unravels.'], ['03', 'Edge painting', 'Five coats, sanded by hand between each.']].map(([n, t, d]) => (
              <div key={n} className="bg-step"><b>{n}</b><div><h4>{t}</h4><p>{d}</p></div></div>
            ))}
          </div>
        </div>
        <div className="bg-craft-art" data-rv="right">
          <Tilt max={10} className="bg-craft-main"><img src={img('1600857062241-98e5dba7f214', 700, 860)} alt="Leather detail" loading="lazy" /></Tilt>
          <Tilt max={14} className="bg-craft-sub"><img src={img('1594223274512-ad4803739b7c', 400, 400)} alt="Stitching detail" loading="lazy" /></Tilt>
          <div className="bg-craft-badge dk-glass"><b>212</b><span>hand stitches</span></div>
        </div>
      </div>
    </div>
  </section>
);

export default function DemoBag() {
  return (
    <ProductPage
      theme="light"
      className="bg"
      label="Product page demo · Bag"
      brand={{ name: 'MAISON', mark: 'M', home: '/demoshop', links: [['Bags', '/demobag'], ['Shoes', '/demoshoe'], ['Dresses', '/demodress'], ['New in', '/demoshop']] }}
      crumbs={['Home', 'Women', 'Bags', 'Shoulder bags']}
      product={PRODUCT}
      related={RELATED}
      gallery={({ variant, setVariant }) => <Coverflow variant={variant} setVariant={setVariant} />}
      extra={Craft}
    />
  );
}
