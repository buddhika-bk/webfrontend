import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IoCheckmark, IoEyeOutline, IoEyeOffOutline, IoFlashOutline, IoLockClosedOutline, IoStar,
  IoCartOutline, IoRestaurantOutline, IoCutOutline, IoSchoolOutline, IoBusinessOutline, IoTrendingUp,
} from 'react-icons/io5';
import { GlassBackdrop } from '../../../components/glass/Glass';
import Header from '../../../components/Header';
import './AuthGlass.css';

const SYSTEMS = [
  { name: 'Mint POS', icon: <IoCartOutline />, tile: '#30d158' },
  { name: 'RestoMaster', icon: <IoRestaurantOutline />, tile: '#ff9f0a' },
  { name: 'SalonFlow', icon: <IoCutOutline />, tile: '#ff375f' },
  { name: 'Webpoint One', icon: <IoBusinessOutline />, tile: '#5e5ce6' },
  { name: 'Webpoint LMS', icon: <IoSchoolOutline />, tile: '#0a84ff' },
];

/** Left panel: brand message + a live-looking mini dashboard preview. */
function BrandPanel({ eyebrow, title, text, points = [] }) {
  return (
    <aside className="wpa-brand">
      <span className="wpa-eyebrow"><i /> {eyebrow}</span>
      <h2>{title}</h2>
      <p className="wpa-lead">{text}</p>

      <ul className="wpa-points">
        {points.map((p) => (
          <li key={p}><span><IoCheckmark /></span>{p}</li>
        ))}
      </ul>

      <div className="wpa-preview" aria-hidden="true">
        <div className="wpa-mini wpa-mini--kpi">
          <span className="wpa-mini-label">Monthly revenue</span>
          <b>LKR 248,900</b>
          <em><IoTrendingUp /> 18.4% this month</em>
          <svg viewBox="0 0 200 48" preserveAspectRatio="none">
            <defs>
              <linearGradient id="wpaArea" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#5aa9ff" stopOpacity=".55" />
                <stop offset="1" stopColor="#5aa9ff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path className="wpa-spark-area" d="M0 40 C20 36 30 30 45 32 S70 18 90 22 S120 10 140 14 S175 4 200 6 L200 48 L0 48Z" fill="url(#wpaArea)" />
            <path className="wpa-spark" d="M0 40 C20 36 30 30 45 32 S70 18 90 22 S120 10 140 14 S175 4 200 6" />
          </svg>
        </div>
        <div className="wpa-mini wpa-mini--trial">
          <div className="wpa-mini-row">
            <span className="wpa-tile" style={{ '--tile': '#ff9f0a' }}><IoRestaurantOutline /></span>
            <div><b>RestoMaster</b><span>Free trial · 9 days left</span></div>
          </div>
          <div className="wpa-track"><i /></div>
        </div>
        <div className="wpa-systems">
          {SYSTEMS.map((s) => (
            <span key={s.name} className="wpa-tile" style={{ '--tile': s.tile }} title={s.name}>{s.icon}</span>
          ))}
          <small>5 systems · 14-day free trial</small>
        </div>
      </div>

      <div className="wpa-trust">
        <span><IoFlashOutline /> 24/7 support</span>
        <span><IoLockClosedOutline /> Secure sign-in</span>
        <span><IoStar /> Trusted in Sri Lanka</span>
      </div>
    </aside>
  );
}

export default function AuthShell({ brand, badge, title, subtitle, wide = false, children }) {
  return (
    <div className="wp wpa">
      <GlassBackdrop />
      <Header />
      <main className="wpa-main">
        <div className={`wpa-split ${wide ? 'is-wide' : ''}`}>
          <BrandPanel {...brand} />
          <section className="wpa-card">
            {title && (
              <header className="wpa-card-head">
                {badge && <span className="wpa-badge">{badge}</span>}
                <h1>{title}</h1>
                {subtitle && <p>{subtitle}</p>}
              </header>
            )}
            {children}
          </section>
        </div>
      </main>
    </div>
  );
}

export function Field({ label, icon, aside, children, className = '' }) {
  return (
    <label className={`wpa-field ${className}`}>
      <span className="wpa-label-row"><span>{label}</span>{aside}</span>
      <div className="wpa-input">
        {icon && <i className="wpa-input-icon">{icon}</i>}
        {children}
      </div>
    </label>
  );
}

export function PasswordField({ label, value, onChange, name, placeholder, aside, autoComplete, meter = false }) {
  const [show, setShow] = useState(false);
  const score = [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(value || '')).length;
  const labels = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'];
  return (
    <div className="wpa-pw">
      <Field label={label} icon={<IoLockClosedOutline />} aside={aside}>
        <input
          type={show ? 'text' : 'password'} name={name} value={value} onChange={onChange}
          required placeholder={placeholder} autoComplete={autoComplete} minLength={6}
        />
        <button type="button" className="wpa-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <IoEyeOffOutline /> : <IoEyeOutline />}
        </button>
      </Field>
      {meter && value && (
        <div className={`wpa-meter s${score}`}>
          <div>{[0, 1, 2, 3].map((i) => <i key={i} className={i < score ? 'on' : ''} />)}</div>
          <span>{value.length < 6 ? labels[0] : labels[score]}</span>
        </div>
      )}
    </div>
  );
}

export function SubmitButton({ loading, children }) {
  return (
    <button type="submit" className="wpa-submit" disabled={loading}>
      {loading ? <span className="wpa-spinner" /> : children}
    </button>
  );
}

export function AuthAlert({ type = 'error', children }) {
  if (!children) return null;
  return <div className={`wpa-alert wpa-alert--${type}`} role="alert">{children}</div>;
}

export function AuthSwitch({ text, to, link }) {
  return <p className="wpa-switch">{text} <Link to={to}>{link}</Link></p>;
}
