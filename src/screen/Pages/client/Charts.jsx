import React, { useMemo, useState } from 'react';

/* Small, dependency-free interactive SVG charts for the client dashboards. */

const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const arcPath = (cx, cy, r, r0, a0, a1) => {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = polar(cx, cy, r, a0); const [x1, y1] = polar(cx, cy, r, a1);
  const [x2, y2] = polar(cx, cy, r0, a1); const [x3, y3] = polar(cx, cy, r0, a0);
  return `M${x0} ${y0}A${r} ${r} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${large} 0 ${x3} ${y3}Z`;
};

/** Donut / pie. data: [{ key, label, value, color }] */
export function Donut({ data, size = 200, thickness = 30, centerLabel, centerValue, format = (v) => v, onSelect, selected }) {
  const [hover, setHover] = useState(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const cx = size / 2; const r = size / 2 - 4; const r0 = r - thickness;
  let a = -Math.PI / 2;
  const segs = data.filter((d) => d.value > 0).map((d) => {
    const sweep = total ? (d.value / total) * Math.PI * 2 : 0;
    const seg = { ...d, a0: a, a1: a + Math.max(sweep - 0.015, 0.001) };
    a += sweep; return seg;
  });
  const active = data.find((d) => d.key === (hover || selected));
  return (
    <div className="ch-donut">
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={centerLabel}>
        <circle cx={cx} cy={cx} r={(r + r0) / 2} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth={thickness} />
        {segs.length === 1 ? (
          <circle cx={cx} cy={cx} r={(r + r0) / 2} fill="none" stroke={segs[0].color} strokeWidth={thickness}
            onMouseEnter={() => setHover(segs[0].key)} onMouseLeave={() => setHover(null)} onClick={() => onSelect?.(segs[0].key)} style={{ cursor: onSelect ? 'pointer' : 'default' }} />
        ) : segs.map((s) => {
          const on = (hover || selected) === s.key;
          const mid = (s.a0 + s.a1) / 2; const push = on ? 5 : 0;
          return (
            <path key={s.key} d={arcPath(cx, cx, r, r0, s.a0, s.a1)} fill={s.color}
              transform={`translate(${Math.cos(mid) * push} ${Math.sin(mid) * push})`}
              opacity={(hover || selected) && !on ? 0.35 : 1}
              style={{ transition: 'transform .25s, opacity .25s', cursor: onSelect ? 'pointer' : 'default' }}
              onMouseEnter={() => setHover(s.key)} onMouseLeave={() => setHover(null)} onClick={() => onSelect?.(s.key)}>
              <title>{`${s.label}: ${format(s.value)}`}</title>
            </path>
          );
        })}
        <text x={cx} y={cx - 4} textAnchor="middle" className="ch-donut-val">{active ? format(active.value) : centerValue ?? format(total)}</text>
        <text x={cx} y={cx + 16} textAnchor="middle" className="ch-donut-lbl">{active ? active.label : centerLabel}</text>
      </svg>
      <ul className="ch-legend">
        {data.map((d) => (
          <li key={d.key}>
            <button type="button" className={`${(hover || selected) === d.key ? 'is-on' : ''} ${d.value ? '' : 'is-zero'}`}
              onMouseEnter={() => setHover(d.key)} onMouseLeave={() => setHover(null)} onClick={() => onSelect?.(d.key)}>
              <i style={{ background: d.color }} /><span>{d.label}</span><b>{format(d.value)}</b>
              {total > 0 && <em>{Math.round((d.value / total) * 100)}%</em>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal bars (0–100). data: [{ key, label, value, color, sub }] */
export function ProgressBars({ data, onSelect, empty = 'Nothing to show yet.' }) {
  const [hover, setHover] = useState(null);
  if (!data.length) return <p className="ch-empty">{empty}</p>;
  return (
    <ul className="ch-bars">
      {data.map((d, i) => (
        <li key={d.key} style={{ '--c': d.color, '--d': `${i * 70}ms` }}
          className={hover && hover !== d.key ? 'is-dim' : ''}
          onMouseEnter={() => setHover(d.key)} onMouseLeave={() => setHover(null)}>
          <button type="button" onClick={() => onSelect?.(d.key)} disabled={!onSelect}>
            <span className="ch-bar-top"><b>{d.label}</b><em>{d.value}%</em></span>
            <span className="ch-bar-track"><span className="ch-bar-fill" style={{ width: `${Math.max(d.value, 1.5)}%` }} /></span>
            {d.sub && <span className="ch-bar-sub">{d.sub}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Line / area chart. labels: [..]; series: [{ key, label, color, values: [..] }] */
export function LineChart({ labels, series, height = 220, format = (v) => v, emptyText }) {
  const [hi, setHi] = useState(null);
  const [hidden, setHidden] = useState([]);
  const W = 640; const H = height; const P = { l: 46, r: 14, t: 14, b: 28 };
  const shown = series.filter((s) => !hidden.includes(s.key));
  const max = useMemo(() => {
    const m = Math.max(0, ...shown.flatMap((s) => s.values));
    if (!m) return 1;
    const mag = 10 ** Math.floor(Math.log10(m)); return Math.ceil(m / mag) * mag;
  }, [shown]);
  const x = (i) => P.l + (labels.length < 2 ? 0 : (i / (labels.length - 1)) * (W - P.l - P.r));
  const y = (v) => H - P.b - (v / max) * (H - P.t - P.b);
  const path = (vals) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('');
  const area = (vals) => `${path(vals)}L${x(vals.length - 1)} ${H - P.b}L${x(0)} ${H - P.b}Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const allZero = series.every((s) => s.values.every((v) => !v));
  const short = (v) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${Math.round(v / 1e3)}K` : v);

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - P.l) / (W - P.l - P.r)) * (labels.length - 1));
    setHi(Math.min(labels.length - 1, Math.max(0, i)));
  };

  return (
    <div className="ch-line">
      <div className="ch-line-legend">
        {series.map((s) => (
          <button key={s.key} type="button" className={hidden.includes(s.key) ? 'is-off' : ''}
            onClick={() => setHidden((h) => (h.includes(s.key) ? h.filter((k) => k !== s.key) : [...h, s.key]))}>
            <i style={{ background: s.color }} />{s.label}
          </button>
        ))}
      </div>
      <div className="ch-line-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onMouseMove={onMove} onMouseLeave={() => setHi(null)} role="img" aria-label="Line chart">
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`chg-${s.key}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={s.color} stopOpacity=".35" /><stop offset="1" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="ch-grid" />
              <text x={P.l - 8} y={y(t) + 4} textAnchor="end" className="ch-axis">{short(t)}</text>
            </g>
          ))}
          {labels.map((l, i) => <text key={l + i} x={x(i)} y={H - 8} textAnchor="middle" className="ch-axis">{l}</text>)}
          {shown.map((s) => (
            <g key={s.key}>
              <path d={area(s.values)} fill={`url(#chg-${s.key})`} />
              <path d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="ch-stroke" vectorEffect="non-scaling-stroke" />
            </g>
          ))}
          {hi !== null && (
            <g>
              <line x1={x(hi)} x2={x(hi)} y1={P.t} y2={H - P.b} className="ch-cross" />
              {shown.map((s) => <circle key={s.key} cx={x(hi)} cy={y(s.values[hi])} r="5" fill="#0b1230" stroke={s.color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />)}
            </g>
          )}
        </svg>
        {hi !== null && (
          <div className="ch-tip" style={{ left: `${(x(hi) / W) * 100}%` }}>
            <b>{labels[hi]}</b>
            {shown.map((s) => <span key={s.key}><i style={{ background: s.color }} />{s.label}<em>{format(s.values[hi])}</em></span>)}
          </div>
        )}
        {allZero && emptyText && <div className="ch-line-empty">{emptyText}</div>}
      </div>
    </div>
  );
}

/** Ring showing a single percentage */
export function Ring({ value, size = 96, stroke = 10, color = '#30d158', label }) {
  const r = (size - stroke) / 2; const C = 2 * Math.PI * r;
  return (
    <div className="ch-ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${(Math.min(100, value) / 100) * C} ${C}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} className="ch-ring-fg" />
      </svg>
      <span><b>{value}%</b>{label && <small>{label}</small>}</span>
    </div>
  );
}
