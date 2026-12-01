import React, { useState } from 'react';
import { useScrollProgress } from './motion';
import './ScrollShowcase.css';

const clamp = (v) => Math.min(1, Math.max(0, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

/**
 * Pinned 3D product showcase. The tilted device straightens as the visitor
 * scrolls in, then the screen steps through each product while the camera
 * drifts (blurred neighbouring screens give the depth-of-field look).
 *
 * screens: [{ key, name, kind, url, image, accent, callouts: [{ icon, label, value }] }]
 */
export default function ScrollShowcase({ eyebrow = 'Product in motion', title, lead, screens }) {
  const [active, setActive] = useState(0);
  const count = screens.length;

  const ref = useScrollProgress((p, el) => {
    const t = easeOut(clamp(p / 0.22)); // tilt → flat during the first part
    const z = easeOut(clamp((p - 0.9) / 0.1)); // small push-in at the very end
    el.style.setProperty('--t', t.toFixed(4));
    el.style.setProperty('--z', z.toFixed(4));
    const idx = Math.min(count - 1, Math.floor(clamp((p - 0.12) / 0.8) * count));
    setActive(idx);
  });

  const current = screens[active];
  const prev = screens[(active + count - 1) % count];
  const next = screens[(active + 1) % count];

  const jump = (i) => {
    const el = ref.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + span * (0.12 + ((i + 0.5) / count) * 0.8), behavior: 'smooth' });
  };

  return (
    <section
      className="wps"
      ref={ref}
      aria-label="Product showcase"
      style={{ '--accent': current.accent, height: `${130 + count * 70}vh` }}
    >
      <div className="wps-stage">
        <div className="wps-copy">
          <span className="wp-eyebrow">
            <i />
            {eyebrow}
          </span>
          <h2 className="wp-h2">{title}</h2>
          {lead && <p className="wp-lead">{lead}</p>}
        </div>

        <div className="wps-scene">
          <div className="wps-ghost wps-ghost--l" aria-hidden="true">
            <img src={prev.image} alt="" loading="lazy" />
          </div>
          <div className="wps-ghost wps-ghost--r" aria-hidden="true">
            <img src={next.image} alt="" loading="lazy" />
          </div>

          <div className="wps-device">
            <div className="wps-chrome">
              <i />
              <i />
              <i />
              <span>{current.url}</span>
              <b className="wps-kind">{current.kind}</b>
            </div>
            <div className="wps-screen">
              {screens.map((s, i) => (
                <img
                  key={s.key}
                  src={s.image}
                  alt={`${s.name} dashboard`}
                  className={i === active ? 'is-active' : ''}
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
              ))}
              <div className="wps-glare" aria-hidden="true" />
            </div>

            {current.callouts.map((c, i) => {
              const Icon = c.icon;
              return (
                <div key={`${current.key}-${i}`} className={`wps-callout wps-c${i + 1} wp-glass`}>
                  <span className={`wps-ci ${i % 2 ? 'wps-ci--o' : ''}`}>
                    <Icon />
                  </span>
                  <div>
                    <small>{c.label}</small>
                    <strong>
                      {c.live && <b className="wps-live" />}
                      {c.value}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="wps-tabs" role="tablist" aria-label="Products">
          {screens.map((s, i) => (
            <button
              key={s.key}
              role="tab"
              aria-selected={i === active}
              className={i === active ? 'is-active' : ''}
              style={{ '--tab': s.accent }}
              onClick={() => jump(i)}
            >
              <span className="wps-tab-dot" />
              <span className="wps-tab-text">
                <strong>{s.name}</strong>
                <small>{s.kind}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="wps-meter" aria-hidden="true">
          <span>
            <b />
          </span>
          <small>
            0{active + 1} / 0{count}
          </small>
        </div>
      </div>
    </section>
  );
}
