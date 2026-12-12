// Live USD ⇄ LKR rate (from our backend, which caches a daily public rate) and price formatting.
import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const FALLBACK = { rate: 300, at: null, source: 'fallback' };
let cached = null;
let loading = null;

const loadRate = () => {
  if (cached) return Promise.resolve(cached);
  if (!loading) {
    loading = fetch(`${API}/fx`)
      .then((r) => r.json())
      .then((j) => { cached = j?.rate > 0 ? { rate: j.rate, at: j.at, source: j.source } : FALLBACK; return cached; })
      .catch(() => FALLBACK)
      .finally(() => { loading = null; });
  }
  return loading;
};

export function useUsdLkr() {
  const [fx, setFx] = useState(cached || FALLBACK);
  useEffect(() => {
    let on = true; let t;
    // if the rate couldn't be fetched, try again a few seconds later instead of keeping the fallback
    const get = (tries) => loadRate().then((v) => {
      if (!on) return;
      setFx(v);
      if (v.source === 'fallback' && tries > 0) t = setTimeout(() => get(tries - 1), 4000);
    });
    get(2);
    return () => { on = false; clearTimeout(t); };
  }, []);
  return fx;
}

export const fmtLkr = (n) => `LKR ${Math.round(n).toLocaleString('en-US')}`;
export const fmtUsd = (n) => `$${Number(n).toLocaleString('en-US', { maximumFractionDigits: n < 1000 ? 2 : 0 })}`;
export const fmt = (n, cur) => (cur === 'LKR' ? fmtLkr(n) : fmtUsd(n));

// main = the plan's own price (exact), alt = the other currency at today's rate (approximate)
export function dual(amount, currency = 'USD', rate = FALLBACK.rate) {
  const lkr = currency === 'LKR' ? amount : amount * rate;
  const usd = currency === 'LKR' ? amount / rate : amount;
  return {
    lkr, usd,
    main: fmt(amount, currency),
    alt: currency === 'LKR' ? `≈ ${fmtUsd(Math.round(usd))}` : `≈ ${fmtLkr(Math.round(lkr / 10) * 10)}`,
  };
}

export const rateLine = (fx) => `1 USD = LKR ${Number(fx.rate).toFixed(2)}${fx.source === 'live' && fx.at ? ` · ${new Date(fx.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ''}`;
