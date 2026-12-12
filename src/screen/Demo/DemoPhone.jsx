import { lazy, Suspense, useRef, useState } from 'react';
import { FiAperture, FiBatteryCharging, FiCamera, FiCpu, FiMonitor, FiWifi, FiShield } from 'react-icons/fi';
import ProductPage from './kit/ProductPage';
import { Counter, Tilt, useScrollProgress } from './kit/demoKit';
import './DemoPhone.css';

const Stage3D = lazy(() => import('./kit/Stage3D'));

// Finishes, sizes and features follow Apple's published iPhone 18 Pro specifications; storage step prices are demo values.
const pic = (n) => `/images/demo/iphone-${n}.webp`;
const VARIANTS = [
  { name: 'Burgundy', hex: '#663a43', img: pic('burgundy') },
  { name: 'Glacier', hex: '#9db8e6', img: pic('glacier') },
  { name: 'Silver', hex: '#d4d4d2', img: pic('silver') },
  { name: 'Black', hex: '#2a2b2e', img: pic('black') },
];
const PRODUCT = {
  id: 'iphone-18-pro',
  name: 'iPhone 18 Pro',
  price: 1199, rating: 4.9, reviews: 5210, sold: 'New in Burgundy',
  img: VARIANTS[0].img,
  badges: ['New', 'Burgundy'],
  blurb: 'An aluminium unibody in deep Burgundy, a variable-aperture 48MP camera and the 2nm A20 Pro chip. Drag the phone to spin it, jump to a view, or pick a finish and watch it change in real time.',
  variants: VARIANTS,
  optionLabel: 'Storage', defaultOption: 0,
  options: [{ name: '256 GB', add: 0 }, { name: '512 GB', add: 200 }, { name: '1 TB', add: 400 }, { name: '2 TB', add: 800 }],
  stock: 'In stock — ships today from Colombo',
  warranty: '1-year warranty',
  details: [
    ['Display', '6.3″ Super Retina XDR OLED, 2622 × 1206 at 460 ppi. ProMotion up to 120Hz, Always-On, up to 3000 nits outdoors. Smaller Dynamic Island.'],
    ['Performance', 'A20 Pro on a 2nm process: 6-core CPU, 7-core GPU with Neural Accelerators and a 32-core dual Neural Engine.'],
    ['Camera', '48MP Main with variable aperture (f/1.48 to f/4.0), 48MP Ultra Wide, 48MP Telephoto at 4× with 8× optical-quality zoom. 4K Dolby Vision up to 120 fps. 18MP Center Stage front camera.'],
    ['Battery', 'Up to 36 hours of video playback on eSIM-only models. Up to 50% in about 15 minutes with a 60W-capable USB-C adapter. MagSafe and Qi2 up to 25W.'],
    ['Size and build', '71.9 × 150.0 × 8.75 mm, 211 g. Aluminium unibody with Ceramic Shield front and back. IP68: 6 m for up to 30 minutes.'],
    ['In the box', 'iPhone 18 Pro and a 1 m USB-C cable. Power adapter sold separately.'],
  ],
  reviewsList: [
    ['Pasindu G.', 5, 'The Burgundy is even deeper in person. 8× zoom photos at Sigiriya were unbelievable.', 'Burgundy · 256 GB'],
    ['Oshadi N.', 5, 'So smooth, and the smaller Dynamic Island really is nicer. Same-day delivery in Colombo.', 'Glacier · 512 GB'],
    ['Ruwan T.', 4, 'Fantastic camera, and fast charging saves me every morning. Wish a charger came in the box.', 'Black · 256 GB'],
  ],
};
const RELATED = [
  { name: 'iPhone 18 Pro Max', price: 1299, img: pic('burgundy-front') },
  { name: 'Wireless Headphones', price: 179, img: '1505740420928-5e560c06d30e' },
  { name: 'Tablet 12″', price: 799, img: '1544244015-0df4b3ffc6b0' },
  { name: 'Camera lens protector', price: 29, img: pic('camera') },
];
const POSES = [['duo', 'Both'], ['back', 'Back'], ['front', 'Front'], ['side', 'Side'], ['camera', 'Camera']];

function Viewer({ variant }) {
  const [pose, setPose] = useState('duo');
  return (
    <div className="ph-gal">
      <div className="ph-stage" style={{ '--v': variant?.hex }}>
        <div className={`ph-word ${pose === 'camera' || pose === 'duo' ? 'is-off' : ''}`} aria-hidden="true">PRO</div>
        <Suspense fallback={<div className="ph-loading">Loading 3D…</div>}>
          <Stage3D variant="phone" color={variant?.hex || '#663a43'} accent="#e8c3ca" pose={pose} fallback={variant?.img.replace('.webp', '-cut.webp')} />
        </Suspense>
        <div className={`ph-chip ph-chip--a dk-glass ${pose === 'camera' || pose === 'duo' ? 'is-off' : ''}`}><FiCpu /> A20 Pro · 2nm</div>
        <div className={`ph-chip ph-chip--b dk-glass ${pose === 'camera' || pose === 'duo' ? 'is-off' : ''}`}><FiAperture /> Variable aperture</div>
        <div className={`ph-chip ph-chip--c dk-glass ${pose === 'camera' || pose === 'duo' ? 'is-off' : ''}`}><FiBatteryCharging /> 50% in 15 min</div>
        <div className="ph-views" role="group" aria-label="Phone view">
          {POSES.map(([id, label]) => <button key={id} type="button" className={pose === id ? 'is-on' : ''} aria-pressed={pose === id} onClick={() => setPose(id)}>{label}</button>)}
        </div>
        <div className="ph-hint">Drag to rotate · live 3D</div>
      </div>
    </div>
  );
}

