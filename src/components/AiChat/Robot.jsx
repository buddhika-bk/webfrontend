// WebPoint AI mascot — a small robot drawn in SVG so it stays sharp and animates with CSS.
// `head` shows only the head (for small avatars in the chat).
import { useId } from 'react';

export default function Robot({ head = false, className = '' }) {
  const id = useId().replace(/:/g, '');
  const g = (n) => `${n}-${id}`;
  return (
    <svg
      className={`aic-robot${head ? ' aic-robot--head' : ''} ${className}`}
      viewBox={head ? '10 14 100 80' : '0 0 120 150'}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={g('skin')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fd8ff" />
          <stop offset="0.45" stopColor="#3b9cff" />
          <stop offset="1" stopColor="#5b5bf0" />
        </linearGradient>
        <linearGradient id={g('body')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6cc4ff" />
          <stop offset="1" stopColor="#3b5bdb" />
        </linearGradient>
        <linearGradient id={g('visor')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14214a" />
          <stop offset="1" stopColor="#050a18" />
        </linearGradient>
        <radialGradient id={g('glow')}>
          <stop offset="0" stopColor="#ffb36b" />
          <stop offset="1" stopColor="#ff7a1a" />
        </radialGradient>
      </defs>

      {!head && <ellipse className="aic-r-shadow" cx="60" cy="144" rx="26" ry="4.5" />}

      <g className="aic-r-float">
        {!head && (
          <>
            {/* body */}
            <path className="aic-r-body" d="M36 92 h48 a6 6 0 0 1 6 6 v12 a30 26 0 0 1 -60 0 v-12 a6 6 0 0 1 6 -6z" fill={`url(#${g('body')})`} />
            <ellipse cx="60" cy="108" rx="9" ry="6" fill="#0b1430" opacity="0.85" />
            <circle className="aic-r-heart" cx="60" cy="108" r="3.2" fill={`url(#${g('glow')})`} />
            {/* right arm (rests) */}
            <path className="aic-r-arm aic-r-arm--rest" d="M88 100 q12 6 8 24 q-2 6 -7 3 q2 -12 -5 -18z" fill={`url(#${g('body')})`} />
            {/* left arm (waves) */}
            <g className="aic-r-wave">
              <path d="M32 100 q-16 -2 -24 -16 q-3 -6 3 -7 q12 10 26 10z" fill={`url(#${g('body')})`} />
            </g>
          </>
        )}

        <g className="aic-r-head">
          {/* antenna */}
          <line x1="60" y1="24" x2="60" y2="10" stroke="#8fd8ff" strokeWidth="2.6" strokeLinecap="round" />
          <circle className="aic-r-antenna" cx="60" cy="8.5" r="4.6" fill={`url(#${g('glow')})`} />
          <rect x="50" y="20" width="20" height="7" rx="3" fill="#4a8cff" />
          {/* head */}
          <rect x="16" y="24" width="88" height="68" rx="32" fill={`url(#${g('skin')})`} />
          <ellipse cx="38" cy="36" rx="12" ry="5" fill="#fff" opacity="0.45" transform="rotate(-20 38 36)" />
          <circle cx="88" cy="38" r="2.6" fill="#fff" opacity="0.55" />
          {/* visor */}
          <rect x="26" y="42" width="68" height="32" rx="16" fill={`url(#${g('visor')})`} />
          <rect className="aic-r-scan" x="26" y="42" width="68" height="32" rx="16" fill="none" stroke="#7cb2ff" strokeOpacity="0.35" />
          {/* eyes (follow the cursor via --ex / --ey) */}
          <g className="aic-r-eyes">
            <g className="aic-r-eye">
              <circle cx="46" cy="58" r="8" fill="none" stroke="#e8f3ff" strokeWidth="2.2" />
              <circle cx="46" cy="58" r="4.6" fill="#e8f3ff" />
              <circle cx="47.6" cy="56.4" r="1.6" fill="#0b1430" />
            </g>
            <g className="aic-r-eye">
              <circle cx="74" cy="58" r="8" fill="none" stroke="#e8f3ff" strokeWidth="2.2" />
              <circle cx="74" cy="58" r="4.6" fill="#e8f3ff" />
              <circle cx="75.6" cy="56.4" r="1.6" fill="#0b1430" />
            </g>
          </g>
          {/* smile */}
          <path className="aic-r-mouth" d="M52 80 q8 7 16 0 q-8 3 -16 0z" fill="#0b1430" />
          <path d="M55 81 q5 2.6 10 0" stroke="#ff9d57" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
