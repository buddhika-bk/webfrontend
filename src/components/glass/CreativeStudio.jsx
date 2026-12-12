import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiBox,
  FiFilm,
  FiImage,
  FiInstagram,
  FiStar,
  FiTarget,
} from 'react-icons/fi';
import useStartProject from '../useStartProject';
import { TiltCard } from './Glass';
import septemberImg from '../../assets/creative/september.webp';
import kpopImg from '../../assets/creative/kpop.webp';
import ikkaImg from '../../assets/creative/ikka.webp';
import './CreativeStudio.css';

export const creativeProjects = [
  {
    title: 'September Film Flyers',
    kind: 'Film campaign',
    image: septemberImg,
    tags: ['Poster concepts', 'Social media', 'Visual branding'],
  },
  {
    title: 'Sweet Day K-pop Concert',
    kind: 'Event promotion',
    image: kpopImg,
    tags: ['Event marketing', 'Influencers', 'Targeted ads'],
  },
  {
    title: 'Ikka Film Flyers',
    kind: 'Film campaign',
    image: ikkaImg,
    tags: ['Main poster', 'Social creatives', 'Branding'],
  },
];

const services = [
  { icon: FiImage, title: 'Concept flyers & film posters', note: 'From $20' },
  { icon: FiBox, title: '3D design & visuals', note: 'Product & scene' },
  { icon: FiInstagram, title: 'Social media management', note: 'FB · IG · TikTok' },
  { icon: FiTarget, title: 'Paid ads & targeting', note: 'Facebook / Instagram' },
  { icon: FiStar, title: 'Brand identity', note: 'Logo to guidelines' },
  { icon: FiFilm, title: 'Reels & video content', note: 'Short-form' },
];

/** Home section: creative design + digital marketing services with a 3D poster stage. */
export default function CreativeStudio() {
  const navigate = useNavigate();
  const start = useStartProject();
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setActive((a) => (a + 1) % creativeProjects.length), 3800);
    return () => clearInterval(id);
  }, [paused]);

  const current = creativeProjects[active];

  return (
    <section className="wp-section wpc" id="creative">
      <div className="wp-container">
        <div className="wpc-grid">
          {/* ── copy + services ── */}
          <div className="wpc-copy">
            <span className="wp-eyebrow" data-reveal>
              <i />
              Creative studio &amp; digital marketing
            </span>
            <h2 className="wp-h2" data-reveal style={{ '--delay': '0.08s' }}>
              Design that <span className="wp-grad">stops the scroll.</span>
            </h2>
            <p className="wp-lead" data-reveal style={{ '--delay': '0.16s' }}>
              Film posters, concert campaigns, 3D visuals and social media that people actually notice — planned,
              designed and run by our in-house creative team.
            </p>

            <div className="wpc-services">
              {services.map(({ icon: Icon, title, note }, i) => (
                <TiltCard key={title} max={10} className="wpc-service" data-reveal style={{ '--delay': `${0.05 * i}s` }}>
                  <span className={`wpc-service-icon ${i % 2 ? 'is-orange' : ''}`}>
                    <Icon />
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <small>{note}</small>
                  </div>
                </TiltCard>
              ))}
            </div>

            <div className="wp-hero-actions" data-reveal style={{ marginTop: 30 }}>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/digital-solution')}>
                Explore digital marketing <FiArrowRight />
              </button>
              <button className="wp-btn" onClick={start}>
                Start a campaign
              </button>
            </div>
          </div>

          {/* ── 3D poster stage ── */}
          <div
            className="wpc-stage"
            data-reveal="right"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="wpc-ring" aria-hidden="true" />
            <div className="wpc-posters">
              {creativeProjects.map((p, i) => {
                const offset = ((i - active + creativeProjects.length + 1) % creativeProjects.length) - 1; // -1, 0, 1
                return (
                  <button
                    key={p.title}
                    type="button"
                    className={`wpc-poster ${offset === 0 ? 'is-front' : ''}`}
                    style={{ '--o': offset }}
                    onClick={() => setActive(i)}
                    aria-label={`Show ${p.title}`}
                    aria-pressed={offset === 0}
                  >
                    <img src={p.image} alt={p.title} loading="lazy" />
                    <span className="wpc-shine" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div className="wpc-caption wp-glass" key={current.title}>
              <small>{current.kind}</small>
              <strong>{current.title}</strong>
              <div>
                {current.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>

            <div className="wpc-dots" role="tablist" aria-label="Projects">
              {creativeProjects.map((p, i) => (
                <button
                  key={p.title}
                  role="tab"
                  aria-selected={i === active}
                  aria-label={p.title}
                  className={i === active ? 'is-active' : ''}
                  onClick={() => setActive(i)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ── recent projects strip ── */}
        <div className="wpc-strip wp-rail">
          {creativeProjects.map((p, i) => (
            <TiltCard
              key={p.title}
              max={7}
              className="wpc-project"
              data-reveal
              style={{ '--delay': `${i * 0.08}s` }}
              onClick={() => navigate('/digital-solution')}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/digital-solution')}
            >
              <img src={p.image} alt="" loading="lazy" />
              <div>
                <small>{p.kind}</small>
                <strong>{p.title}</strong>
              </div>
              <FiArrowUpRight className="wpc-project-arrow" />
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