const SPECS = [
  [FiMonitor, 'Display', '6.3″ ProMotion', 'Up to 120Hz and 3000 nits outdoors, with a smaller Dynamic Island. Easy to read under the Hambantota sun.', 'front'],
  [FiCamera, 'Camera', 'Variable aperture', 'Six blades move the 48MP Main camera from f/1.48 for night portraits to f/4.0 for sharp landscapes.', 'camera'],
  [FiCpu, 'Chip', 'A20 Pro', 'Built on a 2nm process with a vapor chamber, so long games and 4K edits stay fast.', 'side'],
  [FiBatteryCharging, 'Battery', 'Up to 36 h video', 'And about 15 minutes to 50% with a 60W-capable USB-C adapter.', 'back'],
];

function Cinema() {
  const ref = useRef(null);
  const p = useScrollProgress(ref);
  const step = Math.min(SPECS.length - 1, Math.floor(p * SPECS.length));
  return (
    <section className="ph-cinema" ref={ref}>
      <div className="ph-cinema-sticky">
        <div className="dk-wrap ph-cinema-grid">
          <div>
            <span className="dk-eyebrow">Inside iPhone 18 Pro</span>
            <h2 className="dk-h2">Pro in every<br /><span className="dk-grad">dimension</span>.</h2>
            <div className="ph-steps">
              {SPECS.map(([I, t, v, d], i) => (
                <div key={t} className={`ph-step ${i === step ? 'is-on' : ''} ${i < step ? 'is-done' : ''}`}>
                  <span className="ph-step-ico"><I /></span>
                  <div><small>{t}</small><b>{v}</b><p>{d}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div className="ph-cinema-art">
            <Suspense fallback={null}><Stage3D variant="phone" color={VARIANTS[0].hex} accent="#e8c3ca" pose={SPECS[step][4]} fallback={pic('burgundy-cut')} /></Suspense>
            <div className="ph-progress"><i style={{ transform: `scaleY(${p})` }} /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

const Extra = (
  <>
    <Cinema />
    <section className="dk-section">
      <div className="dk-wrap">
        <div className="ph-bento">
          <Tilt max={6} className="ph-tile ph-tile--big" data-rv="zoom"><span className="dk-eyebrow">Battery</span><b><Counter to={36} suffix="h" /></b><p>Up to 36 hours of video playback on eSIM-only models.</p><div className="ph-batt"><i /></div></Tilt>
          <Tilt max={8} className="ph-tile" data-rv="zoom" style={{ '--d': '.08s' }}><FiWifi /><b>5G + Wi-Fi 7</b><p>With Bluetooth 6 and Thread for your home.</p></Tilt>
          <Tilt max={8} className="ph-tile" data-rv="zoom" style={{ '--d': '.16s' }}><FiShield /><b>Ceramic Shield</b><p>Front and back, with IP68 water resistance.</p></Tilt>
          <Tilt max={6} className="ph-tile ph-tile--wide" data-rv="zoom" style={{ '--d': '.24s' }}><span className="dk-eyebrow">Compare</span>
            <table className="ph-compare"><thead><tr><th /><th>iPhone 18 Pro</th><th>iPhone 18 Pro Max</th></tr></thead><tbody>
              <tr><td>Display</td><td>6.3″ ProMotion</td><td>6.9″ ProMotion</td></tr>
              <tr><td>Chip</td><td>A20 Pro</td><td>A20 Pro</td></tr>
              <tr><td>Storage</td><td>256 GB to 2 TB</td><td>256 GB to 2 TB</td></tr>
              <tr><td>Price</td><td>from $1,199</td><td>from $1,299</td></tr>
            </tbody></table>
          </Tilt>
        </div>
      </div>
    </section>
  </>
);

export default function DemoPhone() {
  return (
    <ProductPage
      theme="light"
      className="ph"
      label="Product page demo · Phone"
      brand={{ name: 'NOVA', mark: 'N', home: '/demoshop', links: [['Phones', '/demophone'], ['Tablets', '/demophone'], ['Audio', '/demophone'], ['Support', '/demophone']] }}
      crumbs={['Home', 'Phones', 'iPhone', 'iPhone 18 Pro']}
      product={PRODUCT}
      related={RELATED}
      gallery={({ variant, option }) => <Viewer variant={variant} option={option} />}
      extra={Extra}
    />
  );
}
