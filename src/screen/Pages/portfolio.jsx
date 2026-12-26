import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowDown, FiArrowLeft, FiArrowRight, FiArrowUpRight, FiCheck, FiMaximize2, FiX } from 'react-icons/fi';
import { GlassBackdrop, SectionHead } from '../../components/glass/Glass';
import useStartProject from '../../components/useStartProject';
import { useReveal } from '../../components/glass/motion';
import SystemLogo from '../../components/SystemLogo';
import { creative, demos, systems } from '../../data/works';
import UsdHint from '../../components/UsdHint';
import styles from './portfolio.module.css';

const chapters = [
  { id: 'systems', label: 'Business systems', count: systems.length },
  { id: 'websites', label: 'Website demos', count: demos.length },
  { id: 'creative', label: 'Creative & marketing', count: creative.length },
];

// three columns of real work for the hero wall
const pick = (list, key) => list.find((x) => x.key === key).image;
const wall = [
  [pick(demos, 'perfume'), pick(creative, 'ikka'), pick(systems, 'mint'), pick(demos, 'shoe')],
  [pick(creative, 'september'), pick(demos, 'salon'), pick(creative, 'ahasa-garden'), pick(systems, 'one')],
  [pick(systems, 'lms'), pick(creative, 'kpop'), pick(demos, 'phone'), pick(demos, 'shop')],
];

