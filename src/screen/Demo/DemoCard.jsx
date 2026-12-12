import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiCheck, FiLock, FiMinus, FiPlus, FiShoppingBag, FiTag, FiTrash2, FiTruck, FiZap, FiPackage } from 'react-icons/fi';
import { DemoShell, Magnetic, Tilt, img, money, useDemoCart, useReveal, useToast } from './kit/demoKit';
import './DemoCard.css';

const FREE_AT = 150;
const SUGGEST = [
  { id: 'bag-milano', name: 'Milano Structured Shoulder Bag', price: 189, img: '1584917865442-de89df76afd3', variant: 'Cherry Red · Classic', meta: 'MAISON', to: '/demobag' },
  { id: 'shoe-aero', name: 'Aero X1 Carbon Runner', price: 179, img: '1542291026-7eec264c27ff', variant: 'Ember Red', size: 'UK 9', meta: 'AERO', to: '/demoshoe' },
  { id: 'dress-chiffon', name: 'Empire-Line Chiffon Dress', price: 129, img: '1515372039744-b8f02a3ae446', variant: 'Blush Rose', size: 'S', meta: 'DressPoint', to: '/demodress' },
  { id: 'iphone-18-pro', name: 'iPhone 18 Pro', price: 1199, img: '/images/demo/iphone-burgundy.webp', variant: 'Burgundy · 256 GB', meta: 'NOVA', to: '/demophone' },
];
const SHIP = [
  { id: 'std', name: 'Standard', d: '2–3 days island-wide', price: 4.9, icon: FiPackage },
  { id: 'nxt', name: 'Next day', d: 'Colombo & suburbs', price: 7.9, icon: FiTruck },
  { id: 'exp', name: 'Express 3h', d: 'Within Colombo city', price: 12.9, icon: FiZap },
];
const PAY = [['card', 'Card', 'Visa · Master · Amex'], ['koko', 'KOKO', '3 interest-free payments'], ['cod', 'Cash on delivery', 'Pay at your door']];

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ i, l: Math.random() * 100, d: Math.random() * 0.8, r: Math.random() * 360, c: ['#10b981', '#22d3ee', '#f59e0b', '#ec4899', '#8b5cf6'][i % 5], s: 6 + Math.random() * 8 })), []);
  return <div className="ct-confetti" aria-hidden="true">{bits.map((b) => <i key={b.i} style={{ left: `${b.l}%`, animationDelay: `${b.d}s`, background: b.c, width: b.s, height: b.s * 0.45, '--r': `${b.r}deg` }} />)}</div>;
}

