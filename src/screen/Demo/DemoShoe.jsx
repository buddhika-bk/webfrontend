import { useRef, useState } from 'react';
import ProductPage from './kit/ProductPage';
import { Counter, Tilt, img } from './kit/demoKit';
import './DemoShoe.css';

const ANGLES = ['1542291026-7eec264c27ff', '1606107557195-0e29a4b5b4aa', '1600185365483-26d7a4cc7519', '1605348532760-6753d2c43329', '1549298916-b41d501d3772'];
// colourways recolour the hero shot live (hue shift), like a configurator
const VARIANTS = [
  { name: 'Ember Red', hex: '#ef4444', hue: 0, img: ANGLES[0] },
  { name: 'Volt Lime', hex: '#a3e635', hue: 95, img: ANGLES[0] },
  { name: 'Hyper Cobalt', hex: '#3b82f6', hue: 215, img: ANGLES[0] },
  { name: 'Ultra Violet', hex: '#a855f7', hue: 270, img: ANGLES[0] },
  { name: 'Solar Orange', hex: '#f97316', hue: 25, img: ANGLES[0] },
];
const HOTSPOTS = [
  { x: 30, y: 38, t: 'Aero-knit upper', d: 'Engineered mesh, 30% lighter, breathes in Colombo heat.' },
  { x: 62, y: 70, t: 'Carbon spring plate', d: 'Full-length plate returns 87% of energy every stride.' },
  { x: 78, y: 52, t: 'Pulse foam heel', d: 'Supercritical foam, 42 mm stack, soft landings.' },
];

const PRODUCT = {
  id: 'shoe-aero',
  name: 'Aero X1 Carbon Runner',
  price: 179, was: 219, rating: 4.9, reviews: 3412, sold: '5.4k sold',
  img: ANGLES[0],
  badges: ['New season', 'Carbon plate'],
  blurb: 'Our fastest shoe yet. A full-length carbon spring plate, supercritical foam and an aero-knit upper engineered for tempo runs, race day and everything in between.',
  variants: VARIANTS,
  sizes: ['UK 6', 'UK 6.5', 'UK 7', 'UK 7.5', 'UK 8', 'UK 8.5', 'UK 9', 'UK 9.5', 'UK 10', 'UK 11'],
  soldOut: ['UK 6.5', 'UK 11'],
  stock: 'Selling fast — 23 people viewing this now',
  details: [
    ['Tech specs', 'Weight 198 g (UK 8) · Drop 8 mm · Stack 42 / 34 mm · Carbon-fibre plate · Supercritical PEBA foam.'],
    ['Fit', 'True to size with a snug, race-day lockdown. Wide feet: go half a size up.'],
    ['Care', 'Hand wash with mild soap, air dry away from direct sun. Do not machine dry.'],
    ['Delivery & returns', 'Free next-day delivery in Colombo, 48h island-wide. Try on at home — 30-day free returns.'],
  ],
  reviewsList: [
    ['Dinuka S.', 5, 'Took 4 minutes off my half-marathon PB. The bounce from the plate is unreal.', 'Ember Red · UK 9'],
    ['Ishara M.', 5, 'Lightest shoe I have owned. Breathes well even on humid Galle Face runs.', 'Volt Lime · UK 7'],
    ['Kasun J.', 4, 'Fast and fun. Runs a little narrow, half size up was perfect.', 'Cobalt · UK 10'],
  ],
};
const RELATED = [
  { name: 'Pulse Trail Runner', price: 149, img: '1606107557195-0e29a4b5b4aa' },
  { name: 'Aero Knit Daily', price: 119, img: '1549298916-b41d501d3772' },
  { name: 'Court Classic 84', price: 99, img: '1600185365483-26d7a4cc7519' },
  { name: 'Milano Shoulder Bag', price: 189, img: '1584917865442-de89df76afd3', to: '/demobag' },
];

