import { useEffect, useRef } from 'react';

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Writes pointer position (--mx / --my, range -1…1) and scroll progress
 * (--wp-scroll, 0…1) to <html> on animation frames. CSS reads these to drive
 * parallax, so no React re-render happens on every mouse move.
 */
export function useGlassMotion() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    const smooth = !reducedMotion();

    const onPointer = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const tick = () => {
      // ease toward the target for a soft, weighty feel
      cx += (tx - cx) * (smooth ? 0.12 : 1);
      cy += (ty - cy) * (smooth ? 0.12 : 1);
      root.style.setProperty('--mx', cx.toFixed(4));
      root.style.setProperty('--my', cy.toFixed(4));
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
      }
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty('--wp-scroll', max > 0 ? (window.scrollY / max).toFixed(4) : '0');
    };

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      root.style.setProperty('--mx', '0');
      root.style.setProperty('--my', '0');
    };
  }, []);
}

/**
 * Adds `.is-in` to every [data-reveal] element once it scrolls into view.
 * Pass `deps` when the page swaps content so new nodes get observed.
 */
export function useReveal(deps = []) {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]:not(.is-in)');
    if (!('IntersectionObserver' in window) || reducedMotion()) {
      els.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    els.forEach((el) => io.observe(el));

    // Fallback for jumps (anchor links, fast scroll): reveal anything already
    // above the fold line, even if it never "crossed" the viewport.
    let frame = 0;
    const sweep = () => {
      frame = 0;
      const line = window.innerHeight * 0.94;
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
        if (el.getBoundingClientRect().top < line) {
          el.classList.add('is-in');
          io.unobserve(el);
        }
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sweep);
    };
    // capture: also catches horizontal scrolling inside rails, which doesn't bubble
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    sweep();

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll, { capture: true });
      cancelAnimationFrame(frame);
    };
  }, deps);
}

/**
 * Pointer tilt + spotlight for a card. Spread the returned props on the element
 * that also has the `wp-tilt` class.
 */
export function useTilt(max = 9) {
  const ref = useRef(null);

  const onPointerMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch' || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.classList.add('is-tilting');
    el.style.setProperty('--ry', `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--glow', '1');
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove('is-tilting');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glow', '0');
  };

  return { ref, onPointerMove, onPointerLeave };
}

/**
 * Tracks how far a tall section has been scrolled through (0…1) and writes
 * it to the element as --p. Returns the ref for the section.
 */
export function useScrollProgress(onProgress) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      el.style.setProperty('--p', p.toFixed(4));
      onProgress?.(p, el);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
    return () => {
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}
