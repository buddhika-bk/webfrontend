// "≈ $X" beside an LKR price, at the live USD ⇄ LKR rate (see data/fx.js).
import { useUsdLkr, fmtUsd } from '../data/fx';

export default function UsdHint({ lkr, per, inline = false, className = '', style }) {
  const fx = useUsdLkr();
  if (!(lkr > 0)) return null;
  const usd = lkr / fx.rate;
  const text = `≈ ${fmtUsd(usd < 100 ? Math.round(usd * 100) / 100 : Math.round(usd))}${per ? ` / ${per}` : ''}`;
  const base = inline
    ? { fontSize: '0.92em', opacity: 0.8, marginLeft: 6, whiteSpace: 'nowrap' }
    : { display: 'block', margin: '-16px 0 18px', fontSize: 13, fontWeight: 500, letterSpacing: 0, opacity: 0.78, whiteSpace: 'nowrap' };
  return <span className={`usd-hint ${className}`} style={{ ...base, ...style }} title={`1 USD = LKR ${Number(fx.rate).toFixed(2)}`}>{text}</span>;
}
