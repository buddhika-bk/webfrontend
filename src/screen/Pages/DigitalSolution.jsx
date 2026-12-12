import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiBarChart2,
  FiClock,
  FiCode,
  FiMaximize2,
  FiPenTool,
  FiSend,
  FiShield,
  FiStar,
  FiTarget,
  FiTrendingUp,
  FiX,
  FiZap,
} from 'react-icons/fi';
import { GlassBackdrop, GlassOrbs, SectionHead, TiltCard } from '../../components/glass/Glass';
import useStartProject from '../../components/useStartProject';
import { useReveal } from '../../components/glass/motion';
import styles from './DigitalSolution.module.css';

import solutionHeroImg from '../../assets/solution-hero.jpg';
import filmProjectImg from '../../assets/creative/september.webp';
import concertProjectImg from '../../assets/creative/kpop.webp';
import ikkaProjectImg from '../../assets/creative/ikka.webp';

const workSteps = [
  { number: '01', title: 'Discovery Call', description: 'We discuss your business goals, target audience and digital requirements in detail.', icon: FiTarget },
  { number: '02', title: 'Strategy & Planning', description: 'Our experts create a comprehensive digital strategy tailored to your needs.', icon: FiBarChart2 },
  { number: '03', title: 'Design & Prototyping', description: 'Striking designs and interactive prototypes, ready for your approval.', icon: FiPenTool },
  { number: '04', title: 'Development', description: 'Our developers bring the designs to life with clean, efficient code.', icon: FiCode },
  { number: '05', title: 'Testing & QA', description: 'Rigorous testing ensures everything works perfectly on every device.', icon: FiShield },
  { number: '06', title: 'Launch & Grow', description: 'We launch your campaign and keep optimising with ongoing support.', icon: FiTrendingUp },
];

const workItems = [
  {
    title: 'September Film Flyers',
    category: 'Digital Marketing',
    description:
      'Complete creative campaign for the September film release — poster concepts, social media designs and all visual branding by WebPoint.lk.',
    image: filmProjectImg,
    tags: ['Social Media', 'Video Marketing', 'Content Strategy'],
  },
  {
    title: 'Sweet Day K-pop Concert',
    category: 'Digital Marketing',
    description:
      'Digital promotion for the Sweet Day K-pop concert, including social media buzz, influencer collaborations and targeted advertising.',
    image: concertProjectImg,
    tags: ['Event Marketing', 'Social Media', 'Influencers'],
  },
  {
    title: 'Ikka Film Flyers',
    category: 'Digital Marketing',
    description:
      'Ikka film main poster concepts, social media creatives and complete visual branding, designed by WebPoint.lk.',
    image: ikkaProjectImg,
    tags: ['Visual Design', 'Branding', 'Social Commerce'],
  },
];