function Stage({ variant }) {
  const [angle, setAngle] = useState(0);
  const [spot, setSpot] = useState(null);
  const drag = useRef(null);
  const hue = variant?.hue ?? 0;

  const down = (e) => { drag.current = { x: e.clientX, a: angle }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = (e) => {
    if (!drag.current) return;
    const steps = Math.round((e.clientX - drag.current.x) / 70);
    setAngle(((drag.current.a - steps) % ANGLES.length + ANGLES.length) % ANGLES.length);
  };
  const up = () => { drag.current = null; };

  return (
    <div className="so-gal">
      <div className="so-stage" style={{ '--glow': variant?.hex || '#f97316' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="so-grid" />
        <div className="so-word" aria-hidden="true">AERO</div>
        <div className="so-ring" /><div className="so-ring so-ring--2" />
        <Tilt max={10} scale={1} className="so-shoe-wrap">
          {ANGLES.map((a, i) => (
            <img key={a} src={img(a, 1000, 1000)} alt={i === angle ? `${PRODUCT.name}, view ${i + 1}` : ''} draggable="false" className={`so-shoe ${i === angle ? 'is-on' : ''}`} style={{ filter: `hue-rotate(${i === 0 ? hue : 0}deg) saturate(${i === 0 && hue ? 1.25 : 1}) drop-shadow(0 50px 40px rgba(0,0,0,.55))` }} />
          ))}
          {angle === 0 && HOTSPOTS.map((h, i) => (
            <button key={h.t} type="button" className={`so-spot ${spot === i ? 'is-open' : ''}`} style={{ left: `${h.x}%`, top: `${h.y}%` }} onClick={(e) => { e.stopPropagation(); setSpot(spot === i ? null : i); }} onPointerDown={(e) => e.stopPropagation()} aria-label={h.t}>
              <span className="so-spot-dot">+</span>
              <span className="so-spot-card"><b>{h.t}</b>{h.d}</span>
            </button>
          ))}
        </Tilt>
        <div className="so-shadow" />
        <div className="so-hud">
          <span>VIEW {String(angle + 1).padStart(2, '0')}/{String(ANGLES.length).padStart(2, '0')}</span>
          <span className="so-drag">⟵ drag to rotate ⟶</span>
          <span>{variant?.name?.toUpperCase()}</span>
        </div>
      </div>
      <div className="so-angles">
        {ANGLES.map((a, i) => (
          <button key={a} type="button" className={`so-angle ${i === angle ? 'is-on' : ''}`} onClick={() => setAngle(i)} aria-label={`View ${i + 1}`}>
            <img src={img(a, 200, 200)} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}

const Tech = (
  <section className="dk-section so-tech">
    <div className="dk-wrap">
      <div className="dk-head"><div data-rv><span className="dk-eyebrow">Performance lab</span><h2 className="dk-h2">Engineered for <span className="dk-grad">speed</span>.</h2></div><p className="dk-lead" data-rv>Tested over 12,000 km by our run club in Colombo’s heat and humidity.</p></div>
      <div className="so-stats">
        {[[198, 'g', 'Weight (UK 8)'], [87, '%', 'Energy return'], [42, 'mm', 'Heel stack'], [4.2, '%', 'Running economy gain']].map(([n, u, l], i) => (
          <Tilt key={l} max={10} className="so-stat" data-rv style={{ '--d': `${i * 0.08}s` }}>
            <b><Counter to={n} decimals={n % 1 ? 1 : 0} /><small>{u}</small></b><span>{l}</span>
            <i style={{ '--w': `${[62, 87, 78, 54][i]}%` }} />
          </Tilt>
        ))}
      </div>
      <div className="so-layers" data-rv="zoom">
        {['Aero-knit upper', 'Pulse foam midsole', 'Carbon spring plate', 'Grip-flex outsole'].map((l, i) => (
          <div key={l} className="so-layer" style={{ '--i': i }}><span>{String(i + 1).padStart(2, '0')}</span>{l}</div>
        ))}
      </div>
    </div>
  </section>
);

export default function DemoShoe() {
  return (
    <ProductPage
      theme="dark"
      className="so"
      label="Product page demo · Shoes"
      brand={{ name: 'AERO', mark: 'A', home: '/demoshop', links: [['Running', '/demoshoe'], ['Training', '/demoshoe'], ['Lifestyle', '/demoshop'], ['Bags', '/demobag']] }}
      crumbs={['Home', 'Men', 'Running', 'Carbon racers']}
      product={PRODUCT}
      related={RELATED}
      sizeNote="Size guide"
      gallery={({ variant }) => <Stage variant={variant} />}
      extra={Tech}
    />
  );
}
