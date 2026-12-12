// Shared product-detail layout for the item demos (bag, shoes, dress, phone).
// Each page passes its brand, theme, product and its own 3D viewer via `gallery`.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiCheck, FiHeart, FiShare2, FiShoppingBag, FiTruck, FiRefreshCw, FiShield, FiStar } from 'react-icons/fi';
import { Accordion, DemoShell, Magnetic, Stars, Tilt, img, money, useDemoCart, useReveal, useToast } from './demoKit';
import './productPage.css';

function Inner({ brand, product, gallery, extra, related, crumbs, sizeLabel = 'Size', sizeNote }) {
  const navigate = useNavigate();
  const cart = useDemoCart();
  const toast = useToast();
  const [variant, setVariant] = useState(product.variants?.[0] || null);
  const [option, setOption] = useState(product.options?.[product.defaultOption ?? 1] || product.options?.[0] || null);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [liked, setLiked] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [bar, setBar] = useState(false);
  const [sizeErr, setSizeErr] = useState(false);
  const buyRef = useRef(null);
  useReveal([]);

  useEffect(() => {
    const on = () => {
      setStuck(window.scrollY > 30);
      const r = buyRef.current?.getBoundingClientRect();
      setBar(!!r && r.bottom < 0);
    };
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const price = useMemo(() => product.price + (option?.add || 0), [product.price, option]);
  const was = product.was ? product.was + (option?.add || 0) : null;

  const addToCart = (go) => {
    if (product.sizes && !size) { setSizeErr(true); toast(`Please choose a ${sizeLabel.toLowerCase()}`, '!'); buyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    cart.add({ id: product.id, name: product.name, price, img: variant?.img || product.img, variant: [variant?.name, option?.name].filter(Boolean).join(' · '), size, meta: brand.name }, qty);
    toast(`${product.name} added to bag`);
    if (go) navigate('/democard');
  };

  return (
    <>
      <nav className={`dk-nav ${stuck ? 'is-stuck' : ''}`}>
        <Link to={brand.home || '/demoshop'} className="dk-logo"><i>{brand.mark}</i>{brand.name}</Link>
        <div className="dk-links">{brand.links.map(([l, to]) => <Link key={l} to={to}>{l}</Link>)}</div>
        <div className="dk-actions">
          <button type="button" className="dk-icon" aria-label="Wishlist" onClick={() => { setLiked(!liked); toast(liked ? 'Removed from wishlist' : 'Saved to wishlist', '♥'); }}><FiHeart style={liked ? { fill: 'currentColor' } : undefined} /></button>
          <Link to="/democard" className="dk-icon" aria-label="Bag"><FiShoppingBag />{cart.count > 0 && <b key={cart.count}>{cart.count}</b>}</Link>
        </div>
      </nav>

      <main className="pp-main">
        <div className="dk-wrap">
          <div className="dk-crumbs pp-crumbs">{crumbs.map((c, i) => <span key={c}>{i > 0 && <span className="pp-sep">/</span>}{i === 0 ? <Link to={brand.home || '/demoshop'}>{c}</Link> : c}</span>)}</div>
          <div className="pp-grid">
            <div className="pp-gallery">{gallery({ variant, option, setVariant })}</div>

            <aside className="pp-info" ref={buyRef}>
              <div className="pp-badges">{product.badges?.map((b) => <span key={b} className="dk-tag">{b}</span>)}</div>
              <h1 className="pp-title">{product.name}</h1>
              <div className="pp-rating"><Stars value={product.rating} /><b>{product.rating}</b><span>({product.reviews.toLocaleString()} reviews)</span><span className="pp-sold"><FiStar /> {product.sold}</span></div>
              <div className="pp-price">
                <b key={price}>{money(price)}</b>
                {was && <s>{money(was)}</s>}
                {was && <span className="pp-save">Save {Math.round((1 - price / was) * 100)}%</span>}
              </div>
              <p className="pp-installment">or 3 × <b>{money(price / 3)}</b> with KOKO · 0% interest</p>
              <p className="pp-desc">{product.blurb}</p>

              {product.variants && (
                <div className="pp-block">
                  <div className="pp-label">Colour <b>{variant?.name}</b></div>
                  <div className="pp-swatches">
                    {product.variants.map((v) => (
                      <button key={v.name} type="button" className={`pp-swatch ${variant?.name === v.name ? 'is-on' : ''}`} style={{ '--c': v.hex }} onClick={() => setVariant(v)} aria-label={v.name} title={v.name} />
                    ))}
                  </div>
                </div>
              )}

              {product.options && (
                <div className="pp-block">
                  <div className="pp-label">{product.optionLabel || 'Option'} <b>{option?.name}</b></div>
                  <div className="pp-options">
                    {product.options.map((o) => (
                      <button key={o.name} type="button" className={`pp-option ${option?.name === o.name ? 'is-on' : ''}`} onClick={() => setOption(o)}>
                        <b>{o.name}</b><small>{o.add ? `${o.add > 0 ? '+' : '−'}${money(Math.abs(o.add))}` : 'Included'}</small>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.sizes && (
                <div className="pp-block">
                  <div className="pp-label">{sizeLabel} {size ? <b>{size}</b> : <em className={sizeErr ? 'pp-err' : ''}>Select one</em>}{sizeNote && <span className="pp-note">{sizeNote}</span>}</div>
                  <div className={`pp-sizes ${sizeErr ? 'is-err' : ''}`}>
                    {product.sizes.map((s2) => {
                      const out = product.soldOut?.includes(s2);
                      return <button key={s2} type="button" disabled={out} className={`pp-size ${size === s2 ? 'is-on' : ''}`} onClick={() => { setSize(s2); setSizeErr(false); }}>{s2}</button>;
                    })}
                  </div>
                </div>
              )}

              <div className="pp-buy">
                <div className="dk-qty"><button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Less">−</button><span>{qty}</span><button type="button" onClick={() => setQty(qty + 1)} aria-label="More">+</button></div>
                <Magnetic className="dk-btn pp-add" strength={0.15} onClick={() => addToCart(false)}><FiShoppingBag /> Add to bag</Magnetic>
                <button type="button" className="dk-icon pp-share" aria-label="Share" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast('Link copied', '↗'); }}><FiShare2 /></button>
              </div>
              <button type="button" className="dk-btn dk-btn--ghost pp-now" onClick={() => addToCart(true)}>Buy it now <FiArrowRight /></button>

              <div className="pp-stock"><span className="pp-stock-dot" /> {product.stock}</div>
              <div className="pp-perks">
                {[[FiTruck, 'Free next-day delivery', 'Order within 3h 12m'], [FiRefreshCw, '30-day free returns', 'Courier pick-up'], [FiShield, product.warranty || '1-year warranty', 'Authentic & insured']].map(([I, t, d]) => (
                  <div key={t}><I /><div><b>{t}</b><small>{d}</small></div></div>
                ))}
              </div>
              <Accordion items={product.details} />
            </aside>
          </div>
        </div>
      </main>

      {extra}

      {product.reviewsList && (
        <section className="dk-section pp-reviews">
          <div className="dk-wrap">
            <div className="pp-rev-grid">
              <div data-rv="left" className="pp-rev-sum">
                <span className="dk-eyebrow">Reviews</span>
                <div className="pp-rev-score"><b>{product.rating}</b><div><Stars value={product.rating} /><small>{product.reviews.toLocaleString()} verified reviews</small></div></div>
                {[5, 4, 3, 2, 1].map((n, i) => {
                  const pct = [78, 15, 4, 2, 1][i];
                  return <div key={n} className="pp-bar"><span>{n}★</span><i><em style={{ '--w': `${pct}%` }} /></i><small>{pct}%</small></div>;
                })}
              </div>
              <div className="pp-rev-list">
                {product.reviewsList.map(([n, r, t, tag], i) => (
                  <div key={n} className="pp-rev dk-glass" data-rv style={{ '--d': `${i * 0.08}s` }}>
                    <div className="pp-rev-top"><span className="pp-ava">{n[0]}</span><div><b>{n}</b><small><FiCheck /> Verified · {tag}</small></div><Stars value={r} /></div>
                    <p>{t}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {related && (
        <section className="dk-section pp-related">
          <div className="dk-wrap">
            <div className="dk-head"><div data-rv><span className="dk-eyebrow">You may also like</span><h2 className="dk-h2">Complete the <span className="dk-grad">look</span></h2></div></div>
            <div className="pp-rel-grid">
              {related.map((r, i) => (
                <Tilt key={r.name} max={9} className="pp-rel" data-rv style={{ '--d': `${i * 0.07}s` }} onClick={() => r.to && navigate(r.to)}>
                  <div className="pp-rel-img"><img src={img(r.img, 500, 560)} alt={r.name} loading="lazy" /></div>
                  <div className="pp-rel-body"><h3>{r.name}</h3><div><b>{money(r.price)}</b><Stars value={r.rating || 4.7} /></div></div>
                  <button type="button" className="pp-rel-add" aria-label={`Add ${r.name}`} onClick={(e) => { e.stopPropagation(); cart.add({ id: r.name, name: r.name, price: r.price, img: r.img, variant: 'Default', meta: brand.name }); toast(`${r.name} added to bag`); }}>+</button>
                </Tilt>
              ))}
            </div>
          </div>
        </section>
      )}

      <footer className="dk-foot">
        <div className="dk-wrap dk-foot-bottom" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
          <span>© 2026 {brand.name} · A WebPoint.lk demo store</span>
          <span><Link to="/demoshop">Shop home</Link> · <Link to="/democard">Your bag</Link> · <Link to="/webservice">Build yours with WebPoint</Link></span>
        </div>
      </footer>

      <div className={`pp-sticky ${bar ? 'is-on' : ''}`} aria-hidden={!bar}>
        <div className="pp-sticky-inner dk-glass">
          <img src={img(variant?.img || product.img, 120, 120)} alt="" />
          <div className="pp-sticky-name"><b>{product.name}</b><small>{[variant?.name, option?.name, size].filter(Boolean).join(' · ')}</small></div>
          <b className="pp-sticky-price">{money(price)}</b>
          <button type="button" className="dk-btn dk-btn--sm" onClick={() => addToCart(false)} tabIndex={bar ? 0 : -1}><FiShoppingBag /> Add to bag</button>
        </div>
      </div>
    </>
  );
}

export default function ProductPage({ theme = 'dark', className = '', label = 'Product page demo', ...props }) {
  return <DemoShell theme={theme} className={`pp ${className}`} label={label}><Inner {...props} /></DemoShell>;
}
