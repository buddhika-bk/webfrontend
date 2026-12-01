import React from 'react';
import { useGlassMotion, useTilt } from './motion';
import Scene3D from './Scene3D';
import '../../styles/glass.css';

/** Fixed aurora / grid / noise backdrop + scroll progress bar. Mount once per page. */
export function GlassBackdrop() {
  useGlassMotion();
  return (
    <>
      <div className="wp-progress" aria-hidden="true" />
      <div className="wp-backdrop" aria-hidden="true">
        <div className="wp-aurora wp-aurora--blue" />
        <div className="wp-aurora wp-aurora--orange" />
        <div className="wp-aurora wp-aurora--sky" />
        <Scene3D />
        <div className="wp-grid" />
        <div className="wp-noise" />
      </div>
    </>
  );
}

/** Glass card with pointer tilt and a spotlight that follows the cursor. */
export function TiltCard({ as: Tag = 'div', className = '', max = 8, style, children, ...rest }) {
  const tilt = useTilt(max);
  return (
    <Tag
      ref={tilt.ref}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      className={`wp-glass wp-tilt ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Section heading: eyebrow, title, optional lead. */
export function SectionHead({ eyebrow, title, lead, align = 'left', aside }) {
  const cls = align === 'center' ? 'wp-head wp-head--center' : aside ? 'wp-head wp-head--split' : 'wp-head';
  return (
    <div className={cls}>
      <div style={{ display: 'grid', gap: 18, justifyItems: align === 'center' ? 'center' : 'start' }}>
        {eyebrow && (
          <span className="wp-eyebrow" data-reveal>
            <i />
            {eyebrow}
          </span>
        )}
        <h2 className="wp-h2" data-reveal style={{ '--delay': '0.08s' }}>
          {title}
        </h2>
        {lead && !aside && (
          <p className="wp-lead" data-reveal style={{ '--delay': '0.16s' }}>
            {lead}
          </p>
        )}
      </div>
      {aside && (
        <p className="wp-lead" data-reveal style={{ '--delay': '0.16s' }}>
          {aside}
        </p>
      )}
    </div>
  );
}

/** Decorative glass orbs that drift with the pointer. */
export function GlassOrbs({ items }) {
  return items.map((o, i) => (
    <span
      key={i}
      aria-hidden="true"
      className={`wp-orb ${o.orange ? 'wp-orb--orange' : ''}`}
      style={{
        width: o.size,
        height: o.size,
        left: o.left,
        right: o.right,
        top: o.top,
        bottom: o.bottom,
        '--d': `${o.depth ?? 24}px`,
        animationDelay: `${i * -2.3}s`,
      }}
    />
  ));
}
