import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  IoTrendingUp as FiArrowUpRight, IoRefresh as FiRefreshCw,
} from 'react-icons/io5';
import { ordersAPI } from '../../services/api';
import './AdminInsights.css';

/* ── helpers ──────────────────────────────────────────── */
const DAY = 864e5;
const monthly = (o) => (o.plan?.billingCycle === 'annual' ? (o.plan?.amount || 0) / 12 : o.plan?.amount || 0);
const lkr = (n) => `LKR ${Math.round(n).toLocaleString('en-LK')}`;
const pct = (a, b) => (b ? (a / b) * 100 : 0);
const ago = (d) => {
  const s = Math.max(0, (Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};
const who = (o) => o.business?.companyName || o.contact?.name || o.user?.email || 'Customer';
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PRODUCT_COLORS = {
  'Mint POS': '#5ee2b5',
  RestoMaster: '#6c63ff',
  SalonFlow: '#8b7bff',
  'Webpoint One': '#5aa9ff',
  'LMS System': '#ff9f5a',
  'Webpoint LMS': '#ff9f5a', // name on orders placed before the new LMS
};
const colorFor = (name, i) => PRODUCT_COLORS[name] || ['#6c63ff', '#5aa9ff', '#5ee2b5', '#8b7bff', '#ff9f5a'][i % 5];

/** Animated number that counts up from 0. */
function useCountUp(target, ms = 1200) {
  const [v, setV] = useState(reduced() ? target : 0);
  useEffect(() => {
    if (reduced()) { setV(target); return undefined; }
    let raf; const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      setV(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}
function Count({ value, format = (n) => Math.round(n).toLocaleString('en-LK') }) {
  return <>{format(useCountUp(value))}</>;
}

/* ── mini charts ──────────────────────────────────────── */

/** Particle wave (canvas) — the "Total Revenue" card visual. */
function ParticleWave() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return undefined;
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pts = Array.from({ length: 900 }, () => ({ x: Math.random(), o: (Math.random() - 0.5) * 2, s: Math.random() * 1.4 + 0.4 }));
    const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const ro = new ResizeObserver(size); ro.observe(cv);
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      const ph = t / 1600;
      for (const p of pts) {
        const x = p.x * w;
        const base = h * 0.55 + Math.sin(p.x * 7.5 + ph) * h * 0.24 + Math.sin(p.x * 3 - ph * 0.6) * h * 0.08;
        const spread = (0.35 + 0.65 * Math.abs(Math.sin(p.x * 4 + ph * 0.5))) * h * 0.2;
        const y = base + p.o * spread;
        const k = p.x;
        ctx.fillStyle = `rgba(${Math.round(108 - 40 * k)},${Math.round(99 + 110 * k)},255,${0.35 + 0.5 * (1 - Math.abs(p.o))})`;
        ctx.fillRect(x, y, p.s, p.s);
      }
      if (!reduced()) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} className="ins-viz ins-viz--wave" aria-hidden="true" />;
}

/** Dot matrix: share of lit dots = ratio. */
function DotMatrix({ ratio }) {
  const cols = 16, rows = 8, lit = Math.round(cols * rows * Math.max(0, Math.min(1, ratio)));
  return (
    <div className="ins-dots" aria-hidden="true">
      {Array.from({ length: cols * rows }, (_, i) => {
        const r = Math.floor(i / cols); const c = i % cols;
        const idx = c * rows + (rows - 1 - r); // fill column by column, bottom-up
        return <i key={i} className={idx < lit ? 'is-on' : ''} style={{ '--d': `${(c * 0.04 + r * 0.02).toFixed(2)}s` }} />;
      })}
    </div>
  );
}

function smoothPath(points) {
  if (points.length < 2) return '';
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]; const [x1, y1] = points[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return d;
}

function AreaChart({ data, color = '#5ee2b5' }) {
  const W = 300, H = 120, max = Math.max(1, ...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - 12 - (v / max) * (H - 30)]);
  const line = smoothPath(pts);
  return (
    <svg className="ins-viz" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="insArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".55" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#insArea)" className="ins-area-fill" />
      <path d={line} fill="none" stroke={color} strokeWidth="2" className="ins-draw" pathLength="1" />
    </svg>
  );
}

function DotLine({ data, color = '#7c6cff' }) {
  const W = 300, H = 120, max = Math.max(1, ...data), min = Math.min(...data);
  const pts = data.map((v, i) => [10 + (i / (data.length - 1)) * (W - 20), 20 + (1 - (v - min) / Math.max(1, max - min)) * (H - 50)]);
  return (
    <svg className="ins-viz" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3 4" opacity=".8" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill={i === pts.length - 1 ? '#fff' : color} className="ins-pop" style={{ '--d': `${i * 0.05}s` }} />)}
    </svg>
  );
}

function Donut({ segments, total, label }) {
  const R = 70, C = 2 * Math.PI * R, gap = segments.length > 1 ? 6 : 0;
  let acc = 0;
  return (
    <div className="ins-donut">
      <svg viewBox="0 0 180 180" aria-hidden="true">
        <circle cx="90" cy="90" r={R} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="26" />
        {segments.map((s, i) => {
          const len = Math.max(0, (s.value / (total || 1)) * C - gap);
          const el = (
            <circle key={s.name} cx="90" cy="90" r={R} fill="none" stroke={s.color} strokeWidth="26"
              strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} transform="rotate(-90 90 90)"
              className="ins-donut-seg" style={{ '--d': `${i * 0.12}s`, '--len': len, '--c': C }} />
          );
          acc += len + gap;
          return el;
        })}
      </svg>
      <div className="ins-donut-center">
        <b><Count value={total} format={(n) => lkr(n).replace('LKR ', '')} /></b>
        <span>{label}</span>
      </div>
    </div>
  );
}

/** Flowing funnel (User Acquisition style). */
function Funnel({ steps }) {
  const W = 1000, H = 260, cy = H / 2, n = steps.length;
  const max = Math.max(1, steps[0].value);
  const xs = steps.map((_, i) => (i / (n - 1)) * (W - 80) + 20);
  const half = steps.map((s) => Math.max(10, Math.sqrt(s.value / max) * (H / 2 - 14)));
  let top = `M0,${cy - half[0] * 1.08}`;
  let bot = '';
  const pt = xs.map((x, i) => [x, half[i]]);
  pt.forEach(([x, hh], i) => {
    if (i === 0) { top += ` L${x},${cy - hh}`; return; }
    const [px, ph] = pt[i - 1]; const mx = (px + x) / 2;
    top += ` C${mx},${cy - ph} ${mx},${cy - hh} ${x},${cy - hh}`;
  });
  top += ` L${W},${cy - half[n - 1] * 0.6} L${W},${cy + half[n - 1] * 0.6}`;
  for (let i = n - 1; i >= 0; i--) {
    const [x, hh] = pt[i];
    if (i === n - 1) { bot += ` L${x},${cy + hh}`; continue; }
    const [nx, nh] = pt[i + 1]; const mx = (nx + x) / 2;
    bot += ` C${mx},${cy + nh} ${mx},${cy + hh} ${x},${cy + hh}`;
  }
  bot += ` L0,${cy + half[0] * 1.08} Z`;
  return (
    <div className="ins-funnel">
      <div className="ins-funnel-heads" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {steps.map((s, i) => (
          <div key={s.label}>
            <span>{i + 1}. {s.label}</span>
            <b><Count value={s.value} /></b>
            <em>{i === 0 ? '100%' : `${pct(s.value, steps[i - 1].value).toFixed(1)}%`}</em>
          </div>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="insFunnel" x1="0" x2="1">
            <stop offset="0%" stopColor="#5b4bff" />
            <stop offset="55%" stopColor="#5aa9ff" />
            <stop offset="100%" stopColor="#5ee2b5" stopOpacity=".7" />
          </linearGradient>
        </defs>
        <path d={top + bot} fill="url(#insFunnel)" className="ins-funnel-shape" />
        {xs.map((x) => <line key={x} x1={x} x2={x} y1="0" y2={H} stroke="rgba(255,255,255,.35)" strokeDasharray="3 5" />)}
      </svg>
    </div>
  );
}

/* ── main ─────────────────────────────────────────────── */
export default function AdminInsights({ userStats, onOpenOrder }) {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [range, setRange] = useState(30);

  const load = async () => {
    setError('');
    try { const r = await ordersAPI.adminList({}); setOrders(r.data.orders || []); }
    catch { setError('Could not load orders.'); setOrders([]); }
  };
  useEffect(() => { load(); }, []);

  const m = useMemo(() => {
    const list = orders || [];
    const now = Date.now();
    const inRange = list.filter((o) => now - new Date(o.createdAt) <= range * DAY);
    const prevRange = list.filter((o) => { const a = now - new Date(o.createdAt); return a > range * DAY && a <= 2 * range * DAY; });
    const st = (o) => o.displayStatus || o.status;
    const active = list.filter((o) => st(o) === 'active');
    const trials = list.filter((o) => st(o) === 'trial');
    const requested = list.filter((o) => st(o) === 'trial-requested');
    const expired = list.filter((o) => st(o) === 'trial-expired');
    const cancelled = list.filter((o) => st(o) === 'cancelled');
    const started = list.filter((o) => o.trial?.startedAt);
    const mrr = active.reduce((s, o) => s + monthly(o), 0);
    const pipeline = [...trials, ...requested].reduce((s, o) => s + monthly(o), 0);

    // orders per day for the range (area chart) and per week for 8 weeks (dot line)
    const days = Math.min(range, 30);
    const perDay = Array.from({ length: days }, (_, i) => list.filter((o) => {
      const a = Math.floor((now - new Date(o.createdAt)) / DAY); return a === days - 1 - i;
    }).length);
    // running total reads as a smooth growth curve instead of sparse spikes
    const cumulative = perDay.reduce((acc, v) => { acc.push((acc[acc.length - 1] || 0) + v); return acc; }, []);
    const perWeek = Array.from({ length: 10 }, (_, i) => list.filter((o) => {
      const a = Math.floor((now - new Date(o.createdAt)) / (7 * DAY)); return a === 9 - i;
    }).length);

    // value by product (active + trial + requested)
    const byProduct = {};
    list.filter((o) => st(o) !== 'cancelled').forEach((o) => {
      const k = o.product?.name || 'Other';
      byProduct[k] = byProduct[k] || { name: k, value: 0, count: 0 };
      byProduct[k].value += monthly(o); byProduct[k].count += 1;
    });
    const products = Object.values(byProduct).sort((a, b) => b.value - a.value).map((p, i) => ({ ...p, color: colorFor(p.name, i) }));
    const productTotal = products.reduce((s, p) => s + p.value, 0);

    const activity = list.flatMap((o) => (o.history || []).map((h) => ({ o, h })))
      .sort((a, b) => new Date(b.h.at) - new Date(a.h.at)).slice(0, 6);

    const risk = [...trials, ...expired]
      .map((o) => {
        const end = new Date(o.trial?.endsAt).getTime(); const startT = new Date(o.trial?.startedAt).getTime();
        const daysLeft = Math.ceil((end - now) / DAY);
        const used = Math.min(100, Math.max(0, pct(now - startT, end - startT)));
        return { o, daysLeft, used };
      })
      .sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 6);

    const statusMix = [
      { label: 'Free trials', n: trials.length, color: '#6c63ff' },
      { label: 'Paid', n: active.length, color: '#3fbf95' },
      { label: 'Requests', n: requested.length, color: '#5aa9ff' },
      { label: 'Expired / cancelled', n: expired.length + cancelled.length, color: '#7b5cf0' },
    ].filter((s) => s.n > 0).sort((a, b) => b.n - a.n);

    return {
      list, inRange, prevRange, active, trials, requested, expired, started, mrr, pipeline, perDay: cumulative, perWeek,
      products, productTotal, activity, risk, statusMix,
      conversion: pct(active.length, started.length),
    };
  }, [orders, range]);

  if (!orders) return <div className="ins-loading"><span /> Loading insights…</div>;

  const totalUsers = userStats?.totalUsers || 0;
  const activeUsers = userStats?.activeUsers || 0;
  const growth = m.prevRange.length ? pct(m.inRange.length - m.prevRange.length, m.prevRange.length) : null;
  const statusTotal = m.statusMix.reduce((s, x) => s + x.n, 0) || 1;
  const maxProductCount = Math.max(1, ...m.products.map((p) => p.count));

  return (
    <div className="ins">
      {error && <p className="ins-error">{error}</p>}

      {/* KPI row */}
      <section className="ins-kpis">
        <article className="ins-card ins-kpi">
          <header><h3>Monthly Recurring Revenue</h3><span className="ins-live"><i />Live</span></header>
          <b className="ins-big"><Count value={m.mrr} format={lkr} /></b>
          <p className="ins-delta"><FiArrowUpRight /> {m.active.length} paid subscription{m.active.length === 1 ? '' : 's'}</p>
          <ParticleWave />
        </article>
        <article className="ins-card ins-kpi">
          <header><h3>Active Accounts</h3></header>
          <b className="ins-big"><Count value={activeUsers} /></b>
          <p className="ins-delta"><FiArrowUpRight /> {pct(activeUsers, totalUsers).toFixed(0)}% <span>of {totalUsers} accounts</span></p>
          <DotMatrix ratio={totalUsers ? activeUsers / totalUsers : 0} />
        </article>
        <article className="ins-card ins-kpi">
          <header><h3>Trial Pipeline</h3></header>
          <b className="ins-big"><Count value={m.pipeline} format={lkr} /></b>
          <p className="ins-delta">
            {growth === null ? <><FiArrowUpRight /> {m.inRange.length} orders <span>last {range} days</span></>
              : <><FiArrowUpRight className={growth < 0 ? 'is-down' : ''} /> {growth.toFixed(1)}% <span>orders vs previous {range} days</span></>}
          </p>
          <AreaChart data={m.perDay.length > 1 ? m.perDay : [0, 0]} />
        </article>
        <article className="ins-card ins-kpi">
          <header><h3>Trial → Paid</h3></header>
          <b className="ins-big"><Count value={m.conversion} format={(n) => `${n.toFixed(1)}%`} /></b>
          <p className="ins-delta"><FiArrowUpRight /> {m.active.length} of {m.started.length} <span>started trials</span></p>
          <DotLine data={m.perWeek} />
        </article>
      </section>

      {/* donut + funnel */}
      <section className="ins-row ins-row--2">
        <article className="ins-card">
          <header className="ins-head">
            <h3>Revenue by System</h3>
            <select className="ins-select" value={range} onChange={(e) => setRange(Number(e.target.value))} aria-label="Range">
              <option value={7}>Last 7 days</option><option value={30}>This month</option><option value={90}>Last 90 days</option>
            </select>
          </header>
          {m.products.length ? (
            <div className="ins-donut-wrap">
              <Donut segments={m.products} total={m.productTotal} label="Monthly value (LKR)" />
              <ul className="ins-legend">
                {m.products.map((p) => (
                  <li key={p.name}>
                    <i style={{ background: p.color }} />
                    <div><b>{p.name}</b><span>{lkr(p.value)}</span></div>
                    <em>{pct(p.value, m.productTotal).toFixed(1)}%</em>
                  </li>
                ))}
              </ul>
            </div>
          ) : <p className="ins-empty">No orders yet — they appear here as customers start trials.</p>}
        </article>

        <article className="ins-card">
          <header className="ins-head"><h3>Customer Journey</h3></header>
          <Funnel steps={[
            { label: 'Accounts', value: totalUsers },
            { label: 'Trial requests', value: m.list.length },
            { label: 'Trials started', value: m.started.length },
            { label: 'Paying', value: m.active.length },
          ]} />
          <div className="ins-overall">
            <span>Overall conversion (accounts → paying)</span>
            <b>{pct(m.active.length, totalUsers).toFixed(1)}%</b>
          </div>
        </article>
      </section>

      {/* channels + bubbles + activity */}
      <section className="ins-row ins-row--3">
        <article className="ins-card">
          <header className="ins-head"><h3>Orders by System</h3><small>Orders</small></header>
          <ul className="ins-bars">
            {m.products.length ? m.products.map((p, i) => (
              <li key={p.name}>
                <span>{p.name}</span>
                <div><i style={{ width: `${pct(p.count, maxProductCount)}%`, '--d': `${i * 0.08}s` }} /></div>
                <b>{p.count}</b>
              </li>
            )) : <li className="ins-empty">No orders yet.</li>}
          </ul>
        </article>

        <article className="ins-card">
          <header className="ins-head"><h3>Status Breakdown</h3></header>
          <div className="ins-bubbles">
            {m.statusMix.length ? m.statusMix.map((s, i) => {
              const share = s.n / statusTotal;
              const size = 70 + Math.sqrt(share) * 120;
              const pos = [{ l: '4%', t: '10%' }, { l: '52%', t: '0%' }, { l: '40%', t: '52%' }, { l: '70%', t: '50%' }][i];
              return (
                <div key={s.label} className="ins-bubble" style={{ width: size, height: size, left: pos.l, top: pos.t, background: s.color, '--d': `${i * 0.12}s` }}>
                  <b>{Math.round(share * 100)}%</b><span>{s.label}</span>
                </div>
              );
            }) : <p className="ins-empty">No orders yet.</p>}
          </div>
        </article>

        <article className="ins-card">
          <header className="ins-head">
            <h3>Recent Activity</h3>
            <button className="ins-ghost" onClick={load} aria-label="Refresh"><FiRefreshCw /> Refresh</button>
          </header>
          <ul className="ins-activity">
            {m.activity.length ? m.activity.map(({ o, h }, i) => (
              <li key={`${o._id}-${i}`} onClick={() => onOpenOrder(o.orderNo)}>
                <p><b>{who(o)}</b> {(h.note || h.status || '').replace(/^./, (c) => c.toLowerCase())} · {o.product?.name}</p>
                <time>{ago(h.at)}</time>
              </li>
            )) : <li className="ins-empty">Nothing yet.</li>}
          </ul>
        </article>
      </section>

      {/* risk table */}
      <section className="ins-card">
        <header className="ins-head"><h3>Trials at Risk</h3><small>Trials ending soonest — follow up before they lapse</small></header>
        {m.risk.length ? (
          <div className="ins-table-wrap">
            <table className="ins-table">
              <thead><tr><th>Account</th><th>Days left</th><th>System</th><th>Last update</th><th>Trial used</th><th>Value</th></tr></thead>
              <tbody>
                {m.risk.map(({ o, daysLeft, used }) => (
                  <tr key={o._id} onClick={() => onOpenOrder(o.orderNo)}>
                    <td><b>{who(o)}</b><small>{o.orderNo}</small></td>
                    <td><span className={`ins-pill ${daysLeft <= 0 ? 'is-bad' : daysLeft <= 3 ? 'is-warn' : 'is-ok'}`}>{daysLeft <= 0 ? 'Expired' : `${daysLeft}d`}</span></td>
                    <td>{o.product?.name} <small>{o.plan?.name}</small></td>
                    <td>{ago(o.updatedAt || o.createdAt)}</td>
                    <td><div className="ins-usage"><i style={{ width: `${used}%` }} /></div><small>{Math.round(used)}%</small></td>
                    <td>{lkr(monthly(o))}/mo</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="ins-empty">No active trials right now.</p>}
      </section>
    </div>
  );
}
