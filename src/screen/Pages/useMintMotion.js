import { useEffect } from 'react';

// Native scroll stays in charge. Only decorative, non-interactive layers move.
export default function useMintMotion(rootRef, enabled) {
  useEffect(() => {
    const root = rootRef.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!root) return;
    let frame = 0;
    const sections = [...root.querySelectorAll('[data-depth]')];
    const update = () => {
      frame = 0;
      const active = enabled && !preference.matches;
      root.dataset.motion = active ? 'on' : 'off';
      const hero = root.querySelector('[data-brand-scene]');
      if (hero) {
        const rect = hero.getBoundingClientRect();
        const travel = Math.max(-1, Math.min(1, (window.innerHeight * .38 - rect.top) / window.innerHeight));
        hero.style.setProperty('--brand-travel', active ? travel : 0);
      }
      sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const amount = active ? Math.max(0, Math.min(1, (rect.top - window.innerHeight * .55) / (window.innerHeight * .55))) : 0;
        section.style.setProperty('--depth', amount.toFixed(3));
      });
      const height = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty('--reading-progress', height > 0 ? Math.min(1, window.scrollY / height) : 0);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    preference.addEventListener('change', schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      preference.removeEventListener('change', schedule);
    };
  }, [rootRef, enabled]);
}
