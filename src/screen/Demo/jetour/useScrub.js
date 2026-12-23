import { useEffect, useRef } from 'react';

/* Runs `fn(progress 0-1, element)` as a tall section scrolls through its pinned screen. */
export default function useScrub(fn) {
  const ref = useRef(null); const cb = useRef(fn);
  useEffect(() => { cb.current = fn; });
  useEffect(() => {
    const el = ref.current; let raf = 0;
    const read = () => {
      raf = 0; const r = el.getBoundingClientRect(); const room = r.height - window.innerHeight;
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      cb.current(room > 0 ? Math.min(1, Math.max(0, -r.top / room)) : 0, el);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    const r = el.getBoundingClientRect(); cb.current(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))), el);
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return ref;
}
