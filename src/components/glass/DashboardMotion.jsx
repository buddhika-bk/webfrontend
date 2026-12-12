import { useEffect } from 'react';

/**
 * Motion layer for the dashboards: finds card-like surfaces inside `.dashboard-main`,
 * marks them as glass cards (cursor spotlight) and reveals them with a 3D tilt-in as
 * they scroll into view. Works across tab switches because it watches the DOM.
 */
const CARD_SELECTOR = [
  '[class*="card"]', '[class*="-stat"]', '[class*="panel"]', '.bov-hero', '.ov-hero',
  '[class*="section"]', '[class*="table-wrap"]', '[class*="-box"]', '[class*="-item"]',
  '.ord-row', '.ord-filters', '.ord-table-wrap', 'form',
].join(',');

const SKIP = /(icon|label|value|title|header|head|badge|dot|avatar|btn|grid|list|rows|meta|name|desc|text|wrap$)/;

function isCard(el) {
  if (el.closest('[data-wpd-card]') && el.closest('[data-wpd-card]') !== el) return false; // only outermost
  const cls = typeof el.className === 'string' ? el.className : '';
  const main = cls.split(/\s+/).find((c) => /card|stat|panel|hero|section|table-wrap|box|item|row|filters|form/.test(c)) || '';
  if (el.tagName !== 'FORM' && SKIP.test(main.replace(/(card|stat|panel|hero|section|item|row)$/, ''))) return false;
  if (/backdrop|overlay|modal|toast/.test(cls)) return false;
  if (el.closest('.bd-sidebar,.pd-sidebar,.adm-sidebar,.wph,header,nav,table,.ord-panel,.ord-panel-backdrop,[class*="overlay"],[class*="modal"]')) return false;
  const pos = getComputedStyle(el).position;
  if (pos === 'fixed' || pos === 'sticky') return false; // transforms would break fixed/sticky layers
  const r = el.getBoundingClientRect();
  return r.width > 120 && r.height > 48;
}

export default function DashboardMotion() {
  useEffect(() => {
    const root = document.querySelector('.wpd .dashboard-main');
    if (!root) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            const el = e.target;
            el.classList.add('is-in');
            io.unobserve(el);
            setTimeout(() => el.classList.add('is-done'), 1400);
          });
        }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 })
      : null;

    // Inline styles written for the old light theme: lift dark text, glass light fills.
    const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
    const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const fixInline = (el) => {
      const st = el.style;
      if (st.color) {
        const c = rgb(getComputedStyle(el).color);
        if (c.length >= 3 && lum(c) < 0.42) st.setProperty('color', 'rgba(226,234,255,0.82)');
      }
      if (st.backgroundColor || st.background) {
        const c = rgb(getComputedStyle(el).backgroundColor);
        if (c.length >= 3 && (c[3] ?? 1) > 0.5 && lum(c) > 0.85) st.setProperty('background-color', 'rgba(255,255,255,0.06)');
      }
    };

    const scan = () => {
      root.querySelectorAll('[style]:not([data-wpd-fixed])').forEach((el) => {
        el.setAttribute('data-wpd-fixed', '');
        fixInline(el);
      });
      const fresh = [...root.querySelectorAll(CARD_SELECTOR)].filter((el) => !el.hasAttribute('data-wpd-seen'));
      let i = 0;
      fresh.forEach((el) => {
        el.setAttribute('data-wpd-seen', '');
        if (!isCard(el)) return;
        el.setAttribute('data-wpd-card', '');
        if (reduced || !io) return;
        el.setAttribute('data-wpd-reveal', '');
        el.style.setProperty('--wpd-delay', `${Math.min(i++, 8) * 0.06}s`);
        io.observe(el);
      });
    };

    let pending = 0;
    const CONTENT = '.bd-content, .pd-content, .adm-content';
    const mo = new MutationObserver((muts) => {
      // a tab switch replaces the content column's children: swing the new view in
      const swapped = muts.find((m) => m.type === 'childList' && m.target.matches && m.target.matches(CONTENT));
      if (swapped && !reduced) {
        const c = swapped.target;
        c.classList.remove('wpd-tab-enter');
        void c.offsetWidth;
        c.classList.add('wpd-tab-enter');
      }
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(scan);
    });
    // Fallback for when IntersectionObserver is throttled (background tab, hidden pane):
    // reveal whatever is already above the fold on scroll / resize / shortly after mount.
    const sweep = () => {
      const line = window.innerHeight * 0.96;
      root.querySelectorAll('[data-wpd-reveal]:not(.is-in)').forEach((el) => {
        if (el.getBoundingClientRect().top < line) {
          el.classList.add('is-in');
          io && io.unobserve(el);
          setTimeout(() => el.classList.add('is-done'), 1400);
        }
      });
    };
    const sweepTimer = setInterval(sweep, 700);
    window.addEventListener('scroll', sweep, { passive: true });
    window.addEventListener('resize', sweep, { passive: true });

    scan();
    mo.observe(root, { childList: true, subtree: true });

    // cursor spotlight on cards
    const onMove = (ev) => {
      const card = ev.target.closest && ev.target.closest('[data-wpd-card]');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--px', `${ev.clientX - r.left}px`);
      card.style.setProperty('--py', `${ev.clientY - r.top}px`);
    };
    root.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      clearInterval(sweepTimer);
      window.removeEventListener('scroll', sweep);
      window.removeEventListener('resize', sweep);
      mo.disconnect();
      io && io.disconnect();
      cancelAnimationFrame(pending);
      root.removeEventListener('pointermove', onMove);
    };
  }, []);

  return null;
}