const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/** Interactive stage: pick a demo from the index, see it on desktop and phone. */
function WebsiteStage() {
  const [i, setI] = useState(0);
  const d = demos[i];
  return (
    <div className={styles.stage} data-reveal>
      <div className={styles.screenCol}>
        <div className={styles.devices}>
          <Link to={d.path} className={styles.browser} aria-label={`Open the ${d.label} demo`}>
            <span className={styles.bar}><i /><i /><i /><em>webpoint.lk{d.path}</em></span>
            <img key={d.key} src={d.image} alt={`${d.label} on a computer`} width="1280" height="800" />
          </Link>
          <div className={styles.phone}>
            <img key={d.key} src={d.mobile} alt={`${d.label} on a phone`} width="390" height="844" />
          </div>
        </div>
        <div className={styles.stageFoot} aria-live="polite">
          <p>{d.note}</p>
          <Link to={d.path} className="wp-btn wp-btn--primary">Open live demo <FiArrowUpRight /></Link>
        </div>
      </div>

      <ol className={styles.index}>
        {demos.map((x, n) => (
          <li key={x.key}>
            <button type="button" className={n === i ? styles.on : ''} aria-pressed={n === i} onClick={() => setI(n)}>
              <b>{x.label}</b>
              <span>{x.tag}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Lightbox({ index, onMove, onClose }) {
  const item = creative[index];
  const closeRef = useRef(null);
  useEffect(() => {
    const back = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      back?.focus?.({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onMove(1);
      if (e.key === 'ArrowLeft') onMove(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onMove, onClose]);

  // rendered on <body> so it sits above the site header
  return createPortal(
    <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <figure onClick={(e) => e.stopPropagation()}>
        <img key={item.key} src={item.image} alt={item.title} width={item.w} height={item.h} />
        <figcaption>
          <b>{item.title}</b>
          <span>{item.text}</span>
        </figcaption>
      </figure>
      <button type="button" ref={closeRef} className={styles.lbClose} onClick={onClose} aria-label="Close"><FiX /></button>
      <button type="button" className={styles.lbPrev} onClick={(e) => { e.stopPropagation(); onMove(-1); }} aria-label="Previous work"><FiArrowLeft /></button>
      <button type="button" className={styles.lbNext} onClick={(e) => { e.stopPropagation(); onMove(1); }} aria-label="Next work"><FiArrowRight /></button>
    </div>,
    document.body
  );
}

const Portfolio = () => {
  const navigate = useNavigate();
  const start = useStartProject();
  const [open, setOpen] = useState(null);
  useReveal();

  const move = React.useCallback((step) => setOpen((v) => (v + step + creative.length) % creative.length), []);
  const close = React.useCallback(() => setOpen(null), []);

  return (
    <div className="wp">
      <GlassBackdrop />

      {/* ═════════════ HERO: wall of real work ═════════════ */}
      <section className={styles.hero}>
        <div className={styles.wall} aria-hidden="true">
          <div className={styles.wallPlane}>
            {wall.map((col, c) => (
              <div key={c} className={styles.col}>
                <div className={styles.colTrack}>
                  {[...col, ...col].map((src, n) => <img key={n} src={src} alt="" />)}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={`wp-container ${styles.heroIn}`}>
          <div className={styles.heroCopy}>
            <h1>
              Our work,
              <span className="wp-grad">all in one place.</span>
            </h1>
            <p className="wp-lead">
              The systems businesses run on, the websites you can open and try, and the posters and campaigns we designed.
              All made in-house by WebPoint.lk.
            </p>
            <nav className={styles.chapters} aria-label="Portfolio sections">
              {chapters.map((c) => (
                <button key={c.id} type="button" onClick={() => jump(c.id)}>
                  <strong>{c.count}</strong>
                  <span>{c.label}</span>
                  <FiArrowDown />
                </button>
              ))}
            </nav>
          </div>
        </div>
      </section>

      {/* ═════════════ SYSTEMS: stacking deck ═════════════ */}
      <section className="wp-section" id="systems">
        <div className="wp-container">
          <SectionHead
            eyebrow="Business systems"
            title={<>Software that runs <span className="wp-grad">the whole day.</span></>}
            aside="Five products we design, build and support ourselves. Each has its own page with a sample demo."
          />
          <div className={styles.deck}>
            {systems.map((s, i) => (
              <article key={s.key} className={styles.system} style={{ '--accent': s.accent, '--i': i }}>
                <div className={styles.sysCopy}>
                  <span className={styles.kind}>{s.kind}</span>
                  <h3 className={styles.sysName}><SystemLogo id={s.path.slice(1)} size={52} />{s.name}</h3>
                  <p>{s.text}</p>
                  <ul>
                    {s.points.map((p) => <li key={p}><FiCheck /> {p}</li>)}
                  </ul>
                  <div className={styles.sysFoot}>
                    <div>
                      <small>From</small>
                      <strong>LKR {s.lkr.toLocaleString('en-US')}<em> / month</em></strong>
                      <UsdHint lkr={s.lkr} per="month" style={{ margin: '2px 0 0', fontSize: 12 }} />
                    </div>
                    <Link to={s.path} className="wp-btn">Explore {s.name} <FiArrowUpRight /></Link>
                  </div>
                </div>
                <Link to={s.path} className={styles.sysShot} tabIndex={-1} aria-hidden="true">
                  <img src={s.image} alt="" loading="lazy" width="1400" height="720" />
                </Link>
              </article>
            ))}
          </div>
          <p className={styles.also}>
            Need something different? We also build custom systems for 17 industries.{' '}
            <Link to="/systems">See all systems <FiArrowRight /></Link>
          </p>
        </div>
      </section>

      {/* ═════════════ WEBSITES: device stage ═════════════ */}
      <section className="wp-section" id="websites">
        <div className="wp-container">
          <SectionHead
            eyebrow="Website demos"
            title={<>Eight sites you can <span className="wp-grad">open and use.</span></>}
            aside="Pick one to see it on a computer and a phone, then open the live demo and click around."
          />
          <WebsiteStage />
        </div>
      </section>

      {/* ═════════════ CREATIVE: poster wall ═════════════ */}
      <section className="wp-section" id="creative">
        <div className="wp-container">
          <SectionHead
            eyebrow="Creative & digital marketing"
            title={<>Posters, posts <span className="wp-grad">and campaigns.</span></>}
            aside="Film posters and a full concert campaign, from launch poster to show day. Tap any piece to see it full size."
          />
          <div className={styles.posters}>
            {creative.map((c, i) => (
              <button key={c.key} type="button" className={styles.poster} onClick={() => setOpen(i)} data-reveal="zoom" aria-label={`View ${c.title} full size`}>
                <img src={c.image} alt={`${c.title}, ${c.kind.toLowerCase()}`} loading="lazy" width={c.w} height={c.h} />
                <span className={styles.cap}>
                  <b>{c.title}</b>
                  <small>{c.kind}</small>
                  <FiMaximize2 />
                </span>
              </button>
            ))}
          </div>
          <div className={styles.center}>
            <button className="wp-btn" onClick={() => navigate('/digital-solution')}>
              Explore digital marketing <FiArrowRight />
            </button>
          </div>
        </div>
      </section>

      {/* ═════════════ CTA ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <div className="wp-cta wp-glass wp-glass--lg" data-reveal="zoom">
            <h2 className="wp-h2">
              Your project could be <span className="wp-grad">next on this page.</span>
            </h2>
            <p className="wp-lead" style={{ maxWidth: 560 }}>
              Sign in or create a free account, pick the service you need, and we will confirm the details and quote with you.
            </p>
            <div className="wp-hero-actions" style={{ justifyContent: 'center', marginTop: 10 }}>
              <button className="wp-btn wp-btn--primary" onClick={start}>
                Start your project <FiArrowRight />
              </button>
              <button className="wp-btn" onClick={() => navigate('/service')}>See services & prices</button>
            </div>
          </div>
        </div>
      </section>

      {open !== null && <Lightbox index={open} onMove={move} onClose={close} />}
    </div>
  );
};

export default Portfolio;
