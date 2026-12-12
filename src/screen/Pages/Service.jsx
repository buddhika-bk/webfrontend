import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiCheck,
  FiClock,
  FiCode,
  FiCpu,
  FiLifeBuoy,
  FiMonitor,
  FiPenTool,
  FiSearch,
  FiSend,
  FiShield,
  FiShoppingCart,
  FiSmartphone,
  FiStar,
  FiZap,
} from 'react-icons/fi';
import { GlassBackdrop, GlassOrbs, SectionHead, TiltCard } from '../../components/glass/Glass';
import useStartProject from '../../components/useStartProject';
import { useReveal } from '../../components/glass/motion';
import styles from './Services.module.css';

import { SERVICES, rememberPlan } from '../../data/serviceCatalog';
import { useUsdLkr, dual, rateLine } from '../../data/fx';
import FeaturedSystems from '../../components/FeaturedSystems';

const SERVICE_ICONS = {
  website: FiMonitor,
  pos: FiShoppingCart,
  design: FiPenTool,
  software: FiCpu,
  mobile: FiSmartphone,
};

const PROCESS_ICONS = [FiSearch, FiPenTool, FiCode, FiShield, FiSend, FiLifeBuoy];

const Services = () => {
  const [activeService, setActiveService] = useState('website');
  const navigate = useNavigate();
  const start = useStartProject();
  const fx = useUsdLkr(); // live USD ⇄ LKR for the price cards
  // Choose plan → checkout (signed-in customers continue, new customers register there) → invoice
  const choosePlan = (service, plan) => {
    rememberPlan(service.id, plan.name);
    navigate(`/service-checkout?service=${encodeURIComponent(service.id)}&plan=${encodeURIComponent(plan.name)}`);
  };
  useReveal([activeService]);


  // Services and plans live in data/serviceCatalog.js (also used by the client dashboard)
  const GRADIENT = { website: styles.gradientPurple, design: styles.gradientPink, software: styles.gradientOrange, mobile: styles.gradientGreen };
  const services = SERVICES.map((sv) => ({ ...sv, gradient: GRADIENT[sv.id] }));

  // =========================================================
  // PROCESS
  // =========================================================

  const processSteps = [
    {
      number: '01',
      title: 'Discovery & Planning',
      description:
        'We analyze your requirements and create a detailed project plan',
      icon: '🔍',
    },

    {
      number: '02',
      title: 'Design & Prototyping',
      description:
        'Create stunning designs and interactive prototypes',
      icon: '🎨',
    },

    {
      number: '03',
      title: 'Development',
      description:
        'Build robust solutions with modern technologies',
      icon: '💻',
    },

    {
      number: '04',
      title: 'Testing & Quality',
      description:
        'Rigorous testing ensures flawless performance',
      icon: '🧪',
    },

    {
      number: '05',
      title: 'Launch & Deployment',
      description:
        'Smooth deployment with zero downtime',
      icon: '🚀',
    },

    {
      number: '06',
      title: 'Support & Maintenance',
      description:
        'Ongoing support and regular updates',
      icon: '🛠️',
    },
  ];


  const currentService = services.find((service) => service.id === activeService);
  const CurrentIcon = SERVICE_ICONS[currentService?.id] || FiMonitor;

  const handleServiceSelect = (serviceId) => {
    setActiveService(serviceId);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById('service-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  return (
    <div className="wp">
      <GlassBackdrop />

      {/* ═════════════ HERO ═════════════ */}
      <section className="wp-hero">
        <GlassOrbs
          items={[
            { size: 160, left: '2%', top: '30%', depth: 34 },
            { size: 96, right: '5%', top: '16%', depth: -30, orange: true },
          ]}
        />
        <div className="wp-frame wp-glass wp-glass--lg">
          <div className="wp-frame-lines" aria-hidden="true" />
          <div className="wp-hero-grid">
            <div>
              <span className="wp-eyebrow" data-reveal>
                <i />
                Our services
              </span>
              <h1 className="wp-hero-title" data-reveal style={{ '--delay': '0.08s' }}>
                <span>Transform your</span>
                <span className="wp-grad">digital presence.</span>
              </h1>
              <p className="wp-lead" data-reveal style={{ '--delay': '0.16s', maxWidth: 560 }}>
                We deliver digital solutions that drive growth, deepen engagement and transform businesses. From concept
                to launch, we&apos;re with you every step of the way.
              </p>
              <div className="wp-hero-actions" data-reveal style={{ '--delay': '0.24s' }}>
                <button className="wp-btn wp-btn--primary" onClick={start}>
                  Start your project <FiArrowRight />
                </button>
                <button
                  className="wp-btn"
                  onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Explore services
                </button>
              </div>
              <div className="wp-stats" data-reveal style={{ '--delay': '0.32s' }}>
                {[
                  ['100+', 'Projects delivered'],
                  ['99.9%', 'Satisfaction'],
                  ['24/7', 'Support available'],
                ].map(([n, l]) => (
                  <div key={l} className="wp-stat">
                    <strong>{n}</strong>
                    <span>{l}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="wp-float-stack" data-reveal="right">
              <div className="wp-float-card wp-list-card wp-glass">
                <header>
                  <i />
                  <i />
                  <i />
                  What we build
                </header>
                {services.map((s, i) => {
                  const Icon = SERVICE_ICONS[s.id];
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`wp-list-row ${styles.heroRow}`}
                      onClick={() => handleServiceSelect(s.id)}
                    >
                      <span className={`wp-icon ${i % 2 ? 'wp-icon--orange' : ''}`}>
                        <Icon />
                      </span>
                      <span>
                        <strong>{s.title}</strong>
                        <small>{s.tagline}</small>
                      </span>
                      <FiArrowUpRight className={styles.heroRowArrow} />
                    </button>
                  );
                })}
              </div>
              <div className="wp-float-card wp-mini-card wp-mini-a wp-glass">
                <b className="wp-accent">48h</b>
                <span>Website delivery</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FeaturedSystems />

      {/* ═════════════ SERVICES GRID ═════════════ */}
      <section className="wp-section" id="services">
        <div className="wp-container">
          <SectionHead
            eyebrow="What we offer"
            title={
              <>
                Comprehensive <span className="wp-grad">digital solutions</span>
              </>
            }
            aside="A complete suite of digital services designed to help your business thrive. Pick one to see features and pricing."
          />
          <div className={`${styles.grid} wp-rail`}>
            {services.map((service, index) => {
              const Icon = SERVICE_ICONS[service.id];
              const active = activeService === service.id;
              return (
                <TiltCard
                  key={service.id}
                  className={`${styles.card} ${active ? styles.cardActive : ''}`}
                  data-reveal
                  style={{ '--delay': `${index * 0.07}s` }}
                  onClick={() => handleServiceSelect(service.id)}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  onKeyDown={(e) => e.key === 'Enter' && handleServiceSelect(service.id)}
                >
                  <div className={styles.cardTop}>
                    <span className={`wp-icon ${index % 2 ? 'wp-icon--orange' : ''}`}>
                      <Icon />
                    </span>
                    <span className={styles.cardNum}>0{index + 1}</span>
                  </div>
                  <h3>{service.title}</h3>
                  <p className={styles.tagline}>{service.tagline}</p>
                  <p className={styles.desc}>{service.description}</p>
                  <ul className="wp-ticks">
                    {service.features.slice(0, 4).map((f) => (
                      <li key={f}>
                        <FiCheck /> {f}
                      </li>
                    ))}
                  </ul>
                  <span className={styles.cardLink}>
                    {active ? 'Viewing details' : 'See pricing'} <FiArrowRight />
                  </span>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════════ DETAILS ═════════════ */}
      {currentService && (
        <section id="service-details" className="wp-section" style={{ paddingTop: 0, scrollMarginTop: 90 }}>
          <div className="wp-container">
            <div className={styles.tabs} role="tablist" aria-label="Services">
              {services.map((s) => (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={s.id === activeService}
                  className={s.id === activeService ? styles.tabActive : ''}
                  onClick={() => setActiveService(s.id)}
                >
                  {s.title}
                </button>
              ))}
            </div>

            <div className={`wp-glass wp-glass--lg ${styles.details}`} key={currentService.id}>
              <div className={styles.detailsTop}>
                <div className={styles.detailsCopy}>
                  <div className={styles.detailsHead}>
                    <span className="wp-icon wp-icon--orange">
                      <CurrentIcon />
                    </span>
                    <div>
                      <h2>{currentService.title}</h2>
                      <p>{currentService.tagline}</p>
                    </div>
                  </div>
                  <p className="wp-lead">{currentService.description}</p>
                  <div className={styles.featureGrid}>
                    {currentService.features.map((f) => (
                      <span key={f}>
                        <FiCheck /> {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div className={styles.detailsImage}>
                  <img
                    src={currentService.image}
                    alt={currentService.title}
                    onError={(e) => {
                      e.currentTarget.style.visibility = 'hidden';
                    }}
                  />
                </div>
              </div>

              <h3 className={styles.pricingTitle}>Flexible pricing plans <span className={styles.pricingRate}>LKR & USD · {rateLine(fx)}</span></h3>
              <div className={`${styles.pricing} wp-rail`}>
                {currentService.packages.map((pkg, i) => (
                  <TiltCard key={pkg.name} max={5} className={`${styles.price} ${i === 1 ? styles.priceHot : ''}`}>
                    {i === 1 && <span className={styles.priceBadge}>Popular</span>}
                    <h4>{pkg.name}</h4>
                    <div className={styles.priceValue}>
                      <strong>{dual(pkg.amount, pkg.currency, fx.rate).main}</strong>
                      <span>upwards</span>
                      <em className={styles.priceAlt}>{dual(pkg.amount, pkg.currency, fx.rate).alt}</em>
                    </div>
                    <ul className="wp-ticks">
                      {pkg.features.map((f) => (
                        <li key={f}>
                          <FiCheck /> {f}
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className={`wp-btn wp-btn--block wp-btn--sm ${i === 1 ? 'wp-btn--primary' : ''}`}
                      onClick={() => choosePlan(currentService, pkg)}
                    >
                      Choose plan <FiArrowRight />
                    </button>
                  </TiltCard>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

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
            lead="A systematic approach to delivering exceptional results."
          />
          <div className={`${styles.process} wp-rail`}>
            {processSteps.map((step, i) => {
              const Icon = PROCESS_ICONS[i] || FiZap;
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
        </div>
      </section>

      {/* ═════════════ CTA ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <div className="wp-cta wp-glass wp-glass--lg" data-reveal="zoom">
            <span className="wp-eyebrow">
              <i />
              Let&apos;s build something together
            </span>
            <h2 className="wp-h2">
              Ready to start your <span className="wp-grad">project?</span>
            </h2>
            <p className="wp-lead" style={{ maxWidth: 560 }}>
              Let&apos;s discuss your ideas and create something amazing together. Get a free consultation and project
              estimate.
            </p>
            <div className="wp-hero-actions" style={{ justifyContent: 'center', marginTop: 10 }}>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                Get free consultation <FiArrowRight />
              </button>
              <button className="wp-btn" onClick={() => navigate('/portfolio')}>
                View our work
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
    </div>
  );
};

export default Services;