function Cart() {
  const cart = useDemoCart();
  const toast = useToast();
  const [ship, setShip] = useState('nxt');
  const [code, setCode] = useState('');
  const [promo, setPromo] = useState(null);
  const [step, setStep] = useState(0); // 0 bag · 1 details · 2 payment · 3 done
  const [pay, setPay] = useState('card');
  const [form, setForm] = useState({ name: '', phone: '', city: 'Colombo', address: '' });
  const [leaving, setLeaving] = useState(null);
  const [order, setOrder] = useState(null);
  useReveal([cart.items.length, step]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [step]);

  const shipCost = cart.subtotal >= FREE_AT ? 0 : SHIP.find((s) => s.id === ship).price;
  const discount = promo ? cart.subtotal * promo.pct : 0;
  const total = Math.max(0, cart.subtotal - discount + (cart.items.length ? shipCost : 0));
  const toFree = Math.max(0, FREE_AT - cart.subtotal);

  const apply = (e) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (c === 'WEBPOINT10') { setPromo({ code: c, pct: 0.1 }); toast('WEBPOINT10 applied — 10% off'); }
    else if (c === 'AURA20') { setPromo({ code: c, pct: 0.2 }); toast('AURA20 applied — 20% off'); }
    else toast('That code isn’t valid. Try WEBPOINT10', '!');
  };
  const remove = (key) => { setLeaving(key); setTimeout(() => { cart.remove(key); setLeaving(null); }, 380); };
  const seed = () => { SUGGEST.slice(0, 3).forEach((s) => cart.add(s)); toast('Sample items added'); };
  const place = (e) => {
    e.preventDefault();
    setOrder({ no: `AU-${Math.floor(100000 + Math.random() * 899999)}`, total, items: cart.count, eta: ship === 'exp' ? 'Today, within 3 hours' : ship === 'nxt' ? 'Tomorrow' : 'In 2–3 days' });
    cart.clear(); setStep(3);
  };

  const steps = ['Bag', 'Details', 'Payment', 'Done'];

  return (
    <>
      <nav className="dk-nav is-stuck">
        <Link to="/demoshop" className="dk-logo"><i>A</i>AURA</Link>
        <div className="ct-steps" aria-label="Checkout progress">
          {steps.map((s, i) => (
            <div key={s} className={`ct-step ${i === step ? 'is-on' : ''} ${i < step ? 'is-done' : ''}`}><span>{i < step ? <FiCheck /> : i + 1}</span>{s}</div>
          ))}
        </div>
        <div className="dk-actions"><span className="ct-secure"><FiLock /> Secure checkout</span></div>
      </nav>

      <main className="ct-main">
        <div className="dk-wrap">
          {step === 3 && order ? (
            <div className="ct-done" data-rv="zoom">
              <Confetti />
              <div className="ct-done-ring"><FiCheck /></div>
              <h1 className="dk-h2">Order <span className="dk-grad">confirmed</span>.</h1>
              <p className="dk-lead">Thank you{form.name ? `, ${form.name.split(' ')[0]}` : ''}! Order <b>{order.no}</b> is being packed. We’ve sent the tracking link to your phone.</p>
              <div className="ct-done-grid">
                <div><small>Items</small><b>{order.items}</b></div>
                <div><small>Paid</small><b>{money(order.total)}</b></div>
                <div><small>Arrives</small><b>{order.eta}</b></div>
              </div>
              <div className="ct-track">
                {['Confirmed', 'Packed', 'On the way', 'Delivered'].map((t, i) => <div key={t} className={i === 0 ? 'is-on' : ''}><i />{t}</div>)}
              </div>
              <Link to="/demoshop" className="dk-btn">Continue shopping <FiArrowRight /></Link>
              <small className="ct-demo-note">This is a demo checkout — no payment was taken.</small>
            </div>
          ) : (
            <div className="ct-grid">
              <section className="ct-left">
                {step === 0 && (
                  <>
                    <div className="ct-head" data-rv>
                      <h1 className="dk-h2">Your <span className="dk-grad">bag</span></h1>
                      <span>{cart.count} {cart.count === 1 ? 'item' : 'items'}</span>
                    </div>
                    {cart.items.length > 0 && (
                      <div className="ct-free dk-glass" data-rv>
                        <FiTruck />
                        <div><b>{toFree > 0 ? <>Add {money(toFree)} for <em>free delivery</em></> : <>You’ve unlocked <em>free delivery</em> 🎉</>}</b>
                          <div className="ct-meter"><i style={{ width: `${Math.min(100, (cart.subtotal / FREE_AT) * 100)}%` }} /></div></div>
                      </div>
                    )}
                    {cart.items.length === 0 ? (
                      <div className="ct-empty dk-glass" data-rv="zoom">
                        <div className="ct-empty-ico"><FiShoppingBag /></div>
                        <h3>Your bag is empty</h3>
                        <p>Explore the demo stores, or fill the bag with sample items to try the checkout.</p>
                        <div><button type="button" className="dk-btn" onClick={seed}>Add sample items</button><Link to="/demoshop" className="dk-btn dk-btn--ghost">Browse the shop</Link></div>
                      </div>
                    ) : (
                      <div className="ct-items">
                        {cart.items.map((it, i) => (
                          <Tilt key={it.key} max={4} scale={1} className={`ct-item dk-glass ${leaving === it.key ? 'is-leaving' : ''}`} data-rv style={{ '--d': `${i * 0.06}s` }}>
                            <div className="ct-item-img"><img src={img(it.img, 300, 300)} alt={it.name} /></div>
                            <div className="ct-item-info">
                              <small>{it.meta}</small>
                              <h3>{it.name}</h3>
                              <p>{[it.variant, it.size].filter(Boolean).join(' · ')}</p>
                              <div className="ct-item-row">
                                <div className="dk-qty ct-qty"><button type="button" onClick={() => cart.setQty(it.key, it.qty - 1)} aria-label="Less"><FiMinus /></button><span>{it.qty}</span><button type="button" onClick={() => cart.setQty(it.key, it.qty + 1)} aria-label="More"><FiPlus /></button></div>
                                <button type="button" className="ct-remove" onClick={() => remove(it.key)}><FiTrash2 /> Remove</button>
                              </div>
                            </div>
                            <b className="ct-item-price">{money(it.price * it.qty)}</b>
                          </Tilt>
                        ))}
                      </div>
                    )}
                    <div className="ct-suggest" data-rv>
                      <h3>Pairs well with</h3>
                      <div className="ct-sug-grid">
                        {SUGGEST.filter((s) => !cart.items.some((x) => x.id === s.id)).slice(0, 3).map((s) => (
                          <div key={s.id} className="ct-sug dk-glass">
                            <Link to={s.to}><img src={img(s.img, 200, 200)} alt={s.name} /></Link>
                            <div><b>{s.name}</b><span>{money(s.price)}</span></div>
                            <button type="button" className="dk-icon" onClick={() => { cart.add(s); toast(`${s.name} added`); }} aria-label={`Add ${s.name}`}><FiPlus /></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {step === 1 && (
                  <form id="ct-details" className="ct-form dk-glass" data-rv onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
                    <h2>Delivery details</h2>
                    <div className="ct-fields">
                      <label>Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Amaya Perera" /></label>
                      <label>Mobile<input required pattern="[0-9+ ]{9,}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="077 123 4567" /></label>
                      <label className="ct-wide">Address<input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="No. 12, Flower Road" /></label>
                      <label>City<select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>{['Colombo', 'Kandy', 'Galle', 'Negombo', 'Kurunegala', 'Jaffna', 'Matara'].map((c) => <option key={c}>{c}</option>)}</select></label>
                    </div>
                    <h2 style={{ marginTop: 30 }}>Delivery speed</h2>
                    <div className="ct-ship">
                      {SHIP.map(({ id, name, d, price, icon: I }) => (
                        <button key={id} type="button" className={`ct-ship-opt ${ship === id ? 'is-on' : ''}`} onClick={() => setShip(id)}>
                          <I /><b>{name}</b><small>{d}</small><span>{cart.subtotal >= FREE_AT ? 'Free' : money(price)}</span>
                        </button>
                      ))}
                    </div>
                    <small className="ct-demo-note">Demo form — nothing you type here is sent anywhere.</small>
                  </form>
                )}

                {step === 2 && (
                  <form id="ct-pay" className="ct-form dk-glass" data-rv onSubmit={place}>
                    <h2>Payment method</h2>
                    <div className="ct-pay">
                      {PAY.map(([id, n, d]) => (
                        <button key={id} type="button" className={`ct-pay-opt ${pay === id ? 'is-on' : ''}`} onClick={() => setPay(id)}>
                          <span className="ct-radio" /><div><b>{n}</b><small>{d}</small></div>
                        </button>
                      ))}
                    </div>
                    <div className="ct-card-preview" data-on={pay}>
                      <div className="ct-card3d">
                        <div className="ct-card-face"><span className="ct-chip" /><b>•••• •••• •••• 4242</b><div><small>{form.name || 'CARD HOLDER'}</small><small>12/29</small></div></div>
                      </div>
                      <p>{pay === 'card' ? 'In a live store, a secure payment page from your bank opens here.' : pay === 'koko' ? 'You’d pay 3 × ' + money(total / 3) + ' — first payment today.' : 'Pay the rider in cash or by card when your order arrives.'}</p>
                    </div>
                    <small className="ct-demo-note">Demo checkout — no card details are collected and nothing is charged.</small>
                  </form>
                )}
              </section>

              <aside className="ct-sum dk-glass" data-rv="right">
                <h2>Order summary</h2>
                <div className="ct-sum-items">
                  {cart.items.slice(0, 4).map((it) => <div key={it.key}><span className="ct-sum-thumb"><img src={img(it.img, 100, 100)} alt="" /><i>{it.qty}</i></span><p>{it.name}</p><b>{money(it.price * it.qty)}</b></div>)}
                  {cart.items.length > 4 && <small>+ {cart.items.length - 4} more</small>}
                </div>
                <form className="ct-promo" onSubmit={apply}>
                  <FiTag /><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Promo code (try WEBPOINT10)" aria-label="Promo code" />
                  <button type="submit">Apply</button>
                </form>
                <div className="ct-lines">
                  <div><span>Subtotal</span><b>{money(cart.subtotal)}</b></div>
                  {promo && <div className="ct-disc"><span>{promo.code}</span><b>−{money(discount)}</b></div>}
                  <div><span>Delivery</span><b>{!cart.items.length ? '—' : shipCost ? money(shipCost) : 'Free'}</b></div>
                  <div className="ct-total"><span>Total</span><b key={total.toFixed(2)}>{money(total)}</b></div>
                </div>
                {step === 0 && <Magnetic className="dk-btn ct-cta" strength={0.12} disabled={!cart.items.length} onClick={() => setStep(1)}>Checkout <FiArrowRight /></Magnetic>}
                {step === 1 && <button className="dk-btn ct-cta" type="submit" form="ct-details">Continue to payment <FiArrowRight /></button>}
                {step === 2 && <button className="dk-btn ct-cta" type="submit" form="ct-pay"><FiLock /> Place order · {money(total)}</button>}
                {step > 0 && <button type="button" className="ct-back" onClick={() => setStep(step - 1)}><FiArrowLeft /> Back</button>}
                <div className="ct-trust"><span>🔒 SSL secured</span><span>↩ 30-day returns</span><span>✓ Genuine products</span></div>
              </aside>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default function DemoCard() {
  return <DemoShell theme="dark" className="ct" label="Cart & checkout demo"><Cart /></DemoShell>;
}