const DigitalSolution = () => {
  const navigate = useNavigate();
  const start = useStartProject();
  const [lightbox, setLightbox] = useState(null);
  useReveal();

  // lock scroll + close on Escape while the lightbox is open
  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => e.key === 'Escape' && setLightbox(null);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox]);

  return (
    <div className="wp">
      <GlassBackdrop />

      {/* ═════════════ HERO ═════════════ */}
      <section className="wp-hero">
        <GlassOrbs
          items={[
            { size: 150, left: '3%', top: '30%', depth: 34 },
            { size: 96, right: '5%', top: '16%', depth: -30, orange: true },
          ]}
        />
        <div className="wp-frame wp-glass wp-glass--lg">
          <div className="wp-frame-lines" aria-hidden="true" />
          <div className="wp-hero-grid">
            <div>
              <span className="wp-eyebrow" data-reveal>
                <i />
                Digital marketing &amp; design
              </span>
              <h1 className="wp-hero-title" data-reveal style={{ '--delay': '0.08s' }}>
                <span>Campaigns that</span>
                <span className="wp-grad">get noticed.</span>
              </h1>
              <p className="wp-lead" data-reveal style={{ '--delay': '0.16s', maxWidth: 560 }}>
                We craft digital experiences, posters and social campaigns that drive growth, engage customers and
                move your brand forward.
              </p>
              <div className="wp-hero-actions" data-reveal style={{ '--delay': '0.24s' }}>
                <button className="wp-btn wp-btn--primary" onClick={start}>
                  Start your digital journey <FiArrowRight />
                </button>
                <button
                  className="wp-btn"
                  onClick={() => document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  View projects
                </button>
              </div>
              <div className="wp-stats" data-reveal style={{ '--delay': '0.32s' }}>
                {[
                  ['100+', 'Projects completed'],
                  ['95%', 'Client retention'],
                  ['24/7', 'Support available'],
                ].map(([n, l]) => (
                  <div key={l} className="wp-stat">
                    <strong>{n}</strong>
                    <span>{l}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.heroVisual} data-reveal="right">
              {workItems.map((w, i) => (
                <button
                  key={w.title}
                  type="button"
                  className={`wp-glass ${styles.poster} ${styles[`poster${i}`]}`}
                  onClick={() => setLightbox(w)}
                  aria-label={`View ${w.title}`}
                >
                  <img src={w.image} alt="" />
                </button>
              ))}
              <div className={`wp-glass ${styles.heroBadge}`}>
                <img src={solutionHeroImg} alt="" />
                <div>
                  <b>Creative studio</b>
                  <span>Posters · Social · 3D</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ WORK ═════════════ */}
      <section className="wp-section" id="work">
        <div className="wp-container">
          <SectionHead
            eyebrow="Our portfolio"
            title={
              <>
                Digital marketing <span className="wp-grad">projects</span>
              </>
            }
            aside="Success stories that drive results and engagement. Click any project to see the full artwork."
          />
          <div className={`${styles.work} wp-rail`}>
            {workItems.map((w, i) => (
              <TiltCard key={w.title} max={6} className={styles.workCard} data-reveal style={{ '--delay': `${i * 0.08}s` }}>
                <button type="button" className={styles.workImg} onClick={() => setLightbox(w)} aria-label={`View ${w.title} full image`}>
                  <img src={w.image} alt={w.title} loading="lazy" />
                  <span className={styles.workZoom}>
                    <FiMaximize2 /> View full image
                  </span>
                </button>
                <div className={styles.workBody}>
                  <span className={styles.workCat}>{w.category}</span>
                  <h3>{w.title}</h3>
                  <p>{w.description}</p>
                  <div className={styles.tags}>
                    {w.tags.map((t) => (
                      <span key={t} className="wp-chip">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════ PROCESS ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <SectionHead
            align="center"
            eyebrow="Our process"
            title={
              <>
                How we <span className="wp-grad">work</span>
              </>
            }
            lead="A proven method that delivers your digital work on time, every time."
          />
          <div className={`${styles.process} wp-rail`}>
            {workSteps.map((step, i) => {
              const Icon = step.icon;
              return (
                <TiltCard key={step.number} className={styles.step} data-reveal style={{ '--delay': `${(i % 3) * 0.08}s` }}>
                  <span className={styles.stepNum}>{step.number}</span>
                  <span className={`wp-icon ${i % 2 ? 'wp-icon--orange' : ''}`}>
                    <Icon />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </TiltCard>
              );
            })}
          </div>
          <div className={`wp-glass ${styles.stats}`} data-reveal>
            {[
              ['2x', 'Faster delivery'],
              ['99.9%', 'On-time completion'],
              ['24/7', 'Support'],
            ].map(([n, l]) => (
              <div key={l} className="wp-stat">
                <strong>{n}</strong>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════ CTA ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <div className="wp-cta wp-glass wp-glass--lg" data-reveal="zoom">
            <span className="wp-eyebrow">
              <i />
              Ready to transform
            </span>
            <h2 className="wp-h2">
              Ready to transform your <span className="wp-grad">digital presence?</span>
            </h2>
            <p className="wp-lead" style={{ maxWidth: 600 }}>
              Let&apos;s create something extraordinary. Get a free consultation and discover how we can help your
              business thrive online.
            </p>
            <div className="wp-hero-actions" style={{ justifyContent: 'center', marginTop: 10 }}>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                Get free consultation <FiSend />
              </button>
              <button className="wp-btn" onClick={() => navigate('/service')}>
                Explore services
              </button>
            </div>
            <div className="wp-cta-guarantees">
              <span className="wp-chip"><FiZap /> 48-hour delivery</span>
              <span className="wp-chip"><FiClock /> 24/7 support</span>
              <span className="wp-chip"><FiStar /> 100% satisfaction</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ LIGHTBOX ═════════════ */}
      {lightbox && (
        <div className={styles.lightbox} onClick={() => setLightbox(null)} role="dialog" aria-modal="true" aria-label={lightbox.title}>
          <div className={`wp-glass ${styles.lightboxInner}`} onClick={(e) => e.stopPropagation()}>
            <button className={styles.lightboxClose} onClick={() => setLightbox(null)} aria-label="Close">
              <FiX />
            </button>
            <img src={lightbox.image} alt={lightbox.title} />
            <p>{lightbox.title}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DigitalSolution;
