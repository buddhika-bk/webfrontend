// Shared building blocks for the WebPoint demo sites:
// scroll reveal, 3D tilt cards, magnetic buttons, a demo cart shared across
// the product pages and the cart page, toasts and the floating demo badge.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './demoKit.css';

// local files ("/images/…") are used as they are; anything else is an Unsplash photo id
export const img = (id, w = 800, h = w) => id.startsWith('/') ? id : `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;
export const money = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── scroll reveal: any [data-rv] inside the root fades/rises in ───────── */
export function useReveal(deps = []) {
  useEffect(() => {
    const els = [...document.querySelectorAll('[data-rv]:not(.rv-in)')];
    if (reduced() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('rv-in')); return undefined; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('rv-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/* ── scroll progress 0..1 through an element (or the page) ─────────────── */
export function useScrollProgress(ref) {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = ref?.current;
      if (el) {
        const r = el.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0);
      } else {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setP(max > 0 ? window.scrollY / max : 0);
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [ref]);
  return p;
}

/* ── 3D tilt with moving glare ─────────────────────────────────────────── */
export function Tilt({ as: Tag = 'div', max = 10, scale = 1.02, className = '', children, ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current; if (!el || reduced()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * max}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * max}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    el.style.setProperty('--ts', scale);
  };
  const leave = () => { const el = ref.current; if (!el) return; el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); el.style.setProperty('--ts', 1); };
  return <Tag ref={ref} className={`dk-tilt ${className}`} onPointerMove={move} onPointerLeave={leave} {...rest}>{children}<span className="dk-glare" aria-hidden="true" /></Tag>;
}

/* ── magnetic button ───────────────────────────────────────────────────── */
export function Magnetic({ as: Tag = 'button', strength = 0.3, className = '', children, ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current; if (!el || reduced()) return;
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px, ${(e.clientY - r.top - r.height / 2) * strength}px)`;
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ''; };
  return <Tag ref={ref} className={`dk-mag ${className}`} onPointerMove={move} onPointerLeave={leave} {...rest}>{children}</Tag>;
}

/* ── animated counter ──────────────────────────────────────────────────── */
export function Counter({ to, suffix = '', decimals = 0, duration = 1600 }) {
  const ref = useRef(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    if (reduced()) { setV(to); return undefined; }
    let raf = 0;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => { const k = Math.min(1, (t - t0) / duration); setV(to * (1 - (1 - k) ** 3)); if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, duration]);
  return <span ref={ref}>{v.toFixed(decimals)}{suffix}</span>;
}

/* ── demo cart (shared by every product page and the cart page) ────────── */
const KEY = 'wp:demoCart';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
export function useDemoCart() {
  const [items, setItems] = useState(read);
  useEffect(() => {
    const sync = () => setItems(read());
    window.addEventListener('wp:demoCart', sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('wp:demoCart', sync); window.removeEventListener('storage', sync); };
  }, []);
  const save = useCallback((next) => { localStorage.setItem(KEY, JSON.stringify(next)); window.dispatchEvent(new Event('wp:demoCart')); }, []);
  const add = useCallback((item, qty = 1) => {
    const cur = read();
    const key = `${item.id}|${item.variant || ''}|${item.size || ''}`;
    const hit = cur.find((x) => x.key === key);
    save(hit ? cur.map((x) => (x.key === key ? { ...x, qty: x.qty + qty } : x)) : [...cur, { ...item, key, qty }]);
  }, [save]);
  const setQty = useCallback((key, qty) => save(read().map((x) => (x.key === key ? { ...x, qty: Math.max(1, qty) } : x))), [save]);
  const remove = useCallback((key) => save(read().filter((x) => x.key !== key)), [save]);
  const clear = useCallback(() => save([]), [save]);
  const count = items.reduce((s, x) => s + x.qty, 0);
  const subtotal = items.reduce((s, x) => s + x.qty * x.price, 0);
  return { items, add, setQty, remove, clear, count, subtotal };
}

/* ── toasts ────────────────────────────────────────────────────────────── */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

/* ── page shell: theme, toasts, demo badge, scroll bar, cursor glow ────── */
export function DemoShell({ theme = 'dark', className = '', label = 'WebPoint demo', children }) {
  const [toasts, setToasts] = useState([]);
  const glow = useRef(null);
  const bar = useRef(null);
  const toast = useCallback((text, icon = '✓') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, text, icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    // the main site pads <body> for its fixed header on mobile; demos have their own nav
    const prevPad = document.body.style.paddingTop; document.body.style.paddingTop = '0';
    let raf = 0;
    const onMove = (e) => { if (glow.current) glow.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { document.body.style.paddingTop = prevPad; window.removeEventListener('pointermove', onMove); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  const value = useMemo(() => toast, [toast]);
  return (
    <ToastCtx.Provider value={value}>
      <div className={`dk dk--${theme} ${className}`}>
        <div className="dk-progress" ref={bar} aria-hidden="true" />
        <div className="dk-cursor" ref={glow} aria-hidden="true" />
        <div className="dk-grain" aria-hidden="true" />
        {children}
        <Link to="/webservice" className="dk-badge" title="Back to WebPoint web services">
          <span className="dk-badge-dot" /> {label} <b>· WebPoint.lk</b>
        </Link>
        <div className="dk-toasts" role="status" aria-live="polite">
          {toasts.map((t) => <div key={t.id} className="dk-toast"><i>{t.icon}</i>{t.text}</div>)}
        </div>
      </div>
    </ToastCtx.Provider>
  );
}

/* ── small pieces ──────────────────────────────────────────────────────── */
export const Stars = ({ value = 5 }) => (
  <span className="dk-stars" style={{ '--v': value }} aria-label={`${value} out of 5`}>★★★★★</span>
);

export function Marquee({ items, className = '', speed = 30 }) {
  const row = [...items, ...items];
  return (
    <div className={`dk-marquee ${className}`} style={{ '--speed': `${speed}s` }}>
      <div className="dk-marquee-track">{row.map((t, i) => <span key={i}>{t}</span>)}</div>
    </div>
  );
}

export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="dk-acc">
      {items.map(([q, a], i) => (
        <div key={q} className={`dk-acc-item ${open === i ? 'is-open' : ''}`}>
          <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{q}<span>+</span></button>
          <div className="dk-acc-body"><p>{a}</p></div>
        </div>
      ))}
    </div>
  );
}
